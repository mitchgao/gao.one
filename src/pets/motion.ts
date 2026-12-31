export const pets = {
  bird: ['Bird', '小鸟'],
  dog: ['Dog', '小狗'],
  cat: ['Cat', '小猫'],
} as const
export type Species = keyof typeof pets
export function species(id: unknown): Species {
  return typeof id === 'string' && Object.hasOwn(pets, id)
    ? (id as Species)
    : 'bird'
}

// On the Hudson the path is level. Follow the owner's ground position only.
// Ground pets trail behind, the bird scouts ahead. Only distant warps snap.
export function follower(kind: Species) {
  let x = NaN,
    facing = 1,
    clock = 0,
    phase = 0,
    chasing = false
  const bird = kind === 'bird',
    cat = kind === 'cat'
  const offset = bird ? 84 : cat ? -112 : -94
  return (dt: number, ownerX: number, direction: number, still = false) => {
    const goal = ownerX + direction * offset
    const reset = still || !Number.isFinite(x) || Math.abs(goal - x) > 750
    if (reset) {
      x = goal
      facing = direction
      chasing = false
    }
    clock += still ? 0 : dt
    const gap = goal - x
    if (!cat || Math.abs(gap) > 115) chasing = true
    if (cat && Math.abs(gap) < 12) chasing = false
    const speed = cat ? 650 : bird ? 690 : 590
    const distance = chasing
      ? Math.sign(gap) *
        Math.min(
          speed * dt,
          Math.abs(gap) * (1 - Math.exp(-dt * (cat ? 9 : bird ? 5 : 8))),
        )
      : 0
    x += distance
    const pace = dt > 0 ? Math.min(1, Math.abs(distance) / (dt * 240)) : 0
    if (pace > 0.12) facing = Math.sign(distance)
    else if (!bird && Math.abs(ownerX - x) > 12) facing = Math.sign(ownerX - x)
    else if (bird) facing = direction
    phase += Math.abs(distance) * (cat ? 0.056 : 0.072)
    return {
      kind,
      x,
      facing,
      clock: still ? 0 : clock,
      phase: still ? 0 : phase,
      pace,
      height: bird
        ? 246 +
          (still ? 0 : 9 * Math.sin(clock * 2.5) + 4 * Math.sin(clock * 4.1))
        : 0,
    }
  }
}
export type Pose = ReturnType<ReturnType<typeof follower>>
