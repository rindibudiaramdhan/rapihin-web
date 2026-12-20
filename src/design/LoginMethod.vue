<script setup>
import { Mail, MessageSquare } from '@lucide/vue'

const method = defineModel({ required: true })
defineProps({ phoneLabel: { type: String, default: 'WhatsApp' } })
</script>

<template>
  <div class="methods" role="group" aria-label="Metode masuk">
    <button type="button" :aria-pressed="method === 'whatsapp'" @click="method = 'whatsapp'">
      <MessageSquare :size="18" aria-hidden="true" /> {{ phoneLabel }}
    </button>
    <button type="button" :aria-pressed="method === 'email'" @click="method = 'email'">
      <Mail :size="18" aria-hidden="true" /> Email
    </button>
  </div>
</template>

<style scoped>
.methods { display: grid; grid-template-columns: 1fr 1fr; padding: var(--space-1); background: var(--field); border-radius: var(--radius-control); }
button {
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  font-size: var(--label);
  font-weight: 600;
  background: transparent;
  color: var(--muted);
  border: 0;
  border-radius: 6px;
}
button:hover { color: var(--role-mid); }
button[aria-pressed="true"] { color: var(--role-strong); background: white; box-shadow: 0 2px 6px #001d3114; }
</style>
