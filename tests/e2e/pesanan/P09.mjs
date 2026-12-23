import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {qr,setTime,ready,switchTo,card,tab,write,sizes,escape,state,failPay,retry}=helpers(e)
 const url=qr.replace('qris','gagal')
 const pay=()=>b('Konfirmasi Pembayaran')
 const expire=async()=>{await setTime(900);await b('Lihat alasan gagal');await has('Waktu pembayaran habis. Perbarui')}
 e.cases.set('X09',['Dua tab Customer','Gagalkan pembayaran, periksa data bersama, akses di tab lain, refresh asal dan keluar lalu masuk lagi','Alasan hanya di tab asal dan hilang setelah keluar'])
 test('X09',async()=>{
 await ready();await failPay();await snap('awal');a.ok(!(await state()).failure,'Alasan gagal tersimpan di data bersama')
 const buyer=await tab('customer');await goto(url);await has('Data kegagalan tidak');await snap('tab-lain')
 e.page=buyer;await e.page.reload();await has('Koneksi terputus');await c('.customer-profile-trigger');await c('.customer-logout');await v('.login-form')
 await login();await goto(url);await has('Data kegagalan tidak');await snap('setelah-keluar')
 return 'Alasan bertahan saat refresh tab asal, tidak ada di data bersama atau tab kedua dan hilang setelah keluar.'
 })
 test('U02 U03',async id=>{
 await goto(url);await e.page.waitForURL('**/customer/login');await login()
 if(id==='U03'){await goto(url+'?total=1');await has('Data kegagalan tidak');a.equal((await orders()).length,0);await snap();return 'Tamu login, URL rekaan tanpa data atau perubahan.'}
 await write([{id:'RPH-1048',status:'payment',serviceId:'daily',actual:5,total:45000}],true)
 await e.page.clock.setFixedTime(new Date('2026-12-23T01:00Z'));await goto(qr+'?demo=kosong');await v('canvas')
 await e.page.clock.setFixedTime(new Date('2026-12-23T01:15Z'));await b('Lihat alasan gagal');await v('.failed');await e.page.reload();await has('08.15 WIB');a.equal((await orders(true))[0].session,1);await snap();return '08.15 WIB, tetap sesi 1 mode kosong.'
 })
 test('I09 U01 U04 U05 U06 U07 U08 U09 U10 U11 U12',async id=>{
 await ready('',id==='U04'?{actual:5,total:45000}:{})
 const failure=async()=>{await failPay();await snap('koneksi');a.equal((await state()).status,'payment')}
 if(id==='U07'){await switchTo('Virtual Account');await expire();await snap('habis');await retry('QRIS');a.ok(await l('aside .main').isDisabled());await b('Perbarui QR demo');await setTime(905);await failure();await has('Koneksi terputus');await retry();await pay();a.equal((await state()).method,'QRIS');return 'VA habis, QR harus diperbarui. Gagal koneksi kedua lalu QRIS paid.'}
 if(id==='U10'){await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}});await failPay();await has('Penyimpanan browser');await snap('peringatan');await e.page.reload();await has('Data kegagalan tidak');await goto(qr)}
 await failure()
 switch(id){
 case 'I09':case 'U01':{
 const before=await l('.facts').innerText();await e.page.reload();await has('Koneksi terputus');a.equal(await l('.facts').innerText(),before)
 const buyer=await tab();await b('Lihat Semua');a.ok(await card(1048).getByText('Mulai setrika').isDisabled());await snap('terkunci');e.page=buyer
 if(id==='I09'){await b('Hubungi CS');await escape();await retry('Virtual Account');await expire();await snap('kedaluwarsa');await retry('QRIS');a.ok(await l('aside .main').isDisabled())}
 return 'Waktu dan koneksi stabil, Mitra terkunci.'+(id==='I09'?' CS, VA habis dan QR terkunci sampai perbarui.':'')}
 case 'U04':a.equal((await l('.result-title span').boundingBox()).width,92);a.equal((await l('main .panel').first().boundingBox()).width,848);a.equal(await l('.failed li').count(),3);for(const t of await l('.result-actions>*').all())a.ok((await t.boundingBox()).height>=52);await has('45.000');return 'Ikon 92, panel 848, tiga saran, tiga aksi ≥52, 45.000.'
 case 'U05':await e.page.reload();await has('38.000');a.doesNotMatch(await l('main').innerText(),/undefined|Total Dibayar/);return '38.000 tetap tagihan, tanpa klaim lunas.'
 case 'U06':case 'U10':await b('Ganti Metode dan Ulangi');await escape();await v('button:focus');await retry();a.equal((await state()).status,'payment');await pay();a.equal((await state()).status,'paid');a.equal(await e.page.evaluate(()=>sessionStorage.getItem('rapih.in.paymentAttempts')),null);await snap('pulih');return 'Escape lalu coba ulang. Hanya konfirmasi mencatat paid, kegagalan dibersihkan.'+(id==='U10'?' Kuota diblokir memberi peringatan, reset berhasil.':'')
 case 'U08':await b('Hubungi CS');await snap('cs');await escape();for(const s of ['.customer-nav a:first-child','.customer-nav a:nth-child(2)','footer a','.profile-link']){await goto(url);await v('.failed');if(s==='.profile-link')await c('.customer-profile-trigger');await c(s);await v(s==='.profile-link'?'.account-create':'#pesanan-aktif')}a.equal((await state()).status,'payment');return 'CS, beranda, daftar, footer dan profil. Tetap payment.'
 case 'U09':{const data=await orders(),buyer=await tab('customer'),other=e.page;await setTime(0);await goto(qr);await pay();e.page=buyer;await has('Data kegagalan tidak');await snap('lunas');e.page=other;await write(data);e.page=buyer;await e.page.reload();await retry();e.page=other;data[0].total=47000;await write(data);e.page=buyer;await has('data berubah');await snap('berubah');return 'Paid tab kedua dan total berubah memblokir tab pertama.'}
 case 'U11':await sizes(async()=>{await b('Ganti Metode dan Ulangi');for(const k of ['Tab','Shift+Tab','Escape'])await e.page.keyboard.press(k);await v('button:focus')});return 'Tiga ukuran muat. Fokus pulih setelah dialog.'
 case 'U12':return regression(e.page,'^AL-',['3'])
 }
 })
}
