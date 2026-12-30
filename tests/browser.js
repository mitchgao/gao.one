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
    if (!fromUs) await tap('#home')
    assert.equal(
      await page.locator('#hint.signed.on #signature em').innerText(),
      'All of us, as one.',
    )
    const rotor = page.locator('#seal-rotor')
    if (width === 390) {
      // Reduced motion still shows the signature without spinning the blades.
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
    for (const id of ['mill', 'lamp', 'door', 'focus']) await tap('#' + id)
    await tap('.car.x')
    assert.equal(await page.getAttribute('.car.x', 'aria-pressed'), 'true')
    await page.waitForFunction(
      () => document.querySelector('#xLights').style.opacity === '1',
    )
    await tap('.car.y')
    await tap('.car.x')
    assert.equal(await page.getAttribute('.car.x', 'aria-pressed'), 'false')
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
    const before = await page.innerText('time')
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
