import { chromium } from 'playwright'
import { preview, createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, readFile, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

await mkdir('.preview', { recursive: true })
const { version } = JSON.parse(await readFile('package.json'))
let bytes = 0
for (const f of await readdir('dist/assets')) {
  if (!f.endsWith('.js')) continue
  const code = await readFile('dist/assets/' + f)
  assert.doesNotMatch(code.toString(), /Indoor test|tests\/fixtures/)
  bytes += gzipSync(code).length
}
assert.ok(bytes <= 350000)
console.log(bytes, 'gzip JS bytes')
const server = await preview({ preview: { port: 4196, host: '127.0.0.1' } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function open(url, width, height, touch = true) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
  })
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text())
      console.error(msg.text())
    }
  })
  await page.route('https://www.googletagmanager.com/**', (r) =>
    r.fulfill({ body: '', contentType: 'application/javascript' }),
  )
  await page.route('https://api.open-meteo.com/**', (r) =>
    r.fulfill({ json: {} }),
  )
  await page.goto(url + '?debug=1')
  await page.waitForSelector('#debug[data-x]')
  assert.equal(await page.locator('#pad').isVisible(), touch)
  assert.equal(await page.getAttribute('#stage', 'data-map'), 'hudson')
  return page
}
async function touchTest(page, width) {
  const button = (a) => page.locator('[data-action="' + a + '"]')
  const state = () =>
    page.locator('#debug').evaluate((el) => ({ ...el.dataset }))
  const cdp = await page.context().newCDPSession(page)
  async function point(name, id) {
    const { x, y, width, height } = await button(name).boundingBox()
    assert.ok(width >= 48 && height >= 48)
    return { x: x + width / 2, y: y + height / 2, id }
  }
  const send = (type, ...touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const [move, jump, skill] = await Promise.all([
    point('right', 1),
    point('jump', 2),
    point('skill0', 3),
  ])
  await page.waitForSelector('#debug[data-fps]')
  const before = await state()
  const frames = await page.evaluate(async () => {
    const d = document.querySelector('#debug')
    const samples = []
    for (let i = 0; i < 4; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1050))
      samples.push(Number(d.dataset.fps))
    }
    return samples
  })
  console.log('steady FPS', width, frames)
  await page.screenshot({ path: '.preview/pad-' + width + '.png' })
  await send('touchStart', move)
  await send('touchStart', move, jump)
  await send('touchStart', move, jump, skill)
  await page.waitForFunction((x) => {
    const d = document.querySelector('#debug').dataset
    return Number(d.x) > x && Number(d.y) > 0
  }, Number(before.x))
  await send('touchCancel')
  await page.waitForFunction(() => !document.querySelector('.held'))
  assert.equal(await page.evaluate(() => scrollY), 0)
  assert.equal(
    await page.evaluate(() =>
      JSON.parse(localStorage['gao.save']).quests.lights.includes('plane'),
    ),
    true,
  )
  await button('switch').tap()
  await page.waitForSelector('#debug[data-selected=runner]')
  await button('skill0').tap()
  assert.ok(
    await page.evaluate(() =>
      JSON.parse(localStorage['gao.save']).quests.lights.includes('kite'),
    ),
  )
  await button('map').tap()
  await page.waitForSelector('#atlas[open]')
  assert.equal(await page.locator('#chart button').count(), 1)
  await page.tap('#atlasClose')
  if (width === 390) {
    await page.evaluate(() => {
      document.documentElement.requestFullscreen = undefined
    })
    await button('fullscreen').tap()
    await page.waitForFunction(() =>
      document.querySelector('#hint').textContent.includes('Home Screen'),
    )
    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForTimeout(450)
    await page.screenshot({ path: '.preview/pad-landscape.png' })
    assert.equal((await state()).selected, 'runner')
  } else {
    await button('fullscreen').tap()
    await page.waitForFunction(() => !!document.fullscreenElement)
    await button('fullscreen').tap()
    await page.waitForFunction(() => !document.fullscreenElement)
  }
  console.log(
    'touch, cancel and fullscreen',
    width,
    'FPS sample',
    (await state()).fps,
  )
  await page.tap('#menu')
  assert.ok((await page.textContent('#build')).includes('v' + version))
  await page.tap('#touch [value=off]')
  await page.tap('#close')
  assert.equal(await page.locator('#pad').isVisible(), false)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForSelector('#debug[data-selected=runner]')
  assert.equal(await page.locator('#pad').isVisible(), false)
}
let dev
try {
  for (const w of [390, 1024]) {
    const p = await open(server.resolvedUrls.local[0], w, w === 390 ? 844 : 768)
    await touchTest(p, w)
    await p.close()
  }
  const p = await open(server.resolvedUrls.local[0], 1280, 800, false)
  await p.keyboard.press('Tab')
  await p.waitForSelector('#debug[data-selected=runner]')
  await p.keyboard.press('3')
  await p.keyboard.press('z')
  assert.ok(
    await p.evaluate(() =>
      JSON.parse(localStorage['gao.save']).quests.lights.includes('bloom'),
    ),
  )
  await p.keyboard.press('m')
  await p.waitForSelector('#atlas[open]')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#atlas', { state: 'hidden' })
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.context().setOffline(true)
  await p.reload()
  await p.waitForSelector('#debug[data-selected=dreamer]')
  await p.evaluate(() => {
    for (const selector of [
      '.walker[data-style=satchel]',
      '.walker[data-style=bag]',
      '.baby',
      '.walker[data-style=ribbon]',
      '#mill',
      '#lamp',
      '.car.x',
      '.car.y',
      '#bell',
      '#balloon',
      '#treehouse',
    ]) {
      document.querySelector(selector).click()
    }
  })
  assert.equal(
    await p.evaluate(
      () => JSON.parse(localStorage['gao.save']).quests.lights.length,
    ),
    11,
  )
  assert.equal(await p.getAttribute('#release', 'hidden'), null)
  await p.click('#menu')
  p.once('dialog', (dialog) => dialog.accept())
  await Promise.all([p.waitForEvent('load'), p.click('#reset')])
  await p.waitForSelector('#debug[data-selected=pilot]')
  assert.match(await p.textContent('#journal summary'), /0 \/ 11/)
  console.log('offline reload, 11 discoveries and reset passed')
  await p.close()
  // Inject a test-only registry before Vite resolves imports. Production has no test URL switch.
  dev = await createServer({
    mode: 'development',
    server: { host: '127.0.0.1', port: 4197 },
    plugins: [
      {
        name: 'fixture',
        enforce: 'pre',
        transform(code, id) {
          if (id.endsWith('/src/main.js'))
            return code.replace(
              './maps/index.ts',
              '../tests/fixtures/network.ts',
            )
        },
      },
    ],
  })
  await dev.listen()
  const test = await open(dev.resolvedUrls.local[0], 1200, 800, false)
  for (const [map, x] of [
    ['fixture', 420],
    ['hudson', -346],
  ]) {
    await test.keyboard.press('f')
    await test.waitForSelector('#passage:not([hidden])')
    await test.waitForSelector('[data-map="' + map + '"]')
    await test.waitForSelector('#debug[data-x="' + x + '"]')
    assert.equal(await test.locator('#passage').isVisible(), false)
  }
  console.log('fixture round trip passed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await dev?.close()
  await server.close()
}
