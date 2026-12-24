import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Относительные пути: сборка работает и в корне домена, и в подпапке.
export default defineConfig({ base: './', plugins: [react()] })
