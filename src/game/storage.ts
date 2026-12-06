import { SAVE_KEY } from './constants'
import type { GameState } from './types'

let isResetting = false

export function saveGameState(state: GameState): void {
    if (isResetting) return

    const payload = {
        distanceKm: state.distanceKm,
        science: state.science,
        dataBuffer: state.dataBuffer,
        inFlightScience: state.inFlightScience,
        isPinging: state.isPinging,
        pingProgressSec: state.pingProgressSec,
        currentPingTotalSec: state.currentPingTotalSec,
        autoPingEnabled: state.autoPingEnabled,
        autoUpgradeEnabled: state.autoUpgradeEnabled,
        activeInstruments: state.activeInstruments,
        upgrades: state.upgrades,
        reachedMilestones: state.reachedMilestones,
        milestoneResults: state.milestoneResults,
        lastInterferenceMilestone: state.lastInterferenceMilestone,
        lastAnomalyMilestone: state.lastAnomalyMilestone,
        interferenceSec: state.interferenceSec,
        anomalySec: state.anomalySec,
        eventCheckAccSec: state.eventCheckAccSec,
        logs: state.logs,
        settings: state.settings,
        // Слой «Земля» (Престиж и Архив миссий)
        cycleCount: state.cycleCount,
        earthPoints: state.earthPoints,
        earthUpgrades: state.earthUpgrades,
        missionHistory: state.missionHistory,
        research: state.research,
        activeExpedition: state.activeExpedition,
        expeditionProgress: state.expeditionProgress,
        completedExpeditions: state.completedExpeditions,
        lastTick: Date.now(),
    }

    localStorage.setItem(SAVE_KEY, JSON.stringify(payload))
}

export function loadGameState(): Partial<GameState> | null {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null

    try {
        return JSON.parse(raw) as Partial<GameState>
    } catch (e) {
        console.error('Ошибка чтения сохранения из localStorage', e)
        return null
    }
}

export function clearGameStateAndReload(): void {
    isResetting = true
    localStorage.removeItem(SAVE_KEY)
    location.reload()
}
