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
  randomName = randomString(12),
  // Identifies this build. The page compares it with version.json on the server to spot a newer deploy.
  buildId = Date.now().toString(36) + randomString(4)

const versionFile = () => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: buildId }) })
  },
})
  
export default defineConfig({
  base: './',
  define: { __BUILD_ID__: JSON.stringify(buildId) },
  plugins: [react(), tailwindcss(), versionFile()],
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
