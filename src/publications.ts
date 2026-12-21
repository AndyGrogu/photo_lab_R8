// The executable uses semver, while course material displays major.minor.
export function publications(version: string) {
  const edition = 'v' + version.split('.').slice(0, 2).join('.')
  const guides = {
    field: 'R8-Field-Guide-' + edition + '.html',
    pocket: 'R8-Pocket-Drills-' + edition + '.html',
    portraits: 'R8-Portrait-Cards-' + edition + '.html',
  }
  return { edition, guides }
}
