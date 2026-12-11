import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    cssMinify: true,
    lib: {
      entry: 'src/index.js',
      formats: ['es'],
      fileName: 'frame-css',
      cssFileName: 'frame-css',
    },
  },
})
