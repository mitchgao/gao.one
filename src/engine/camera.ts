export function viewport(width: number, height: number, dpr: number) {
  const scale = Math.min(height / 900, width / 675)
  const w = width / scale,
    h = height / scale
  return {
    scale,
    width: w,
    height: h,
    baseline: h * 0.81,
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
