const paths = {
  mute: 'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',
  sound: 'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2',
  moon: 'M21 15A9.5 9.5 0 0 1 9 3a9.5 9.5 0 1 0 12 12ZM18 3v6m-3-3h6',
  down: 'M5 9l7 7 7-7',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
  menu: 'M3 9h18M3 15h18',
  plane: 'M2 10l20-8-8 20-3-9zM11 13 22 2',
  return: 'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  close: 'M5 5l14 14M19 5 5 19',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4l13 8-13 8z',
  wings: 'M12 19v-8L3 7v6l6 3M12 11l9-4v6l-6 3',
  bulb: 'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z',
}
export const icon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`

export const words = {
  scroll: ['Scroll to explore', '向下滚动'],
  place: ['Hudson River', '哈德逊河畔'],
  home: ['Home', '归处'],
  river: ['Across the ocean', '越洋'],
  crossing: ['A river away.', '一水之间'],
  across: [
    'We came from China. Now we watch the sun catch the windows of Manhattan from the other side of the Hudson.',
    '从中国出发，漂洋过海，在哈德逊河畔安了家。傍晚，对岸的窗子一扇扇亮起来。',
  ],
  fly: ['Send a paper plane', '放飞纸飞机'],
  family: ['The Gaos', '髙家'],
  four: ['Two became four.', '从两人，到四人'],
  hands: [
    'One little hand to hold. One little one to carry. And a whole city to show them.',
    '牵着一个，抱着一个。这座城，够我们慢慢逛上许多年。',
  ],
  castle: ['The castle', '河畔的城堡'],
  lanterns: ['Four lights.', '四盏灯'],
  welcome: [
    'Up here, the wind turns the sails. At dusk, we light a window for each of us.',
    '河风转动屋顶的风车。暮色渐深，窗前的灯一盏接一盏亮了。',
  ],
  light: ['Light the windows', '点亮窗户'],
  day: ['Bring back the sun', '回到白昼'],
  garage: ['The driveway', '庭前'],
  x: [
    'Lunar Silver. Tap the car to open or close its wings.',
    '月光银。轻触车身，开合鹰翼门。',
  ],
  y: [
    'Quicksilver. Tap the car for a flash of light.',
    '快银。轻触车身，车灯会闪两下。',
  ],
  wings: ['Toggle Model X Falcon Wing doors', '开合 Model X 鹰翼门'],
  flash: ['Flash Model Y headlights', '闪烁 Model Y 车灯'],
  time: ['Time machine', '时光册'],
  together: ['Just the two of us.', '初相伴'],
  little: ['Our first days as four.', '添了两双小手'],
  wander: ['Small steps.', '蹒跚学步'],
  explore: ['Growing taller.', '比肩而立'],
  someday: ['Someday.', '很多年以后'],
  today: ['Back to today', '回到今天'],
  previous: ['Earlier', '上一幕'],
  next: ['Later', '下一幕'],
  one: ['As one.', '天涯共此时'],
  end: ['Nightfall', '夜幕降临'],
  story: ['Four lights along the Hudson.', '万家灯火里，有一盏是我们的。'],
  return: ['Back home', '回到家'],
  chapters: ['Our story', '我们的故事'],
  menu: ['Open chapters', '打开章节'],
  close: ['Close', '关闭'],
  sound: ['River sounds', '河畔的声音'],
  lang: ['中文', 'English'],
  pause: ['Reduce motion', '减少动态效果'],
  play: ['Enable motion', '开启动画'],
}
export const scenes = [
  'home',
  'river',
  'family',
  'castle',
  'garage',
  'time',
  'end',
]
export const moments = ['together', 'little', 'wander', 'explore', 'someday']

// Broad calendar eras for the illustrations, independent of individual birthdays.
export function currentPortrait(date = new Date()) {
  const year = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      year: 'numeric',
    }).format(date),
  )
  return year >= 2045 ? 4 : year >= 2035 ? 3 : year >= 2029 ? 2 : 1
}
