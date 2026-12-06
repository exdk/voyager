<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore, MILESTONES } from '../stores/gameStore'

const game = useGameStore()

// Убираем самый первый стартовый пункт (0 км), оставляем 46 реальных рубежей
const missionMilestones = computed(() => MILESTONES.filter((m) => m.distanceKm > 0))

const passedCount = computed(() => {
  return missionMilestones.value.filter((m) => game.reachedMilestones.includes(m.id)).length
})

function formatDist(km: number): string {
  if (km < 1_000_000) return `${Math.floor(km).toLocaleString()} км`
  if (km < 149_597_870) return `${(km / 1_000_000).toFixed(1)} млн км`
  const au = km / 149_597_870
  if (au < 100) return `${au.toFixed(1)} а.е.`
  return `${(km / 25_902_068_371).toFixed(2)} св. дн.`
}

// Показываем все пройденные + текущую цель + 3 ближайших закрытых рубежа
const visibleList = computed(() => {
  const list = []
  let futureShown = 0
  let hiddenCount = 0

  for (const m of missionMilestones.value) {
    const isPassed = game.reachedMilestones.includes(m.id)
    const isCurrent = game.nextMilestone?.id === m.id

    if (isPassed || isCurrent) {
      list.push({ ...m, status: isPassed ? 'passed' : 'current' })
    } else if (futureShown < 3) {
      list.push({ ...m, status: 'locked' })
      futureShown++
    } else {
      hiddenCount++
    }
  }
  return { items: list, hiddenCount }
})
</script>

<template>
  <div class="milestones-panel">
    <div class="rtg-status">
      <span>ПРОЙДЕНО РУБЕЖЕЙ:</span>
      <strong>{{ passedCount }} / {{ missionMilestones.length }}</strong>
    </div>

    <div class="milestones-list">
      <div
          v-for="item in visibleList.items"
          :key="item.id"
          class="milestone-card"
          :class="item.status"
      >
        <div class="milestone-top">
          <strong>
            {{ item.status === 'passed' ? '✓' : item.status === 'current' ? '▶' : '🔒' }}
            {{ item.status === 'locked' ? 'Неизвестный сектор' : item.name }}
          </strong>
          <span>{{ formatDist(item.distanceKm) }}</span>
        </div>

        <small v-if="item.status === 'passed'">{{ item.logText }} (+{{ item.rewardScience.toLocaleString() }} науки)</small>
        <small v-else-if="item.status === 'current'">
          В пути: {{ game.milestoneProgressPercent.toFixed(1) }}% (награда: +{{ item.rewardScience.toLocaleString() }} науки)
        </small>
        <small v-else>Данные появятся при приближении зонда</small>
      </div>

      <div v-if="visibleList.hiddenCount > 0" class="hidden-hint">
        ... и ещё {{ visibleList.hiddenCount }} рубежей в глубине космоса
      </div>
    </div>
  </div>
</template>
