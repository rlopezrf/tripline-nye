// Paths are relative to media/. Add any number of photos and menu pages.
const galleries = {
  pier: ['pier.jpg'],
  'lake-fireworks': ['lake-fireworks.jpg','lake-fireworks2.jpg'],
  tanta: ['tanta.webp','tanta2.webp','tanta0.png'],
  naia: ['naia.jpg','naia-menu0.png','naia-menu1.png'],
  portofino: ['portofino.jpg','portofino-nye.svg'],
  offshore: ['offshore.jpg','offshore2.jpg','offshore-nye.svg'],
  miru: ['miru.jpg','miru2.jpg','miru-nye.svg'],
  'bar-sol': ['bar-sol.jpg','bar-sol2.png','bar-sol-nye.svg'],
  'lena-brava': ['lena-brava0.jpg','lena-brava7.jpg'],
  alston: ['alston.jpg','alston2.jpg','alston-nye.svg'],
  'alla-vita': ['alla-vita.jpeg','alla-vita2.jpeg','alla-vita-nye.svg']
}
const menuLabels = {
  'bar-sol-nye.svg':'NYE highlights',
  'offshore-nye.svg':'NYE highlights',
  'portofino-nye.svg':'NYE highlights',
  'miru-nye.svg':'NYE highlights',
  'alla-vita-nye.svg':'NYE highlights',
  'alston-nye.svg':'NYE menu',
  'tanta0.png':'NYE menu',
  'naia-menu0.png':'NYE menu',
  'naia-menu1.png':'Drink pairings'
}
const viewer=document.querySelector('#viewer')
const stage=viewer.querySelector('div')
const picture=viewer.querySelector('img')
let slides=[], position=0
function slide(step){
  position=(position+step+slides.length)%slides.length
  const file=slides[position]
  picture.src='media/'+file
  picture.alt=viewer.dataset.title+' · '+(menuLabels[file]||'Photo '+(position+1))
  viewer.querySelector('span').textContent=picture.alt+' · '+(position+1)+' / '+slides.length
  stage.classList.remove('zoom')
  stage.scrollTo(0,0)
  viewer.querySelectorAll('[data-step]').forEach(b=>b.hidden=slides.length===1)
}
viewer.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>slide(+b.dataset.step))
viewer.querySelector('[aria-label="Close gallery"]').onclick=()=>viewer.close()
viewer.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    slide(e.key==='ArrowLeft'?-1:1)
  }
}
stage.onclick=e=>{
  const rect=picture.getBoundingClientRect()
  const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
  if(stage.classList.toggle('zoom')){
    stage.scrollTo(x*picture.width-stage.clientWidth/2,y*picture.height-stage.clientHeight/2)
  }
}
function addGallery(card,entry){
  const files=galleries[entry.id]
  if(!files||entry.category==='Travel')return
  const strip=document.createElement('div')
  strip.className='gallery'
  files.forEach((file,i)=>{
    const b=document.createElement('button')
    const img=document.createElement('img')
    img.loading='lazy'
    img.alt=''
    img.src='media/'+file
    b.append(img)
    const label=menuLabels[file]
    b.setAttribute('aria-label','Enlarge '+entry.title+' · '+(label||'photo '+(i+1)))
    if(label){
      b.className='menuPage'
      const tag=document.createElement('span')
      tag.textContent=label
      b.append(tag)
    }
    b.onclick=()=>{
      slides=files
      position=i
      viewer.dataset.title=entry.title
      viewer.showModal()
      slide(0)
    }
    strip.append(b)
  })
  card.append(strip)
}
