// Test the composited pixels. SVG transforms alone cannot detect a stale tile.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 4213 } })
const engine = process.argv.includes('--webkit') ? webkit : chromium
let browser
try {
  browser = await engine.launch(
    engine === webkit
      ? {}
      : {
          channel: process.env.BROWSER_CHANNEL || 'chrome',
          args: ['--enable-unsafe-swiftshader'],
        },
  )
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })
  page.setDefaultTimeout(10000)
  await page.route('https://**/*', (route) => route.abort())
  await page.clock.install({ time: new Date('2026-12-01T17:00Z') })
  await page.addInitScript(() => {
    localStorage['gao.save'] = JSON.stringify({
      version: 1,
      selected: 'pilot',
      current: { map: 'hudson', camera: -820, x: -690, y: 0 },
      roster: { pilot: { hudsonX: -690 } },
    })
  })
  await page.goto(server.resolvedUrls.local[0] + '?debug=1')
  await page.waitForSelector('.leader')
  await page.clock.pauseAt(new Date('2026-12-01T17:01Z'))
  await page.clock.runFor(500)
  // Give the two existing blush strokes unique colors once, before motion.
  await page
    .locator('.leader .portrait [stroke="#fb907b"]')
    .evaluateAll((nodes) =>
      nodes.forEach((node, i) =>
        node.setAttribute('stroke', i ? '#00ffff' : '#ff00ff'),
      ),
    )
  const decoder = await browser.newPage()
  const positions = async (png) =>
    decoder.evaluate(async (data) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + data
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const pixels = ctx.getImageData(0, 0, img.width, img.height).data
      const marks = [[], []]
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 2] < 195) continue
        const r = pixels[i],
          g = pixels[i + 1]
        if (r > 195 && g < 10) marks[0].push(i / 4)
        if (g > 195 && r < 10) marks[1].push(i / 4)
      }
      return marks.map((points) => {
        if (!points.length) return null
        const row = (n) => Math.floor(n / img.width)
        return {
          x:
            points.reduce((sum, n) => sum + (n % img.width), 0) / points.length,
          y: points.reduce((sum, n) => sum + row(n), 0) / points.length,
          span: row(points.at(-1)) - row(points[0]),
        }
      })
    }, png.toString('base64'))
  // Cross the second spirit in both directions. Jump to clear its foreground sprite.
  for (const key of ['a', 'd']) {
    await page.keyboard.down(key)
    await page.keyboard.press('Alt')
    for (let i = 0; i < 6; i++) {
      await page.clock.runFor(112)
      const png = await page.screenshot({
        clip: { x: 390, y: 230, width: 660, height: 540 },
      })
      const [a, b] = await positions(png)
      const label = JSON.stringify({ key, i, a, b })
      assert.ok(a && b, label)
      // Dad's cheeks are 44 SVG units apart, about 61 device pixels here.
      assert.ok(
        Math.abs(a.y - b.y) < 32 && Math.max(a.span, b.span) < 26,
        label,
      )
      assert.ok(Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 61) < 10, label)
    }
    await page.keyboard.up(key)
    await page.clock.runFor(720)
  }
  console.log(engine.name(), 'rendered face alignment passed at 2x')
} finally {
  await browser?.close()
  await server.close()
}
