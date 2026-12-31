import { stops, fixtures } from './hudson.ts'
const $ = (s) => document.querySelector(s)
export function layout({
  button,
  layer,
  trip,
  drive,
  garage,
  modelX,
  modelY,
  houseActions,
  mechanisms,
  secrets,
}) {
  let close = 0
  let composed = ''
  return (camera, target, view, skyline) => {
    const width = view.width * view.scale,
      height = view.height * view.scale
    const signature = [
      camera,
      target,
      width,
      height,
      skyline !== null,
      trip.active,
    ].join(',')
    if (composed === signature) return close
    composed = signature
    const { scale, width: w, baseline } = view
    layer.style.transform = `translate3d(${width / 2 - camera * scale}px,${baseline * scale}px,0) scale(${scale})`
    const near =
      Math.abs(camera - garage) < 320 && Math.abs(target - garage) < 320
    $('#trips').hidden = !trip.active && !near
    $('#driveY').hidden = $('#driveX').hidden = trip.active
    $('#park').hidden = !trip.active
    layer.inert = trip.active || skyline !== null
    if (near !== Boolean(close)) {
      close = Number(near)
      button('focus', near ? 'wide' : 'focus', near ? 'return' : 'lens')
    }
    for (const el of mechanisms)
      el.inert = Math.abs(houseActions[el.id][0] - camera) > w / 2 + 20
    for (const el of secrets)
      el.inert = Math.abs(stops[el.id].x - camera) > w / 2 + 25
    const away =
      skyline !== null || camera - w / 2 > 60 || camera + w / 2 < -350
    $('#cast').inert = away
    $('#cast').hidden = away
    for (const [el, x] of [
      [modelX, fixtures.wings],
      [modelY, fixtures.flash],
      [$('#lamp'), fixtures.lamp],
      [$('#mill'), fixtures.mill],
      [$('#door'), fixtures.door],
    ]) {
      el.inert = Math.abs(camera - x) > w / 2 + 30
    }
    drive.hidden = !trip.active && Math.abs(camera - garage) > w / 2 + 530
    return close
  }
}
