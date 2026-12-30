// Геометрия на прокрутке, одноразовые появления и переходы по меню.
;(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const home=document.querySelector('#home')
 const portfolio=document.querySelector('#projects')
 const services=document.querySelector('#services')
 const contact=document.querySelector('#contact')
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease='cubic-bezier(.2,.72,.24,1)'
 let frame=0, observer, wipe
 const running=new Set()
 function animate(el,frames,duration,delay=0){
  const a=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
  running.add(a)
  a.finished.catch(()=>{}).finally(()=>running.delete(a))
  return a
 }
 function paint(){
  frame=0
  if(reduce.matches)return
  const h=innerHeight
  const y=Math.max(0,-home.getBoundingClientRect().top)
  const panels=[services,contact].map(el=>el.getBoundingClientRect())
  contact.style.setProperty('--evening',clamp((h*.86-panels[1].top)/(h*.58)))
  const curve=Math.sin(Math.PI*clamp(y/home.offsetHeight))
  portfolio.style.setProperty('--curve',curve)
  panels.forEach(({top},i)=>{
   const progress=clamp((h-top)/(.68*h))
   const radius=top>=h?0:Math.min(innerWidth*.14,190)*(1-progress)**2
   ;[services,contact][i].style.setProperty('--edge',radius+'px')
  })
 }
 function queue(){if(!frame&&!reduce.matches)frame=requestAnimationFrame(paint)}
 const entrances=new Map()
 function reveal(selector,fn){
  document.querySelectorAll(selector).forEach((el,i)=>entrances.set(el,()=>fn(el,i)))
 }
 function rise(el,delay=0){
  animate(el,[{opacity:0,translate:'0 28px'},{opacity:1,translate:'0 0'}],670,delay)
 }
 reveal('.heading h2,.service-heading h2,.studio h2',el=>{
  animate(el,[{clipPath:'inset(0 0 100% 0)',translate:'0 32px'},{clipPath:'inset(0)',translate:'0 0'}],820)
 })
 reveal('.project',(el,i)=>{
  if(el.closest('.list'))return
  const start=i%2?'inset(0 0 0 100%)':'inset(0 100% 0 0)'
  animate(el.firstElementChild,[{clipPath:start},{clipPath:'inset(0)'}],860)
  rise(el.querySelector('strong'),140)
  rise(el.querySelector('small'),210)
 })
 reveal('.service-tabs',el=>{
  el.querySelectorAll('path').forEach((path,i)=>{
   const length=path.getTotalLength()
   animate(path,[{strokeDasharray:length,strokeDashoffset:length},{strokeDasharray:length,strokeDashoffset:0}],1050,i*110)
  })
 })
 reveal('.service-art',el=>animate(el,[{clipPath:'inset(0 0 90% 0 round 50% 50% 0 0)'},{clipPath:'inset(0 round 0%)'}],920))
 reveal('.service-info',el=>rise(el,100))
 reveal('#brief',el=>{
  rise(el.querySelector('.progress'))
  rise(el.querySelector('fieldset:not([hidden])'),100)
 })
 reveal('#signature',el=>{
  el.querySelectorAll('path[pathLength]').forEach((path,i)=>{
   animate(path,[{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],890,i*75)
  })
  animate(el.querySelector('span'),[{clipPath:'inset(0 100% 0 0)',translate:'-4vw 0'},{clipPath:'inset(0)',translate:'0 0'}],1040,220)
 })
 function configure(){
  observer?.disconnect()
  if(reduce.matches){
   running.forEach(a=>a.cancel())
   wipe?.remove()
   return
  }
  paint()
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue
    observer.unobserve(entry.target)
    if(entry.boundingClientRect.top>0&&!entry.target.matches(':focus-within'))entrances.get(entry.target)()
   }
  },{rootMargin:'0px 0px -4% 0px'})
  entrances.forEach((fn,el)=>observer.observe(el))
 }
 window.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',queue)
 const resize=new ResizeObserver(queue)
 ;[home,portfolio,services,contact].forEach(el=>resize.observe(el))
 reduce.addEventListener('change',configure)
 configure()

 // Для дальних ссылок закрываем кадр перед мгновенной сменой позиции.
 document.addEventListener('click',async e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link||reduce.matches||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
  const target=document.getElementById(link.hash.slice(1))
  if(!target||Math.abs(target.getBoundingClientRect().top)<innerHeight*1.25)return
  e.preventDefault()
  if(wipe)return
  wipe=document.createElement('div')
  wipe.className='section-wipe'
  wipe.setAttribute('aria-hidden','true')
  const panes=Array.from({length:5},()=>wipe.appendChild(document.createElement('b')))
  const logo=wipe.appendChild(document.querySelector('header svg').cloneNode(true))
  document.body.append(wipe)
  const direction=target.getBoundingClientRect().top>0?1:-1
  const closed=panes.map((el,i)=>animate(el,[{transform:'translateY('+direction*101+'%)'},{transform:'translateY(0)'}],300,i*28))
  panes.forEach(el=>el.style.transform='translateY(0)')
  animate(logo,[{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0',offset:.19},{opacity:1,translate:'0 0',offset:.73},{opacity:0,translate:'0 -10px'}],410,220)
  try{
   await closed.at(-1).finished.catch(()=>{})
   if(location.hash!==link.hash)history.pushState(null,'',link.hash)
   target.scrollIntoView({behavior:'instant'})
   target.setAttribute('tabindex','-1')
   target.focus({preventScroll:true})
   target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true})
   if(reduce.matches)return
   paint()
   const opened=panes.map((el,i)=>animate(el,[{transform:'translateY(0)'},{transform:'translateY('+-direction*101+'%)'}],390,80+i*26))
   panes.forEach(el=>el.style.transform='translateY('+-direction*101+'%)')
   await opened.at(-1).finished.catch(()=>{})
  }finally{
   wipe.remove()
   wipe=null
  }
 })
})()
