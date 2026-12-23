import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
import {readFileSync} from 'node:fs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {qr,setTime,ready,switchTo,row,card,tab,write,sizes,escape,state}=helpers(e)
 const download=async()=>{
 const files=[];e.page.on('download',d=>files.push(d))
 await b('Unduh Kode QR');await has('Unduhan gagal');a.equal(files.length,0);await snap('gagal')
 const [d]=await Promise.all([e.page.waitForEvent('download'),b('Unduh Kode QR')])
 const file=e.artifact('QR-DEMO.png');await d.saveAs(file);a.equal(files.length,1);a.equal(readFileSync(file).readUInt32BE(16),480)
 }
 const pay=()=>b('Konfirmasi Pembayaran')
 const count=async m=>{const o=await state();a.deepEqual([o.status,o.method,o.activity.filter(x=>x.label==='Pembayaran diterima').length],['paid',m,1])}
 test('I07 U05 U06',async id=>{
 await ready('?gagal=unduh');await has('15:00');await snap('awal')
 if(id!=='U05')await download()
 await setTime(1);await has('14:59');await setTime(300);await e.page.reload();await has('10:00');await snap('menit5')
 await setTime(900);await has('00:00');a.ok(await l('aside button.main').isDisabled());a.ok(await e.page.getByText('Unduh Kode QR').isDisabled());await snap('habis')
 await b('Perbarui QR demo');await has('15:00');a.equal((await state()).status,'payment')
 return '14:59 → refresh 10:00 → 00:00 terkunci → 15:00, tetap payment.'+(id==='U05'?'':' Gagal tanpa berkas lalu satu PNG 480 px.')
 })
 test('U01 U02',async id=>{
 await goto(qr);await e.page.waitForURL('**/customer/login');await login()
 if(id==='U02'){
 for(const u of [qr,qr.replace('1048','1041'),qr.replace('1048','9999'),qr+'?demo=kosong']){await goto(u);await has('Pembayaran tidak tersedia');a.equal(await l('canvas,aside button').count(),0)}
 a.equal((await orders()).length,0);await snap();return 'Empat akses ditolak, nol penulisan.'
 }
 await c('.customer-summary button');await b('Setujui harga');await c('.customer-summary button');await has('#RPH-1048');await snap('kartu')
 await c('.back-orders');await b('Bayar sekarang',row(1048));await has('#RPH-1048');await c('footer a');await v('#pesanan-aktif');await goto(qr);await c('.customer-nav a:last-child');await v('dialog[open]');return 'Tamu → login, kartu dan daftar → RPH-1048, footer beranda dan bantuan aktif.'
 })
 test('U03 U04 U07 U08 U09 U10 U11 U12',async id=>{
 await ready(id==='U08'?'?gagal=qris':'',id==='U04'?{total:45000,actual:5,address:''}:id==='U11'?{address:'Z'.repeat(300)}:{})
 await snap('awal')
 const due=(await state()).deadline
 switch(id){
 case 'U03':{const x=await l('.split>div').boundingBox(),y=await l('aside').boundingBox();a.deepEqual([x.width,y.width,y.x-x.x-x.width,(await l('canvas').boundingBox()).width],[800,384,32,160]);a.equal(await l('main').getByText(/38.000/).count(),2);return '800/384, sela 32, QR 160, dua nominal 38.000.'}
 case 'U04':await has('45.000');await has('Alamat tidak');a.equal(await l('main ol li').count(),3);a.equal(await l('.wallets span').count(),5);return '45.000, tiga langkah, lima label, alamat kosong aman.'
 case 'U07':await b('Ganti Metode');await escape();await v('button:focus');await switchTo('Virtual Account');await b('Simulasikan pembayaran gagal');await v('.failed');await snap('va');await b('Ganti Metode dan Ulangi');await c('dialog[open] a');a.equal((await state()).status,'payment');await switchTo('QRIS');await v('canvas');await switchTo('Virtual Account');a.equal((await state()).deadline,due);await pay();await count('Virtual Account');return 'VA gagal, QRIS lalu VA sukses, tenggat sama.'
 case 'U08':{const buyer=await tab(),partner=e.page;e.page=buyer;await pay();await has('simulasi gagal');await snap('gagal');e.page=partner;await b('Lihat Semua');a.ok(await card(1048).getByText('Mulai setrika').isDisabled());e.page=buyer;await b('Ganti Metode dan Ulangi');await c('dialog[open] a');await b('Konfirmasi Pembayaran');await e.page.reload();await count('QRIS');e.page=partner;await card(1048).getByText('Pembayaran diterima').waitFor();a.ok(await card(1048).getByText('Mulai setrika').isEnabled());await snap('mitra');return 'Gagal mengunci Mitra. QRIS paid sekali, Mitra dapat mulai.'}
 case 'U09':{const buyer=e.page,data=await orders();await tab('customer');await setTime(0);await goto(qr);await v('canvas');const other=e.page;e.page=buyer;await l('aside button.main').evaluate(el=>{el.click();el.click()});await count('QRIS');e.page=other;await has('Pembayaran tidak tersedia');await snap('lain');await write(data);e.page=buyer;await e.page.reload();await v('canvas');e.page=other;data[0].total=40000;await write(data);e.page=buyer;await has('data berubah');a.equal((await state()).status,'payment');await snap('berubah');return 'Klik ganda satu paid. Tab kedua terkunci, nominal berubah menolak konfirmasi.'}
 case 'U10':await c('.back-orders');await v('#pesanan-aktif');a.equal((await state()).status,'payment');await b('Bayar sekarang',row(1048));await v('canvas');await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}});await pay();await has('Penyimpanan browser');await snap('kuota');await e.page.reload();await has('Data pembayaran tidak tersedia');await goto(qr);await v('canvas');await pay();await count('QRIS');return 'Kembali tanpa bayar, peringatan saat kuota penuh, reset lalu paid.'
 case 'U11':await sizes(async()=>{await b('Ganti Metode');for(const k of ['Tab','Shift+Tab','Escape'])await e.page.keyboard.press(k);a.equal(await l('time').getAttribute('aria-live'),null)});return 'Tiga lebar muat, dialog bisa ditutup, timer tanpa aria-live.'
 case 'U12':return regression(e.page,'^AL-',['3'])
 }
 })
}
