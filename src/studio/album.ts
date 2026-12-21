import { openDB, type DBSchema } from 'idb'
import type { Grade, LessonResult } from '../courses'
import type { PracticeMode } from '../courses/progress'
import type { Picture } from './sensor'

export interface RecordInfo extends Omit<Picture, 'image'> {
  id: number
  takenAt: number
  lessonId: number | null
  result: LessonResult | null
  favorite: boolean
  protected: boolean
  rating: number
  video: boolean
  hasDigest: boolean
  practice?: PracticeMode
  reference?: { accepted: boolean; grades: Grade[] }
  baselineId?: number
  duration: number
  recordedSeconds?: number
}
export type NewRecord = Omit<RecordInfo, 'id'>
interface AlbumDB extends DBSchema {
  records: { key: number; value: NewRecord }
  originals: { key: number | string; value: Blob }
}

const storage = openDB<AlbumDB>('R8 Photo Lab', 1, {
  upgrade(db) {
    db.createObjectStore('records', { autoIncrement: true })
    db.createObjectStore('originals')
  },
})

export async function listAlbum(): Promise<RecordInfo[]> {
  const db = await storage
  const area = db.transaction('records').store
  const [ids, meta] = await Promise.all([area.getAllKeys(), area.getAll()])
  return meta.map((item, i) => ({ ...item, id: ids[i]! })).reverse()
}
export const digestKey = (id: number) => 'digest-' + id
export async function saveShot(
  data: NewRecord,
  original: Blob,
  digest?: Blob,
): Promise<RecordInfo> {
  const db = await storage
  const tx = db.transaction(['records', 'originals'], 'readwrite')
  const id = await tx.objectStore('records').add(data)
  const images = tx.objectStore('originals')
  await Promise.all([images.put(original, id), digest && images.put(digest, digestKey(id))])
  await tx.done
  return { ...data, id }
}
export async function readMedia(id: number | string) {
  return (await (await storage).get('originals', id))!
}
export async function eraseShot(id: number) {
  const tx = (await storage).transaction(['records', 'originals'], 'readwrite')
  await Promise.all([
    tx.objectStore('records').delete(id),
    tx.objectStore('originals').delete(id),
    tx.objectStore('originals').delete(digestKey(id)),
    tx.done,
  ])
}
export type Tags = Partial<Pick<RecordInfo, 'protected' | 'rating' | 'favorite'>>
export async function tagShot(id: number, patch: Tags) {
  const tx = (await storage).transaction('records', 'readwrite')
  const record = await tx.store.get(id)
  if (record) await tx.store.put({ ...record, ...patch }, id)
  await tx.done
}

export function labelId(item: RecordInfo) {
  return (item.video ? 'MOV_' : 'IMG_') + String(item.id).padStart(4, '0')
}

export function download(blob: Blob, filename: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export async function exportImage(item: RecordInfo, digest = false) {
  const original = await readMedia(digest ? digestKey(item.id) : item.id)
  if (item.video || digest) {
    download(original, labelId(item) + (digest ? '-digest' : '') + '.webm')
    return
  }
  const { tagJpeg } = await import('./exif')
  download(
    await tagJpeg(
      original,
      item.frame.settings,
      item.takenAt,
      item.width,
      item.height,
      item.frame.bracketEV,
    ),
    labelId(item) + '.jpg',
  )
}
