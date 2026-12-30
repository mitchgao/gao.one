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

export function breeze(canvas) {
  const ctx = canvas.getContext('2d')
  let w,
    h,
    frame,
    last = 0,
    night = 0
  const motes = Array.from({ length: 54 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ])
  function paint(ms) {
    frame = requestAnimationFrame(paint)
    if (ms - last < 32) return
    last = ms
    const t = ms / 1000
    ctx.clearRect(0, 0, w, h)
    for (const [x, y, z] of motes) {
      const px = ((x + t * (0.008 + 0.016 * z)) % 1) * w,
        py = (y * 0.86 + 0.09 + 0.03 * Math.sin(z * 30 + t)) * h
      ctx.save()
      ctx.translate(px, py)
      ctx.globalAlpha =
        (0.55 + 0.4 * Math.sin(x * 20 + t * 1.8)) * (night || 0.7)
      if (night > 0.2) {
        ctx.fillStyle = '#fff495'
        ctx.shadowColor = '#ffdd4b'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(0, 0, 0.7 + z * 1.6, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.rotate(t * 0.8 + x * 60)
        ctx.fillStyle = z > 0.82 ? '#d8e66a' : '#fffbd8'
        ctx.beginPath()
        ctx.ellipse(
          0,
          0,
          1 + z ** 6 * 9,
          0.9 + Math.abs(Math.sin(t * 3 + y * 160)) * z ** 4 * 3,
          0,
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }
      ctx.restore()
    }
    // A small flock crosses the sky. Each bird flaps at its own pace.
    ctx.fillStyle = '#254260'
    ctx.globalAlpha = 0.85 * (1 - night)
    for (let i = 0; i < 5; i++) {
      const x =
        (((t * 0.014 + 0.26) % 1.28) - 0.08) * w + [0, 27, -32, -53, 58][i]
      const y =
        h * (0.31 + 0.025 * Math.sin(t * 0.45 + i * 0.35)) +
        [0, 12, 14, 31, 23][i]
      const dy = 5 * Math.sin(t * 3 + i * 8)
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(0.65 + i * 0.08, 0.75)
      ctx.beginPath()
      ctx.moveTo(-12, dy)
      ctx.quadraticCurveTo(-5, dy - 1, 0, 1)
      ctx.quadraticCurveTo(6, dy - 3, 13, dy - 1)
      ctx.quadraticCurveTo(5, dy, 0, 4)
      ctx.quadraticCurveTo(-6, dy + 1, -12, dy)
      ctx.fill()
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }
  return {
    resize(width, height) {
      w = width
      h = height
      const scale = Math.min(devicePixelRatio, 2)
      canvas.width = w * scale
      canvas.height = h * scale
      ctx.scale(scale, scale)
    },
    enable(active) {
      cancelAnimationFrame(frame)
      if (active) frame = requestAnimationFrame(paint)
      else ctx.clearRect(0, 0, w, h)
    },
    dusk(value) {
      night = value
    },
  }
}

export function flyPlane(still) {
  const glider = document.createElement('div')
  glider.style.cssText =
    'position:fixed;pointer-events:none;left:0;top:0;filter:drop-shadow(0 4px 4px #13436c40)'
  glider.innerHTML =
    '<svg width="88" height="56" viewBox="0 0 88 56"><path fill="#afc4df" d="M15 25L27 53L84 3Z"/><path fill="#fffbed" d="M0 8L84 3L15 25ZM23 32L84 3L45 50Z"/><path fill="#7685aa" d="M23 32L27 53L33 40Z"/></svg>'
  document.body.append(glider)
  const trail = still
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { transform: 'translate(-12vw,65vh) rotate(-20deg) scale(1.7)' },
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
