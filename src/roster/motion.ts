// SVG coordinates increase downward. Rotations start from the hanging limb.
const radians = Math.PI / 180
const unit = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => unit(v) ** 2 * (3 - 2 * unit(v))
const mix = (a: number, b: number, u: number) => a + (b - a) * u

// Two equal links. Choose the forward knee solution and keep the sole level
// independently of shin angle. Limit extension at the ends of a stride.
export function solveLeg(dx: number, dy: number) {
  const angle = -Math.atan2(dx, dy) / radians
  const bend = Math.acos(unit(Math.hypot(dx, dy) / 106)) / radians
  return { thigh: angle - bend, shin: 2 * bend, ankle: -angle - bend }
}
export type Frame = {
  dt: number
  scale: number
  speed: number
  height: number
  velocity: number
  crouch: boolean
  glide: boolean
  still: boolean
  mood: string
  look: number
  cast: number
}
const profiles = {
  pilot: {
    stride: 245,
    lift: 32,
    lean: 10,
    reach: 44,
    tuck: 61,
    bounce: 8,
    pace: 2.5,
  },
  runner: {
    stride: 210,
    lift: 56,
    lean: 19,
    reach: 66,
    tuck: 92,
    bounce: 16,
    pace: 3.8,
  },
  dreamer: {
    stride: 225,
    lift: 36,
    lean: 6,
    reach: 33,
    tuck: 53,
    bounce: 7,
    pace: 2.1,
  },
  star: {
    stride: 180,
    lift: 46,
    lean: 12,
    reach: 74,
    tuck: 77,
    bounce: 19,
    pace: 3.2,
  },
}
export function motion(id: string, offset: number) {
  const profile = profiles[id as keyof typeof profiles] ?? profiles.pilot
  let clock = offset,
    cycle = 0,
    run = 0,
    air = 0,
    landing = 0,
    impact = 0
  let wasUp = false,
    lastVy = 0,
    duck = 0,
    turn = 0,
    greeting = 0,
    gaze = 0
  return (f: Frame) => {
    const up = f.height > 0
    const rebound = up && wasUp && f.velocity > lastVy + 180
    const dt = f.still ? 0 : Math.min(0.08, f.dt)
    clock += dt
    if ((up && !wasUp) || rebound) {
      air = 0
      landing = 0
      turn = rebound && id === 'runner' ? 1 : 0
    }
    if (!up && wasUp) {
      landing = 0.22
      impact = unit(-lastVy / 620)
      turn = 0
    }
    if (up) air += dt
    else landing = Math.max(0, landing - dt)
    wasUp = up
    lastVy = f.velocity
    const speed = Math.abs(f.speed)
    const moving = speed > 5
    // A shorter walker needs a faster cadence. At sprint speed allow a
    // longer flight phase between contacts instead of spinning the legs.
    const stride = Math.max(profile.stride, speed / (f.scale * 3.3))
    if (!up) cycle = (cycle + (speed * dt) / (stride * f.scale)) % 1
    const amount = f.still ? 1 : 1 - Math.exp(-dt * 24)
    run = mix(run, moving ? unit(speed / 180) : 0, amount)
    duck = mix(duck, f.crouch ? 1 : 0, amount)
    const windup = !f.still && up && !turn && air < 0.1 && f.velocity > 0
    const spring = windup ? Math.sin((Math.PI * air) / 0.1) : 0
    const land =
      landing > 0 && !f.still
        ? Math.sin(Math.PI * (landing / 0.22) ** 2) * (0.4 + 0.6 * impact)
        : 0
    const load = Math.max(duck, land, spring)
    const launch = f.still || turn ? 1 : smooth((air - 0.038) / 0.09)
    const rise = smooth((f.velocity - 30) / 390)
    const fall = smooth((-f.velocity - 40) / 410)
    const glide = f.glide && up && f.velocity < 0
    const approach = f.velocity < 0 ? smooth(f.height / 65) : 1
    const fly = up ? launch * approach : 0
    greeting = mix(
      greeting,
      f.mood === 'wave' || f.mood === 'stretch' ? 1 : 0,
      amount * 0.55,
    )
    gaze = mix(gaze, f.look, amount * 0.4)
    const state = up
      ? windup
        ? 'takeoff'
        : glide
          ? 'glide'
          : f.velocity > 100
            ? 'rise'
            : f.velocity < -100
              ? 'fall'
              : 'apex'
      : f.crouch
        ? 'crouch'
        : landing > 0 && !f.still
          ? 'land'
          : moving
            ? 'walk'
            : f.cast > 0
              ? 'cast'
              : f.mood
    const phase = cycle * 2 * Math.PI
    const breath = f.still ? 0 : Math.sin(clock * profile.pace)
    const rest = (1 - run) * (1 - fly)
    const swing = f.still ? 0 : Math.cos(phase + 0.42)
    const bob = profile.bounce * Math.cos(phase * 2) * 0.5
    const bounce =
      f.mood === 'hop' && !f.still
        ? Math.max(0, Math.sin(clock * 7)) * 16 * rest
        : 0
    const hipY =
      180 +
      rest * breath * 0.65 +
      load * 38 +
      run * (bob + 9) * (1 - fly) -
      bounce
    const hipX = 80 - load * 16
    const lean =
      rest * breath * 2 +
      profile.lean * run * (1 - fly) +
      load * 23 +
      fly * (glide ? 19 : rise * -8 + fall * 11)
    const legs = []
    const arms = []
    for (const side of [1, -1]) {
      // The supporting foot sweeps back at ground speed, the returning foot
      // traces an elevated arc before heel strike.
      const t = (cycle + (side === 1 ? 0 : 0.5)) % 1
      const support = Math.min(0.38, 96 / stride)
      const u = unit((t - support) / (1 - support))
      const x = t < support ? 0.5 - t / support : smooth(u) - 0.5
      const step = Math.sin(u * Math.PI) ** 2
      const hip = hipX + side * 14
      const groundX = 80 + side * 22 + run * (x * stride * support - side * 14)
      const groundY = 285 - step * run * profile.lift - bounce
      const knee = profile.tuck * (1 - 0.55 * fall)
      const tuck = glide ? 0.5 : 1
      const footX = side === 1 ? 31 + rise * 14 + fall * 5 : -43 - rise * 19
      const footY =
        side === 1
          ? 99 - knee * tuck
          : 95 - (glide ? 34 : 55 * (1 - fall) + rise * 15)
      const joint = solveLeg(
        mix(groundX - hip, footX, fly),
        mix(groundY - hipY, footY, fly),
      )
      const toe =
        run * step * 32 * (1 - fly) +
        fly * (side === 1 ? rise * 18 : 40 * (1 - fall))
      legs.push({ x: hip, y: hipY, ...joint, ankle: joint.ankle + toe })

      const greet = side === 1 || f.mood === 'stretch' ? greeting : 0
      const idle = -side * mix(13 + breath * 4, 112 + breath * 10, greet)
      const drive = side * swing * profile.reach + 25
      const spread = glide
        ? 88
        : id === 'star'
          ? 128 - fall * 38
          : id === 'dreamer'
            ? 80 + rise * 14 + side * 12
            : side === 1
              ? 115 + rise * 16 - 42 * fall
              : 58 + fall * 33
      const cast = f.cast > 0 ? Math.sin(Math.PI * unit(f.cast / 0.65)) : 0
      const castAngle =
        id === 'dreamer'
          ? -side * 72
          : id === 'star'
            ? -side * 130
            : side === 1
              ? id === 'runner'
                ? -135
                : -94
              : 53
      const shoulder = mix(mix(idle, drive, run), -side * spread, fly)
      const elbow = mix(mix(-13, -side * 36, greet), -65, run)
      arms.push({
        shoulder: mix(mix(shoulder, 55, load), castAngle, cast),
        elbow: mix(elbow, side === 1 ? -23 : -12, fly) - cast * 16,
      })
    }
    return {
      state,
      legs,
      arms,
      hipX,
      hipY,
      lean,
      lift: f.height * (windup ? smooth((air - 0.035) / 0.065) : 1),
      spin: turn && !f.still ? 360 * smooth(air / 0.48) : 0,
      head:
        -lean * 0.48 +
        gaze * 9 +
        rest * breath * 3 +
        fly * (fall * 12 - rise * 12),
      trail: run * 14 + breath * 5 + fly * (fall * 42 - rise * 32),
    }
  }
}
