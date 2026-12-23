import {demo} from './demo.mjs'
import {readFileSync} from 'node:fs'

export default function(e){
 for(let n=1;n<=12;n++){
 const report=readFileSync('docs/testing/web-apps-customer-pesanan/P'+String(n).padStart(2,'0')+'.md','utf8')
 e.assert.ok(report.trim().endsWith('). Lulus.'),'Periksa P'+n+' sebelum mengulangi demo')
 }
 const {journey,cancel}=demo(e)
 const flow='Buat pesanan dengan foto demo, pertahankan dari pop-up, jemput lewat tab Mitra dan lacak. '
 const end=' Buka struk dan PDF, selesaikan serah terima, beri rating, refresh lalu Pesan Lagi.'
 const expected='Satu pembayaran, satu halaman A4 tanpa kontak, satu rating 5 dan draf baru tanpa foto atau alamat.'
 for(const [id,w,h,pcs,recover] of [['F01',1280,900,false,false],['F02',1280,900,true,true],['F04',390,844,false,true]]){
 e.cases.set(id,['Sesi bersih '+w+' × '+h+' · '+(pcs?'Sensitif 2 potong':'Reguler 3 kg'),flow+(recover?'Minta tinjau ulang, setujui hasil baru, simulasikan koneksi gagal, buka CS, ganti metode, habiskan waktu lalu perbarui sesi. ':'Setujui harga final. ')+(pcs?'Bayar VA 3 potong Rp55.000.':'Bayar QRIS 4 kg Rp38.000.')+end,expected])
 e.test(id,async()=>{await e.viewport(w,h);return journey(pcs,recover)})
 }
 e.cases.set('F03',['Sesi bersih, Customer, Mitra dan Admin','Buat pesanan, buka pop-up dan lanjut ke form, konfirmasi alasan, muat ulang dan cek ketiga tab','Dibatalkan di riwayat dan Admin, hilang dari tugas, tanpa pembayaran, struk dan rating'])
 e.test('F03',cancel)
}
