// Procedural wind, water and birds. Audio starts only on an explicit click.
let audio
export async function toggleRiver() {
  if (!audio) {
    audio = new AudioContext()
    const noise = audio.createBuffer(1, audio.sampleRate * 6, audio.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const surf = audio.createBufferSource(),
      low = audio.createBiquadFilter(),
      volume = audio.createGain()
    surf.buffer = noise
    surf.loop = true
    low.frequency.value = 650
    volume.gain.value = 0.11
    const tide = audio.createOscillator(),
      depth = audio.createGain()
    tide.frequency.value = 0.15
    depth.gain.value = 0.07
    tide.connect(depth).connect(volume.gain)
    surf.connect(low).connect(volume).connect(audio.destination)
    surf.start()
    tide.start()
    setInterval(() => {
      if (audio.state !== 'running' || document.hidden) return
      const bird = audio.createOscillator(),
        level = audio.createGain()
      const t = audio.currentTime
      bird.frequency.setValueAtTime(2400 + Math.random() * 600, t)
      bird.frequency.exponentialRampToValueAtTime(3700, t + 0.085)
      bird.frequency.exponentialRampToValueAtTime(2000, t + 0.25)
      level.gain.setValueAtTime(0, t)
      level.gain.linearRampToValueAtTime(0.008, t + 0.05)
      level.gain.exponentialRampToValueAtTime(0.00001, t + 0.25)
      bird.connect(level).connect(audio.destination)
      bird.start(t)
      bird.stop(t + 0.27)
    }, 4750)
  } else if (audio.state === 'running') {
    await audio.suspend()
    return false
  }
  await audio.resume()
  return true
}

export function flyPlane(still, origin) {
  const glider = document.createElement('div')
  glider.style.cssText =
    'position:fixed;pointer-events:none;left:0;top:0;filter:drop-shadow(0 4px 4px #13436c40)'
  glider.innerHTML =
    '<svg width="88" height="56" viewBox="0 0 88 56"><path fill="#afc4df" d="M15 25L27 53L84 3Z"/><path fill="#fffbed" d="M0 8L84 3L15 25ZM23 32L84 3L45 50Z"/><path fill="#7685aa" d="M23 32L27 53L33 40Z"/></svg>'
  document.body.append(glider)
  const start = origin.getBoundingClientRect()
  const trail = still
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        {
          transform:
            'translate(' +
            start.x +
            'px,' +
            (start.y + start.height * 0.3) +
            'px) rotate(-25deg) scale(.5)',
        },
        { transform: 'translate(44vw,30vh) rotate(3deg) scale(1)' },
        { transform: 'translate(72vw,41vh) rotate(36deg) scale(.6)' },
        { transform: 'translate(104vw,13vh) rotate(-20deg) scale(.3)' },
      ]
  if (still) glider.style.cssText += ';top:43%;left:45%'
  glider.animate(trail, {
    duration: still ? 1200 : 3500,
    easing: 'ease-in-out',
  }).onfinish = () => glider.remove()
}

export function atmosphere(canvas) {
  const ctx = canvas.getContext('2d')
  const dots = Array.from({ length: 310 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ])
  const loops = (x) => x - Math.floor(x)
  let w,
    h,
    clock = 0,
    drift = 0
  function resize(width, height) {
    w = width
    h = height
    const d = Math.min(devicePixelRatio, 2)
    canvas.width = w * d
    canvas.height = h * d
    ctx.scale(d, d)
  }
  function draw(dt, { weather, season, night, still, close }) {
    clock += dt
    const { kind, speed, direction, intensity } = weather
    drift -= dt * speed * 0.0013 * Math.sin((direction * Math.PI) / 180)
    const rain = kind === 'rain',
      snow = kind === 'flurry'
    const t = clock,
      count =
        rain || snow
          ? Math.min(300, Math.max(40, (w * h) / 2560)) * intensity
          : season === 3
            ? 23
            : 54
    ctx.clearRect(0, 0, w, h)
    for (let i = 0; i < count; i++) {
      const [a, b, z] = dots[i]
      const x =
        loops(a + drift * (0.3 + 0.6 * z) + 0.01 * Math.sin(t + b * 12)) * w
      const y =
        loops(b + t * (rain ? 1.6 : snow ? 0.12 : 0.02) * (0.42 + z)) * h
      ctx.globalAlpha = 0.26 + 0.58 * z
      if (rain) {
        ctx.strokeStyle = '#dbeaff'
        ctx.lineWidth = 0.6 + 0.72 * z
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(
          x + Math.sin((direction * Math.PI) / 180) * speed * 0.22,
          y - 12 - 10 * z,
        )
        ctx.stroke()
      } else if (snow) {
        ctx.fillStyle = '#fffffc'
        ctx.beginPath()
        ctx.arc(x, y, 0.6 + z * z * 3, 0, 7)
        ctx.fill()
      } else if (night > 0.42 || season === 1 || season === 3) {
        ctx.fillStyle = night > 0.42 ? '#fff397' : '#fffde3'
        ctx.globalAlpha *= 0.58 + 0.42 * Math.sin(2 * t + i)
        ctx.shadowColor = '#ffce4d'
        ctx.shadowBlur = night * 10
        ctx.beginPath()
        ctx.arc(x, y, 1 + z * 1.7, 0, 7)
        ctx.fill()
        ctx.shadowBlur = 0
      } else {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(t + i)
        ctx.fillStyle =
          season === 0 ? '#ffd5e3' : z > 0.5 ? '#ffad2d' : '#b94822'
        ctx.beginPath()
        ctx.ellipse(
          0,
          0,
          1 + z * 8,
          1 + Math.abs(Math.sin(t * 3 + i)) * z * 3,
          0,
          0,
          7,
        )
        ctx.fill()
        ctx.restore()
      }
    }
    if (!rain && !snow && !still) {
      ctx.globalAlpha = (1 - night) * (1 - close) * 0.85
      ctx.fillStyle = '#254262'
      for (let i = 0; i < 5; i++) {
        const x = (loops(t * 0.024 + 0.28) * 1.28 - 0.08) * w + (i - 2) * 31
        const y =
          h * (0.29 + Math.sin(t * 0.5 + i * 0.13) * 0.024) +
          [6, -3, -22, 0, 17][i]
        const flap = Math.sin(t * 4 + i * 7) * 5
        ctx.beginPath()
        ctx.moveTo(x - 11, y + flap)
        ctx.quadraticCurveTo(x - 4, y - 1, x, y + 1)
        ctx.quadraticCurveTo(x + 5, y - 2, x + 11, y + flap)
        ctx.quadraticCurveTo(x + 4, y, x, y + 4)
        ctx.quadraticCurveTo(x - 5, y, x - 11, y + flap)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }
  return { draw, resize }
}

const charms = {
  lantern:
    '<path fill="#ffc954" stroke="#a14623" d="M6 3Q26-4 46 4L41 47H11Z"/><path fill="#ff872b" d="M6 5L19 4L20 44H12ZM46 5L34 4L32 44H41Z"/><path fill="#fff6ad" d="M21 43Q16 33 27 20Q36 37 31 43Z"/><ellipse fill="#a84a24" cx="26" cy="46" rx="15" ry="3"/>',
  kite: '<path stroke="#fcf5d9" fill="none" d="M26 38q-19 14-11 39t-8 34"/><path fill="#dd4835" d="M5 17L26 1L46 17L26 46Z"/><path fill="#ffda65" d="M5 17L26 1V17H46L26 46V17Z"/><path fill="#e66535" d="M9 57L22 63L21 55L10 64ZM10 89L25 84L26 92L11 82Z"/>',
  bloom:
    '<path fill="#ffcd58" stroke="#af462e" stroke-width="2" d="M26 23Q-4-14 6 20L16 29Q2 39 15 43L26 32Q43 55 44 34L36 29Q63-14 26 23Z"/>',
  spark:
    '<path fill="#fffacb" stroke="#ffb53d" stroke-width="2" d="M26 1L32 20L51 26L32 32L26 51L20 32L1 26L20 20Z"/>',
}
export function magic(kind, origin, still) {
  const lamp = kind === 'lantern',
    kite = kind === 'kite'
  const r = origin.getBoundingClientRect()
  for (let i = 0; i < (still ? 1 : lamp ? 25 : kite ? 1 : 8); i++) {
    const element = document.createElement('div')
    element.className = 'magic ' + kind
    element.innerHTML = `<svg viewBox="0 0 52 52">${charms[kind]}</svg>`
    const x = lamp ? Math.random() * innerWidth : r.left + r.width * 0.5
    const y = lamp ? innerHeight + 60 : r.top + r.height * 0.28
    element.style.left = x + 'px'
    element.style.top = (still ? innerHeight * 0.45 : y) + 'px'
    document.body.append(element)
    const dx = lamp
      ? Math.random() * 120 - 60
      : kite
        ? innerWidth * 0.18
        : Math.random() * 220 - 110
    const end = lamp
      ? -innerHeight - 150
      : kite
        ? -innerHeight * 0.43
        : -65 - Math.random() * 190
    const pose = (x, y, s, a) => ({
      transform: `translate(${x}px,${y}px) scale(${s}) rotate(${a}deg)`,
    })
    element.animate(
      still
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { ...pose(0, 0, 0.2, 0), opacity: 0 },
            { ...pose(dx * 0.3, end * 0.21, 1, -15), opacity: 1, offset: 0.2 },
            { ...pose(dx, end * 0.8, 0.85, 12), opacity: 1, offset: 0.77 },
            { ...pose(dx * 0.6, end, 0.56, -8), opacity: 0 },
          ],
      {
        duration: still
          ? 900
          : lamp
            ? 6300 + i * 121
            : kite
              ? 4800
              : 2300 + i * 170,
        delay: still ? 0 : i * (lamp ? 128 : 50),
        fill: 'both',
      },
    ).onfinish = () => element.remove()
  }
}
