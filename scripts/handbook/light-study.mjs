import { readFile } from 'node:fs/promises'

// Both offline editions carry the exact same locked-exposure pair as step five.
export const studyStyle = readFile('scripts/handbook/light-study.css', 'utf8')
export async function lightPair(lesson) {
  return Promise.all(
    ['4a', '4b'].map(
      async (frame) =>
        'data:image/jpeg;base64,' +
        (await readFile('public/direction/' + lesson + '-' + frame + '.jpg', 'base64')),
    ),
  )
}
