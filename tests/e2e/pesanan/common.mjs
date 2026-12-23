export function helpers(e){
 const {loc:l,button:b,click:c,visible:v,login,goto,snap,assert:a,orders}=e
 const path=(id,step='')=>'/customer/pesanan/RPH-'+id+step
 const row=id=>l('[data-order=RPH-'+id+']')
 const card=id=>l('#task-RPH-'+id)
 const tab=async(role='mitra')=>{const prev=e.page;e.page=await e.ctx.newPage();await login(role);return prev}
 const write=(data,empty=false)=>e.page.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[e.key+(empty?'.empty':''),data])
 const expand=async()=>{await v('#pesanan-aktif');if(await l('.history-toggle[aria-expanded=false]').count())await c('.history-toggle')}
 const create=async()=>{await login();await c('.order-cta');await b('Ambil foto demo');await b('Gunakan foto');await c('.create-order button.main');await v('[data-order=RPH-1049]')}
 const sizes=async(fn=async()=>{})=>{for(const d of [[1023,768],[390,844],[320,667]]){await e.viewport(...d);await fn();await e.fit();await snap('layar')}}
 const escape=()=>e.page.keyboard.press('Escape')
 const state=async(id=1048)=>(await orders()).find(o=>o.id==='RPH-'+id)
 const qr=path(1048,'/pembayaran/qris')
 const setTime=sec=>e.page.clock.setFixedTime(new Date(Date.parse('2026-12-23T03:00:00Z')+sec*1000))
 const ready=async(q='',attrs={})=>{
  await login();await setTime(0);await b('Tinjau harga',row(1048));await b('Setujui harga')
  const data=await orders();Object.assign(data.find(o=>o.id==='RPH-1048'),attrs);await write(data)
  await goto(qr+q);await v('main time')
 }
 const switchTo=async m=>{await b('Ganti Metode');await b(m,l('dialog[open]'));await v(m==='QRIS'?'canvas':'.transfer')}
 const retry=async(m)=>{await b('Ganti Metode dan Ulangi');if(m)await l('dialog[open]').getByText(m,{exact:true}).click();else await c('dialog[open] a');await v('main time')}
 const failPay=async()=>{await b('Simulasikan pembayaran gagal');await v('.failed [role=alert]')}
 const ok=qr.replace('qris','berhasil')
 const paid=async(va=false,attrs={})=>{await ready('',attrs);if(va)await switchTo('Virtual Account');await b('Konfirmasi Pembayaran');await v('.success .result-title')}
 return {ok,paid,retry,failPay,qr,setTime,ready,switchTo,path,row,card,tab,write,expand,create,sizes,escape,state}
}
