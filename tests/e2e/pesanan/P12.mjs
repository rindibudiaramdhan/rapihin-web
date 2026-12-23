import {demo} from './demo.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,cases,login,snap}=e
 cases.set('R01',['Vite lokal, data bersih','Jalankan npm run test:mitra lengkap, periksa hasil setiap ID','Semua lulus, tanpa regresi pendaftaran, tugas, pendapatan, atau transfer'])
 cases.set('R02',['Vite lokal','Jalankan npm run build dan dashboard 1, 2, 3','Kode keluar 0'])
 cases.set('R03',['Profil dan foto','Jalankan regresi profil dan foto dengan akses Buat Pesanan baru','Profil, alamat dan avatar tetap terpisah dari pesanan'])
 cases.set('R04',['Sesi baru','Batalkan satu pesanan sebelum Mitra berangkat, cek Customer, Mitra dan Admin','Status cancelled bertahan tanpa pembayaran atau rating'])
 cases.set('R05',['Kuota diblokir','Buat pesanan, kembali ke daftar lalu muat ulang','Peringatan terlihat, perubahan sementara hilang setelah refresh'])
 cases.set('R06',['Sesi baru, VA dan QRIS','Ulang dari Buat Pesanan, minta tinjau ulang, bayar gagal dan pulih, cetak struk, selesaikan dan beri rating','Satu paid, struk sama, satu rating dan draf bersih'])
 const {journey,cancel,blocked}=demo(e)
 test('I12',()=>journey())
 test('R04',cancel)
 test('R05',blocked)
 test('R06',()=>journey(true,true))
 test('R02',async()=>{await login();await snap('awal');return regression(e.page,'',['1','2','3'])})
 test('R03',async()=>{
 await login();await e.click('.customer-profile-trigger');await e.click('.profile-link');await e.visible('.account-create');await snap('profil')
 const dir='test-results/profil-'+Date.now(),env={...process.env,PROFILE_EVIDENCE:dir+'/profil',PHOTO_EVIDENCE:dir+'/photo'}
 for(const [script,arg] of [['customer-profile','demo'],['customer-profile-photo','4']]){
 try{
 const {stdout}=await promisify(execFile)(process.execPath,['tests/e2e/'+script+'.mjs',arg],{env,maxBuffer:8000000})
 console.log(stdout.slice(-180))
 }catch(err){console.error(dir,err.stderr.slice(-500),err.stdout.slice(-500));throw Error(script+' '+err.message.slice(-280))}
 }
 return 'customer-profile.mjs demo dan customer-profile-photo.mjs 4 → 0, termasuk profil 2 dan 7. Kamera virtual. UF4.5 perangkat fisik profil terpisah tidak tersedia di lingkungan ini.'
 })
 test('R01',async()=>{
 await login();await snap('akses')
 const dir='test-results/integrasi-'+Date.now()
 mkdirSync(dir,{recursive:true})
 const env={...process.env,QA_DIR:dir,QA_URL:new URL(e.page.url()).origin}
 const npm=process.execPath.replace(/node\.exe$/i,'node_modules/npm/bin/npm-cli.js')
 let failed=false
 try{await promisify(execFile)(process.execPath,[npm,'run','test:mitra'],{env,maxBuffer:10000000})}
 catch(err){failed=true;if(!err.stdout?.includes('mitra.mjs'))throw err;console.error(err.stderr?.slice(-350))}
 const entries=Object.entries(JSON.parse(readFileSync(dir+'/results.json')).results)
 const bad=entries.filter(([,r])=>r.status!=='Lulus')
 const lines=entries.map(([id,r])=>id+' · '+r.status+' · '+r.width+' × '+r.height)
 writeFileSync(e.artifact('mitra.txt'),['npm run test:mitra',...lines].join('\n'))
 if(bad.length)throw Error(bad.map(([id,r])=>id+' '+r.actual?.slice(0,100)).join(', '))
 e.assert.ok(!failed&&entries.length>0,'Regresi Mitra tidak selesai')
 return 'npm run test:mitra → 0. '+entries.length+' kasus lulus.'
 })
}
