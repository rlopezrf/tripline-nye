let currentView='trip', sourceId=null
const money=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const tripDates=['2026-12-31','2027-01-01']
function searchWords(value){
 return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'')
  .replace(/architectur(?:al|e)\b/g,'architectur').match(/[\p{L}\p{N}]+/gu)||[]
}
function matchesEvent(entry,terms){
 const words=searchWords([entry.title,entry.category,entry.description,entry.location,entry.id].join(' '))
 return terms.every(term=>words.some(word=>word.includes(term)))
}
function drawCards(){
 const terms=searchWords($('#eventSearch').value)
 const cards=$('#cards')
 cards.replaceChildren()
 const filter=$('#price').selectedIndex
 for(const entry of [...catalog].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))){
  const {id,title,date,start,end,location,description,category,price,url}=entry
  if(terms.length&&!matchesEvent(entry,terms))continue
  if($('#category').value && $('#category').value!==category)continue
  if(price==null&&filter)continue
  if(![true,price===0,price<25,price>=25&&price<50,price>=50][filter])continue
  const day=tripDates.indexOf(date)
  const existing=events.find(item=>item[7]===id)
  const kind=Math.max(0,types.findIndex(t=>t[0]===category))
  const card=document.createElement('article')
  card.dataset.day=day
  addGallery(card,entry)

  const body=document.createElement('div')
  body.className='details'
  body.innerHTML='<div class="row"><span class="tag"></span><strong></strong></div><h3></h3><b></b><span class="place"></span><p></p><footer class="row"><a target="_blank" rel="noopener noreferrer">Venue website ↗</a><button class="primary"></button></footer>'
  const find=s=>body.querySelector(s)
  paint(find('.tag'),kind)
  find('.tag').textContent=category
  find('strong').textContent=entry.repeatable&&price==null?'Flexible':price==null?'Check tickets':price===0?'Free':'≈ '+money(Math.round(price*100))
  find('h3').textContent=title
  find('b').textContent=(entry.repeatable?'Any day':dates[day]||date)+' · '+time(decimal(start))+' – '+time(decimal(end)+(end<start?24:0))
  find('.place').textContent=location
  find('p').textContent=description
  if(/^https?:\/\//i.test(url)){find('a').href=url;find('a').textContent='More info ↗'}
  else find('a').remove()
  const button=find('button')
  button.disabled=day<0
  button.textContent=entry.repeatable&&existing?'+ Add another visit':existing?'✓ In calendar · Edit':day<0?'Outside trip':'+ Add to calendar'
  button.onclick=()=>edit(entry.repeatable?null:existing||null,day,9,[day,decimal(start),decimal(end),kind,title,location,price==null?null:Math.round(price*100),id])
  card.append(body)
  cards.append(card)
 }
 const count=cards.children.length
 $('#resultCount').textContent=terms.length||filter||$('#category').value ? count+(count===1?' event':' events')+' found':''
 if(!count)cards.textContent='Try another search or change the category or price range.'
}
function refreshViews(){
 const priced=events.filter(item=>item[6]!=null)
 const total=money(priced.reduce((sum,item)=>sum+item[6],0))
 $('#total').textContent=total
 $('#sum').textContent=total
 $('#coverage').textContent=priced.length+' of '+events.length+' activities have expenses. Select an activity to update its amount.'
 const entries=$('#entries')
 entries.replaceChildren()
 for(const item of [...events].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){
  const row=document.createElement('button')
  row.innerHTML='<span><small></small></span><b></b>'
  row.firstChild.prepend(item[4])
  row.querySelector('small').textContent=dates[item[0]]+' · '+types[item[3]][0]
  row.lastChild.textContent=item[6]==null?'+ Add expense':money(item[6])
  row.onclick=()=>edit(item)
  entries.append(row)
 }
 if(currentView==='discover')drawCards()
}
function initViews(){
 // Update only the previous default categories on saved Chicago activities.
 const previous={lpz:'Zoo','lights-chi':'Zoo',bean:'Art',culture:'Art',artic:'Art'}
 for(const item of events){
  const source=catalog.find(entry=>entry.id===item[7])
  if(source && item[8] && item[8]===previous[source.id])item[8]=source.category
 }
 for(const category of new Set([...catalog.map(e=>e.category),...events.map(e=>e[8]).filter(Boolean)])){
  if(catalog.some(e=>e.category===category))$('#category').add(new Option(category,category))
  if(!types.some(t=>t[0]===category)){
   const template=types[{Art:0,Music:3}[category]??2]
   fields.kind.add(new Option(category,types.length))
   types.push([category,...template.slice(1)])
  }
 }
 for(const item of events)if(item[8])item[3]=types.findIndex(t=>t[0]===item[8])
 $('#eventSearch').oninput=drawCards
 $('#category').onchange=$('#price').onchange=drawCards
 const panels={trip:'#itinerary',discover:'#explore',budget:'#ledger'}
 function show(view){
  currentView=view
  for(const [id,panel] of Object.entries(panels)){
   $('#'+id).setAttribute('aria-pressed',id===view)
   $(panel).hidden=id!==view
  }
  if(view==='discover')drawCards()
 }
 for(const id of Object.keys(panels))$('#'+id).onclick=()=>{show(id);if(phone.matches)window.scrollTo(0,0)}
 show(events.length?'trip':'discover')
}
