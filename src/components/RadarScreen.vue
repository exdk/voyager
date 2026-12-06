<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game = useGameStore()

const pingPercent = computed(() => {
  if (!game.isPinging || game.currentPingTotalSec === 0) return 0
  return Math.min(100, (game.pingProgressSec / game.currentPingTotalSec) * 100)
})

const earthX = 36
const probeX = computed(() => 95 + (game.milestoneProgressPercent / 100) * 230)

const pulseCoords = computed(() => {
  if (!game.isPinging) return null
  const p = pingPercent.value / 100
  if (p <= 0.5) {
    return { x: earthX + (probeX.value - earthX) * (p * 2), isReturn: false }
  }
  return { x: probeX.value - (probeX.value - earthX) * ((p - 0.5) * 2), isReturn: true }
})

const formattedTargetDistance = computed(() => {
  const km = game.nextMilestone?.distanceKm || 0
  if (km < 1_000_000) return `${Math.floor(km).toLocaleString()} км`
  if (km < 149_597_870) return `${(km / 1_000_000).toFixed(2)} млн км`
  const au = km / 149_597_870
  if (au < 100) return `${au.toFixed(3)} а.е.`
  return `${(km / 25_902_068_371).toFixed(4)} св. дн.`
})

const signalColor = computed(() => {
  if (game.signalQuality >= 0.75) return '#62d8ef'
  if (game.signalQuality >= 0.45) return '#ffcc33'
  return '#ff4d4d'
})
</script>

<template>
  <section class="radar-screen">
    <div class="radar-header">
      <span>РУБЕЖ: {{
          game.nextMilestone ? game.nextMilestone.name.toUpperCase() : 'МЕЖЗВЁЗДНАЯ СРЕДА'
        }} ({{ formattedTargetDistance }})</span>
      <span>{{ game.milestoneProgressPercent.toFixed(1) }}%</span>
    </div>

    <svg viewBox="0 0 360 88" class="radar-svg">
      <line x1="0" y1="44" x2="360" y2="44" stroke="#132e1e" stroke-width="1" />
      <line x1="36" y1="10" x2="36" y2="78" stroke="#132e1e" stroke-width="1" stroke-dasharray="2 2" />
      <line x1="325" y1="10" x2="325" y2="78" stroke="#132e1e" stroke-width="1" stroke-dasharray="2 2" />

      <line :x1="earthX" y1="44" x2="325" y2="44" stroke="#294a62" stroke-width="1.5" stroke-dasharray="4 4" />
      <line :x1="earthX" y1="44" :x2="probeX" y2="44" stroke="#62d8ef" stroke-width="1.5" opacity="0.5" />

      <circle
          :cx="earthX" cy="44" :r="14 + game.signalQuality * 14"
          fill="none" :stroke="signalColor" stroke-width="1"
          :stroke-dasharray="game.signalQuality < 0.45 ? '3 3' : 'none'" opacity="0.45"
      />

      <circle :cx="earthX" cy="44" r="7" fill="#0d1712" stroke="#62d8ef" stroke-width="2" />
      <circle :cx="earthX" cy="44" r="2.5" fill="#62d8ef" />
      <text :x="earthX" y="75" fill="#62d8ef" font-size="9" text-anchor="middle" opacity="0.8">ЗЕМЛЯ</text>

      <circle cx="325" cy="44" r="5" fill="none" stroke="#62d8ef" stroke-width="1" opacity="0.5" />
      <text x="325" y="75" fill="#62d8ef" font-size="9" text-anchor="middle" opacity="0.6">РУБЕЖ</text>

      <g v-if="pulseCoords">
        <circle :cx="pulseCoords.x" cy="44" r="6" fill="none" :stroke="pulseCoords.isReturn ? signalColor : '#3e9fd5'" stroke-width="1.5" opacity="0.7" />
        <circle :cx="pulseCoords.x" cy="44" r="2.5" :fill="pulseCoords.isReturn ? signalColor : '#3e9fd5'" />
        <text :x="pulseCoords.x" y="63" :fill="pulseCoords.isReturn ? signalColor : '#3e9fd5'" font-size="8" text-anchor="middle">
          {{ pulseCoords.isReturn ? 'DATA ▼' : 'PING ▲' }}
        </text>
      </g>

      <g :transform="`translate(${probeX}, 44)`">
        <polygon points="-5,-4 6,0 -5,4 -3,0" fill="#62d8ef" />
        <line x1="-2" y1="-8" x2="-2" y2="8" stroke="#62d8ef" stroke-width="1.2" />
        <text x="0" y="-14" fill="#62d8ef" font-size="8" text-anchor="middle">VGR-1</text>
      </g>
    </svg>
    <!-- ПЛАШКА АКТИВНОГО СОБЫТИЯ -->
    <button
        v-if="game.interferenceSec > 0"
        class="event-banner danger"
        @click="game.boostCalibration()"
    >
      ⚠ ПОТЕРЯ СИГНАЛА ({{ game.interferenceSec.toFixed(1) }}с) — ТАП ДЛЯ КАЛИБРОВКИ
    </button>

    <button
        v-else-if="game.anomalySec > 0"
        class="event-banner anomaly"
        @click="game.claimAnomaly()"
    >
      ⚡ НАУЧНАЯ АНОМАЛИЯ ({{ Math.ceil(game.anomalySec) }}с) — СКАНИРОВАТЬ!
    </button>
  </section>
</template>
