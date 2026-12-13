<script setup>
import { ref } from 'vue'
import { Eye, EyeOff } from '@lucide/vue'

defineProps({ id: String, label: String, type: { type: String, default: 'text' },
  icon: [Object, Function], placeholder: String, autocomplete: String, error: String })
const model = defineModel(String)
const visible = ref(false)
</script>

<template>
  <div class="reg-field">
    <label :for="id">{{ label }} <b aria-hidden="true">*</b></label>
    <div class="reg-control">
      <component v-if="icon" :is="icon" :size="19" aria-hidden="true" />
      <span v-else>+62</span>
      <input :id="id" :name="id" v-model="model" :type="visible ? 'text' : type" required
        :placeholder="placeholder" :autocomplete="autocomplete" :aria-invalid="!!error"
        :aria-describedby="id + '-feedback'" />
      <button v-if="type === 'password'" type="button" @click="visible = !visible"
        :aria-label="visible ? 'Sembunyikan password' : 'Tampilkan password'">
        <component :is="visible ? EyeOff : Eye" :size="20" />
      </button>
    </div>
    <div :id="id + '-feedback'">
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="$slots.default" class="reg-hint"><slot /></p>
    </div>
  </div>
</template>
