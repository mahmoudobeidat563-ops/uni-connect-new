export function seed(store) {
  const departments=['Computer Science','Software Engineering','Cybersecurity','Computer Information Systems','Computer Engineering','Security and Networks Engineering']
  const categories=[
    ['Additional section','Explain why an extra section would help.'],
    ['Schedule conflict','Include both section numbers and meeting times.'],
    ['Section unavailable','Identify the full or unavailable sections.'],
    ['Rule exception','Describe the restriction and why you need an exception.'],
    ['Alternative course','Name the original course and the proposed alternative.']]
  const add=(...args)=>store.run('INSERT INTO users VALUES(?,?,?,?)',...args)
  add('1001','Lina Nasser','Student',null)
  add('1002','Omar Khalil','Student',null)
  add('9001','Noor Salem','Admin',null)
  departments.forEach((name,i)=>{
    store.run('INSERT INTO departments VALUES(?,?)',i+1,name)
    add(String(2001+i),['Dr. Zaid Ali','Dr. Maya Issa','Dr. Sami Adel','Dr. Hala Omar','Dr. Kareem Musa','Dr. Sara Amin'][i],'Head',i+1)
  })
  categories.forEach(([name,hint],i)=>store.run('INSERT INTO categories VALUES(?,?,?)',i+1,name,hint))
  const samples=[
    [1,3,'CS 211 · Data Structures','Both afternoon sections are full. Can I join a waiting list?','Reject','The waiting list closed on Monday. Please contact advising.'],
    [2,1,'SE 310 · Software Design','Our lab group needs an evening option because of the field placement.','Approve','We will forward the proposal to scheduling.'],
    [3,5,'CYS 321 · Network Security','Can I substitute the advanced networks elective for this course?'],
    [1,4,'CS 401 · Graduation Project','My prerequisite grade is pending. Can my case be reviewed now?','Approve','You may proceed to the registration office with the grade report.'],
    [1,2,'CS 352 · Database Systems','The morning lecture overlaps my programming lab on Sunday.','Ask for info','Which lecture and lab sections overlap?'],
    [1,1,'CS 342 · Operating Systems','All morning sections are full. Could another section open on Sunday?'],
    [1,3,'CS 201 · Programming II','Section three was cancelled. Please advise on a replacement.']]
  samples.forEach(([department,category,course,description,action,note],i)=>{
    const date=n=>new Date(Date.now()-((8-i)*22-n)*3600000).toISOString()
    const r=store.create(store.user(i===6?'1002':'1001'),{department,category,course,description},date(0))
    if(action) store.update(store.user(String(2000+department)),r.id,{version:1,action,note},date(4))
  })
}
