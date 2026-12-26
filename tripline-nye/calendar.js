const $ = selector => document.querySelector(selector)
const board = $('#board'), modal = $('dialog'), form = $('form'), fields = form.elements
const days=['Thu','Fri']
const dates=['Thu, Dec 31','Fri, Jan 1']
const types = [
 ['Travel','#9680ed','#eee9ff','#50379c','M2 13l8-3V4q2-5 4 0v6l8 3v2l-8-1v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 1Z'],
 ['Food','#f69a64','#ffeddf','#98471e','M4 3v5q3 5 6 0V3M7 3v18M19 21V3q-5 2-5 11h5'],
 ['Sightseeing','#42ba9e','#daf6ee','#126853','M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
 ['Stay','#689fec','#e3efff','#265895','M3 5v15m18 0v-7q0-4-4-4h-6v6M3 15h18M8 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0']
]
function paint(node,k){
 const [,dot,bg,ink]=types[k]
 node.style.cssText='--dot:'+dot+';--bg:'+bg+';--ink:'+ink
}
types.forEach(([name],i)=>{
 const label=document.createElement('span')
 label.textContent=name
 paint(label,i)
 $('.legend').append(label)
 fields.kind.add(new Option(name,i))
})
dates.forEach((date,i)=>fields.day.add(new Option(date,i)))
let events=[]
const key='tripline-new-years-2027-v1'
try{events=JSON.parse(localStorage.getItem(key))??events}catch{}
let listing=true, editing=null, scroll=9*64
const pad=n=>String(n).padStart(2,'0')
const time=t=>(Math.floor(t)%12||12)+':'+pad(Math.round(t%1*60))+(t%24<12?' AM':' PM')+(t>=24?' (Jan 1)':'')
const clock=t=>pad(Math.floor(t))+':'+pad(Math.round(t%1*60))
const decimal=s=>Number(s.slice(0,2))+Number(s.slice(3))/60
function render(){
 refreshViews()
 $('#calendar').setAttribute('aria-pressed',!listing)
 $('#list').setAttribute('aria-pressed',listing)
 board.replaceChildren()
 if(!listing){
  board.innerHTML='<div class="grid head"><div>Chicago CT</div>'+days.map((d,i)=>'<div class="'+(i===5||i===6?'weekend':'')+'">'+d.toUpperCase()+'<b>'+(i?1:31)+'</b></div>').join('')+'</div><div class="grid body"><div class="hours">'+Array.from({length:24},(_,h)=>'<span>'+time(h).replace(':00','')+'</span>').join('')+'</div></div>'
 }
 dates.forEach((date,i)=>{
  const col=document.createElement('div')
  col.dataset.day=i
  if(listing){
   col.innerHTML='<h3>'+date+'</h3>'
   board.append(col)
  }else{
   col.className='column'+(i===5||i===6?' weekend':'')
   $('.body').append(col)
   col.onclick=e=>{if(e.target===col) edit(null,i,Math.floor(e.offsetY/64))}
  }
  const carry=item=>item[0]!==i
  const items=events.filter(e=>e[0]===i||((!listing||phone.matches)&&i===1&&e[2]>24))
   .sort((a,b)=>(carry(a)?0:a[1])-(carry(b)?0:b[1]))
  if(listing&&!items.length){
   const add=document.createElement('button')
   add.className='empty'
   add.textContent='+ Add activity'
   add.onclick=()=>edit(null,i)
   col.append(add)
  }
  let lanes=[],group=[],end=0
  for(const item of items){
   const [,from,to,k,title]=item
   const start=carry(item)?0:from
   const finish=carry(item)?to-24:Math.min(to,24)
   const btn=document.createElement('button')
   paint(btn,k)
   btn.className='event '+(listing?'list':finish-start<1.4?'short':'')
   btn.innerHTML='<svg viewBox="0 0 24 24"><path d="'+types[k][4]+'"/></svg>'
   btn.append(title)
   const range=document.createElement('small')
   range.textContent=time(from)+' – '+time(to)
   if(listing&&carry(item))range.textContent='From Dec 31 · Until '+time(finish)
   if(listing)range.textContent+=[item[5],item[6]!=null?money(item[6]):''].filter(Boolean).map(v=>' · '+v).join('')
   btn.append(range)
   btn.title=title+' · '+range.textContent
   btn.onclick=()=>edit(item)
   col.append(btn)
   if(listing)continue
   if(start>=end){lanes=[];group=[]}
   end=Math.max(end,finish)
   let lane=lanes.findIndex(t=>t<=start)
   if(lane<0)lane=lanes.length
   lanes[lane]=finish
   group.push([btn,lane])
   for(const [node,index] of group){
    node.style.left='calc('+100*index/lanes.length+'% + 3px)'
    node.style.width='calc('+100/lanes.length+'% - 6px)'
   }
   btn.style.top=start*64+2+'px'
   btn.style.height=Math.max(16,(finish-start)*64-4)+'px'
  }
 })
 board.scrollTop=listing?0:scroll
}
function visitDays(day,mode,selected){
 if(mode==='daily')return dates.map((_,i)=>i).slice(day)
 if(mode==='custom')return dates.map((_,i)=>i).filter(i=>i===day||selected.includes(i))
 return [day]
}
const checks=dates.map((date,i)=>{
 const label=document.createElement('label')
 const box=document.createElement('input')
 box.type='checkbox'
 box.value=i
 label.append(box,date)
 $('#repeatDays').append(label)
 return box
})
function selectedDays(){
 return visitDays(+fields.day.value,fields.frequency.value,checks.filter(box=>box.checked).map(box=>+box.value))
}
function updateRepeat(){
 const mode=fields.frequency.value
 $('#repeatDays').hidden=mode!=='custom'
 checks.forEach((box,i)=>{
  if(box.disabled)box.checked=false
  box.disabled=i===+fields.day.value
  if(box.disabled)box.checked=true
 })
 const count=selectedDays().length
 $('#repeatNote').hidden=mode==='once'
 $('#repeatNote').textContent=count+' visit'+(count===1?'':'s')+' · '+(fields.cost.value?money(count*Math.round(+fields.cost.value*100))+' total · ':'')+'Edit or delete each visit separately.'
}
fields.day.onchange=fields.frequency.onchange=fields.cost.oninput=updateRepeat
function edit(item,day=0,hour=9,proposal=null){
 editing=item
 const [d,s,e,k,title]=item??proposal??[day,hour,Math.min(hour+1,23.75),2,'']
 $('dialog h2').textContent=item?'Edit activity':proposal?'Add to calendar':'Add activity'
 const details=item??proposal
 $('#flightInfo').hidden=!item?.[9]
 $('#flightInfo').textContent=item?.[9]?'Aeroméxico · Operated by Delta · Airport local times: '+item[9]+'. Calendar times below are Chicago time.':''
 fields.place.value=details?.[5]??''
 fields.cost.value=details?.[6]!=null?details[6]/100:''
 sourceId=details?.[7]??null
 const source=catalog.find(entry=>entry.id===sourceId)
 $('#website').hidden=!source?.url
 $('#website').href=source?.url??''
 $('form .primary').textContent=proposal?'Add to calendar':'Save activity'
 $('#remove').hidden=!item
 $('#remove').style.display=item?'flex':'none'
 Object.assign(fields.title,{value:title})
 fields.day.value=d
 fields.frequency.value='once'
 $('#repeatLabel').hidden=Boolean(item?.[9])
 checks.forEach(box=>box.checked=false)
 updateRepeat()
 fields.kind.value=k
 fields.start.value=clock(s)
 fields.end.value=clock(e%24)
 fields.end.setCustomValidity('')
 modal.showModal()
 modal.scrollTop=0
 if(phone.matches) $('#closeForm').focus()
 else fields.title.focus()
}
function save(){
 modal.close()
 try{localStorage.setItem(key,JSON.stringify(events))}catch{alert('Browser storage unavailable. Changes will last only until you reload.')}
 render()
}
form.oninput=()=>fields.end.setCustomValidity('')
form.onsubmit=e=>{
 e.preventDefault()
 const s=decimal(fields.start.value),end=decimal(fields.end.value)
 const overnight=end<s && selectedDays().every(d=>d===0)
 if(end<=s&&!overnight){fields.end.setCustomValidity('Choose a later end time.');fields.end.reportValidity();return}
 const day=+fields.day.value
 events=events.filter(x=>x!==editing)
 for(const visit of selectedDays())events.push([visit,s,overnight?end+24:end,+fields.kind.value,fields.title.value.trim(),fields.place.value.trim(),fields.cost.value===""?null:Math.round(+fields.cost.value*100),sourceId,types[+fields.kind.value][0],editing?.[9]])
 if(phone.matches)selectDay(day)
 scroll=Math.max(0,s-1)*64
 save()
 if(currentView==="trip"&&!listing) $('.body').children[day+1].scrollIntoView({inline:'nearest',block:'nearest'})
}
$('#remove').onclick=()=>{events=events.filter(x=>x!==editing);save()}
$('#closeForm').onclick=()=>modal.close()
$('#add').onclick=()=>edit(null,phone.matches&&currentView==='trip'?+board.dataset.day:0)
$('#list').onclick=()=>{if(!listing)scroll=board.scrollTop;listing=true;render()}
$('#calendar').onclick=()=>{listing=false;render()}
initViews()
render()
