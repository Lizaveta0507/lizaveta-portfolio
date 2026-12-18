const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]

const home=$('main'),article=$('article'),dialog=$('#viewer'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const mod=(a,n)=>(a%n+n)%n
$('.cards').innerHTML=Object.entries(projects).reverse().map(([id,p])=>`<a class="card" href="#${id}"><div class="frame"><img src="${p.cover}.webp" alt=""></div><strong>${p.name}</strong><span>${p.subtitle}</span></a>`).join('')
for(const title of all('h2'))title.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 200 20" preserveAspectRatio="none"><path pathLength="1" d="M2 14 Q92 -3 198 9 Q111 2 28 17 M25 13 Q107 0 183 8"/></svg>')

const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting)e.target.classList.add('seen')
 else if(e.target.id==='contacts')e.target.classList.remove('seen')
}),{threshold:.12})
all('section').forEach(el=>observer.observe(el))
const connect=$('#connect')
all('#contacts a').forEach(a=>connect.append(a.cloneNode(true)))
connect.onclick=e=>{if(e.target.closest('button')||e.clientY<connect.getBoundingClientRect().top||e.clientY>connect.getBoundingClientRect().bottom)connect.close()}
connect.onclose=()=>document.body.style.overflow=''
const props=all('.gear button')
props.forEach((b,i)=>b.onclick=()=>{
 props.forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
 $('#fact').textContent=['Люблю снимать на цифровую камеру','Люблю слушать музыку, кайфую от проводов','Со зрением всё хорошо, просто люблю очки'][i]
})
let activePoster=0
function expand(){
 const [img,title]=posters[activePoster]
 $('#viewer img').src=img+'.webp';$('#viewer img').alt=title
 dialog.classList.remove('framed');$('#framing').textContent='Посмотреть в раме';dialog.showModal();document.body.style.overflow='hidden'
}
$('#expand').onclick=expand
dialog.onclick=e=>{if(e.target.id!=='framing')dialog.close()}
$('#framing').onclick=()=>{
 const framed=dialog.classList.toggle('framed')
 $('#framing').textContent=framed?'Показать оригинал':'Посмотреть в раме'
}
dialog.onclose=()=>document.body.style.overflow=''
function wheel(stage,data){
 const n=data.length
 let pos=0,frame,start,base,pointer
 const images=data.map(([src,alt])=>{
  const im=new Image();im.src=src+'.webp';im.alt=alt;stage.append(im);return im
 })
 const width=()=>images[0].offsetWidth
 function render(){
  const w=width(),r=1.98
  images.forEach((im,k)=>{
   const d=mod(k-pos+n/2,n)-n/2,a=Math.abs(d),theta=d*(.39)
   im.style.zIndex=Math.round(1000-200*a)
   im.style.opacity=Math.max(0,Math.min(1,3.42-a))
   im.style.transform='translate(-50%,-50%) translate('+w*r*Math.sin(theta)+'px,'+w*r*(1-Math.cos(theta))+'px) rotate('+(d*22)+'deg) scale('+(1-(.14)*Math.min(a,2))+')'
  })

  activePoster=mod(Math.round(pos),n)
  $('#expand').textContent=data[activePoster][1]
 }
 function snap(to){
  cancelAnimationFrame(frame)
  const p=pos,t=performance.now()
  function step(now){
   let u=reduced.matches?1:Math.min(1,Math.max(0,(now-t)/620))
   pos=p+(to-p)*(u*u*(3-2*u));render()
   if(u<1)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  cancelAnimationFrame(frame);pointer=e.pointerId;stage.setPointerCapture(pointer);start=e.clientX;base=pos
 }
 stage.onpointermove=e=>{if(pointer===e.pointerId){pos=base+(start-e.clientX)/(width()*1.28);render()}}
 stage.onpointerup=e=>{
  if(pointer!==e.pointerId)return
  pointer=null
  const dx=start-e.clientX
  if(Math.abs(dx)<7){
   const x=e.clientX-stage.getBoundingClientRect().left-stage.clientWidth/2
   if(Math.abs(x)<width()/2){snap(Math.round(pos));expand()}
   else snap(Math.round(base)+(x<0?-1:1))
  }else snap(Math.round(base+dx/(width()*1.28)+Math.sign(dx)*.16))
 }
 stage.onpointercancel=()=>{pointer=null;snap(Math.round(pos))}
 stage.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();snap(Math.round(pos)+(e.key==='ArrowRight'?1:-1))}
  if(e.key==='Enter')expand()
 }
 $('.picker button:first-child').onclick=()=>snap(Math.round(pos)-1)
 $('.picker button:last-child').onclick=()=>snap(Math.round(pos)+1)
 new ResizeObserver(render).observe(stage);render()
}
wheel($('.wheel'),posters)
const mascot=`<div class="ycover"><div class="kid"><img src="yami-boy.webp" alt="Маскот Ями"></div><img class="ylogo" src="yami-logo.svg" alt=""></div>`
$('.cards a[href="#yami"] .frame').innerHTML=mascot
$('.cards a[href="#vent"] .frame').innerHTML='<div class="vent-cover"><img src="vent-brand.webp" alt=""></div>'
let stopHeat=()=>{}
function bindHeat(trigger,img,strength){
 const displacement=$('#warm feDisplacementMap')
 let end=()=>{}
 function start(tap=false){
  if(reduced.matches)return
  stopHeat()
  const t0=performance.now()
  let frame
  img.style.filter='url(#warm)'
  stopHeat=end=()=>{
   cancelAnimationFrame(frame)
   img.style.removeProperty('filter')
   stopHeat=end=()=>{}
  }
  function draw(now){
   const t=Math.max(0,now-t0)
   if(!trigger.isConnected||trigger.closest('[hidden]')||reduced.matches||(tap&&t>1450))return end()
   const amount=Math.min(1,t/280,tap?(1450-t)/430:1)
   displacement.setAttribute('scale',strength*amount*(.84+.16*Math.sin(t/220)))
   $('#warm feTurbulence').setAttribute('baseFrequency',(.013+.004*Math.sin(t/600))+' '+(.035+.009*Math.sin(t/420)))
   frame=requestAnimationFrame(draw)
  }
  draw(t0)
 }
 trigger.onpointerenter=e=>{if(e.pointerType==='mouse')start()}
 trigger.onpointerleave=e=>{if(e.pointerType==='mouse')end()}
 trigger.onfocus=()=>{if(trigger.matches(':focus-visible'))start()}
 trigger.onblur=()=>end()
 trigger.onpointerdown=e=>{if(e.pointerType!=='mouse')start(true)}
 if(trigger===img){
  trigger.tabIndex=0
  trigger.setAttribute('role','button')
  trigger.setAttribute('aria-label','Показать плавление логотипа VENT')
  trigger.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();start(true)}}
 }
}
bindHeat($('.cards a[href="#vent"]'),$('.vent-cover img'),13)
const dims={'y7': [1800,1280], 'y13': [1841,965], 'v14': [1440,810], 'y34': [1440,1024], 'y15': [1440,1024], 'y4': [1420,2048], 'v3': [1841,2077], 'v16': [1440,810], 'y12': [1840,662], 'y16': [1840,1240], 'y35': [1440,1024], 'v10': [1440,810], 'y10': [1800,1280], 'y14': [1440,1024], 'v17': [1440,810], 'y9': [1800,1280], 'y33': [1440,1024], 'v2': [1841,2077], 'y38': [1440,1024], 'y27': [1440,1024], 'y17': [1440,1024], 'y26': [1841,651], 'y5': [1800,1280], 'y32': [1440,1024], 'v11': [1440,810], 'y8': [1800,1280], 'y3': [1420,2048], 'y18': [1841,967], 'v5': [1800,1013], 'v8': [1440,810], 'y19': [1440,1024], 'v9': [1440,810], 'y31': [1440,1024], 'y28': [1440,1024]}
const snacks={y18:'Морковные палочки',y16:'Рисовые чипсы'}
history.scrollRestoration='manual'
const pageTitle=document.title
const slideView=document.createElement('dialog')
slideView.id='slideView'
slideView.setAttribute('aria-label','Просмотр слайда')
slideView.innerHTML='<button aria-label="Закрыть слайд">×</button><div><img alt=""></div>'
document.body.append(slideView)
article.addEventListener('click',e=>{
 const pic=e.target.closest('.slides button')?.querySelector('img')
 if(!pic)return
 const full=slideView.querySelector('img')
 full.src=pic.src
 full.alt=pic.alt
 slideView.classList.remove('zoom')
 slideView.showModal()
})
slideView.onclick=e=>{
 if(e.target.tagName==='IMG')slideView.classList.toggle('zoom')
 else slideView.close()
}
function route(smooth=false,back=false){
 stopHeat()
 const key=location.hash.slice(1),p=Object.hasOwn(projects,key)?projects[key]:null
 if(slideView.open)slideView.close()
 if(connect.open)connect.close()
 if(dialog.open)dialog.close()

 home.hidden=!!p;article.hidden=!p
 $('#up').hidden=!p&&scrollY<innerHeight*.65
 document.title=p?p.name+' — '+pageTitle:pageTitle
 if(p){
  article.innerHTML=`<a href="#projects" id="return">Все проекты</a><h1>${p.name}</h1><p>${p.subtitle}</p>
  ${key==='vent'?`<img class="heat" width="1440" height="810" src="v1.webp" alt="VENT — выездной кейтеринг">`:mascot}
  <h2>Задача</h2><p>${p.task}</p>
  ${p.groups.map(([cap,copy,list])=>`
    <div class="chapter ${['y3','y4','v2','v3'].includes(list[0])?'photoChapter':''}">
      <h2>${cap}</h2>${copy?`<p>${copy}</p>`:''}
      <div class="slides ${list.length===2?'pair':''}">${list.map((x,i)=>`
        <button type="button" class="${x}" aria-label="Увеличить · ${snacks[x]||cap}, ${i+1}">
          ${snacks[x]?`<span>${snacks[x]}</span>`:''}
          <img loading="lazy" width="${dims[x][0]}" height="${dims[x][1]}" src="${x}.webp" alt="${snacks[x]||cap}">
        </button>`).join('')}</div>
    </div>`).join('')}
  <a href="#${key==='vent'?'yami':'vent'}">Следующий проект · ${key==='vent'?'ЯМИ':'VENT'}</a>`
  if(key==='vent')bindHeat($('.heat'),$('.heat'),24)
  document.documentElement.style.removeProperty("--lift")
  scrollTo(0,back?history.state?.scroll||0:0)
 }else{
  const target=all('section').find(el=>el.id===key)||$('#top')
  scrollTo({top:back&&history.state?.scroll!=null?history.state.scroll:target.offsetTop,behavior:smooth&&!reduced.matches?'smooth':'instant'})
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey)return
 e.preventDefault()
 if(a.hash==='#contacts'){connect.showModal();connect.querySelector('.hand').focus({preventScroll:true});document.body.style.overflow='hidden';return}
 if(a.id==='return'&&history.state?.fromCard){history.back();return}
 const smooth=!home.hidden
 history.replaceState({...history.state,scroll:scrollY},'')
 history.pushState({fromCard:a.classList.contains('card')},'',a.hash)
 route(smooth)
})
onpopstate=()=>route(false,true)
onscroll=()=>{
 const lift=home.hidden?0:Math.max(0,innerHeight-$('footer').getBoundingClientRect().top)
 document.documentElement.style.setProperty("--lift",-lift+"px")
 $('#up').hidden=!home.hidden&&scrollY<innerHeight*.65
 if(home.hidden)return
 const active=all('section').filter(el=>el.getBoundingClientRect().top<=innerHeight*.46).pop()
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active?.id))
}
route();onscroll();addEventListener("resize",onscroll);addEventListener("load",onscroll)
all('details').forEach(el=>el.addEventListener('toggle',()=>{
 if(!el.open)return
 const gap=el.getBoundingClientRect().bottom-$('nav').getBoundingClientRect().top+20
 if(gap>0)scrollBy({top:Math.min(gap,el.getBoundingClientRect().top-20),behavior:reduced.matches?'instant':'smooth'})
}))
const cat=$('.cat')
const previewCat=new IntersectionObserver(events=>{
 if(events.some(e=>e.isIntersecting)){
   cat.classList.add('look')
   previewCat.disconnect()
 }
},{threshold:.56})
previewCat.observe(cat)
let openEyes
cat.onclick=()=>{
 cat.classList.remove('wink')
 void cat.offsetWidth
 cat.classList.add('wink')
 clearTimeout(openEyes)
 openEyes=setTimeout(()=>cat.classList.remove('wink'),620)
}
const film=$('.film')
const strips=[
 ['a','225 195 515 1690','Кадры из фотобудки с подругами'],
 ['b','206 203 536 1686','Фотолента с дипломами'],
 ['c','171 270 553 1626','Общая фотолента с выпускного']
].map(([key,box,alt])=>`<svg role="img" aria-label="${alt}" viewBox="${box}" overflow="hidden"><image href="booth-${key}.webp" width="944" height="2048"/></svg>`)
film.innerHTML=[...strips].reverse().join('')
film.onclick=()=>{
 props.forEach(a=>a.setAttribute('aria-pressed','false'))
 $('#fact').textContent='Люблю живые кадры'
 film.classList.remove('flutter')
 void film.offsetWidth
 film.classList.add('flutter')
}
// Draw a separate, complete burst. The rotation never samples any portrait pixels.
function pencilBurst(){
 const c=$('#burst'),size=1000
 c.width=c.height=size
 const ctx=c.getContext('2d')
 let seed=99831
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const jitter=()=>random()*3-1.5
 ctx.translate(500,500)
 const star=new Path2D()
 for(let n=0;n<22;n++){
  const phi=Math.PI*n/11-.15,r=n%2?298:491
  star.lineTo(r*Math.cos(phi),r*Math.sin(phi))
 }
 star.closePath()
 ctx.fillStyle='#cee2ff';ctx.fill(star)
 ctx.strokeStyle='#7faef7';ctx.lineWidth=2.1;ctx.stroke(star)
 ctx.clip(star)
 ctx.lineCap='round'
 for(let pass=0;pass<3;pass++){
  ctx.rotate([-.67,.33,1.66][pass])
  for(let y=-500;y<500;y+=2.8+random()*2){
   ctx.strokeStyle='rgba(72,137,231,'+(.17+random()*.48)+')'
   ctx.lineWidth=.8+random()*1.7
   ctx.beginPath();ctx.moveTo(-510,y)
   for(let x=-500;x<=520;x+=7)ctx.lineTo(x,y+jitter()+2*Math.sin(x*.019+y))
   ctx.stroke()
  }
 }
}
pencilBurst()
const disciplines={yami:['Айдентика','Упаковка'],vent:['Айдентика','Полиграфия']}
for(const card of all('.card')){
 const tags=document.createElement('div')
 tags.className='tags'
 for(const label of disciplines[card.hash.slice(1)]){
  const tag=document.createElement('span')
  tag.textContent=label
  tags.append(tag)
 }
 card.querySelector('.frame').append(tags)
}
