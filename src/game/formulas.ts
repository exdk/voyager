import { SPEED_OF_LIGHT, BASE_TIME_SCALE, BASE_TAPE_CAPACITY, INSTRUMENTS } from './constants'
import type { GameState, UpgradeType } from './types'
import { MILESTONES } from './milestones'
import type { EarthUpgradeType } from './types'

// Качество текущей миссии в % (зависит от пройденной дистанции и чистого выполнения задач приборов)
export function calcMissionQuality(state: GameState): number {
    const taskMilestones = MILESTONES.filter((m) => m.requiredInstruments && m.requiredInstruments.length > 0)
    const totalTasks = taskMilestones.length
    const successTasks = taskMilestones.filter((m) => state.milestoneResults[m.id] === 'success').length
    const distRatio = Math.min(1, state.distanceKm / 25_902_068_371)

    const quality = (distRatio * 0.5 + (successTasks / Math.max(1, totalTasks)) * 0.5) * 100
    return Math.min(100, Math.round(quality))
}

// Сколько Очков Фундаментальных Открытий получит игрок при завершении цикла
export function calcPrestigeReward(state: GameState, qualityPercent: number): number {
    if (state.distanceKm < 55_000_000) return 0 // Доступно начиная с Орбиты Марса
    const baseFromScience = Math.floor(Math.log10(Math.max(10, state.science)) * 15)
    const qualityBonus = 1 + qualityPercent / 50
    return Math.max(5, Math.floor(baseFromScience * qualityBonus))
}

export function calcEarthUpgradeCost(type: EarthUpgradeType, level: number): number {
    switch (type) {
        case 'auto_rig': return 15 // Разовая покупка: авто-переключение тумблеров перед планетами!
        case 'supercomputer': return Math.floor(10 * Math.pow(1.8, level)) // +25% ко всей науке на Земле
        case 'rtg_fuel': return Math.floor(12 * Math.pow(1.9, level))      // +40 Вт стартовой мощности РИТЭГ
        case 'deep_archive': return Math.floor(20 * Math.pow(2.0, level))  // Старт новой миссии с запасом науки
    }
}

export function calcCurrentTimeScale(distanceKm: number): number {
    const factor = Math.max(0, Math.log10(Math.max(1, distanceKm)) - 5.58)
    return Math.round(BASE_TIME_SCALE * (1 + factor * 1.1))
}

export function calcRtgWatts(distanceKm: number, rtgOptLevel: number): number {
    const decay = Math.max(0, (Math.log10(Math.max(1, distanceKm)) - 5.58) * 32)
    const optBonus = rtgOptLevel * 25 // Оптимизация РИТЭГ добавляет +25 Вт запаса за уровень
    return Math.max(210, Math.round(470 - decay + optBonus))
}

export function calcUsedWatts(state: GameState): number {
    return INSTRUMENTS.reduce((sum, inst) => sum + (state.activeInstruments[inst.id] ? inst.watts : 0), 0)
}

export function calcPowerEfficiency(usedWatts: number, rtgWatts: number): number {
    if (usedWatts <= rtgWatts) return 1.0
    return Math.max(0.25, (rtgWatts / usedWatts) * 0.6)
}

export function calcMaxBufferCapacity(tapeLevel: number): number {
    return Math.floor(BASE_TAPE_CAPACITY * Math.pow(1.6, tapeLevel - 1))
}

export function calcPingDurationSec(state: GameState): number {
    const realLightTime = (state.distanceKm * 2) / SPEED_OF_LIGHT
    const basePing = Math.max(0.5, realLightTime / 10)
    const laserBonus = Math.pow(0.88, state.upgrades.laser)
    return basePing * laserBonus
}

export function calcBufferRatePerSec(state: GameState, efficiency: number): number {
    const baseSum = INSTRUMENTS.reduce(
        (sum, inst) => sum + (state.activeInstruments[inst.id] ? inst.scienceRate : 0),
        0
    )
    const sensorMult = Math.pow(1.35, state.upgrades.sensors - 1)
    return baseSum * sensorMult * efficiency
}

export function calcRawSignalPower(state: GameState, efficiency: number): number {
    const cryoFactor = Math.pow(0.85, state.upgrades.cryo)
    const distancePenalty = Math.max(0, (Math.log10(Math.max(1, state.distanceKm)) - 5.58) * 0.35 * cryoFactor)
    const antennaBonus = (state.upgrades.dsn - 1) * 0.08
    const txPenalty = state.activeInstruments.transmitter ? 0 : -0.55
    return (0.85 - distancePenalty + antennaBonus + txPenalty) * efficiency
}

export function calcUpgradeCost(type: UpgradeType, level: number): number {
    switch (type) {
        case 'sensors': return Math.floor(15 * Math.pow(1.75, level - 1))
        case 'tape': return Math.floor(25 * Math.pow(1.8, level - 1))
        case 'dsn': return Math.floor(20 * Math.pow(1.85, level - 1))
        case 'decoder': return level === 0 ? 60 : Math.floor(120 * Math.pow(2.5, level))
        case 'compression': return Math.floor(350 * Math.pow(2.1, level))
        case 'rtg_opt': return Math.floor(1200 * Math.pow(2.3, level))
        case 'cryo': return Math.floor(3500 * Math.pow(2.2, level))
        case 'laser': return Math.floor(9000 * Math.pow(2.5, level))
        case 'auto_engineer': return 2500
    }
}
