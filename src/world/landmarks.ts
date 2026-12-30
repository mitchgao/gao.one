import { Brush, random } from './brush'

// An illustrated panorama. The tour and the renderer use the same horizontal
// coordinates, in shoreline units, even on the narrowest screens.
export const skylineZoom = (height: number) => Math.min(2.4, height / 715)
export const sites = {
  washington: [-1190, 'George Washington Bridge', '乔治·华盛顿大桥'],
  central: [-955, 'Central Park Tower', '中央公园大厦'],
  steinway: [-840, '111 West 57th Street', '施坦威大厦'],
  park: [-743, '432 Park Avenue', '公园大道432号'],
  rock: [-620, '30 Rockefeller Plaza', '洛克菲勒广场30号'],
  chrysler: [-478, 'Chrysler Building', '克莱斯勒大厦'],
  liberty: [-372, 'Statue of Liberty', '自由女神像'],
  trade: [-208, 'One World Trade Center', '世界贸易中心一号楼'],
  oculus: [-146, 'The Oculus', '世贸中心交通枢纽'],
  empire: [-56, 'Empire State Building', '帝国大厦'],
  flatiron: [40, 'Flatiron Building', '熨斗大厦'],
  vanderbilt: [149, 'One Vanderbilt', '范德比尔特一号'],
  edge: [292, '30 Hudson Yards · Edge', '哈德逊广场30号'],
  vessel: [375, 'Vessel', '蜂巢'],
  brooklyn: [617, 'Brooklyn Bridge', '布鲁克林大桥'],
  wall: [844, '40 Wall Street', '华尔街40号'],
  woolworth: [978, 'Woolworth Building', '伍尔沃斯大厦'],
  manhattan: [1220, 'Manhattan Bridge', '曼哈顿大桥'],
} as const

// Draw both passes in local coordinates. Cut out windows of the more distant
// buildings as each new solid facade is laid down.
function at(b: Brush, l: Brush, x: number, paint: () => void) {
  b.at(x, 0, () => l.at(x, 0, paint))
}

export function towers(b: Brush, l: Brush) {
  const r = random(1776)
  function shaft(
    x: number,
    w: number,
    h: number,
    stone: string,
    shade: string,
    spacing = 5,
  ) {
    const left = x - w / 2
    l.c.clearRect(left, -h, w, h)
    b.rect(left, -h, w, h, b.grad(left, -h, 0, h, stone, shade), '#546175', 0.9)
    b.rect(x + w * 0.21, -h, w * 0.29, h, '#2b365c54')
    b.line(left, -h, x + w / 2, -h, '#fff1cf', 1.6)
    for (let u = left + 2.5; u < x + w / 2 - 2; u += spacing) {
      b.rect(u, -h + 3, spacing * 0.54, h - 3, '#243b5c82')
      b.line(u - 0.75, -h + 2, u - 0.75, 0, '#fffadd88', 0.92)
      for (let v = -h + 6; v < 0; v += 5) {
        b.rect(u, v, spacing * 0.54, 1.4, shade)
        if (r() < 0.34)
          l.rect(
            u,
            v - 3,
            spacing * 0.54,
            2.8,
            r() < 0.8 ? '#ffe2a5' : '#effbff',
          )
      }
    }
  }
  const limestone = (x: number, w: number, h: number) =>
    shaft(x, w, h, '#ffe5be', '#ae8f80')
  const glass = (x: number, w: number, h: number) =>
    shaft(x, w, h, '#a7dce9', '#446682', 4)
  at(b, l, sites.empire[0], () => {
    // Limestone piers and setbacks, floodlit upper floors, observatory,
    // mooring mast, lantern and the separate red-tipped broadcast antenna.
    limestone(0, 111, 111)
    limestone(0, 91, 152)
    limestone(0, 76, 185)
    limestone(0, 64, 238)
    limestone(0, 50, 253)
    limestone(0, 39, 266)
    for (const side of [-1, 1]) {
      for (const [x, h] of [
        [15, 249],
        [24, 235],
        [31, 224],
      ]) {
        b.rect(side * x - 1.65, -h, 3.3, h, '#ecd3ad')
        b.line(side * x + 1.8, -h, side * x + 1.8, 0, '#8c7880', 0.9)
      }
    }
    for (const [w, h] of [
      [64, 238],
      [50, 253],
      [39, 266],
    ]) {
      l.rect(-w / 2, -h, w, 20, l.grad(0, -h, 0, 20, '#fffff8fc', '#ffe8b732'))
      l.line(-w / 2, -h, w / 2, -h, '#fff9d9', 2.6)
      for (let x = -w / 2 + 3; x < w / 2; x += 5)
        l.rect(x, -h + 2, 1.7, 12, '#8c604c94')
    }
    b.rect(-16, -275, 32, 9, '#cbad82', '#674e51', 1)
    b.rect(-18, -270, 36, 4, '#fff5d9', '#84665a', 1)
    b.path(
      'M-13 -275L-9 -287L-7 -310H7L9 -287L13 -275Z',
      '#e6c598',
      '#756061',
      1.7,
    )
    l.glow(0, -268, 62, '#ffd27987')
    l.rect(-16, -274, 32, 8, '#ffe6ad')
    for (let i = -2; i <= 2; i++) {
      b.line(i * 5, -276, i * 3, -310, i % 2 ? '#987668' : '#ffebbb', 2.8)
      l.line(i * 5, -276, i * 3, -310, i % 2 ? '#ffcd7d' : '#fffdea', 3.4)
    }
    b.rect(-8, -315, 16, 8, '#546477', '#ffeed1', 1.4)
    b.rect(-5, -322, 10, 7, '#867670')
    b.line(0, -322, 0, -355, '#554e60', 2.6)
    b.line(0, -322, 0, -335, '#e1c5a7', 4)
    l.glow(0, -310, 30, '#ffeebb9b')
    l.rect(-8, -315, 16, 8, '#fffefd')
    l.line(0, -318, 0, -338, '#ffe9b7', 4)
    l.line(0, -336, 0, -355, '#fffdf4', 1.6)
    b.oval(0, -355, 2, 2, '#c54e42')
    l.oval(0, -355, 2, 2, '#ff5946')
    l.glow(0, -355, 9, '#ff483ddd')
  })
  at(b, l, sites.chrysler[0], () => {
    limestone(0, 72, 125)
    shaft(0, 49, 192, '#e0d7c9', '#848ba2')
    for (const side of [-1, 1]) {
      b.path(
        `M${side * 24} -164l${side * 11} -7l${-side * 11} 1Z`,
        '#dee6ee',
        '#556781',
        1.4,
      )
    }
    for (let i = 0; i < 7; i++) {
      const y = -178 - i * 9,
        w = 26 - 3.35 * i
      const arch = `M${-w} ${y} Q${-w * 0.88} ${y - 15} 0 ${y - 20} Q${w * 0.88} ${y - 15} ${w} ${y}`
      b.path(
        arch,
        b.grad(-w, 0, w * 2, 0, '#7993ad', '#f7fbf5', '#8a9ebc'),
        '#566582',
        1.2,
      )
      l.path(arch, undefined, '#edfaff', 1.9)
      for (let k = -2; k <= 2; k++) {
        const x = k * w * 0.36,
          v = y - 9 + Math.abs(k) * 3
        b.at(
          x,
          v,
          () => b.path('M-2.4 1L0 -5L2.4 1Z', '#35496b'),
          w / 23,
          k * 0.42,
        )
      }
    }
    b.line(0, -251, 0, -283, '#687b99', 2)
    l.line(0, -251, 0, -283, '#c7edff', 1.7)
  })
  at(b, l, sites.rock[0], () => {
    for (let i = 0; i < 5; i++) {
      const h = 125 + i * 23
      limestone(i * 6, 108 - i * 16, h)
      l.line(i * 14 - 52, -h, 52 - i * 2, -h, '#fff2be', 2)
    }
  })
  at(b, l, sites.park[0], () => {
    shaft(0, 32, 306, '#e9e4d7', '#a8a19d', 5)
    for (let v = -302; v < 0; v += 5) b.rect(-16, v, 32, 1.4, '#e0d9cb')
    for (let v = -262; v < 0; v += 47) {
      b.rect(-16, v, 32, 7, '#536477')
      l.c.clearRect(-16, v, 32, 7)
      l.line(-15, v + 4, 15, v + 4, '#fff0ae', 2)
    }
  })
  at(b, l, sites.central[0], () => {
    glass(0, 48, 275)
    glass(-4, 40, 333)
    glass(-16, 18, 346)
    b.rect(-20, -333, 8, 321, '#d1ebec99')
    l.line(-24, -345, -24, -40, '#b1e7ff99', 2)
    l.rect(-24, -345, 17, 10, '#f1fbff')
  })
  at(b, l, sites.steinway[0], () => {
    glass(0, 31, 220)
    for (let i = 0; i < 10; i++) {
      const w = 30 - 2.4 * i,
        y = -220 - i * 12
      b.rect(-15, y - 12, w, 12, '#a6bdce', '#53647e', 0.7)
      b.rect(-15, y - 12, 4, 12, '#cf966e')
      l.line(w - 15, y, w - 15, y - 12, '#ffe7bc', 1.4)
      l.line(w - 15, y - 12, w - 17, y - 12, '#ffe7bc', 1.4)
    }
  })
  at(b, l, sites.vanderbilt[0], () => {
    for (const [x, w, h] of [
      [-21, 32, 227],
      [14, 45, 254],
      [-8, 34, 278],
      [6, 22, 300],
    ]) {
      glass(x, w, h)
      b.path(`M${x - w / 2} ${-h} l${w} -14v14Z`, '#9cbdcc', '#e7f8fd', 1)
      l.line(x - w / 2, -h, x + w / 2, -h - 14, '#b3ebff', 2)
      l.line(x - w / 2, -h, x - w / 2, -h + 23, '#97daff', 1.8)
    }
    b.line(15, -311, 15, -340, '#385978', 2.2)
    l.line(15, -311, 15, -340, '#80e4ff', 2)
  })
  at(b, l, sites.edge[0], () => {
    glass(0, 68, 240)
    b.path('M-34 -240L34 -294V-240Z', '#8ec2d7', '#ebf4f9', 1.4)
    b.path('M-34 0L31 -290L12 0Z', '#29558477', '#efffff', 1)
    b.path('M-34 -221L-69 -245H-4Z', '#4d627a', '#dee4ef', 1.3)
    b.line(-69, -246, -4, -246, '#dffeff', 3.2)
    l.line(-69, -246, -4, -246, '#e0faff', 3)
    l.line(-34, -240, 34, -294, '#a3e4ff', 2.1)
  })
  for (const [x, top] of [
    [sites.wall[0], 217],
    [sites.woolworth[0], 184],
  ]) {
    at(b, l, x, () => {
      const gothic = x === sites.woolworth[0]
      limestone(0, 90, 115)
      limestone(0, 58, top - 36)
      limestone(0, 41, top)
      b.path(`M-22 ${-top}l22 -51l22 51Z`, '#347c71', '#396175', 1.3)
      b.path(`M-22 ${-top}l22 -51l-4 51Z`, '#90bc9a')
      if (gothic)
        for (const dx of [-25, -16, 16, 25]) {
          b.line(dx, -top + 31, dx, -top - 17, '#eddabc', 5)
          l.line(dx, -top + 31, dx, -top - 17, '#ffe3ac', 2)
        }
      l.line(-21, -top, 0, -top - 51, '#8affbf', 1.8)
      l.line(21, -top, 0, -top - 51, '#6ce1c9', 1.8)
    })
  }
}

// Smaller silhouettes sit in front of the waterfront, above the reflections.
export function waterfront(b: Brush, l: Brush) {
  at(b, l, sites.flatiron[0], () => {
    const shape = 'M-39 0V-95L-9 -128Q-6 -131 -2 -128L44 -95V0Z'
    l.c.save()
    l.c.globalCompositeOperation = 'destination-out'
    l.path(shape, '#000')
    l.c.restore()
    b.path(shape, '#f5d3a1', '#885d4f', 1.6)
    b.path('M-39 0V-95L-9 -128V0Z', '#a47866')
    for (let i = 0; i < 18; i++) {
      const y = -121 + i * 6.6
      for (let j = -4; j <= 7; j++) {
        const u = -6 + j * 6.5,
          v = y + Math.abs(j) * (j < 0 ? 7 : 4) * (1 - i / 22)
        b.rect(u - 1.8, v, 3.6, 4.5, '#61535c')
        if ((i * 11 + j * 7) % 5 < 2) l.rect(u - 1.8, v, 3.6, 4.5, '#ffdb88')
      }
    }
    for (const v of [-128, -121, -102, -26]) {
      const h = v * 0.74
      b.path(
        `M-41 ${h}L-9 ${v}Q-6 ${v - 3} -2 ${v}L46 ${h}`,
        undefined,
        '#795957',
        3.8,
      )
      b.path(
        `M-41 ${h - 1}L-9 ${v - 1}Q-6 ${v - 4} -2 ${v - 1}L46 ${h - 1}`,
        undefined,
        '#ffe1a7',
        2,
      )
    }
    l.path('M-41 -96L-7 -128L46 -96', undefined, '#ffdb92', 2)
  })
  at(b, l, sites.oculus[0], () => {
    for (const sign of [-1, 1])
      for (let i = 0; i <= 16; i++) {
        const k = i / 16,
          x = sign * i * 2.35
        const path = `M${x} -3Q${x} -18 ${x * 1.56} ${-22 - 43 * k * k}`
        b.path(path, undefined, '#fbf9e9', 2.6)
        l.path(path, undefined, '#d5f7ff', 1.6)
      }
    b.oval(0, -7, 40, 6, '#fdf7de')
    l.oval(0, -7, 40, 6, '#fff5c0')
  })
  at(b, l, sites.vessel[0], () => {
    b.path('M-50 -70H50L21 0H-21Z', '#75424a', '#482f39', 2)
    for (let i = 0; i < 7; i++) {
      const w = 20 + i * 4.2,
        y = -i * 10 - 3
      l.c.clearRect(-w - 3, y - 9, w * 2 + 6, 11)
      for (let j = 0; j < 6; j++) {
        const x = w * (j / 3 - 1)
        const step = `M${x} ${y}l${w / 6} -7l${w / 6} 7`
        b.path(step, undefined, '#eb9652', 3)
        l.path(step, undefined, '#ffae6a', 1.7)
      }
    }
  })
  for (const center of [
    sites.washington[0],
    sites.brooklyn[0],
    sites.manhattan[0],
  ]) {
    const stone = center === sites.brooklyn[0],
      gw = center === sites.washington[0]
    const ink = stone ? '#695050' : gw ? '#3e526c' : '#214c79'
    const face = stone ? '#dfaf82' : gw ? '#adc3cb' : '#639abc'
    const h = gw ? 138 : stone ? 113 : 121
    at(b, l, center, () => {
      for (let u = -190; u <= 190; u += 5) {
        const d = Math.abs(u)
        const y =
          d < 97
            ? -h + 6 + (h - 59) * (1 - (d / 97) ** 2)
            : -h + 6 + ((d - 97) * (h - 42)) / 100
        b.line(u, y, u, -34, ink, 1)
        l.oval(u, y, 1.1, 1.1, stone ? '#ffe7a6' : '#d6f3ff')
      }
      for (const side of [-1, 1]) {
        const path = `M0 -53Q${side * 48} -53 ${side * 97} ${-h + 6}L${side * 194} -36`
        b.path(path, undefined, ink, 3)
        l.path(path, undefined, stone ? '#ffcf81' : '#a3ceff', 1.4)
        const x = side * 97
        if (stone) {
          for (let j = -70; j <= 70; j += 10)
            b.line(x, -h + 9, x + j, -36, ink, 1)
          b.rect(x - 19, -h, 38, h, face, ink, 2)
          l.c.clearRect(x - 20, -h, 40, h)
          for (let j = 5; j < h; j += 6)
            b.line(x - 18, -j, x + 18, -j, '#834b3b55', 1)
          for (const v of [x - 9, x + 9]) {
            const arch = `M${v - 6} -33V-81q0 -8 6 -14q6 6 6 14V-33Z`
            b.path(arch, '#414561', ink, 1.8)
            l.path(arch, undefined, '#ffc377', 2)
          }
          b.rect(x - 20, -h - 3, 40, 7, face, ink, 1.6)
          l.line(x - 20, -h, x + 20, -h, '#ffd591', 3)
          b.line(x, -h, x, -h - 22, ink, 1.6)
          b.path(`M${x} ${-h - 22}h13v7h-13Z`, '#ce5145')
          b.rect(x, -h - 22, 5, 4, '#305987')
        } else {
          for (const u of [x - 11, x + 11]) {
            b.rect(u - 3, -h, 6, h, face, ink, 1.6)
            l.c.clearRect(u - 3, -h, 6, h)
            l.line(u, -h, u, -4, '#b8e2ff', 1.4)
          }
          for (let v = -h; v < -23; v += 23) {
            b.line(x - 11, v, x + 11, v, ink, 3)
            b.line(x - 10, v, x + 10, v + 23, ink, 2)
            b.line(x + 10, v, x - 10, v + 23, ink, 2)
          }
          if (!gw) b.path(`M${x - 16} ${-h}q16 -21 32 0Z`, face, ink, 2)
        }
      }
      for (const y of gw ? [-36, -26] : [-36]) {
        b.rect(-195, y, 390, 7, ink)
        l.c.clearRect(-195, y, 390, 7)
        l.line(-195, y, 195, y, '#ffda8a', 1.7)
      }
    })
  }
}
