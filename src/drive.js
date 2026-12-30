// The two ends of the path connect under the trees. Keep wheel travel
// continuous while the camera crosses from the meadow to the forest.
const loopLength = 4800
const duration = 15
const clamp = (n) => Math.max(0, Math.min(1, n))
export function route(progress, reduced = false) {
  const t = clamp(progress)
  if (reduced) {
    const distance = 104 * Math.sin(Math.PI * t) ** 2
    return { offset: -distance, distance, lane: 0, tunnel: 0 }
  }
  const distance = (loopLength * (1 - Math.cos(Math.PI * t))) / 2
  const crossing = distance - 3080
  const tunnel = clamp(1.22 - Math.abs(crossing) / 240)
  return {
    offset: (crossing > 0 ? loopLength : 0) - distance,
    distance,
    tunnel,
    lane: clamp(Math.min(distance, loopLength - distance) / 360),
  }
}

export function roadTrip(stage, doors) {
  const shade = stage.querySelector('#tunnel')
  let ride = null
  function park() {
    if (!ride) return
    ride.el.style.removeProperty('transform')
    ride.el.classList.remove('driving')
    ride.rim.removeAttribute('transform')
    shade.style.opacity = '0'
    stage.classList.remove('touring')
    ride = null
  }
  return {
    get active() {
      return !!ride
    },
    get flight() {
      if (!ride || ride.reduced) return 0
      return clamp(Math.min(ride.seconds, duration - ride.seconds) / 0.85)
    },
    start(el, still) {
      if (ride) return
      doors.close()
      stage.classList.add('touring')
      el.classList.add('driving')
      const small = el.classList.contains('y')
      ride = {
        el,
        rim: el.querySelector('.spokes'),
        seconds: 0,
        small,
        reduced: still,
      }
    },
    park,
    step(dt, scale) {
      if (!ride || !doors.closed) return 0
      ride.seconds += dt
      const { small, reduced } = ride
      const t = ride.seconds / (reduced ? 2.4 : duration)
      const { offset, distance, tunnel, lane } = route(t, reduced)
      const depth = small ? 0.87 : 1
      const radius = scale * depth * (small ? 87 : 93)
      const lift = lane * (small ? 51 * scale + 6 : 6)
      const bob = Math.sin(distance / 31) * lane * 1.2
      ride.el.style.transform = `translate3d(${offset}px,${lift + bob}px,0)`
      ride.rim.setAttribute(
        'transform',
        `rotate(${(((-distance / radius) * 180) / Math.PI) % 360})`,
      )
      shade.style.opacity = String(tunnel)
      if (t >= 1) park()
      // Start with the two bays in view, then leave room in front of the car.
      return offset + lane * ((small ? -303 : 225) * scale - 62)
    },
  }
}
