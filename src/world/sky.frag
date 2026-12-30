varying vec2 vUv;
uniform vec2 size;
uniform vec3 gain,air;
uniform float veil,windowLight,cityScale,empireX;
uniform bool tour;
uniform float horizon,cityOffset,t,phase,night,gold,cover,fog,solar,drift;
uniform sampler2D skyline,windows,noiseMap;

float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
float fbm(vec2 p){
 return noise(p)*.5+noise(p*2.08+12.)*.25+noise(p*4.3)*.14+noise(p*8.7)*.075+noise(p*17.5)*.035;
}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec3 pigment(vec3 day,vec3 dusk,vec3 dark){
 return mix(mix(day,dusk,gold),dark,night);
}
void main(){
 vec2 pos=(vec2(vUv.x,1.-vUv.y)-vec2(.5,0.))*size;
 float river=pos.y-horizon;
 // The path is opaque below this line.
 if(!tour && river>207.){gl_FragColor=vec4(.09,.23,.36,1.);return;}
 float alt=max(0.,-river)/horizon;
 vec2 sky=vec2(pos.x-cityOffset,river);
 vec3 top=pigment(vec3(.069,.45,.86),vec3(.27,.26,.61),vec3(.035,.055,.21));
 vec3 edge=pigment(vec3(.89,.99,.98),vec3(1.,.68,.32),vec3(.36,.37,.69));
 vec3 mid=pigment(vec3(.28,.79,.99),vec3(1.,.45,.39),vec3(.09,.19,.45));
 vec3 col=mix(mix(edge,mid,smoothstep(0.,.58,alt)),top,smoothstep(.38,1.08,alt));
 col=mix(col,vec3(.53,.61,.72)*(1.-night*.72),cover*.68);
 vec2 starUV=(sky+vec2(0.,t*.2))/32.;
 float seed=hash(floor(starUV));
 vec2 local=fract(starUV)-.17-.66*vec2(fract(seed*12.),fract(seed*77.));
 float star=1.-smoothstep(.003,.02+seed*.023,length(local));
 if(seed>.92)star+=max(0.,1.-min(abs(local.x),abs(local.y))*85.)*max(0.,1.-length(local)*6.);
 col+=night*star*(.67+.32*sin(t*2.+seed*200.));
 float orb=length(pos-vec2((solar-.72)*size.x*.81,horizon*(1.-.76*sin(solar*3.141593))));
 float radius=mix(39.,33.,night);
 vec3 shine=pigment(vec3(1.,1.,.77),vec3(1.,.74,.34),vec3(.5,.87,1.));
 col+=shine*(.65*exp(-orb/79.)+.21*exp(-orb/210.))*(1.-cover*.79);
 col=mix(col,vec3(1.,.999,.85),(1.-smoothstep(radius-1.,radius+1.,orb))*(1.-smoothstep(.48,1.,cover)));
 if(river<0.){
 // Two wind fields with independent scales and elevated cumulus tops.
 for(int i=0;i<2;i++){
 float layer=float(i);
 vec2 p=vec2(sky.x-drift*(1.+layer*.65)-sin(phase*.2617994)*(252.+layer*120.),river);
 p+=vec2(layer*731.,0.);
 float band=fbm(vec2(p.x*.0029,11.+layer*17.+t*.004));
 float topY=-(.13+layer*.23+band*band*.75)*horizon;
 vec2 uv=p*vec2(.005,.009)*(1.+layer*.24);
 float field=fbm(uv+vec2(0.,t*.012+cos(phase*.2617994)))+.21*band-.69+cover*.25;
 field-=max(0.,(topY-p.y)*.003);
 field-=max(0.,(p.y+horizon*(.23+layer*.18))*.009);
 float mask=smoothstep(-.009,.013,field);
 vec3 shade=pigment(vec3(.64,.83,.98),vec3(.79,.39,.51),vec3(.12,.20,.47));
 vec3 white=pigment(vec3(1.,1.,.975),vec3(1.,.85,.55),vec3(.38,.53,.82));
 float lit=clamp(1.-field*4.-(p.y-topY)/280.,0.,1.);
 vec3 cloud=mix(shade,white,smoothstep(.26,.79,lit));
 cloud+=.075*(1.-smoothstep(.0,.042,field));
 cloud*=1.-cover*.31;
 col=mix(col,cloud,mask*(.94-layer*.1));
 }
 }
 vec2 coord=vec2(sky.x/3000.,-river/380.)/cityScale+vec2(.5,0.);
 if(river>0.){
 float distortion=fbm(vec2(pos.x*.021,river*.42+t*.66))-.5;
 coord.y=river/(194.*cityScale)+distortion*.27;
 coord.x+=distortion*.046;
 }
 coord.y=max(0.,coord.y);
 // Sample continuous U coordinates with wrapS=RepeatWrapping. Applying
 // fract before sampling spikes the mip level at each panorama seam.
 vec4 city=texture2D(skyline,coord);
 vec4 lightMap=texture2D(windows,coord);
 coord.x=fract(coord.x);
 vec3 dots=lightMap.rgb*lightMap.a;
 vec2 tower=vec2((coord.x-.5)*3000.-empireX,coord.y*380.);
 // Fade the upper floors, lantern and antenna in successively at dusk.
 float crown=(1.-smoothstep(34.,56.,abs(tower.x)))*smoothstep(209.,223.,tower.y);
 float level=clamp((tower.y-213.)/142.,0.,1.);
 float bulbs=smoothstep(.04,.55,night+.16*gold-level*.28);
 dots*=1.-smoothstep(.87,1.,coord.y)*step(0.,river);
 float schedule=hash(floor(coord*vec2(117.,19.)));
 float lit=smoothstep(.14,1.,windowLight+schedule*.28);
 lit=mix(lit,bulbs,crown);
 // Glass and sunlit upper floors catch more low-angle light than the street.
 float facing=smoothstep(.40,.91,dot(city.rgb,vec3(.26,.62,.12)));
 float sunward=1.-smoothstep(0.,.49,abs(pos.x/size.x-(solar-.72)*.81));
 float sunlight=(1.-cover)*(1.-night)*sunward*facing;
 vec3 buildings=mix(city.rgb*gain,air,veil);
 buildings+=vec3(1.,.69,.31)*sunlight*(.085+.28*gold);
 buildings+=dots*lit*mix(.84+.16*sin(t*.75+schedule*19.),1.,crown);
 if(river<0.){
 if(coord.y<1.){
   col=mix(col,buildings,city.a);
   col+=dots*lit*(1.-city.a);
 }
 col=mix(col,edge,(1.-smoothstep(0.,.32,alt))*(.10+.23*fog));
 }else{
 vec3 sea=pigment(vec3(.07,.61,.82),vec3(.49,.36,.59),vec3(.045,.11,.32));
 float n=fbm(vec2(pos.x*.018+t*.17,river*.37+t*.59));
 float wave=smoothstep(.54,.81,n);
 col=mix(edge,sea,.47+.49*smoothstep(0.,170.,river)-wave*.27);
 col=mix(col,buildings,.36*city.a*(1.-smoothstep(.73,1.,coord.y)))+dots*lit*.52;
 float line=exp(-abs(pos.x-(solar-.72)*size.x*.81)/(48.+river*.34));
 col+=shine*wave*(line*1.25+.4)*(1.-cover*.76);
 col+=smoothstep(.72,.8,n)*(.69-.49*night);
 }
 col+=.016*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
}
