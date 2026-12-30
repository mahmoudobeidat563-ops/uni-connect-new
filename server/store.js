import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {check,field,transition,evidence} from './domain.js'
import {seed} from './seed.js'

const select = `SELECT r.*,u.name AS student,d.name AS destination,c.name AS kind,a.filename
 FROM requests r JOIN users u ON u.id=r.owner JOIN departments d ON d.id=r.department
 JOIN categories c ON c.id=r.category LEFT JOIN attachments a ON a.request=r.id`
export class Store {
  constructor(path) {
    this.db = new DatabaseSync(path)
    this.db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'))
    if(!this.get('SELECT id FROM users LIMIT 1')) this.atomic(()=>seed(this))
  }
  get(sql,...args) { return this.db.prepare(sql).get(...args) }
  all(sql,...args) { return this.db.prepare(sql).all(...args) }
  run(sql,...args) { return this.db.prepare(sql).run(...args).lastInsertRowid }
  atomic(fn) {
    this.db.exec('BEGIN IMMEDIATE')
    try { const result=fn(); this.db.exec('COMMIT'); return result }
    catch(error) { this.db.exec('ROLLBACK'); throw error }
  }
  user(id) { return this.get('SELECT * FROM users WHERE id=?',id) }
  catalog() {
    return {departments:this.all('SELECT * FROM departments'), categories:this.all('SELECT * FROM categories')}
  }
  dashboard(user) {
    const cases=this.all(select+` WHERE (?='Admin' OR (?='Head' AND r.department=?) OR r.owner=?) ORDER BY r.updated DESC,r.id DESC`,
      user.role,user.role,user.department,user.id)
    const alerts=this.all(`SELECT a.id,a.seen,e.request,e.action,e.created,e.status FROM alerts a
      JOIN events e ON e.id=a.event WHERE a.recipient=? ORDER BY a.id DESC`,user.id)
    return {user,...this.catalog(),cases,alerts}
  }
  detail(user,id) {
    const r=this.get(select+' WHERE r.id=?',id)
    check(r && (user.role==='Admin'||user.id===r.owner||(user.role==='Head'&&user.department===r.department)),404,'Request not found.')
    r.events=this.all(`SELECT e.*,u.name FROM events e JOIN users u ON e.actor=u.id WHERE request=? ORDER BY e.id`,id)
    return r
  }
  record(user,r,action,note,previous,now) {
    const event=this.run('INSERT INTO events(request,actor,action,note,previous,status,created) VALUES(?,?,?,?,?,?,?)',
      r.id,user.id,action,note,previous,r.status,now)
    const recipient=user.role==='Student'?this.get('SELECT id FROM users WHERE department=?',r.department).id:r.owner
    this.run('INSERT INTO alerts(recipient,event) VALUES(?,?)',recipient,event)
  }
  create(user,body,now=new Date().toISOString()) {
    check(user.role==='Student',403,'Only students can submit requests.')
    const {department,category}=body
    check(Number.isInteger(department)&&this.get('SELECT id FROM departments WHERE id=?',department))
    check(Number.isInteger(category)&&this.get('SELECT id FROM categories WHERE id=?',category))
    const course=field(body.course??'',0,80,'Course')
    const description=field(body.description,20,2000,'Description')
    const file=evidence(body.file)
    const id=this.run(`INSERT INTO requests(owner,department,category,course,description,status,updated)
       VALUES(?,?,?,?,?,'Pending',?)`,user.id,department,category,course,description,now)
    if(file) this.run('INSERT INTO attachments VALUES(?,?,?)',id,file.filename,file.content)
    const r=this.detail(user,id)
    this.record(user,r,'Submit','',null,now)
    return this.detail(user,id)
  }
  update(user,id,body,now=new Date().toISOString()) {
    const r=this.detail(user,id)
    check(user.role!=='Admin',403,'Administrator access is read-only.')
    check(body.version===r.version,409,'This case has changed. Refresh before continuing.')
    check(typeof body.action==='string')
    const {next,note}=transition(user.role,r.status,body.action,body.note)
    this.run('UPDATE requests SET status=?,updated=?,version=version+1 WHERE id=?',next,now,id)
    this.record(user,{...r,status:next},body.action,note,r.status,now)
    return this.detail(user,id)
  }
  mark(user,id) {
    check(this.get('SELECT id FROM alerts WHERE recipient=? AND id=?',user.id,id),404,'Alert not found.')
    this.run('UPDATE alerts SET seen=1 WHERE id=?',id)
    return {seen:true}
  }
  dismiss(user,id) {
    const a=this.get('SELECT seen FROM alerts WHERE recipient=? AND id=?',user.id,id)
    check(a,404,'Alert not found.')
    check(a.seen===1,409,'Mark the notification as read before dismissing it.')
    this.run('DELETE FROM alerts WHERE recipient=? AND id=?',user.id,id)
    return {dismissed:true}
  }
}
