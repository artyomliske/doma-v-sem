const $ = selector => document.querySelector(selector)
const projects = [
 ['ЖК «Роща»',96,'Современный стиль',[0,1,2]],
 ['ЖК «Парк»',112,'Неоклассика',[3,4]],
 ['ЖК «Фабрика»',87,'Лофт',[5,6]],
 ['ЖК «Сад»',74,'Джапанди',[8,7]]
]
const rooms=['Гостиная','Кухня','Спальня','Гостиная','Столовая','Гостиная','Кухня','Спальня','Гостиная']
const dialog=$('dialog')
let slide=0, project=0, photo=0
projects.forEach(([name,area,style,images],index)=>{
 const button=document.createElement('button')
 button.className='project'
 const firstRoom=index===0?1:0
 const cover=images[firstRoom]
 button.innerHTML='<div><img loading="lazy" src="'+cover+'.webp" alt=""></div><strong>'+name+'</strong><small>'+area+' м² · '+style+'</small>'
 const story=stories[index]
 button.querySelector('strong').textContent=story.title
 button.querySelector('small').prepend(name+' · ')
 button.onpointermove=e=>{
  const bounds=button.firstElementChild.getBoundingClientRect()
  button.style.setProperty('--x',Math.max(56,Math.min(bounds.width-56,e.clientX-bounds.left))+'px')
  button.style.setProperty('--y',Math.max(56,Math.min(bounds.height-56,e.clientY-bounds.top))+'px')
 }
 button.onclick=()=>revealProject(button,()=>openGallery(index,firstRoom))
 const tile=document.createElement('div')
 tile.className='tile'
 tile.append(button)
 $('#grid').append(tile)
 if(index) $('#slides').insertAdjacentHTML('beforeend','<img src="'+cover+'.webp" alt="'+name+'">')
})
const materials=[
 [[65,25,'Дуговой торшер','Металлический плафон направляет свет на журнальный столик.'],[52,65,'Журнальный столик','Массив ореха повторяет оттенок стеновых панелей.'],[83,61,'Модульный диван','Светлая фактурная обивка смягчает строгую геометрию комнаты.']],
 [[65,53,'Камин','Рельефный мрамор сочетается с лепниной на потолке.'],[49,68,'Столик','Светлый камень подчёркивает оттенок оливкового бархата.']],
 [[59,34,'Панно','Матовая поверхность сливается с тёмной стеной.'],[64,64,'Диван','Кожа коньячного оттенка контрастирует с чёрной сталью.']],
 [[62,22,'Подвесной светильник','Бумажный абажур рассеивает свет над диваном.'],[63,64,'Диван','Низкая спинка оставляет открытым вид на полки.']]
]
function placePoints(){
 const frame=$('#panorama')
 if(!frame.open)return
 const image=frame.querySelector('img')
 const w=frame.clientWidth,h=frame.clientHeight
 const ratio=image.naturalWidth/image.naturalHeight||1.6
 const width=Math.min(w,h*ratio),height=width/ratio
 frame.querySelectorAll('.point').forEach((button,i)=>{
  const [x,y]=materials[slide][i]
  const left=(w-width)/2+width*x/100
  const top=(h-height)/2+height*y/100
  const tipWidth=Math.min(232,w-24)
  button.style.setProperty('--tip',(Math.max(12,Math.min(w-tipWidth-12,left-tipWidth/2))-left+21)+'px')
  button.style.left=left+'px'
  button.style.top=top+'px'
  const tip=button.querySelector('span')
  const below=top<tip.offsetHeight+44
  button.classList.toggle('below',below)
  const tipTop=below?top+32:top-32-tip.offsetHeight
  const gap=Math.min(12,Math.max(0,h-tip.offsetHeight))
  const safeTop=Math.max(gap,Math.min(h-tip.offsetHeight-gap,tipTop))
  button.style.setProperty('--tip-shift',safeTop-tipTop+'px')
 })
}
function closePoints(){
 document.querySelectorAll('.point').forEach(el=>el.setAttribute('aria-expanded','false'))
}
function drawPoints(){
 $('#points').replaceChildren()
 for(const [x,y,title,description] of materials[slide]){
  const button=document.createElement('button')
  button.className='point'
  button.setAttribute('aria-expanded','false')
  button.setAttribute('aria-label',title)
  button.innerHTML='<span><strong>'+title+'</strong>'+description+'</span>'
  button.onclick=()=>{
   const wasOpen=button.getAttribute('aria-expanded')==='true'
   closePoints()
   if(!wasOpen)button.setAttribute('aria-expanded','true')
  }
  $('#points').append(button)
 }
 placePoints()
}
document.addEventListener('click',e=>{if(!e.target.closest('.point'))closePoints()})
window.addEventListener('resize',placePoints)
document.fonts.ready.then(placePoints)
$('#view').onclick=()=>{
 const list=$('#grid').classList.toggle('list')
 $('#view').setAttribute('aria-pressed',list)
 $('#view').textContent=list?'Галереей':'Списком'
}
const serviceTabs=Array.from(document.querySelectorAll('.service-tabs button'))
const serviceImages=Array.from(document.querySelectorAll('.service-art img'))
const serviceCopy=$('#service-copy')
const stages=[
 [serviceCopy.querySelector('h3').innerHTML,serviceCopy.querySelector('p').textContent,serviceCopy.querySelector('span').textContent],
 ['Как будет выглядеть <i>квартира</i>','Подбираем цвета, материалы и свет. Показываем каждую комнату в 3D, обсуждаем детали и переносим согласованные решения в рабочие чертежи.','Визуализации и комплект чертежей для строителей, включая планы освещения и электрики.'],
 ['Что и где <i>купить</i>','Сравниваем образцы при разном освещении. Подбираем мебель, свет и отделку под ваш бюджет, проверяем наличие и согласуем сроки поставок.','Смету с артикулами, ценами и поставщиками, а также график доставок.'],
 ['Как идёт <i>ремонт</i>','На объекте сверяем отделку с чертежами, отвечаем на вопросы строителей и обсуждаем с вами изменения до начала работ.','Фотоотчёты с объекта, список замечаний и обновлённые чертежи при изменении проекта.']
]
let stageIndex=0
function selectStage(index,focus=false){
 stageIndex=(index+stages.length)%stages.length
 const active=serviceTabs[stageIndex]
 serviceTabs.forEach((tab,i)=>{
  const selected=i===stageIndex
  tab.setAttribute('aria-selected',selected)
  tab.tabIndex=selected?0:-1
  serviceImages[i].hidden=!selected
 })
 $('#service-panel').setAttribute('aria-labelledby',active.id)
 $('#step').textContent='Этап 0'+(stageIndex+1)+' / 04'
 const [heading,description,result]=stages[stageIndex]
 serviceCopy.querySelector('h3').innerHTML=heading
 serviceCopy.querySelector('p').textContent=description
 serviceCopy.querySelector('span').textContent=result
 if(focus)active.focus()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  serviceCopy.getAnimations().forEach(a=>a.cancel())
  serviceCopy.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
  serviceImages[stageIndex].animate([{clipPath:'inset(0 100% 0 0)',transform:'scale(1.05)'},{clipPath:'inset(0)',transform:'none'}],{duration:530,easing:'cubic-bezier(.2,.7,.2,1)'})
 }
}
serviceTabs.forEach((tab,i)=>{
 tab.onclick=()=>selectStage(i)
 tab.onkeydown=e=>{
  const keys={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:stages.length-1}
  if(!(e.key in keys))return
  e.preventDefault()
  e.stopPropagation()
  selectStage(keys[e.key],true)
 }
})
$('#services .prev').onclick=()=>selectStage(stageIndex-1)
$('#services .next').onclick=()=>selectStage(stageIndex+1)
let origin
$('.service-art').addEventListener('touchstart',e=>origin=e.touches[0],{passive:true})
$('.service-art').addEventListener('touchend',e=>{
 const end=e.changedTouches[0],dx=origin.clientX-end.clientX
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(origin.clientY-end.clientY)*2)selectStage(stageIndex+Math.sign(dx))
})
function showSlide(delta){
 slide=(slide+delta+projects.length)%projects.length
 Array.from($('#slides').children).forEach((img,i)=>img.classList.toggle('active',i===slide+($('#lighting').getAttribute('aria-pressed')==='true'?4:0)))
 const [name,area,,images]=projects[slide]
 $('#caption').innerHTML='<span>'+name+'<small>'+area+' м²<span class="style-name">　/　'+projects[slide][2]+'</span></small></span>'
}
function palette(story){
 return story.tones.map(color=>'<b style="background:'+color+'"></b>').join('')
}
function expandPhoto(expanded){
 dialog.classList.toggle('expanded',expanded)
 $('#expand').setAttribute('aria-pressed',expanded)
 $('#expand').setAttribute('aria-label',expanded?'Вернуться к описанию':'Развернуть фотографию')
}
$('#expand').onclick=()=>expandPhoto(!dialog.classList.contains('expanded'))
$('#nextCase').onclick=()=>revealProject(null,()=>openGallery((project+1)%projects.length))
dialog.oncancel=e=>{
 if($('#saveChoice').open){e.preventDefault();$('#saveChoice').open=false;return}
 if(!floorplan.hidden){e.preventDefault();toggleMap(false);return}
 if(!$('#comparison').hidden){e.preventDefault();changePhoto(0);return}
 if(dialog.classList.contains('expanded')){
  e.preventDefault()
  expandPhoto(false)
 }
}
function openGallery(index,start=0,evening=false){
 $('#saveChoice').open=false
 project=index
 drawPlan()
 updateCaseSave()
 photo=start
 expandPhoto(false)
 const story=stories[index]
 const [name,area,style,images]=projects[index]
 $('#meta').textContent=name+' · '+area+' м² · '+style
 $('#caseTitle').textContent=story.title
 $('#palette').innerHTML=palette(story)
 $('#finishes').textContent=story.finishes
 $('#nextCase').textContent='Далее — '+stories[(index+1)%stories.length].title
 $('#roomTabs').replaceChildren()
 images.forEach((id,i)=>{
  const tab=document.createElement('button')
  tab.textContent=rooms[id]
  tab.onclick=()=>changePhoto(i-photo)
  $('#roomTabs').append(tab)
 })
 changePhoto(0,evening)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('article').scrollTop=0
}
function changePhoto(delta,evening=false){
 clearFlight()
 toggleMap(false)
 resetCompare()
 const images=projects[project][3]
 photo=(photo+delta+images.length)%images.length
 const id=images[photo]
 const img=$('#expand img')
 $('#compare').title='Сравнить гостиную до и после отделки'
 $('#evening').setAttribute('aria-pressed',evening)
 $('#evening').textContent=evening?'День · 12:00':photo?'Гостиная · 19:00':'Вечер · 19:00'
 img.src=evening?'night-'+project+'.webp':id+'.webp'
 updatePin()
 img.alt=rooms[id]+(evening?' вечером':'')+' · '+stories[project].title
 $('.frame .bottom span').textContent=rooms[id]+'　0'+(photo+1)+' / 0'+images.length
 $('#copy').textContent=evening?stories[project].evening:stories[project].captions[photo]
 Array.from($('.blueprint-rooms').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===photo))
 Array.from($('#roomTabs').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===photo))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  img.animate([{opacity:.45,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:580,easing:'ease-out'})
 }
}
$('#evening').onclick=()=>changePhoto(-photo,$('#evening').getAttribute('aria-pressed')!=='true')
$('#caption').onclick=()=>revealProject($('#slides'),()=>openGallery(slide,0,$('#lighting').getAttribute('aria-pressed')==='true'))
$('#close').onclick=()=>dialog.close()
for(const [el,change] of [[$('#home'),showSlide],[dialog,changePhoto]]){
 el.querySelector('.prev').onclick=()=>change(-1)
 el.querySelector('.next').onclick=()=>change(1)
 let start
 el.ontouchstart=e=>start=e.touches[0]
 el.ontouchend=e=>{
  if(e.target.closest('#comparison,#floorplan'))return
  const end=e.changedTouches[0], dx=start.clientX-end.clientX
  if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(start.clientY-end.clientY)*2)change(Math.sign(dx))
 }
}
const menu=$('#menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu.setAttribute('aria-expanded',false)})
document.onkeydown=e=>{
 if(panorama.open)return
 if(dialog.open&&e.key==='Escape'&&$('#saveChoice').open){
  e.preventDefault()
  $('#saveChoice').open=false
  $('#saveChoice summary').focus()
  return
 }
 if(dialog.open&&!floorplan.hidden){
  if(e.key==='Escape'){e.preventDefault();toggleMap(false)}
  return
 }
 if(e.key==='Escape'&&dialog.open&&!$('#comparison').hidden){
  e.preventDefault()
  changePhoto(0)
  $('#compare').focus({preventScroll:true})
  return
 }
 if(document.querySelector('.overlay-open'))return
 if(menu.getAttribute('aria-expanded')==='true'&&e.key!=='Escape')return
 if(e.key==='Escape'){closePoints();menu.setAttribute('aria-expanded',false)}
 if(e.target.matches('input')||(!dialog.open&&scrollY>innerHeight/2))return
 const change=dialog.open?changePhoto:showSlide
 if(e.key==='ArrowRight')change(1)
 if(e.key==='ArrowLeft')change(-1)
}

// Заявка остаётся в браузере
const brief=$('#brief'), area=$('#area'), meter=$('#meter'), address=$('#address')
const interests=serviceTabs.map((tab,i)=>{
 const b=document.createElement('button')
 b.type='button'
 b.textContent=tab.querySelector('span').textContent
 b.setAttribute('aria-pressed','false')
 b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
 $('#interests').append(b)
 return b
})
const requestedService=new URLSearchParams(location.search).get('service')
const requestedStage=serviceTabs.findIndex(tab=>tab.id===requestedService)
if(requestedStage>=0){
 selectStage(requestedStage)
 if(location.hash==='#brief')interests[requestedStage].setAttribute('aria-pressed','true')
}
$('.service-heading a').addEventListener('click',()=>{
 interests[stageIndex].setAttribute('aria-pressed','true')
 setReply(false,false)
})
function syncArea(){
 meter.value=area.value
 meter.style.setProperty('--value',100*(meter.value-15)/235+'%')
}
meter.oninput=()=>{area.value=meter.value;syncArea()}
area.oninput=syncArea
syncArea()
const methods=[
 ['tel','+7 900 000 00 00','tel'],
 ['text','@username','off'],
 ['email','name@example.com','email']
]
let method=0
const saved=['','','']
const channels=Array.from($('#channels').children)
function setMethod(i){
 saved[method]=address.value
 method=i
 const [type,placeholder,autocomplete]=methods[i]
 channels.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#channel-label').textContent=channels[i].textContent
 address.type=type
 address.placeholder=placeholder
 address.autocomplete=autocomplete
 address.value=saved[i]
 renderDraft()
}
channels.forEach((b,i)=>b.onclick=()=>setMethod(i))
function renderDraft(){
 const value=address.value.trim()
 let error=''
 if(method===0&&value&&(!/^\+?[\d ()-]+$/.test(value)||!/^\d{7,15}$/.test(value.replace(/\D/g,''))))error='Проверьте номер телефона'
 if(method===1&&value&&!/^@?[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(value))error='Укажите имя пользователя Telegram, например @username'
 if(address.value&&!value)error='Заполните поле'
 address.setCustomValidity(error)
 const services=interests.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent.toLowerCase())
 const person=brief.person.value.trim(), notes=brief.notes.value.trim()
 const handle=method===1&&value&&!value.startsWith('@')?'@'+value:value
 $('#draft').textContent=['Здравствуйте, «Дома в семь»!'+(person?' Меня зовут '+person+'.':''),'Хочу обсудить квартиру площадью '+area.value+' м².',services.length?'Услуги — '+services.join(', ')+'.':'Нужна помощь с выбором услуг.',$('#attached').dataset.summary||'',notes?'\nПожелания — '+notes:'',value?'\n'+channels[method].textContent+' — '+handle:''].filter(Boolean).join(' ')
 $('output').textContent=''
}
setMethod(0)
$('#reply').oninput=renderDraft
function setReply(second,focus=true){
 for(const el of [$('#apartment'),$('#reply')]){
  el.disabled=el.hidden=(el.id==='reply')!==second
 }
 brief.classList.toggle('second',second)
 if(second)renderDraft()
 if(focus){
  brief.querySelector('fieldset:not([hidden]) legend').focus({preventScroll:true})
  const progress=brief.querySelector('.progress')
  const bounds=progress.getBoundingClientRect()
  if(bounds.top<96||brief.getBoundingClientRect().bottom>innerHeight)
   progress.scrollIntoView({block:'start'})
 }
}
$('#back').onclick=()=>setReply(false)
brief.onsubmit=async e=>{
 e.preventDefault()
 if($('#reply').hidden)return setReply(true)
 const message=$('#draft').textContent
 try{
  await navigator.clipboard.writeText(message)
  $('output').textContent='Заявка скопирована. Вставьте её в сообщение студии.'
 }catch{
  const range=document.createRange()
  range.selectNodeContents($('#draft'))
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  $('output').textContent='Скопируйте выделенный текст вручную.'
 }
}

$('.start-brief').addEventListener('click',event=>{
 event.preventDefault()
 brief.querySelector('fieldset:not([hidden]) legend').focus({preventScroll:true})
 brief.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
})
