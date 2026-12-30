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
import { Brush, Frame, random } from './brush'

// Keep Liberty and One WTC in the open water view beside the cottage on phones.
const cityOffset = (f: Frame) =>
  Math.max(0, 1050 - f.width) * 0.4 - f.camera * 0.23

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
  const uniforms: Record<string, { value: unknown }> = {
    skyline: { value: new CanvasTexture(city) },
    windows: { value: new CanvasTexture(lights) },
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
  let last = -10
  return (f: Frame, force: boolean) => {
    if (!force && f.time - last < 1 / 30) return
    last = f.time
    const w = Math.round(f.width * f.pixel),
      h = Math.round(f.height * f.pixel)
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false)
    const params = {
      size: [f.width, f.height],
      horizon: f.baseline - 255,
      cityOffset: cityOffset(f),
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
    for (let i = -1; i < 2; i++) {
      const x = w / 2 - span / 2 + i * span + cityOffset(f)
      c.drawImage(city, x, y - height, span, height)
      c.save()
      c.translate(0, y)
      c.scale(1, -0.46)
      c.globalAlpha = 0.28
      c.drawImage(city, x, -height, span, height)
      c.globalAlpha = night * 0.45
      c.drawImage(lights, x, -height, span, height)
      c.restore()
    }
    c.globalAlpha = night * 0.67
    b.rect(0, 0, w, y, b.grad(0, 0, 0, y, '#06144300', '#061443cc', '#061443'))
    c.globalAlpha = night
    for (let i = -1; i < 2; i++)
      c.drawImage(
        lights,
        w / 2 - span / 2 + i * span + cityOffset(f),
        y - height,
        span,
        height,
      )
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
