import { reactive, watch, shallowRef } from 'vue'
import { useRoute } from 'vue-router'

const threads = new Map()
export function clearChats() {
  threads.clear()
}

function newThread(order) {
  return reactive({
    draft: '', photo: false, fail: false, busy: false,
    messages: [
      { text: 'Halo, saya sudah dalam perjalanan menuju ' + order.address + ' untuk menjemput pakaian pesanan #' + order.id + '.' },
      { text: 'Baik, saya sudah siapkan pakaiannya di teras depan. Tolong kemeja kerjanya dilipat rapi.', mine: true, state: 'sent' },
      { text: 'Siap, nanti kami timbang ulang saat tiba. Estimasi 10 menit lagi sampai.' }
    ]
  })
}

export function useDemoChat(order, available) {
  const route = useRoute()
  const thread = shallowRef()
  let timer
  watch(() => available.value && JSON.stringify([route.query.demo === 'kosong', order.value.id, order.value.partnerName]),
    (key, old, cleanup) => {
      if (old && (!key || JSON.parse(old)[1] === order.value?.id)) threads.delete(old)
      if (!key) {
        thread.value = null
        return
      }
      if (!threads.has(key)) threads.set(key, newThread(order.value))
      const current = threads.get(key)
      thread.value = current
      cleanup(() => {
        clearTimeout(timer)
        current.busy = false
        for (const item of current.messages) if (item.state === 'pending') item.state = 'failed'
      })
    }, { immediate: true })

  function send(retry) {
    const t = thread.value
    if (!t || t.busy || (!retry && !t.photo && !t.draft.trim())) return
    if (!retry) {
      t.messages.push({ text: t.draft.trim(), photo: t.photo, mine: true })
      t.photo = false
      t.draft = ''
    }
    const message = retry || t.messages.at(-1)
    const fail = t.fail
    message.state = 'pending'
    t.busy = true
    timer = setTimeout(() => {
      message.state = fail ? 'failed' : 'sent'
      if (fail) {
        t.busy = false
        return
      }
      timer = setTimeout(() => {
        t.messages.push({ text: message.text.includes('di mana') ? 'Saya sedang menuju lokasi penjemputan.' : 'Baik, terima kasih. Saya kabari saat sudah tiba.' })
        t.busy = false
      }, 1000)
    }, 500)
  }
  return { thread, send }
}
