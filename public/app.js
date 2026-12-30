const app=document.querySelector('#app'), toast=document.querySelector('#toast')
const icon=(name,size=19)=>`<svg width="${size}" height="${size}" aria-hidden="true"><use href="/icons.svg#${name}"/></svg>`
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date=(s,time=false)=>new Date(s).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',...(time?{hour:'2-digit',minute:'2-digit'}:{})})
const ref=id=>'UC-'+String(id).padStart(4,'0')
const states={'Pending':['Clock3','amber'],'Needs info':['MessageCircleMore','blue'],'Approved':['CircleCheck','green'],'Rejected':['CircleX','rose']}
const badge=s=>`<span class="badge ${states[s][1]}">${icon(states[s][0],15)}${s}</span>`
const brand=`<div class="brand"><b>${icon('GraduationCap',29)}</b>UniConnect</div>`
const button=(href,label,symbol='Plus')=>`<a class="button" href="#${href}">${icon(symbol)}${label}</a>`
const roleGuide={Student:'Submit new course requests, follow their status and reply to department questions.',Head:'Review the requests sent to your department and record a decision.',Admin:'Monitor all department queues with read-only access.'}
let data, detail, filter='', query='', timer, epoch=0, busy=false
const page=()=>location.hash.slice(1)||'home'
function notify(msg) {
  clearTimeout(timer); toast.textContent=msg
  timer=setTimeout(()=>toast.textContent='',4200)
}
async function api(path, method='GET',body) {
  const res=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const result=await res.json()
  if(!res.ok) throw Object.assign(new Error(result.error),{status:res.status})
  return result
}
async function login(msg='') {
  const accounts=await api('accounts')
  data=detail=null
  app.innerHTML=`<main class="login"><section>${brand}<div class="intro">
    <div class="eyebrow">Registration support</div><h1>Welcome back</h1>
    <p>Sign in to manage course requests at JUST.</p>
    <form id="login"><label>Demo account<select name="id">${accounts.map(u=>`<option data-role="${esc(u.role)}" value="${u.id}">${u.id} · ${u.role} · ${esc(u.destination||u.name)}</option>`).join('')}</select></label>
    <p id="role-guide" class="role-guide">${roleGuide[accounts[0].role]}</p>
    <label>Demo password<input name="password" type="password" autocomplete="current-password" required placeholder="Copy the password from the terminal"></label>
    <label class="show-password"><input type="checkbox" id="show-password"> Show password</label>
    <div class="error" role="alert">${esc(msg)}</div><button>Sign in ${icon('ArrowRight')}</button></form>
    <small>${icon('LockKeyhole',16)} Local demo · Use fictional information only.</small></div>
    <small>Jordan University of Science and Technology</small></section>
    <aside><h2>One place for your<br>course requests.</h2><p>Ask your department, reply to questions and follow each decision.</p><img src="/campus.svg" alt=""></aside></main>`
}
function shell(content) {
  const {user:u,alerts}=data, student=u.role==='Student',n=alerts.filter(a=>!a.seen).length
  const nav=(id,s,name)=>`<a href="#${id}" class="${page()===id||(id==='cases'&&page().startsWith('case/'))?'active':''}">${icon(s)}${name}${id==='alerts'&&n?'<b>'+n+'</b>':''}</a>`
  return `<div class="layout"><aside class="side">${brand}<nav>
  ${nav('home','LayoutDashboard','Dashboard')}${nav('cases','Files',student?'My requests':'Requests')}${student?nav('new','Plus','New request'):''}
  ${nav('alerts','Bell','Notifications')}</nav>
  <div class="bottom"><div class="person"><b>${u.name.replace('Dr. ','').split(' ').map(s=>s[0]).join('')}</b><div><strong>${esc(u.name)}</strong><small>${u.role==='Head'?'Department head':u.role} · ${u.id}</small></div></div>
  <button class="logout" data-action="logout">${icon('LogOut')}<span>Sign out</span></button></div></aside>
  <main class="main"><header><div>${icon('Building2')}<span>Jordan University of Science and Technology</span><strong>JUST</strong></div>
  <div><span class="demo">Local demo</span><a class="bell" aria-label="Notifications" href="#alerts">${icon('Bell',21)}${n?'<i></i>':''}</a></div></header>
  <div class="wrap">${content}</div></main></div>`
}
function home() {
  const {user:u,cases,departments}=data
  const student=u.role==='Student',count=cases.filter(r=>r.status===(student?'Needs info':'Pending')).length
  const name=u.role==='Head'?u.name.split(' ').slice(0,2).join(' '):u.name.split(' ')[0]
  const message=count?count+' request'+(count===1?'':'s')+(count===1?' needs':' need')+(student?' your reply.':' review.'):'You’re all caught up.'
  return `<section class="banner"><div class="eyebrow">${student?'Student portal':u.role==='Head'?esc(departments.find(d=>d.id===u.department).name):'Department overview'}</div>
    <h1>Welcome, ${esc(name)}</h1><p>${message}</p>
    ${student?button('new','New request'):button('cases','View requests','Files')}</section>
  <section class="stats">${Object.entries(states).map(([s,[ic,color]])=>`<button data-filter="${s}"><span class="statIcon ${color}">${icon(ic,23)}</span><span>${s}<strong>${cases.filter(r=>r.status===s).length}</strong></span></button>`).join('')}</section>
  ${u.role==='Admin'?`<section class="panel"><h2>Department workload</h2>${departments.map(d=>{const rows=cases.filter(r=>r.department===d.id);return `<div class="pair">${d.name}<strong>${rows.filter(r=>['Pending','Needs info'].includes(r.status)).length} open · ${rows.length} total</strong></div>`}).join('')}</section>`:''}
  <section class="panel"><div class="row"><h2>Recent requests</h2><a class="link" href="#cases">View all ${icon('ArrowRight',16)}</a></div>${table(cases.slice(0,5))}</section>`
}
function table(rows) {
  if(!rows.length) return `<div class="empty">${icon('Inbox',36)}<h3>No requests found</h3>${query||filter?'Try a different course, ID or status.':'New submissions will appear here.'}</div>`
  return `<div class="grid labels"><span>Request</span><span>Department</span><span>Status</span><span>Updated</span><span></span></div>`+
  rows.map(r=>`<a class="grid item" href="#case/${r.id}"><div><strong>${esc(r.course||r.kind)}</strong><small>${ref(r.id)} · ${esc(r.course?r.kind:r.student)}</small></div>
    <span class="dept">${esc(r.destination)}</span>${badge(r.status)}<span class="date">${date(r.updated)}</span>${icon('ChevronRight',17)}</a>`).join('')
}
function results() {
  return table(data.cases.filter(r=>(!filter||r.status===filter)&&[ref(r.id),r.course,r.destination,r.student,r.kind].join(' ').toLowerCase().includes(query.toLowerCase().trim())))
}
function cases() {
  return `<div class="row"><h1>${data.user.role==='Student'?'My requests':'Requests'}</h1>${data.user.role==='Student'?button('new','New request'):''}</div>
    <section class="panel"><div class="tools"><input type="search" aria-label="Search requests" placeholder="Search by course, ID, student or department" id="search" value="${esc(query)}">
    <select id="filter" aria-label="Filter by status"><option value="">All statuses</option>${Object.keys(states).map(s=>`<option ${filter===s?'selected':''}>${s}</option>`).join('')}</select></div><div id="results">${results()}</div></section>`
}
const back=`<a class="link back" href="#cases">${icon('ArrowLeft',16)} Requests</a>`
function create() {
  const options=list=>list.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')
  return back+`<h1>New request</h1><form id="new" class="panel form">
    <label>Department<select name="department" required><option value="">Select the department offering the course</option>${options(data.departments)}</select></label>
    <label>Request type<select name="category" required><option value="">Select a type</option>${options(data.categories)}</select><small id="hint"></small></label>
    <label>Course (optional)<input name="course" maxlength="80" placeholder="e.g. CS 352 · Database Systems"></label>
    <label>Description<textarea name="description" minlength="20" maxlength="2000" required placeholder="Describe what happened and what you need."></textarea><small>20–2,000 characters · Use fictional information only.</small></label>
    <label>Supporting file (optional)<input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png"><small>One PDF, JPG or PNG up to 1 MiB.</small></label>
    <div role="alert" class="error"></div><div class="actions"><button>${icon('Send')} Submit request</button><a href="#home">Cancel</a></div></form>`
}
function view(r) {
  const head=data.user.role==='Head'
  const actions=head?[...(r.status==='Pending'?['Ask for info','Approve','Reject']:r.status==='Needs info'?[]:['Reopen']),'Comment']:
    data.user.role==='Student'&&r.status==='Needs info'?['Reply']:[]
  return back+`<div class="row"><h1>${ref(r.id)}</h1>${badge(r.status)}</div><div class="details"><div>
  <section class="panel pad"><h2>${esc(r.course||r.kind)}</h2><p>${esc(r.kind)} · ${esc(r.destination)}</p>
    <small>${esc(r.student)} · ${date(r.events[0].created,true)}</small><p class="note">${esc(r.description)}</p>
    ${r.filename?`<a class="link" href="/api/requests/${r.id}/attachment">${icon('Paperclip')}${esc(r.filename)}</a>`:''}
    <small>Department approval does not enroll you in a course.</small></section>
    ${actions.length?`<form id="update" class="panel form"><h2>${head?'Review request':'Reply to department'}</h2>
    <label>Action<select name="action">${actions.map(a=>'<option>'+a+'</option>').join('')}</select></label>
    <label>Comment<textarea maxlength="1000" name="note" required placeholder="Write a message for the case history"></textarea><small>Required unless approving.</small></label>
    <div class="error" role="alert"></div><button>${icon('Send')} Save update</button></form>`:''}</div>
    <section class="panel pad"><h2>Request history</h2>${[...r.events].reverse().map(e=>`<article><strong>${esc(e.action)} · ${esc(e.status)}</strong><small>${esc(e.name)} · ${date(e.created,true)}</small><div class="note">${esc(e.note)}</div></article>`).join('')}</section></div>`
}
function alerts() {
  const unread=data.alerts.filter(a=>!a.seen).length
  return `<div class="row"><h1>Notifications</h1><span class="notification-count">${unread} unread</span></div><section class="panel">`+(data.alerts.map(a=>`<div class="alert ${a.seen?'':'unread'}"><a href="#case/${a.request}"><strong>${ref(a.request)} · ${esc(a.action)}</strong><small>${a.status} · ${date(a.created,true)}</small></a>${a.seen?`<button class="link secondary-action" data-dismiss="${a.id}">Dismiss</button>`:`<button class="link" data-read="${a.id}">Mark read</button>`}</div>`).join('')||'<div class="empty">No notifications yet.</div>')+'</section>'
}
async function render(quiet=false) {
  const id=++epoch,p=page()
  if(!quiet) app.innerHTML='<p class="loading">Loading requests…</p>'
  try {
    const next=await api('requests')
    const r=/^case\/\d+$/.test(p)?await api('requests/'+p.split('/')[1]):null
    if(id!==epoch)return
    if(quiet && (document.activeElement.matches('input,textarea,select')||document.querySelector('#update')?.elements.note.value||busy))return
    if(quiet && JSON.stringify([next,r])===JSON.stringify([data,detail]))return
    data=next; detail=r
    const body=r?view(r):p==='new'&&data.user.role==='Student'?create():p==='cases'?cases():p==='alerts'?alerts():home()
    app.innerHTML=shell(body)
    if(!quiet)scrollTo(0,0)
  } catch(e) {
    if(id!==epoch)return
    if(e.status===401) { try {return await login()}catch{} }
    if(quiet)return notify('Refresh failed. Check the server.')
    app.innerHTML=`<div class="empty"><h2>${esc(e.message)}</h2><button data-action="retry">Retry</button> <a href="#home">Dashboard</a></div>`
  }
}
app.addEventListener('input',({target:t})=>{
  if(t.id==='show-password')t.form.elements.password.type=t.checked?'text':'password'
  if(t.name==='id'&&t.form?.id==='login')document.querySelector('#role-guide').textContent=roleGuide[t.selectedOptions[0].dataset.role]||''
  if(t.id==='search'||t.id==='filter') {
    if(t.id==='search')query=t.value; else filter=t.value
    document.querySelector('#results').innerHTML=results()
  }
  if(t.name==='category')document.querySelector('#hint').textContent=data.categories.find(c=>c.id===+t.value)?.hint||''
  if(t.name==='action')t.form.elements.note.required=t.value!=='Approve'
})
app.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b||busy)return
  try {
    if(b.dataset.action==='logout'){await api('session','DELETE');history.replaceState(null,'','#home');query=filter='';await render()}
    if(b.dataset.action==='retry')await render()
    if(b.dataset.filter){query='';filter=b.dataset.filter;location.hash='cases'}
    if(b.dataset.read){await api('alerts/'+b.dataset.read,'PUT',{seen:true});await render()}
    if(b.dataset.dismiss){await api('alerts/'+b.dataset.dismiss,'DELETE');await render();notify('Notification dismissed')}
  }catch(error){notify(error.message)}
})
app.addEventListener('submit',async e=>{
  e.preventDefault()
  if(busy)return
  const form=e.target, b=form.querySelector('button'), error=form.querySelector('.error')
  const body=Object.fromEntries(new FormData(form))
  busy=true; b.disabled=true; error.textContent=''; b.setAttribute('aria-busy','true')
  try {
    if(form.getAttribute('id')==='login') {
      await api('session','POST',body);history.replaceState(null,'','#home');await render()
    } else if(form.getAttribute('id')==='new') {
      if([...body.description.trim()].length<20)throw Error('Enter at least 20 characters after trimming spaces.')
      body.department=+body.department;body.category=+body.category
      const file=body.file;delete body.file
      if(file.name) {
        if(file.size>1048576)throw Error('Choose a file up to 1 MiB.')
        const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('Cannot open file.'));reader.readAsDataURL(file)})
        body.file={filename:file.name,data}
      }
      const r=await api('requests','POST',body)
      filter=query='';location.hash='case/'+r.id;notify(ref(r.id)+' submitted')
    } else {
      await api('requests/'+detail.id,'PUT',{...body,version:detail.version});await render();notify('Request updated')
    }
  } catch(err) {
    error.textContent=err.message
    if(err.status===401&&form.getAttribute('id')!=='login')await render()
  } finally {busy=false;b.disabled=false;b.removeAttribute('aria-busy')}
})
window.onhashchange=()=>{if(page()==='home')filter=query='';render()}
setInterval(()=>{if(data&&!document.hidden&&!busy&&page()!=='new')render(true)},15000)
render()

