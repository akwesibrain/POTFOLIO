const menu=document.querySelector('#routes')
const toggle=document.querySelector('.header-menu-toggle-wrap')
function setMenu(open){
 menu.hidden=!open
 for(const el of document.querySelectorAll('header,main,footer'))el.inert=open
 toggle.setAttribute('aria-expanded',String(open))
 if(open)menu.querySelector('button').focus()
 else toggle.focus()
}
const header=document.querySelector('.header')
function fitNavigation(){
 header.classList.remove('compact')
 const items=Array.from(header.children).filter(el=>el.offsetWidth)
 const spacing=parseFloat(getComputedStyle(header).columnGap)
 const room=header.clientWidth-2*parseFloat(getComputedStyle(header).paddingLeft)
 const used=items.reduce((w,el)=>w+el.getBoundingClientRect().width,0)+spacing*(items.length-1)
 header.classList.toggle('compact',used>room+1)
 if(!toggle.offsetWidth&&!menu.hidden)setMenu(false)
}
new ResizeObserver(fitNavigation).observe(header)
document.fonts.ready.then(fitNavigation)
new MutationObserver(fitNavigation).observe(header,{characterData:true,subtree:true,childList:true})
fitNavigation()
// The bar gains a soft shadow once the page scrolls under it.
const markScrolled=()=>header.classList.toggle('scrolled',scrollY>4)
addEventListener('scroll',markScrolled,{passive:true})
markScrolled()
toggle.onclick=()=>setMenu(true)
menu.querySelector('button').onclick=()=>setMenu(false)
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!menu.hidden)setMenu(false)
})
const form=document.querySelector('form')
if(form){
 form.addEventListener('submit',event=>event.preventDefault())
 const topic=new URLSearchParams(location.search).get('subject')
 if(['Become a Customer','Request Our Catalogue','Request Trade Pricing','Supply to Us'].includes(topic)){
  form.elements.subject.value=topic
  document.querySelector('#topic').textContent=topic
 }
}
if(document.querySelector('.brands,.truck'))import('/motion.js')
if(document.querySelector('.partner-window'))import('/partners.js')
if(document.querySelector('.coverflow'))import('/coverflow.js')
if(document.querySelector('.rally'))import('/rally.js')
if(document.querySelector('.marquee-hero'))import('/marquee.js')
