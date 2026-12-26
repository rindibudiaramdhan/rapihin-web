import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {path,row,card,tab,write,expand,create,sizes,escape,state}=helpers(e)
 const sample={id:'RPH-1100',status:'pickup',serviceId:'daily',day:'2026-12-23',slot:'08–11',customer:'Rani Contoh',address:'Jl. Contoh 1',partnerName:'Dita Demo',plate:'DEMO-01',perfume:'Lavender racik',note:'Lipat kemeja',weight:5,estimate:45000,activity:[{label:'Pesanan dibuat',at:'2026-12-23T02:30Z'},{label:'Mitra menuju lokasi',at:'2026-12-23T03:15Z'}]}
 const demo=async(x={})=>{await write([{...sample,...x}],true);await goto('/customer?demo=kosong');await b('Lacak',row(1100));await v('.tracking')}
 const contact=async t=>{
 if(t==='Mitra'){
  await b('Hubungi Mitra');await v('.chat-grid');await snap('chat-mitra')
  await c('.chat-detail');await v('.tracking');return
 }
 await b('Hubungi '+t);await b('Simulasikan gagal');await has('Simulasi gagal');await snap(t+'-gagal');await b('Coba Lagi');await b('Simulasikan berhasil');await has('Simulasi berhasil');await snap(t+'-sukses');await escape();a.equal(await l('button:focus').innerText(),'Hubungi '+t)
 }
 test('I04 U05',async id=>{
 const fresh=id==='I04',n=fresh?1049:1041
 if(fresh)await create();else await login()
 const buyer=await tab(),partner=e.page
 if(fresh){await b('Terima Pesanan',card(n));await b('Mulai penjemputan',card(n))}
 e.page=buyer;await expand();await b('Lacak',row(n));await v('.tracking');await snap('lacak')
 if(fresh)await contact('Mitra')
 e.page=partner;await b('Catat berat aktual',card(n));await l('dialog[open] input').fill('4');await snap('mitra');await b('Simpan berat',l('dialog[open]'))
 e.page=buyer;await has('Status pesanan');a.equal(await l('.tracking').count(),0);await snap('berubah');await c('main .op-btn');await b('Tinjau harga',row(n));await has('38.000');await snap('review')
 if(fresh){
 await b('Minta tinjau ulang');a.equal((await state(n)).status,'disputed');e.page=partner;await b('Perbarui berat aktual',card(n));await l('dialog[open] input').fill('2');await b('Simpan berat',l('dialog[open]'))
 e.page=buyer;await b('Tinjau harga',row(n));await b('Setujui harga');a.equal((await state(n)).status,'payment');await snap('setuju')
 }
 return 'RPH-'+n+' pickup → review 38.000 tanpa refresh'+(fresh?', chat lalu kembali ke detail, disputed → review → payment.':'.')
 })
 test('U01 U02 U03 U04 U06 U07 U08 U09 U10 U11 U12',async id=>{
 await goto(path(1041));await e.page.waitForURL('**/customer/login');await login()
 if(['U02','U04','U06','U07','U09','U11'].includes(id))await demo()
 else{await expand();await c('[data-order=RPH-1041] .order-link');await v('.tracking')}
 a.equal(await l('.tracking li').count(),5);await v('.tracking li:nth-child(2)[aria-current=step]');a.equal((await l('header').boundingBox()).height,64)
 await snap('detail')
 switch(id){
 case 'U01':a.ok(e.page.url().endsWith(path(1041)));for(const s of ['h1','.account-trail'])a.match(await l(s).first().innerText(),/RPH-1041/);return 'RPH-1041 di judul, jejak dan URL, header 64.'
 case 'U02':case 'U11':
 if(id==='U11')await contact('CS')
 await e.page.reload();await v('.tracking');a.equal(await l('dialog[open]').count(),0);await c('.account-trail a:nth-of-type(2)');await v('#pesanan-aktif');a.ok(e.page.url().includes('demo=kosong'))
 await goto(path(9999,'?demo=kosong'));await has('tidak ditemukan');a.doesNotMatch(await l('main').innerText(),/Jl\./);await snap('hilang')
 if(id==='U11'){
 await write([],true);await demo();await contact('Mitra');await goto('/customer');await expand();await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}})
 await b('Tinjau harga',row(1048));await b('Setujui harga');await c('[data-order=RPH-1041] .order-link');await v('[role=alert]');await c('main a.op-btn');await v('[data-order=RPH-1048]');await row(1048).getByText('Bayar sekarang').waitFor();await snap('kuota')
 }
 return 'Refresh tanpa dialog, mode kosong tetap, ID asing tanpa alamat.'+(id==='U11'?' Reset dan kontak ulang berhasil, kuota diblokir tetap payment.':'')
 case 'U03':
 for(const [target,dest] of [['.customer-nav a:last-child','.help-page'],['.account-create','.create-order'],['.profile-link','.account-create'],['footer a:last-child','.account-main'],['.customer-logout','.login-form']]){
 await goto(path(1041));await v('.tracking');if(target==='.profile-link'||target==='.customer-logout')await c('.customer-profile-trigger');await c(target);await v(dest)
 }
 await goto(path(1041));await v('.login-form');return 'Bantuan, buat, profil, syarat dan keluar. Detail terkunci setelah keluar.'
 case 'U04':await has('09.30');await has('10.15');await goto(path(1041));await v('.tracking');a.equal(await l('.tracking small').count(),0);await snap('tanpa-jam');return 'Lima langkah, kedua aktif. Jam 09.30 dan 10.15 hanya pada contoh.'
 case 'U06':{const buyer=await tab();await write([],true);e.page=buyer;await has('tidak ditemukan');a.equal(await l('main button').count(),0);await snap('hapus');return 'Hapus tab kedua menghilangkan data dan tombol kontak.'}
 case 'U07':await has('45.000');await has('Lipat kemeja');await has('Lavender racik');a.equal(await l('.two').evaluate(el=>getComputedStyle(el).gap),'24px');await demo({weight:.5,estimate:17000});await has('17.000');a.doesNotMatch(await l('main').innerText(),/QRIS|lunas/);await snap('minimum');return '5 kg 45.000, 0,5 kg 17.000, sela 24 px.'
 case 'U08':await has('31.000');await has('Kontak Mitra belum');a.doesNotMatch(await l('main').innerText(),/undefined/);return 'RPH-1041 Rp31.000 tanpa kontak rekaan.'
 case 'U09':await contact('CS');await contact('Mitra');a.ok(await e.page.getByText('Struk belum tersedia').isDisabled());return 'CS gagal lalu sukses, fokus kembali, chat Mitra dan kembali ke detail, struk terkunci.'
 case 'U10':await demo({address:'X'.repeat(200),partnerName:''});await sizes(async()=>{a.ok(await e.page.getByText('Hubungi Mitra').isDisabled());await e.page.getByRole('button',{name:'Hubungi CS'}).focus();for(const k of ['Enter','Tab','Shift+Tab','Escape'])await e.page.keyboard.press(k)});return 'Alamat panjang muat 1023, 390, 320. Kontak CS keyboard, Mitra terkunci.'
 case 'U12':await c('main a.op-btn');await expand();await c('[data-order=RPH-1040] .order-link');await v('dialog[open]');await snap('antar');await escape();await c('.customer-profile-trigger');await c('.profile-link');await v('.account-create');return regression(e.page)
 }
 })
}
