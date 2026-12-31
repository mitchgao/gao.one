import { test } from 'node:test'
import assert from 'node:assert/strict'
import { conditions, formatWeather } from '../src/weather.js'
import { cast, sizeAt } from '../src/travelers.js'
import { route } from '../src/drive.js'
import { vehicle } from '../src/vehicles.js'

const reading = {
  current: {
    time: '2030-01-01T17:45',
    weather_code: 1,
    cloud_cover: 20,
    temperature_2m: 4,
    wind_speed_10m: 10,
    wind_direction_10m: 270,
    snowfall: 0,
    precipitation: 0,
  },
  daily: { sunrise: ['2030-01-01T07:00'], sunset: ['2030-01-01T16:45'] },
}
test('New York daylight, weather codes and invalid network data', () => {
  const sample = (values) =>
    conditions({ ...reading, current: { ...reading.current, ...values } })
  assert.equal(sample().sunset, 16.75)
  for (const [kind, overrides] of Object.entries({
    clear: {},
    cloud: { cloud_cover: 95 },
    rain: { weather_code: 65 },
    flurry: { snowfall: 2 },
    fog: { weather_code: 45 },
    wind: { wind_speed_10m: 30 },
  }))
    assert.equal(sample(overrides).kind, kind)
  assert.throws(() => sample({ precipitation: null }))
})
test('Weather units convert before rounding and leave simulation values unchanged', () => {
  const sample = Object.freeze({ temp: -0.4, speed: 12.4 })
  assert.deepEqual(formatWeather(sample), {
    temperature: '31°F',
    wind: '8 mph',
  })
  assert.deepEqual(formatWeather(sample, 'metric'), {
    temperature: '0°C',
    wind: '12 km/h',
  })
  assert.deepEqual(formatWeather({ temp: -40, speed: 0 }, 'imperial'), {
    temperature: '-40°F',
    wind: '0 mph',
  })
})
test('Each child grows independently and has a carrier until walking', () => {
  for (const member of cast) {
    let before = 0
    for (let year = 2026; year <= 2060; year++) {
      const size = sizeAt(member, year)
      assert.ok(size >= before)
      if (!size)
        assert.ok(
          cast.some(
            (actor) => actor.id === member.carrier && sizeAt(actor, year) > 0,
          ),
        )
      before = size
    }
  }
})
test('Both wheelbases use one projection', () => {
  const angles = ['x', 'y'].map((id) => {
    const svg = vehicle(id)
    const points = [
      ...svg.matchAll(
        /href="#(?:xWheel|aero)" transform="translate\(([\d.]+) ([\d.]+)\)/g,
      ),
    ]
    assert.equal(points.length, 2)
    const [rear, front] = points
    return (rear[2] - front[2]) / (rear[1] - front[1])
  })
  assert.ok(Math.abs(angles[1] - angles[0]) < 1e-6)
})

test('Cars travel forward through the hidden loop and return to their own bay', () => {
  let last = route(0)
  assert.equal(Math.abs(last.offset), 0)
  let wraps = 0
  for (let i = 1; i <= 1000; i++) {
    const next = route(i / 1000)
    assert.ok(next.distance >= last.distance)
    if (next.offset > last.offset) {
      wraps++
      assert.equal(next.tunnel, 1)
    }
    last = next
  }
  assert.equal(wraps, 1)
  assert.equal(last.offset, 0)
  assert.equal(last.lane, 0)
  assert.equal(last.tunnel, 0)
  assert.ok(Math.abs(route(1, true).offset) < 0.001)
})
