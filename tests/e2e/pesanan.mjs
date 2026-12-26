import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {release} from 'node:os'
const base='docs/testing/web-apps-customer-pesanan'
const read=p=>readFileSync(p,'utf8')
const write=(p,s)=>writeFileSync(p,s+'\n')
const plan=read('docs/web-apps-customer-pesanan.md')
const rows=s=>s.split(/\r?\n/).filter(l=>l.startsWith('| ')).map(l=>l.split('|').slice(1,-1).map(c=>c.trim()))
const list=rows(plan)
const stage=process.argv[2], num=Number(stage.slice(1)), sn=stage.slice(1)
const path=base+'/'+stage+'.md', stateFile=base+'/'+stage+'.json'
const design=list.find(r=>r[0]==='D'+String(num-1).padStart(2,'0'))
const source=design?.[1].match(/\((.*?)\)/)[1]
const scope=list.find(r=>r[0].startsWith(stage+' ·')) || ['Uji ulang demo','','Alur terpadu dari awal']
const initial=list.find(r=>r[0]===stage && r[1]==='I'+sn)
const cases=new Map()
if(initial) cases.set(initial[1],initial.slice(2,5))
if(source)for(const row of rows(read('docs/'+source)))if(/^U\d+$/.test(row[1]))cases.set(row[1],row.slice(2,5))
if(num===1)cases.set('S01',['Data lama dan batas satuan','Periksa ID, biaya, waktu, kelayakan dan status','kg lama tetap terbaca, pcs bulat, WIB dan ID unik'])
const history=existsSync(stateFile)?JSON.parse(read(stateFile).replaceAll('file:///'+process.cwd().replaceAll('\\','/'),'.')):[]
const latest=id=>history.filter(h=>h.id===id).at(-1)
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
const rev=git('rev-parse','--short','HEAD')
const status=id=>latest(id)?.status||'Belum diuji'
const clean=s=>String(s).replace(/\x1b\[[0-9;]*m/g,'').replaceAll('|','¦').replace(/\s+/g,' ').replaceAll(process.cwd(),'.').replaceAll('file:///'+process.cwd().replaceAll('\\','/'),'.').slice(0,360)
for(const h of history)h.actual=clean(h.actual)
mkdirSync(base,{recursive:true})
function report(){
 const ids=[...cases.keys()]
 const summary=['Lulus','Gagal','Terhambat','Belum diuji'].map(v=>ids.filter(id=>status(id)===v).length)
 const pass=summary[0]===ids.length && ids.length>0
 const lines=['# '+scope[0],'[Indeks](README.md) · [Rencana dan penyesuaian A1–A8](../../web-apps-customer-pesanan.md)'+(source?' · [Desain '+design[0]+'](../../'+source+')':''),'## Rencana',scope[2],
 'Target '+rev+' dengan perubahan lokal. Windows, Node 22.16+, Edge headless melalui Playwright, Vite lokal, viewport simulasi 1280 × 900 kecuali disebut lain. Data demo fiktif. Risiko perubahan lintas peran, penyimpanan dan status. Semua kasus mengikuti penyesuaian rencana terpadu.',
 'Perintah dari root proyek `node tests/e2e/pesanan.mjs '+stage+'`. Gunakan argumen plan untuk rencana atau ID untuk uji ulang. [Skrip](../../../tests/e2e/pesanan.mjs).',
 '## Kasus dan hasil terbaru',
 '| ID | Kondisi | Langkah | Ekspektasi | Aktual | Status |\n|---|---|---|---|---|---|\n'+ids.map(id=>'| '+[id,...cases.get(id),latest(id)?.actual||'—',status(id)].join(' | ')+' |').join('\n'),
 '## Riwayat pelaksanaan dan bukti','Penguji Codex. Waktu UTC. Setiap percobaan memuat revisi dan lingkungan aktual.',
 ...history.map(h=>'### '+h.id+' · '+h.status+' · '+h.time+'\n\n'+h.env+'\n\n'+h.actual+'\n\n'+h.files.map(f=>(!f.endsWith('.png')?'[':'![')+h.id+' '+f.split('/').at(-1)+']('+f+')').join('\n\n')),
 '## Temuan dan uji ulang',history.filter(h=>h.status!=='Lulus').map(h=>h.id+' · '+h.actual+' → status terbaru '+status(h.id)).join('\n\n')||'Belum ada kegagalan tercatat.',
 '## Kesimpulan',summary.join(' / ')+' (lulus / gagal / terhambat / belum diuji). '+(pass?'Lulus':'Belum lulus seluruhnya')+'.']
 write(path,lines.join('\n\n'))
 write(stateFile,JSON.stringify(history,null,2))
 const reports=['# Web Apps Customer - Pesanan · Laporan uji','[Ringkasan, temuan dan PDF](ringkasan.md) · [Galeri uji ulang](P13.md)','[Rencana](../../web-apps-customer-pesanan.md) · [Skrip](../../../tests/e2e/pesanan.mjs)']
 for(let i=1;i<=13;i++){
 const key='P'+String(i).padStart(2,'0'), file=base+'/'+key+'.md'
 if(existsSync(file)){const doc=read(file);reports.push('['+doc.split('\n')[0].slice(2)+']('+key+'.md) · '+doc.trim().split('\n').at(-1))}
 }
 write(base+'/README.md',reports.join('\n\n'))
 return pass
}
const tests={}
const test=(ids,fn)=>ids.split(' ').forEach(id=>tests[id]=fn)
let browser,server,ctx,page,files,outside,errors,dir
const url='/customer',key='rapih.in.customer.orders'
const loc=s=>page.locator(s)
const click=async s=>loc(s).first().click()
const button=(name,root=page)=>root.getByRole('button',{name,exact:true}).first().click()
const visible=async s=>loc(s).first().waitFor()
const body=()=>loc('body').innerText()
const has=async t=>page.getByText(t,{exact:false}).first().waitFor()
const goto=async p=>{await page.goto(p);await visible('#app > *')}
const orders=(empty=false)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),key+(empty?'.empty':''))
async function snap(label='hasil'){
 await page.evaluate(()=>document.fonts.ready)
 const {width,height}=page.viewportSize()
 const f=dir+'-'+label+'-'+width+'x'+height+(files.includes(dir+'-'+label+'-'+width+'x'+height+'.png')?'-'+files.length:'')+'.png'
 await page.screenshot({path:base+'/'+f,fullPage:true,animations:'disabled',mask:[loc('input[type=password], .login-form input, .customer-avatar, .customer-profile-name')]})
 files.push(f)
}
async function login(role='customer'){
 await goto('/'+role+'/login')
 if(role==='mitra')await button('Hubungi Customer Support')
 if(role==='customer')await button('Bantuan masuk')
 await page.getByText('Gunakan akun demo',{exact:true}).click()
 await click('.login-form .primary')
 await visible(role==='customer'?'#pesanan-aktif':role==='mitra'?'.board':'.ops-tag')
}
const viewport=(width,height)=>page.setViewportSize({width,height})
const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
function artifact(name){const f=dir+'-'+name;files.push(f);return base+'/'+f}
const env={artifact,get page(){return page},set page(v){page=v},get ctx(){return ctx},url,key,loc,click,button,visible,body,has,goto,orders,snap,login,viewport,fit,test,cases,assert}
if(num===1){
 test('S01',async()=>{
 const m=await import('../../src/orders.js')
 const data=m.demoOrders()
 assert.equal(new Set(data.map(o=>o.id)).size,data.length)
 assert.equal(m.nextOrderId(data),'RPH-1049')
 assert.equal(m.unitOf(data[0]),'kg')
 assert.equal(m.amountOf(data[0]),3)
 assert.equal(m.quote(7000,4),38000)
 assert.equal(m.quote(7000,.5),17000)
 assert.ok(m.validAmount('pcs',2)&&!m.validAmount('pcs',1.5)&&!m.validAmount('kg',30.1))
 assert.ok(m.canCancel(data[1])&&!m.canCancel(data[0])&&!m.isActive({status:'cancelled'}))
 assert.ok(m.isPaid({status:'paid'})&&!m.isPaid({status:'payment'}))
 const stamp=m.formatWib('2026-12-19T01:15:00Z')
 assert.match(stamp,/08[.:]15 WIB/)
 return 'ID baru RPH-1049, 3 kg lama, 4 kg Rp38.000, minimum Rp17.000, 1,5 pcs ditolak, '+stamp+' · requested → accepted → pickup → review ↔ disputed → payment → paid → ironing → ready → returning → delivered. Pembatalan sebelum pickup.'
 })
 test('I01',async()=>{
 await goto(url)
 await page.waitForURL('**/customer/login')
 await login()
 const start=await body()
 assert.match(start,/RPH-1048/)
 await snap('awal')
 await goto(url+'?demo=kosong')
 await has('Belum ada pesanan aktif')
 await page.reload()
 await has('Belum ada pesanan aktif')
 assert.equal((await orders(true)).length,0)
 await snap('kosong')
 await goto(url)
 await has('RPH-1048')
 assert.equal(await body(),start)
 assert.equal((await orders()).length,0)
 return 'Tamu → /customer/login, standar RPH-1048, kosong 0 setelah refresh, teks standar identik dan tanpa penulisan data.'
 })
}else await (await import('./pesanan/'+stage+'.mjs')).default(env)
report()
if(process.argv[3]==='plan')process.exit()
const run=process.argv.slice(3)
if(run[0]==='resume'){run.splice(0,1,...[...cases.keys()].filter(id=>status(id)!=='Lulus'));if(!run.length)process.exit()}
let current=run[0]||cases.keys().next().value
try{
 server=await createServer({server:{host:'127.0.0.1',port:5197},logLevel:'error'})
 await server.listen()
 browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'msedge'})
 for(const id of run.length?run:cases.keys()){
 current=id
 files=[];outside=[];errors=[]
 dir='bukti/'+stage+'/'+id+'-'+(history.filter(h=>h.id===id).length+1)
 ctx=await browser.newContext({baseURL:server.resolvedUrls.local[0],viewport:{width:1280,height:900},reducedMotion:'reduce',timezoneId:'Asia/Jakarta'})
 ctx.setDefaultTimeout(4000)
 ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.protocol.startsWith('http')&&u.hostname!=='127.0.0.1'){outside.push(u.hostname);return r.abort()}return r.continue()})
 page=await ctx.newPage()
 let result='Lulus',actual
 try{
 assert.ok(cases.has(id)&&tests[id],id+' belum dipetakan')
 actual=await tests[id](id)
 assert.ok(actual)
 assert.deepEqual(outside,[])
 assert.deepEqual(errors,[])
 actual+=' · 0 permintaan eksternal, 0 galat halaman.'
 }catch(e){
 result='Gagal';actual=clean(e.message+' '+errors.join(' '));console.error(e.stack?.slice(0,650))
 if(!page.isClosed()&&!page.url().includes('login'))await snap('temuan').catch(()=>{})
 }
 history.push({id,status:result,actual:clean(actual),files,time:new Date().toISOString(),env:rev+' + perubahan lokal · Windows '+release()+' · Node '+process.version+' · Edge '+browser.version()})
 report();console.log(id,result,clean(actual))
 await ctx.close()
 if(result!=='Lulus'){process.exitCode=1;break}
 }
}catch(e){
 console.error(e.message.slice(0,600))
 history.push({id:current,status:'Terhambat',actual:clean(e.message.split('\n')[0]),files:[],time:new Date().toISOString(),env:rev+' · Windows '+release()+' · Node '+process.version})
 report();process.exitCode=1
}finally{await browser?.close();await server?.close()}
console.log(report()?'LULUS '+stage:'Belum lengkap '+stage)
