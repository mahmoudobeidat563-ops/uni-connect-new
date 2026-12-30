import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomBytes} from 'node:crypto'
import {application} from '../server/http.js'
import {transition,field} from '../server/domain.js'
import {Store} from '../server/store.js'

const request={department:1,category:2,description:'Sunday lecture overlaps my laboratory.'}
async function fixture(t){
  const pass=randomBytes(12).toString('hex')
  let now=Date.now()
  const {server,store}=application({path:':memory:',pass,clock:()=>now})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()}))
  const base='http://127.0.0.1:'+server.address().port+'/api/'
  async function call(cookie,path,method='GET',body,status=200,extra={}){
    const r=await fetch(base+path,{method,headers:{cookie,'Content-Type':'application/json',...extra},
      body:typeof body==='string'?body:JSON.stringify(body)})
    const result=r.headers.get('content-type').startsWith('application/json')?await r.json():await r.text()
    assert.equal(r.status,status,method+' '+path+' '+JSON.stringify(result).slice(0,120))
    return {result,cookie:r.headers.get('set-cookie')}
  }
  async function as(id){
    const {cookie}=await call('','session','POST',{id,password:pass},201)
    assert.match(cookie,/HttpOnly; SameSite=Strict/)
    return async(...args)=>(await call(cookie.split(';')[0],...args)).result
  }
  return {call,as,store,expire:()=>{now+=28800000}}
}
test('T01 validation and transition rules',()=>{
  assert.equal(field(' '+'x'.repeat(20),20,2000,'Text').length,20)
  assert.throws(()=>field('x'.repeat(2001),20,2000,'Text'))
  assert.throws(()=>transition('Student','Pending','Approve','yes'))
  assert.throws(()=>transition('Head','Pending','Reject','  '))
  assert.equal(transition('Head','Pending','Approve','').next,'Approved')
})
test('T02 login, logout, expiry and failed credentials',async t=>{
  const {call,as,expire}=await fixture(t)
  await call('','session','POST',{id:'1001',password:''},401)
  const a=await as('1001'); await a('session','DELETE'); await a('requests','GET',undefined,401)
  const b=await as('2001');expire();await b('requests','GET',undefined,401)
})
test('T03 route, ask, reply, approve, mark alert and inspect history',async t=>{
  const {as}=await fixture(t),student=await as('1001'),head=await as('2001')
  const r=await student('requests','POST',request,201),path='requests/'+r.id
  const board=await head('requests')
  assert.equal(board.departments.length,6);assert.equal(board.categories.length,5)
  assert.equal(board.alerts[0].request,r.id);assert.equal(r.status,'Pending')
  assert.equal((await head(path,'PUT',{action:'Ask for info',note:'Which lab?',version:1})).status,'Needs info')
  assert.equal((await student(path,'PUT',{action:'Reply',note:'Lab 3',version:2})).status,'Pending')
  await head(path,'PUT',{action:'Approve',version:3})
  const latest=await student(path)
  assert.deepEqual(latest.events.map(e=>e.status),['Pending','Needs info','Pending','Approved'])
  const alert=(await student('requests')).alerts[0]
  await student('alerts/'+alert.id,'PUT',{seen:true});assert.equal((await student('requests')).alerts[0].seen,1)
  await head('alerts/'+alert.id,'PUT',{seen:true},404)
})
test('T04 student, head and administrator visibility including attachment',async t=>{
  const {as}=await fixture(t),student=await as('1001'),admin=await as('9001')
  const file={filename:'sample.pdf',data:Buffer.from('%PDF-1.5').toString('base64')}
  const r=await student('requests','POST',{...request,file},201),path='requests/'+r.id
  for(const id of ['1002','2002']){
    const other=await as(id)
    assert.ok(!(await other('requests')).cases.some(c=>c.id===r.id))
    await other(path,'GET',undefined,404);await other(path+'/attachment','GET',undefined,404)
  }
  assert.equal((await admin('requests')).cases.length,8)
  assert.equal(await admin(path+'/attachment'),'%PDF-1.5')
  await admin(path,'PUT',{action:'Approve',version:1},403)
  await admin('requests','POST',request,403)
})
test('T05 invalid input, file mismatch, malformed JSON, origin and method',async t=>{
  const {as}=await fixture(t),a=await as('1001')
  for(const bad of [{department:9},{category:0},{description:'short'},{course:'X'.repeat(81)},{file:{filename:'a.png',data:'YQ=='}}])
    await a('requests','POST',{...request,...bad},422)
  await a('requests','POST','{',400)
  await a('requests','POST',request,415,{'Content-Type':'text/plain'})
  await a('requests','POST',request,403,{Origin:'https://example.org'})
  await a('requests/1','DELETE',undefined,405)
  assert.equal((await a('requests')).cases.length,6)
})
test('T06 stale write, reasoned rejection, reopening and comment',async t=>{
  const {as}=await fixture(t),h=await as('2001'),p='requests/6'
  await h(p,'PUT',{action:'Reject',version:1,note:''},422)
  await h(p,'PUT',{action:'Reject',version:1,note:'No seats'})
  await h(p,'PUT',{action:'Approve',version:1},409)
  await h(p,'PUT',{action:'Reopen',version:2,note:'Vacancy'})
  const r=await h(p,'PUT',{action:'Comment',version:3,note:'Reviewing'})
  assert.equal(r.status,'Pending');assert.equal(r.events.length,4)
})
test('T07 atomic rollback and protected history',async t=>{
  const {store:s}=await fixture(t)
  s.db.exec("CREATE TRIGGER fail_alert BEFORE INSERT ON alerts BEGIN SELECT RAISE(ABORT,'test'); END;")
  const u=s.user('2001'),before=s.detail(u,6)
  assert.throws(()=>s.atomic(()=>s.update(u,6,{version:1,action:'Approve'})),/test/)
  assert.deepEqual(s.detail(u,6),before)
  assert.throws(()=>s.run("UPDATE events SET note='changed'"),/immutable/)
  assert.throws(()=>s.run('DELETE FROM events'),/immutable/)
})
test('T08 persistent SQLite across close and reopen',()=>{
  const dir=mkdtempSync(join(tmpdir(),'uc-test-')),path=join(dir,'test.sqlite')
  let s=new Store(path)
  try {
    const r=s.atomic(()=>s.create(s.user('1001'),request))
    s.db.close();s=new Store(path)
    assert.deepEqual(s.detail(s.user('1001'),r.id),r)
    assert.deepEqual(s.all('PRAGMA foreign_key_check'),[])
  }finally{s.db.close();rmSync(dir,{recursive:true,force:true})}
})
test('T09 health and 30 sequential local reads below 2 seconds each',async t=>{
  const {as}=await fixture(t),a=await as('1001')
  assert.equal((await a('health')).ok,true)
  const times=[]
  for(let i=0;i<30;i++){const start=performance.now();await a('requests');times.push(performance.now()-start)}
  const peak=Math.max(...times); console.log('30 reads, maximum ms:',peak.toFixed(2));assert.ok(peak<2000)
})
test('T10 API schema and sample account catalog',async t=>{
  const {call}=await fixture(t)
  assert.equal((await call('','accounts')).result.length,9)
  const spec=(await call('','../openapi.json')).result
  assert.equal(spec.openapi,'3.0.3')
  assert.ok(spec.paths['/api/requests/{id}'].put)
  assert.ok(spec.paths['/api/alerts/{id}'].delete)
})
test('T11 read notification dismissal is scoped and preserves case history',async t=>{
  const {as}=await fixture(t),student=await as('1001'),head=await as('2001'),other=await as('1002')
  const r=await student('requests','POST',request,201)
  const alert=(await head('requests')).alerts.find(a=>a.request===r.id)
  const path='alerts/'+alert.id
  await other(path,'DELETE',undefined,404)
  await head(path,'DELETE',undefined,409)
  await head(path,'PUT',{seen:true})
  assert.deepEqual(await head(path,'DELETE'),{dismissed:true})
  assert.ok(!(await head('requests')).alerts.some(a=>a.id===alert.id))
  assert.equal((await student('requests/'+r.id)).events.length,1)
})
test('T12 web page and frontend assets are served successfully',async t=>{
  const {call}=await fixture(t)
  const html=(await call('','../')).result
  const js=(await call('','../app.js')).result
  const css=(await call('','../style.css')).result
  assert.match(html,/id="app"/)
  assert.match(html,/app\.js/)
  assert.match(js,/show-password/)
  assert.match(js,/New request/)
  assert.match(js,/data-dismiss/)
  assert.match(css,/\.show-password/)
  assert.match(css,/@media/)
})
