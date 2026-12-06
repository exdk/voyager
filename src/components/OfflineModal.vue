<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game = useGameStore()

const formattedAwayTime = computed(() => {
  const sec = game.offlineReport?.awaySeconds ?? 0
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  return h > 0 ? `${h} ч ${m} мин` : `${m} мин`
})

const formattedDist = computed(() => {
  const km = game.offlineReport?.distanceGained ?? 0
  if (km < 1_000_000) return `${Math.floor(km).toLocaleString()} км`
  return `${(km / 1_000_000).toFixed(2)} млн км`
})
</script>

<template>
  <div v-if="game.offlineReport" class="modal-backdrop">
    <div class="modal-card">
      <div class="modal-title">◈ ОТЧЁТ АВТОНОМНОГО ПОЛЁТА</div>
      <p class="modal-sub">Связь с терминалом отсутствовала: <strong>{{ formattedAwayTime }}</strong></p>

      <div class="telemetry-box">
        <div class="row">
          <span>ПРОЙДЕНО В ПУТИ:</span>
          <strong>+{{ formattedDist }}</strong>
        </div>
        <div class="row">
          <span>СКАЧАНО НАУКИ:</span>
          <strong>+{{ Math.floor(game.offlineReport.scienceGained).toLocaleString() }}</strong>
        </div>
      </div>

      <button class="ping-btn" @click="game.dismissOfflineReport()">ПРИНЯТЬ ТЕЛЕМЕТРИЮ</button>
    </div>
  </div>
</template>
