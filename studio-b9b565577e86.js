const collection=$('#collection'),builder=$('#builder')
document.querySelectorAll('.imprint').forEach(el=>{el.append($('header .logo svg').cloneNode(true),'Дома в семь')})
const heart='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21 3.3 12C-2 5 7 0 12 6 17 0 26 5 20.7 12Z"/></svg>'
const read=(key,fallback)=>{
 try{return JSON.parse(localStorage.getItem('doma7-'+key)??localStorage.getItem('forma-'+key))??fallback}catch{return fallback}
}
function save(key,value){
 try{localStorage.setItem('doma7-'+key,JSON.stringify(value))}catch{}
}
const favorites=new Set(projects.map((_,i)=>i).filter(i=>read('projects',[])?.includes?.(i)))
const optionSets=[
 ['Стены',['Песок','dec8af'],['Шалфей','89967a'],['Терракота','c57b59'],['Графит','55555d']],
 ['Пол',['Дуб','cda373'],['Орех','906347'],['Венге','583c32'],['Серый дуб','939699']],
 ['Диван',['Сливочный','eadcc9'],['Оливковый','727841'],['Коньячный','b66438'],['Чернильный','363f5a']],
 ['Столик',['Травертин','d5b999'],['Розовый камень','c27b72'],['Мох','697964'],['Базальт','504a47']],
 ['Освещение',['Дневное','fff8ed'],['В семь вечера','ffac69'],['Холодное','b7d6ff'],['Тёплое','ffda9d']]
]
function getPalette(){
 const data=read('palette',null)
 return Array.isArray(data)&&data.length===5&&data.every(i=>Number.isInteger(i)&&i>=0&&i<4)?data:null
}
const storedRooms=read('rooms',[])
const pins=new Set(rooms.map((_,i)=>i).filter(i=>Array.isArray(storedRooms)&&storedRooms.includes(i)))
const designs=[
 ['baroque','Барокко','Резная рама зеркала, лепнина на потолке и хрустальная люстра задают масштаб. Бордовый бархат подчёркивает тёплый блеск позолоты.'],
 ['neo','Неоклассика','Парные светильники и тонкие молдинги создают симметрию. Прямой диван и светлый мраморный столик уравновешивают декор.'],
 ['deco','Ар-деко','Рисунок ковра продолжается в латунных линиях на стене. На фоне строгой геометрии особенно заметен изгиб изумрудного дивана.'],
 ['loft','Лофт','Кирпич, открытые балки и чёрный металл напоминают о фабричной архитектуре. Кожаный диван и ковёр делают гостиную уютнее.'],
 ['modern','Современный','Мягкие модули дивана можно переставлять. Ореховая панель и крупная картина согревают спокойный песочный интерьер.'],
 ['minimal','Минимализм','Место декора занимает свет. Он скользит вдоль стены и подчёркивает простую геометрию дивана, кресла и каменного стола.'],
 ['scandi','Скандинавский','Белые стены отражают дневной свет. Светлое дерево, вязаный плед и живое растение добавляют тепла и фактуры.'],
 ['japandi','Джапанди','Низкая мебель открывает больше пространства над диваном. Деревянные рейки, керамика и бумажный абажур смягчают линии комнаты.']
]
const styleArticles={"baroque": "barokko", "neo": "neoklassika", "deco": "ar-deko", "loft": "loft", "modern": "sovremennyy-stil", "minimal": "minimalizm", "scandi": "skandinavskiy-stil", "japandi": "dzhapandi"}
const storedDesigns=read('styles',[])
const chosenStyles=new Set(designs.map(d=>d[0]).filter(key=>Array.isArray(storedDesigns)&&storedDesigns.includes(key)))
const stylePath=key=>'interiors/'+key+'.webp'
let activeDesign=0
const styleTabs=designs.map(([,name],index)=>{
 const button=makeButton(name,()=>selectDesign(index))
 button.onkeydown=e=>{
  const next={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index-2,ArrowDown:index+2,Home:0,End:designs.length-1}
  if(!(e.key in next))return
  e.preventDefault()
  e.stopPropagation()
  selectDesign(next[e.key])
  styleTabs[activeDesign].focus({preventScroll:true})
 }
 $('#styleOptions').append(button)
 return button
})
function updateStyleButton(){
 const included=chosenStyles.has(designs[activeDesign][0])
 $('#saveStyle').setAttribute('aria-pressed',included)
 $('#saveStyle').innerHTML=heart+(included?'В мудборде':'Сохранить стиль')
}
function selectDesign(index){
 activeDesign=(index+designs.length)%designs.length
 const [key,name,copy]=designs[activeDesign]
 styleTabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===activeDesign))
 const image=$('#styleFrame img')
 image.alt=name+' · концепт гостиной'
 if(image.getAttribute('src')!==stylePath(key)){
  image.onload=()=>{
   if(!prefersStill.matches)image.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'})
  }
  image.src=stylePath(key)
 }
 $('#readStyle').href='journal/'+styleArticles[key]+'/'
 $('#readStyle').setAttribute('aria-label','Читать статью — '+name)
 $('#styleName').textContent=name
 $('#styleCopy').textContent=copy
 updateStyleButton()
}
function toggleStyle(key){
 if(chosenStyles.has(key))chosenStyles.delete(key)
 else chosenStyles.add(key)
 save('styles',[...chosenStyles])
 refresh()
 pulse($('#saved small'))
}
$('#saveStyle').onclick=()=>toggleStyle(designs[activeDesign][0])
let styleTouch
$('#styleFrame').addEventListener('touchstart',e=>styleTouch=e.touches[0],{passive:true})
$('#styleFrame').addEventListener('touchend',e=>{
 const end=e.changedTouches[0]
 if(!styleTouch)return
 const dx=styleTouch.clientX-end.clientX
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(styleTouch.clientY-end.clientY)*1.5)selectDesign(activeDesign+Math.sign(dx))
 styleTouch=null
})
selectDesign(0)
let attached=getPalette()
const selection=attached?.slice()||[0,0,0,0,0]
const describe=()=>optionSets.map(([title,...options],i)=>title.toLowerCase()+' — '+options[attached[i]][0].toLowerCase()).join(', ')
function openPanel(panel){
 menu.setAttribute('aria-expanded','false')
 panel.classList.add('overlay-open')
 panel.showModal()
 panel.scrollTop=0
}
for(const panel of [collection,builder]){
 panel.querySelector('.dismiss').onclick=()=>panel.close()
 panel.onclose=()=>panel.classList.remove('overlay-open')
 panel.onclick=e=>{
  const r=panel.getBoundingClientRect()
  if(e.target===panel&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))panel.close()
 }
}
function goBrief(){
 collection.close()
 builder.close()
 setReply(false,false)
 location.hash='contact'
 brief.querySelector('.progress').scrollIntoView({block:'start'})
}
function updateCaseSave(){
 const selected=favorites.has(project)
 $('#case-save').setAttribute('aria-pressed',selected)
 $('#case-save').textContent=(selected?'✓ Весь проект':'Весь проект')
}
function toggleFavorite(i){
 if(favorites.has(i))favorites.delete(i)
 else favorites.add(i)
 save('projects',[...favorites])
 updatePin()
 refresh()
 pulse(hearts[i]);pulse($('#saved small'));pulse($('#saveChoice summary'))
}
function makeButton(text,fn){
 const b=document.createElement('button')
 b.type='button'
 b.textContent=text
 b.onclick=fn
 return b
}
const hearts=Array.from(document.querySelectorAll('.tile'),(tile,i)=>{
 const b=makeButton('',()=>toggleFavorite(i))
 b.className='heart'
 b.innerHTML=heart
 b.setAttribute('aria-label','В избранное — '+stories[i].title)
 tile.append(b)
 return b
})
function refresh(){
 updateCaseSave()
 $('#saved').classList.toggle('active',favorites.size>0)
 $('#saved').innerHTML=heart+'<small>'+favorites.size+'</small>'
 $('#saved').setAttribute('aria-label','Избранное, проектов '+favorites.size)
 hearts.forEach((b,i)=>b.setAttribute('aria-pressed',favorites.has(i)))
 const list=$('#items'), tags=$('#attached')
 list.replaceChildren()
 tags.replaceChildren()
 const summary=[]
 if(favorites.size)summary.push('Любимые проекты — '+[...favorites].map(i=>stories[i].title).join(', ')+'.')
 else if(!pins.size&&!attached&&!chosenStyles.size)list.textContent='Нажмите на сердце у проекта или сохраните комнату из галереи.'
 for(const i of favorites){
  const row=document.createElement('div')
  const view=makeButton(stories[i].title,()=>{collection.close();openGallery(i)})
  const img=new Image()
  img.src=projects[i][3][0]+'.webp'
  img.alt=''
  view.prepend(img)
  const remove=makeButton('×',()=>toggleFavorite(i))
  remove.setAttribute('aria-label','Убрать '+stories[i].title)
  row.append(view,remove)
  list.append(row)
  tags.append(makeButton(stories[i].title+' ×',()=>toggleFavorite(i)))
 }
 renderBoard(tags,summary)
 if(attached){
  summary.push('Палитра гостиной — '+describe()+'.')
  tags.append(makeButton('Моя палитра',()=>openPanel(builder)))
  const remove=makeButton('×',()=>{attached=null;save('palette',null);refresh()})
  remove.setAttribute('aria-label','Убрать палитру из заявки')
  tags.append(remove)
 }
 tags.dataset.summary=summary.length?'\n'+summary.join('\n'):''
 renderDraft()
}
$('#saved').onclick=()=>{menu.setAttribute('aria-expanded','false');openPanel(collection)}
$('#case-save').onclick=()=>{toggleFavorite(project);$('#saveChoice').open=false}
$('#discuss').onclick=goBrief
$('.build').onclick=()=>{dialog.close();openPanel(builder)}
dialog.addEventListener('click',e=>{
 if(!e.target.closest('#saveChoice'))$('#saveChoice').open=false
})
const layers=document.querySelectorAll('#scene path')
optionSets.forEach(([title,...options],i)=>{
 const row=document.createElement('div')
 row.setAttribute('role','group')
 row.setAttribute('aria-label',title)
 row.innerHTML='<div>'+title+'<small></small></div>'
 options.forEach(([name,color],j)=>{
  const b=makeButton('',()=>{selection[i]=j;drawRoom()})
  b.style.setProperty('--swatch','#'+color)
  b.setAttribute('aria-label',name)
  b.title=name
  row.append(b)
 })
 $('#options').append(row)
})
function drawRoom(){
 Array.from($('#options').children).forEach((row,i)=>{
  const index=selection[i]
  const [name,color]=optionSets[i][index+1]
  row.querySelector('small').textContent=name
  row.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',index===j))
  layers[i].style.fill='#'+color
  layers[i].style.opacity=index===0?0:i===4 ? .48 : .89
 })
}
$('#reset').onclick=()=>{selection.fill(0);drawRoom()}
$('#attach').onclick=()=>{attached=selection.slice();save('palette',attached);refresh();goBrief()}
drawRoom()

// Полноэкранное меню
function syncMenu(){
 const expanded=menu.getAttribute('aria-expanded')==='true'&&innerWidth<=800
 document.body.classList.toggle('nav-open',expanded)
 document.querySelector('main').inert=expanded
 menu.setAttribute('aria-label',expanded?'Закрыть меню':'Меню')
}
new MutationObserver(syncMenu).observe(menu,{attributes:true,attributeFilter:['aria-expanded']})
window.addEventListener('resize',()=>{if(innerWidth>800)menu.setAttribute('aria-expanded','false')})
menu.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true')requestAnimationFrame(()=>$('#links a').focus())})

const fine=matchMedia('(pointer:fine) and (hover:hover)')
// Подборка сохраняется локально, в текст заявки попадают только названия.
const ownerOf=id=>projects.findIndex(p=>p[3].includes(id))
function pulse(el){
 if(el&&!prefersStill.matches)el.animate([{scale:1},{scale:1.23,offset:.42},{scale:1}],{duration:390})
}
function updatePin(){
 const included=pins.has(projects[project][3][photo])
 $('#pinRoom').textContent=(included?'✓ ':'')+'Комната · '+rooms[projects[project][3][photo]]
 $('#pinRoom').setAttribute('aria-pressed',included)
 $('#saveChoice summary').textContent=included||favorites.has(project)?'В мудборде':'В мудборд'
}
function pin(id){
 if(pins.has(id))pins.delete(id)
 else pins.add(id)
 save('rooms',[...pins])
 refresh()
 updatePin()
 pulse($('#pinRoom'))
}
$('#pinRoom').onclick=()=>{pin(projects[project][3][photo]);$('#saveChoice').open=false}
$('#editColors').onclick=()=>{collection.close();openPanel(builder)}
$('#toBoard').onclick=()=>{
 attached=selection.slice()
 save('palette',attached)
 refresh()
 builder.close()
 openPanel(collection)
}
function renderBoard(tags,summary){
 const grid=$('#pins'),samples=$('#samples')
 grid.replaceChildren()
 samples.replaceChildren()
 for(const id of pins){
  const idx=ownerOf(id),label=rooms[id]+' · '+stories[idx].title
  const item=document.createElement('div')
  const view=makeButton(label,()=>{collection.close();openGallery(idx,projects[idx][3].indexOf(id))})
  const img=new Image()
  img.src=id+'.webp'
  img.alt=''
  view.prepend(img)
  const del=makeButton('×',()=>pin(id))
  del.setAttribute('aria-label','Убрать из мудборда — '+label)
  item.append(view,del)
  grid.append(item)
  tags.append(makeButton(label+' ×',()=>pin(id)))
  summary.push(label+'.')
 }
 const selected=designs.filter(([key])=>chosenStyles.has(key))
 if(selected.length)summary.push('Стили интерьера — '+selected.map(d=>d[1]).join(', ')+'.')
 for(const [key,name] of selected){
  const item=document.createElement('div')
  const view=makeButton('Стиль · '+name,()=>{
   collection.close()
   selectDesign(designs.findIndex(d=>d[0]===key))
   $('#styles').scrollIntoView({block:'start'})
  })
  const image=new Image()
  image.src=stylePath(key)
  image.alt=''
  view.prepend(image)
  const del=makeButton('×',()=>toggleStyle(key))
  del.setAttribute('aria-label','Убрать стиль '+name)
  item.append(view,del)
  grid.append(item)
  tags.append(makeButton(name+' ×',()=>toggleStyle(key)))
 }
 updateStyleButton()
 if(attached)attached.forEach((j,i)=>{
  const s=document.createElement('span')
  const [name,color]=optionSets[i][j+1]
  s.style.setProperty('--swatch','#'+color)
  s.title=optionSets[i][0]+' · '+name
  s.textContent=name
  samples.append(s)
 })
 const count=favorites.size+pins.size+chosenStyles.size+Number(!!attached)
 $('#saved small').textContent=count||''
 $('#saved small').hidden=!count
 $('#saved').classList.toggle('active',!!count)
 $('#saved').setAttribute('aria-label','Избранное · Мой мудборд, элементов '+count)
 $('#discuss').hidden=$('#boardPDF').hidden=!count
 $('#editColors').textContent=attached?'Изменить палитру':'Подобрать материалы'
}
refresh()

// Изображения фактур берутся с того же натюрморта, что на этапе комплектации.
const cuts=[[.12,.12],[.7,.14],[.16,.67],[.29,.24]]
const fabric=new Image()
fabric.src='stage-3.webp'
function cover(ctx,img,x,y,w,h){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
 const ratio=Math.max(w/iw,h/ih)
 const sw=w/ratio,sh=h/ratio
 ctx.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h)
}
function texture(ctx,i,color,x,y,w,h){
 ctx.save()
 ctx.fillStyle='#'+color
 ctx.fillRect(x,y,w,h)
 if(i<4){
  const [u,v]=cuts[i],size=fabric.naturalWidth
  ctx.globalCompositeOperation='soft-light'
  ctx.drawImage(fabric,(u-.09)*size,(v-.09)*size,.18*size,.18*size,x,y,w,h)
 }
 ctx.restore()
}
fabric.decode().then(()=>{
 document.querySelectorAll('#options>div').forEach((row,i)=>{
  row.querySelectorAll('button').forEach((button,j)=>{
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=160
   texture(canvas.getContext('2d'),i,optionSets[i][j+1][1],0,0,160,160)
   button.style.backgroundImage='url('+canvas.toDataURL('image/jpeg',.91)+')'
  })
 })
}).catch(()=>{})

// Одностраничные листы A4 с фотографиями и русскими подписями, без внешнего сервера.
function pdfFile(sheets){
 const chunks=[],offsets=[0]
 let bytes=0
 function append(value){
  const data=typeof value==='string'?new TextEncoder().encode(value):value
  chunks.push(data)
  bytes+=data.length
 }
 function object(body){
  offsets.push(bytes)
  append((offsets.length-1)+' 0 obj\n'+body+'\nendobj\n')
 }
 append('%PDF-1.4\n')
 object('<< /Type /Catalog /Pages 2 0 R >>')
 object('<< /Type /Pages /Count '+sheets.length+' /Kids ['+sheets.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>')
 sheets.forEach((canvas,i)=>{
  const n=3+i*3
  const jpeg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),c=>c.charCodeAt(0))
  object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R >>')
  const draw='q 595 0 0 842 0 0 cm /Photo Do Q\n'
  object('<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream')
  offsets.push(bytes)
  append((n+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n')
  append(jpeg)
  append('\nendstream\nendobj\n')
 })
 const start=bytes
 append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 offsets.slice(1).forEach(x=>append(String(x).padStart(10,'0')+' 00000 n \n'))
 append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
async function exportBoard(button){
 const colors=button.closest('#builder')?selection.slice():attached?.slice()
 const ids=[...new Set([...favorites].map(i=>projects[i][3][0]).concat([...pins]))]
 const shots=ids.map(id=>[id+'.webp',stories[ownerOf(id)].title+'  /  '+rooms[id]])
 for(const [key,name] of designs)if(chosenStyles.has(key)){
  shots.push([stylePath(key),'Стиль  /  '+name])
 }
 if(colors)shots.unshift(['room.webp','Гостиная  /  Моя палитра'])
 button.disabled=true
 button.textContent='Собираем…'
 try{
  await Promise.all([document.fonts.ready,fabric.decode()])
  const sheets=[]
  for(let offset=0;offset<shots.length;offset+=4){
   const page=document.createElement('canvas')
   page.width=1190
   page.height=1684
   const ctx=page.getContext('2d')
   ctx.fillStyle='#fff6e9'
   ctx.fillRect(0,0,1190,1684)
   function label(text,x,y,size,color='#291d18'){
    ctx.fillStyle=color
    ctx.font='500 '+size+'px Golos, Arial'
    ctx.fillText(text,x,y)
   }
   label('Дома в семь',64,94,40)
   label('СТУДИЯ ДИЗАЙНА ИНТЕРЬЕРОВ',772,90,21)
   label('Мой мудборд',60,225,96)
   const batch=shots.slice(offset,offset+4)
   for(const [j,[src,title]] of batch.entries()){
    const img=new Image()
    img.src=src
    await img.decode()
    const wide=batch.length<3||(batch.length===3&&j===0)
    const w=wide?1062:521,h=batch.length===1?886:400
    const x=wide?64:64+541*((batch.length===3?j-1:j)%2)
    const y=290+(batch.length===3?Number(j>0):wide?j:Math.floor(j/2))*486
    if(src==='room.webp'){
     const scene=document.createElement('canvas')
     scene.width=1536
     scene.height=1024
     const paint=scene.getContext('2d')
     paint.drawImage(img,0,0,1536,1024)
     layers.forEach((layer,i)=>{
      if(colors[i]===0)return
      paint.globalAlpha=i===4?.48:.89
      paint.globalCompositeOperation=i===4?'overlay':'multiply'
      paint.fillStyle='#'+optionSets[i][colors[i]+1][1]
      paint.fill(new Path2D(layer.getAttribute('d')),layer.getAttribute('fill-rule')||'nonzero')
     })
     cover(ctx,scene,x,y,w,h)
    }else cover(ctx,img,x,y,w,h)
    label(title,x,y+h+36,24)
   }
   if(colors)colors.forEach((j,i)=>{
    const [name,color]=optionSets[i][j+1]
    const x=64+i*216
    texture(ctx,i,color,x,1290,198,154)
    label(optionSets[i][0],x,1488,21,'#855439')
    label(name,x,1526,24)
   })
   else if(!ids.length){
    label('Стили интерьера',64,1370,30)
    label('Концепты гостиной для обсуждения проекта',64,1420,24)
   }
   else label('Материалы   /   '+[...new Set(ids.flatMap(id=>stories[ownerOf(id)].finishes.split(', ')))].slice(0,6).join(', '),64,1390,24)
   ctx.fillStyle='#be9e82'
   ctx.fillRect(64,1580,1062,2)
   label('Подборка интерьеров',64,1634,22)
   label((sheets.length+1)+'  /  '+Math.ceil(shots.length/4),1050,1634,22)
   sheets.push(page)
  }
  const link=document.createElement('a')
  link.href=URL.createObjectURL(pdfFile(sheets))
  link.download='doma-v-sem.pdf'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  button.textContent='Скачать PDF ↓'
 }catch{button.textContent='Повторить загрузку PDF'}
 finally{button.disabled=false}
}
document.querySelectorAll('.export').forEach(b=>b.onclick=()=>exportBoard(b))

// Обложка и журнальные подписи
const captions=[
 'Свет из окна подчёркивает срез травертина на кухонном острове.',
 'Изгиб спинки дивана повторяет линию лепнины над камином.',
 'Ритм чёрных оконных рам продолжается в полках и ограждении лестницы.',
 'Низкая мебель оставляет сад в поле зрения даже с дивана.'
]
document.querySelectorAll('.project').forEach((card,i)=>{
 const note=document.createElement('span')
 note.className='editorial'
 note.textContent=captions[i]
 card.append(note)
})
const audioTrack=$('#panorama audio'),sound=$('#sound')
audioTrack.volume=.26
function musicState(){
 const on=!audioTrack.paused
 sound.setAttribute('aria-pressed',on)
 sound.title=on?'Выключить музыку':'Включить музыку'
}
audioTrack.onplay=audioTrack.onpause=musicState
sound.onclick=async()=>{
 if(!audioTrack.paused)return audioTrack.pause()
 try{await audioTrack.play()}catch{sound.title='Не удалось включить музыку. Нажмите ещё раз.'}
}
const accent=()=>document.body.classList.toggle('golden',lightButton.getAttribute('aria-pressed')==='true')
new MutationObserver(accent).observe(lightButton,{attributes:true,attributeFilter:['aria-pressed']})
new MutationObserver(()=>pulse($('#step'))).observe($('#step'),{childList:true})
brief.addEventListener('input',e=>{
 const field=e.target
 field.classList.toggle('filled',!!field.value.trim())
})
document.querySelectorAll('.label b').forEach(el=>{
 const watcher=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){el.classList.add('drawn');watcher.disconnect()}
 })
 watcher.observe(el)
})

// Подсказки остаются внутри поверхности, для которой они предназначены.
for(const [zone,text] of [['.service-art','Листать'],['#expand','Увеличить']]){
 const node=$(zone)
 const tag=document.createElement('span')
 tag.className='pointer-note'
 tag.setAttribute('aria-hidden','true')
 node.append(tag)
 node.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!fine.matches||prefersStill.matches)return
  tag.textContent=zone==='#expand'&&dialog.classList.contains('expanded')?'Свернуть':text
  const box=node.getBoundingClientRect()
  tag.style.left=Math.min(box.width-112,Math.max(8,e.clientX-box.left+14))+'px'
  tag.style.top=Math.min(box.height-55,Math.max(8,e.clientY-box.top+14))+'px'
  tag.classList.add('visible')
 })
 node.addEventListener('pointerleave',()=>tag.classList.remove('visible'))
 if(zone==='.service-art')node.onclick=e=>{
  const box=node.getBoundingClientRect()
  selectStage(stageIndex+(e.clientX<box.left+box.width/2?-1:1),false)
 }
}
