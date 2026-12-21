import { useEffect, useState } from 'react'
import type { PlaybackAction } from './body/BodyPlayback'
import type { Field } from './quick/items'

export type SelectorField = 'scn' | 'filter' | 'movieFilter'
export type CameraScreen =
  | { type: 'dialGuide' | 'assist' }
  | { type: 'wbSource' }
  | { type: 'balance' | 'wbShift'; from?: 'wb' | 'wbAB' | 'direct' }
  | { type: 'selector'; field: SelectorField; step?: number }
  | { type: 'quick'; field: Field | null }
  | { type: 'play'; action: PlaybackAction }
  | { type: 'direct'; field: Field }
  | { type: 'menu' | 'grid' | 'customQ' | 'buttons' }
  | null
export interface Profile {
  enabled: boolean
  basic: boolean
  detailed: boolean
  touch: boolean
  histogram: boolean
  level: boolean
}

export const distanceTiming = ['mf', 'focusing', 'always', 'off'] as const
export interface ViewOptions {
  distance: (typeof distanceTiming)[number]
  feet: boolean
  focal: boolean
  modeGuide: boolean
  info: number
  grid: number
  touchShutter: boolean
  expanded: boolean
  rgb: boolean
  largeHistogram: boolean
  profiles: Profile[]
}

const blank: Profile = {
  enabled: true,
  basic: false,
  detailed: false,
  touch: false,
  histogram: false,
  level: false,
}
export const initialView: ViewOptions = {
  distance: 'mf',
  feet: false,
  focal: true,
  modeGuide: true,
  info: 1,
  grid: 0,
  expanded: false,
  touchShutter: false,
  rgb: false,
  largeHistogram: true,
  profiles: [
    { ...blank, basic: true, touch: true },
    { ...blank, basic: true, touch: true, detailed: true },
    { ...blank, basic: true, touch: true, histogram: true, level: true },
    { ...blank },
    { ...blank },
  ],
}

type Media = 'photos' | 'movies'
const displayKey = (media: Media) => 'r8.display.' + media

export function savedDisplay(raw: string | null, movie: boolean): ViewOptions {
  if (!raw) return initialView
  try {
    const item = JSON.parse(raw)
    if (
      !distanceTiming.includes(item.distance) ||
      typeof item.feet !== 'boolean' ||
      typeof item.focal !== 'boolean' ||
      ![0, 1, 2, 3].includes(item.grid) ||
      !Array.isArray(item.profiles) ||
      item.profiles.length !== 5 ||
      !item.profiles.every((p: Profile) =>
        Object.keys(blank).every((k) => typeof p[k as keyof Profile] === 'boolean'),
      ) ||
      !item.profiles.slice(0, movie ? 4 : 5).some((p: Profile) => p.enabled)
    )
      return initialView
    const profile = item.profiles.findIndex((p: Profile) => p.enabled)
    return {
      modeGuide: item.modeGuide !== false,
      profiles: item.profiles,
      distance: item.distance,
      feet: item.feet,
      focal: item.focal,
      grid: item.grid,
      info: profile + 1,
      rgb: !!item.rgb,
      largeHistogram: !!item.largeHistogram,
      touchShutter: !movie && !!item.touchShutter,
      expanded: false,
    }
  } catch {
    return initialView
  }
}

export function useDisplay(movie: boolean, lesson: boolean) {
  const [values, update] = useState(() => ({
    photos: savedDisplay(localStorage.getItem(displayKey('photos')), false),
    movies: savedDisplay(localStorage.getItem(displayKey('movies')), true),
    practice: initialView,
  }))
  const media = movie ? 'movies' : 'photos'
  const key = lesson ? 'practice' : media
  const current = values[key]
  useEffect(() => {
    if (!lesson) {
      const {
        grid,
        profiles,
        modeGuide,
        rgb,
        largeHistogram,
        touchShutter,
        distance,
        feet,
        focal,
      } = current
      localStorage.setItem(
        displayKey(media),
        JSON.stringify({
          grid,
          profiles,
          modeGuide,
          rgb,
          largeHistogram,
          touchShutter,
          distance,
          feet,
          focal,
        }),
      )
    }
  }, [current, media, lesson])
  const setView = (patch: Partial<ViewOptions>) =>
    update((old) => ({ ...old, [key]: { ...old[key], ...patch } }))
  const resetPractice = () => update((old) => ({ ...old, practice: initialView }))
  return { view: current, setView, resetPractice }
}

export function nextInfo(view: ViewOptions, movie: boolean) {
  const allowed = view.profiles
    .map((p, i) => (p.enabled && (!movie || i < 4) ? i + 1 : 0))
    .filter(Boolean)
  return allowed[(allowed.indexOf(view.info) + 1) % allowed.length]!
}

export function patchProfile(view: ViewOptions, patch: Partial<Profile>) {
  return { profiles: view.profiles.map((p, i) => (i + 1 === view.info ? { ...p, ...patch } : p)) }
}
