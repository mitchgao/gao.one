import {
  CanvasTexture,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Mesh,
  ShaderMaterial,
  WebGLRenderer,
  RepeatWrapping,
  DataTexture,
  RedFormat,
  LinearFilter,
} from 'three'
import fragmentShader from './sky.frag?raw'
import { manhattan, span, height } from './manhattan'
import { sites, skylineZoom } from './landmarks'
import { Brush, Frame, random, surface, clamp } from './brush'

// Shrink both axes together so the three central landmarks fit beside
// the house in portrait. In the tour, center the selected landmark instead.
function projection(f: Frame) {
  const tour = f.skyline !== null
  const cityScale = tour ? skylineZoom(f.height) : clamp(f.width / 994, 0.69, 1)
  const cityOffset =
    f.skyline === null
      ? (1 - cityScale) * 135 - f.camera * f.parallax
      : -f.skyline * cityScale
  return { cityScale, cityOffset }
}

// The two renderers share the same daylight, atmospheric veil and window schedule.
// Multiply the material first, then add air between the viewer and the far bank.
function cityLight({ hour, night, gold, sun, weather }: Frame) {
  const { kind, cover } = weather
  const rain = kind === 'rain',
    snow = kind === 'flurry',
    fog = kind === 'fog'
  const blend = (a: number[], b: number[], t: number) =>
    a.map((v, i) => v + (b[i] - v) * t)
  const dawn = hour < 12
  const lowSun = Math.pow(Math.abs(sun * 2 - 1), 2)
  const warm = Math.max(gold, lowSun * 0.76) * (1 - 0.78 * cover)
  const cloud = rain
    ? [0.68, 0.73, 0.82]
    : snow
      ? [0.91, 0.92, 0.96]
      : [0.85, 0.85, 0.91]
  const daylight = blend([1, 0.99, 0.94], cloud, cover)
  const tint = blend(daylight, dawn ? [1, 0.78, 0.73] : [1, 0.64, 0.49], warm)
  const gain = blend(tint, [0.19, 0.21, 0.37], night)
  const haze = blend(
    [1, 0.9, 0.72],
    dawn ? [1, 0.68, 0.59] : [1, 0.46, 0.25],
    warm,
  )
  const air = blend(
    blend(haze, snow ? [0.92, 0.94, 1] : [0.72, 0.74, 0.78], cover),
    [0.16, 0.13, 0.34],
    night,
  )
  const veil =
    (fog
      ? 0.55
      : snow
        ? 0.27
        : rain
          ? 0.16
          : 0.05 + 0.1 * cover + 0.23 * warm) *
    (1 - 0.65 * night)
  const windowLight = Math.min(
    1,
    night + 0.36 * gold + 0.28 * cover * cover + (rain ? 0.12 : 0),
  )
  return { gain, air, veil, windowLight }
}

export function sky(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
  const [city, lights] = manhattan(
    Math.min(
      gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) / span : 2,
      2,
      Math.max(1.25, (innerHeight * devicePixelRatio) / 900),
    ),
  )
  if (!gl) return fallback(canvas, city, lights)
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: false })
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const scene = new Scene()
  const r = random(59)
  const noiseMap = new DataTexture(
    Uint8Array.from({ length: 65536 }, () => r() * 256),
    256,
    256,
    RedFormat,
  )
  noiseMap.wrapS = noiseMap.wrapT = RepeatWrapping
  noiseMap.magFilter = noiseMap.minFilter = LinearFilter
  noiseMap.needsUpdate = true
  function panorama(source: HTMLCanvasElement) {
    const texture = new CanvasTexture(source)
    texture.wrapS = RepeatWrapping
    return texture
  }
  const uniforms: Record<string, { value: unknown }> = {
    skyline: { value: panorama(city) },
    windows: { value: panorama(lights) },
    noiseMap: { value: noiseMap },
  }
  const material = new ShaderMaterial({
    vertexShader:
      'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
  })
  scene.add(new Mesh(new PlaneGeometry(2, 2), material))
  const skyInterval = matchMedia('(pointer: coarse)').matches
    ? 1 / 20 - 0.001
    : 1 / 30
  let last = -10
  return (f: Frame, force: boolean) => {
    // Slow cloud drift and water need fewer full-screen shader passes on touch screens.
    if (!force && f.time - last < skyInterval) return
    last = f.time
    const w = Math.round(f.width * f.pixel),
      h = Math.round(f.height * f.pixel)
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false)
    const params = {
      ...cityLight(f),
      size: [f.width, f.height],
      horizon: f.baseline - 255,
      ...projection(f),
      empireX: sites.empire[0],
      tour: f.skyline !== null,
      t: f.time,
      phase: f.phase,
      night: f.night,
      gold: f.gold,
      cover: f.weather.cover,
      fog: Number(f.weather.kind === 'fog'),
      solar: f.sun,
      drift: f.wind,
    }
    for (const [name, value] of Object.entries(params)) {
      if (!uniforms[name]) uniforms[name] = { value }
      else uniforms[name].value = value
    }
    renderer.render(scene, camera)
  }
}

// Canvas path for devices without WebGL2.
function fallback(
  canvas: HTMLCanvasElement,
  city: HTMLCanvasElement,
  lights: HTMLCanvasElement,
) {
  const c = canvas.getContext('2d')!,
    b = new Brush(c)
  const tile = surface(city.width, city.height, 1)
  const rgb = (values: number[]) =>
    'rgb(' + values.map((n) => Math.round(255 * n)).join(',') + ')'
  let previous = ''
  function tintTile({ gain, air, veil }: ReturnType<typeof cityLight>) {
    const light = rgb(gain),
      fog = rgb(air),
      key = [light, fog, veil.toFixed(2)].join()
    if (key === previous) return
    previous = key
    tile.save()
    tile.globalCompositeOperation = 'copy'
    tile.drawImage(city, 0, 0)
    tile.globalCompositeOperation = 'multiply'
    tile.fillStyle = light
    tile.fillRect(0, 0, city.width, city.height)
    tile.globalCompositeOperation = 'source-over'
    tile.fillStyle = fog
    tile.globalAlpha = veil
    tile.fillRect(0, 0, city.width, city.height)
    tile.globalAlpha = 1
    tile.globalCompositeOperation = 'destination-in'
    tile.drawImage(city, 0, 0)
    tile.restore()
  }
  return (f: Frame) => {
    const { width: w, height: h, baseline, pixel, night } = f,
      y = baseline - 255
    if (
      canvas.width !== Math.round(w * pixel) ||
      canvas.height !== Math.round(h * pixel)
    ) {
      canvas.width = Math.round(w * pixel)
      canvas.height = Math.round(h * pixel)
    }
    c.setTransform(pixel, 0, 0, pixel, 0, 0)
    b.rect(0, 0, w, y, b.grad(0, 0, 0, y, '#197acc', '#a6eeff', '#fff8ca'))
    b.rect(0, y, w, h - y, b.grad(0, y, 0, 290, '#a0eafa', '#146fae'))
    c.globalAlpha = f.gold * 0.9
    b.rect(0, 0, w, h, b.grad(0, 0, 0, y, '#814a97', '#ff9984', '#ffce7a'))
    c.globalAlpha = night * 0.86
    b.rect(0, 0, w, h, b.grad(0, 0, 0, y, '#030e33', '#1b2c62'))
    c.globalAlpha = 1
    const r = random(403)
    c.save()
    c.beginPath()
    c.rect(0, 0, w, y)
    c.clip()
    const ox = w / 2 + (f.sun - 0.72) * w * 0.81,
      oy = y * (1 - 0.76 * Math.sin(f.sun * Math.PI))
    c.globalAlpha = 1 - f.weather.cover * 0.85
    b.glow(ox, oy, 104, '#fff59ac7')
    b.oval(ox, oy, 31, 31, '#ffffda')
    c.globalAlpha = 1
    for (let i = 0; i < 7 + f.weather.cover * 14; i++) {
      const x =
        (((w + 500) * r() + f.wind + 2000 * (w + 500)) % (w + 500)) - 250
      const base = y * r()
      const cloud = b.grad(
        0,
        base - 55,
        0,
        100,
        ...(night > 0.5 ? ['#6683be', '#233961'] : ['#fffef4', '#9dcbea']),
      )
      for (let j = 0; j < 9; j++)
        b.oval(x + j * 23, base, 31 + 38 * r(), 12 + r() * 43, cloud)
    }
    c.restore()
    const lighting = cityLight(f)
    tintTile(lighting)
    const { cityScale, cityOffset } = projection(f)
    const sw = span * cityScale,
      sh = height * cityScale
    // Adjacent tiles share the exact same device-pixel boundary.
    const edge = (i: number) =>
      Math.round((w / 2 + (i - 0.5) * sw + cityOffset) * pixel) / pixel
    for (let i = -1; i < 2; i++) {
      const x = edge(i),
        right = edge(i + 1)
      if (x > w || right < 0) continue
      const width = right - x
      c.save()
      c.drawImage(tile.canvas, x, y - sh, width, sh)
      c.globalAlpha = lighting.windowLight ** 2
      c.drawImage(lights, x, y - sh, width, sh)
      c.translate(0, y)
      c.scale(1, -0.46)
      c.globalAlpha = 0.28
      c.drawImage(tile.canvas, x, -sh, width, sh)
      c.globalAlpha = lighting.windowLight ** 2 * 0.45
      c.drawImage(lights, x, -sh, width, sh)
      c.restore()
    }
    c.globalAlpha = 1
    for (let i = 0; i < 280; i++)
      b.rect(
        (r() * w + f.time * 7) % w,
        y + 240 * r(),
        20 * r(),
        1.4,
        '#fffee181',
      )
  }
}
