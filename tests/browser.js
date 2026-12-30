import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { missions } from '../src/content.js'

await mkdir('.preview', { recursive: true })
const server = await preview({ preview: { port: 4188, host: '127.0.0.1' } })
let browser
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  for (const [width, height, weather] of [
    [1440, 900, 'rain'],
    [390, 844, 'offline'],
    [198, 242, 'snow'],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      locale: 'en-US',
      reducedMotion: width === 390 ? 'reduce' : 'no-preference',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (msg.text().includes('Shader Error')) errors.push(msg.text())
    })
    await page.clock.setFixedTime(new Date('2026-12-01T17:00Z'))
    const snow = weather === 'snow'
    await page.route('https://api.open-meteo.com/**', (route) =>
      weather === 'offline'
        ? route.abort()
        : route.fulfill({
            json: {
              current: {
                time: '2026-12-01T12:00',
                weather_code: snow ? 73 : 65,
                temperature_2m: snow ? -5 : 9,
                cloud_cover: 98,
                wind_speed_10m: 18,
                wind_direction_10m: 265,
                precipitation: 2,
                snowfall: snow ? 1 : 0,
              },
              daily: {
                sunrise: ['2026-12-01T07:00'],
                sunset: ['2026-12-01T16:45'],
              },
            },
          }),
    )
    const fromUs = width === 390
    await page.goto(server.resolvedUrls.local[0] + (fromUs ? '#us' : ''))
    await page.waitForFunction(
      () =>
        document.querySelector('#report').textContent.length > 0 &&
        !document.querySelector('#report').textContent.includes('Connecting'),
    )
    if (weather === 'offline')
      assert.match(await page.innerText('#report'), /Offline/)
    else
      assert.equal(
        await page.getAttribute('#stage', 'data-weather'),
        snow ? 'flurry' : 'rain',
      )
    await page.screenshot({ path: `.preview/${width}-home.png` })
    const tap = (selector) => page.locator(selector).tap({ timeout: 12000 })
    assert.equal(await page.title(), fromUs ? '髙 · All of us' : '髙 · As one')
    await tap('#home')
    assert.equal(await page.locator('#signature').count(), 0)
    assert.equal(await page.locator('#dial').isVisible(), false)
    await tap('#menu')
    assert.equal(await page.locator('#settings #dial').isVisible(), true)
    await page.locator('#scrub').evaluate((el) => {
      el.value = 660
      el.dispatchEvent(new Event('input'))
    })
    assert.equal(await page.textContent('time'), '11:00')
    await tap('#close')
    assert.equal(await page.locator('#dial').isVisible(), false)
    const rotor = page.locator('#seal-rotor')
    if (width === 390) {
      // The badge respects reduced motion.
      assert.equal(await rotor.getAttribute('transform'), null)
    } else {
      const before = await rotor.getAttribute('transform')
      await page.waitForFunction(
        (angle) =>
          document.querySelector('#seal-rotor').getAttribute('transform') !==
          angle,
        before,
      )
    }
    for (const selector of [
      '[data-style=satchel]',
      '.walker[data-style=bag]',
      '.baby',
      '[data-style=ribbon]',
    ]) {
      const box = await page.locator(selector).boundingBox()
      await page.touchscreen.tap(
        box.x + box.width * 0.5,
        box.y + box.height * (selector.includes('ribbon') ? 0.76 : 0.48),
      )
    }
    await tap('#menu')
    await tap('#places button:nth-child(3)')
    await page.waitForFunction(
      () =>
        Math.abs(
          new DOMMatrix(
            getComputedStyle(document.querySelector('#world')).transform,
          ).e +
            356 *
              new DOMMatrix(
                getComputedStyle(document.querySelector('#world')).transform,
              ).a -
            innerWidth / 2,
        ) < 2,
    )
    for (const id of ['window0', 'window1', 'window2', 'window3']) {
      await tap('#' + id)
      assert.equal(await page.getAttribute('#' + id, 'aria-pressed'), 'true')
    }
    for (const id of ['chimney', 'scope']) await tap('#' + id)
    if (width === 1440) {
      await page.waitForTimeout(1250)
      await page.screenshot({ path: '.preview/house-lights.png' })
    }
    await tap('#tower')
    await page.waitForFunction(
      () => document.querySelector('time').textContent === '12:00',
    )
    for (const id of ['mill', 'lamp', 'door', 'focus']) await tap('#' + id)
    await tap('.car.x')
    assert.equal(await page.getAttribute('.car.x', 'aria-pressed'), 'true')
    await page.waitForFunction(
      () => document.querySelector('#xLights').style.opacity === '1',
    )
    await tap('.car.y')
    await tap('#driveX')
    assert.equal(await page.getAttribute('.car.x', 'aria-pressed'), 'false')
    await page.waitForFunction(
      () =>
        document.querySelector('.x .spokes').getAttribute('transform') !== null,
    )
    assert.equal(
      await page.locator('#cabin').evaluate((el) => el.style.opacity),
      '0',
    )
    await tap('#park')
    await tap('#driveY')
    await page.waitForFunction(
      () =>
        document.querySelector('.y .spokes').getAttribute('transform') !== null,
    )
    if (width === 390)
      await page.waitForFunction(() => !document.querySelector('.touring'))
    else await tap('#park')
    assert.equal(await page.locator('.driving').count(), 0)
    for (const [i, id] of [
      [5, 'treehouse'],
      [2, 'balloon'],
      [1, 'bell'],
    ]) {
      await tap('#menu')
      await tap('#places button:nth-child(' + i + ')')
      await tap('#' + id)
      assert.equal(
        await page.evaluate(() => document.querySelector('#stage').scrollLeft),
        0,
      )
    }
    const n = Object.keys(missions).length
    assert.equal(await page.textContent('#quest span'), n + ' / ' + n)
    await tap('#quest')
    await tap('#release')
    await tap('#menu')
    await tap('#lang')
    assert.equal(await page.getAttribute('html', 'lang'), 'zh')
    await tap('#close')
    const before = await page.textContent('time')
    await page.evaluate(() => scrollTo(0, document.body.offsetHeight * 0.3))
    await page.waitForFunction(
      (t) => document.querySelector('time').textContent !== t,
      before,
    )
    assert.deepEqual(errors, [])
    console.log(width, weather, n, 'interactions passed')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
