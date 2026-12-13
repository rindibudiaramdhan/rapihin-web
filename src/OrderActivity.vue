<script setup>
defineProps({ events: Array })
const stamp = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
})
</script>

<template>
  <details v-if="events?.length" class="activity">
    <summary>Riwayat status ({{ events.length }})</summary>
    <ol>
      <li v-for="(event, i) in events" :key="i">
        <strong>{{ event.label }}</strong>
        <span v-if="event.note">{{ event.note }}</span>
        <small>{{ event.actor }} · <time :datetime="event.at">{{ stamp.format(new Date(event.at)) }} WIB</time></small>
      </li>
    </ol>
  </details>
</template>

<style scoped>
.activity { margin-top: 12px; border-top: 1px solid #d6ddeb; font-size: .9rem; overflow-wrap: anywhere; }
summary { cursor: pointer; padding: 14px 0; color: var(--role-strong); font-weight: 650; }
ol { margin: 0 0 0 6px; padding: 0; list-style: none; }
li { position: relative; border-left: 2px solid #cae6e2; padding: 0 0 14px 16px; display: grid; gap: 4px; }
li::before { content: ''; position: absolute; left: -6px; top: 4px; width: 10px; height: 10px; background: #008578; border-radius: 50%; }
li:last-child { border-color: transparent; padding-bottom: 0; }
small { color: #49596c; }
</style>
