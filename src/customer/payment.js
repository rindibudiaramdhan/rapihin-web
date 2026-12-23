import {saveAttempt,clearAttempts} from './paymentAttempt'
import {isPaid,quote,services,unitOf,validAmount,money,appendOrderEvent,orderStates} from '../orders'

export function correctTotal(o){
 const service=services.find(s=>s.id===o?.serviceId)
 return !!service && unitOf(o)===(service.unit||'kg') && validAmount(unitOf(o),o.actual)
  && Number.isSafeInteger(o.total) && o.total===quote(service.rate,o.actual)
}
export const payable=o=>o?.status==='payment'&&!o.method&&correctTotal(o)
export const period=900000
export function session(store,id,renew=false){
 return store.update(data=>{
  const o=data.find(x=>x.id===id)
  if(!payable(o))return false
  if(!Number.isFinite(o.deadline)||(renew&&o.deadline<=Date.now())){o.deadline=Date.now()+period;o.session=(o.session||0)+1}
  else return false
  return true
 })
}
export function complete(store,id,total,deadline,method){
 return store.update(data=>{
  const o=data.find(x=>x.id===id)
  if(!payable(o)||o.total!==total||o.deadline!==deadline||deadline<=Date.now())return false
  clearAttempts(store.attemptKey)
  Object.assign(o,{status:'paid',method})
  appendOrderEvent(o,'Customer',orderStates.paid.label)
  const at=o.activity.at(-1).at
  const year=new Intl.DateTimeFormat('en',{timeZone:'Asia/Jakarta',year:'numeric'}).format(new Date(at))
  o.receipt={id,at,method,total,number:'DEMO/RPH/'+year+'/'+id.slice(4),
   serviceId:o.serviceId,actual:o.actual,unit:unitOf(o),rate:services.find(s=>s.id===o.serviceId).rate,
   customer:o.customer,phone:o.phone,address:o.address,day:o.day,slot:o.slot,perfume:o.perfume}
  return true
 })
}
export function drawDemo(canvas,total){
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,480,480)
 ctx.fillStyle='#172439'
 for(let i=0;i<20;i++)for(let j=0;j<16;j++){
  if((i*13+j*31+i*j)%11<5)ctx.fillRect(40+i*20,20+j*20,18,18)
 }
 ctx.fillStyle='#00796d';ctx.fillRect(0,130,480,95)
 ctx.textAlign='center';ctx.font='bold 64px sans-serif';ctx.fillStyle='white';ctx.fillText('DEMO',240,200)
 ctx.fillStyle='#172439';ctx.font='bold 42px sans-serif';ctx.fillText(money(total),240,400)
 ctx.font='28px sans-serif';ctx.fillText('Tidak dapat dibayar',240,453)
}
export function recordFailure(store,id,total,deadline,method){
 const o=store.order.value
 if(!payable(o)||o.id!==id||o.total!==total||o.deadline!==deadline)return false
 const expired=Date.now()>=deadline
 saveAttempt(store.attemptKey,{method,total,deadline,expired,at:expired?deadline:Date.now()})
 return true
}
export function paymentPath(method){
 return 'pembayaran/'+(method==='Virtual Account'?'transfer-bank':'qris')
}
export function validReceipt(o){
 const r=o?.receipt
 return isPaid(o)&&!!r&&r.id===o.id&&r.total===o.total&&r.method===o.method&&['QRIS','Virtual Account'].includes(r.method)
  && Number.isFinite(Date.parse(r.at))&&/^DEMO\/RPH\/\d{4}\/\d+$/.test(r.number)&&r.number.endsWith('/'+o.id.slice(4))
  && r.serviceId===o.serviceId&&r.actual===o.actual&&r.unit===unitOf(o)&&correctTotal(r)&&r.rate===services.find(s=>s.id===r.serviceId).rate
}
