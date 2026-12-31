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
  const [move, jump] = await Promise.all([point('right', 1), point('jump', 2)])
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
  await page.waitForFunction((x) => {
    const d = document.querySelector('#debug').dataset
    return Number(d.x) > x && Number(d.y) > 0
  }, Number(before.x))
  await send('touchCancel')
  await page.waitForFunction(() => !document.querySelector('.held'))
  assert.equal(await page.evaluate(() => scrollY), 0)
  assert.deepEqual(
    await page
      .locator('#pad button')
      .evaluateAll((bs) => bs.map((b) => b.dataset.action)),
    ['left', 'right', 'up', 'down', 'jump'],
  )
  assert.equal(await button('jump').innerText(), 'Jump')
  async function doubleTap(x, y) {
    const initial = await page.evaluate(() => visualViewport.scale)
    await page.touchscreen.tap(x, y)
    await page.touchscreen.tap(x, y)
    await page.waitForTimeout(350)
    assert.equal(await page.evaluate(() => visualViewport.scale), initial)
  }
  await doubleTap(width / 2, 210)
  await doubleTap(jump.x, jump.y)
  await page.tap('#menu')
  const title = await page.locator('#panel-title').boundingBox()
  await doubleTap(title.x + 12, title.y + 12)
  await page.tap('#mapLabel')
  await page.waitForSelector('#atlas[open]')
  assert.equal(await page.locator('#chart button').count(), 1)
  await page.tap('#atlasClose')
  if (width === 390) {
    await page.setViewportSize({ width: 844, height: 390 })
    await page.waitForTimeout(450)
    await page.screenshot({ path: '.preview/pad-landscape.png' })
  }
  console.log(
    'touch, cancel and double-tap',
    width,
    'FPS sample',
    (await state()).fps,
  )
  await page.tap('#menu')
  assert.ok((await page.textContent('#build')).includes('v' + version))
  await page.tap('#touch [value=off]')
  await page.tap('#close')
  assert.equal(await page.locator('#pad').isVisible(), false)
  await doubleTap(width / 2, 210)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForSelector('#debug[data-x]')
  assert.equal(await page.locator('#pad').isVisible(), false)
}
async function checkWalkTarget(width, height, touch) {
  const p = await open(server.resolvedUrls.local[0], width, height, touch)
  const tap = (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
  const goal = p.locator('#walkGoal')
  await p.evaluate(() => {
    const debug = document.querySelector('#debug')
    debug.style.opacity = '0'
    const track = () => {
      if (Number(debug.dataset.y) > 0) debug.dataset.leftGround = 'yes'
    }
    new MutationObserver(track).observe(debug, {
      attributes: true,
      attributeFilter: ['data-y'],
    })
  })
  const world = p.locator('#world')
  const transform = () => world.evaluate((el) => getComputedStyle(el).transform)
  const beforeDrag = await transform()
  await p.mouse.move(width * 0.76, height * 0.26)
  await p.mouse.down()
  await p.mouse.move(width * 0.24, height * 0.26, { steps: 8 })
  await p.mouse.up()
  await p.waitForTimeout(100)
  assert.equal(await transform(), beforeDrag)
  assert.equal(await goal.count(), 0)
  const x = Math.round(width * 0.76)
  await tap(x, Math.round(height * 0.26))
  await goal.waitFor({ state: 'attached' })
  const target = await goal.evaluate((el) => parseFloat(el.style.left))
  await p.waitForTimeout(160)
  const bounds = await goal.boundingBox()
  assert.ok(Math.abs(bounds.x + bounds.width / 2 - x) < 2)
  await p.screenshot({ path: '.preview/walk-target-' + width + '.png' })
  assert.equal(
    await goal.evaluate((el) => getComputedStyle(el).pointerEvents),
    'none',
  )
  await goal.waitFor({ state: 'detached' })
  assert.ok(
    Math.abs(Number(await p.getAttribute('#debug', 'data-x')) - target) < 0.1,
  )
  assert.equal(await p.getAttribute('#debug', 'data-left-ground'), null)
  // Redirect before arrival, then take over with manual movement.
  await tap(Math.round(width * 0.25), Math.round(height * 0.24))
  await goal.waitFor({ state: 'attached' })
  const first = await goal.evaluate((el) => parseFloat(el.style.left))
  await tap(Math.round(width * 0.45), Math.round(height * 0.24))
  assert.equal(await goal.count(), 1)
  assert.ok((await goal.evaluate((el) => parseFloat(el.style.left))) > first)
  await p.keyboard.down('a')
  await goal.waitFor({ state: 'detached' })
  await p.keyboard.up('a')
  assert.equal(await p.getAttribute('#debug', 'data-left-ground'), null)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.keyboard.press('4')
  await p.waitForSelector('#debug[data-selected=star]')
  await tap(Math.round(width * 0.21), Math.round(height * 0.22))
  await goal.waitFor({ state: 'attached' })
  assert.equal(
    await goal.evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  )
  await goal.waitFor({ state: 'detached' })
  assert.equal(await p.getAttribute('#debug', 'data-left-ground'), null)
  if (touch) await p.tap('[data-action="jump"]')
  else await p.keyboard.press('Alt')
  await p.waitForSelector('#debug[data-left-ground="yes"]')
  await p.close()
  console.log(
    'Ground click, redirect, manual control and explicit jump passed',
    width,
  )
}
let dev
try {
  await checkWalkTarget(390, 844, true)
  await checkWalkTarget(1280, 800, false)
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
      '[data-traveler="runner"]',
      '[data-traveler="star"]',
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
