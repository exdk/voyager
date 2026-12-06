<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { researchCost } from '../game/research'

const game = useGameStore()
const nodes = computed(() => game.researchNodes.map((node) => {
  const level = game.research[node.id]
  const unlocked = (!node.unlockMilestone || game.reachedMilestones.includes(node.unlockMilestone)) && (!node.prerequisite || game.research[node.prerequisite] > 0)
  return { ...node, level, cost: researchCost(node, level), unlocked }
}))
</script>

<template>
  <section class="mission-panel">
    <div class="section-heading"><span>ЛАБОРАТОРИЯ / НИОКР</span><small>RESEARCH & DEVELOPMENT</small></div>
    <div class="research-summary">
      <div><small>НАУЧНЫЙ БЮДЖЕТ</small><strong>{{ Math.floor(game.science).toLocaleString() }} <i>SCI</i></strong></div>
      <div><small>ОТКРЫТО ТЕХНОЛОГИЙ</small><strong>{{ nodes.filter(n => n.level > 0).length }} / {{ nodes.length }}</strong></div>
    </div>
    <div class="research-list">
      <article v-for="node in nodes" :key="node.id" class="research-card" :class="{ locked: !node.unlocked, complete: node.level >= node.maxLevel }">
        <div class="research-card-head">
          <div><small class="eyebrow">TECH PROGRAM // {{ node.id.toUpperCase() }}</small><strong>{{ node.name }}</strong></div>
          <span class="level-chip">{{ node.level }} / {{ node.maxLevel }}</span>
        </div>
        <p>{{ node.description }}</p>
        <div class="research-footer">
          <span v-if="!node.unlocked">ТРЕБУЕТСЯ ПРЕДЫДУЩЕЕ ИССЛЕДОВАНИЕ / РУБЕЖ</span>
          <span v-else-if="node.level >= node.maxLevel">ПРОГРАММА ЗАВЕРШЕНА</span>
          <span v-else>{{ node.cost.toLocaleString() }} SCI</span>
          <button class="action-button" :disabled="!node.unlocked || node.level >= node.maxLevel || game.science < node.cost" @click="game.buyResearch(node.id)">
            {{ node.level >= node.maxLevel ? 'ГОТОВО' : 'ИССЛЕДОВАТЬ' }}
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
