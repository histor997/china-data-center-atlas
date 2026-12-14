'use strict'
const palette=['#d8e3e7','#add4df','#62a7bf','#296f9a','#123e6a']
const tone=n=>n>=20?4:n>=10?3:n>=5?2:n?1:0
const shortName=s=>s.replace(/(维吾尔自治区|壮族自治区|回族自治区|自治区|特别行政区|省|市)$/,'')
const proj=([lon,lat])=>[(lon-73)*20,20*(64-180/Math.PI*Math.asinh(Math.tan(lat*Math.PI/180)))]
let chart,chartObserver,shapes
function setupChart(){
 const box=$('#visual'),svg=$('#land'),hint=$('#hint'),labelGroup=$('#names')
 const ids=new Map(prov.map(p=>[shortName(p.name),p.id]))
 const offsets={'河北':[115.1,38.65],'内蒙古':[115.1,44.2],'甘肃':[101.7,38.6],'新疆':[84.8,41.6],'广东':[113.6,23.6],'北京':[116.4,40.6],'黑龙江':[128,47.6],'四川':[102.4,30.4],'广西':[108.5,23.9],'宁夏':[105.7,37.5],'江苏':[120.4,33.4],'上海':[122.5,31.1]}
 shapes??=window.baseFeatures.features.map(f=>{
   const p=f.properties,jd=p.adchar==='JD',title=shortName(p.name),id=ids.get(title)
   if(!jd&&!id)throw Error(p.name)
   const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
   const path=polygons.flat().map(r=>'M'+r.map(pt=>proj(pt).map(v=>v.toFixed(2)).join(',')).join('L')+'Z').join('')
   return {title,id,center:jd?null:proj(offsets[title]||p.centroid||p.center),path,jd}
 })
 const art=shapes.map(z=>`<path ${z.jd?'class="sea"':'data-code="'+z.id+'"'} d="${z.path}"/>`).join('')
 $('#outlines').innerHTML=art
 $('#inset svg').innerHTML=art.replaceAll('data-code=', 'data-inset=')
 const records=shapes.filter(z=>!z.jd).map(z=>({...z,node:box.querySelector('[data-code="'+z.id+'"]')}))
 let scale=1,x=0,y=0,drag=null,skip=false,selected,totals=new Map(),valid=[]
 const count=k=>totals.get(k)?.length||0
 function position(){
   box.classList.toggle('enlarged',scale>1)
   const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return
   const mobile=w<540
   const fit=Math.min((w-(mobile?10:38))/1250,(h-(mobile?70:50))/915)
   const s=fit*scale
   x=Math.max(-630*s,Math.min(x,630*s));y=Math.max(-460*s,Math.min(y,460*s))
   const dx=w/2-620*s+x,dy=h/2-450*s+y+(mobile?0:-3)
   svg.setAttribute('viewBox',[-dx/s,-dy/s,w/s,h/s].join(' '))
   const used=[]
   labelGroup.innerHTML=valid.map(z=>{
     let [u,v]=z.center;u=u*s+dx;v=v*s+dy
     const c=count(z.id),width=inEnglish?translateText(z.title).length*(mobile?6.8:7.6)+24:z.title.length*(mobile?10:12)+23
     if(u<width/2||u>w-width/2||v<9||v>h-10||u>w-$('#inset').offsetWidth-width/2-8&&v>h-$('#inset').offsetHeight-12)return ''
     if(used.some(([a,b,l])=>Math.abs(u-a)<(l+width)/2+3&&Math.abs(v-b)<(mobile?16:19)))return ''
     used.push([u,v,width])
     return `<span data-pick="${z.id}" class="${c>=10?'light':''}" style="left:${u}px;top:${v}px">${esc(z.title)} ${c}</span>`
   }).join('')
 }
 function zoom(f){const prev=scale;scale=Math.min(9,Math.max(1,scale*f));x*=scale/prev;y*=scale/prev;if(scale===1)x=y=0;position()}
 $('#plus').onclick=()=>zoom(1.55);$('#minus').onclick=()=>zoom(1/1.55)
 $('#home').onclick=()=>{scale=1;x=y=0;choose('')}
 labelGroup.onclick=e=>{const v=e.target.dataset.pick;if(v&&!skip){choose(v);if(innerWidth<=610)$('#hits').scrollIntoView({block:'nearest'})}}
 box.onpointerdown=e=>{if(e.target.closest('button,#inset'))return;skip=false;drag=[e.clientX,e.clientY,x,y]}
 box.onpointermove=e=>{
   if(drag&&e.buttons){
    let a=e.clientX-drag[0],b=e.clientY-drag[1]
    if(Math.abs(a)+Math.abs(b)>5){skip=true;box.setPointerCapture(e.pointerId);x=drag[2]+a;y=drag[3]+b;position();hint.hidden=true}
   }
 }
 box.onpointerup=box.onpointercancel=()=>{drag=null}
 for(let z of records){
   const node=z.node
   node.onclick=()=>{if(!skip){hint.hidden=true;choose(z.id);if(innerWidth<=610)$('#hits').scrollIntoView({block:'nearest'})}}
   node.onpointermove=e=>{
     if(drag||e.pointerType==='touch')return
     const rect=box.getBoundingClientRect()
     hint.hidden=false;hint.textContent=name(z.id)+' · '+count(z.id)+' 条档案'
     hint.style.left=Math.max(4,Math.min(rect.width-hint.offsetWidth-5,e.clientX-rect.left+14))+'px'
     hint.style.top=Math.max(4,e.clientY-rect.top-43)+'px'
   }
   node.onpointerleave=()=>hint.hidden=true
 }
 window.relabelMap=position
 chartObserver=new ResizeObserver(position);chartObserver.observe(box)
 chart=(counts,active)=>{
   totals=counts;selected=active
   for(let z of records){
    z.node.setAttribute('fill',palette[tone(count(z.id))]);z.node.classList.toggle('picked',z.id===active)
    if(z.id===active)z.node.parentNode.append(z.node)
   }
   valid=records.filter(z=>count(z.id)>0).sort((a,b)=>Number(b.id===active)-Number(a.id===active)||count(b.id)-count(a.id))
   $('#caption').textContent=active?(name(active)||active)+' · '+count(active)+' 条档案':'省级档案数'+(count('未定位')?' · 另有 '+count('未定位')+' 条未定位':'')
   position()
 }
}
