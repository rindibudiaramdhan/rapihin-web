import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {ok,paid,qr,setTime,ready,switchTo,card,tab,write,sizes,escape,state,failPay,retry}=helpers(e)
 e.cases.get('U08').splice(1,2,'Periksa data struk kedua metode dan ulang refresh sesuai A8','Nomor dan waktu stabil. Cetak dan simulasi gagal cetak diuji di P11.')
 const pay=()=>b('Konfirmasi Pembayaran')
 const check=async m=>{
 await v('.success .result-title')
 const o=await state(),r=o.receipt
 a.equal(o.activity.filter(x=>x.label==='Pembayaran diterima').length,1)
 a.deepEqual([r.method,r.total,r.at,r.number],[m,38000,o.activity.at(-1).at,'DEMO/RPH/2026/1048'])
 await e.page.reload();await has('38.000');a.deepEqual((await state()).receipt,r);await snap(m.replace(' ','-'))
 }
 test('I10 U01 U02 U08',async id=>{
 for(const m of ['QRIS','Virtual Account']){
 if(m==='QRIS')await ready()
 else{await e.page.evaluate(k=>localStorage.removeItem(k),e.key);await goto('/customer');await c('.customer-summary button');await b('Setujui harga');await goto(qr);await switchTo(m)}
 if(['I10','U02'].includes(id)){
 await failPay();a.ok(!(await state()).receipt);await retry()
 const buyer=await tab('customer'),other=e.page;await setTime(0);await goto(qr);await v('canvas');e.page=buyer
 await l('aside button.main').evaluate(el=>{el.click();el.click()});e.page=other;await has('Pembayaran tidak tersedia');await snap('tab-lama');e.page=buyer
 }else await pay()
 await check(m)
 }
 return 'QRIS dan VA masing-masing satu paid Rp38.000, waktu aktivitas sama, DEMO/RPH/2026/1048 tetap setelah refresh.'
 })
 test('U03',async()=>{
 await goto(ok);await e.page.waitForURL('**/customer/login');await login()
 for(const u of [ok,ok.replace('1048','1044'),ok+'?demo=kosong']){await goto(u+'#total=1');await has('Data pembayaran tidak tersedia')}
 a.equal((await orders()).length,0);await snap();return 'Tamu login, review, contoh tanpa struk dan kosong ditolak.'
 })
 test('U04 U05 U06 U07 U09 U10 U11 U12',async id=>{
 if(id==='U04'){
 await ready('',{actual:5,total:45000});await e.page.clock.setFixedTime(new Date('2026-12-23T01:15Z'));await pay();await has('08.15 WIB');await has('45.000');await snap()
 a.equal((await l('.result-title span').boundingBox()).width,92);a.equal((await l('main .panel').first().boundingBox()).width,848);a.equal(await l('main li').count(),3);a.equal(await l('.result-actions>*').count(),3);return '92 px, 848 px, tiga langkah dan tiga aksi, 45.000 jam 08.15 WIB.'
 }
 if(id==='U11'){await ready();await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}});await pay();await v('.success [role=alert]');await snap('kuota');await e.page.reload();await has('Data pembayaran tidak');await goto(qr);await pay();await check('QRIS');return 'Peringatan selama sesi, refresh tanpa hasil palsu, ulang sukses.'}
 await paid(false,id==='U05'?{customer:'',address:'Jalan Awal'}:{});await snap('hasil')
 const r=(await state()).receipt
 switch(id){
 case 'U05':await e.page.evaluate(async()=>{const {customer,book}=await import('/src/customer/useCustomerProfile.js');customer.name='Contoh Baru';book.addresses[0].street='Alamat Baru'});await goto(ok+'?total=1');await has('Penerima tidak');await has('Jalan Awal');await has('38.000');a.doesNotMatch(await l('main').innerText(),/undefined|Alamat Baru/);return 'Jalan Awal tetap, penerima kosong diberi keterangan, nominal URL diabaikan.'
 case 'U06':{const buyer=await tab();await b('Lihat Semua');await b('Mulai setrika',card(1048));e.page=buyer;await has('Sedang disetrika');a.deepEqual((await state()).receipt,r);await snap('setrika');return 'Status berubah ke setrika, struk identik.'}
 case 'U07':case 'U10':
 if(id==='U10')await sizes(async()=>{await l('.result-actions a').first().focus();await e.page.keyboard.press('Tab');await e.page.keyboard.press('Shift+Tab')})
 await l('.result-actions a').first().press('Enter');await v('dialog[open]');a.match(await l('dialog[open]').innerText(),/RPH-1048/);await snap('detail');await escape();await e.page.reload();await v('#pesanan-aktif');a.equal(await l('dialog[open]').count(),0);return 'Detail 1048 terbuka sekali, Escape dan refresh tanpa dialog.'
 case 'U09':for(const s of ['.back-orders','footer a','.customer-nav a:nth-child(2)','.profile-link']){await goto(ok);if(s==='.profile-link')await c('.customer-profile-trigger');await c(s);await v(s==='.profile-link'?'.account-create':'#pesanan-aktif');await e.page.goBack();await v('.success')}a.deepEqual((await state()).receipt,r);return 'Beranda, footer, daftar, profil dan kembali tanpa mutasi.'
 case 'U12':return regression(e.page,'^AL-',['3'])
 }
 })
}
