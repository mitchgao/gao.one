import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4211 } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const [width, height, year] of [
    [390, 844, 2026],
    [1200, 800, 2029],
  ]) {
    const touch = width < 500
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      locale: 'en-US',
    })
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e)
    })
    p.setDefaultTimeout(6000)
    await p.clock.setFixedTime(new Date(year + '-05-01T16:00Z'))
    await p.route('https://**/*', (r) => r.abort())
    await p.goto(server.resolvedUrls.local[0] + '?debug=1')
    const tap = (selector) => (touch ? p.tap(selector) : p.click(selector))
    const saved = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('gao.save')))
    await p.waitForSelector('#partyOpen')
    await p.evaluate(() => (document.querySelector('#debug').style.opacity = 0))
    await p.screenshot({ path: '.preview/team-' + width + '.png' })
    await tap('#partyOpen')
    await p.screenshot({ path: '.preview/sheet-' + width + '.png' })
    await tap('[data-tab="1"]')
    await tap('[data-gear="compass"]')
    await tap('[data-member="runner"]')
    await tap('[data-gear="compass"]')
    assert.equal((await saved()).roster.runner.equipment.accessory1, 'compass')
    await tap('[data-tab="0"]')
    await tap('[data-cast="0"]')
    assert.equal((await saved()).roster.runner.xp, 10)
    // Compare world positions, independent of the scrolling camera.
    const positions = () =>
      p
        .locator('.walker')
        .evaluateAll((buttons) =>
          Object.fromEntries(
            buttons.map((button) => [
              button.dataset.traveler,
              parseFloat(button.parentElement.style.translate),
            ]),
          ),
        )
    for (const selector of ['.leader button', '#lamp', '.river-spirit']) {
      const el = p.locator(selector).first()
      await el.focus()
      assert.deepEqual(
        await el.evaluate((b) => {
          const style = getComputedStyle(b)
          return [style.outlineStyle, style.webkitTapHighlightColor]
        }),
        ['none', 'rgba(0, 0, 0, 0)'],
      )
    }
    // A party-wide filter combines far-apart travelers into one tiled surface.
    assert.deepEqual(
      await p.locator('#cast').evaluate((cast) => {
        const style = getComputedStyle(cast)
        return [style.filter, style.isolation]
      }),
      ['none', 'isolate'],
    )
    const stopped = await positions()
    const cdp = touch ? await p.context().newCDPSession(p) : null
    for (const id of ['pilot', 'runner', 'dreamer', 'star']) {
      await tap('#partyOpen')
      await tap('[data-member="' + id + '"]')
      await tap('[data-close]')
      await p.waitForSelector('#debug[data-selected="' + id + '"]')
      if (id === 'star')
        assert.equal(
          await p.locator('.leader .crawler').count(),
          year < 2028 ? 1 : 0,
        )
      const x = Number(await p.getAttribute('#debug', 'data-x'))
      const walker = id
      assert.ok(Math.abs(x - stopped[walker]) < 0.01)
      if (touch) await tap('[data-action="jump"]')
      else await p.keyboard.press('Alt')
      await p.waitForFunction(
        () => Number(document.querySelector('#debug').dataset.y) > 0,
      )
      if (touch) {
        const box = await p.locator('[data-action="right"]').boundingBox()
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [
            { x: box.x + box.width / 2, y: box.y + box.height / 2 },
          ],
        })
      } else await p.keyboard.down('d')
      await p.waitForFunction(
        (x) => Number(document.querySelector('#debug').dataset.x) > x + 50,
        x,
      )
      if (id === 'star' && year < 2028)
        await p.waitForSelector('.leader[data-state="crawl"]')
      if (touch)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        })
      else await p.keyboard.up('d')
      await p.waitForFunction(
        () => Number(document.querySelector('#debug').dataset.y) === 0,
      )
      await p.waitForFunction(
        () =>
          !document.querySelector(
            '.leader[data-state="walk"],.leader[data-state="crawl"]',
          ),
      )
      const after = await positions()
      assert.ok(after[walker] > x + 50)
      stopped[walker] = after[walker]
      assert.deepEqual(after, stopped)
    }
    await p.keyboard.press('x')
    await p.waitForFunction(
      () => Number(document.querySelector('#debug').dataset.y) > 60,
    )
    assert.equal((await saved()).roster.star.xp, 10)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForSelector('html.still')
    await tap('#menu')
    await tap('#lang')
    await tap('#close')
    await tap('#partyOpen')
    await tap('[data-rename]')
    await p.fill('#nickname', ' A&B <B> ')
    await tap('.p-rename [type=submit]')
    assert.equal(
      await p.textContent('.p-roster [data-member="star"] span'),
      'A&B <B>',
    )
    await tap('[data-tab="2"]')
    await p.screenshot({ path: '.preview/journey-' + width + '.png' })
    assert.equal(await p.textContent('.p-title h2'), '旅人')
    await tap('[data-close]')
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog[aria-labelledby="panel-title"][open]')
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog[aria-labelledby="panel-title"]', {
      state: 'hidden',
    })
    await p.evaluate(() =>
      document.querySelectorAll('.river-spirit').forEach((b) => {
        b.click()
        b.click()
      }),
    )
    assert.equal((await saved()).roster.star.xp, 85)
    assert.ok((await saved()).completed.includes('riverLights'))
    await p.reload()
    await p.waitForSelector('#partyHud[data-member="star"]')
    assert.equal(await p.locator('.river-spirit.met').count(), 3)
    await p.waitForSelector('.leader')
    assert.deepEqual(await positions(), stopped)
    assert.match(await p.textContent('#partyOpen strong'), /A&B <B>/)
    await tap('#partyOpen')
    await tap('[data-rename]')
    await tap('[data-default]')
    assert.equal(
      await p.textContent('.p-roster [data-member="star"] span'),
      '弟弟',
    )
    await tap('[data-close]')
    await p.keyboard.press('1')
    await p.waitForSelector('#debug[data-selected="pilot"]')
    assert.deepEqual(await positions(), stopped)
    assert.equal((await saved()).roster.runner.equipment.accessory1, 'compass')
    // Place all four travelers across the parked cars. Both the face and
    // torso must be in front, even for the small crawling pose.
    await p.evaluate(() => {
      const data = JSON.parse(localStorage['gao.save'])
      data.current = { map: 'hudson', camera: 1340, x: 1190, y: 0 }
      for (const [i, id] of ['pilot', 'runner', 'dreamer', 'star'].entries())
        data.roster[id].hudsonX = 1190 + i * 100
      localStorage['gao.save'] = JSON.stringify(data)
    })
    await p.reload()
    await p.waitForSelector('.leader')
    await p.waitForSelector('.car.x:visible')
    const hits = await p.locator('.walker').evaluateAll((walkers) =>
      walkers.map((walker) =>
        ['.portrait', '.torso'].every((selector) => {
          const box = walker.querySelector(selector).getBoundingClientRect()
          const hit = document.elementFromPoint(
            box.x + box.width / 2,
            box.y + box.height / 2,
          )
          return walker.contains(hit)
        }),
      ),
    )
    assert.deepEqual(hits, [true, true, true, true])
    await p.screenshot({ path: '.preview/garage-party-' + width + '.png' })
    assert.deepEqual(errors, [])
    await p.close()
    console.log('Traveler controls, gear, casting and language passed', width)
  }
  const p = await browser.newPage({ reducedMotion: 'reduce', locale: 'en-US' })
  p.setDefaultTimeout(10000)
  await p.route('https://**/*', (r) => r.abort())
  await p.addInitScript(() => {
    if (!localStorage['gao.save'])
      localStorage['gao.save'] = JSON.stringify({
        version: 1,
        selected: 'runner',
        roster: {
          runner: { level: 1, xp: 90, points: 0, skills: {}, equipment: {} },
        },
        settings: { units: 'metric' },
        quests: { lights: ['mill'] },
      })
  })
  await p.goto(server.resolvedUrls.local[0])
  await p.waitForSelector('#partyHud[data-member=runner]')
  await p.keyboard.press('z')
  await p.keyboard.press('p')
  await p.click('[data-tab="0"]')
  await p.waitForSelector('[data-up=kite]:enabled')
  await p.click('[data-up=kite]')
  await p.reload()
  await p.waitForSelector('#partyHud[data-member=runner]')
  const save = () => p.evaluate(() => JSON.parse(localStorage['gao.save']))
  const data = await save()
  assert.equal(data.roster.runner.level, 2)
  assert.equal(data.roster.runner.skills.kite, 2)
  assert.equal(data.settings.units, 'metric')
  assert.ok(data.quests.lights.includes('mill'))
  await p.click('#partyOpen')
  await p.click('[data-tab="0"]')
  await p.click('[data-reset]')
  assert.equal((await save()).roster.runner.points, 1)
  console.log('Migration, level-up, rank, reload and point refund passed')
} finally {
  await browser.close()
  await server.close()
}
