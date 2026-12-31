import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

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
    await page.route('https://www.googletagmanager.com/**', (route) =>
      route.abort(),
    )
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
    assert.equal(await page.title(), 'GAO · Simply Us')
    assert.equal(
      await page.getAttribute('link[rel="icon"]', 'href'),
      '/seal.svg',
    )
    if (width === 1440) {
      // Cycle the same cached roadside tiles back to winter. Sample the garden
      // layer directly, before the weather filter and the family are composited.
      for (const expected of ['spring', 'sun', 'autumn', 'snow']) {
        await tap('#season')
        assert.equal(await page.getAttribute('#stage', 'data-season'), expected)
        const colors = await page
          .locator('#garden')
          .evaluate(async (canvas) => {
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            )
            const { data } = canvas
              .getContext('2d')
              .getImageData(230, 625, 410, 85)
            let pink = 0,
              red = 0,
              snow = 0
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i],
                g = data[i + 1],
                b = data[i + 2]
              if (r > 230 && b > g + 20 && b > 154) pink++
              if (r > 240 && g < 130 && b < 105) red++
              if (b > 218 && g > 205 && r > 172 && b >= r) snow++
            }
            return { pink, red, snow }
          })
        if (expected === 'spring') assert.ok(colors.pink > 100)
        if (expected === 'sun') assert.ok(colors.red > 100)
        if (expected === 'snow') {
          assert.ok(colors.snow > 5000)
          assert.ok(colors.pink + colors.red < 15)
        }
      }
    }
    assert.match(await page.getAttribute('#home', 'aria-label'), /^高 · /)
    assert.equal(await page.locator('#home #gao').count(), 1)
    if (fromUs) assert.equal(new URL(page.url()).hash, '')
    await tap('#home')
    await page.waitForSelector('#family[open]')
    await tap('.return-home')
    assert.equal(await page.locator('#signature, #quest, #discover').count(), 0)
    if (width === 1440) {
      const menuSize = await page.locator('#menu').boundingBox()
      const logoSize = await page.locator('#home').boundingBox()
      assert.ok(menuSize.width >= 26 && menuSize.width <= 30)
      assert.ok(logoSize.width >= 42 && logoSize.width <= 49)
    }
    assert.equal(await page.locator('#dial').isVisible(), false)
    await tap('#menu')
    assert.equal(await page.locator('#settings #dial').isVisible(), true)
    const imperial = '#units [value=imperial]'
    const metric = '#units [value=metric]'
    assert.equal(await page.getAttribute(imperial, 'aria-pressed'), 'true')
    if (weather !== 'offline') {
      assert.ok(
        (await page.textContent('#report')).endsWith(
          snow ? '23°F · 11 mph' : '48°F · 11 mph',
        ),
      )
      assert.match(await page.textContent('#weather'), /°F/)
    }
    await tap(metric)
    assert.equal(await page.getAttribute(metric, 'aria-pressed'), 'true')
    if (weather === 'offline') {
      assert.equal(await page.textContent('#report'), 'Offline')
    } else {
      assert.ok(
        (await page.textContent('#report')).endsWith(
          snow ? '-5°C · 18 km/h' : '9°C · 18 km/h',
        ),
      )
      assert.match(await page.textContent('#weather'), /°C/)
    }
    await page.screenshot({ path: `.preview/${width}-units.png` })
    const selectTime = (minutes) =>
      page.locator('#scrub').evaluate((el, value) => {
        el.value = value
        el.dispatchEvent(new Event('input'))
      }, minutes)
    await selectTime(1320)
    assert.equal(await page.getAttribute('#home', 'data-lit'), 'true')
    await selectTime(660)
    assert.equal(await page.getAttribute('#home', 'data-lit'), 'false')
    assert.equal(await page.textContent('time'), '11:00')
    await tap('#close')
    assert.equal(await page.locator('#dial').isVisible(), false)
    const rotor = page.locator('#seal-rotor')
    assert.equal(await page.locator('#home #seal-windows rect').count(), 4)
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
      '[data-traveler="runner"]',
      '[data-traveler="star"]',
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
    for (const id of ['mill', 'lamp', 'door']) await tap('#' + id)
    await tap('#menu')
    await tap('#places button:nth-child(4)')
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
      assert.equal(await page.getAttribute('#' + id, 'aria-pressed'), 'true')
      assert.equal(
        await page.evaluate(() => document.querySelector('#stage').scrollLeft),
        0,
      )
    }
    await tap('#menu')
    const originalHour = await page.textContent('time')
    const swipe = async () => {
      const session = await page.context().newCDPSession(page)
      for (let i = 0; i <= 8; i++)
        await session.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [
            { x: width * 0.45 + i / 2, y: height * (0.52 - i * 0.023) },
          ],
        })
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
      await session.detach()
    }
    const wheel = async () => {
      await page.mouse.move(width * 0.4, height * 0.45)
      await page.mouse.wheel(0, 150)
      await page.waitForTimeout(160)
    }
    await tap('#places button:last-child')
    const title = page.locator('#landmark span')
    assert.equal(await title.innerText(), 'Empire State Building')
    assert.equal(await page.locator('#world').isVisible(), false)
    await wheel()
    const wheelHour = await page.textContent('time')
    assert.notEqual(wheelHour, originalHour)
    await swipe()
    assert.notEqual(await page.textContent('time'), wheelHour)
    assert.equal(await title.innerText(), 'Empire State Building')
    assert.equal(await page.locator('#east, #west').count(), 0)
    await page.keyboard.press('ArrowRight')
    assert.equal(await title.innerText(), 'Flatiron Building')
    if (width === 390) {
      const seen = new Set()
      for (let i = 0; i < 18; i++) {
        seen.add(await title.innerText())
        await page.keyboard.press('ArrowRight')
      }
      assert.equal(seen.size, 18)
      assert.equal(await title.innerText(), 'Flatiron Building')
      await page.touchscreen.tap(80, 410)
      assert.equal(await title.innerText(), 'Empire State Building')
    }
    await tap('#landmark')
    assert.equal(await title.isVisible(), false)
    assert.equal(await page.textContent('time'), originalHour)
    await wheel()
    await swipe()
    assert.equal(await page.textContent('time'), originalHour)
    assert.equal(await page.locator('#world').isVisible(), true)
    if (width === 390) {
      const music = page.locator('#music')
      assert.equal(await music.evaluate((el) => el.paused && el.loop), true)
      await tap('#menu')
      await tap('#sound')
      await page.waitForFunction(
        () => document.querySelector('#music').currentTime > 0.1,
      )
      assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'true')
      await tap('#sound')
      await page.waitForSelector('#sound[aria-pressed=false]')
      assert.equal(await music.evaluate((el) => el.paused), true)
      // Simulate a browser refusing playback, then retry on the next tap.
      await music.evaluate((el) => {
        el.play = () =>
          Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
      })
      await tap('#sound')
      await page.waitForFunction(() =>
        document.querySelector('#hint').textContent.includes('retry'),
      )
      assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false')
      await music.evaluate((el) => delete el.play)
      await tap('#sound')
      await page.waitForSelector('#sound[aria-pressed=true]')
      await tap('#sound')
      await tap('#close')
    }
    await tap('#menu')
    await tap('#lang')
    assert.equal(await page.getAttribute('html', 'lang'), 'zh')
    assert.equal(await page.getAttribute(metric, 'aria-pressed'), 'true')
    assert.match(await page.textContent(metric), /公制/)
    await tap('#close')
    const before = await page.textContent('time')
    await page.evaluate(() => scrollTo(0, document.body.offsetHeight * 0.3))
    assert.equal(await page.evaluate(() => scrollY), 0)
    assert.equal(await page.textContent('time'), before)
    if (width === 1440) {
      await page.reload()
      await page.waitForSelector('#units [value=metric][aria-pressed=true]', {
        state: 'attached',
      })
      await page.waitForFunction(() =>
        document.querySelector('#report').textContent.includes('18 km/h'),
      )
      await tap('#menu')
      await tap(imperial)
      assert.match(await page.textContent('#report'), /48°F · 11 mph/)
    }
    assert.deepEqual(errors, [])
    console.log(width, weather, 'interactions passed')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
