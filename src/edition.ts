// Vite can bundle the version alone with a named JSON import.
import { version } from '../package.json'
import { publications } from './publications'

export const { edition, guides } = publications(version)
