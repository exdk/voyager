export interface Expedition {
  id: string
  name: string
  region: string
  unlockMilestone: string
  scienceCost: number
  durationSec: number
  rewardScience: number
  rewardData: number
  briefing: string
}

export const EXPEDITIONS: Expedition[] = [
  { id: 'lunar_survey', name: 'Лунный радиометрический обзор', region: 'Земля — Луна', unlockMilestone: 'moon', scienceCost: 35, durationSec: 45, rewardScience: 95, rewardData: 35, briefing: 'Сверить радиационный фон и откалибровать оптический канал.' },
  { id: 'mars_atmosphere', name: 'Профилирование атмосферы Марса', region: 'Марсианский коридор', unlockMilestone: 'mars', scienceCost: 260, durationSec: 100, rewardScience: 720, rewardData: 110, briefing: 'Собрать спектральные данные и оценить состав верхней атмосферы.' },
  { id: 'asteroid_composition', name: 'Анализ вещества астероида', region: 'Главный пояс', unlockMilestone: 'asteroids', scienceCost: 850, durationSec: 180, rewardScience: 2600, rewardData: 220, briefing: 'Сопоставить минеральный состав и распределение заряженных частиц.' },
  { id: 'jupiter_magnetosphere', name: 'Картирование магнитосферы', region: 'Система Юпитера', unlockMilestone: 'jupiter', scienceCost: 2400, durationSec: 300, rewardScience: 9200, rewardData: 420, briefing: 'Провести серию измерений магнитного поля и радиационных поясов.' },
  { id: 'saturn_rings', name: 'Томография колец Сатурна', region: 'Система Сатурна', unlockMilestone: 'saturn', scienceCost: 6500, durationSec: 480, rewardScience: 28000, rewardData: 700, briefing: 'Получить многодиапазонный профиль ледяных колец.' },
  { id: 'heliopause_plasma', name: 'Исследование плазмы гелиопаузы', region: 'Межзвёздная граница', unlockMilestone: 'heliopause', scienceCost: 42000, durationSec: 900, rewardScience: 180000, rewardData: 1400, briefing: 'Зафиксировать переход от солнечного ветра к межзвёздной плазме.' },
]
