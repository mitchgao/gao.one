// Annual illustration stages, independent of the day a visitor opens the site.
// Add a traveler here. A carried traveler has a separate action and graduates
// to their own place on the path. All positions are assigned at runtime.
export const cast = [
  {
    id: 'pilot',
    coat: '#446e84',
    hair: 'short',
    prop: 'satchel',
    action: 'plane',
    silver: 2047,
  },
  {
    id: 'runner',
    coat: '#edac38',
    hair: 'tuft',
    prop: 'bag',
    action: 'kite',
    growth: [
      [0, 0.56],
      [2028, 0.64],
      [2031, 0.74],
      [2035, 0.87],
      [2039, 1],
    ],
  },
  {
    id: 'dreamer',
    coat: '#ca5541',
    hair: 'long',
    prop: 'ribbon',
    height: 0.925,
    action: 'bloom',
    silver: 2051,
  },
  {
    id: 'star',
    coat: '#63a89a',
    hair: 'tuft',
    prop: 'bag',
    action: 'spark',
    carrier: 'dreamer',
    growth: [
      [0, 0],
      [2028, 0.42],
      [2030, 0.56],
      [2032, 0.64],
      [2035, 0.74],
      [2039, 0.87],
      [2043, 0.97],
    ],
  },
]
export function sizeAt(person, year) {
  return person.growth?.filter(([stage]) => year >= stage).at(-1)?.[1] ?? 1
}
function portrait(hair) {
  const long = hair === 'long'
  return `<g class="portrait">
 <path fill="var(--hair)" d="M52 34Q46 3 80 2Q117 2 107 41L94 50H63Z"/>
 <path fill="#ffc18e" d="M56 30Q47 25 50 37Q52 42 57 41Q63 54 79 54Q98 54 103 41Q111 42 110 32L105 30L100 16L58 14Z"/>
 <path fill="#ffdaad" stroke="none" d="M57 25Q54 52 81 51Q106 49 102 23Z"/>
 <path fill="var(--hair)" d="M54 33Q49 17 58 10Q67 -2 87 4Q109 4 106 34L99 29L98 21L95 24L90 15L90 22L86 20L83 15Q80 21 71 24L73 17L65 23L66 16L60 26L59 33Z"/>
 <path fill="#8c6861" opacity=".5" stroke="none" d="M58 17Q70 1 94 9L87 10L89 12L80 10L67 15L68 12Z"/>
 ${long ? '<path fill="var(--hair)" d="M57 19Q58 48 64 57L54 48L51 56L51 22ZM101 25Q106 39 95 55L106 49L109 58Q111 27 101 19Z"/>' : ''}
 <g class="gaze">
 ${[-1, 1]
   .map(
     (side) => `<g transform="translate(80 34) scale(${side} 1)">
 <path d="M7 -8Q11 -11 17 -8" fill="none"/>
 <ellipse cx="11" cy="0" rx="4.3" ry="6.2" fill="#382733"/>
 <ellipse cx="11" cy="2" rx="2.8" ry="3" fill="#945235" stroke="none"/>
 <circle cx="10" cy="-3" r="1.9" fill="white" stroke="none"/>
 </g>`,
   )
   .join('')}
 </g>
 <path stroke="#fa956f" stroke-width="3.5" d="M59 40H64M95 40H100"/>
 <path fill="#c55e47" d="M76 43Q80 45 84 43Q80 51 76 43Z"/>
 </g>`
}

function head(hair, young) {
  const loose = hair === 'long'
  return `<g class="head" transform-origin="80 56">
 <g transform="translate(80 55) scale(${young ? 1.84 : 1.41}) translate(-80 -55)">
 <path fill="#edab78" d="M71 42L70 63L93 63L90 39Z"/>
 <path fill="#b26b56" stroke="none" d="M71 49L72 59L90 50Z"/>
 <path fill="#f8be87" d="M57 26Q56 13 76 11Q107 5 103 35L99 47L90 53L69 51L62 45Q51 45 57 26Z"/>
 <path fill="var(--hair)" d="M57 39Q53 28 50 28L55 27L51 20L56 21Q53 15 63 13L59 9L68 10Q72 3 88 7L96 4L94 9Q104 9 105 19L111 21L105 25Q110 33 100 43L97 40L94 51L86 48L80 53L77 50L67 53L63 44L60 46Z"/>
 <path fill="#ffffff" opacity=".18" stroke="none" d="M56 26Q58 8 87 10L80 13L92 12L81 16L76 14L67 19L68 16Z"/>
 <path fill="#f5b782" d="M101 33C109 27 107 44 99 43"/>
 <path fill="none" stroke="#a36c54" d="M102 38q3-6 1 1"/>
 ${
   loose
     ? `<path fill="var(--hair)" d="M56 26Q49 46 55 55L50 65L65 63L64 70Q83 63 94 70L94 61Q110 70 119 58Q104 59 103 34L84 25Z"/>
 <path stroke="#795443" fill="none" d="M61 38Q55 51 62 59M72 40Q64 54 71 61M96 46Q98 60 107 62"/>
 ${portrait(hair)}<g class="straw"><path fill="#f8cb72" d="M11 15Q19-4 79 2Q142 5 148 24Q145 38 77 35Q23 32 11 15Z"/>
 <path fill="#ffe296" d="M45 16Q48-10 73-12Q106-17 115 19Q78 26 45 16Z"/>
 <path fill="none" stroke="#cd8a42" d="M19 15Q33 30 86 31Q139 33 141 20M55 0Q83 12 106 6"/>
 <path fill="#b23b2d" d="M45 8Q76 19 113 10L116 19Q73 28 43 17Z"/>
 <path class="stream" fill="#df4731" d="M95 18Q109 7 118 18L103 22Q140 16 165 39L145 33L147 39Q128 26 99 24Q84 33 82 21L94 22Z"/></g>`
     : ''
 }
 ${loose ? '' : portrait(hair)}
 ${hair === 'tuft' ? '<path fill="var(--hair)" d="M70 12Q57 2 53 8Q57-2 70 5Q76-6 89 2Q84 1 83 10Z"/>' : ''}
 <g class="wool"><path fill="var(--coat)" d="M49 24Q52-3 76-5Q103-7 109 25Z"/>
 <path stroke="#fff1ca" stroke-width="3" fill="none" d="M55 15L66 10L75 16L83 10L93 15L103 11"/>
 <circle class="pom" fill="#fdf2d7" cx="78" cy="-7" r="8"/>
 <path fill="#fff2d4" d="M48 20Q78 17 109 21L111 33Q77 28 47 32Z"/></g>
 </g></g>`
}
function leg(side) {
  return `<g class="leg ${side < 0 ? 'left' : 'right'}" transform-origin="80 156">
 <g transform="translate(80 0) scale(${side} 1)">
 <path fill="var(--shoe,#352e32)" d="M6 275L29 273Q34 282 43 289Q48 297 39 298L8 297Q4 296 6 275Z"/>
 <path fill="#f1dab1" d="M5 291Q25 296 45 291L44 297L6 297Z"/>
 <g class="jeans"><path fill="#425878" d="M-3 142L33 143L30 195L34 215L30 221L32 259L36 270L31 283L4 282L1 270L4 260L2 224L-1 213L2 191Z"/>
 <path fill="#263954" stroke="none" d="M1 161L14 174L9 203L23 214L8 211L17 220L8 255L16 272L6 279L4 269L7 217Z"/>
 <path fill="#7184a0" stroke="none" d="M30 174L29 204L23 213L31 213L26 220L30 262L19 266L27 256L21 214Z"/>
 <path stroke="#9aadb9" fill="none" d="M4 270L31 273M25 233L27 251"/></g>
 <g class="shorts">
 <path fill="#f6b780" d="M4 190H30L28 235L25 281L9 282L7 240Z"/>
 <path fill="#ffefdf" d="M6 253H28L26 277L9 280Z"/>
 <path fill="#425777" d="M-2 141H32L36 202L1 205Z"/>
 <path fill="#61769a" d="M0 197L35 194L36 206L0 208Z"/>
 </g>
 </g></g>`
}
function arm(side) {
  return `<g class="arm ${side < 0 ? 'left' : 'right'}" transform-origin="${80 + side * 35} 76"><g transform="translate(80 0) scale(${side} 1)">
 <path fill="#f5b883" d="M41 92L48 118L48 151L45 162L48 176L53 174Q64 176 60 157L56 149L63 116L56 88Z"/>
 <path fill="var(--coat)" d="M30 64Q52 64 55 86L67 117L61 124L62 143L43 148L34 109Z"/>
 <path fill="#172f49" opacity=".32" stroke="none" d="M33 82L51 118L59 113L48 125L52 141L42 143Z"/>
 <path fill="#fff2ce" d="M42 139L62 136L62 147L43 149Z"/>
 <g class="lantern">
 <path d="M49 173Q52 153 65 173" fill="none" stroke="#603624" stroke-width="3"/>
 <rect x="44" y="172" width="25" height="30" rx="5" fill="#ffb62e"/>
 <path fill="#fffacd" d="M47 177H66V197H47Z"/><path stroke="#b2522c" d="M51 176V198M62 176V198"/>
 </g></g></g>`
}
function outfit(person, young) {
  const dress = person.prop === 'ribbon'
  return `<svg class="figure" viewBox="0 0 160 305" stroke="#4d3331" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">
 <g class="body">
 ${leg(-1)}${leg(1)}
 <g class="torso" transform-origin="80 154">
 ${arm(-1)}${arm(1)}
 ${
   dress
     ? `<g class="skirt"><path fill="var(--coat)" d="M50 126L109 126Q120 202 160 227Q144 249 114 237Q92 260 69 248Q40 258 18 236Q40 171 50 126Z"/>
 <path fill="#641f30" opacity=".38" stroke="none" d="M60 140L43 239L55 246L69 158L70 246L94 237L80 160L117 234L138 236L95 143Z"/>
 <path fill="#ff9d61" stroke="none" d="M104 150Q125 213 157 226L140 229Z"/></g>`
     : ''
 }
 <path fill="var(--coat)" d="M68 54L49 61Q36 62 36 79L44 117L39 149Q78 165 121 149L116 131L120 109L124 76Q123 63 110 61L93 54Z"/>
 <path fill="#152a40" opacity=".24" stroke="none" d="M41 71L57 109L56 129L86 148L63 146L78 155L41 149L46 118ZM116 82L103 117L114 111L93 142L113 132L116 145L120 148L115 128Z"/>
 <path fill="#fff1be" opacity=".5" stroke="none" d="M42 68L72 57L98 58L114 65L78 64Z"/>
 <path fill="none" stroke="#543f40" opacity=".6" d="M46 122L56 132M62 144Q98 150 111 140M116 80L108 105"/>
 ${
   person.prop === 'bag'
     ? `<g class="bag"><path fill="none" stroke="#783527" stroke-width="7" d="M47 105Q34 53 64 63M113 105Q127 53 97 63"/>
 <rect x="43" y="73" width="74" height="78" rx="19" fill="#aa3626"/>
 <rect x="48" y="70" width="64" height="73" rx="18" fill="#e05438"/>
 <path fill="#be3829" d="M54 108H106V134H54Z"/><path fill="#fbd282" d="M53 106H107V112H53Z"/>
 <path fill="#ffbe43" d="M80 77L84 84L92 85L86 91L88 99L80 95L72 99L74 91L68 85L76 84Z"/></g>`
     : dress
       ? '<path fill="#842f2a" d="M42 131Q80 137 117 131L119 140Q80 145 41 139Z"/>'
       : `<path fill="#744735" d="M108 60L117 65L56 150L44 145Z"/><rect x="24" y="127" width="50" height="42" rx="6" fill="#a55e36"/><path fill="#ce8449" d="M24 128H74L70 148H29Z"/><rect x="45" y="141" width="9" height="11" fill="#fbc872"/>`
 }
 <g class="scarf"><path class="stream" fill="#c43c29" d="M84 59Q98 45 138 66L173 68L162 75L167 79Q143 84 118 72L81 71Z"/>
 <path fill="#e55635" d="M52 54Q79 60 108 52L111 65Q79 76 49 65Z"/></g>
 ${head(person.hair, young)}
 <g class="umbrella"><path stroke-width="4" stroke="#3c3642" d="M38 143L63-57"/>
 <path fill="var(--coat)" d="M-54 5Q-26-68 66-57Q161-47 180 33Q146 8 123 26Q94 3 62 18Q35-6 4 10Q-22-11-54 5Z"/>
 <path fill="#fff1c6" opacity=".65" d="M4 10Q12-41 66-57Q52-17 62 18Q35-6 4 10ZM123 26Q125-29 66-57Q159-31 180 33Q146 8 123 26Z"/>
 <path stroke-width="5" d="M66-56L67-63"/></g>
 </g></g></svg>`
}
function infant() {
  return `<svg viewBox="0 0 90 120" stroke="#5f4036" stroke-width="1.6" stroke-linejoin="round">
 <path fill="#88452a" d="M9 48L4 5L14 4L29 49L68 46L74 2L83 5L81 52Z"/>
 <g class="peek"><path fill="#ffe2a2" d="M13 45Q2 2 44 1Q85 0 78 46L71 63H21Z"/>
 <circle cx="17" cy="10" r="9" fill="#ffe2a2"/><circle cx="71" cy="10" r="9" fill="#ffe2a2"/>
 <ellipse fill="#ffca98" cx="45" cy="37" rx="26" ry="23"/>
 <path fill="#442c29" d="M22 32Q27 11 48 14L64 21L53 24L50 20L42 28L39 23L34 27L35 22Z"/>
 <path class="eyes" fill="#332622" d="M31 36a2 3 0 1 0 4 0a2 3 0 1 0-4 0M56 36a2 3 0 1 0 4 0a2 3 0 1 0-4 0"/>
 <path fill="#e87f66" d="M40 44Q45 48 50 44Q46 54 40 44Z"/>
 <path stroke="#f59472" stroke-width="4" d="M24 43h6m29 0h6"/></g>
 <path fill="#437776" d="M4 53Q44 70 84 53L78 99Q45 118 12 100Z"/>
 <path fill="#f8dfa7" d="M3 51Q44 65 85 51L86 64Q44 76 3 63Z"/>
 <path fill="#ffca98" d="M12 61Q8 44 20 48Q31 49 28 63ZM60 62Q56 49 68 47Q80 47 77 61Z"/>
 <path fill="#ffe7a1" d="M44 74L49 81L57 82L51 89L53 96L44 92L36 96L38 89L31 82L40 81Z"/></svg>`
}

export function travelers(root, year, interact) {
  const people = cast.map((p) => ({ ...p, size: sizeAt(p, year) }))
  const walkers = people.filter((p) => p.size > 0)
  const actors = people.map((p, i) => {
    const button = document.createElement('button')
    button.className = p.size ? 'walker' : 'baby'
    button.dataset.style = p.prop
    button.innerHTML = p.size ? outfit(p, p.size < 0.75) : infant()
    button.style.setProperty('--coat', p.coat)
    if (year >= p.silver) button.style.setProperty('--hair', '#888489')
    button.style.setProperty('--delay', -i * 1.46 + 's')
    const wrap = document.createElement('div')
    wrap.className = 'actor'
    wrap.append(button)
    const index = walkers.indexOf(p)
    if (p.size) root.append(wrap)
    const actor = {
      ...p,
      wrap,
      button,
      index,
      pos: 0,
      goal: 0,
      wait: 1 + i * 1.5,
      reaction: 0,
    }
    button.onclick = () => {
      actor.reaction = 2.6
      for (const other of actors)
        if (other !== actor) {
          other.look = 2.8
          other.direction = actor.index > other.index ? 1 : -1
        }
      interact(p.action, button)
    }
    return actor
  })
  for (const a of actors.filter((a) => !a.size)) {
    const carrier = actors.find((c) => c.id === a.carrier)
    carrier.wrap.append(a.button)
  }
  function layout(w) {
    const n = walkers.length
    const height = Math.min(195, w * 0.28)
    const space = height * 0.59
    for (const a of actors) {
      if (!a.size) continue
      const mid = a.index - (n - 1) / 2
      const size = height * a.size * (a.height || 1)
      a.wrap.style.height = size + 'px'
      a.wrap.style.width = (size * 160) / 305 + 'px'
      a.wrap.style.left = (w < 800 ? -84 : -103) + space * mid + 'px'
      a.wrap.style.top = (a.index % 2 ? 27 : 14) + 'px'
      a.wrap.style.zIndex = String(2 + (a.index % 2))
    }
  }
  // A nearby disturbance gets the group looking in the same direction.
  function notice(direction) {
    for (const a of actors) {
      a.look = 1.25 + Math.random() * 1.3
      a.direction = direction
      if (a.size < 0.75 && a.size > 0) {
        a.goal = 0.31 * direction
        a.wait = 3
      }
    }
  }
  function tick(dt, { hour, season, weather, night, still, passing }) {
    const rain = weather.kind === 'rain'
    const cold = season === 3 || weather.temp < 7 || weather.kind === 'flurry'
    const rest = hour >= 21 || hour < 6
    root.classList.toggle('cold', cold)
    root.classList.toggle('rain', rain)
    root.classList.toggle('dark', night > 0.47)
    root.classList.toggle('windy', weather.speed > 20)
    root.classList.toggle('rest', rest)
    root.classList.toggle('warm', !cold && !rain && season === 1)
    root.style.setProperty(
      '--drift',
      Math.sin((weather.direction * Math.PI) / 180) > 0 ? -1 : 1,
    )
    for (const a of actors) {
      a.wait -= dt
      a.look = Math.max(0, (a.look || 0) - dt)
      a.reaction = Math.max(0, a.reaction - dt)
      if (a.wait <= 0) {
        const active = a.size < 0.75 && !rest && !rain
        a.wait = (active ? 2 : 4) + Math.random() * 4
        // Each has a home range to avoid crossing the next traveler's feet.
        a.goal = (Math.random() - 0.5) * (active ? 1.05 : 0.47)
        a.mood =
          active && Math.random() < 0.48
            ? 'hop'
            : hour < 10
              ? 'stretch'
              : hour < 18
                ? 'wave'
                : 'watch'
      }
      const distance = a.goal - a.pos
      const step = Math.min(
        Math.abs(distance),
        dt * (a.size < 0.75 ? 0.62 : 0.32),
      )
      const idle = rest
        ? 'watch'
        : rain
          ? 'shelter'
          : a.wait < 1.7
            ? a.mood
            : 'idle'
      const state =
        a.reaction > 0 || passing
          ? a.size < 0.75
            ? 'hop'
            : 'wave'
          : a.look
            ? 'watch'
            : !rest && !still && Math.abs(distance) > 0.002
              ? 'walk'
              : idle
      if (state === 'walk') a.pos += Math.sign(distance) * step
      a.button.classList.toggle(
        'front',
        state === 'wave' ||
          state === 'hop' ||
          state === 'stretch' ||
          (a.prop === 'bag' && !rest && state !== 'walk'),
      )
      if (a.state !== state) {
        a.state = state
        a.wrap.dataset.state = state
        a.button.dataset.state = state
      }
      if (a.size) {
        a.wrap.style.translate = `${a.pos * 100}% 0`
        a.wrap.style.setProperty(
          '--lean',
          (state === 'walk'
            ? Math.sign(distance) * -6
            : state === 'watch'
              ? a.look
                ? (a.direction || 1) * 13
                : -11
              : 0) + 'deg',
        )
      }
    }
  }
  return { layout, tick, actors, notice }
}
