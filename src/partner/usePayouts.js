import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { payoutSummary, scheduledDay, settleTransfer, startTransfer } from './payouts'

const key = 'rapih.in.mitra.payouts.v1'

function readTransfers() {
  const items = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(items) || items.some(t => !Array.isArray(t?.orderIds) ||
    !['Diproses', 'Berhasil', 'Gagal'].includes(t.status))) throw new Error('Invalid demo history')
  return items
}

export function usePayouts(completed, ordersUnavailable) {
  const transfers = ref([])
  const error = ref('')
  const busy = ref(false)
  const summary = computed(() => payoutSummary(completed.value, transfers.value))
  const latest = computed(() => transfers.value[0])
  let timeout
  let timer

  function unavailable() {
    error.value = 'Pencairan demo dijeda. Gunakan localhost atau HTTPS dan izinkan penyimpanan browser. Muat ulang untuk mencoba kembali.'
  }

  function refresh() {
    try {
      transfers.value = readTransfers()
    } catch {
      unavailable()
    }
  }

  // A single lock protects the read, eligibility check and write across dashboard tabs.
  async function update(options) {
    if (busy.value || error.value) return
    busy.value = true
    const expected = latest.value?.id
    try {
      await navigator.locks.request(key, () => {
        const records = readTransfers()
        const current = records[0]
        const now = new Date()
        const settled = settleTransfer(current, now)
        if (current !== settled) {
          records[0] = settled
          localStorage.setItem(key, JSON.stringify(records))
        } else if (options && !ordersUnavailable() && current?.id === expected) {
          const next = startTransfer(completed.value, records, now, options)
          if (next) {
            records.unshift(next)
            localStorage.setItem(key, JSON.stringify(records))
          }
        }
        transfers.value = records
      })
    } catch {
      unavailable()
    } finally {
      busy.value = false
    }
  }

  function checkSchedule() {
    const day = scheduledDay(new Date())
    if (latest.value?.status === 'Diproses') {
      if (latest.value.finishAt <= Date.now()) update()
    } else if (day && latest.value?.day !== day && summary.value.net > 0) {
      update({ automatic: true })
    }
  }

  function sync(event) {
    if (event.key === key || event.key === null) refresh()
  }

  watch(latest, item => {
    clearTimeout(timeout)
    if (item?.status === 'Diproses') {
      timeout = setTimeout(() => update(), Math.max(0, item.finishAt - Date.now()))
    }
  })

  onMounted(() => {
    refresh()
    if (!navigator.locks) unavailable()
    checkSchedule()
    timer = setInterval(checkSchedule, 30000)
    window.addEventListener('focus', checkSchedule)
    window.addEventListener('storage', sync)
  })
  onUnmounted(() => {
    clearInterval(timer)
    clearTimeout(timeout)
    window.removeEventListener('focus', checkSchedule)
    window.removeEventListener('storage', sync)
  })
  return { summary, transfers, latest, error, busy, update }
}
