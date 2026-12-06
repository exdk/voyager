import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

let audioCtx: AudioContext | null = null

function playTone(freq: number, durationSec: number, type: OscillatorType = 'sine', volume = 0.08): void {
    try {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
            audioCtx = new AudioContextClass()
        }
        if (audioCtx.state === 'suspended') audioCtx.resume()

        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.type = type
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime)

        gain.gain.setValueAtTime(volume, audioCtx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationSec)

        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start()
        osc.stop(audioCtx.currentTime + durationSec)
    } catch {
        // Игнорируем блокировку автоплея до первого клика
    }
}

export const feedback = {
    // Короткий щелчок тумблера или кнопки
    tap(hapticsOn: boolean, soundOn: boolean): void {
        if (hapticsOn) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {})
        if (soundOn) playTone(680, 0.05, 'square', 0.04)
    },

    // Отправка радиосигнала на зонд (восходящий тон)
    pingSent(hapticsOn: boolean, soundOn: boolean): void {
        if (hapticsOn) Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {})
        if (soundOn) {
            playTone(520, 0.08, 'sine', 0.07)
            setTimeout(() => playTone(780, 0.12, 'sine', 0.07), 70)
        }
    },

    // Пакет данных вернулся на Землю (мягкий подтверждающий сигнал)
    dataReceived(hapticsOn: boolean, soundOn: boolean): void {
        if (hapticsOn) Haptics.notification({ type: NotificationType.Success }).catch(() => {})
        if (soundOn) {
            playTone(880, 0.09, 'triangle', 0.08)
            setTimeout(() => playTone(1174, 0.16, 'triangle', 0.08), 85)
        }
    },

    // Тревога: сбой связи или перегрузка РИТЭГ
    alert(hapticsOn: boolean, soundOn: boolean): void {
        if (hapticsOn) Haptics.notification({ type: NotificationType.Warning }).catch(() => {})
        if (soundOn) {
            playTone(220, 0.18, 'sawtooth', 0.07)
            setTimeout(() => playTone(190, 0.22, 'sawtooth', 0.07), 190)
        }
    },
}
