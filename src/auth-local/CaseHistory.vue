<script setup>
defineProps({ events:Array })
const labels = { report:'Diajukan',escalate:'Dieskalasi',resolve:'Ditutup',reopen:'Dibuka kembali' }
</script>
<template>
  <details>
    <summary>Riwayat komplain ({{ events.length }})</summary>
    <p v-for="e in events" :key="e.version">
      <small>{{ new Date(e.at).toLocaleString('id-ID',{ timeZone:'Asia/Jakarta' }) }} WIB</small><br>
      {{ labels[e.action] }} · {{ e.note }}
    </p>
  </details>
</template>
<style scoped src="./quality.css"></style>
