<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore, INSTRUMENTS } from '../stores/gameStore'

const game = useGameStore()

// Ищем ближайший рубеж, у которого есть требования по приборам
const nextTaskMilestone = computed(() => {
  return game.nextMilestone?.requiredInstruments ? game.nextMilestone : null
})
</script>

<template>
  <div class="power-panel">
    <div class="rtg-status" :style="{ borderColor: game.isOverloaded ? '#ff4d4d' : '#294a62' }">
      <span>НАГРУЗКА РИТЭГ:</span>
      <strong :style="{ color: game.isOverloaded ? '#ff4d4d' : '#62d8ef' }">
        {{ game.usedWatts }} / {{ game.rtgWatts }} Вт {{ game.isOverloaded ? '(ПЕРЕГРУЗКА!)' : '' }}
      </strong>
    </div>

    <!-- Подсказка, какие приборы нужны для ближайшей планетной задачи -->
    <div v-if="nextTaskMilestone" class="task-hint">
      <strong>ЗАДАЧА ({{ nextTaskMilestone.name.toUpperCase() }}):</strong>
      <span>
        Нужно: {{ nextTaskMilestone.requiredInstruments?.map(id => INSTRUMENTS.find(i => i.id === id)?.name.split(' ')[0]).join(' + ') }}
      </span>
    </div>

    <button
        v-for="inst in INSTRUMENTS"
        :key="inst.id"
        class="mode-card"
        :class="{ selected: game.activeInstruments[inst.id] }"
        @click="game.toggleInstrument(inst.id)"
    >
      <div class="mode-title">
        <strong>{{ game.activeInstruments[inst.id] ? '●' : '○' }} {{ inst.name }}</strong>
        <span>{{ inst.watts }} Вт {{ inst.scienceRate > 0 ? `(+${inst.scienceRate}/с)` : '' }}</span>
      </div>
      <small>{{ inst.desc }}</small>
    </button>
  </div>
</template>
