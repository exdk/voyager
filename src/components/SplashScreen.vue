<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{ (e: 'done'): void }>()
const progress = ref(0)
const statusText = ref('ИНИЦИАЛИЗАЦИЯ DSN...')

onMounted(() => {
  const steps = [
    { p: 30, text: 'КАЛИБРОВКА ГИРОСКОПОВ VGR-1...' },
    { p: 65, text: 'СИНХРОНИЗАЦИЯ ЧАСОВ ТЕЛЕМЕТРИИ...' },
    { p: 100, text: 'КАНАЛ СВЯЗИ УСТАНОВЛЕН.' },
  ]
  steps.forEach((step, idx) => {
    setTimeout(() => {
      progress.value = step.p
      statusText.value = step.text
    }, (idx + 1) * 400)
  })
  setTimeout(() => emit('done'), 1600)
})
</script>

<template>
  <div class="splash-overlay">
    <div class="splash-box">
      <div class="splash-logo">◈ VOYAGER // TELEMETRY</div>
      <div class="splash-sub">DEEP SPACE NETWORK TERMINAL</div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progress + '%', backgroundColor: '#62d8ef' }"></div>
      </div>
      <div class="splash-status">{{ statusText }}</div>
    </div>
  </div>
</template>
