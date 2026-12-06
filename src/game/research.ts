import type { ResearchId } from './types'

export interface ResearchNode {
  id: ResearchId
  name: string
  description: string
  cost: number
  maxLevel: number
  prerequisite?: ResearchId
  unlockMilestone?: string
}

export const RESEARCH: ResearchNode[] = [
  { id: 'spectral_analysis', name: 'Спектральная деконволюция', description: '+15% к научной ценности каждого пакета за уровень', cost: 180, maxLevel: 5, unlockMilestone: 'mars' },
  { id: 'adaptive_power', name: 'Адаптивное энергопотребление', description: '+8% эффективности РИТЭГ за уровень', cost: 260, maxLevel: 5, prerequisite: 'spectral_analysis' },
  { id: 'quantum_compression', name: 'Квантовое сжатие', description: '+20% к ёмкости магнитофона за уровень', cost: 420, maxLevel: 4, prerequisite: 'spectral_analysis', unlockMilestone: 'asteroids' },
  { id: 'autonomous_navigation', name: 'Автономная навигация', description: 'Экспедиции проходят на 18% быстрее за уровень', cost: 700, maxLevel: 4, prerequisite: 'adaptive_power', unlockMilestone: 'jupiter' },
  { id: 'deep_space_network', name: 'Усиление сети DSN', description: '+6% к качеству сигнала за уровень', cost: 950, maxLevel: 5, prerequisite: 'quantum_compression', unlockMilestone: 'saturn' },
]

export function researchCost(node: ResearchNode, level: number): number {
  return Math.floor(node.cost * Math.pow(2.15, level))
}
