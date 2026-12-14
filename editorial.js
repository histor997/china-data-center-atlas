'use strict'
// Only approved paragraph anchors are resolved.
function jump(to,label){return `<button type="button" data-jump="${esc(to)}">${esc(label)} ↓</button>`}
function rail(items){return '<div class="sections">'+items.filter(Boolean).map(([to,label])=>jump(to,label)).join('')+'</div>'}
function head(k,label){return `<h2 id="${k}">${label}</h2>`}
function desk(){
 let pick=stories.find(s=>s.id==='water'&&readable(s))||stories.find(readable)
 let feature=pick?link('themes',pick.id,articleFor('theme',pick.id)||I.themes.has(pick.id)?I.themes.get(pick.id)?.title||pick.zh:pick.q):link('themes','','进入专题研究')
 return `<section class="title front"><div><small>独立公共研究 · 算力与地方治理　/　${esc(n.date)}</small><h1>全国算力地图</h1></div><div class="topic"><small>研究选读</small>${feature}</div><div id="counts"></div></section>
 <div class="map-rule"><div>按省汇总档案，<strong>不标示设施位置。</strong></div>${jump('reading','研究与调查')}</div>`
}
function reading(){
 let social=allArticles().filter(a=>!a.content_type)
 return `<section class="split reading" id="reading"><div><small>INVESTIGATIONS</small><h2>跨区域专题</h2>${themes()}
 <section class="society-lead"><small>MEDIA &amp; SOCIETY</small><h2>媒体与社会</h2><p>一份投诉记录能说明什么？从当事人陈述读到行政调查，核对检测范围、整改措施与尚未回答的问题。</p>
 ${social.slice(0,3).map(a=>row('社会调查',articleRoute(a))).join('')}${link('media','','查看社会研究与收录范围')}</section></div>
 <div><small>REGIONS</small><h2>国家数据中心集群</h2>${clusters()}</div></section>`
}
function scopeInfo(x){return esc([x.date||'日期未载',scopeLabel(x.scope)||'范围待核'].join(' · '))}
function evidence(fs,label='证据对读'){
 const groups=group(fs,x=>metricLabel(x.metric))
 return `<section class="comparison"><div class="evhead"><h2>${esc(label)}</h2><small>${fs.length} 条</small></div>
 ${groups.size>1?'<label class="evfilter">指标<select aria-label="按指标筛选证据"><option value="">全部指标</option>'+[...groups.keys()].map(k=>'<option>'+esc(k)+'</option>').join('')+'</select></label>':''}
 ${[...groups].map(([k,a])=>`<section data-metric="${esc(k)}"><h3>${esc(k)}</h3>${a.map(x=>`<article class="fact compact"><div class="evmeta">${link('facts',x.id,x.id)}<span>${scopeInfo(x)}</span></div>
 <strong>${esc(x.value)} ${esc(x.unit)}</strong><div class="basis">${esc(n.kinds[x.kind]||(x.kind==='official_administrative_record'?'行政记录':x.kind))} · ${link(I.projects.has(x.entity)?'projects':'clusters',x.entity)}</div>
 <p>${esc(x.limitation||'请核对原始材料中的统计范围。')}</p><div class="citation">${link('documents',x.document)}<span>${esc(x.locator||'页码未载')} · 评级 ${esc(x.grade||'未载')}</span></div>
 </article>`).join('')}</section>`).join('')||none}</section>`
}
function readingFrame(left,right){
 return '<div class="reader-tools">'+jump('proof','查看证据与出处')+'<button type="button" data-jump="text-start">返回正文 ↑</button>'+'<div class="chapters"></div></div><div class="split reader"><div id="text-start">'+left+'</div><div id="proof">'+right+jump('text-start','回到正文')+'</div></div>'
}
function articleFrame(a){return readingFrame(articleBody(a),articleSide(a))}
function preparePage(){
 app.dataset.page=tab||'map'
 const first=$('.approved-article>h2:first-of-type')
 if(first&&(inEnglish||first.textContent.trim()===$('h1')?.textContent.trim()))first.remove()
 const toc=$('.chapters')
 if(toc){
  let hs=[...app.querySelectorAll('#text-start .approved-article h2,#text-start .approved-article h3')]
  if(hs.length>1){
   toc.innerHTML='<select aria-label="章节定位"><option value="">跳至章节</option>'+hs.map((h,i)=>{h.id='section-'+i;return '<option value="'+h.id+'">'+esc(h.innerText)+'</option>'}).join('')+'</select>'
   toc.firstChild.onchange=e=>{if(e.target.value)focusSection(e.target.value);e.target.selectedIndex=0}
  }
 }
 for(let sel of app.querySelectorAll('.evfilter select'))sel.onchange=()=>{
  for(let s of sel.closest('.comparison').querySelectorAll('[data-metric]'))s.hidden=!!sel.value&&s.dataset.metric!==sel.value
  sel.closest('.comparison').querySelector('.evhead small').textContent=sel.closest('.comparison').querySelectorAll('[data-metric]:not([hidden]) .fact').length+' 条'
 }
 if(tab==='documents'&&id&&!(byDoc.get(id)||[]).length){
  let parts=app.querySelectorAll('.split>div')
  if(parts.length===2){let h=[...parts[0].querySelectorAll('h2')].at(-1)
   if(h&&h.nextElementSibling?.classList.contains('project')){
    let fragment=document.createDocumentFragment()
    while(h.nextElementSibling)fragment.append(h.nextElementSibling)
    parts[1].append(h,fragment)
   }}
 }
 if(tab==='media'&&get('section'))focusSection(get('section'))
}
function focusSection(k){
 let node=document.getElementById(k)
 if(!node||!app.contains(node))return
 node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-jump]')
 if(target)focusSection(target.dataset.jump)
})
function society(){
 const a=ext('society_articles'),selected=a.find(x=>x.id===id),active=allArticles().filter(x=>!x.content_type)
 if(selected)return title('LABOUR & LAND',selected.title,link('media','','社会研究目录'))+articleFrame(selected)
 const traces=d.documents.filter(x=>/日报|晚报|经济观察报|证券时报|SemiAnalysis/.test(x.title))
 const archive=d.media.length?d.media.map(x=>split('<h3>'+esc(x.topic)+'</h3>'+x.entities.map(k=>link(I.projects.has(k)?'projects':'clusters',k)).join('<br>'),docs([x.document]))).join(''):'<p class="note">尚无独立编目的媒体记录。以下按题名检出文献线索，可能包含同源材料。</p><div class="sources">'+docs(traces.map(x=>x.id))+'</div>'
 const survivalDocs=ext('source_survival').map(x=>x.document_id)
 return title('MEDIA & SOCIETY','媒体与社会',link('report','','更正与补充'))+
 '<p class="lead">地方经验如何进入公共记录？沿着报道、投诉和办理文书，分清谁在陈述、哪些问题已有检测、哪些问题仍待核实。</p>'+
 rail([['labour','劳动与土地'],['concerns','公众关切'],['contested','争议证据'],['trace','来源存续'],['press','媒体档案']])+
 '<div class="social-body"><section id="labour"><small>01　 /　 LABOUR & LAND</small><h2>劳动与土地</h2>'+
 (active.map((x,i)=>entry('media',x.id,x.title,x.updated_at||'社会研究',i)).join('')+d.social.map(x=>row(x.topic,docs([x.document])+x.entities.map(k=>link(I.projects.has(k)?'projects':'clusters',k)).join('<br>'))).join('')||'<p class="empty">当前版本尚无可公开的地方调查正文。下方文献线索可用于继续查证。</p>')+'</section>'+
 '<section id="concerns"><small>02　 /　 PUBLIC CONCERNS</small>'+concernsPanel()+'</section>'+
 '<section id="contested"><small>03　 /　 CONTESTED EVIDENCE</small><h2>争议性证据</h2><p>逐项对照提出的问题、回应主体、材料年代和计量边界。原文失效本身无法说明原因。</p>'+(ext('contested_evidence').map(contestedView).join('')||none)+'</section>'+
 '<section id="trace"><small>04　 /　 SOURCE SURVIVAL</small><h2>来源存续</h2><p>原文可用于核对上下文。转载可能与原文同源，摘录只保留部分内容。链接失效只反映检查时的访问情况，不能据此判断删除原因。</p>'+(survivalDocs.length?docs(survivalDocs):'<p class="empty">本版尚无独立的来源存续核查记录。</p>')+'</section></div>'+
 '<section id="press"><small>05　 /　 MEDIA ARCHIVE</small><h2>媒体档案</h2>'+archive+'</section>'
}
function clusterSocial(c){
 const includes=x=>x.cluster_ids?.includes(c.id)
 const a=allArticles().filter(x=>!x.content_type&&includes(x)), concerns=ext('concerns').filter(includes), disputes=ext('contested_evidence').filter(includes)
 return head('local','地方社会研究')+(a.map(x=>row('社会调查',articleRoute(x))).join('')+concerns.map(concernView).join('')+disputes.map(contestedView).join('')||'<p class="note">暂未收录与本集群明确关联的社会调查。'+link('media','','查看收录范围')+'</p>')
}
function clusterPolicy(c,b){
 let docsForCluster=unique([c.document,...b.flatMap(x=>x.documents)])
 const policies=d.policies.filter(p=>docsForCluster.includes(p.document))
 return head('policies','政策与范围')+policies.map(p=>row(stageName(p.stage),link('policies',p.id,I.documents.get(p.document)?.title))).join('')+
 '<p class="note">仅按集群档案中明确关联的文件列示。国家批复不能代替地方实施记录。</p>'
}
