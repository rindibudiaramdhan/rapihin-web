import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {qr,setTime,ready,switchTo,row,card,tab,write,sizes,escape,state}=helpers(e)
 const va=qr.replace('qris','transfer-bank'),pay=()=>b('Konfirmasi Pembayaran'),input=()=>l('.transfer input')
 const copy=async value=>{
 await e.page.evaluate(()=>{window.copies=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.copies.push(t)}})})
 await b('Salin Nomor VA');await has('Gagal menyalin');await snap('manual')
 await e.page.getByRole('button',{name:'Salin Nomor VA'}).press('Enter');await has('berhasil disalin');await snap('salin')
 a.deepEqual(await e.page.evaluate(()=>window.copies),[value])
 await e.page.evaluate(()=>navigator.clipboard.writeText=()=>{throw Error('denied')});await b('Salin Nomor VA');await has('Gagal menyalin')
 }
 test('U02 U05',async id=>{
 await goto(va);await e.page.waitForURL('**/customer/login');await login()
 if(id==='U02'){
 for(const n of [1048,1041,9999]){await goto(va.replace('1048',n)+'?demo=kosong');await has('Pembayaran tidak tersedia');a.equal(await input().count(),0)}
 a.equal((await orders(true)).length,0);await snap();return 'Mode kosong tanpa VA, tanpa mutasi.'
 }
 await write([{id:'RPH-1100',status:'payment',actual:5,total:45000,serviceId:'daily',method:''}],true)
 await goto(va.replace('1048','1100')+'?demo=kosong&gagal=salin');await copy('DEMO-VA-1100');a.equal((await orders(true))[0].status,'payment');return 'Satu DEMO-VA-1100, izin ditolak memberi pilihan manual.'
 })
 test('I08 U01 U03 U04 U06 U07 U08 U09 U10 U11 U12',async id=>{
 await ready('',id==='U04'?{actual:5,total:45000,address:''}:id==='U11'?{address:'X'.repeat(280)}:{})
 const due=(await state()).deadline
 await switchTo('Virtual Account');await snap('transfer')
 switch(id){
 case 'I08':await goto(va+'?gagal=salin');await copy('DEMO-VA-1048');await switchTo('QRIS');a.equal((await state()).deadline,due);await snap('qr');return 'Clipboard hanya DEMO-VA-1048, QR kembali dengan tenggat tetap.'
 case 'U01':for(const target of ['.customer-summary button','[data-order=RPH-1048] .sheet-btn']){await c('.back-orders');await c(target);await switchTo('Virtual Account');await has('#RPH-1048')}await c('footer a');await v('#pesanan-aktif');return 'Akses dari kartu dan daftar sama, footer kembali.'
 case 'U03':{const x=await l('.transfer').boundingBox(),y=await l('aside').boundingBox();a.deepEqual([x.width,y.width,y.x-x.x-x.width,x.height],[800,384,32,506]);a.equal(await l('ol li').count(),4);a.equal(await l('main').getByText(/38.000/).count(),2);return 'Panel 800 × 506, 32, 384. Empat langkah, dua nominal 38.000.'}
 case 'U04':{await has('45.000');await has('Alamat tidak');const data=await orders();data[0].total=46000;await write(data);await e.page.reload();await has('tidak tersedia');await snap('tolak');return '45.000 valid, selisih 1.000 memblokir pembayaran.'}
 case 'U06':await setTime(1);await has('14:59');await setTime(300);await e.page.reload();await has('10:00');await setTime(900);await has('00:00');a.ok(await input().isDisabled());a.ok(await l('aside button.main').isDisabled());await snap('habis');await b('Perbarui sesi');await has('15:00');a.equal(await input().inputValue(),'DEMO-VA-1048-2');await snap('baru');return '14:59, 10:00, 00:00, sesi 2 dan kode baru 15:00.'
 case 'U07':await b('Ganti Metode');await escape();await v('button:focus');await switchTo('QRIS');await switchTo('Virtual Account');a.equal((await state()).deadline,due);a.ok(!(await state()).method);return 'Escape dan ganti dua kali, tenggat tetap, metode belum tercatat.'
 case 'U08':{await goto(va+'?gagal=transfer');const buyer=await tab(),partner=e.page;await b('Lihat Semua');e.page=buyer;await pay();await has('simulasi gagal');await snap('gagal');e.page=partner;a.ok(await card(1048).getByText('Mulai setrika').isDisabled());e.page=buyer;await b('Ganti Metode dan Ulangi');await c('dialog[open] a');await b('Konfirmasi Pembayaran');await e.page.reload();a.equal((await state()).method,'Virtual Account');e.page=partner;await card(1048).getByText('Pembayaran diterima').waitFor();await snap('mitra');return 'VA gagal mengunci Mitra, paid VA bertahan dan Mitra dapat mulai.'}
 case 'U09':{const data=await orders(),buyer=await tab('customer'),other=e.page;await setTime(0);await goto(va);await v('.transfer');e.page=buyer;await l('aside button.main').evaluate(el=>{el.click();el.click()});a.equal((await state()).activity.filter(x=>x.label==='Pembayaran diterima').length,1);e.page=other;await has('Pembayaran tidak tersedia');await write(data);e.page=buyer;await e.page.reload();await v('.transfer');e.page=other;data[0].deadline+=60000;await write(data);e.page=buyer;await has('data berubah');await snap('sesi');return 'Klik ganda paid sekali, tab lama dan sesi berubah terkunci.'}
 case 'U10':await c('.back-orders');await v('#pesanan-aktif');a.equal((await state()).status,'payment');await goto(va);await v('.transfer');await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}});await pay();await has('Penyimpanan browser');await snap('kuota');await e.page.reload();await has('Data pembayaran tidak tersedia');await goto(va);await pay();a.equal((await state()).status,'paid');return 'Kembali tetap payment, kuota memberi peringatan, reset lalu paid.'
 case 'U11':await sizes(async()=>{await b('Ganti Metode');for(const k of ['Tab','Shift+Tab','Escape'])await e.page.keyboard.press(k);a.ok(await input().evaluate(el=>el.scrollWidth<=el.clientWidth))});return 'Kode utuh dan keyboard berfungsi di tiga ukuran.'
 case 'U12':return regression(e.page,'^AL-',['3'])
 }
 })
}
