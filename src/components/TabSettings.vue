<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
const game = useGameStore()

function toggleSetting(key: 'haptics' | 'sound') {
  game.settings[key] = !game.settings[key]
  game.saveGame()
}
</script>

<template>
  <div class="settings-panel">
    <div class="rtg-status">
      <span>ТЕКУЩИЙ МНОЖИТЕЛЬ ВРЕМЕНИ:</span>
      <strong>{{ game.currentTimeScale }}x</strong>
    </div>

    <button class="upgrade-card" @click="toggleSetting('haptics')">
      <div>
        <strong>Тактильный отклик (Вибрация)</strong>
        <small>Отдача при отправке сигнала и сборе аномалий</small>
      </div>
      <span>{{ game.settings.haptics ? 'ВКЛ' : 'ВЫКЛ' }}</span>
    </button>

    <button class="upgrade-card" @click="toggleSetting('sound')">
      <div>
        <strong>Звуки терминала DSN</strong>
        <small>Ретро-сигналы приёма пакета и тревоги</small>
      </div>
      <span>{{ game.settings.sound ? 'ВКЛ' : 'ВЫКЛ' }}</span>
    </button>

    <div class="danger-zone">
      <button class="reset-btn" @click="game.resetGame()">СБРОСИТЬ ПРОГРЕСС МИССИИ</button>
    </div>
  </div>
</template>
