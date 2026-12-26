const phone=matchMedia('(max-width: 740px)')
const tabs=document.querySelectorAll('#dayTabs button')
function selectDay(day){
  board.dataset.day=day
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',day===i))
}
tabs.forEach((tab,i)=>tab.onclick=()=>{
  selectDay(i)
  if(!listing){
    const first=events.filter(x=>x[0]===i).map(x=>x[1])
    if(i===1&&events.some(x=>x[2]>24))first.push(0)
    scroll=64*Math.max(0,(first.length?Math.min(...first):9)-1)
    board.scrollTop=scroll
  }
})
phone.addEventListener('change',()=>render())

// Keep native pinch zoom and scrolling when viewing a magnified image.
let origin
stage.addEventListener('touchstart',e=>{
  origin=e.touches.length===1&&!stage.classList.contains('zoom')?e.touches[0]:null
},{passive:true})
stage.addEventListener('touchend',e=>{
  if(!origin)return
  const dx=e.changedTouches[0].clientX-origin.clientX
  const dy=e.changedTouches[0].clientY-origin.clientY
  origin=null
  if(Math.abs(dx)>48&&Math.abs(dx)>1.5*Math.abs(dy)&&slides.length>1){
    e.preventDefault()
    slide(dx<0?1:-1)
  }
},{passive:false})
if(location.protocol!=='file:' && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./offline.js').catch(console.warn)
}
