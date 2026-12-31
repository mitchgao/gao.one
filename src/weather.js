import { landing } from './maps/index.ts'
// Fixed public location. No device location, credentials or referrer.
const url =
  'https://api.open-meteo.com/v1/forecast?' +
  new URLSearchParams({
    latitude: landing.region.coordinates.y,
    longitude: landing.region.coordinates.x,
    timezone: landing.region.timezone,
    forecast_days: 1,
    current:
      'temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,precipitation,snowfall',
    daily: 'sunrise,sunset',
  })
const interval = 15 * 60 * 1000

// The simulation always uses °C and km/h. Round only for display.
export function formatWeather({ temp, speed }, units = 'imperial') {
  const metric = units === 'metric'
  return {
    temperature: metric
      ? `${Math.round(temp)}°C`
      : `${Math.round(temp * 1.8 + 32)}°F`,
    wind: metric
      ? `${Math.round(speed)} km/h`
      : `${Math.round(speed / 1.609344)} mph`,
  }
}

export function newYorkNow() {
  const fields = new Intl.DateTimeFormat('en-US', {
    timeZone: landing.region.timezone,
    month: 'numeric',
    year: 'numeric',
    hourCycle: 'h23',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts()
  const read = (key) => Number(fields.find((f) => f.type === key).value)
  return {
    season: Math.floor((read('month') % 12) / 3 + 3) % 4,
    year: read('year'),
    hour: read('hour') + read('minute') / 60,
  }
}
const clock = (value) => {
  const [h, m] = value.split('T')[1].split(':').map(Number)
  return h + m / 60
}
export function conditions({ current: c, daily }) {
  const code = c.weather_code
  if (
    ![
      code,
      c.temperature_2m,
      c.cloud_cover,
      c.wind_speed_10m,
      c.wind_direction_10m,
      c.precipitation,
      c.snowfall,
    ].every(Number.isFinite)
  )
    throw new Error('Incomplete weather')
  const snow = c.snowfall > 0 || [71, 73, 75, 77, 85, 86].includes(code)
  const wet = c.precipitation > 0 || code >= 51
  const kind = snow
    ? 'flurry'
    : wet
      ? 'rain'
      : code >= 45
        ? 'fog'
        : c.wind_speed_10m >= 23
          ? 'wind'
          : c.cloud_cover >= 50
            ? 'cloud'
            : 'clear'
  const sunrise = clock(daily.sunrise[0]),
    sunset = clock(daily.sunset[0])
  if (!Number.isFinite(sunrise + sunset) || sunrise >= sunset)
    throw new Error('Invalid daylight hours')
  return {
    kind,
    code,
    cover: c.cloud_cover / 100,
    speed: c.wind_speed_10m,
    direction: c.wind_direction_10m,
    temp: c.temperature_2m,
    intensity: Math.min(1, 0.38 + c.precipitation * 0.4 + c.snowfall * 0.8),
    sunrise,
    sunset,
    observed: c.time.slice(11, 16),
    stamp: Date.now(),
  }
}
export function syncWeather(update) {
  let last,
    attempt = 0,
    busy = false
  async function fetchWeather() {
    if (busy || document.hidden || Date.now() - attempt < interval) return
    attempt = Date.now()
    busy = true
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 9000)
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      })
      if (!res.ok) throw new Error('Weather unavailable')
      last = conditions(await res.json())
      update(last, 'live')
    } catch {
      if (last && Date.now() - last.stamp < interval * 4) update(last, 'cached')
      else update(null, 'offline')
    } finally {
      busy = false
      clearTimeout(timeout)
    }
  }
  fetchWeather()
  setInterval(fetchWeather, 60000)
  document.addEventListener('visibilitychange', fetchWeather)
}
export function simulate(kind) {
  const [cover, speed] = {
    clear: [0.08, 6],
    wind: [0.47, 45],
    rain: [0.98, 23],
    flurry: [0.82, 12],
  }[kind] || [0.18, 9]
  return {
    kind: kind === 'auto' ? 'clear' : kind,
    cover,
    speed,
    direction: 285,
    intensity: 0.82,
  }
}
