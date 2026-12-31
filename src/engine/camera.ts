export function viewport(width: number, height: number, dpr: number) {
  // Portrait screens reserve the bottom of the stage for the touch keys, so
  // lift the base above them and tighten the frame a little instead of
  // crowding the family and the buttons into the same corner. The floor keeps
  // very short screens clear of the header buttons.
  const tall = height > width && height >= 420
  const scale = Math.min(
    height / (tall ? 870 : 900),
    width / (tall ? 660 : 675),
  )
  const w = width / scale,
    h = height / scale
  return {
    scale,
    width: w,
    height: h,
    baseline: h * (tall ? 0.74 : 0.81),
    pixel: Math.min(3, scale * dpr, Math.sqrt(9000000 / (w * h))),
  }
}
export function follow(
  camera: number,
  target: number,
  dt: number,
  still: boolean,
  rate = 6,
) {
  return still || Math.abs(camera - target) < 0.1
    ? target
    : camera + (target - camera) * (1 - Math.exp(-dt * rate))
}
