import {helpers} from './common.mjs'
import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap}=e
 const {row,tab,write,expand,sizes,escape}=helpers(e)
 const open=async()=>{await c('.cancel-trigger');await v('.cancel-box[open]');a.ok(await l('.cancel-box button:first-of-type:focus').count())}
 const go=async()=>{await l('.cancel-box button:last-child').evaluate(el=>{el.click();el.click()});await escape()}
 const done=async()=>{await v('.cancel-form');a.ok(e.page.url().includes('RPH-1047/batal'));await snap('lanjut');a.equal((await orders()).length,0)}
 const close=async()=>{await escape();await v('.cancel-trigger:focus')}
 test('I05 U01 U02 U03 U04 U05 U06 U07 U08 U09',async id=>{
 await login()
 if(id==='U09'){
 await goto('/customer/profil');await c('[data-id=K1] .remove-address');await v('dialog[open]');await snap('hapus');await escape();await v('[data-id=K1]');await goto('/customer');await b('Tinjau harga',row(1048));await v('.price-review');await snap('harga');await escape();a.equal((await orders()).length,0);return regression(e.page,'')
 }
 if(id==='U05'||id==='U07')await goto('/customer?gagal=popup')
 async function detail(){await expand();await c('[data-order=RPH-1047] .order-link');await open()}
 await detail()
 const box=l('.cancel-box')
 await snap('awal')
 if(id==='U01'||id==='U02'){
 const info=await box.evaluate(el=>[el.offsetWidth,getComputedStyle(el).borderRadius,getComputedStyle(el,'::backdrop').backgroundColor,getComputedStyle(el).opacity,el.getAttribute('aria-describedby')])
 a.deepEqual(info,[448,'12px','rgba(255, 255, 255, 0.5)','1','cancel-copy'])
 await e.page.getByRole('dialog',{name:/Batalkan pesanan #RPH-1047/}).waitFor()
 a.equal(await box.locator('button').count(),2);for(const btn of await box.locator('button').all())a.ok((await btn.boundingBox()).height>=48)
 await close();return info.join(', ')+', dua tombol ≥48.'
 }
 if(id==='U06'){
 const base={id:'RPH-1047',day:'2026-12-23',weight:3,serviceId:'daily',estimate:31000}
 const prev=await tab()
 for(const data of [[{...base,status:'pickup'}],[{...base,status:'requested',declined:true}]]){
 const other=e.page;e.page=prev;await go();e.page=other;await write(data);e.page=prev;await box.locator('[role=alert]').waitFor();await snap('berubah-'+data[0].status)
 if(data[0].status==='pickup'){await closeAfterChange();e.page=other;await write([{...data[0],status:'requested'}]);e.page=prev;await open();e.page=other}
 }
 async function closeAfterChange(){await escape();await box.waitFor({state:'hidden'})}
 return 'Pickup dan penolakan selama menunggu ditolak, tanpa lanjut.'
 }
 if(id==='U07'||id==='U05'){await go();await has('Form belum');await snap('gagal');a.equal((await orders()).length,0);if(id==='U07')await sizes(async()=>{await e.page.keyboard.press('Tab');a.ok(await box.evaluate(el=>el.scrollWidth<=el.clientWidth))})}
 if(['I05','U03','U08'].includes(id)){
 for(const k of ['Tab','Shift+Tab']){await e.page.keyboard.press(k);a.equal(await box.locator(':focus').count(),1)}
 await e.page.mouse.click(2,2);await close();await open();await e.page.keyboard.press('Enter');await v('.cancel-trigger:focus')
 if(id==='U03')return 'Tab dan Shift+Tab terkurung. Latar diabaikan, Escape dan Enter aman.'
 await open()
 }
 await go();await done()
 if(id==='U08'){await goto('/customer');await e.page.reload();await v('#pesanan-aktif');a.equal(await l('dialog[open]').count(),0);await detail();await close();await open();await go();await done()}
 return 'Satu lanjut RPH-1047 setelah klik ganda, tanpa mutasi.'+(id==='U05'||id==='U07'?' Simulasi gagal bisa diulang.':'')
 })
}
