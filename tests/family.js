import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { port: 4227, host: '127.0.0.1' } })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const width of [390, 1280]) {
    const mobile = width === 390
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 800 },
      isMobile: mobile,
      hasTouch: mobile,
      locale: mobile ? 'en-US' : 'zh-CN',
      reducedMotion: mobile ? 'no-preference' : 'reduce',
    })
    p.setDefaultTimeout(12000)
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    await p.route('https://**/*', (r) => r.abort())
    await p.clock.setFixedTime(new Date('2026-05-01T16:00:00Z'))
    const tap = (s) => (mobile ? p.tap(s) : p.click(s))
    const wait = (id) =>
      p.waitForSelector('#speech[data-speaker="' + id + '"]:visible')
    await p.goto(server.resolvedUrls.local[0] + '?debug=1')
    await wait('pilot')
    await wait('dreamer')
    const introduction = await p.textContent('.words span:first-child')
    assert.ok(
      introduction.includes(mobile ? 'Greater New York City area' : '纽约地区'),
    )
    await p.waitForFunction(
      (line) =>
        document.querySelector('.words span:last-child').textContent === line,
      introduction,
    )
    await p.screenshot({ path: '.preview/intro-' + width + '.png' })
    if (mobile) {
      await wait('runner')
      await wait('star')
    } else await tap('#speech button')
    await p.waitForSelector('#speech', { state: 'hidden' })
    await p.reload()
    await p.waitForSelector('.leader')
    assert.equal(
      await p.evaluate(() => JSON.parse(localStorage['gao.save']).welcomed),
      true,
    )
    await tap('#home')
    await p.waitForSelector('#family[open]')
    assert.equal(await p.textContent('#family > p:first-of-type'), introduction)
    await p.screenshot({ path: '.preview/family-' + width + '.png' })
    await tap('#family [data-pet="dog"]')
    await tap('#family .replay')
    await wait('pilot')
    await p.keyboard.press('Alt')
    await p.waitForSelector('#speech', { state: 'hidden' })
    const jump = async (kind) => {
      await p.waitForSelector('#companion[data-pet="' + kind + '"]')
      await p.waitForFunction(
        () => Number(document.querySelector('#debug').dataset.y) === 0,
      )
      const top = async () => (await p.locator('#companion').boundingBox()).y
      const y = await top()
      await p.keyboard.press('Alt')
      await p.waitForFunction(
        () => Number(document.querySelector('#debug').dataset.y) > 60,
      )
      assert.ok(Math.abs(y - (await top())) <= (kind === 'bird' ? 27 : 0.01))
      await p.screenshot({ path: '.preview/' + kind + '-' + width + '.png' })
      await p.waitForFunction(
        () => Number(document.querySelector('#debug').dataset.y) === 0,
      )
    }
    await jump('dog')
    for (const kind of ['bird', 'cat']) {
      await tap('#home')
      await tap('#family [data-pet="' + kind + '"]')
      await tap('[data-close-family]')
      await jump(kind)
    }
    await p.reload()
    await p.waitForSelector('#companion[data-pet="cat"]')
    await tap('[data-traveler="runner"]')
    await wait('runner')
    const line = () => p.textContent('.speech-live')
    const greeting = await line()
    await tap('[data-traveler="runner"]')
    assert.notEqual(await line(), greeting)
    const last = await line()
    await p.keyboard.press('t')
    assert.notEqual(await line(), last)
    await p.keyboard.down('d')
    await p.waitForSelector('#speech', { state: 'hidden' })
    await p.keyboard.up('d')
    // Load the siblings near each other with a custom display name.
    await p.evaluate(() => {
      const saved = JSON.parse(localStorage['gao.save'])
      saved.current = { map: 'hudson', x: 0, y: 0, camera: 0 }
      saved.selected = 'star'
      saved.roster.runner.hudsonX = -70
      saved.roster.runner.nickname = 'Ro'
      saved.roster.star.hudsonX = 0
      localStorage['gao.save'] = JSON.stringify(saved)
    })
    await p.reload()
    await wait('runner')
    assert.match(await line(), /^Ro /)
    await wait('star')
    assert.match(await line(), /Bro-bro|哥、哥哥/)
    await p.keyboard.press('1')
    await p.keyboard.press('3')
    await p.keyboard.press('4')
    await p.waitForSelector('#debug[data-selected="star"]')
    assert.equal(await p.getAttribute('#companion', 'data-pet'), 'cat')
    assert.deepEqual(errors, [])
    await p.close()
    console.log(
      'Welcome, replay, dialogue, pet choice and independent jumps passed',
      width,
    )
  }
} finally {
  await browser.close()
  await server.close()
}
