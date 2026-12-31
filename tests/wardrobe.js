import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4237 } })
const browser = process.argv.includes('--webkit')
  ? await webkit.launch()
  : await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || 'chrome',
      args: ['--enable-unsafe-swiftshader'],
    })
try {
  for (const width of [390, 1200]) {
    const mobile = width === 390
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 800 },
      isMobile: mobile,
      hasTouch: mobile,
      locale: mobile ? 'zh-CN' : 'en-US',
    })
    const errors = []
    p.on('pageerror', (e) => {
      console.log(e.message)
      errors.push(e.message)
    })
    p.setDefaultTimeout(8000)
    await p.clock.setFixedTime(
      new Date(mobile ? '2026-04-04T16:00Z' : '2029-04-04T16:00Z'),
    )
    await p.route('https://**/*', (r) => r.abort())
    await p.goto(server.resolvedUrls.local[0])
    const tap = (s) => (mobile ? p.tap(s) : p.click(s))
    const roster = () =>
      p.evaluate(() => JSON.parse(localStorage['gao.save']).roster)
    const shot = (label) =>
      p.screenshot({ path: '.preview/' + label + '-' + width + '.png' })
    await tap('#partyOpen')
    await shot('closet')
    const outfit = {
      hat: 'sailor',
      hair: 'chestnut',
      face: 'specs',
      top: 'tide',
      bottom: 'denim',
      shoes: 'sneaker',
      back: 'wings',
      hand: 'wand',
      accessory: 'sunset',
      effect: 'twinkle',
    }
    for (const [slot, id] of Object.entries(outfit)) {
      await tap('[data-slot="' + slot + '"]')
      await tap('[data-try="' + id + '"]')
      await p.waitForSelector('.try-figure [data-wear="' + id + '"]', {
        state: 'attached',
      })
    }
    assert.equal(await p.locator('#cast [data-wear]').count(), 0)
    await tap('[data-turn]')
    await tap('[data-walk]')
    await p.waitForSelector('.try-figure[data-state=walk]')
    await shot('fitted')
    await tap('[data-apply]')
    const saved = await roster()
    assert.deepEqual(saved.pilot.look, outfit)
    assert.deepEqual(saved.runner.look, {})
    assert.equal(saved.pilot.equipment.accessory1, 'compass')
    await tap('[data-tab="1"]')
    await tap('[data-group="1"]')
    await tap('[data-gear=runners]')
    assert.match(await p.innerText('.p-stats'), /419/)
    await tap('[data-gear=springs]')
    assert.match(await p.innerText('.p-stats'), /395/)
    await shot('gear')
    await tap('[data-group="2"]')
    await tap('[data-gear=flask]')
    assert.equal((await roster()).pilot.equipment.bag, 'flask')
    assert.deepEqual((await roster()).pilot.look, outfit)
    await tap('[data-tab="3"]')
    await tap('[data-member=star]')
    for (const [slot, id] of Object.entries(outfit)) {
      await tap('[data-slot="' + slot + '"]')
      await tap('[data-try="' + id + '"]')
    }
    await tap('[data-walk]')
    await p.waitForSelector(
      '.try-figure[data-state=' + (mobile ? 'crawl' : 'walk') + ']',
    )
    await shot('little')
    await tap('[data-apply]')
    await tap('[data-close]')
    await p.waitForSelector('.leader [data-wear=sailor]')
    await p.keyboard.press('Alt')
    await p.waitForSelector('.leader.airborne')
    await shot('closet-world')
    await p.reload()
    await p.waitForSelector('.leader [data-wear=sailor]')
    assert.equal(await p.locator('#partyOpen [data-wear=sailor]').count(), 1)
    await tap('#partyOpen')
    await tap('[data-original]')
    await tap('[data-revert]')
    await p.waitForSelector('.try-figure [data-wear=sailor]')
    await tap('[data-original]')
    await tap('[data-close]')
    assert.deepEqual((await roster()).star.look, outfit)
    await tap('#partyOpen')
    await tap('[data-original]')
    await tap('[data-apply]')
    await tap('[data-close]')
    assert.deepEqual((await roster()).star.look, {})
    assert.deepEqual((await roster()).pilot.look, outfit)
    await p.waitForSelector('.leader [data-wear]', { state: 'detached' })
    assert.deepEqual(errors, [])
    console.log(
      'Wardrobe preview, all slots, movement, independent save, reload, revert and reset passed',
      width,
    )
    await p.close()
  }
} finally {
  await browser.close()
  await server.close()
}
