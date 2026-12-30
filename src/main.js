import './style.css'
import './people.css'
import {mill,gear} from './castle.js'
import {cars,setupCars} from './cars.js'
import {icon,words,missions,seasons,skies,destinations} from './content.js'
import {atmosphere,flyPlane,magic,toggleRiver} from './effects.js'
import {cloudBanks,newYorkNow,simulate,syncWeather} from './weather.js'
import {travelers} from './travelers.js'

const $=s=>document.querySelector(s)
const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const stage=$('#stage'),world=$('#landscape'),yard=$('#courtyard'),drive=$('#driveway')
const menu=$('dialog'),clock=$('time'),slider=$('#scrub')
const fromUs=location.hash==='#us'
if(fromUs)history.replaceState(null,'',location.pathname+location.search)
let today=newYorkNow()
let season=today.season, mode='auto', weather=simulate(mode), current=null,status='loading'
let still=matchMedia('(prefers-reduced-motion: reduce)').matches,zh=false,playing=false
let hours=0, maxScroll, width,height, close=0, lightOverride=null
let scene, lastFrame=0, hintTimer, autopos=0
const collected=new Set()
const t=k=>words[k][Number(zh)]
const symbol=k=>icon(({clear:'sun',flurry:'snow'})[k]||k)
function label(el,text){
 el.title=text; el.setAttribute('aria-label',text)
}
function button(id,key,name=key){
 const el=$('#'+id)
 label(el,t(key))
 el.innerHTML=symbol(name)
}
function hint(text){
 clearTimeout(hintTimer)
 $('#hint').textContent=text
 $('#hint').classList.add('on')
 hintTimer=setTimeout(()=>$('#hint').classList.remove('on'),3600)
}
const cottage=$('#cottage')
cottage.innerHTML=`<button id="mill">${mill}</button>${gear}<button id="lamp"></button><div class="smoke"></div>`
for(const [left,top] of [[69.5,45],[75,39.4],[78.7,31],[83.9,38],[87.2,47.4],[92.6,46],[78,60]]){
 const glow=document.createElement('div')
 glow.className='pane'
 glow.style.cssText=`left:${left}%;top:${top}%;animation-delay:-${left}s`
 cottage.append(glow)
}
drive.innerHTML=cars
const modelX=$('.car.x'),modelY=$('.car.y')
setupCars(drive,()=>still)
modelX.addEventListener('click',()=>{party.notice(1);find('wings')})
modelY.addEventListener('click',()=>{party.notice(1);find('flash')})
const clouds=cloudBanks($('#sky'))
const air=atmosphere($('canvas'))
let party=travelers($('#cast'),today.year,interact)
function interact(action,origin){
 if(action==='plane')flyPlane(still,origin)
 else magic(action,origin,still)
 find(action)
}
$('#mill').onclick=()=>{
 if(!still)$('#mill').animate([{transform:'rotate(0)'},{transform:'rotate(1080deg)'}],{duration:3200,easing:'ease-out'})
 magic('spark',$('#mill'),still)
 find('mill')
}
$('#lamp').onclick=()=>{
 lightOverride=!(lightOverride??scene.night>.35)
 update()
 magic('spark',$('#lamp'),still)
 find('lamp')
}
function find(key){
 if(collected.has(key))return
 collected.add(key)
 refreshQuest()
 const full=collected.size===Object.keys(missions).length
 hint(full?t('finish'):t(key)+'  ✦ '+$('#quest span').textContent)
 if(full)magic('lantern',stage,still)
}
function refreshQuest(){
 $('#quest span').textContent=collected.size+' / '+Object.keys(missions).length
 $('#quest i').innerHTML=icon('star')
 $('#release').hidden=collected.size!==Object.keys(missions).length
 $('#quest').classList.toggle('full',!$('#release').hidden)
}
function choices(selector,keys,active,select){
 $(selector).replaceChildren(...keys.map(key=>{
   const item=document.createElement('button')
   item.textContent=t(key)
   item.onclick=()=>select(key)
   item.setAttribute('aria-pressed',String(active===key))
   return item
 }))
}
function weatherUI(){
 const live=mode==='auto'
 const summary=live?t(status)+(current?' · '+Math.round(current.temp)+'°C':''):t(mode)
 $('#weather').innerHTML=symbol(weather.kind)+'<span>'+summary+'</span>'
 label($('#weather'),t('weather')+' · '+summary+' · '+t(weather.kind))
 $('#report').textContent=live&&current?
  `${t(status)} · ${current.observed} ET · ${t(current.kind)} · ${Math.round(current.temp)}°C · ${Math.round(current.speed)} km/h`:
  live?t(status):t(mode)
 choices('#skies',skies,mode,selectWeather)
 $('#season i').innerHTML=symbol(seasons[season])
 $('#season span').textContent=t(seasons[season])
 label($('#season'),t('season')+' · '+t(seasons[season]))
 choices('#seasons',seasons,seasons[season],key=>selectSeason(seasons.indexOf(key)))
}
function selectWeather(next){
 mode=next
 weather=mode==='auto'&&current?current:simulate(mode)
 weatherUI()
 applyClimate()
}
function selectSeason(index){
 season=index
 weatherUI()
 applyClimate()
}
function applyClimate(){
 stage.dataset.season=seasons[season]
 stage.dataset.weather=weather.kind
 const snow=season===3||weather.kind==='flurry'
 const art=snow?'snow':['spring','meadow','autumn'][season]
 const courtyard=snow?'frost':'drive'
 if(yard.dataset.art!==courtyard){
   yard.dataset.art=courtyard
   yard.src='/hd/'+courtyard+'-3840.webp'
 }
 const base=$('#base')
 if(base.dataset.art!==art){
   base.dataset.art=art
   base.sizes='max(145vw, 212vh)'
   base.srcset=`/hd/${art}-3840.webp 3840w, /hd/${art}-5760.webp 5760w`
   base.src='/hd/'+art+'-3840.webp'
 }
 $('#winter-ground').hidden=!snow
 stage.style.setProperty('--gust',Math.max(2,22-weather.speed*.45)+'s')
 stage.style.setProperty('--mist',weather.kind==='fog'?.67:weather.cover*.17)
 stage.style.setProperty('--cover',weather.cover)
 stage.style.setProperty('--storm',weather.kind==='rain'?.42:weather.cover*.11)
 update()
}
function render(){
 document.documentElement.lang=zh?'zh':'en'
 document.documentElement.classList.toggle('still',still)
 label($('#home'),t('home'))
 label(slider,t('scrub'))
 label($('#quest'),t('quest'))
 label(modelX,t('wings'));label(modelY,t('flash'))
 for(const key of ['mill','lamp'])label($('#'+key),t(key))
 for(const a of party.actors)label(a.button,t(a.action))
 button('sound','sound',$('#sound').getAttribute('aria-pressed')==='true'?'sound':'mute')
 button('menu','menu');button('close','close');button('next','next','right')
 button('play',playing?'pause':'play')
 $('#play').setAttribute('aria-pressed',playing)
 button('focus',close>.5?'wide':'focus',close>.5?'return':'lens')
 $('#motion').textContent=t(still?'animate':'motion')
 $('#now').textContent=t('now')
 $('#lang').textContent=t('lang')
 weatherUI()
 refreshQuest()
 choices('#places',Object.keys(destinations),null,key=>go(destinations[key]))
 if(menu.open)show(!$('#discover').hidden)
}
function show(discover){
 $('#settings').hidden=discover
 $('#discover').hidden=!discover
 $('h1').textContent=t(discover?'quest':'menu')
 if(discover){
   $('#discover p').textContent=t($('#release').hidden?'guide':'complete')
   $('#release').textContent=t('release')
   $('#tasks').replaceChildren(...Object.entries(missions).map(([key,position])=>{
     const item=document.createElement('button')
     item.textContent=(collected.has(key)?'✦  ':'✧  ')+t(key)
     item.classList.toggle('found',collected.has(key))
     item.onclick=()=>{
       go(position)
       const target=party.actors.find(a=>a.action===key)?.button||({wings:modelX,flash:modelY})[key]||$('#'+key)
       target.classList.remove('marked')
       void target.offsetWidth
       target.classList.add('marked')
       setTimeout(()=>target.classList.remove('marked'),4600)
     }
     return item
   }))
 }
 if(!menu.open)menu.showModal()
}
function stop(){
 if(playing){playing=false;button('play','play');$('#play').setAttribute('aria-pressed','false')}
}
function go(h){
 stop()
 menu.close()
 window.scrollTo({top:maxScroll*h/24,behavior:still?'instant':'smooth'})
}
$('#home').onclick=()=>go(0)
$('#menu').onclick=()=>show(false)
$('#quest').onclick=()=>show(true)
$('#close').onclick=()=>menu.close()
menu.onclick=e=>{
 if(e.target!==menu)return
 const rect=menu.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)menu.close()
}
$('#lang').onclick=()=>{zh=!zh;render()}
$('#motion').onclick=()=>{still=!still;stop();render();update()}
$('#sound').onclick=async()=>{
 const on=await toggleRiver()
 $('#sound').setAttribute('aria-pressed',on)
 button('sound','sound',on?'sound':'mute')
}
$('#now').onclick=()=>go((newYorkNow().hour+16)%24)
$('#release').onclick=()=>{menu.close();magic('lantern',stage,still)}
$('#focus').onclick=()=>go(close>.5?0:6)
$('#season').onclick=()=>selectSeason((season+1)%4)
$('#weather').onclick=()=>selectWeather(skies[(skies.indexOf(mode)+1)%skies.length])
$('#next').onclick=()=>go([1,4,6,9,11,14,17,22,24].find(p=>p>hours+.02)??0)
$('#play').onclick=()=>{
 if(playing){stop();return}
 playing=true;autopos=hours
 button('play','pause')
 $('#play').setAttribute('aria-pressed','true')
}
slider.oninput=()=>{
 stop()
 window.scrollTo({top:maxScroll*Number(slider.value)/1440,behavior:'instant'})
}
for(const type of ['wheel','touchstart','pointerdown','keydown']){
 window.addEventListener(type,e=>{if(!$('#play').contains(e.target))stop()},{passive:true})
}

// Camera keys are elapsed hours, focus in painting coordinates, zoom.
const shots=[
 [0,.455,.5,1],[1,.455,.69,1.45],[2.4,.24,.55,1.24],
 [4,.79,.477,1.32],[5.5,.84,.62,1.64],[7,.874,.63,1.7],
 [8.7,.555,.52,1.04],[11,.455,.54,1],[13,.765,.473,1.31],
 [14,.455,.5,1],[16,.35,.36,1.26],[19,.455,.47,1],
 [21,.29,.56,1.22],[24,.455,.5,1]
]
function compose(){
 const narrow=width<=height
 const k=Math.max(1,shots.findIndex(s=>s[0]>=hours))
 const a=shots[k-1],b=shots[k]
 const t=(hours-a[0])/(b[0]-a[0])
 const mix=still?Number(t>.5):ease(t)
 const [_,cx,cy,zoom]=a.map((v,i)=>v+(b[i]-v)*mix)
 const wide=Math.max(width, height*(narrow?Math.min(1.7,width/height*3.12):1.54))
 const tall=Math.max(height,width/2.18)
 const z=narrow?1+(zoom-1)*.51:zoom
 const w=wide*z,h=tall*z
 const towerFocus=ease(Math.min(hours-2.4, 5.6-hours)/1.4)+ease((1.6-Math.abs(hours-13))/.95)
 const focusX=narrow?cx+(.838-cx)*towerFocus:cx
 const x=clamp(width/2-focusX*w,width-w,0)
 const y=clamp(height/2-cy*h,height-h,0)
 for(const layer of [world,drive]){
   layer.style.width=w+'px'
   layer.style.height=h+'px'
   layer.style.transform=`translate3d(${x}px,${y}px,0)`
 }
 party.layout(w,h,width)
 const cast=$('#cast')
 const away=ease((cx-.55)/.18)
 cast.style.opacity=1-away
 cast.inert=away>.6
 const old=close
 close=still?Number(hours>=5&&hours<7.2):ease(Math.min(hours-4.6,7.68-hours)/.85)
 const pan=ease((hours-5.4)/1.4)
 world.style.visibility=close===1?'hidden':'visible'
 world.inert=close>.5
 if((old>.5)!==(close>.5))button('focus',close>.5?'wide':'focus',close>.5?'return':'lens')
 yard.style.opacity=close
 yard.style.transform=`scale(${1.12-.09*close}) translateX(${(0.5-pan)*2}%)`
 const blend=(a,b)=>a+(b-a)*close

  // The SVGs use the same units per metre and about 10 units of padding
  // below the tyres. Move the pair as one so scrolling preserves perspective.
  const closeWidth = narrow
    ? Math.min(width * 0.61, height * 0.54)
    : Math.min(width * 0.415, height * 0.8)
  const xWidth = blend(w * 0.146, closeWidth)
  const center = width * ((narrow ? 0.492 : 0.65) + pan * 0.01)
  const pairCenter = blend(w * 0.868, center - x)
  const road = blend(h * 0.73, height * (narrow ? 0.8 : 0.85) - y)
  const pixelScale = xWidth / modelX.querySelector('svg').viewBox.baseVal.width
  function placeCar(button, left, lift, depth) {
    const box = button.querySelector('svg').viewBox.baseVal
    const scale = pixelScale * depth
    const carWidth = box.width * scale
    const carHeight = box.height * scale
    const px = pairCenter + pixelScale * left
    const py = road - pixelScale * lift - (box.height - 10) * scale
    Object.assign(button.style, {
      left: px + 'px',
      top: py + 'px',
      width: carWidth + 'px',
    })
    const visibleWidth =
      Math.min(px + x + carWidth, width) - Math.max(px + x, 0)
    const visibleHeight =
      Math.min(py + y + carHeight, height) - Math.max(py + y, 0)
    button.inert = visibleWidth < 24 || visibleHeight < 18
  }
  // The farther bay reduces the apparent size of the Juniper by 13%.
  placeCar(modelY, -669, 51, 0.87)
  placeCar(modelX, -219, 0, 1)
}
function update(){
 if(!maxScroll)return
 hours=clamp(scrollY/maxScroll)*24
 const hour=(8+hours)%24
 const mins=Math.round(hour*60)%1440
 const hh=String(Math.floor(mins/60)).padStart(2,'0')
 clock.textContent=hh+':'+String(mins%60).padStart(2,'0')
 slider.value=Math.round(hours*60)
 slider.setAttribute('aria-valuetext',clock.textContent)
 slider.style.setProperty('--progress',hours/24*100+'%')
 const local=season===today.season&&mode==='auto'&&current
 const sunup=local?current.sunrise:[6.2,5.5,6.8,7.2][season]
 const sundown=local?current.sunset:[19.5,20.4,18,16.65][season]
 const light=Math.min(hour-sunup,sundown-hour)
 const night=1-ease((light+1.2)/2)
 const gold=1-ease(Math.abs(light-.27)/1.98)
 const lunar=light<0
 const travel=lunar?((hour-sundown+24)%24)/(24-sundown+sunup):(hour-sunup)/(sundown-sunup)
 const orb=$('#orb')
 orb.classList.toggle('moon',lunar)
 orb.style.left=21+travel*37+'%'
 orb.style.top=51-36*Math.sin(Math.PI*travel)+'%'
 orb.style.opacity=(1-weather.cover*.88)*ease(Math.abs(light)*1.65)
 $('#night').style.opacity=night
 $('#winter-ground').style.opacity=night*.84
 stage.style.setProperty('--night',night)
 stage.style.setProperty('--gold',gold)
 stage.style.setProperty('--warm',lightOverride==null?night:Number(lightOverride))
 stage.style.setProperty('--shadow',(lunar?0:52-travel*104)+'deg')
 stage.style.setProperty('--length',lunar?'7%':(12+Math.abs(50-travel*100))+'%')
 yard.style.filter='brightness('+(1-weather.cover*.09)+')'
 const shade=1-.22*night-.068*weather.cover
 drive.style.filter=`brightness(${shade})`
 $('#cast').style.filter=`brightness(${shade})`
 $('#lamp').setAttribute('aria-pressed',String(lightOverride??night>.35))
 compose()
 scene={hour,season,weather,night,still,close,gold}
 paint(0)
}
function paint(dt){
 if(close<1){
  clouds(weather,hours+8,dt,scene.night,scene.gold)
  party.tick(dt,scene)
 }
 air.draw(dt,scene)
}
function resize(){
 width=stage.clientWidth;height=stage.clientHeight
 maxScroll=$('main').offsetHeight-height
 air.resize(width,height)
 update()
}
function loop(time){
 requestAnimationFrame(loop)
 if(document.hidden||menu.open||time-lastFrame<32)return
 const dt=clamp((time-lastFrame)/1000,0,.08)
 lastFrame=time
 if(playing){
  autopos=(autopos+dt*.25)%24
  window.scrollTo({top:autopos/24*maxScroll,behavior:'instant'})
 }
 if(!still)paint(dt)
}
window.addEventListener('scroll',update,{passive:true})
window.addEventListener('resize',resize)
setInterval(()=>{
 const now=newYorkNow()
 if(now.year!==today.year){
  $('#cast').replaceChildren()
  party=travelers($('#cast'),now.year,interact)
  render()
 }
 if(now.season!==today.season&&season===today.season)season=now.season
 today=now
 if(seasons[season]!==stage.dataset.season||!$('#cast .actor')?.style.width){weatherUI();applyClimate()}
},60000)
render()
applyClimate()
resize()
syncWeather((data,source)=>{
 current=data
 status=source
 if(mode==='auto')selectWeather(mode)
})
requestAnimationFrame(loop)
hint(t('welcome'))
if(fromUs&&!still&&scrollY===0){
 const intro=world.animate([{opacity:.55},{opacity:1}],{duration:1300})
 window.addEventListener('scroll',()=>intro.cancel(),{once:true})
}

