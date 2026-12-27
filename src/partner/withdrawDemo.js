import { computed, onUnmounted, ref } from 'vue'

const initialBalance = 1450000
const timestamp = new Intl.DateTimeFormat('id-ID', {
  day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', timeZone:'Asia/Jakarta',
})

// The sample archives never reserve funds. Only this tab's new entries affect the balance.
export function useWithdrawDemo() {
  const entries = ref([])
  const failNext = ref(false)
  const latest = computed(() => entries.value[0])
  const pending = computed(() => latest.value?.status === 'Diproses')
  const balance = computed(() => entries.value.reduce((sum, entry) =>
    entry.status === 'Gagal' ? sum : sum - entry.amount, initialBalance))
  let timer

  function submit(amount, bank) {
    if (pending.value || !Number.isSafeInteger(amount) || amount < minimum || amount > balance.value) return
    const fail = failNext.value
    failNext.value = false
    entries.value.unshift({
      id: 'D' + String(entries.value.length + 1).padStart(5, '0'),
      amount, bank, date: timestamp.format(new Date()), status: 'Diproses',
    })
    timer = setTimeout(() => {
      latest.value.status = fail ? 'Gagal' : 'Berhasil'
    }, 2000)
  }

  function reset() {
    clearTimeout(timer)
    entries.value = []
    failNext.value = false
  }
  onUnmounted(reset)
  return { entries, pending, latest, failNext, balance, submit, reset }
}
export const minimum = 50000
