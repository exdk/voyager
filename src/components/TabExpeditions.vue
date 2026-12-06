<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const game = useGameStore()
const missions = computed(() => game.expeditions.map((mission) => ({
  ...mission,
  unlocked: game.reachedMilestones.includes(mission.unlockMilestone),
  completed: game.completedExpeditions.includes(mission.id),
  active: game.activeExpedition === mission.id,
})))
const activeMission = computed(() => game.activeExpeditionData)
</script>

<template>
  <section class="mission-panel">
    <div class="section-heading"><span>ПОЛЕВЫЕ ОПЕРАЦИИ</span><small>AUTONOMOUS SCIENCE MISSIONS</small></div>
    <div v-if="activeMission" class="active-expedition">
      <div class="active-expedition-top"><span>ЗОНД В РАБОТЕ</span><strong>{{ Math.floor(game.expeditionProgress * 100) }}%</strong></div>
      <h3>{{ activeMission.name }}</h3>
      <div class="mission-progress"><div :style="{ width: `${game.expeditionProgress * 100}%` }"></div></div>
      <small>Автономная операция выполняется. Данные будут добавлены в буфер по завершении.</small>
    </div>
    <div v-else class="expedition-idle"><span class="status-dot"></span> НЕТ АКТИВНЫХ ЭКСПЕДИЦИЙ <small>Выберите доступную научную операцию ниже.</small></div>
    <div class="expedition-list">
      <article v-for="mission in missions" :key="mission.id" class="expedition-card" :class="{ locked: !mission.unlocked, complete: mission.completed, active: mission.active }">
        <div class="expedition-top"><small>{{ mission.region.toUpperCase() }}</small><span v-if="mission.completed" class="mission-state">АРХИВ</span><span v-else-if="!mission.unlocked" class="mission-state">ЗАКРЫТО</span><span v-else-if="mission.active" class="mission-state">В РАБОТЕ</span><span v-else class="mission-state">ДОСТУПНО</span></div>
        <h3>{{ mission.name }}</h3>
        <p>{{ mission.briefing }}</p>
        <div class="expedition-rewards"><span>ЗАТРАТЫ <b>{{ mission.scienceCost.toLocaleString() }} SCI</b></span><span>НАГРАДА <b>+{{ mission.rewardScience.toLocaleString() }} SCI</b></span><span>ДАННЫЕ <b>+{{ mission.rewardData }} ед.</b></span></div>
        <button class="action-button" :disabled="!mission.unlocked || mission.completed || !!game.activeExpedition || game.science < mission.scienceCost" @click="game.startExpedition(mission.id)">
          {{ mission.completed ? 'ОПЕРАЦИЯ В АРХИВЕ' : mission.active ? 'ВЫПОЛНЯЕТСЯ' : mission.unlocked ? 'ЗАПУСТИТЬ ОПЕРАЦИЮ' : 'ТРЕБУЕТСЯ РУБЕЖ' }}
        </button>
      </article>
    </div>
  </section>
</template>
