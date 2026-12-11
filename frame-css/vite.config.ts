import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Lib mode inlines every url() asset as base64, which would put ~4 MB of fonts
// into the stylesheet. So fonts.css is kept out of the bundle: it and the font
// files are copied to dist/ as is, and the built stylesheet @imports it. The
// app's bundler then resolves the fonts and emits them as separate files.
const copyFonts = {
  name: 'frame-css-fonts',
  closeBundle() {
    cpSync('src/fonts', 'dist/fonts', { recursive: true })
    cpSync('src/fonts.css', 'dist/fonts.css')
    const css = 'dist/frame-css.css'
    writeFileSync(css, `@import './fonts.css';\n${readFileSync(css, 'utf8')}`)
  },
}

export default defineConfig({
  plugins: [copyFonts],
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
