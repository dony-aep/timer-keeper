import { defineConfig, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'fs'
import { join, resolve } from 'path'
import { homedir } from 'os'

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'))

// CEP extension bundle id – used as the deploy target folder name
export const EXTENSION_ID = 'com.donyaep.TimerKeeper'

// Injects the package.json version into the built manifest.xml (replaces __APP_VERSION__)
function syncManifestVersion() {
  return {
    name: 'sync-manifest-version',
    closeBundle() {
      const manifestPath = resolve('dist/CSXS/manifest.xml')
      try {
        const xml = readFileSync(manifestPath, 'utf-8').replace(/__APP_VERSION__/g, pkg.version)
        writeFileSync(manifestPath, xml)
      } catch {
        /* dist/manifest not present (e.g. dev) */
      }
    },
  }
}

// CEP loads the panel from file://, where <script type="module"> never runs: the local
// file arrives with an empty MIME type and the engine drops the module, leaving a blank
// panel. Seen on CEP 11 / Chromium 88 (AE 2022). Ship a classic script instead.
// It becomes `defer` rather than a bare script because Vite injects the tag in <head>:
// deferring keeps the module ordering the panel relies on, running after the DOM is
// parsed and after the classic lib/CSInterface.js at the end of <body>.
function cepClassicScriptTags() {
  return {
    name: 'cep-classic-script-tags',
    // En `npm run dev` Vite sirve módulos sueltos que solo cargan como type="module".
    apply: 'build' as const,
    transformIndexHtml: {
      order: 'post' as const,
      handler(html: string) {
        return html.replace(/\s+type="module"/g, ' defer').replace(/\s+crossorigin/g, '')
      },
    },
  }
}

// Solo en `npm run dev`: sirve en lectura el timerData.json real para ver el panel con
// datos fuera de After Effects. Supone Documentos en %USERPROFILE%\Documents, como en
// Folder.myDocuments del host cuando la carpeta no está redirigida.
function devTimerData() {
  return {
    name: 'dev-timer-data',
    apply: 'serve' as const,
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/__dev/timerData.json', (_req, res) => {
        const file = join(homedir(), 'Documents', 'Adobe', 'TimerData', 'timerData.json')
        try {
          const text = readFileSync(file, 'utf-8')
          res.setHeader('Content-Type', 'application/json')
          res.end(text)
        } catch {
          res.statusCode = 404
          res.end()
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cepClassicScriptTags(), syncManifestVersion(), devTimerData()],
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    // CEP 11 ships Chromium 88 (After Effects 2021+)
    target: 'chrome88',
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    sourcemap: false,
    // Same reason as cepClassicScriptTags: no module graph in the browser, so no
    // modulepreload links and a single JS bundle.
    modulePreload: false,
    // With format iife, Vite inlines the CSS into the JS and rebuilds each font URL at
    // runtime inside an unquoted url(). An install path with parentheses, such as
    // C:\Program Files (x86)\Common Files\Adobe\CEP\extensions, makes that url() invalid
    // and no font loads. A separate style.css keeps the URLs relative.
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: {
    port: 5174,
  },
})
