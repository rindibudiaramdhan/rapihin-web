import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdirSync,writeFileSync} from 'node:fs'
export async function regression(page,filter='^AL-',stages=filter?['1','2','3']:[]){
 const dir='test-results/pesanan-'+Date.now()
 mkdirSync(dir,{recursive:true})
 const env={...process.env, QA_URL:new URL(page.url()).origin,QA_DIR:dir+'/mitra',DASHBOARD_EVIDENCE:dir+'/dashboard'}
 const passed=[]
 for(const args of [['node_modules/vite/bin/vite.js','build'],...stages.map(n=>['tests/e2e/customer-dashboard.mjs',n]),...(filter?[['tests/e2e/mitra.mjs',filter]]:[])]){
   try{
     const {stdout}=await promisify(execFile)(process.execPath,args,{env,maxBuffer:8000000})
     writeFileSync(dir+'/'+args.at(-1).replace(/[^a-z0-9]/gi,'')+'.txt',stdout)
     passed.push(args.join(' ')+' → 0')
   }catch(e){console.error(e.stdout?.slice(-420),e.stderr?.slice(-750));throw new Error(args.join(' ')+' '+e.stderr?.slice(-570))}
 }
 return passed.join(', ')
}
