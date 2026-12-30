// Fixed public location. No device location, credentials or referrer.
const url = 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
 latitude:'40.7128',longitude:'-74.006',timezone:'America/New_York',forecast_days:1,
 current:'temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,precipitation,snowfall',
 daily:'sunrise,sunset'
})
const interval=15*60*1000
export function newYorkNow(){
 const fields=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'numeric',year:'numeric',hourCycle:'h23',hour:'numeric',minute:'numeric'}).formatToParts()
 const read=key=>Number(fields.find(f=>f.type===key).value)
 return {season:Math.floor((read('month')%12)/3+3)%4,year:read('year'),hour:read('hour')+read('minute')/60}
}
const clock=value=>{
 const [h,m]=value.split('T')[1].split(':').map(Number)
 return h+m/60
}
export function conditions({current:c,daily}){
 const code=c.weather_code
 if(![code,c.temperature_2m,c.cloud_cover,c.wind_speed_10m,c.wind_direction_10m].every(Number.isFinite)) throw new Error('Incomplete weather')
 const snow=c.snowfall>0||[71,73,75,77,85,86].includes(code)
 const wet=c.precipitation>0 || code>=51
 const kind=snow?'flurry':wet?'rain':code>=45?'fog':c.wind_speed_10m>=23?'wind':c.cloud_cover>=50?'cloud':'clear'
 const sunrise=clock(daily.sunrise[0]), sunset=clock(daily.sunset[0])
 if(!Number.isFinite(sunrise+sunset))throw new Error('Invalid daylight hours')
 return {kind,code,cover:c.cloud_cover/100,speed:c.wind_speed_10m,direction:c.wind_direction_10m,temp:c.temperature_2m,
 intensity:Math.min(1,0.38+c.precipitation*0.4+c.snowfall*0.8), sunrise,sunset, observed:c.time.slice(11,16),stamp:Date.now()}
}
export function syncWeather(update){
 let last,attempt=0,busy=false
 async function fetchWeather(){
  if(busy||document.hidden||Date.now()-attempt<interval)return
  attempt=Date.now()
  busy=true
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),9000)
  try{
   const res=await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
   if(!res.ok)throw new Error('Weather unavailable')
   last=conditions(await res.json())
   update(last,'live')
  }catch{
   if(last&&Date.now()-last.stamp<interval*4)update(last,'cached')
   else update(null,'offline')
  }finally{busy=false;clearTimeout(timeout)}
 }
 fetchWeather()
 setInterval(fetchWeather,60000)
 document.addEventListener('visibilitychange',fetchWeather)
}
export function simulate(kind){
 const [cover,speed]=({clear:[.08,6],wind:[.47,45],rain:[.98,23],flurry:[.82,12]})[kind]||[.18,9]
 return {kind:kind==='auto'?'clear':kind,cover,speed,direction:285,intensity:.82}
}

// Paint the banks behind the observatory. Hours scrub parallax, elapsed
// seconds drive the wind even while the visitor holds the clock still.
export function cloudBanks(root){
 const clouds=Array.from({length:9},(_,i)=>{
  const img=new Image()
  img.src='/hd/cloud-'+(i%2)+'.webp'
  img.alt=''
  img.style.top=[55,38,61,18,45,0,30,-7,46][i]+'%'
  img.style.width=[61,45,51,69,74,88,74,85,93][i]+'%'
  root.append(img)
  return img
 })
 let phase=0
 return ({cover,speed,direction},hour,delta,night,gold)=>{
   const drift=-Math.sin(direction*Math.PI/180)
   phase+=delta*(.001+speed*.00023)*(Math.abs(drift)<.08?.12:drift)
   for(const [i,cloud] of clouds.entries()){
    const extent=1.15+parseInt(cloud.style.width)/100
    const u=(phase+(hour-8)*.032)*(1+i*.085)+i*.53+.67
    const left=((u%extent)+extent)%extent-extent+1
    cloud.style.transform=`translate3d(${left*10000/parseInt(cloud.style.width)}%,${Math.sin(phase*16+i+hour)*9}%,0)`
    cloud.style.opacity=Math.max(0,Math.min(.96,(cover*10-i)*.83))*(1-.58*night)
   }
   root.style.filter=`brightness(${1.09-cover*.17-night*.37}) sepia(${gold*.68}) hue-rotate(${-gold*24}deg)`
 }
}
