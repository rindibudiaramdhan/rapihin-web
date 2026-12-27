import { finishIroning } from '../finish-ironing.mjs'
import {helpers} from './common.mjs'
import {pdf} from './print.mjs'
export function demo(e){
 const {assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap,fit}=e
 const {row,card,tab,expand,escape,state,failPay,retry}=helpers(e)
 const n=1049
 const shot=async label=>{await fit();await snap(label)}
 async function start(pcs=false,quota=false){
  await login();await shot('01-beranda');await c('.order-cta');await v('#amount')
  if(pcs){await l('[name=service]').nth(2).check();await l('[name=method]').last().check()}
  await l('#amount').fill(pcs?'2':'3')
  await l('[name=perfume]').nth(1).check();await b('Ambil foto demo');await b('Gunakan foto')
  await b('Ubah Alamat');await b('Rumah');await b('Gunakan alamat')
  await l('[name=slot]').first().check();await l('.create-order textarea').fill('Lipat kemeja')
  await has(pcs?'40.000':'31.000');await shot('02-form')
  if(quota)await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}})
  await c('.create-order button.main');await v('[data-order=RPH-1049]');await shot('03-daftar')
  if(!quota)a.equal((await state(n)).status,'requested')
 }
 async function popup(){
 await c('[data-order=RPH-1049] .order-link');await c('.cancel-trigger');await v('.cancel-box[open]');await shot('04-popup')
 }
 async function cancel(){
 await start();const buyer=await tab(),mitra=await tab('admin'),admin=e.page;e.page=buyer
 await popup();await b('Lanjut ke Form Batal');await v('.cancel-form');await l('[name=reason]').nth(2).check()
 await l('.cancel-form textarea').fill('Ganti layanan');await shot('05-alasan');await b('Ya, Batalkan Pesanan')
 await has('berhasil dibatalkan');await shot('06-batal');await e.page.reload();await has('sudah tidak');await c('main a.op-btn');await expand()
 await row(n).getByText('Dibatalkan').waitFor();await shot('07-riwayat')
 const o=await state(n);a.equal(o.status,'cancelled');a.ok(!o.rating&&!o.receipt&&!o.method)
 e.page=mitra;a.equal(await card(n).count(),0);await shot('08-mitra');e.page=admin;await has('Dibatalkan');await snap('09-admin')
 return 'RPH-1049 dibatalkan sebelum jemput, bertahan di riwayat dan Admin. Nol tugas Mitra, metode, rating atau struk.'
 }
 async function blocked(){
 await start(false,true);await v('.customer-notice.warning');a.equal((await orders()).length,0);await shot('04-kuota')
 await e.page.reload();await expand();a.equal(await row(n).count(),0);await shot('05-reset')
 return 'Peringatan kuota dan RPH-1049 sementara, refresh kembali tanpa pesanan itu.'
 }
 async function journey(pcs=false,recover=false){
 await start(pcs)
 await popup();await b('Pertahankan Pesanan');await v('.cancel-trigger:focus');await escape()
 const buyer=await tab(),partner=e.page
 await b('Terima Pesanan',card(n));await b('Mulai penjemputan',card(n));await shot('05-jemput')
 e.page=buyer;await b('Lacak',row(n));await v('.tracking');await shot('06-lacak')
 e.page=partner;await b(pcs?'Catat jumlah aktual':'Catat berat aktual',card(n))
 const save=async x=>{await l('dialog[open] input').fill(String(x));await shot('07-aktual-'+x);await b(pcs?'Simpan jumlah':'Simpan berat',l('dialog[open]'))}
 await save(recover?5:pcs?3:4)
 e.page=buyer;await has('Status pesanan');await c('main a.op-btn');await b('Tinjau harga',row(n))
 if(recover){
 await b('Minta tinjau ulang');a.equal((await state(n)).status,'disputed');e.page=partner
 await b(pcs?'Catat jumlah aktual':'Perbarui berat aktual',card(n));await save(pcs?3:4);e.page=buyer;await b('Tinjau harga',row(n))
 }
 const total=pcs?'55.000':'38.000'
 await l('dialog[open]').getByText(new RegExp(total)).first().waitFor();await shot('08-harga');await b('Setujui harga')
 await b('Bayar sekarang',row(n));await v(pcs?'.transfer':'canvas');await shot('09-konfirmasi')
 if(recover){
 await failPay();await shot('10-gagal');a.equal((await state(n)).status,'payment');await b('Hubungi CS');await escape()
 await retry(pcs?'QRIS':'Virtual Account');await shot('11-ganti')
 await e.page.clock.setFixedTime(new Date((await state(n)).deadline+1000));await has('00:00')
 await b('Lihat alasan gagal');await has('Waktu pembayaran habis. Perbarui');await shot('12-habis')
 await retry(pcs?'Virtual Account':'QRIS');a.ok(await l('aside button.main').isDisabled());await b(pcs?'Perbarui sesi':'Perbarui QR demo');await has('15:00')
 await shot('13-pulih')
 }
 await b('Konfirmasi Pembayaran');await v('.success .result-title');await shot('14-berhasil')
 const receipt=(await state(n)).receipt
 a.equal(receipt.method,pcs?'Virtual Account':'QRIS');a.equal(receipt.total,pcs?55000:38000)
 await c('.view-receipt');await v('.invoice');await shot('15-struk');await pdf(e,total)
 await c('.receipt .result-actions a');await v('dialog[open]');await escape()
 e.page=partner
 await b('Mulai setrika',card(n));await finishIroning(e.page,card(n))
 for(const t of ['Mulai antar balik','Catat serah terima'])await b(t,card(n))
 await l('dialog[open] textarea').fill('Diterima Rani Contoh');await b('Selesaikan tugas');await shot('16-serah')
 e.page=buyer;await row(n).getByText('Pesan Lagi').waitFor();await c('[data-order=RPH-1049] .order-link');await b('Beri rating');await l('[name=rating]').last().check();await shot('17-rating');await b('Simpan rating')
 await l('dialog[open]').waitFor({state:'hidden'});await e.page.reload();await expand()
 const o=await state(n);a.equal(o.status,'delivered');a.deepEqual(o.receipt,receipt);a.equal(o.rating,5)
 for(const label of ['Rating diberikan','Pembayaran diterima'])a.equal(o.activity.filter(x=>x.label===label).length,1)
 await c('[data-order=RPH-1049] .order-link');await v('dialog[open]');a.doesNotMatch(await l('dialog[open]').innerText(),/Beri rating/);await shot('18-selesai');await escape()
 await b('Pesan Lagi',row(n));await v('.create-order');a.equal(await l('.photo-zone img,.recipient').count(),0);a.equal(await l('.create-order textarea').inputValue(),'');await shot('19-ulang')
 return 'RPH-1049 '+(pcs?'2 → 3 pcs':'3 → 4 kg')+(recover?', tinjau ulang, koneksi gagal, ganti metode, kedaluwarsa dan pulih':'')+'. '+receipt.method+' Rp'+total+', PDF satu halaman. Delivered, satu paid dan satu rating 5. Draf ulang bersih.'
 }
 return {journey,cancel,blocked}
}
