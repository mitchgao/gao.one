export const spirits = [
  {
    id: 'mist',
    x: -1960,
    line: ['The bell calls us home.', '钟声带我们回家。'],
  },
  {
    id: 'reed',
    x: -820,
    line: ['Follow the wind to the pier.', '跟着风去码头吧。'],
  },
  {
    id: 'pine',
    x: 2080,
    line: ['The trees remember every wish.', '树木记得每一个愿望。'],
  },
]
export function riverLights(layer, save, state, hint, language) {
  const found = (save.data.quests.riverLights ??= [])
  const buttons = spirits.map((s) => {
    const b = document.createElement('button')
    b.className = 'river-spirit'
    b.style.left = s.x + 'px'
    b.innerHTML = `<svg viewBox="0 0 70 80" aria-hidden="true">
    <path fill="#83ead8" stroke="#fffad5" stroke-width="3" d="M9 66Q16 61 12 42C8 9 62 9 58 42Q54 61 65 66L50 64Q34 78 21 64Z"/>
    <path fill="#ffda70" d="M35 1L39 10 49 11 41 17 43 26 35 21 27 26 29 17 21 11 31 10Z"/>
    <path stroke="#21424b" stroke-width="4" stroke-linecap="round" fill="none" d="M25 40v4m20-4v4m-13 4q3 4 6 0"/></svg>`
    b.classList.toggle('met', found.includes(s.id))
    b.onclick = () => {
      const fresh = !found.includes(s.id)
      if (fresh) {
        found.push(s.id)
        b.classList.add('met')
        state.gain(25)
        if (found.length === spirits.length)
          save.data.completed.push('riverLights')
        save.write()
      }
      hint(
        s.line[Number(language())] +
          (fresh ? ' +25 XP' : '') +
          ' · ' +
          found.length +
          '/' +
          spirits.length,
      )
    }
    layer.append(b)
    return b
  })
  function render() {
    buttons.forEach((b, i) =>
      b.setAttribute(
        'aria-label',
        (language() ? '河畔精灵 ' : 'River spirit ') + (i + 1),
      ),
    )
  }
  return { buttons, found, render }
}
