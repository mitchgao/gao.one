import { readFileSync } from 'node:fs'
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
import { defineConfig } from 'vite'
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __BUILD_SHA__: JSON.stringify(process.env.GITHUB_SHA?.slice(0, 7) || 'dev'),
  },
  plugins: [
    {
      name: 'offline-shell',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        const keep = new Set()
        function include(chunk) {
          if (!chunk || keep.has(chunk.fileName)) return
          keep.add(chunk.fileName)
          if (chunk.type === 'chunk')
            for (const name of chunk.imports) include(bundle[name])
        }
        for (const file of Object.values(bundle)) {
          if (
            file.type === 'chunk'
              ? file.isEntry || ['river', 'hudson'].includes(file.name)
              : /\.(css|woff2)$/.test(file.fileName)
          )
            include(file)
        }
        const assets = [...keep].map((n) => '/' + n)
        const shell = [
          '/',
          '/manifest.webmanifest',
          '/seal.svg',
          '/fonts/lx.woff2',
          '/fonts/ms.woff2',
          '/audio/hudson-pinwheel.mp3?v=2',
          ...assets,
        ]
        const source =
          'const BUILD=' +
          JSON.stringify(version + '-' + assets.join('-')) +
          ',SHELL=' +
          JSON.stringify(shell) +
          ';\n' +
          readFileSync('src/offline.js', 'utf8')
        this.emitFile({ type: 'asset', fileName: 'sw.js', source })
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three'
        },
      },
    },
  },
})
