// Feedback at the pointer is in screen space. The goal stays on the path
// as the camera moves. Neither layer participates in hit testing.
export function destination(stage, world) {
  function layer(parent, id, size, art) {
    const el = document.createElement('div')
    el.id = id
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText = `position:absolute;pointer-events:none;width:${size}px;height:${size}px;translate:-50% -50%`
    el.innerHTML = `<svg width="100%" height="100%" viewBox="-48 -48 96 96" fill="none" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`
    parent.append(el)
    return el
  }
  const star = 'M0 -14 Q2 -3 12 0 Q2 3 0 14 Q-2 3 -12 0 Q-2 -3 0 -14Z'
  let goal, flash
  function clear(arrived = false) {
    if (!goal) return
    const old = goal
    goal = null
    if (arrived && !old.still) {
      old.el.removeAttribute('id')
      old.el.querySelector('.pin').remove()
      old.el.animate(
        [
          { opacity: 1, scale: 1 },
          { opacity: 0, scale: 1.45 },
        ],
        { duration: 220, easing: 'ease-out' },
      ).onfinish = () => old.el.remove()
    } else old.el.remove()
  }
  function mark(x, y, worldX, floor, still) {
    clear()
    flash?.remove()
    if (!still) {
      const spark = layer(
        stage,
        'tapSpark',
        74,
        `
        <circle r="24" stroke="#fff9d5" stroke-width="3"/>
        <path d="${star}" fill="#ffda63" stroke="#714424" stroke-width="2.4"/>
        ${[0, 90, 180, 270].map((angle) => `<path transform="rotate(${angle + 25}) translate(0 -32) scale(.48)" d="${star}" fill="#fff5b0" stroke="#704022" stroke-width="2"/>`).join('')}`,
      )
      flash = spark
      spark.style.left = x + 'px'
      spark.style.top = y + 'px'
      spark.animate(
        [
          { scale: 0.32, opacity: 1 },
          { scale: 0.83, opacity: 1, offset: 0.44 },
          { scale: 1.17, opacity: 0 },
        ],
        { duration: 430, easing: 'ease-out' },
      ).onfinish = () => spark.remove()
    }
    const el = layer(
      world,
      'walkGoal',
      92,
      `
      <g transform="translate(0 32)">
        <ellipse rx="35" ry="10" stroke="#205658" stroke-width="6" fill="#50efcb60"/>
        <ellipse rx="35" ry="10" stroke="#afffe4" stroke-width="3"/>
        <ellipse rx="25" ry="6" stroke="#fffbe1" stroke-width="2"/>
        <path d="M-42 0h12M30 0h12" stroke="#fffade" stroke-width="4"/>
      </g>
      <g class="pin" stroke="#633923" stroke-width="3">
        <path d="M-19 2L0 12L19 2L0 26Z" fill="#ffa639"/>
        <path d="M-13 8L0 15L13 8" stroke="#fff3a3"/>
        <path d="${star}" transform="translate(0 -9) scale(1.2)" fill="#ffe26b"/>
        <path d="${star}" transform="translate(0 -10) scale(.55)" fill="#fffde5" stroke="none"/>
      </g>`,
    )
    el.style.left = worldX + 'px'
    el.style.top = floor - (32 * 92) / 96 + 'px'
    goal = { el, still }
    if (!still) {
      el.animate(
        [
          { scale: 0.45, opacity: 0 },
          { scale: 1.1, opacity: 1, offset: 0.62 },
          { scale: 1 },
        ],
        { duration: 210 },
      )
      el.querySelector('.pin').animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }],
        {
          duration: 500,
          iterations: Infinity,
          direction: 'alternate',
          easing: 'ease-in-out',
        },
      )
    }
  }
  return { clear, mark }
}
