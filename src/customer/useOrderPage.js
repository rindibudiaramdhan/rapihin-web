import {computed} from 'vue'
import {useRoute} from 'vue-router'
import {useOrders} from '../useOrders'
import {orderPath} from '../orders'

export function useOrderPage(){
 const route=useRoute()
 const store=useOrders(route.query.demo==='kosong')
 const order=computed(()=>store.orders.value.find(o=>o.id===route.params.id))
 const query={demo:route.query.demo}
 const list={path:'/customer',query,hash:'#pesanan-aktif'}
 const link=page=>({path:orderPath(route.params.id,page),query})
 const attemptKey=(query.demo==='kosong'?'empty:':'standard:')+route.params.id
 return {...store,order,list,link,attemptKey}
}
