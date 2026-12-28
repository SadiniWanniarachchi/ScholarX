import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Phones a few years old still get the page (without 3D if their browser is too old for it)
    target: ['es2021', 'safari15.4', 'ios15.4', 'chrome97', 'firefox104'],
    rolldownOptions: {
      output: {
        // Libraries change rarely, so returning visitors keep them cached between deploys
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils|lenis)[\\/]/ },
          ],
        },
      },
    },
  },
})
