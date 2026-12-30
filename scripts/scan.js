import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const lock=JSON.parse(readFileSync('package-lock.json','utf8'))
assert.deepEqual(Object.keys(lock.packages),[''],'Review new dependencies and enable npm audit')
for(const dir of ['public','server']) for(const name of readdirSync(dir).filter(n=>n.endsWith('.js'))){
  const src=readFileSync(dir+'/'+name,'utf8')
  assert.doesNotMatch(src,/\beval\s*\(|new Function\(|node:child_process|BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{30}|dckr_pat_[\w-]{18}/,name)
}
console.log('Local guard checks passed: dependency list, dynamic evaluation, subprocess imports and selected key patterns. Not a vulnerability audit.')
