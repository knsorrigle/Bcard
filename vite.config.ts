import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Bundle everything into the prerender build, so Node never has to resolve gsap's files itself.
  ssr: { noExternal: true },
})
