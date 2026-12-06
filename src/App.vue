<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useGameStore } from './stores/gameStore'
import RadarScreen from './components/RadarScreen.vue'
import TabUpgrades from './components/TabUpgrades.vue'
import TabPower from './components/TabPower.vue'
import TabMilestones from './components/TabMilestones.vue'
import SplashScreen from './components/SplashScreen.vue'
import OfflineModal from './components/OfflineModal.vue'
import TabSettings from './components/TabSettings.vue'
import TabResearch from './components/TabResearch.vue'
import TabExpeditions from './components/TabExpeditions.vue'
import TabEarth from './components/TabEarth.vue'

type TabType = 'upgrades' | 'power' | 'milestones' | 'expeditions' | 'research' | 'earth' | 'logs' | 'settings'
const showSplash = ref(true)

const game = useGameStore()
const activeTab = ref<TabType>('upgrades')
let animationFrameId: number | null = null

function switchTab(tab: TabType) {
  activeTab.value = tab
  if (tab === 'logs') game.clearUnreadLogs()
}

const formattedDistance = computed(() => {
  const km = game.distanceKm
  if (km < 1_000_000) return `${Math.floor(km).toLocaleString()} км`
  if (km < 149_597_870) return `${(km / 1_000_000).toFixed(2)} млн км`
  const au = km / 149_597_870
  if (au < 100) return `${au.toFixed(3)} а.е.`
  return `${(km / 25_902_068_371).toFixed(4)} св. дн.`
})

const pingPercent = computed(() => {
  if (!game.isPinging || game.currentPingTotalSec === 0) return 0
  return Math.min(100, (game.pingProgressSec / game.currentPingTotalSec) * 100)
})

const signalColor = computed(() => {
  if (game.signalQuality >= 0.75) return '#62d8ef'
  if (game.signalQuality >= 0.45) return '#ffcc33'
  return '#ff4d4d'
})

const bufferColor = computed(() => {
  if (game.isBufferFull) return '#ff4d4d'
  if (game.bufferFillPercent >= 80) return '#ffcc33'
  return '#62d8ef'
})

function loop() {
  game.tick()
  if (activeTab.value === 'logs' && game.unreadLogs > 0) game.clearUnreadLogs()
  animationFrameId = requestAnimationFrame(loop)
}

function handleVisibilityChange() {
  if (!document.hidden) game.processOfflineProgress()
  else game.saveGame()
}

onMounted(() => {
  game.loadGame()
  loop()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  if (animationFrameId !== null) cancelAnimationFrame(animationFrameId)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  game.saveGame()
})
</script>

<template>
  <div class="terminal">
    <SplashScreen v-if="showSplash" @done="showSplash = false" />
    <OfflineModal />

    <header class="header">
      <div class="brand-lockup"><span class="brand-mark">V</span><div><h1>VOYAGER <i>//</i> TELEMETRY</h1><small>DEEP SPACE FLIGHT OPERATIONS · JPL / DSN</small></div></div>
      <div class="science-badge">НАУКА: {{ Math.floor(game.science).toLocaleString() }}</div>
    </header>

    <RadarScreen />

    <section class="telemetry-box">
      <div class="row">
        <span>ДИСТАНЦИЯ / ПИНГ:</span>
        <strong>{{ formattedDistance }} / {{ game.pingDurationSec.toFixed(1) }}с</strong>
      </div>
      <div class="row">
        <span>КАЧЕСТВО ПРИЕМА DSN:</span>
        <strong :style="{ color: signalColor }">{{ Math.round(game.signalQuality * 100) }}%</strong>
      </div>

      <div class="tape-section">
        <div class="row">
          <span>МАГНИТОФОН ({{ game.isBufferFull ? 'ПОЛОН!' : `+${game.bufferRatePerSec.toFixed(1)}/с` }}):</span>
          <strong :style="{ color: bufferColor }">{{ Math.floor(game.dataBuffer) }} / {{ game.maxBufferCapacity }} ед.</strong>
        </div>
        <div class="mini-bar">
          <div class="mini-fill" :style="{ width: game.bufferFillPercent + '%', backgroundColor: bufferColor }"></div>
        </div>
      </div>

      <div class="row highlight-row">
        <span>ДОЙДЕТ ДО ЗЕМЛИ СЕЙЧАС:</span>
        <strong :style="{ color: signalColor }">~{{ game.expectedScience }} науки</strong>
      </div>
    </section>

    <section class="radar-box">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: pingPercent + '%', backgroundColor: pingPercent > 50 ? signalColor : '#3e9fd5' }"></div>
      </div>

      <div class="signal-controls">
        <button class="ping-btn" :disabled="game.isPinging" @click="game.sendPing()">
          {{
            game.isPinging
                ? `В ПУТИ: +${game.inFlightScience} науки (${(game.currentPingTotalSec - game.pingProgressSec).toFixed(1)}с)`
                : `СКАЧАТЬ ПАКЕТ (~${game.expectedScience} науки)`
          }}
        </button>

        <button v-if="game.upgrades.decoder > 0" class="auto-toggle-btn" :class="{ paused: !game.autoPingEnabled }" @click="game.toggleAutoPing()">
          {{ game.autoPingEnabled ? 'АВТО: ВКЛ' : 'АВТО: ПАУЗА' }}
        </button>
      </div>
    </section>

    <main class="tab-content">
      <TabUpgrades v-if="activeTab === 'upgrades'" />
      <TabPower v-if="activeTab === 'power'" />
      <TabMilestones v-if="activeTab === 'milestones'" />
      <TabExpeditions v-if="activeTab === 'expeditions'" />
      <TabResearch v-if="activeTab === 'research'" />
      <TabEarth v-if="activeTab === 'earth'" />
      <div v-if="activeTab === 'logs'" class="log-box">
        <div class="log-list">
          <div v-for="(entry, idx) in game.logs" :key="idx" class="log-item">
            <span class="log-time">[{{ entry.time }}]</span> {{ entry.text }}
          </div>
        </div>
      </div>
      <TabSettings v-if="activeTab === 'settings'" />
    </main>

    <!-- НИЖНИЙ TAB BAR -->
    <nav class="tabs-nav bottom-bar">
      <button class="tab-btn" :class="{ active: activeTab === 'upgrades' }" @click="switchTab('upgrades')">АПГРЕЙД</button>
      <button class="tab-btn" :class="{ active: activeTab === 'power' }" @click="switchTab('power')">РИТЭГ</button>
      <button class="tab-btn" :class="{ active: activeTab === 'milestones' }" @click="switchTab('milestones')">ЭТАПЫ</button>
      <button class="tab-btn" :class="{ active: activeTab === 'expeditions' }" @click="switchTab('expeditions')">ЭКСПЕД.</button>
      <button class="tab-btn" :class="{ active: activeTab === 'research' }" @click="switchTab('research')">НИОКР</button>
      <button class="tab-btn" :class="{ active: activeTab === 'earth' }" @click="switchTab('earth')">ЦУП</button>
      <button class="tab-btn" :class="{ active: activeTab === 'logs' }" @click="switchTab('logs')">
        ЖУРНАЛ <span v-if="game.unreadLogs > 0" class="badge">{{ game.unreadLogs }}</span>
      </button>
      <button class="tab-btn" :class="{ active: activeTab === 'settings' }" @click="switchTab('settings')">ОПЦИИ</button>
    </nav>

  </div>
</template>
