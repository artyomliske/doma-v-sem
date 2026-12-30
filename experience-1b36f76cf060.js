const prefersStill=matchMedia('(prefers-reduced-motion: reduce)')
const lightButton=$('#lighting')
const nights=projects.map(([name],i)=>{
 const img=new Image()
 img.alt=name+' вечером'
 img.fetchPriority='low'
 img.src='night-'+i+'.webp'
 $('#slides').append(img)
 return img
})
showSlide(0)
lightButton.onclick=async()=>{
 const night=lightButton.getAttribute('aria-pressed')!=='true'
 lightButton.setAttribute('aria-pressed',night)
 lightButton.title=night?'Включить дневное освещение':'Включить вечернее освещение'
 if(night)await nights[slide].decode().catch(()=>{})
 if(nights[slide].complete&&!nights[slide].naturalWidth)lightButton.setAttribute('aria-pressed','false')
 showSlide(0)
}

// Меню находится вне обложки, чтобы оставаться поверх следующих секций.
const bar=$('header')
let lastY=scrollY
function floatMenu(){
 const y=Math.max(0,scrollY)
 bar.classList.toggle('glass',y>45)
 if(y<100||bar.querySelector(':focus-visible')||menu.getAttribute('aria-expanded')==='true')bar.classList.remove('recede')
 else if(Math.abs(y-lastY)>6)bar.classList.toggle('recede',y>lastY)
 if(Math.abs(y-lastY)>6)lastY=y
}
window.addEventListener('scroll',floatMenu,{passive:true})
bar.addEventListener('focusin',()=>bar.classList.remove('recede'))
document.addEventListener('click',e=>{if(!bar.contains(e.target))menu.setAttribute('aria-expanded','false')})
floatMenu()

// Кадр раскрывается на весь экран, затем уступает место описанию.
let flight
function clearFlight(){
 if(!flight)return
 flight.forEach(animation=>animation.cancel())
 flight=null
 dialog.querySelector('.flying-photo')?.remove()
}
dialog.addEventListener('close',clearFlight)
function revealProject(source,open){
 const origin=source?.querySelector('div')?.getBoundingClientRect()
 open()
 if(prefersStill.matches)return
 const target=$('.frame').getBoundingClientRect()
 const full={x:0,y:0,width:innerWidth,height:innerHeight}
 const still=$('#expand img').cloneNode()
 still.className='flying-photo'
 still.alt=''
 dialog.append(still)
 const ease='cubic-bezier(.58,.04,.22,1)'
 const rect=({x,y,width,height})=>({left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
 const first=origin?rect(origin):{...rect(full),clipPath:'inset(0 100% 0 0)'}
 const middle={...rect(full),clipPath:'inset(0)',offset:.49,easing:ease}
 const move=still.animate([{...first,easing:ease},middle,{...rect(target),clipPath:'inset(0)'}],{duration:1060,fill:'both'})
 flight=[move,dialog.animate([{backgroundColor:'transparent'},{backgroundColor:'#fff7eb'}],520),
 $('.frame').animate([{opacity:0},{opacity:1}],{delay:700,duration:280,fill:'backwards'})]
 for(const el of dialog.querySelectorAll('article,#close')){
  flight.push(el.animate([{opacity:0,translate:'24px 0'},{opacity:1,translate:'0 0'}],{delay:630,duration:520,fill:'backwards',easing:'ease-out'}))
 }
 move.onfinish=()=>still.remove()
}
function resetCompare(){
 $('#comparison').hidden=true
 $('#compare').setAttribute('aria-pressed','false')
 $('#compare').textContent='До / После'
 $('#expand').inert=false
}
const split=$('#split')
split.oninput=()=>{
 $('#comparison').style.setProperty('--pos',split.value+'%')
 split.setAttribute('aria-valuetext',split.value+'% до отделки')
}
$('#compare').onclick=()=>{
 if(!$('#comparison').hidden)return changePhoto(0)
 if(dialog.classList.contains('expanded'))expandPhoto(false)
 changePhoto(-photo)
 $('#expand img').getAnimations().forEach(a=>a.cancel())
 $('#comparison img').src='before-'+project+'.webp'
 $('#comparison').hidden=false
 $('#expand').inert=true
 $('#compare').setAttribute('aria-pressed','true')
 $('#compare').textContent='Закрыть сравнение'
 $('.frame .bottom span').textContent='Визуализация'
 split.value=50
 split.oninput()
 if(!prefersStill.matches)$('#comparison').animate([{opacity:0},{opacity:1}],330)
}

// Навигационная схема показывает только комнаты с фотографиями.
const floorplan=$('#floorplan'), mapToggle=$('#mapToggle')
const fixtures={
 'Гостиная':'M10 12H70V23H10ZM15 12V6H65V12M13 24V33H23V24M57 24V33H67V24M32 29H48V38H32Z',
 'Спальня':'M21 5H59V39H21ZM24 8H38V16H24ZM42 8H56V16H42ZM21 20H59M10 6H18V14H10ZM62 6H70V14H62Z',
 'Кухня':'M8 38V6H72V16H19V38ZM12 10H23V14H12ZM48 6V16M60 6V16M34 25H66V35H34ZM39 35V39H47V35M53 35V39H61V35',
 'Столовая':'M17 13H63V32H17ZM22 13V6H33V13M47 13V6H58V13M22 32V39H33V32M47 32V39H58V32M17 17H10V28H17M63 17H70V28H63'
}
function drawPlan(){
 const group=$('.blueprint-rooms')
 group.dataset.layout=project
 group.replaceChildren()
 projects[project][3].forEach((id,i)=>{
  const room=document.createElement('button')
  room.innerHTML='<svg viewBox="0 0 80 46" fill="none" stroke="currentColor" aria-hidden="true"><path d="'+fixtures[rooms[id]]+'"/></svg>'+rooms[id]
  room.onclick=()=>changePhoto(i-photo)
  group.append(room)
 })
}
function toggleMap(show){
 if(!show&&floorplan.hidden)return
 floorplan.hidden=!show
 mapToggle.setAttribute('aria-expanded',show)
 mapToggle.textContent=show?'Скрыть':'План'
 $('#expand').inert=show
 if(show){
  clearFlight()
  resetCompare()
  $('#expand').inert=true
  floorplan.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  if(!prefersStill.matches)floorplan.animate([{opacity:0},{opacity:1}],250)
 }else if(dialog.open)mapToggle.focus({preventScroll:true})
}
mapToggle.onclick=()=>toggleMap(floorplan.hidden)
dialog.addEventListener('close',()=>toggleMap(false))

// Отдельный просмотр сохраняет выбранное освещение и позицию обложки.
const panorama=$('#panorama')
let hideTimer,swipe
function showTools(){
 clearTimeout(hideTimer)
 panorama.classList.remove('quiet')
 if(!panorama.querySelector('.point[aria-expanded=true]'))hideTimer=setTimeout(()=>panorama.classList.add('quiet'),3000)
}
function inspectSlide(delta){
 showSlide(delta)
 const image=$('#panorama img')
 image.src=$('#slides .active').src
 image.alt=projects[slide][0]
 image.onload=placePoints
 drawPoints()
 $('#panorama .bottom span').textContent=stories[slide].title
 if(!prefersStill.matches)image.animate([{opacity:.55},{opacity:1}],370)
 showTools()
}
$('#immerse').onclick=()=>{
 closePoints()
 panorama.showModal()
 inspectSlide(0)

}
$('#panorama .leave').onclick=()=>panorama.close()
$('#panorama .prev').onclick=()=>inspectSlide(-1)
$('#panorama .next').onclick=()=>inspectSlide(1)
panorama.onclose=()=>{clearTimeout(hideTimer);closePoints();audioTrack.pause()}
panorama.onkeydown=e=>{
 if(e.key==='ArrowRight')inspectSlide(1)
 if(e.key==='ArrowLeft')inspectSlide(-1)
 if(e.key==='Tab'){showTools();clearTimeout(hideTimer)}
}
panorama.onfocusin=()=>{showTools();clearTimeout(hideTimer)}
panorama.onpointermove=e=>{if(e.pointerType==='mouse')showTools()}
panorama.onclick=e=>{
 if(e.target.closest('button')){showTools();return}
 if(panorama.querySelector('.point[aria-expanded=true]')){closePoints();showTools();return}
 if(e.pointerType==='mouse'||panorama.classList.contains('quiet'))showTools()
 else panorama.classList.add('quiet')
}
panorama.ontouchstart=e=>swipe=e.touches[0]
panorama.ontouchend=e=>{
 const end=e.changedTouches[0], dx=swipe.clientX-end.clientX
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(swipe.clientY-end.clientY)*2)inspectSlide(Math.sign(dx))
}
