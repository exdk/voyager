<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { calcEarthUpgradeCost } from '../game/formulas'

const game = useGameStore()
</script>

<template>
  <div class="power-panel">
    <div class="rtg-status">
      <span>ЦИКЛ #{{ game.cycleCount }} // ОЧКИ ОТКРЫТИЙ:</span>
      <strong>{{ game.earthPoints }} ОФО</strong>
    </div>

    <!-- Блок завершения текущей миссии -->
    <div class="telemetry-box">
      <div class="row">
        <span>КАЧЕСТВО ТЕКУЩЕЙ МИССИИ:</span>
        <strong>{{ game.missionQuality }}%</strong>
      </div>
      <div class="row">
        <span>НАГРАДА ЗА ЗАВЕРШЕНИЕ:</span>
        <strong>+{{ game.prestigeReward }} ОФО</strong>
      </div>
      <button
          class="ping-btn"
          style="margin-top: 6px;"
          :disabled="game.prestigeReward <= 0"
          @click="game.triggerPrestige()"
      >
        {{ game.prestigeReward > 0 ? `ЗАВЕРШИТЬ ЦИКЛ (+${game.prestigeReward} ОФО)` : 'ДОЛЕТИТЕ ДО МАРСА ДЛЯ ОТЧЁТА' }}
      </button>
    </div>

    <!-- Постоянные улучшения Лаборатории Земли -->
    <button
        class="upgrade-card"
        :disabled="game.earthPoints < calcEarthUpgradeCost('auto_rig', game.earthUpgrades.auto_rig) || game.earthUpgrades.auto_rig > 0"
        @click="game.buyEarthUpgrade('auto_rig')"
    >
      <div>
        <strong>Авто-коммутатор ЦУП [{{ game.earthUpgrades.auto_rig > 0 ? 'АКТИВЕН' : 'НЕ КУПЛЕН' }}]</strong>
        <small>Сам переключает нужные приборы перед планетами</small>
      </div>
      <span>{{ game.earthUpgrades.auto_rig > 0 ? 'MAX' : `${calcEarthUpgradeCost('auto_rig', 0)} ОФО` }}</span>
    </button>

    <button
        class="upgrade-card"
        :disabled="game.earthPoints < calcEarthUpgradeCost('supercomputer', game.earthUpgrades.supercomputer)"
        @click="game.buyEarthUpgrade('supercomputer')"
    >
      <div>
        <strong>Суперкомпьютер NASA [Ур. {{ game.earthUpgrades.supercomputer }}]</strong>
        <small>+25% к расшифровке всей науки навсегда</small>
      </div>
      <span>{{ calcEarthUpgradeCost('supercomputer', game.earthUpgrades.supercomputer) }} ОФО</span>
    </button>

    <button
        class="upgrade-card"
        :disabled="game.earthPoints < calcEarthUpgradeCost('rtg_fuel', game.earthUpgrades.rtg_fuel)"
        @click="game.buyEarthUpgrade('rtg_fuel')"
    >
      <div>
        <strong>Обогащённый Плутоний [Ур. {{ game.earthUpgrades.rtg_fuel }}]</strong>
        <small>+40 Вт к мощности реактора РИТЭГ</small>
      </div>
      <span>{{ calcEarthUpgradeCost('rtg_fuel', game.earthUpgrades.rtg_fuel) }} ОФО</span>
    </button>

    <!-- Архив прошлых полётов -->
    <div v-if="game.missionHistory.length > 0" class="log-box">
      <div v-for="m in game.missionHistory" :key="m.cycle" class="log-item">
        <strong>Цикл #{{ m.cycle }}:</strong> Качество {{ m.qualityPercent }}% | Наука: {{ m.scienceEarned.toLocaleString() }} (+{{ m.pointsGained }} ОФО)
      </div>
    </div>
  </div>
</template>
