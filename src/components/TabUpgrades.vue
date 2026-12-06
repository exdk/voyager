<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore, MILESTONES, type UpgradeType } from '../stores/gameStore'

const game = useGameStore()

interface UpgradeItem {
  id: UpgradeType
  title: string
  desc: string
  cost: number
  level: number
  isMax?: boolean
  unlockMilestoneId?: string
}

const allUpgrades = computed<UpgradeItem[]>(() => [
  { id: 'sensors', title: 'Научные приборы', desc: 'Ускоряет запись данных на плёнку', cost: game.sensorsCost, level: game.upgrades.sensors },
  { id: 'tape', title: 'Катушки магнитофона', desc: `Ёмкость памяти (${game.maxBufferCapacity} ед.)`, cost: game.tapeCost, level: game.upgrades.tape },
  { id: 'dsn', title: 'Радиотелескоп DSN', desc: 'Снижает потери пакетов в шумах (+8%)', cost: game.dsnCost, level: game.upgrades.dsn },
  { id: 'decoder', title: 'Авто-декодер', desc: 'Автоматически отправляет запросы', cost: game.decoderCost, level: game.upgrades.decoder, isMax: game.upgrades.decoder > 0 },
  { id: 'compression', title: 'Сжатие телеметрии', desc: 'Увеличивает плотность науки в пакете (x1.35)', cost: game.compressionCost, level: game.upgrades.compression, unlockMilestoneId: 'mars' },
  { id: 'rtg_opt', title: 'Оптимизация РИТЭГ', desc: 'Усиливает режимы питания реактора', cost: game.rtgOptCost, level: game.upgrades.rtg_opt, unlockMilestoneId: 'asteroids' },
  { id: 'cryo', title: 'Крио-усилитель DSN', desc: 'Снижает затухание сигнала в дальнем космосе', cost: game.cryoCost, level: game.upgrades.cryo, unlockMilestoneId: 'jupiter' },
  { id: 'laser', title: 'Лазерная связь', desc: 'Сокращает задержку сигнала (пинг -12%)', cost: game.laserCost, level: game.upgrades.laser, unlockMilestoneId: 'saturn' },
  { id: 'auto_engineer', title: 'ИИ-Инженер ЦУП', desc: 'Автоматически улучшает приборы, память и DSN', cost: game.autoEngineerCost, level: game.upgrades.auto_engineer, isMax: game.upgrades.auto_engineer > 0, unlockMilestoneId: 'asteroids' },
])

// Показываем все открытые + первую закрытую технологию (как тизер)
const visibleUpgrades = computed(() => {
  const result = []
  let lockedShown = false
  for (const item of allUpgrades.value) {
    const isUnlocked = !item.unlockMilestoneId || game.reachedMilestones.includes(item.unlockMilestoneId)
    if (isUnlocked) {
      result.push({ ...item, isUnlocked: true, unlockName: '' })
    } else if (!lockedShown) {
      const m = MILESTONES.find((m) => m.id === item.unlockMilestoneId)
      result.push({ ...item, isUnlocked: false, unlockName: m ? m.name : '' })
      lockedShown = true
    }
  }
  return result
})
</script>

<template>
  <button v-if="game.upgrades.auto_engineer > 0" class="rtg-status" style="width:100%; cursor:pointer;" @click="game.toggleAutoUpgrade()">
    <span>АВТО-УЛУЧШЕНИЯ ИИ:</span>
    <strong>{{ game.autoUpgradeEnabled ? 'ВКЛ' : 'ПАУЗА' }}</strong>
  </button>

  <div class="upgrades">
    <button
        v-for="item in visibleUpgrades"
        :key="item.id"
        class="upgrade-card"
        :disabled="!item.isUnlocked || item.isMax || game.science < item.cost"
        @click="game.buyUpgrade(item.id)"
    >
      <div v-if="item.isUnlocked">
        <strong>{{ item.title }} [Ур. {{ item.level }}]</strong>
        <small>{{ item.desc }}</small>
      </div>
      <div v-else>
        <strong>🔒 {{ item.title }}</strong>
        <small>Откроется на рубеже: {{ item.unlockName }}</small>
      </div>

      <span v-if="!item.isUnlocked">ЗАКРЫТО</span>
      <span v-else>{{ item.isMax ? 'MAX' : `${item.cost.toLocaleString()} науки` }}</span>
    </button>
  </div>
</template>
