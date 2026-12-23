import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {path,row,card,tab,write,expand,sizes,escape,state}=helpers(e)
 const url=path(1047,'/batal')
 const send=()=>l('.cancel-form button').evaluate(el=>{el.click();el.click()})
 async function done(){await has('berhasil dibatalkan');await snap('sukses');const o=await state(1047);a.equal(o.status,'cancelled');a.equal(o.activity.filter(x=>x.label==='Dibatalkan').length,1)}
 async function open(){await expand();await c('[data-order=RPH-1047] .order-link');await c('.cancel-trigger');await b('Lanjut ke Form Batal');await v('.cancel-form')}
 test('I06 U08 U09',async id=>{
 await login()
 const buyer=await tab(),mitra=await tab('admin'),admin=e.page
 e.page=buyer;await goto(url+'?gagal=batal');await send();await has('Pembatalan gagal');await snap('gagal');a.equal((await orders()).length,0)
 if(id!=='U08'){
 await send();await done();await e.page.reload();await has('sudah tidak');a.equal(await l('.cancel-form').count(),0)
 e.page=mitra;await card(1047).waitFor({state:'detached'});await snap('mitra')
 e.page=admin;await has('Dibatalkan');await snap('admin');await l('.ops-filters select').first().selectOption('active');a.equal(await l('tr').filter({hasText:'RPH-1047'}).count(),0);await snap('aktif')
 await e.page.evaluate(k=>localStorage.removeItem(k),e.key)
 }
 e.page=mitra;await b('Terima Pesanan',card(1047))
 e.page=buyer;await goto(url);await v('.cancel-form')
 if(id==='U08'){await l('.cancel-form').evaluate(f=>{f.requestSubmit();f.querySelector('a').click()});await v('#pesanan-aktif');await e.page.waitForTimeout(400);a.equal((await state(1047)).status,'accepted');await goto(url)}
 e.page=mitra;const pickup=await card(1047).getByText('Mulai penjemputan').elementHandle();e.page=buyer;await send();await pickup.evaluate(el=>el.click());await has('sudah tidak');await e.page.waitForTimeout(420);a.equal((await state(1047)).status,'pickup');await snap('konflik')
 return (id==='U08'?'Navigasi membatalkan proses. ':'Cancelled bertahan, hilang dari Mitra dan filter aktif Admin. ')+'Saat Mitra berangkat hasil tetap pickup.'
 })
 test('U01 U02 U03 U04 U05 U06 U07 U10 U11 U12',async id=>{
 await goto(url);await e.page.waitForURL('**/customer/login');await login()
 if(id==='U02'){
 for(const n of [1041,1048,9999,1035,1043,1040,1047]){await goto(path(n,'/batal'+(n===1047?'?demo=kosong':'')));await has('sudah tidak');a.equal(await l('.cancel-form').count(),0)}
 await snap('tolak');return 'Tujuh URL ditolak termasuk ID kosong dan asing.'
 }
 if(id==='U07')await goto(url+'?gagal=batal')
 else if(id==='U10'){await write([{id:'RPH-1100',address:'X'.repeat(250),status:'accepted',day:'2026-12-23',weight:3,estimate:31000,serviceId:'daily'}],true);await goto(path(1100,'/batal?demo=kosong'))}
 else await open()
 await v('.cancel-form');await snap('form')
 const radios=l('[name=reason]'),note=l('.cancel-form textarea')
 switch(id){
 case 'U01':a.ok(e.page.url().endsWith(url));await has('#RPH-1047');await c('.account-trail a:nth-of-type(2)');await v('#pesanan-aktif');return 'Tamu login, dialog → form 1047 → daftar.'
 case 'U03':{const x=await l('.cancel-form').boundingBox(),y=await l('aside').boundingBox();a.deepEqual([x.width,y.width,y.x-x.x-x.width],[800,384,32]);a.equal(await radios.count(),5);for(const s of ['.cancel-form .choice','.cancel-form button'])a.ok((await l(s).first().boundingBox()).height>=(s.endsWith('button')?48:56));await has('31.000');return '800 + 32 + 384, lima baris ≥56 dan tombol ≥48. A2 memakai Rp31.000 untuk RPH-1047.'}
 case 'U04':await note.fill('Jadwal berubah');for(const r of await l('.cancel-form .choice').all()){await r.click();a.equal(await l('[name=reason]:checked').count(),1);a.equal(await note.inputValue(),'Jadwal berubah')}await note.fill('');await send();await done();return 'Lima alasan tunggal. Lainnya tanpa catatan diterima.'
 case 'U05':await has('31.000');await has('WIB');a.doesNotMatch(await l('aside').innerText(),/undefined/);return 'Estimasi 31.000, jadwal WIB, data panel konsisten.'
 case 'U06':await radios.last().check();await c('.cancel-form a');await open();a.ok(await radios.first().isChecked());await radios.last().check();await send();await done();await c('main a.op-btn');await expand();await has('Dibatalkan');a.equal(await l('.active-order[data-order=RPH-1047]').count(),0);await c('[data-order=RPH-1047] .order-link');await v('dialog[open]');a.doesNotMatch(await l('dialog[open]').innerText(),/Beri rating|Bayar sekarang/);await snap('riwayat');return 'Kembali mereset draf, klik ganda satu cancelled, tanpa rating.'
 case 'U07':await note.fill('Jadwal berubah');await send();await has('Pembatalan gagal');await snap('gagal');a.equal(await note.inputValue(),'Jadwal berubah');await send();await done();return 'Draf tetap, ulang sukses sekali.'
 case 'U10':await note.fill('Y'.repeat(450));await sizes(async()=>{await l('.cancel-form button').scrollIntoViewIfNeeded()});return 'Alamat dan catatan panjang muat di tiga lebar.'
 case 'U11':await radios.first().focus();for(const k of ['Tab','Shift+Tab','ArrowDown','Space'])await e.page.keyboard.press(k);await note.fill('Satu');await note.press('Enter');a.match(await note.inputValue(),/\n/);await l('.cancel-form a').press('Enter');await v('#pesanan-aktif');a.equal((await orders()).length,0);return 'Enter menambah baris, kembali tanpa kirim.'
 case 'U12':await goto('/customer/profil');await c('[data-id=K1] .remove-address');await escape();await v('[data-id=K1]');return regression(e.page,'',['3'])
 }
 })
}
