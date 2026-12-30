const paths = {
  star:'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z',
  cloud:'M6 19a5 5 0 1 1 0-10 6 6 0 0 1 12 1 4.5 4.5 0 0 1 0 9Z',
  fog:'M2 8h14M5 12h17M1 16h17',
  rain:'M6 15a5 5 0 1 1 1-10 6 6 0 0 1 11 3 4 4 0 0 1 0 8M9 14l-2 5m6-4-3 7m7-8-2 5',
  snow:'M12 1v22M3 7l18 10M3 17 21 7M9 3l3 3 3-3M9 21l3-3 3 3M3 11l4-2-1-4M21 13l-4 2 1 4M6 19l1-4-4-2M18 5l-1 4 4 2',
  spring:'M12 7C6-2 0 9 7 11c-9 4-1 13 4 6 2 10 13 3 6-3 10 0 6-12-2-7 2-7-6-6-3 0ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  autumn:'M3 22Q6 14 16 8M6 17C-1 7 12 6 21 2Q22 22 6 17Z',
  wind:'M2 7h11a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M3 17h10a3 3 0 1 1-3 3',
  auto:'M6 4l-3 4h5M3 8a10 10 0 0 1 18 1m-3 11 3-4h-5m5 0a10 10 0 0 1-18-1',
  lens:'M3 13l4-8h10l4 8 1 5-1 2h-2l-1-3H6l-1 3H3l-1-2zM4 11h16M6 14h2m8 0h2',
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
  home:['Back to morning','回到清晨'], sound:['River sounds','河声'], menu:['World settings','小天地'],
  close:['Close','关闭'], lang:['中文','English'], motion:['Reduce motion','减少动态'], animate:['Enable motion','开启动画'],
  play:['Play a day','播放一日'],pause:['Pause the clock','暂停时钟'],next:['Skip ahead','下一幕'],
  scrub:['Time of day','时辰'], focus:['Visit the cars','去车旁'], wide:['Return to the hill','回山坡'],
  welcome:['Scroll through a day · Tap to play','滑动看昼夜，轻点寻星光'],
  season:['Change season','换季'],weather:['Change weather','变换天气'],
  spring:['Spring','春日'],sun:['Summer','盛夏'],autumn:['Autumn','金秋'],snow:['Winter','冬日'],
  auto:['NYC weather','纽约实况'], cloud:['Cloudy','多云'],fog:['Fog','雾'],cached:['Last update','上次更新'],offline:['Offline · simulated','离线模拟'],loading:['Connecting','连接中'],live:['NYC','纽约'],now:['NYC time','纽约此刻'], winter:['Winter','冬日'], clear:['Clear','晴'],wind:['Wind','风'], rain:['Rain','雨'], flurry:['Snow','雪'],
  meadow:['Meadow','山野'],house:['Windmill','风车'],drive:['Courtyard','庭院'],stars:['Starry night','星夜'],
  quest:['Little lights','拾星光'], guide:['Find the lights by tapping the scene. Choose a hint to visit its hiding place.','轻触画中景物，集齐星光就能放飞天灯。点一条线索，去附近看看。'],
  complete:['The sky is yours.','灯火可亲，星河可渡。'],release:['Send up lanterns','放天灯'],
  plane:['Launch a paper plane','放飞纸飞机'],kite:['Fly a kite','放风筝'],bloom:['Call the butterflies','唤来蝴蝶'],
  spark:['Make a wish','许个愿'],mill:['Spin the windmill','转动风车'],lamp:['Ring the red lantern','轻触红灯笼'],
  wings:['Model X · Falcon Wing doors','Model X 鹰翼门'],flash:['Model Y · Flash lights','Model Y 闪灯'],
  person:['Tap a little traveler','轻唤旅人'],
  lit:['Lantern lit','灯火初明'],dim:['Lantern resting','灯火渐息'],
  snowPlay:['Toss some snow','扬起雪花'], bubbles:['Blow bubbles','吹泡泡'],
  finish:['A sky full of wishes','一盏灯，一个愿望'],
}
export const seasons=['spring','sun','autumn','snow']
export const skies=['auto','clear','wind','rain','flurry']
export const destinations={meadow:1,house:4,drive:6,stars:14}
export const missions={plane:1,kite:1,bloom:1,spark:1,mill:4,lamp:4,wings:6,flash:6}
