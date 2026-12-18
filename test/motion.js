// Original image files are unchanged. All animation runs in the optional viewer.
;(()=>{
'use strict'
const dialog=$('#cinema'),screen=$('#screen'),canvas=$('#film'),ctx=canvas.getContext('2d',{alpha:false})
const scrub=$('#scrub'),playing=$('#playing'),listen=$('#listen'),touch=$('#touchArt'),poem=$('#poem')
let figure,id,work,art,portrait=false,elapsed=0,started=0,raf=0,duration=0,running=false,last=-1,events=[],moving=false,wasRunning=false,previousPlaying=false,hasSound=true
let W,H,source,frame,buffer,original,output,terrain,noiseMap
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max
const sat=x=>max(0,min(1,x)),linear=(a,b,t)=>sat((t-a)/(b-a))
function ramp(a,b,t){const u=linear(a,b,t);return u*u*(3-2*u)}
const env=(a,b,c,d,v)=>ramp(a,b,v)*(1-ramp(c,d,v))
const ellipse=(x,y,rx,ry)=>1-ramp(.18,1,(x/rx)**2+(y/ry)**2)
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rand=random(3485)
const motes=Array.from({length:84},()=>[rand(),rand(),rand(),rand()])
const tracks=[null,[[0.6,513,0.69],[2.18,532,0.71],[4.6,145,0.57],[5.2,481,0.65],[6.94,481,0.77]],[[0.6,240,0.67],[1.56,410,0.74],[2.08,85,0.59],[2.6,452,0.64],[4.6,240,0.68],[5.56,85,0.6],[6.66,452,0.57],[8.38,440,0.69],[9.38,486,0.66]],[[0.22,514,0.79],[0.7,579,0.73],[1.72,643,0.62],[2.18,385,0.62],[2.66,514,0.75],[3.12,515,0.63],[4.02,515,0.6],[4.44,516,0.79],[5.34,566,0.82],[5.88,515,0.77],[6.3,342,0.67],[6.76,515,0.8],[7.64,515,0.69],[8.08,582,0.65],[8.58,515,0.59],[9.0,648,0.8],[9.44,385,0.6],[9.88,511,0.73]],[[0.04,513,0.64],[1.32,649,0.63],[2.14,482,0.81],[2.98,474,0.59],[4.56,515,0.89],[5.4,410,0.66],[7.06,581,0.68],[7.92,445,0.6],[9.26,433,0.77],[10.1,385,0.68]],[[0.56,331,0.62],[1.52,408,0.65],[2.46,482,0.71],[3.32,483,0.69],[5.02,480,0.59],[5.88,480,0.63],[6.8,533,0.71],[7.64,298,0.76],[8.64,486,0.61],[9.56,537,0.72],[10.38,312,0.71]],[[0.52,401,0.73],[1.02,580,0.71],[1.46,579,0.6],[1.9,513,0.58],[2.38,514,0.59],[3.24,513,0.81],[4.16,384,0.7],[4.58,384,0.69],[5.9,580,0.64],[6.32,580,0.62],[6.78,514,0.64],[7.64,514,0.7],[8.48,288,0.65],[8.92,289,0.81],[9.54,288,0.69],[10.18,513,0.71]],[[0.54,514,0.63],[1.4,513,0.66],[3.28,580,0.6],[5.02,289,0.61],[6.9,290,0.71],[8.86,649,0.76]]]
const boya=tracks[4]
const dimensions=[null,[393,1024],[304,640],[635,850],[1258,500],[330,723],[1467,378],[900,674],[426,724]]
const musicNames=['','孔子讀易','佩蘭','酒狂','流水','佩蘭','流水','平沙落雁','']
const gestures=['','拂松風','逗小貓','落花瓣','撥一弦','奏一音','調琴弦','送飛鴻','引山風']
const descriptions=['','松枝輕搖，香煙從几上升起','茶煙升起，左下角的貓擺動尾巴','松影搖動，花瓣飄落，庭中孔雀回首','伯牙撥弦，墨紋隨琴聲傳向鍾子期','琴弦震動，衣袖輕拂，聽者微微俯首','女子調弦，紅衣女子的披帛隨風微動','飛鴻掠過，松梢迎風','高士停琴獨坐，山霧掠過遠山']
const icons={
 play:'<path fill="currentColor" d="M6 4l13 8-13 8z"/>',
 pause:'<path stroke-width="3" d="M8 5v14M16 5v14"/>',
 on:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14"/>',
 off:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 strings:'<path d="M2 4h20M2 9h4c4 0 4-6 7-6s3 6 9 6M2 14q7 0 10 4t10-4M2 20h20"/>',
 wind:'<path d="M2 8h12a3 3 0 1 0-3-3M5 12h14a2.5 2.5 0 1 0-2.5-2.5M2 16h11a3 3 0 1 1-3 3"/>'
}
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[id]+'</svg>'
function labelButton(button,id,title){
 button.innerHTML=icon(id);button.title=title;button.setAttribute('aria-label',title)
}
function makeCanvas(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})
}
function prepare(){
 ;[W,H]=dimensions[id]
 source=makeCanvas(W,H)
 if(portrait)source.drawImage(art,0,19,213,362,0,0,W,H)
 else source.drawImage(art,0,0,W,H)
 original=source.getImageData(0,0,W,H).data
 frame=source.createImageData(W,H);output=frame.data;output.set(original)
 if(portrait)prepareValley()
 else if(id===4)prepareFigures();else makeLayers()
}
// Bilinear lookup of the original silk at the local joint coordinates.
function sample(k,x,y){
 x=clamp(x,0,W-1.01);y=clamp(y,0,H-1.01)
 const u=x|0,v=y|0,i=(v*W+u)*4,j=i+4*W,s=x-u,t=y-v
 for(let c=0;c<3;c++){
  const a=original[i+c],b=original[j+c]
  output[k+c]=(a+(original[i+c+4]-a)*s)*(1-t)+(b+(original[j+c+4]-b)*s)*t
 }
}
// Points correspond to the silks and album leaf in the project. Only these joints move.
function makeLayers(){
 buffer=[]
 function patch(x,y,rx,ry,vx,vy,drive,phase=0,tilt=0){
  const vertices=[]
  for(let j=max(0,y-ry);j<min(H,y+ry);j++)for(let i=max(0,x-rx);i<min(W,x+rx);i++){
   const m=ellipse(i-x,j-y,rx,ry)
   if(m>0)vertices.push((j*W+i)*4,i,j,(vx-tilt*(j-y))*m,(vy+tilt*(i-x))*m)
  }
  buffer.push({v:new Float32Array(vertices),drive,phase})
 }
 function twig(x,y,rx,ry,m,p){patch(x,y,rx,ry,m,.44*m,'breeze',p,.028)}
 switch(id){
 case 1:
  twig(121,294,59,43,5,.3);twig(269,317,57,46,5.7,1.3);twig(154,357,34,36,-3,2)
  twig(86,550,61,62,6.6,1.1);twig(136,470,68,78,5.6,.5);twig(310,452,45,61,5,2)
  twig(336,605,29,58,3.1,.5)
  patch(217,671,17,12,-1,4,'pluck');patch(311,705,20,24,-2,3,'nod')
  break
 case 2:
  twig(119,90,47,67,4,.1);twig(246,115,55,96,4,1)
  patch(18,534,13,18,6,1.3,'tail',0,.12);patch(34,548,10,10,1.6,-2,'tail',1)
  patch(116,490,22,23,2,3.1,'bow',1);patch(158,558,19,20,-1,2,'bow',.2)
  patch(103,383,14,11,1,3,'pluck')
  break
 case 3:
  twig(172,187,67,83,5.4,0);twig(406,206,50,61,6,1);twig(277,261,46,31,3,1)
  twig(469,708,57,55,4.1,2);twig(365,715,54,62,3.7,.6)
  patch(309,697,17,29,5,3,'bow',0,.11);patch(248,703,19,23,-4,2,'bow',1,.2)
  patch(514,500,29,30,-6,1,'fan',1,-.11);patch(238,461,36,37,-2,3,'bow',1.2)
  break
 case 5:
  patch(109,449,25,22,-2,5,'pluck');patch(201,448,27,19,4,1,'bow',0)
  patch(163,371,27,33,1,3.4,'nod');patch(252,501,31,36,-4.5,2.2,'nod',1,-.06)
  patch(244,606,48,54,3,1.5,'breeze',1);patch(51,412,31,45,-2.8,1,'breeze',2)
  break
 case 6:
  twig(990,94,68,48,4.5,1.6);twig(1147,86,41,48,4,.5)
  patch(818,223,25,19,2,5,'pluck');patch(825,147,30,40,1,4,'nod')
  patch(1019,232,26,42,4,1,'breeze',.2);patch(1048,151,34,37,-4,3,'nod',.5,-.05)
  patch(1220,101,34,34,-2,2.4,'bow',.2);patch(1288,249,47,35,5.6,-2,'breeze',1.5)
  break
 case 7:
  twig(484,356,43,30,4.6,.2);twig(414,406,41,28,4.9,.75)
  twig(357,456,41,27,2.6,1.4);twig(428,321,20,24,2,1)
  patch(551,404,14,9,2,2.7,'pluck')
  break
 }
}
let breezePower=0
function moveLayers(t){
 let pluck=0,nod=0,boost=0
 for(const [at] of tracks[id].concat(events)){
  const age=t-at
  pluck+=env(-.19,-.04,0,.13,age)-.45*env(.01,.11,.12,.35,age)
  nod+=env(.18,.83,1,1.81,age)
 }
 for(const [at] of events)boost=max(boost,env(0,.34,.74,2.05,t-at))
 breezePower=boost
 output.set(original)
 for(const {v,drive,phase:p} of buffer){
  const strength={
   breeze:(.63*sin(t*1.7+p)+.25*cos(t*3.04+p)+.17*sin(4.8*t+.44*p))*(1+.6*boost)+.43*boost,
   tail:sin(4*t+p+boost*3)*(.68+.5*boost),fan:.82*sin(t*2.9)+boost*.3,
   pluck,nod:min(1,nod),bow:.86*sin(1.93*t+p)+boost*.44
  }[drive]*env(0,.44,11.5,12,t)
  if(Math.abs(strength)<.002)continue
  for(let j=0;j<v.length;j+=5)sample(v[j],v[j+1]-v[j+3]*strength,v[j+2]-v[j+4]*strength)
 }
 source.putImageData(frame,0,0)
}
function smoke(x,y,h,t,amount){
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let j=0;j<4;j++){
  const color=ctx.createLinearGradient(x,y,x,y-h)
  color.addColorStop(0,'rgba(255,239,200,.28)')
  color.addColorStop(.36,'rgba(249,236,219,.48)')
  color.addColorStop(1,'rgba(255,251,242,0)')
  ctx.beginPath()
  for(let i=0;i<=72;i++){
   const p=i/72,phase=t*1.86-p*9.1+.33*j
   const curl=p*h*(.15*sin(phase)+.13*cos(t*.74-p*4)-.13*breezePower)+sin(p*14-.95*t)*2
   ctx.lineTo(x+curl+p*(j-1)*2.4,y-h*p)
  }
  ctx.globalAlpha=amount*(j===0?.54:.18)
  ctx.lineWidth=[1.4,3.5,6,10][j];ctx.strokeStyle=color;ctx.stroke()
 }
 ctx.restore()
}
function strings(x,y,length,rotation,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation)
 for(const [at,f] of tracks[id].concat(events)){
  const d=t-at;if(d<0||d>1.45)continue
  for(let q=0;q<3;q++){
   ctx.beginPath()
   const a=Math.exp(-2.8*d)
   for(let j=0;j<=60;j++){
    const u=j/60
    ctx.lineTo(u*length,1.6*q+a*2.2*sin(u*Math.PI)*sin(40*d+q*.6))
   }
   ctx.strokeStyle='rgba(253,224,151,'+.95*a+')';ctx.lineWidth=1;ctx.stroke()
  }
  ctx.beginPath();ctx.ellipse(length*.14,2,length*(.02+.29*d),1+11*d,0,0,TAU)
  ctx.strokeStyle='rgba(255,236,194,'+(.73*Math.exp(-2.6*d))+')';ctx.stroke()
 }
 ctx.restore()
}
function petals(t,extra=false){
 for(let j=0;j<19;j++){
  const [a,b,c,s]=motes[j]
  const p=extra?(t-.56*a)*.37:(a+t*(.102+b*.048))%1
  if(p<=0||p>=1)continue
  const x=clamp(203+c*111+sin(p*7+j)*18+p*112+24*breezePower,109,544)
  const y=277+b*78+p*(338+c*99)
  ctx.save();ctx.translate(x,y);ctx.rotate(p*12+c*4)
  ctx.scale(3.2+3.8*s,1.1+2.9*Math.abs(sin(19*p+t)))
  ctx.globalAlpha=env(0,.09,.78,1,p)*.83
  ctx.fillStyle=['#dbaf9e','#d6bd9e','#b67065','#e7d8ba'][j%4]
  ctx.beginPath();ctx.moveTo(-1,0);ctx.bezierCurveTo(-.5,-1.48,1.35,-.98,1,0)
  ctx.bezierCurveTo(.85,1.14,-.42,.67,-1,0);ctx.fill();ctx.restore()
 }
}
function geese(t,offset=0){
 for(let j=0;j<6;j++){
  const p=(t-.37*j)/9.7
  if(p<=0||p>=1)continue
  const x=590-p*385,y=285-135*p+Math.abs(2-j)*9+offset+5*sin(j+t*.8)
  const beat=sin(5.36*t-j*1.9)
  ctx.save();ctx.translate(x,y);ctx.rotate(-.13)
  const s=(1-.5*p)*(.95+motes[j][2]*.35);ctx.scale(s,s)
  ctx.fillStyle='#373a33';ctx.globalAlpha=.85*env(0,.11,.79,1,p)
  ctx.beginPath();ctx.moveTo(-7,1);ctx.lineTo(-4,-.4);ctx.lineTo(0,-.3)
  ctx.quadraticCurveTo(-5,-3-6*beat,-12,-2-9*beat)
  ctx.quadraticCurveTo(-7,-5-6*beat,1,-1.5)
  ctx.quadraticCurveTo(5,-6-4*beat,14,-6-8*beat)
  ctx.quadraticCurveTo(6,-4-4*beat,3,.4);ctx.lineTo(7,2);ctx.lineTo(1,2.4);ctx.closePath();ctx.fill();ctx.restore()
 }
}
function atmosphere(t){
 ctx.save()
 ctx.globalAlpha=env(0,.33,11.46,12,t)
 if(id===1){
  smoke(177,642,96,t,1.18);strings(194,676,77,-.028,t)
  for(let j=0;j<10;j++){
   const [a,b,c]=motes[j],p=(a+.105*t)%1
   const x=94+180*b+29*sin(t+c*13)+22*breezePower,y=374+253*p+50*c
   ctx.save();ctx.translate(x,y);ctx.rotate(8*p+sin(t+c))
   ctx.globalAlpha=.74*env(0,.2,.82,1,p);ctx.fillStyle='#403d29';ctx.fillRect(-.68,-4,1.36,8);ctx.restore()
  }
 }
 if(id===2){smoke(143,510,56,t,1);smoke(277,547,47,t+.54,.78);strings(97,386,97,.012,t)}
 if(id===3){smoke(315,499,67,t,1);petals(t);for(const [at] of events.slice(-2))petals(t-at,true)}
 if(id===5){
  const gradient=ctx.createRadialGradient(146+50*sin(.76*t),444,14,160+56*sin(.76*t),445,153)
  gradient.addColorStop(0,'rgba(246,209,152,.17)');gradient.addColorStop(1,'rgba(254,222,178,0)')
  ctx.fillStyle=gradient;ctx.fillRect(16,248,296,409);strings(90,456,165,.017,t)
 }
 if(id===6){smoke(1025,176,57,t,.87);strings(797,228,147,.094,t)
  for(let i=0;i<11;i++){
   const [a,b,c]=motes[i],p=(a+.14*t)%1
   ctx.save();ctx.translate(961+b*210-142*p+20*sin(t+b*19),66+243*p)
   ctx.rotate(t*2.2+c*8);ctx.scale(7,1.4+2*Math.abs(sin(t+5*p)))
   ctx.globalAlpha=.66*env(0,.14,.75,1,p);ctx.fillStyle=i%2?'#83502d':'#b27b35'
   ctx.beginPath();ctx.ellipse(0,0,1,1,0,0,TAU);ctx.fill();ctx.restore()
  }
 }
 if(id===7){geese(t);for(const [at] of events.slice(-2))geese(t-at,-32)}
 ctx.restore()
}

function prepareFigures(){
 buffer=[]
 function joint(x0,x1,y0,y1,weights){
  const list=[]
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const [a,b]=weights(x,y)
   if(a||b)list.push((y*W+x)*4,x,y,a,b)
  }
  buffer.push(new Float32Array(list))
 }
 // pivots at the elbow, left wrist and the nape of the listener
 joint(298,450,233,336,(x,y)=>{
  const fore=ellipse(x-384,y-283-(x-376)*.42,67,24)*ramp(321,396,x)
  const tip=ellipse(x-405,y-305,18,21)
  return [-2.5*fore-1.7*tip,5.8*fore+3.4*tip]
 })
 joint(420,541,256,311,(x,y)=>{
  const f=ellipse(x-488,y-290,53,16)*ramp(420,478,x)
  return [7*f,1.9*f]
 })
 joint(775,922,145,338,(x,y)=>{
  const hat=ellipse(x-843,y-213,65,79)
  const ribbon=ellipse(x-882,y-266-(x-882)*1.2,41,54)
  const lean=ellipse(x-856,y-258,74,79)
  return [.088*(y-265)*hat-3.7*lean-2*ribbon,-.088*(x-863)*hat+4*lean+3*ribbon]
 })
 joint(855,935,214,352,(x,y)=>{
  const silk=ellipse(x-898,y-280,33,68)*ramp(232,312,y)
  return [4.4*silk,.5*silk]
 })
}
function animateFigures(t){
 const notes=boya.concat(events)
 let right=0,left=0,nod=0
 for(const [at,hz,level] of notes){
  const d=t-at
  right+=level*(env(-.26,-.08,-.06,.015,d)-.48*env(-.055,.04,.055,.27,d))
  left+=level*env(-.22,.08,.23,.72,d)*(hz>505?1:-.68)
  nod+=level*env(1.08,1.87,2,2.95,d)
 }
 const moves=[right,left,min(1.1,nod*.79)+.055*sin(2.1*t),.38*sin(2*t)+nod*.23]
 output.set(original)
 for(let k=0;k<buffer.length;k++){
  const b=buffer[k],v=moves[k]
  if(Math.abs(v)<.0001)continue
  for(let j=0;j<b.length;j+=5)sample(b[j],b[j+1]-v*b[j+3],b[j+2]-v*b[j+4])
 }
 source.putImageData(frame,0,0)
}
// A decaying standing wave on the qin and travelling brush strokes across the blank silk.
function resonance(t){
 for(const [at,hz,level] of boya.concat(events)){
  const d=t-at
  if(d<0||d>3.14)continue
  ctx.save()
  if(d<1.28){
   const ring=Math.exp(-3.7*d)
   ctx.lineCap='round'
   for(let j=0;j<4;j++){
    ctx.beginPath()
    for(let n=0;n<=60;n++){
     const u=n/60
     ctx.lineTo(369+199*u,320+j*1.85-u*37+sin(Math.PI*u)*sin(d*52+j*.44)*5*ring)
    }
    ctx.lineWidth=.85;ctx.strokeStyle='rgba(255,234,175,'+ring*.82+')';ctx.stroke()
   }
   for(let r=0;r<2;r++){
    const age=d-r*.15;if(age<0)continue
    ctx.beginPath();ctx.ellipse(409,312,6+age*51,2+age*16,-.16,0,TAU)
    ctx.strokeStyle='rgba(78,52,22,'+Math.exp(-2.85*age)*.76+')';ctx.lineWidth=1.25;ctx.stroke()
   }
  }
  const center=d/2.25,alpha=env(0,.15,1.85,2.95,d)*level
  for(let j=0;j<5;j++){
   ctx.beginPath()
   for(let n=0;n<=112;n++){
    const u=clamp(center-.44+n/200,0,1),x=412+403*u
    const y=313-76*u+sin(u*Math.PI)*(26*sin(u*6.35+d*.74+j*.32+hz*.009)+12*sin(u*10.1-d)+j*3-8)
    ctx.lineTo(x,y)
   }
   const wash=ctx.createLinearGradient(412+403*(center-.44),0,412+403*(center+.12),0)
   const ink=j===1?'255,232,172':'57,48,34'
   wash.addColorStop(0,'rgba('+ink+',0)');wash.addColorStop(.64,'rgba('+ink+','+(j===1?.9:.68)*alpha+')');wash.addColorStop(1,'rgba('+ink+',0)')
   ctx.strokeStyle=wash;ctx.lineWidth=[1.35,1.8,.65,.55,.38][j];ctx.stroke()
  }
  for(const [a,b,c,s] of motes.slice(0,25)){
   const u=center-a*.36;if(u<=0||u>=1)continue
   const x=412+403*u,y=313-76*u+sin(u*Math.PI)*(25*sin(u*6.35+d*.74+hz*.009)+(b-.5)*56)
   ctx.fillStyle='rgba(64,45,20,'+alpha*(1-a)*.8+')'
   ctx.beginPath();ctx.arc(x,y,.24+s*1.25,0,TAU);ctx.fill()
  }
  ctx.restore()
 }
}
function prepareValley(){
 const seed=random(273),side=256
 const grid=Float32Array.from({length:side*side},()=>seed())
 function noise(x,y){
  const u=x|0,v=y|0,s=ramp(0,1,x-u),t=ramp(0,1,y-v)
  const get=(a,b)=>grid[(a&255)+((b&255)<<8)]
  return (get(u,v)*(1-s)+get(u+1,v)*s)*(1-t)+(get(u,v+1)*(1-s)+get(u+1,v+1)*s)*t
 }
 noiseMap=new Float32Array(1024*H)
 for(let y=0;y<H;y++)for(let x=0;x<1024;x++){
  const X=x+48*noise(x/163,y/59),Y=y+22*noise(x/155,y/35)
  let z=0
  for(let l=1;l<=32;l*=2)z+=noise(X*l/180,Y*l/46)/l**.86
  noiseMap[y*1024+x]=ramp(.59,1.67,z)
 }
 // The nearer cliff, scholar and shelf stay opaque. Mist travels behind them.
 terrain=new Float32Array(W*H*4)
 const ledge=[[0,235],[35,244],[47,248],[52,240],[58,230],[77,230],[86,263],[139,273],[151,290],[184,302],[190,324],[210,342],[213,344]]
 for(let i=0;i<W;i++){
  const x=i*.5,n=ledge.findIndex(([edge])=>edge>x),[a,b]=ledge[n-1],[c,d]=ledge[n]
  const bottom=b+(d-b)*(x-a)/(c-a)
  for(let j=0;j<H;j++){
   const y=j*.5+19,k=(j*W+i)*4
   const cliff=96-.263*(y-20)-max(0,y-166)*.52+2*sin(y*.065)
   const far=ramp(cliff-2,cliff+4,x)*(1-ramp(bottom-9,bottom,y))*env(19,60,300,358,y)
   const branch=ellipse(x-180,y-225,34,26)+ellipse(x-92,y-193,24,27)
   terrain[k]=far
   terrain[k+1]=branch*.88
   terrain[k+2]=far*(1-.73*branch)*(.25+.78*ellipse(x-135,y-156,130,135))
   terrain[k+3]=sin(x*.047+y*.086)*.54+sin(x*.16-y*.094)*.27
  }
 }
}
function valley(t,gust){
 const drift=sin(t*.35),off=Math.floor(280+t*13+gust*18),off2=Math.floor(416-t*9-gust*8)
 const motion=(1+gust*2.2)*(1-ramp(11,14,t))
 const breeze=sin(t*2.6)*.76+sin(t*4.21)*.36
 for(let j=0;j<H;j++){
  const row=1024*j,shear=Math.round(10*sin(t*.51+j*.024))
  for(let i=0;i<W;i++){
   const k=(j*W+i)*4,far=terrain[k],twig=terrain[k+1]
   if(far<.0001&&twig<.0001)continue
   const sway=twig*motion*(breeze+sin(t*3.01+terrain[k+3]*3)*.7)
   sample(k,i+far*drift*4+sway*2.8,j+far*sin(t*.42)*2+sway*.9)
   const air=noiseMap[row+((i+off+shear)&1023)]*.74+noiseMap[row+((i+off2)&1023)]*.46
   const fog=terrain[k+2]*(.055+air*(.36+.22*gust))*(.84+.16*sin(t*.83+j*.007))
   output[k]+=(221-output[k])*fog;output[k+1]+=(212-output[k+1])*fog;output[k+2]+=(190-output[k+2])*fog
  }
 }
 source.putImageData(frame,0,0)
}
function leaves(t,gust){
 for(let j=0;j<13;j++){
  const [a,b,c,s]=motes[j],u=(a+t*(.052+.027*b))%1
  const x=410-u*342+sin(t*1.1+12*b)*14-gust*42
  const y=124+c*270+u*89+sin(14*u+10*a+t)*11-gust*18
  if(x<210-y*.28||y>455)continue
  ctx.save();ctx.translate(x,y);ctx.rotate(u*14+t*.53)
  ctx.globalAlpha=.72*env(.01,.15,.72,.94,u)*(1-ramp(10,13,t))
  ctx.scale(1.5+s*3,.4+Math.abs(cos(11*u+t))*1.5)
  ctx.beginPath();ctx.moveTo(-1,0);ctx.quadraticCurveTo(.3,-1.14,1,0);ctx.quadraticCurveTo(-.32,1.2,-1,0)
  ctx.fillStyle=j%3?'#392e1a':'#d9c191';ctx.fill();ctx.restore()
 }
}


// Recorded guqin phrases, individual open strings and harmonics, and wind.
let ac,bus,windGain,windNode,noise,voices=[],epoch=0,pluck=0
const clips=new Map()
function audioStart(){
 if(!hasSound)return
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   bus=ac.createGain();bus.gain.value=.68;bus.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate)
   const r=random(3911),data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=2*r()-1
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  if(portrait&&!windNode){
   windNode=ac.createBufferSource();windNode.buffer=noise;windNode.loop=true
   const high=ac.createBiquadFilter();high.type='highpass';high.frequency.value=135
   const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=730;low.Q.value=.35
   windGain=ac.createGain();windGain.gain.value=0
   windNode.connect(high).connect(low).connect(windGain).connect(bus)
   windNode.start()
  }
 }catch{hasSound=false;updateButtons()}
}
function stopAudio(){
 epoch++
 for(const node of voices)try{node.stop()}catch{}
 voices=[]
 if(windNode){windNode.stop();windNode=null;windGain=null}
}
function clip(name){
 if(!clips.has(name)){
  const file=fetch('audio/'+name+'.mp3').then(response=>{
   if(!response.ok)throw Error(name)
   return response.arrayBuffer()
  }).then(bytes=>ac.decodeAudioData(bytes))
  clips.set(name,file)
  file.catch(()=>clips.delete(name))
 }
 return clips.get(name)
}
async function sampleSound(name,offset,limit,volume,follow=false){
 if(!hasSound||!ac)return
 const key=epoch
 try{
  const recording=await clip(name)
  if(epoch!==key||!running||!hasSound)return
  const pos=follow?Math.max(0,(performance.now()-started)/1000):0
  if(pos>=limit)return
  const node=ac.createBufferSource(),v=ac.createGain()
  node.buffer=recording
  v.gain.setValueAtTime(0,ac.currentTime);v.gain.linearRampToValueAtTime(volume,ac.currentTime+.013)
  node.connect(v).connect(bus)
  voices.push(node)
  node.onended=()=>{node.disconnect();v.disconnect();voices=voices.filter(n=>n!==node)}
  node.start(0,offset+pos,limit-pos)
 }catch(e){
  if(epoch===key&&figure)figure.querySelector('figcaption').textContent='錄音暫時無法載入，可關閉聲音再開啟重試'
 }
}
function strike(){
 const notes=[3,5,8,6,2,10,4,1,11,6,0,13,7,12,9]
 sampleSound('strings',notes[pluck++%notes.length]*3,2.99,.82)
}
function startScore(){
 if(!hasSound||!ac)return
 if(portrait)sampleSound('strings',18,2.99,.66,true)
 else {
  sampleSound('scene-'+id,0,12,1,true)
  clip('strings').catch(()=>{})
 }
}
function score(t,gust){
 if(!running||!hasSound||!ac||!portrait)return
 const fade=env(0,1.35,11.9,15.6,t)
 windGain?.gain.setTargetAtTime(fade*(.28+.068*sin(t*1.06)+.068*sin(t*.49)+.46*gust),ac.currentTime,.1)
}
function fit(){
 if(!figure||!source)return
 const r=figure.getBoundingClientRect(),box=art.getBoundingClientRect(),bar=figure.querySelector('.switcher').getBoundingClientRect()
 const fit=min(box.width/art.naturalWidth,box.height/art.naturalHeight),w=fit*art.naturalWidth,h=fit*art.naturalHeight
 Object.assign(screen.style,{width:w+'px',height:h+'px',left:(box.left-r.left+(box.width-w)/2)+'px',top:(box.top-r.top+(box.height-h)/2)+'px'})
 dialog.style.top=(bar.top-r.top+bar.height/2)+'px'
}
function draw(t){
 ctx.resetTransform();ctx.fillStyle='#1a1914';ctx.fillRect(0,0,canvas.width,canvas.height)
 let gust=0
 if(portrait){for(const [at] of events)gust=max(gust,env(0,.5,.76,2.35,t-at));valley(t,gust)}
 else if(id===4)animateFigures(t);else moveLayers(t)
 ctx.save()
 if(portrait){ctx.drawImage(art,0,0,426,800);ctx.translate(0,38);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()}
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(source.canvas,0,0)
 if(portrait)leaves(t,gust);else if(id===4)resonance(t);else atmosphere(t)
 // Dappled light and paper dust move independently from the figures.
 const beam=ctx.createRadialGradient(W*(.35+.32*sin(.59*t)),H*.25,8,W*.53,H*.38,W*.59)
 beam.addColorStop(0,portrait?'rgba(245,226,184,.062)':'rgba(255,233,185,.126)')
 beam.addColorStop(1,'rgba(251,221,170,0)')
 ctx.fillStyle=beam;ctx.fillRect(0,0,W,H)
 for(const [a,b,c,s] of motes){
  const x=W*a+13*sin(b*13+t*.69),y=H*b-6*t*c
  ctx.fillStyle='rgba(255,239,190,'+(.34*(.5+.5*sin(t*2+s*12)))+')'
  ctx.beginPath();ctx.arc(x,y,.25+s*.86,0,TAU);ctx.fill()
 }
 ctx.restore()
 const end=portrait?ramp(12.4,14.9,t):0
 poem.hidden=!end;poem.style.opacity=end;poem.style.pointerEvents=end>.85?'auto':'none'
 $('#finish').tabIndex=end>.85?0:-1
 score(t,gust)
 scrub.value=t;scrub.style.setProperty('--progress',100*t/duration+'%')
 const clock=n=>'0:'+String(Math.floor(n)).padStart(2,'0')
 $('#clock').textContent=clock(t)+' / '+clock(duration)
 scrub.setAttribute('aria-valuetext',Math.floor(t)+' 秒，共 '+duration+' 秒')
}
function updateButtons(){
 labelButton(playing,running?'pause':'play',running?'暫停':elapsed>=duration?'重新播放':'播放')
 labelButton(listen,hasSound?'on':'off',hasSound?'關閉聲音':'開啟聲音')
 listen.setAttribute('aria-pressed',hasSound)
}
function advance(now){
 if(!running)return
 if(now-last>=1000/32){
  last=now;elapsed=clamp((now-started)/1000,0,duration)
  draw(elapsed)
  if(elapsed>=duration){pause();dialog.dataset.ended='yes';if(audioOn&&!quiet)updateSound();return}
 }
 raf=requestAnimationFrame(advance)
}
function pause(){
 running=false;cancelAnimationFrame(raf);stopAudio();updateButtons()
}
function play(reset=false){
 cancelAnimationFrame(raf)
 if(reset||elapsed>=duration){elapsed=0;events=[];stopAudio()}
 delete dialog.dataset.ended;audioEpoch++;clearInterval(timer);song.pause();audioStart()
 started=performance.now()-elapsed*1000;running=true;last=-1
 startScore();updateButtons();draw(elapsed);raf=requestAnimationFrame(advance)
}
function interact(){
 const cutoff=portrait?10.5:9.2
 if(elapsed>cutoff){stopAudio();events=[];elapsed=portrait?5.1:3.34;play()}
 if(!running)play()
 if(events.length&&elapsed-events[events.length-1][0]<.24)return
 const f=[146.83,196,220,261.63,293.66,220,196,130.81][events.length%8]
 events.push([elapsed,f,1])
 if(!portrait)strike()
}
playing.onclick=()=>running?pause():play()
$('#again').onclick=()=>play(true)
listen.onclick=()=>{
 hasSound=!hasSound
 if(hasSound&&running){audioStart();startScore()}
 else stopAudio()
 updateButtons()
}
touch.onclick=canvas.onclick=interact
function seek(){
 const fromPlay=running
 if(fromPlay)pause()
 elapsed=Number(scrub.value);events=events.filter(([at])=>at<=elapsed)
 draw(elapsed)
 if(fromPlay&&elapsed<duration)play()
 else updateButtons()
}
scrub.onpointerdown=e=>{moving=true;wasRunning=running;pause();scrub.setPointerCapture(e.pointerId)}
scrub.oninput=seek
scrub.onlostpointercapture=()=>{if(moving&&wasRunning&&elapsed<duration&&figure)play();moving=false}

function closeFilm(restore=true){
 if(!figure)return
 pause();moving=false;previousPlaying=false;source=null;terrain=noiseMap=buffer=frame=original=output=null
 const old=figure
 figure=null;watch.disconnect();old.classList.remove('inplay')
 const box=old.querySelector('.frame')
 box.removeAttribute('inert')
 old.querySelector('.motion').setAttribute('aria-pressed','false')
 old.querySelector('figcaption').textContent='《'+work.t+'》全圖'
 dialog.hidden=screen.hidden=true;document.body.append(dialog,screen)
 canvas.width=canvas.height=1
 if(restore&&audioOn&&!quiet)updateSound()
}
$('#original').onclick=()=>{const button=figure.querySelector('.motion');closeFilm();button.focus({preventScroll:true})}
$('#finish').onclick=()=>{closeFilm();location.hash='#end'}
document.addEventListener('keydown',e=>{if(figure&&e.key==='Escape'&&!$('dialog[open]'))closeFilm()})
document.addEventListener('visibilitychange',()=>{
 if(!figure)return
 if(document.hidden){previousPlaying=running;pause()}
 else if(previousPlaying){previousPlaying=false;play()}
})
const watch=new ResizeObserver(fit)
function leaveFrame(){
 if(!figure)return
 const r=figure.getBoundingClientRect()
 if(r.bottom<0||r.top>innerHeight)closeFilm()
}
addEventListener('scroll',leaveFrame,{passive:true})
document.addEventListener('click',e=>{
 if(!figure||dialog.contains(e.target)||screen.contains(e.target))return
 if(e.target.closest('.frame,[data-select],[data-view],#sound,#menu,#credit,.cite,nav a,.brand'))closeFilm()
},true)
function showMovie(number){
 closeFilm(false);id=number;work=works[id-1];portrait=id===8;duration=portrait?16:12
 elapsed=0;events=[];scrub.max=duration
 display(work,false,true)
 figure=$('#w'+id+' figure')
 art=figure.querySelector('.frame img')
 if(!art.complete||!art.naturalWidth){figure=null;showPanel('圖像尚未載入','請待畫面載入後再試。');return}
 figure.querySelector('.frame').setAttribute('inert','')
 figure.querySelector('.motion').setAttribute('aria-pressed','true')
 figure.querySelector('figcaption').textContent='《'+work.t+'》 · '+(portrait?'餘韻與山風':'選曲《'+musicNames[id]+'》')
 figure.classList.add('inplay');figure.append(screen,dialog)
 canvas.setAttribute('aria-label',descriptions[id])
 touch.innerHTML=icon([1,3,7,8].includes(id)?'wind':'strings')+gestures[id]
 poem.hidden=true;screen.hidden=dialog.hidden=false
 prepare();canvas.width=W;canvas.height=portrait?800:H
 fit();watch.observe(figure);watch.observe(art)
 playing.focus({preventScroll:true});play()
}
$$('[data-motion]').forEach(button=>button.onclick=()=>showMovie(Number(button.dataset.motion)))
})()

