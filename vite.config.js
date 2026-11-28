import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { razorpayApi } from './server/razorpayApi.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), razorpayApi(loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), ''))],
}))
