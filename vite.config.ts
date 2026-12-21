import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /node_modules[\\/]three[\\/]build[\\/]three\.core/ },
            { name: 'webgl', test: /node_modules[\\/]three[\\/]build[\\/]three\.module/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            {
              name: 'optics',
              test: /src[\\/](camera[\\/]|optics[\\/]|i18n\.ts)/,
            },
            {
              name: 'scene-catalog',
              test: /src[\\/](world[\\/]labs[\\/](pendulum|depthRow|dimInterior)\.ts|world[\\/](stills[\\/])?(catalog|lighting)\.ts)/,
            },
            {
              name: 'practice',
              test: /src[\\/]courses[\\/]chapters[\\/](body-practice|field-scenes|still-life|master-practice|custom-controls)\.ts/,
            },
            { name: 'portrait-scripts', test: /src[\\/]portrait[\\/]stories[\\/]/ },
            { name: 'lessons', test: /src[\\/]courses[\\/]/ },
          ],
        },
      },
    },
  },
  test: { include: ['tests/**/*.test.ts'] },
})
