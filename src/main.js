import './style.css'
import './people.css'
import './ui/play.css'
import { maps, landing } from './maps/index.ts'
import { storage } from './engine/save.ts'
import { roster } from './roster/index.ts'
const version = `v${__APP_VERSION__} (${__BUILD_SHA__})`
console.info('gao.one ' + version)
const save = storage([...roster.keys()], landing.id)
Promise.all([maps.load(landing.id), import('./maps/river.js')]).then(
  ([home, { start }]) => start(maps, home, save, version),
)
if (import.meta.env.MODE === 'production' && 'serviceWorker' in navigator)
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('/sw.js').catch(() => {}),
  )
