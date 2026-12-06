export type UpgradeType =
    | 'sensors'
    | 'tape'
    | 'dsn'
    | 'decoder'
    | 'compression'
    | 'rtg_opt'
    | 'cryo'
    | 'laser'
    | 'auto_engineer'

export type InstrumentId = 'camera' | 'spectrometer' | 'magnetometer' | 'particles' | 'transmitter'

export type EarthUpgradeType = 'auto_rig' | 'supercomputer' | 'rtg_fuel' | 'deep_archive'

export interface MissionHistoryEntry {
    cycle: number
    qualityPercent: number
    scienceEarned: number
    pointsGained: number
}

export interface InstrumentConfig {
    id: InstrumentId
    name: string
    shortName: string
    watts: number
    scienceRate: number
    desc: string
}

export interface Milestone {
    id: string
    name: string
    distanceKm: number
    rewardScience: number
    logText: string
    requiredInstruments?: InstrumentId[]
}

export interface LogEntry {
    time: string
    text: string
}

export interface OfflineReport {
    awaySeconds: number
    distanceGained: number
    scienceGained: number
}

export interface GameSettings {
    haptics: boolean
    sound: boolean
}

export type ResearchId = 'spectral_analysis' | 'adaptive_power' | 'quantum_compression' | 'autonomous_navigation' | 'deep_space_network'

export interface GameState {
    distanceKm: number
    baseSpeedKmPerSec: number
    science: number
    dataBuffer: number
    inFlightScience: number
    isPinging: boolean
    pingProgressSec: number
    currentPingTotalSec: number
    autoPingEnabled: boolean
    autoUpgradeEnabled: boolean
    activeInstruments: Record<InstrumentId, boolean>
    upgrades: Record<UpgradeType, number>
    reachedMilestones: string[]
    milestoneResults: Record<string, 'success' | 'partial'>
    lastInterferenceMilestone: string
    lastAnomalyMilestone: string
    interferenceSec: number
    anomalySec: number
    eventCheckAccSec: number
    logs: LogEntry[]
    unreadLogs: number
    settings: GameSettings
    offlineReport: OfflineReport | null
    lastTick: number
    cycleCount: number
    earthPoints: number
    earthUpgrades: Record<EarthUpgradeType, number>
    missionHistory: MissionHistoryEntry[]
    research: Record<ResearchId, number>
    activeExpedition: string
    expeditionProgress: number
    completedExpeditions: string[]
}
