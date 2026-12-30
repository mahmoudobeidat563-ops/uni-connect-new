import {createServer} from 'node:http'
import {randomBytes,timingSafeEqual} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {check,Problem} from './domain.js'
import {Store} from './store.js'

async function json(req) {
  check(req.headers['content-type']?.split(';')[0]==='application/json',415,'Send application/json.')
  const chunks=[]
  let size=0
  for await(const chunk of req) {
    size+=chunk.length
    check(size<=1500000,413,'Request too large. Use a file up to 1 MiB.')
    chunks.push(chunk)
  }
  let data
  try { data=JSON.parse(Buffer.concat(chunks).toString()) }
  catch { throw new Problem(400,'Invalid JSON.') }
  check(data && typeof data==='object' && !Array.isArray(data))
  return data
}
const types={'/':'text/html','/app.js':'text/javascript','/style.css':'text/css',
  '/icons.svg':'image/svg+xml','/campus.svg':'image/svg+xml','/openapi.json':'application/json'}
export function application({path,pass,clock=Date.now,mode='dev'}) {
  const store=new Store(path)
  const sessions=new Map(), failures=new Map()
  const server=createServer(async(req,res)=>{
    const send=(status,data,type='application/json')=>{
      res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'self'",
        'Referrer-Policy':'no-referrer'})
      res.end(type==='application/json'&&!Buffer.isBuffer(data)?JSON.stringify(data):data)
    }
    try {
      const url=req.url.split('?')[0], m=req.method
      if(m==='GET'&&Object.hasOwn(types,url)) return send(200,readFileSync(new URL('../public'+(url==='/'?'/index.html':url),import.meta.url)),types[url])
      if(m==='GET'&&url==='/api/health') return send(200,{ok:store.get('SELECT 1 AS n').n===1,mode})
      if(m==='GET'&&url==='/api/accounts') return send(200,store.all('SELECT u.*,d.name AS destination FROM users u LEFT JOIN departments d ON u.department=d.id ORDER BY u.id'))
      if(m!=='GET' && req.headers.origin) check(req.headers.origin==='http://'+req.headers.host,403,'Origin denied.')
      const key=req.headers.cookie?.match(/(?:^|; *)uc=([a-f0-9]{64})(?:;|$)/)?.[1]
      for(const [token,s] of sessions) if(s.until<=clock()) sessions.delete(token)
      if(url==='/api/session' && m==='POST') {
        const ip=req.socket.remoteAddress
        const f=failures.get(ip)
        if(f && f.until<=clock()) failures.delete(ip)
        check((failures.get(ip)?.count??0)<10,429,'Wait a minute before trying again.')
        const {id,password}=await json(req)
        const u=typeof id==='string' ? store.user(id) : null
        const input=Buffer.from(typeof password==='string'?password:'')
        if(!u || input.length!==Buffer.byteLength(pass) || !timingSafeEqual(input,Buffer.from(pass))) {
          const entry=failures.get(ip)??{count:0,until:clock()+60000}
          entry.count++; failures.set(ip,entry)
          throw new Problem(401,'Check the account and demo password.')
        }
        failures.delete(ip)
        sessions.delete(key)
        const token=randomBytes(32).toString('hex')
        sessions.set(token,{id,until:clock()+28800000})
        res.setHeader('Set-Cookie','uc='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800')
        return send(201,u)
      }
      const session=sessions.get(key)
      check(session,401,'Sign in to continue.')
      const u=store.user(session.id)
      if(url==='/api/session' && m==='DELETE') {
        sessions.delete(key)
        res.setHeader('Set-Cookie','uc=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0')
        return send(200,{signedOut:true})
      }
      if(url==='/api/requests') {
        if(m==='GET') return send(200,store.dashboard(u))
        if(m==='POST') {
          const data=await json(req)
          return send(201,store.atomic(()=>store.create(u,data)))
        }
      }
      const match=url.match(/^\/api\/requests\/(\d+)(\/attachment)?$/)
      if(match) {
        const id=Number(match[1])
        if(match[2] && m==='GET') {
          const r=store.detail(u,id)
          check(r.filename,404,'No attachment.')
          res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(r.filename))
          return send(200,store.get('SELECT content FROM attachments WHERE request=?',id).content,'application/octet-stream')
        }
        if(!match[2] && m==='GET') return send(200,store.detail(u,id))
        if(!match[2] && m==='PUT') {
          const data=await json(req)
          return send(200,store.atomic(()=>store.update(u,id,data)))
        }
      }
      const alert=url.match(/^\/api\/alerts\/(\d+)$/)
      if(alert && m==='PUT') {
        check((await json(req)).seen===true)
        return send(200,store.mark(u,Number(alert[1])))
      }
      if(alert && m==='DELETE') return send(200,store.atomic(()=>store.dismiss(u,Number(alert[1]))))
      if(match||alert||url==='/api/requests'||url==='/api/session') throw new Problem(405,'Method not allowed.')
      throw new Problem(404,'Endpoint not found.')
    } catch(e) {
      if(e instanceof Problem) return send(e.status,{error:e.message})
      console.error('Unexpected server error',e.code??e.name)
      send(500,{error:'Could not complete this operation.'})
    }
  })
  server.on('close',()=>store.db.close())
  return {server,store}
}
