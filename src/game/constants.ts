import type { InstrumentConfig } from './types'

export const SAVE_KEY = 'one_light_day_save_v1'
export const SPEED_OF_LIGHT = 299792 // км/с
export const BASE_TIME_SCALE = 350   // Базовое сжатие времени (около 2 часов до 1 св. дня)
export const BASE_TAPE_CAPACITY = 250

export const INSTRUMENTS: InstrumentConfig[] = [
    { id: 'camera', name: 'Камера (ISS)', shortName: 'КАМЕРА', watts: 120, scienceRate: 4.5, desc: 'Оптическая съёмка планет и спутников' },
    { id: 'spectrometer', name: 'Спектрометр (IRIS)', shortName: 'СПЕКТР.', watts: 140, scienceRate: 5.5, desc: 'Химический анализ атмосфер и колец' },
    { id: 'magnetometer', name: 'Магнитометр (MAG)', shortName: 'МАГНИТ.', watts: 70, scienceRate: 2.5, desc: 'Замер магнитных полей и солнечного ветра' },
    { id: 'particles', name: 'Детектор частиц (CRS)', shortName: 'ЧАСТИЦЫ', watts: 100, scienceRate: 3.5, desc: 'Регистрация радиации и космических лучей' },
    { id: 'transmitter', name: 'Передатчик (HGA)', shortName: 'ПЕРЕДАТЧ.', watts: 160, scienceRate: 0, desc: 'Необходим для связи без критических потерь' },
]
