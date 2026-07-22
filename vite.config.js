import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dynamic base path: use '/fitai/' for GitHub Actions Pages, otherwise '/' for Vercel/local
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? "/fitai/" : "/",
})
