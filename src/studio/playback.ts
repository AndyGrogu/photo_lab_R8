import type { MovieSettings } from '../camera'

/** The movie file runs at playback cadence, including 4× or 6× slow motion. */
export function movieFrameRate({ fps, system }: MovieSettings) {
  if (fps >= 100) return system === 'PAL' ? 25 : 29.97
  return fps
}

/** The stored album is newest first. The camera counts from the oldest. */
export function indexTiles<T>(album: readonly T[], selected: number, columns: number) {
  const count = columns * columns
  const first = Math.floor(selected / count) * count
  return Array.from({ length: Math.min(count, album.length - first) }, (_, i) => {
    const position = first + i
    return { position, item: album[album.length - 1 - position]! }
  })
}
