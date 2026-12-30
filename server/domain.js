export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status }
}
export function check(ok, status = 422, message = 'Check the submitted fields.') {
  if (!ok) throw new Problem(status, message)
}
export function field(value, min, max, label) {
  check(typeof value === 'string' && !value.includes('\0'))
  const s = value.trim()
  check([...s].length >= min && [...s].length <= max, 422, label+' must contain '+min+'–'+max+' characters.')
  return s
}
export function transition(role, status, action, value) {
  const note = field(value ?? '', ['Approve','Mark approved'].includes(action) ? 0 : 1, 1000, 'Comment')
  const rules = role === 'Head' ? {
    Pending: {Approve:'Approved', Reject:'Rejected','Ask for info':'Needs info'},
    Approved:{Reopen:'Pending'}, Rejected:{Reopen:'Pending'}
  } : role === 'Student' ? {'Needs info':{Reply:'Pending'}} : {}
  const choices = rules[status] ?? {}
  const next = action === 'Comment' && role === 'Head' ? status :
    Object.hasOwn(choices, action) ? choices[action] : null
  check(next,409,'This action is unavailable. Refresh the request to see its current state.')
  return {next,note}
}
export function evidence(file) {
  if (file == null) return
  const filename = field(file.filename,1,100,'Filename')
  check(/^[\p{L}\p{N} _().-]+\.(pdf|png|jpg|jpeg)$/iu.test(filename),422,'Choose a PDF, PNG or JPEG with a simple filename.')
  check(typeof file.data === 'string')
  const content = Buffer.from(file.data,'base64')
  check(content.length <= 1048576 && content.toString('base64') === file.data,422,'Invalid file or file over 1 MiB.')
  const signature = /\.pdf$/i.test(filename) ? '255044462d' : /\.png$/i.test(filename) ? '89504e470d0a1a0a' : 'ffd8ff'
  check(content.subarray(0,8).toString('hex').startsWith(signature),422,'File content does not match its extension.')
  return {filename,content}
}
