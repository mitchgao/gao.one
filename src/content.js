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
  bulb: 'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z',
}
export const icon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`

export const words = {
  scroll: ['Scroll to explore', '向下滚动'],
  place: ['Hudson River', '哈德逊河畔'],
  home: ['Home', '家'],
  river: ['Across the ocean', '漂洋过海'],
  crossing: ['A river away.', '一河之隔'],
  across: [
    'We came from China. Now we watch the sun catch the windows of Manhattan from the other side of the Hudson.',
    '我们从中国来到这里。隔着哈德逊河，看阳光落在曼哈顿的窗上。',
  ],
  fly: ['Send a paper plane', '放飞纸飞机'],
  family: ['The Gaos', '髙家'],
  four: ['Two became four.', '两个人，一家四口'],
  hands: [
    'One little hand to hold. One little one to carry. And a whole city to show them.',
    '一个牵在手上，一个抱在怀里。想带他们看遍这座城。',
  ],
  castle: ['The castle', '河畔的城堡'],
  lanterns: ['Four lights.', '四盏灯'],
  welcome: [
    'Up here, the wind turns the sails. At dusk, we light a window for each of us.',
    '河风吹动风车。天黑了，我们为家里的每一个人点亮一扇窗。',
  ],
  light: ['Light the windows', '点亮窗户'],
  day: ['Bring back the sun', '迎接阳光'],
  garage: ['The driveway', '门前的车道'],
  x: [
    'Lunar Silver. Two wings rise above the roof.',
    '月光银，鹰翼门缓缓展开。',
  ],
  y: [
    'Quicksilver. A ribbon of light from one side to the other.',
    '快银，一道灯光划过车头。',
  ],
  lights: ['Toggle headlights', '开关车灯'],
  time: ['Time machine', '时光机'],
  together: ['Just the two of us.', '最初的我们'],
  little: ['Our first days as four.', '初为四口之家'],
  wander: ['Small steps.', '小小的脚步'],
  explore: ['Growing taller.', '渐渐长高'],
  someday: ['Someday.', '很多年以后'],
  today: ['Back to today', '回到今天'],
  previous: ['Earlier', '上一幕'],
  next: ['Later', '下一幕'],
  one: ['As one.', '一家人，一条心'],
  end: ['Nightfall', '夜幕降临'],
  story: ['Four lights along the Hudson.', '哈德逊河畔，四盏灯。'],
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
