import { layer, styledFace, aura } from './dress.ts'
import type { Look } from './wardrobe.ts'
import type { CharacterDefinition } from '../engine/schema.ts'

// The HUD, walking figures and carrier use the same hand-drawn head.
const looks: Record<string, string> = {
  pilot: `<path fill="var(--hair)" d="M30 62L25 39L17 44L23 20L15 14L38 9L35 0Q56 6 72-3L69-13Q87-12 104 3L118-3L115 10Q145 11 132 48L124 59L118 29Q105 42 86 38L95 29Q72 42 50 34L55 26L41 38L38 65Z"/>
  <path fill="#5a4b50" stroke="none" d="M37 13Q62 14 81 0L73 13L106 8L85 24L91 15L61 28L66 17L39 24Z"/>
  <path fill="#80432a" d="M25 21L126 6L130 21L29 36Z"/>
  <g transform="rotate(-7 82 19)">
   <path fill="#ffce67" d="M40 16Q46-8 78 3L92 4Q121-7 129 11L126 24Q117 40 99 32L88 21L80 21Q66 39 47 31Z"/>
   <path fill="#27536b" d="M47 13Q51 1 75 8Q71 32 52 26ZM95 9Q120 0 123 13L119 26Q100 31 95 9Z"/>
   <path fill="#a8ecf7" stroke="none" d="M51 12L63 8L52 21ZM100 11L111 8L104 19Z"/>
  </g>`,
  runner: `<path fill="var(--hair)" d="M26 62L12 38L23 36L8 16L40 19L28-3L64 7Q74-8 96-12L93 1L123-6L117 8L143 11L127 30L124 58L114 31L95 46L98 33L69 46L77 29L45 44L39 64Z"/>
  <path fill="#926046" stroke="none" d="M37 25L30 20L60 25L50 11L79 17L93 6L90 21L114 12L96 28Z"/>
  <path fill="#de422a" d="M33 16L-2 1L6 16L-5 26L34 28ZM24 15Q85-5 130 10L130 25Q77 17 25 35Z"/>
  <path fill="#ffe187" stroke="none" d="M25 21Q96 1 130 16L130 19Q79 12 26 26Z"/>
  <path fill="#ffe695" d="M77 2L99 0L88 12L98 11L73 30L81 17L69 17Z"/>`,
  dreamer: `<path fill="var(--hair)" d="M30 57Q32 19 79 16Q89 37 122 44L126 75Q144 54 130 22C112-17 36-9 24 22Q7 59 34 94L46 79Q32 73 48 42L47 55L70 28Q79 45 103 44L91 33Q114 50 129 46"/>
  <path fill="#80504c" stroke="none" d="M32 48Q36 10 77 12Q48 24 32 48M94 18L120 37L105 20Z"/>
  <g transform="rotate(-8 70 18)">
    <path fill="#b53349" d="M23 19Q27-14 72-12Q117-11 127 14L109 23Q71 11 23 32Z"/>
    <path fill="#ed6360" d="M18 18C18-9 52-11 72-10Q102-10 123 6Q62 2 29 23Z"/>
    <path fill="#ffae78" stroke="none" d="M28 10Q40-9 82-6Q50-4 28 10"/>
    <path fill="#e64e50" d="M66-10Q66-24 77-17L74-10Z"/>
  </g>
  <g fill="#fff0c1"><path d="M33 28C6 30 14 9 29 16C30-4 50 1 45 18C65 12 63 36 46 31C49 49 27 46 33 28Z"/><circle cx="37" cy="23" r="7" fill="#ffae39"/></g>`,
  star: `<g fill="#68d5bf"><circle cx="29" cy="10" r="18"/><circle cx="123" cy="8" r="18"/>
    <path fill-rule="evenodd" d="M19 52C13-27 140-34 140 53Q142 105 80 107Q18 105 19 52ZM37 64Q39 22 82 26Q124 25 125 66Q123 98 80 98Q37 98 37 64Z"/>
    <path fill="#298b89" stroke="none" d="M23 45Q26 93 78 99Q115 101 137 63Q134 107 78 105Q24 102 23 45"/>
    <path fill="var(--hair)" d="M44 47Q51 24 84 25Q109 24 119 45L97 35L102 45L78 35L61 49L63 39Z"/>
    <path fill="#ffda6e" d="M82-6L88 6L102 7L91 16L94 29L81 22L69 29L71 15L61 6L75 5Z"/></g>`,
}
export function face(style: string) {
  const soft = style === 'dreamer'
  const young = style === 'star' || style === 'runner'
  return `<g class="portrait" stroke="#3c2831" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <path fill="var(--hair)" d="M33 82Q-4-1 79 0Q151 4 122 83Z"/>
    <path fill="#ed9566" d="M38 54C12 35 15 83 42 77Q59 106 99 97Q124 92 126 64L121 23L44 20Z"/>
    <path stroke="none" fill="#ffdaad" d="M41 35Q37 91 81 94Q124 97 124 61L114 29Z"/>
    <path fill="none" stroke="#ae5137" d="M27 60Q33 58 34 68"/>
    <path fill="#cb6b51" stroke="none" d="M92 69L98 72L90 73Z"/>
    ${[66, 110]
      .map(
        (x, i) => `<g transform="translate(${x} 61) scale(${i ? 0.85 : 1} 1)">
      <path stroke="#fb907b" stroke-width="7" d="M-9 14h12"/>
      <path fill="none" stroke-width="${young || soft ? 3 : 5}" d="M-11-11Q-4-${soft ? 18 : 15} 6-11"/>
      <g class="eye"><ellipse fill="#382737" rx="${young ? 8 : 6.5}" ry="${young ? 11 : 9}"/>
      <path stroke="none" fill="#ab6236" d="M-5 2Q0 6 5 2Q4 10-1 8Z"/>
      <circle fill="white" stroke="none" cx="-2" cy="-4" r="3"/>
      ${soft ? '<path fill="none" stroke-width="4" d="M-10-7L-5-5Q2-11 7-4"/>' : ''}</g></g>`,
      )
      .join('')}
    ${young ? '<path fill="#c64849" d="M76 77Q88 82 98 76Q89 96 76 77Z"/>' : '<path fill="none" d="M78 79Q88 86 98 78"/>'}
    <g class="original-style">${looks[style] ?? looks.pilot}</g>
    </g>`
}
function leg(far: boolean, look: Look) {
  return `<g class="thigh" fill="var(--pants)">
    <path d="M-17-4Q0-16 17-4L15 47Q12 66-14 56Z"/>
    <path stroke="none" fill="#fff" opacity=".17" d="M8 6L15 6L11 45L5 40Z"/>
    ${layer(look, 'bottom', 'translate(0 0)')}
    <g class="shin">
      <path d="M-14-5Q-2-13 14-4L12 46L-12 49Z"/>
      <path class="summer" fill="#ffbd88" d="M-12 6H12L10 40H-10Z"/>
      <path fill="var(--trim)" d="M-15 31L14 29L14 42L-14 44Z"/>
      <g class="boot">
       <path fill="var(--boot)" d="M-14-11H11L16 0Q36 2 31 16L-15 16Z"/>
       <path fill="#fff0c7" d="M-16 10Q9 14 32 9L32 17L-16 17Z"/>
       <path fill="none" stroke="#ffcf7f" stroke-width="3" d="M5-4L14-7M9 1L17-2"/>
       ${layer(look, 'shoes', 'translate(0 0)')}
      </g>
    </g>${far ? '<path opacity=".2" stroke="none" fill="#132544" d="M-15 0H16L12 38L-12 55Z"/>' : ''}</g>`
}
function arm(far: boolean, look: Look) {
  return `<g class="upper" fill="var(--coat)">
    <path d="M-14 3Q-12-16 6-12Q16-9 14 5L12 38L-13 39Z"/>
    <path fill="var(--trim)" d="M-14 7L14 4V12L-13 16Z"/>
    <g class="fore">
      <path d="M-13-4Q5-12 12-3L11 33L-11 33Z"/>
      <path fill="#ffbd87" d="M-9 29Q-16 51 2 50Q13 48 11 37L6 29Z"/>
      <path fill="var(--trim)" d="M-13 23H12V34H-13Z"/>
      ${far ? '' : layer(look, 'hand', 'translate(0 43)')}
      ${far || look.hand ? '' : `<g class="hand-lamp"><path d="M0 43Q-13 49-12 60H12Q14 48 0 43" fill="none"/><rect x="-12" y="58" width="24" height="30" rx="6" fill="#ffbf46"/><path fill="#fff7af" d="M-6 62H6V83H-6Z"/></g>`}
    </g></g>`
}
const coats: Record<string, string> = {
  pilot: `<path fill="#f2bf79" d="M43 109L55 95L85 110L108 96L119 113L100 134L86 116L67 135Z"/>
    <path fill="#603f37" d="M101 109L113 112L60 188L44 184Z"/>
    <path fill="#b46134" d="M17 155L67 151L69 190L22 196Z"/>
    <path fill="#e29345" d="M16 155L68 150L64 171L29 177Z"/>
    <path fill="#ffdd76" d="M39 165H49V178H39Z"/>`,
  runner: `<path fill="#d45227" d="M43 123Q16 115 26 94L86 108L121 97Q127 118 91 128Z"/>
    <path fill="#fff4cb" d="M43 137L70 150L119 124L118 138L69 163L44 151Z"/>
    <path fill="#eb6336" d="M53 165H107L112 181H49Z"/>
    <path fill="none" stroke="#fff5cf" d="M69 123L66 143M89 127L87 143"/>`,
  dreamer: `<path fill="#fcad6b" d="M51 115L64 100L86 112L105 100L112 117L90 133Z"/>
    <path fill="#822c49" d="M42 157L116 151L119 165L43 171Z"/>
    <circle cx="87" cy="160" r="7" fill="#ffda78"/>
    <path fill="#fff4c9" d="M50 172L113 168L119 188H44Z"/>`,
  star: `<path fill="#ffdc7a" d="M42 109Q70 122 121 103L116 127L71 139Z"/>
    <path fill="#338f87" d="M48 154Q82 167 113 151L109 181Q72 198 51 182Z"/>
    <path fill="#fce784" d="M79 148L85 159L100 161L90 171L93 184L80 177L67 184L69 169L59 160L73 159Z"/>`,
}
export function outfit(
  p: CharacterDefinition,
  young: boolean,
  look: Look = {},
) {
  const ivy = p.id === 'dreamer'
  return `<svg class="figure" viewBox="0 0 160 305" stroke="#372837" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    ${aura(look, false)}${leg(true, look)}${leg(false, look)}
    <g class="torso">
      ${arm(true, look)}
      ${ivy && !look.hair ? `<path class="tresses" fill="var(--hair)" d="M42 36Q28 130-16 148L6 147L-9 165Q62 160 77 95L98 47Z"/>` : ''}
      <path class="stream" fill="var(--trim)" d="M65 110Q23 97 5 111T-33 113L-23 127L-36 135Q-8 142 12 125T63 127Z"/>
      ${
        ivy && !look.bottom
          ? '<path class="hem" fill="#b73151" d="M47 150L112 153Q122 192 146 208Q97 237 9 211Q37 187 47 150Z"/><path fill="#f47263" d="M53 164L84 172L65 218L29 209Z"/>'
          : look.back || ivy
            ? ''
            : '<rect x="19" y="110" width="48" height="65" rx="16" fill="var(--boot)"/>'
      }
      ${layer(look, 'back', 'translate(24 140)')}
      <path fill="#ed9566" d="M65 84H96L98 113H63Z"/>
      <path fill="var(--coat)" d="M48 110L74 97L104 101Q125 105 121 135L116 154L123 188Q84 202 37 188L44 157Q32 130 48 110Z"/>
      <path stroke="none" fill="#172435" opacity=".26" d="M42 125L64 134L57 171L106 190Q67 196 39 185L44 158Z"/>
      <path fill="none" stroke="#fff6c3" stroke-width="3" d="M87 113L90 187"/>
      ${layer(look, 'top', 'translate(80 148)') || coats[p.id] || ''}
      <path class="winter" fill="var(--trim)" d="M37 92Q73 101 122 91L121 112Q83 125 38 113Z"/>
      ${layer(look, 'accessory', 'translate(80 104)')}
      ${arm(false, look)}
      <g class="head"><g transform="translate(80 101) scale(${young ? 1.22 : 1}) translate(-80 -101)">${styledFace(p, look)}</g></g>
      <g class="canopy"><path stroke-width="5" d="M127 139L104-44"/><path fill="var(--coat)" d="M-44 1Q90-118 219-11Q185-18 158-1Q128-18 94 5Q44-11 28 9Q-5-3-44 1Z"/><path fill="#ffedb6" d="M25 6Q41-34 95-52Q75-24 94 5Q56-10 25 6Z"/></g>
    </g></svg>`
}
export function infant(p: CharacterDefinition, look: Look = {}) {
  return `<svg viewBox="0 0 100 135" stroke="#493340" stroke-width="3" stroke-linejoin="round">
  <path fill="#184d5e" d="M6 61L17 3H25L22 62L79 61L86 0H98L93 86Z"/>
  <g class="peek"><g transform="translate(-6 3) scale(.7)">${styledFace(p, look)}</g></g>
  <path fill="#277a80" d="M4 62Q42 88 96 63L90 112Q53 146 10 114Z"/>
  <path fill="#ffcf69" d="M2 57Q46 83 98 57V71Q50 94 2 71Z"/>
  <path fill="#ffcd93" d="M10 69Q18 50 32 73L30 81L13 80ZM70 76Q78 54 90 69L87 81L71 82Z"/></svg>`
}

export function crawling(p: CharacterDefinition, look: Look = {}) {
  const limbs = (
    near: boolean,
  ) => `<g fill="${near || look.top ? 'var(--coat)' : '#23857f'}">
    <g class="knee" fill="${look.bottom ? 'var(--pants)' : 'inherit'}" transform="translate(${near ? 0 : 12} 0)">
      <path fill="#fff3cc" d="M37 123Q13 97 9 120Q5 141 37 141Z"/>
      ${layer(look, 'shoes', 'translate(28 131) scale(-.66 .66)')}
      <path d="M45 86Q23 100 33 119Q22 126 26 141Q93 156 73 116Z"/>
      ${layer(look, 'bottom', 'translate(48 102) scale(.8)')}
    </g>
    <g class="palm"  transform="translate(${near ? 0 : 25} 0)">
      ${near ? layer(look, 'hand', 'translate(119 138) scale(-.74 .74)') : ''}
      <path fill="#ffdaad" d="M99 123Q91 148 109 146H133Q140 136 120 130V118Z"/>
      <path d="M92 87Q79 97 96 129L123 125L119 91Z"/>
    </g>
  </g>`
  return `<svg viewBox="0 0 200 150" aria-hidden="true" stroke="#3c2831" stroke-width="3" stroke-linejoin="round">
    ${aura(look, true)}${limbs(false)}
    <g class="torso">
      ${layer(look, 'back', 'translate(72 60) rotate(25) scale(.7)')}
      <path fill="var(--coat)" d="M38 100Q29 58 89 68L133 75Q152 129 76 121Z"/>
      <path fill="#ffce60" d="M101 71Q84 110 132 115L149 84Z"/>
      ${layer(look, 'top', 'translate(82 93) rotate(64) scale(.56 .77)')}
      ${layer(look, 'accessory', 'translate(124 94) rotate(26) scale(.74)')}
    </g>
    ${limbs(true)}
    <g class="crawl-head"><g transform="translate(79 12) scale(.82)">${styledFace(p, look)}</g></g>
  </svg>`
}
