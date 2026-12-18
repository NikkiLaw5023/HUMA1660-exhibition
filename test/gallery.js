'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const units=[['order','秩序','從君臣之禮，到知音之交',1,4],['gender','性別','誰在撫琴，誰在凝望？',5,6],['solitude','孤獨','一人獨奏，停琴獨坐',7,8]]
const loc={1:'畫幅中下方',3:'畫心中下方',5:'畫幅中下部',7:'畫心右下方',2:'畫幅下方',4:'畫心中段',6:'畫心右側',8:'畫幅下方偏左'}
const focus=[[.54,.67,1.65],[.5,.62,1.22],[.51,.49,1.48],[.32,.55,1.12],[.45,.56,1.19],[.732,.51,1.13],[.635,.565,1.78],[.34,.65,1.39]]
const region={1:[.17,.57,.65,.23],3:[.23,.43,.52,.37],5:[.05,.45,.90,.46],7:[.425,.425,.328,.335],2:[.006,.58,.988,.42],6:[.515,.225,.305,.588]}
const wide=id=>id===4||id===6
const num=n=>String(n).padStart(2,'0')
const link=(name,url)=>'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+'</a>'
const label=w=>w.n+'《'+w.t+'》'
const caption=w=>'《'+w.t+'》局部（'+loc[w.id]+'）'
const magnify='<span class="expand"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></svg></span>'
const strip=$('#strip'),roll=$('.scrollpiece'),cap=$('#caption'),mql=matchMedia('(max-width:840px)')
function msg(){cap.textContent=mql.matches?'左右滑動看局部　·　點選觀畫':'八件展品局部　·　點選觀畫'}
msg();mql.onchange=msg
function fitCrop(box,x,y,k){
 const im=box.querySelector('img'),W=box.clientWidth,H=box.clientHeight
 if(!im.naturalWidth||!W||!H)return
 const z=k*Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*z,h=im.naturalHeight*z
 Object.assign(im.style,{width:w+'px',height:h+'px',left:Math.min(0,Math.max(W-w,W/2-w*x))+'px',top:Math.min(0,Math.max(H-h,H/2-h*y))+'px'})
}
const watchCrop=new ResizeObserver(items=>items.forEach(({target:b})=>fitCrop(b,...b.pos)))
function crop(b,pos){b.pos=pos;watchCrop.observe(b);b.querySelector('img').onload=()=>fitCrop(b,...pos);fitCrop(b,...pos)}
// The eight previews share one small bitmap. Match the focus used by the full-size viewer.
const atlasWidths=[151,187,294,991,180,1531,526,210], atlasWidth=4070, atlasHeight=394
const atlas=new Image()
atlas.decoding='async'
const previewBoxes=[]
function fitPreview(a,W,H){
 const {x,y,zoom,sw}=a.preview, cell=a.firstChild
 if(!W||!H||!cell||!cell.classList.contains('preview-cell'))return
 const k=zoom*Math.max(W/sw,H/atlasHeight),w=sw*k,h=atlasHeight*k
 cell.style.width=w+'px';cell.style.height=h+'px'
 cell.style.left=Math.min(0,Math.max(W-w,W/2-w*x))+'px'
 cell.style.top=Math.min(0,Math.max(H-h,H/2-h*y))+'px'
}
const previewObserver=new ResizeObserver(entries=>{
 for(const e of entries)fitPreview(e.target,e.contentRect.width,e.contentRect.height)
})
works.forEach(w=>{
 const a=document.createElement('a');a.href='#w'+w.id;a.className='slice'
 a.setAttribute('aria-label',label(w)+'局部')
 const j=w.id-1,sw=atlasWidths[j],start=atlasWidths.slice(0,j).reduce((s,v)=>s+v,0)
 const [x,y,zoom]=focus[j]
 a.preview={x,y,zoom,sw}
 const cell=document.createElement('span')
 cell.className='preview-cell'
 cell.style.backgroundImage='url("strip.webp")'
 cell.style.backgroundSize=100*atlasWidth/sw+'% 100%'
 cell.style.backgroundPosition=100*start/(atlasWidth-sw)+'% 50%'
 a.append(cell);strip.append(a)
 previewBoxes.push(a);previewObserver.observe(a)
 const show=()=>{cap.textContent=label(w)+' 局部'}
 a.onpointerenter=e=>{if(e.pointerType==='mouse')show()};a.onpointerleave=msg;a.onfocus=show;a.onblur=msg
})
const spindle=roll.querySelector('.left')
function stopRoll(){roll.classList.remove('opening')}
function unfurl(){
 stopRoll();strip.scrollLeft=0
 const distance=roll.querySelector('.right').offsetLeft-spindle.offsetLeft
 roll.style.setProperty('--travel',distance+'px')
 roll.classList.remove('pending')
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)roll.classList.add('opening')
}
let waiting=true
function reveal(){
 if(!waiting)return
 waiting=false
 if((location.hash&&location.hash!=='#home')||window.scrollY>innerHeight*.65){roll.classList.remove('pending');return}
 requestAnimationFrame(()=>{
  if(window.scrollY>innerHeight*.65)roll.classList.remove('pending')
  else unfurl()
 })
}
atlas.onload=()=>{if(atlas.decode)atlas.decode().then(reveal,reveal);else reveal()}
atlas.onerror=()=>{
 previewBoxes.forEach((a,j)=>{
  previewObserver.unobserve(a)
  const im=new Image();im.src=works[j].id+'.jpg';im.alt=''
  a.replaceChildren(im);crop(a,focus[j])
 })
 reveal()
}
atlas.src='strip.webp'
$('#replay').onclick=()=>{if(!waiting)unfurl()}
spindle.addEventListener('animationend',e=>{if(e.animationName==='turn')stopRoll()})
roll.addEventListener('pointerdown',stopRoll)
strip.addEventListener('focusin',stopRoll)
function entry(w,u){
 const i=w.id,refs=w.refs||[]
 const data='<dl>'+[['年代',w.dyn],['媒材',w.m],['尺寸',w.size+' 公分（縱 × 橫）'],['收藏',w.col],...(w.code?[['文物號',w.code]]:[]),...(w.src?[['文物號',i===4?'新00098022':'新00014137']]:[])].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
 const info='<details '+(w.zh?'':'open')+'><summary>作品資料與來源</summary>'+data+'<div class="lower">'+link(i===6?'數碼手卷資料':'館藏資料',w.url)+(w.src?link('館方圖檔',w.src):'')+'</div>'+refs.map(r=>link(...r)).join('')+'</details>'
 const body=w.zh?w.zh.map((p,j)=>'<p data-para="'+j+'">'+p.replace(/〔(\d)〕/g,(m,d)=>'<button class="cite" aria-label="註釋'+d+'" data-ref="'+d+'">'+m+'</button>')+'</p>').join('')+'<div class="legend"><button data-select="detail">'+caption(w)+'</button><p>'+w.cap+'</p></div>':'<div class="waiting">展品介紹待補</div>'
 return '<article id="w'+i+'" class="'+(wide(i)?'wide':'')+'" aria-labelledby="title'+i+'"><div class="ink" aria-hidden="true"><div></div></div><figure class="art"><button class="frame" data-id="'+i+'" aria-label="放大觀賞'+w.t+'"></button><div class="switcher"><button data-select="all" aria-pressed="true">全圖</button>'+(w.cap?'<button data-select="detail" aria-pressed="false">局部</button>':'')+'<button class="motion"  data-motion="'+i+'"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.25"/><path d="M8 5.7v8.6l6-4.3z" fill="currentColor"/></svg>播放</button><button data-view>放大觀賞</button></div><figcaption></figcaption></figure><div class="copy"><div class="entryhead">'+u[1]+'　'+num(i)+' / 08</div><h3 id="title'+i+'">'+w.t+'</h3><div class="by">'+w.n+'　·　'+w.m.split('・').pop()+'</div>'+info+body+'</div></article>'
}
$('#exhibition').innerHTML=units.map((u,i)=>'<section class="unit" id="'+u[0]+'"><div class="unithead"><span class="mark">第'+'一二三'[i]+'單元</span><h2>'+u[1]+'</h2><p>'+u[2]+'</p></div>'+works.slice(u[3]-1,u[4]).map(w=>entry(w,u)).join('')+'</section>').join('')
const panel=$('#panel'),light=$('#light')
function showPanel(title,html){
 $('#pt').textContent=title;$('#pc').innerHTML=html;panel.showModal();panel.scrollTop=0
}
panel.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a&&a.getAttribute('href').startsWith('#')){e.preventDefault();panel.close();const to=a.getAttribute('href');if(location.hash===to)$(to).scrollIntoView();else location.hash=to}
 if(e.clientX<panel.getBoundingClientRect().left)panel.close()
})
$$('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function directory(){
 const current=$$('article').find(a=>a.getBoundingClientRect().top<innerHeight*.55&&a.getBoundingClientRect().bottom>innerHeight*.55)
 showPanel('展品目錄','<nav>'+$('#home').closest('body').querySelector('header nav').innerHTML+'</nav>'+units.map(u=>'<h3><a href="#'+u[0]+'">'+u[1]+'</a></h3>'+works.slice(u[3]-1,u[4]).map(w=>'<a class="item '+(current?.id==='w'+w.id?'current':'')+'" href="#w'+w.id+'">'+num(w.id)+'<img src="'+w.id+'.jpg" style="object-position:'+focus[w.id-1].slice(0,2).map(n=>n*100+'%').join(' ')+'" alt=""><span>'+w.t+'<small>'+w.n+'</small></span></a>').join('')).join(''))
}
$('#menu').onclick=$('#openindex').onclick=directory
const recording=(name,file)=>link(name,'https://commons.wikimedia.org/wiki/File:'+file+'.ogg')
const musicCredits='<h3>琴音與水聲</h3><p>古琴演奏及錄音　Charlie Huang。觀展配樂選用《流水》，另配和聲與溪水聲。各畫選曲供觀賞時聆聽，並非考證畫中曲目。</p>'+
 recording('《流水》　背景配樂、04、06','Liu_Shui')+recording('《孔子讀易》　01','Kongzi_Duyi')+recording('《佩蘭》　02、05','Pei_Lan')+recording('《酒狂》　03','Jiu_Kuang')+recording('《平沙落雁》　07','Pingsha_Luoyan')+
 link('以上五曲採用 CC BY 2.5 授權','https://creativecommons.org/licenses/by/2.5/')+
 '<p>互動撥弦選用古琴散音和泛音。第八幅以一聲餘韻轉入模擬風聲。</p>'+recording('正調散音　Charlie Huang（公有領域）','Zheng_diao')+recording('泛音　Charlie Huang（公有領域）','Fanyin')+recording('溪水聲 Swale　Ksd5','Swale')+link('溪水錄音採用 CC0','https://creativecommons.org/publicdomain/zero/1.0/')+
 '<p>錄音來自 Wikimedia Commons，經節選、等化、混響、音量調整、混音與轉檔。各幅頁邊的淡墨圖案為展覽設計，未改動館藏原圖。</p>'
$('#credit').onclick=()=>showPanel('圖像與配樂來源','<p>封面選取八件展品局部。各幅原作、題名與收藏資料可循下列連結查閱。</p>'+works.map(w=>link(label(w)+'　'+w.col,w.url)).join('')+musicCredits+'<h3>動態賞畫</h3><p>八幅畫的動作、景物變化與聲效均為數碼演繹。選擇「原圖」可對照館方圖像。</p><h3>字體</h3>'+link('思源宋體（Noto Serif CJK）','OFL.txt')+link('馬善政毛筆楷書（題字組合）','brush-license.txt'))
const manual=new Set(),states={}
function display(w,detail,byHand=false){
 const i=w.id,art=$('#w'+i),box=art.querySelector('.frame')
 if(byHand)manual.add(i)
 if(states[i]===detail)return
 states[i]=detail
 const prev=box.querySelector('.crop')
 if(prev)watchCrop.unobserve(prev)
 box.classList.toggle('detail',detail)
 const desc=detail?caption(w):label(w)+'全圖'
 const dimensions=[[393,1024],[304,640],[1059,1417],[1258,500],[330,723],[2934,755],[1416,1060],[213,400]]
 const [iw,ih]=dimensions[i-1]
 const options=detail?'':' loading="lazy" decoding="async" style="aspect-ratio:auto '+iw+' / '+ih+'"'
 const im='<img'+options+' src="'+i+(detail&&!region[i]?'d':'')+'.jpg" alt="'+desc+'">'
 if(detail&&region[i]){
  const [x,y,r,h]=region[i],aspect=({1:304/821,2:304/640,3:1059/1417,5:368/867,6:2934/755,7:1416/1060})[i]*r/h
  box.innerHTML='<span class="crop" style="width:min(100%,'+(i===2?390:720)+'px,'+(aspect*(wide(i)?39:54))+'vh);aspect-ratio:'+aspect+'">'+im+'</span>'+magnify
  crop(box.firstChild,[x+r/2,y+h/2,1/Math.max(r,h)])
  const node=box.firstChild
  function size(){
   const image=node.firstChild
   Object.assign(image.style,{width:100/r+'%',height:'auto',left:-x*100/r+'%',top:-y*100/h+'%'})
  }
  watchCrop.unobserve(node);node.firstChild.onload=size;size()
 }else box.innerHTML=im+magnify
 art.querySelector('figcaption').textContent=detail?desc:'《'+w.t+'》全圖'
 art.querySelectorAll('.switcher [data-select]').forEach(el=>el.setAttribute('aria-pressed',(el.dataset.select==='detail')===detail))
}
works.forEach(w=>{
 const a=$('#w'+w.id)
 display(w,false)
 a.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.ref){const r=w.refs[b.dataset.ref-1];showPanel('《'+w.t+'》註釋',link(...r));return}
  if(b.dataset.select){
   a.querySelector('#original')?.click()
   display(w,b.dataset.select==='detail',true)
   if(b.closest('.legend')&&mql.matches)a.querySelector('figure').scrollIntoView({block:'center'})
  }else if(b.matches('.frame,[data-view]'))showArt(w)
 }
})
const song=$('#music'),sound=$('#sound')
let audioOn=false,quiet=false,timer,audioEpoch=0
function soundUI(){
 sound.setAttribute('aria-pressed',audioOn)
 sound.querySelector('span:last-child').textContent=audioOn?(quiet?'停琴':'靜音'):'琴音'
 sound.setAttribute('aria-label',audioOn?'關閉琴音':'開啟琴音')
}
async function updateSound(){
 const seq=++audioEpoch;clearInterval(timer);soundUI();if(!$('#cinema').hidden&&!$('#cinema').dataset.ended){song.pause();return}
 if(audioOn&&song.paused&&!quiet){
  song.volume=.001
  try{await song.play()}catch(e){if(seq!==audioEpoch)return;audioOn=false;soundUI();sound.querySelector('span:last-child').textContent='重試琴音';return}
 }
 if(seq!==audioEpoch)return
 const goal=audioOn&&!quiet?0.58:0,start=song.volume,time=performance.now()
 timer=setInterval(()=>{
  const p=Math.min(1,(performance.now()-time)/(audioOn?1750:340))
  song.volume=Math.max(0,Math.min(1,start+(goal-start)*p))
  if(p>=1){clearInterval(timer);if(!goal)song.pause()}
 },50)
}
sound.onclick=()=>{audioOn=!audioOn;if(audioOn&&quiet)quiet=false;updateSound()}
// Only the caption block can trigger a detail. Paragraph order varies by work.
const detailSections=works.filter(w=>w.cap).map(w=>{
 const article=$('#w'+w.id)
 return {w,article,caption:article.querySelector('.legend')}
})
const stickyLayout=matchMedia('(min-width:841px) and (min-height:561px)')
function syncDetails(h){
 const top=$('header').getBoundingClientRect().bottom
 const readingLine=top+(h-top)*.5
 for(const {w,article,caption} of detailSections){
  const r=article.getBoundingClientRect()
  if(article.querySelector('#cinema'))continue
  if(r.top>=h||r.bottom<=top){
   manual.delete(w.id)
   if(states[w.id])display(w,false)
   continue
  }
  if(manual.has(w.id))continue
  // Wait for the detail heading itself to reach the middle of the reading area.
  // A small margin on the way back prevents flicker with a touchpad.
  const boundary=readingLine+(states[w.id]?20:0)
  display(w,stickyLayout.matches&&caption.querySelector('button').getBoundingClientRect().top<=boundary)
 }
}
let wasEnd=false,queued=false
function track(){
 queued=false
 const h=innerHeight
 $('#progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-h)))+')'
 let cur=''
 $$('header nav a').forEach(a=>{if($(a.hash).getBoundingClientRect().top<h*.43)cur=a.hash})
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)cur='#end'
 $$('header nav a').forEach(a=>a.classList.toggle('active',a.hash===cur))
 const atEnd=$('#w8').getBoundingClientRect().top<h*.47
 if(atEnd!==wasEnd){quiet=wasEnd=atEnd;updateSound()}
 syncDetails(h)
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(track)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);track();soundUI()


const stage=$('#stage'),pic=$('#picture'),lens=$('#lens'),swap=$('#switch'),glass=$('#glass')
let work,detail=false,scale=1,dx=0,dy=0,W=0,H=0,bw=0,bh=0,usingLens=false
const pointers=new Map(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
function paint(){
 const w=bw*scale,h=bh*scale,X=Math.max(0,(w-W)/2),Y=Math.max(0,(h-H)/2)
 dx=clamp(dx,-X,X);dy=clamp(dy,-Y,Y)
 Object.assign(pic.style,{width:w+'px',height:h+'px',transform:'translate('+((W-w)/2+dx)+'px,'+((H-h)/2+dy)+'px)'})
 $('#reset').textContent=Math.round(scale*100)+'%'
 $('#less').disabled=scale<=1;$('#more').disabled=scale>=8
}
function scaleAt(s,x=W/2,y=H/2){
 lens.style.display='none'
 s=clamp(s,1,8);dx+=(x-W/2-dx)*(1-s/scale);dy+=(y-H/2-dy)*(1-s/scale);scale=s;paint()
}
function setGlass(on){
 usingLens=on;glass.setAttribute('aria-pressed',on);lens.style.display='none';stage.style.cursor=on?'crosshair':'grab'
 if(on){showLens(W/2,H/2)}
}
function showLens(x,y){
 const w=bw*scale,h=bh*scale
 Object.assign(lens.style,{display:'block',left:(x-84)+'px',top:(y-84)+'px',backgroundImage:'url("'+pic.src+'")',backgroundSize:(w*2.3)+'px '+(h*2.3)+'px',backgroundPosition:(82-(x-(W-w)/2-dx)*2.3)+'px '+(82-(y-(H-h)/2-dy)*2.3)+'px'})
}
function setup(){
 if(!light.open||!pic.naturalWidth)return
 setGlass(false);W=stage.clientWidth;H=stage.clientHeight
 const fit=Math.min(W/pic.naturalWidth,H/pic.naturalHeight)
 bw=pic.naturalWidth*fit;bh=pic.naturalHeight*fit;scale=1;dx=dy=0
 if(detail&&region[work.id]){
  const [x,y,w,h]=region[work.id]
  scale=clamp(Math.min(W/(w*bw),H/(h*bh)),1.17,8)
  dx=(.5-(x+w/2))*scale*bw;dy=(.5-(y+h/2))*scale*bh
 }
 paint()
}
function loadPicture(){
 setGlass(false)
 const d=detail?caption(work):label(work)
 $('#lt').textContent=d;pic.alt=d
 swap.textContent=detail?'看全圖':'看局部';swap.hidden=!work.cap
 const file=work.id+(detail&&!region[work.id]?'d':'')+'.jpg'
 pic.onload=setup
 if(pic.getAttribute('src')===file&&pic.complete)setup();else pic.src=file
}
function showArt(w){work=w;detail=states[w.id];light.showModal();loadPicture()}
light.onclose=()=>{pointers.clear();setGlass(false)}
$('#more').onclick=()=>scaleAt(scale*1.45);$('#less').onclick=()=>scaleAt(scale/1.45)
$('#reset').onclick=()=>{detail=false;loadPicture()}
swap.onclick=()=>{detail=!detail;loadPicture()}
glass.onclick=()=>setGlass(!usingLens)
addEventListener('resize',()=>{if(light.open)setup()})
stage.onwheel=e=>{e.preventDefault();scaleAt(scale*Math.exp(-e.deltaY*.002),e.clientX-stage.getBoundingClientRect().left,e.clientY-stage.getBoundingClientRect().top)}
function point(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function dist(){const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));if(usingLens)showLens(...point(e))}
stage.onpointermove=e=>{
 const [x,y]=point(e),prev=pointers.get(e.pointerId)
 if(usingLens){showLens(x,y);return}
 if(!prev)return
 const old=pointers.size===2?dist():0
 pointers.set(e.pointerId,[x,y])
 if(old>0){
  const [a,b]=pointers.values();scaleAt(scale*dist()/old,(a[0]+b[0])/2,(a[1]+b[1])/2)
 }else{dx+=x-prev[0];dy+=y-prev[1];paint()}
}
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>pointers.delete(e.pointerId)
stage.ondblclick=e=>scaleAt(scale>1?1:2.5,...point(e))
light.onkeydown=e=>{
 const moves={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowDown:[0,-70],ArrowUp:[0,70]}
 if(moves[e.key]){e.preventDefault();dx+=moves[e.key][0];dy+=moves[e.key][1];paint()}
 if(e.key==='+'||e.key==='=')scaleAt(scale*1.25)
 if(e.key==='-')scaleAt(scale*.8)
}


