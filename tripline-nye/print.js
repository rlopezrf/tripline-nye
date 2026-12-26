// Build from saved activities so the current view and scroll position stay intact.
function buildPrintTrip(){
 const sheet=$('#printTrip')
 sheet.replaceChildren()
 function add(parent,tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 const heading=add(sheet,'div','')
 heading.className='tripHeading'
 add(heading,'strong','TRIPLINE   /   ITINERARY')
 add(heading,'h1',$('.hero h1').textContent)
 add(heading,'div',$('.hero .dates').textContent.trim())
 add(sheet,'p','Schedule in Chicago time.')
 dates.forEach((date,day)=>{
  const items=events.filter(item=>item[0]===day).sort((a,b)=>a[1]-b[1])
  const group=add(sheet,'section','')
  const label=add(group,'h2',date)
  if(!items.length)add(label,'span','Open day')
  for(const [,start,end,kind,title,location,cents] of items){
   const row=add(group,'div','')
   paint(row,kind)
   row.className='printActivity'
   add(row,'b',time(start)+' – '+time(end))
   const info=add(row,'div','')
   add(info,'strong',title)
   if(location)add(info,'div',location)
   if(cents!=null)add(row,'b',money(cents))
  }
 })
}
window.addEventListener('beforeprint',buildPrintTrip)
$('#exportPdf').onclick=()=>{
 buildPrintTrip()
 window.print()
}
