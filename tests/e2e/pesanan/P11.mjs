import { finishIroning } from '../finish-ironing.mjs'
import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
import {pdf} from './print.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {ok,paid,qr,setTime,ready,expand,card,tab,write,sizes,escape,state,failPay}=helpers(e)
 const url=ok.replace('pembayaran/berhasil','struk')
 const open=async()=>{await c('.view-receipt');await v('.invoice')}
 const back=async()=>{await c('.receipt .result-actions a');await v('dialog[open]');a.match(await l('dialog[open]').innerText(),/RPH-1048/)}
 const printer=async()=>{await e.page.evaluate(()=>{window.calls=0;window.print=()=>window.calls++})}
 test('I11 U06 U07',async id=>{
 await paid();const data=await orders();await goto(url+'?gagal=cetak');await printer()
 await c('.receipt button');await has('Cetak gagal');await snap('gagal');a.equal(await e.page.evaluate(()=>window.calls),0)
 await b('Coba lagi');a.equal(await e.page.evaluate(()=>window.calls),1);await snap('ulang');await pdf(e)
 await back();await snap('detail');a.deepEqual(await orders(),data)
 if(id==='I11'){await e.page.evaluate(k=>localStorage.removeItem(k),e.key);await goto('/customer');await c('.customer-summary button');await b('Setujui harga');await goto(qr);await failPay();await goto(url);await has('Struk tidak tersedia');a.equal(await l('.receipt button').count(),0);await snap('ditolak')}
 return 'Cetak pertama gagal, ulang satu panggilan window.print tiruan. PDF Edge A4 dibaca ulang satu halaman, nomor sama, 38.000 dan DEMO tanpa kontak. Kembali ke ID asal, data tetap.'+(id==='I11'?' Pembayaran gagal tidak memiliki struk.':'')
 })
 test('U02 U04 U11',async id=>{
 if(id==='U02'){
 await goto(url);await e.page.waitForURL('**/customer/login');await login()
 for(const n of [1044,1048,9999]){await goto(url.replace('1048',n)+'?total=1');await has('Struk tidak tersedia');a.equal(await l('.receipt button').count(),0)}
 a.equal((await orders()).length,0);await snap();return 'Login wajib, tiga ID tanpa struk ditolak.'
 }
 if(id==='U11'){
 await ready();await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}});await b('Konfirmasi Pembayaran');await v('.success');await open();await has('Penyimpanan browser');await snap('kuota');await e.page.reload();await has('Struk tidak tersedia');await goto(qr);await b('Konfirmasi Pembayaran');await v('.success');await open();await snap('pulih');return 'Sementara terlihat, refresh tanpa struk rekaan, ulang menghasilkan struk.'
 }
 await ready('',{actual:5,total:45000});await e.page.clock.setFixedTime(new Date('2026-12-23T01:15Z'));await b('Konfirmasi Pembayaran');await v('.success');await open();await has('08.15 WIB');await has('45.000');await snap('ukuran')
 a.equal((await l('.invoice').boundingBox()).width,832);a.equal((await l('.personal').boundingBox()).width,367);a.equal(await l('.invoice').evaluate(el=>getComputedStyle(el).borderTopWidth),'8px');a.equal(await l('tbody tr').count(),4);return '832 px, pita 8, panel 367, empat baris, 08.15 WIB dan 45.000.'
 })
 test('U01 U03 U05 U08 U09 U10 U12',async id=>{
 await paid(false,id==='U10'?{address:'X'.repeat(260),customer:'Y'.repeat(90)}:id==='U05'?{phone:'',address:'Jl. Asal'}:{})
 await open();await snap('struk')
 const data=await orders(),r=(await state()).receipt
 switch(id){
 case 'U01':await e.page.reload();await has(r.number);await goto(url+'?total=1');await has('38.000');a.deepEqual(await orders(),data);await e.page.evaluate(k=>localStorage.removeItem(k),e.key);await goto('/customer');await c('.customer-summary button');await b('Setujui harga');await goto(qr.replace('qris','transfer-bank'));await b('Konfirmasi Pembayaran');await v('.success');await open();await e.page.reload();await has('Virtual Account');await has('38.000');await snap('va');a.equal((await state()).activity.filter(x=>x.label==='Pembayaran diterima').length,1);return 'QRIS dan VA satu paid, 38.000, nomor stabil setelah refresh.'
 case 'U03':data[0].receipt.total=1;await write(data);await e.page.reload();await has('tidak cocok');await snap('tolak');await goto('/customer');await expand();await c('[data-order=RPH-1048] .order-link');await has('tidak cocok');a.equal((await state()).total,38000);return 'Nominal struk berbeda ditolak di URL dan detail, total tetap 38.000.'
 case 'U05':await e.page.evaluate(async()=>{const {book}=await import('/src/customer/useCustomerProfile.js');book.addresses[0].street='Jl. Baru'});await goto(url);await has('Kontak tidak tersedia');await has('Jl. Asal');a.doesNotMatch(await l('.invoice').innerText(),/undefined/);return 'Nomor kosong jelas, alamat tetap Jl. Asal.'
 case 'U08':await back();await escape();await e.page.reload();await v('#pesanan-aktif');a.equal(await l('dialog[open]').count(),0);await goto(url);await c('.account-trail a:nth-of-type(3)');await v('dialog[open]');await escape();await goto(url);await c('footer a:nth-child(3)');await v('dialog[open]');await snap('bantuan');return 'Kembali dan jejak membuka detail sekali, bantuan lewat footer.'
 case 'U09':{const buyer=await tab();await b('Lihat Semua');await b('Mulai setrika',card(1048));await finishIroning(e.page,card(1048))
 for(const t of ['Mulai antar balik','Catat serah terima'])await b(t,card(1048))
 await l('dialog[open] textarea').fill('Diterima Contoh');await b('Selesaikan tugas');e.page=buyer;await goto('/customer');await expand();await c('[data-order=RPH-1048] .order-link');await has('Beri rating');await open();await snap('selesai');a.equal((await state()).status,'delivered');a.deepEqual((await state()).receipt,r);return 'Delivered, rating tersedia, struk riwayat identik.'}
 case 'U10':await printer();await sizes(async()=>{await l('.receipt button').focus();for(const k of ['Tab','Shift+Tab','Enter'])await e.page.keyboard.press(k)});a.equal(await e.page.evaluate(()=>window.calls),3);await pdf(e);return 'Tiga ukuran muat, tiga aktivasi keyboard cetak, PDF satu halaman.'
 case 'U12':return regression(e.page,'^AL-',['3'])
 }
 })
}
