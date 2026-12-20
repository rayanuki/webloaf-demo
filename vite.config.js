import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const randomString = (length = 12) => {
    // random string of alphanumeric characters making sure that the fist is alphabet
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = chars.charAt(Math.floor(Math.random() * 52))
    for (let i = 1; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  },
  randomName = randomString(12)
  
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        entryFileNames: `assets/${randomName}_[hash].js`,
        chunkFileNames: `assets/${randomName}_[hash].js`,
        assetFileNames: `assets/${randomName}_[hash].[ext]`,
      },
    },
  },
})
