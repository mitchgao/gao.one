import type { Script } from '../engine/dialogue.ts'
export const welcome = [
  [
    'pilot',
    'Hey there! Welcome to our little world!',
    '你好！欢迎来到我们的小世界！',
  ],
  [
    'dreamer',
    "We're the Gao family from the Greater New York City area. Come on in!",
    '我们一家姓高，住在纽约地区。常来串门呀！',
  ],
  ['runner', 'Come explore with us!', '一起来探险吧！'],
  ['star', 'Ba-ba-ba!', '咿呀呀！'],
] as const

export const lines: Script = {
  pilot: {
    greet: [
      ['Ready for an adventure?', '准备好出发了吗？'],
      ["I'll lead the way!", '我来带路！'],
    ],
    talk: [
      [
        'Think this plane can cross the Hudson?',
        '这架纸飞机能飞过哈德逊河吗？',
      ],
      ['I made a map. Who packed the snacks?', '地图我画好了，谁带零食了？'],
      ["Let's race the ferry!", '跟渡轮比比速度吧！'],
    ],
    rain: [['Did anyone bring an umbrella?', '谁带伞了？']],
    car: [['Road trip, anyone?', '有人想去兜风吗？']],
    night: [['Look for the lights on the river.', '看，河面上闪着灯光。']],
    snow: [['My plane needs skis!', '我的飞机得装滑雪板了！']],
    morning: [['First ferry of the day!', '今天的第一班渡轮！']],
  },
  dreamer: {
    greet: [
      ['Come walk with me.', '陪我走走吧。'],
      ['There you are!', '你来啦！'],
    ],
    talk: [
      ['I love this bend in the river.', '我最喜欢这段河湾。'],
      ['Which flower should we plant next?', '下次我们种什么花？'],
      ['Can you hear the water?', '听见水声了吗？'],
    ],
    night: [['Look at all those city lights.', '看，城里亮起了万家灯火。']],
    morning: [['Good morning, New York!', '早安，纽约！']],
    rain: [['The flowers needed that.', '花儿正好渴了。']],
    snow: [['Time for hot chocolate.', '该喝热巧克力了。']],
    car: [['Everyone buckled in?', '安全带都系好了吗？']],
  },
  runner: {
    greet: [
      ['Catch me if you can!', '来追我呀！'],
      ["Let's go!", '出发！'],
    ],
    talk: [
      ["Bet you can't jump higher than me!", '你肯定跳得没我高！'],
      ['I saw a little glow by the river!', '我看见河边有个小光点！'],
      ['Watch my flip!', '看我翻跟头！'],
    ],
    sibling: [
      ['Hey, little buddy!', '嘿，小家伙！'],
      ["Come on, I'll wait for you!", '快来，我等你！'],
    ],
    snow: [['Snowball fight!', '打雪仗啦！']],
    rain: [['That puddle is mine!', '这个水坑归我啦！']],
    night: [['Can we count all the windows?', '数得清有多少扇窗吗？']],
    car: [['Can I pick the music?', '我来选歌好不好？']],
    morning: [['Race you to the pier!', '看谁先到码头！']],
  },
  star: {
    greet: [
      ['Ba-ba!', '叭叭！'],
      ['Hi-hi!', '嗨嗨！'],
    ],
    talk: [
      ['Goo goo ga ga!', '咿咿呀呀！'],
      ['Da-da-da!', '哒哒哒！'],
      ['Hee hee!', '咯咯咯！'],
    ],
    sibling: [['Bro-bro!', '哥、哥哥！']],
    snow: [['Ooooh!', '哇哦！']],
    rain: [['Pitter-pat!', '滴答答！']],
    night: [['Zzz…', '呼噜噜……']],
    car: [['Beep beep!', '嘀嘀！']],
    morning: [['Ah-goo!', '啊咕！']],
  },
}
