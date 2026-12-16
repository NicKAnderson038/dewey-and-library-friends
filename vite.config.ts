import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite+ (vp) is the main builder; plain `vite` scripts are the escape hatch.
// The pnpm overrides in package.json alias vite to the Vite+ core build.
export default defineConfig({
  plugins: [react()],
})
