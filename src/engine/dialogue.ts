export type Line = readonly [string, string]
export type Script = Record<string, Record<string, readonly Line[]>>
export function dialogue(script: Script, random = Math.random) {
  const previous = new Map<string, Line>()
  return (id: string, event: string) => {
    const pool = script[id]?.[event] ?? script[id]?.talk
    if (!pool?.length) return
    const choices =
      pool.length > 1 ? pool.filter((line) => line !== previous.get(id)) : pool
    const next = choices[Math.floor(random() * choices.length)]
    previous.set(id, next)
    return next
  }
}

export function contextEvent({
  x,
  garage,
  weather,
  night,
  hour,
}: {
  x: number
  garage: number
  weather: string
  night: number
  hour: number
}) {
  if (Math.abs(x - garage) < 310) return 'car'
  if (weather === 'flurry') return 'snow'
  if (weather === 'rain') return 'rain'
  if (night > 0.4) return 'night'
  return hour < 10 ? 'morning' : 'talk'
}
