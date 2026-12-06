import { defineStore } from 'pinia'
import type { EarthUpgradeType, GameState, InstrumentId, Milestone, UpgradeType, ResearchId } from '../game/types'
import { MILESTONES } from '../game/milestones'
import {
  calcBufferRatePerSec,
  calcCurrentTimeScale,
  calcEarthUpgradeCost,
  calcMaxBufferCapacity,
  calcMissionQuality,
  calcPingDurationSec,
  calcPowerEfficiency,
  calcPrestigeReward,
  calcRawSignalPower,
  calcRtgWatts,
  calcUpgradeCost,
  calcUsedWatts,
} from '../game/formulas'
import { clearGameStateAndReload, loadGameState, saveGameState } from '../game/storage'
import { feedback } from '../game/feedback'
import { EXPEDITIONS } from '../game/expeditions'
import { RESEARCH, researchCost } from '../game/research'

export { MILESTONES } from '../game/milestones'
export { INSTRUMENTS } from '../game/constants'
export type { UpgradeType, InstrumentId, Milestone, EarthUpgradeType } from '../game/types'

export const useGameStore = defineStore('game', {
  state: (): GameState => ({
    distanceKm: 0,
    baseSpeedKmPerSec: 17.0,
    science: 0,
    dataBuffer: 0,
    inFlightScience: 0,
    isPinging: false,
    pingProgressSec: 0,
    currentPingTotalSec: 0,
    autoPingEnabled: true,
    autoUpgradeEnabled: true,
    activeInstruments: {
      camera: true,
      spectrometer: false,
      magnetometer: true,
      particles: false,
      transmitter: true,
    },
    upgrades: {
      sensors: 1,
      tape: 1,
      dsn: 1,
      decoder: 0,
      compression: 0,
      rtg_opt: 0,
      cryo: 0,
      laser: 0,
      auto_engineer: 0,
    },
    reachedMilestones: ['earth_orbit'],
    milestoneResults: {},
    lastInterferenceMilestone: '',
    lastAnomalyMilestone: '',
    interferenceSec: 0,
    anomalySec: 0,
    eventCheckAccSec: 0,
    logs: [{ time: new Date().toTimeString().slice(0, 8), text: MILESTONES[0]!.logText }],
    unreadLogs: 0,
    settings: { haptics: true, sound: true },
    offlineReport: null,
    cycleCount: 1,
    earthPoints: 0,
    earthUpgrades: { auto_rig: 0, supercomputer: 0, rtg_fuel: 0, deep_archive: 0 },
    missionHistory: [],
    research: { spectral_analysis: 0, adaptive_power: 0, quantum_compression: 0, autonomous_navigation: 0, deep_space_network: 0 },
    activeExpedition: '',
    expeditionProgress: 0,
    completedExpeditions: [],
    lastTick: Date.now(),
  }),

  getters: {
    currentTimeScale: (state): number => calcCurrentTimeScale(state.distanceKm),
    rtgWatts: (state): number =>
        calcRtgWatts(state.distanceKm, state.upgrades.rtg_opt) + state.earthUpgrades.rtg_fuel * 40,
    usedWatts: (state): number => calcUsedWatts(state),
    isOverloaded(): boolean {
      return this.usedWatts > this.rtgWatts
    },
    powerEfficiency(): number {
      return Math.min(1, calcPowerEfficiency(this.usedWatts, this.rtgWatts) * (1 + this.research.adaptive_power * 0.08))
    },
    maxBufferCapacity(): number { return Math.floor(calcMaxBufferCapacity(this.upgrades.tape) * Math.pow(1.2, this.research.quantum_compression)) },
    isBufferFull(): boolean {
      return this.dataBuffer >= this.maxBufferCapacity
    },
    bufferFillPercent(): number {
      return Math.min(100, (this.dataBuffer / this.maxBufferCapacity) * 100)
    },
    pingDurationSec: (state): number => calcPingDurationSec(state),
    bufferRatePerSec(state): number {
      return calcBufferRatePerSec(state, this.powerEfficiency)
    },
    rawSignalPower(state): number {
      return calcRawSignalPower(state, this.powerEfficiency)
    },
    signalQuality(state): number {
      if (state.interferenceSec > 0) return 0.05
      return Math.min(1, Math.max(0.1, this.rawSignalPower + this.research.deep_space_network * 0.06))
    },
    expectedScience(state): number {
      const compressionMult = Math.pow(1.35, state.upgrades.compression) * Math.pow(1.15, state.research.spectral_analysis)
      const supercompMult = 1 + state.earthUpgrades.supercomputer * 0.25
      const overcapBonus =
          this.rawSignalPower > 1 && state.interferenceSec <= 0 ? 1 + (this.rawSignalPower - 1) * 0.5 : 1
      return Math.floor(this.dataBuffer * this.signalQuality * compressionMult * supercompMult * overcapBonus)
    },
    nextMilestone: (state): Milestone | null =>
        MILESTONES.find((m) => !state.reachedMilestones.includes(m.id)) ?? null,

    milestoneProgressPercent(state): number {
      const next = this.nextMilestone
      if (!next) return 100
      const idx = MILESTONES.findIndex((m) => m.id === next.id)
      const prev = idx > 0 ? MILESTONES[idx - 1]!.distanceKm : 0
      const span = next.distanceKm - prev
      return span <= 0 ? 100 : Math.min(100, Math.max(0, ((state.distanceKm - prev) / span) * 100))
    },

    missionQuality: (state): number => calcMissionQuality(state),
    researchNodes: () => RESEARCH,
    expeditions: () => EXPEDITIONS,
    activeExpeditionData() { return EXPEDITIONS.find((item) => item.id === this.activeExpedition) ?? null },
    expeditionRate(): number { return 1 + this.research.autonomous_navigation * 0.18 },
    prestigeReward(state): number {
      return calcPrestigeReward(state, this.missionQuality)
    },

    sensorsCost: (state): number => calcUpgradeCost('sensors', state.upgrades.sensors),
    tapeCost: (state): number => calcUpgradeCost('tape', state.upgrades.tape),
    dsnCost: (state): number => calcUpgradeCost('dsn', state.upgrades.dsn),
    decoderCost: (state): number => calcUpgradeCost('decoder', state.upgrades.decoder),
    compressionCost: (state): number => calcUpgradeCost('compression', state.upgrades.compression),
    rtgOptCost: (state): number => calcUpgradeCost('rtg_opt', state.upgrades.rtg_opt),
    cryoCost: (state): number => calcUpgradeCost('cryo', state.upgrades.cryo),
    laserCost: (state): number => calcUpgradeCost('laser', state.upgrades.laser),
    autoEngineerCost: (state): number => calcUpgradeCost('auto_engineer', state.upgrades.auto_engineer),
  },

  actions: {
    tick(): void {
      const now = Date.now()
      const prevTick = this.lastTick
      const deltaRealSec = (now - prevTick) / 1000
      this.lastTick = now
      if (deltaRealSec <= 0) return

      this.distanceKm += this.baseSpeedKmPerSec * deltaRealSec * this.currentTimeScale

      if (this.dataBuffer < this.maxBufferCapacity && this.bufferRatePerSec > 0) {
        this.dataBuffer = Math.min(this.maxBufferCapacity, this.dataBuffer + this.bufferRatePerSec * deltaRealSec)
      }

      this.checkMilestones()
      this.runAutoUpgrades()
      this.processEvents(deltaRealSec)
      this.advanceExpedition(deltaRealSec)

      if (this.isPinging) {
        this.pingProgressSec += deltaRealSec
        if (this.pingProgressSec >= this.currentPingTotalSec) this.completePing()
      } else if (this.upgrades.decoder > 0 && this.autoPingEnabled) {
        this.sendPing()
      }

      if (Math.floor(now / 3000) !== Math.floor(prevTick / 3000)) {
        this.saveGame()
      }
    },

    processEvents(deltaRealSec: number): void {
      if (this.interferenceSec > 0) {
        this.interferenceSec = Math.max(0, this.interferenceSec - deltaRealSec)
        if (this.interferenceSec === 0) this.addLog('СВЯЗЬ ВОССТАНОВЛЕНА: Ориентация антенны стабилизирована.')
      }
      if (this.anomalySec > 0) {
        this.anomalySec = Math.max(0, this.anomalySec - deltaRealSec)
      }

      this.eventCheckAccSec += deltaRealSec
      if (this.eventCheckAccSec >= 1) {
        this.eventCheckAccSec = 0
        const currentId = this.nextMilestone?.id ?? 'endgame'
        if (this.distanceKm > 100000 && this.interferenceSec <= 0 && this.anomalySec <= 0) {
          const roll = Math.random()
          if (roll < 0.015 && this.lastInterferenceMilestone !== currentId) {
            this.lastInterferenceMilestone = currentId
            this.interferenceSec = Math.ceil(Math.max(4, this.pingDurationSec) * (1.2 + Math.random() * 0.3))
            this.addLog(`⚠ ПОТЕРЯ СИГНАЛА: Сбой ориентации антенны (${this.interferenceSec}с)!`)
            feedback.alert(this.settings.haptics, this.settings.sound)
          } else if (roll >= 0.015 && roll < 0.032 && this.lastAnomalyMilestone !== currentId) {
            this.lastAnomalyMilestone = currentId
            this.anomalySec = 15
            this.addLog('⚡ АНОМАЛИЯ: Зафиксирован редкий космический всплеск!')
          }
        }
      }
    },

    checkMilestones(): void {
      for (const m of MILESTONES) {
        if (!this.reachedMilestones.includes(m.id) && this.distanceKm >= m.distanceKm) {
          this.reachedMilestones.push(m.id)
          if (m.requiredInstruments && m.requiredInstruments.length > 0) {
            if (this.earthUpgrades.auto_rig > 0) {
              for (const reqId of m.requiredInstruments) {
                if (!this.activeInstruments[reqId]) this.activeInstruments[reqId] = true
              }
            }
            const ok = m.requiredInstruments.every((id) => this.activeInstruments[id]) && !this.isOverloaded
            const reward = ok ? m.rewardScience : Math.floor(m.rewardScience * 0.25)
            this.milestoneResults[m.id] = ok ? 'success' : 'partial'
            this.science += reward
            this.addLog(
                ok
                    ? `✓ ЗАДАЧА ВЫПОЛНЕНА (${m.name}): +${reward} науки! ${m.logText}`
                    : `⚠ ДАННЫЕ УТЕРЯНЫ (${m.name}): неверная конфигурация приборов! +${reward} науки.`
            )
          } else {
            this.science += m.rewardScience
            this.addLog(`РУБЕЖ: ${m.name}! +${m.rewardScience} науки. ${m.logText}`)
          }
        }
      }
    },

    runAutoUpgrades(): void {
      if (this.upgrades.auto_engineer <= 0 || !this.autoUpgradeEnabled) return
      if (this.signalQuality < 0.95 && this.science >= this.dsnCost) this.buyUpgrade('dsn')
      else if (this.science >= this.sensorsCost) this.buyUpgrade('sensors')
      else if (this.science >= this.tapeCost) this.buyUpgrade('tape')
    },

    buyResearch(id: ResearchId): void {
      const node = RESEARCH.find((item) => item.id === id)
      if (!node) return
      const level = this.research[id]
      if (level >= node.maxLevel) return
      if (node.unlockMilestone && !this.reachedMilestones.includes(node.unlockMilestone)) return
      if (node.prerequisite && this.research[node.prerequisite] <= 0) return
      const cost = researchCost(node, level)
      if (this.science < cost) return
      this.science -= cost
      this.research[id]++
      this.addLog(`НИОКР: завершено исследование «${node.name}», уровень ${this.research[id]}.`)
      this.saveGame()
      feedback.dataReceived(this.settings.haptics, this.settings.sound)
    },

    startExpedition(id: string): void {
      if (this.activeExpedition) return
      const mission = EXPEDITIONS.find((item) => item.id === id)
      if (!mission || !this.reachedMilestones.includes(mission.unlockMilestone) || this.completedExpeditions.includes(id)) return
      if (this.science < mission.scienceCost) return
      this.science -= mission.scienceCost
      this.activeExpedition = id
      this.expeditionProgress = 0
      this.addLog(`ЭКСПЕДИЦИЯ НАЧАТА: ${mission.name}. Автономный сбор данных запущен.`)
      this.saveGame()
    },

    advanceExpedition(deltaSec: number): void {
      const mission = EXPEDITIONS.find((item) => item.id === this.activeExpedition)
      if (!mission) return
      this.expeditionProgress = Math.min(1, this.expeditionProgress + (deltaSec * this.expeditionRate) / mission.durationSec)
      if (this.expeditionProgress >= 1) {
        const reward = Math.floor(mission.rewardScience * (1 + this.research.spectral_analysis * 0.08))
        this.science += reward
        this.dataBuffer = Math.min(this.maxBufferCapacity, this.dataBuffer + mission.rewardData)
        this.completedExpeditions.push(mission.id)
        this.activeExpedition = ''
        this.expeditionProgress = 0
        this.addLog(`ЭКСПЕДИЦИЯ ЗАВЕРШЕНА: ${mission.name}. Получено ${reward.toLocaleString()} науки.`)
        feedback.dataReceived(this.settings.haptics, this.settings.sound)
        this.saveGame()
      }
    },

    addLog(text: string): void {
      this.logs.unshift({ time: new Date().toTimeString().slice(0, 8), text })
      this.unreadLogs++
      if (this.logs.length > 25) this.logs.pop()
    },

    clearUnreadLogs(): void {
      this.unreadLogs = 0
    },

    toggleInstrument(id: InstrumentId): void {
      this.activeInstruments[id] = !this.activeInstruments[id]
      this.saveGame()
      feedback.pingSent(this.settings.haptics, this.settings.sound)
    },

    boostCalibration(): void {
      if (this.interferenceSec <= 0) return
      const step = Math.max(1.5, this.pingDurationSec * 0.2)
      this.interferenceSec = Math.max(0, this.interferenceSec - step)
      if (this.interferenceSec === 0) this.addLog('СВЯЗЬ ВОССТАНОВЛЕНА: Ручная калибровка завершена.')
    },

    claimAnomaly(): void {
      if (this.anomalySec <= 0) return
      this.anomalySec = 0
      const bonus = Math.max(35, Math.floor(this.maxBufferCapacity * this.signalQuality * 1.5))
      this.dataBuffer = Math.min(this.maxBufferCapacity, this.dataBuffer + this.maxBufferCapacity * 0.4)
      this.science += bonus
      this.addLog(`ОТКРЫТИЕ (+${bonus} науки): Редкий космический всплеск успешно расшифрован!`)
      this.saveGame()
      feedback.pingSent(this.settings.haptics, this.settings.sound)
    },
    sendPing(): void {
      if (this.isPinging) return
      this.isPinging = true
      this.pingProgressSec = 0
      this.currentPingTotalSec = this.pingDurationSec
      this.inFlightScience = this.expectedScience
      this.dataBuffer = 0
      feedback.pingSent(this.settings.haptics, this.settings.sound)
    },
    completePing(): void {
      this.isPinging = false
      this.pingProgressSec = 0
      this.science += this.inFlightScience
      this.inFlightScience = 0
      this.saveGame()
      feedback.pingSent(this.settings.haptics, this.settings.sound)
    },
    toggleAutoPing(): void {
      this.autoPingEnabled = !this.autoPingEnabled
      this.saveGame()
    },
    toggleAutoUpgrade(): void {
      this.autoUpgradeEnabled = !this.autoUpgradeEnabled
      this.saveGame()
    },
    buyUpgrade(type: UpgradeType): void {
      const cost = calcUpgradeCost(type, this.upgrades[type])
      if (this.science >= cost) {
        this.science -= cost
        this.upgrades[type]++
        this.saveGame()
        feedback.pingSent(this.settings.haptics, this.settings.sound)
      }
    },
    buyEarthUpgrade(type: EarthUpgradeType): void {
      const cost = calcEarthUpgradeCost(type, this.earthUpgrades[type])
      if (this.earthPoints >= cost) {
        this.earthPoints -= cost
        this.earthUpgrades[type]++
        this.saveGame()
      }
    },
    triggerPrestige(): void {
      const reward = this.prestigeReward
      if (reward <= 0) return
      this.missionHistory.unshift({
        cycle: this.cycleCount,
        qualityPercent: this.missionQuality,
        scienceEarned: Math.floor(this.science),
        pointsGained: reward,
      })
      this.earthPoints += reward
      this.cycleCount++
      this.distanceKm = 0
      this.science = this.earthUpgrades.deep_archive * 150
      this.dataBuffer = 0
      this.inFlightScience = 0
      this.isPinging = false
      this.pingProgressSec = 0
      this.upgrades = {
        sensors: 1,
        tape: 1,
        dsn: 1,
        decoder: 0,
        compression: 0,
        rtg_opt: 0,
        cryo: 0,
        laser: 0,
        auto_engineer: 0,
      }
      this.reachedMilestones = ['earth_orbit']
      this.milestoneResults = {}
      this.activeExpedition = ''
      this.expeditionProgress = 0
      this.completedExpeditions = []
      this.lastInterferenceMilestone = ''
      this.lastAnomalyMilestone = ''
      this.logs = [
        {
          time: new Date().toTimeString().slice(0, 8),
          text: `ЦИКЛ #${this.cycleCount}: Запуск нового зонда с учётом опыта предыдущих миссий!`,
    },
    ]
      this.saveGame()
    },
    processOfflineProgress(): void {
      const now = Date.now()
      const awaySec = (now - this.lastTick) / 1000
      if (awaySec < 60) {
        this.tick()
        return
      }
      const prevDist = this.distanceKm
      const prevSci = this.science
      this.lastTick = now - Math.min(awaySec, 43200) * 1000
      this.tick()
      const dGained = this.distanceKm - prevDist
      const sGained = this.science - prevSci
      if (dGained > 0 || sGained > 0) {
        this.offlineReport = { awaySeconds: Math.floor(awaySec), distanceGained: dGained, scienceGained: sGained }
      }
    },
    dismissOfflineReport(): void {
      this.offlineReport = null
    },
    saveGame(): void {
      saveGameState(this.$state)
    },
    loadGame(): void {
      const data = loadGameState()
      if (!data) return
      Object.assign(this, {
        ...data,
        activeInstruments: { ...this.activeInstruments, ...data.activeInstruments },
        upgrades: { ...this.upgrades, ...data.upgrades },
        earthUpgrades: { ...this.earthUpgrades, ...data.earthUpgrades },
        research: { ...this.research, ...data.research },
        completedExpeditions: data.completedExpeditions ?? [],
        activeExpedition: data.activeExpedition ?? '',
        expeditionProgress: data.expeditionProgress ?? 0,
        settings: { ...this.settings, ...data.settings },
      })
      this.checkMilestones()
      this.processOfflineProgress()
    },
    resetGame(): void {
      clearGameStateAndReload()
    },
  },
})