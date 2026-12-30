import {execFileSync} from 'node:child_process'
import {cpSync,readFileSync,readdirSync} from 'node:fs'
for(const dir of ['server','public']) {
  for(const file of readdirSync(dir).filter(f=>f.endsWith('.js')))
    execFileSync(process.execPath,['--check',dir+'/'+file])
  cpSync(dir,'dist/'+dir,{recursive:true})
}
JSON.parse(readFileSync('public/openapi.json','utf8'))
cpSync('package.json','dist/package.json')
cpSync('LUCIDE-LICENSE.txt','dist/LUCIDE-LICENSE.txt')
console.log('Built dist/ with checked browser and API modules.')
