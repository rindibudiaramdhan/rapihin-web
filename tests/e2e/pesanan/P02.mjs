import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,login,click:c,snap,goto,orders,visible:v,has,fit,viewport,key}=e
 const press=k=>e.page.keyboard.press(k)
 const count=async n=>a.equal(await l('tbody tr').count(),n)
 const box=s=>l(s).first().evaluate(el=>[el.offsetWidth,el.offsetHeight])
 async function seed(n=3){
 await e.page.evaluate(async({key,n})=>{
 const m=await import('/src/orders.js')
 const data=[5,3.5,3,2].slice(0,n).map((kg,i)=>({...m.demoOrders()[6],id:'RPH-'+(1100-i),status:i?'delivered':'ironing',actual:kg,weight:kg,total:m.quote(7000,kg),day:m.isoDay(-i)}))
 localStorage.setItem(key+'.empty',JSON.stringify(data))
 },{key,n})
 await goto('/customer?demo=kosong');await v('.customer-summary')
 }
 async function table(){
 await seed(4);await count(3)
 a.equal(await l('thead th').count(),7)
 a.deepEqual(await l('tbody td:nth-child(5)').evaluateAll(c=>c.map(x=>x.innerText.replace(/\D/g,''))),['45000','34500','31000'])
 await c('.history-toggle');await count(4);await c('.history-toggle');await count(3)
 await c('.customer-nav a');await count(4);await snap('semua')
 await b('Lacak');await has('Detail pesanan');a.match(await l('dialog[open]').innerText(),/1100/)
 await press('Escape')
 }
 async function rate(){
 await l('#history-detail-RPH-1099').press('Enter');await b('Beri rating')
 await l('[aria-label="4 bintang"]').check({force:true});await b('Simpan rating')
 await e.page.waitForFunction(()=>document.activeElement.id==='history-detail-RPH-1099')
 await e.page.reload();await has('4/5');await c('#history-detail-RPH-1099')
 a.equal(await l('dialog').getByText('Beri rating').count(),0);await snap('rating')
 }
 test('I02 U05 U07',async id=>{
 await login()
 if(id==='U07'){await viewport(390,844);await seed();await fit();await snap('mobile')}
 else await table()
 if(id!=='U05')await rate()
 return id==='U07'?'390 px, fokus kembali dan rating 4/5 sekali':'7 kolom, Rp45.000/34.500/31.000, 3→4→3→4, detail 1100'+(id==='I02'?', rating tunggal 4/5':'')
 })
 test('U01 U03 U04',async id=>{
 await goto('/customer');await e.page.waitForURL('**/customer/login');await login();await seed()
 await e.page.evaluate(()=>document.fonts.ready)
 a.deepEqual(await box('.customer-header'),[1280,64]);a.deepEqual(await box('.customer-hero'),[696,358]);a.deepEqual(await box('.order-cta'),[162,52]);a.deepEqual(await box('.customer-summary'),[488,358])
 a.equal(await l('progress').getAttribute('value'),'2')
 await has('RPH-1100');await snap()
 if(id==='U01')return 'Login wajib, header 64, hero 696×358, tombol 162×52, ringkasan RPH-1100 488×358 progres 2/3'
 if(id==='U03'){
 a.deepEqual(await box('.care-grid article'),[392,238]);a.equal(await l('.care-grid span').count(),3)
 a.match(await l('.care-grid').innerText(),/7.000/)
 await c('.order-cta');await v('.create-order');a.equal(await l('[name=service]').count(),3)
 return '3 ikon, 392×238, Rp7.000/kg dan tiga layanan setelah P03'
 }
 await e.page.evaluate(async()=>{(await import('/src/customer/useCustomerProfile.js')).customer.name='Contoh'.repeat(10)})
 for(const [w,h] of [[1023,768],[320,667]]){await viewport(w,h);await fit();await l('.order-cta').press('Tab');a.equal(await l('.care-grid :focus').count(),0);await snap('layanan')}
 return 'Nama panjang di 1023 dan 320 px, lebar tidak meluap, Tab melewati layanan'
 })
 test('U02',async()=>{
 await login();a.match(await l('.customer-summary').innerText(),/1048/);await c('.customer-summary button');await snap('harga');await press('Escape')
 await seed(0);await c('.customer-summary button');await v('.create-order');await snap('buat');await c('.create-order a');await v('#pesanan-aktif');a.equal((await orders(true)).length,0)
 return '1048 diprioritaskan, kosong dan batal tetap 0'
 })
 test('U06',async()=>{
 await login();await c('.customer-summary button');await b('Setujui harga');await c('.customer-summary button')
 await b('Simulasikan pembayaran gagal');await snap('gagal');a.equal((await orders())[0].status,'payment')
 await b('Ganti Metode dan Ulangi');await c('dialog[open] a');await b('Konfirmasi Pembayaran');a.equal((await orders())[0].status,'paid');await snap('paid')
 await e.page.evaluate(k=>localStorage.removeItem(k),key);await goto('/customer');await c('.customer-summary button');await b('Minta tinjau ulang')
 a.equal((await orders())[0].status,'disputed');await snap('disputed')
 return 'payment tetap saat gagal, ulang paid, cabang kedua disputed'
 })
 test('U08',async()=>{
 await login();await c('.history-toggle');await snap('awal')
 const buyer=e.page;e.page=await e.ctx.newPage();await login('mitra')
 await b('Terima Pesanan',l('#task-RPH-1047'));await snap('mitra');e.page=buyer
 await l('[data-order=RPH-1047]').getByText('Mitra menerima pesanan').waitFor();a.equal(await l('[data-order=RPH-1047]').count(),1);await snap()
 return 'RPH-1047 diterima lintas tab, 1 baris'
 })
 async function reorder(block){
 await seed()
 if(block)await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}})
 const again=()=>c('[data-order=RPH-1099] .sheet-btn')
 await again();a.equal(await l('#amount').inputValue(),'3.5');a.match(await l('.customer-quote').innerText(),/34.500/)
 await c('.create-order a');await v('tbody');await count(3);await again();await c('.create-order button.main');await has('Tambahkan satu');a.equal((await orders(true)).length,3)
 await b('Ambil foto demo');await b('Gunakan foto');await b('Ubah Alamat');await b('Rumah');await b('Gunakan alamat');await snap('draf');await c('.create-order button.main')
 await v('.customer-notice');await count(4);await snap('baru')
 if(block){await v('.customer-notice.warning');await e.page.reload();await v('tbody');await count(3)}
 else a.equal((await orders(true))[0].status,'requested')
 }
 test('U09 U11',async id=>{
 await login()
 if(id==='U11'){await reorder(true);await table()}
 await reorder(false)
 return 'Draf 3,5 kg Rp34.500, batal dan invalid 3, valid 4 requested'+(id==='U11'?', peringatan kuota dan reset 3 lalu ulang tabel dan pesan':'')
 })
 test('U10',async()=>{
 await login();await seed()
 for(const [w,h] of [[1280,900],[390,844]]){
 await viewport(w,h);await fit()
 if(w===1280)a.equal((await box('footer'))[1],67)
 const nav=l('footer nav');await nav.locator('a').first().focus();await press('Tab');await press('Tab');await press('Enter')
 await v('dialog[open]');await press('Escape');await press('Shift+Tab');await press('Enter');await snap('footer')
 await c('.customer-profile-trigger');await c('.profile-link');await v('.account-main');await e.page.goBack();await v('.customer-summary')
 await c('footer nav a:last-child');await e.page.waitForURL('**/customer/syarat-kebijakan**');await e.page.goBack();await v('.customer-summary')
 }
 return 'Footer 67, navigasi keyboard, bantuan, profil dan kebijakan di 1280 dan 390 px'
 })
 test('U12',async()=>{
 await login();await c('.customer-profile-trigger');await c('.profile-link');await v('.account-main');await snap('profil')
 await c('.customer-profile-trigger');await c('.customer-logout');await e.page.waitForURL('**/customer/login')
 return await regression(e.page)
 })
}
