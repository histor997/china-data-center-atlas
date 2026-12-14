
'use strict'
const $=s=>document.querySelector(s),app=$('#app'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),enc=encodeURIComponent
let d,g,n,I,scope=[],params,tab,id,byDoc,byProject,prov
const tabs={'':'全国地图',stats:'统计',clusters:'十大集群',themes:'专题研究',documents:'文献档案',media:'媒体与社会',about:'关于'}
const kinds={project:'项目',facility:'设施',park:'园区',building:'楼栋',room:'机房',phase:'分期',historical:'认定对象',construction:'建设范围',multi_project:'组合项目',network_or_program:'组网或计划',context:'背景',support:'配套工程'}
const types={media_original:'媒体原始入口',government_policy:'政府政策',media_report:'媒体报道',exchange_filing:'交易所文件',official_document:'官方文件',source:'来源材料',official_case:'官方案例',bond_disclosure:'债券披露',media_republished_on_government_site:'政府网站转载',media:'媒体',corporate_disclosure:'企业披露',official_channel_report:'官方渠道报道',official_notice:'官方通知',eia_public_draft:'环评公示稿',official_policy:'官方政策',official_policy_attachment:'政策附件',exchange_filing_repost:'交易所文件转载',eia_draft:'环评草案',administrative_notice_reprint:'行政公告转载',official_register:'官方名录',eia_approval_notice:'环评审批公告',official_energy_review:'节能审查',procurement:'采购文件',blog_excerpt:'博客摘录',newsletter:'通讯',third_party_certification:'第三方认证',procurement_correction:'采购更正',administrative_reply:'行政答复',operator_report:'运营商报告',official_progress:'官方进展',exchange_disclosure_reprint:'交易所披露转载',policy_reprint:'政策转载',government_report:'政府报告',media_policy_summary:'媒体政策摘要',corporate_procurement:'企业采购',supporting_document:'补充材料',research_report:'研究报告',policy:'政策文件',master_reference:'项目来源',spatial_reference:'空间来源',environmental_reference:'环境来源',related_notice:'关联公告'}
const unique=a=>[...new Set(a.filter(Boolean))],join=a=>a.filter(Boolean).join(''),get=k=>params.get(k)||'',url=(t='',x='',q='')=>'#/'+t+(x?'/'+enc(x):'')+(q?'?'+q:'')
const link=(t,x,y)=>`<a href="${url(t,x)}">${esc(y||I[t]?.get(x)?.name||I[t]?.get(x)?.title||x)} ↗</a>`
const out=x=>x?.url&&/^https?:\/\//i.test(x.url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">查看来源 ↗</a>`:'未收录公开链接'
const name=x=>I.admins.get(x)?.name||I.organizations.get(x)?.name||I.clusters.get(x)?.name||I.projects.get(x)?.name||''
function state(p){
 const fs=pFacts(p)
 const explicit=fs.filter(f=>['construction_status','operation_status'].includes(f.metric))
 if(explicit.length)return unique(explicit.map(f=>f.value)).join(' / ')
 if(n.states?.[p.id])return n.states[p.id][0]
 if(fs.some(f=>f.kind==='delivered_capacity'))return '有交付记录'
 if(fs.some(f=>f.metric==='it_mw_plan'))return '有规划容量记录'
 return '状态未载'
}
const row=(a,b)=>`<div class="line"><small>${esc(a)}</small><div>${b||'未载'}</div></div>`
const group=(a,f)=>{let m=new Map;for(let x of a){let k=f(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return m}
const title=(e,h,b='')=>`<section class="title"><div><small>${esc(e)}</small><h1>${esc(h)}</h1></div>${b}</section>`
const none='<p class="empty">当前范围暂无收录记录。</p>'
const pFacts=p=>byProject.get(p.id)||[],refs=p=>unique([...p.sources,...pFacts(p).map(x=>x.document),...d.events.filter(x=>x.entity===p.id).map(x=>x.document),...d.relations.filter(x=>[x.subject,x.object].includes(p.id)).map(x=>x.document)])
const addr=p=>unique([p.province,p.city,...p.districts].map(name)).join(' · ')||'未定位'
function project(p){return `<div class="project" data-p="${esc(p.id)}"><a href="${url('projects',p.id)}"><small>${esc(name(p.city)||name(p.province)||'未定位')}　/　${esc(kinds[p.kind])}</small><b>${esc(p.name)}</b><span>${esc(name(p.operator)||'主体待核')}　·　${esc(state(p))}</span></a><a class="target" href="#/?focus=${enc(p.id)}" aria-label="查看行政归属 · ${esc(p.name)}" title="查看行政归属">◎</a></div>`}
const plist=a=>a.map(project).join('')||none
function select(k,label,opts){return `<select aria-label="${label}" data-key="${k}"><option value="">${label}</option>${unique(opts).map(v=>`<option value="${esc(v)}" ${get(k)===v?'selected':''}>${esc(name(v)||v)}</option>`).join('')}</select>`}
const search=(hint)=>`<label class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input aria-label="搜索" data-key="q" type="search" value="${esc(get('q'))}" placeholder="${hint}"></label>`
function bind(update){
 for(let x of app.querySelectorAll('[data-key]'))x.oninput=()=>{params.delete('focus');set(x.dataset.key,x.value);update()}
 $('#reset').onclick=()=>{history.replaceState(null,'',url(tab));render()}
}
function set(k,v){v?params.set(k,v):params.delete(k);history.replaceState(null,'',url(tab,id,params.toString()))}
const match=(k,v)=>!get(k)||get(k)===v
function filtered(all=false){return d.projects.filter(p=>(all||match('province',p.province||'未定位'))&&match('kind',kinds[p.kind])&&match('cluster',p.cluster)&&match('operator',p.operator||'主体待核')&&match('state',state(p))&&(!get('area')||[p.city,...p.districts].includes(get('area')))&&[p.name,p.id,name(p.operator),addr(p),name(p.cluster)].map(bilingualIndex).join(' ').toLowerCase().includes(get('q').trim().toLowerCase()))}
const navquery=(q,text)=>`<a href="#/?${esc(new URLSearchParams(q))}">${esc(text)} ↗</a>`
function regionPage(){
 let p=d.projects
 app.innerHTML=desk()+`<section class="atlas"><div class="canvas"><div id="visual">
<svg id="land" aria-label="按省区档案数着色，亦可从目录选择省区"><g id="outlines"></g></svg><div id="names"></div>
<button id="home">全国视图</button><div class="zoom"><button id="plus" aria-label="放大">+</button><button id="minus" aria-label="缩小">−</button></div>
<div id="inset"><svg viewBox="616 720 490 525"></svg>南海诸岛</div>
<div id="caption"></div><div id="hint" hidden></div></div>
<div class="legend"><b>档案数</b>${['未收录','1–4','5–9','10–19','20+'].map((v,i)=>`<span><i style="background:${palette[i]}"></i>${v}</span>`).join('')}<a href="#/about">DataV · 内部预览</a></div></div>
<aside><div class="filters"><div class="between"><strong id="hits" aria-live="polite"></strong><button id="reset">清空筛选</button></div>${search('搜索项目、运营商、地区或编号')}<div class="grid">
${select('province','全部省区',prov.map(x=>x.id).concat(p.some(x=>!x.province)?['未定位']:[]))}${select('cluster','全部集群关联',d.clusters.map(x=>x.id))}</div>
<details class="more" ${['state','kind','operator','area'].some(get)?'open':''}><summary>更多筛选<span id="more-count"></span></summary><div class="grid">
${select('state','建设与运营证据',p.map(state))}${select('kind','实体类型',p.map(x=>kinds[x.kind]))}${select('operator','运营主体',p.map(x=>x.operator||'主体待核'))}${select('area','市与区县',p.flatMap(x=>[x.city,...x.districts]))}</div>
</details></div><div id="list"></div></aside></section>
<section class="regions"><div class="between"><strong>省区档案分布</strong><button id="national">全部省区</button></div><p id="caption13"></p><div id="regions"></div></section>
<div class="note between footnote"><span>园区、分期与历史认定可能重叠。无匹配不代表当地没有设施。</span><a id="stats">查看覆盖统计 →</a></div>`+reading()

 setupChart();bind(refresh);refresh()
}
function choose(k){params.delete('area');params.delete('focus');set('province',k===get('province')?'':k);for(let x of app.querySelectorAll('select'))x.value=get(x.dataset.key);refresh()}
function refresh(){
 scope=filtered()
 const extra=['state','kind','operator','area'].filter(get)
 $('#more-count').textContent=extra.length?' · 已选 '+extra.length:' · 状态、类型、主体与市县'
 let focus=scope.find(p=>p.id===get('focus')),k=get('province')||focus?.province||I.admins.get(get('area'))?.parent
 let list=focus?scope.slice().sort((a,b)=>Number(b===focus)-Number(a===focus)):scope
 $('#counts').innerHTML=[[scope.length,'研究记录'],[unique(scope.map(x=>x.province)).length,'覆盖省区'],[unique(scope.flatMap(refs)).length,'关联来源']].map(([v,t])=>`<div><b>${v}</b>${t}</div>`).join('')
 $('#hits').textContent='项目目录　'+scope.length
 $('#stats').href=url('stats','',params.toString())
 $('#list').innerHTML=plist(list);$('#list').scrollTop=0
 for(let x of app.querySelectorAll('[data-p]'))x.classList.toggle('active',focus?.id===x.dataset.p)
 const selected=get('province')
 const counts=group(filtered(true),p=>p.province||'未定位')
 chart(counts,selected||focus?.province)
 const items=unique([...prov.map(x=>x.id),...counts.keys()]).map(v=>[v,counts.get(v)?.length||0]).sort((a,b)=>b[1]-a[1])
 $('#caption13').textContent=focus?focus.name+' · '+addr(focus):'按档案数排序，保留省区以外的筛选条件。'
 $('#regions').innerHTML=items.map(([v,c])=>`<button data-region="${esc(v)}" aria-pressed="${v===selected}"><span>${esc(name(v)||v)}</span><i style="width:${100*c/(items[0][1]||1)}%"></i><b>${c}</b></button>`).join('')
 $('#national').onclick=()=>choose('')
 for(let b of app.querySelectorAll('[data-region]'))b.onclick=()=>{choose(b.dataset.region);[...app.querySelectorAll('[data-region]')].find(t=>t.dataset.region===b.dataset.region)?.focus();if(innerWidth<=920)$('#hits').scrollIntoView()}
}


const docType=x=>types[x.type]||x.type,year=x=>x.date?.match(/\d{4}/)?.[0]||'年份未载'
const related=x=>d.projects.filter(p=>refs(p).includes(x.id)||d.clusters.some(c=>c.document===x.id&&c.id===p.cluster))
const access=x=>({original:'取得原件',full_text:'仅有正文',index:'索引材料',missing:'尚未获取'})[x.access_status]||x.access_status||((byDoc.get(x.id)||[]).some(f=>n.access?.[f.id]?.includes('已核读'))?'已核读正文':x.url?'索引材料':'未获取公开链接')
function docItem(x){return `<article><small>${esc([x.date||'日期未载',docType(x),access(x)].join('　/　'))}</small><h3>${link('documents',x.id)}</h3><span>${esc(x.issuer||'机构未载')} · ${esc(x.id)}</span>${survival(x)}</article>`}
const docs=a=>unique(a).map(k=>I.documents.get(k)).filter(Boolean).map(docItem).join('')||none
function archive(){
 let a=d.documents,m=new Map(a.map(x=>[x,[]]))
 for(let p of d.projects)for(let k of unique([...refs(p),I.clusters.get(p.cluster)?.document]))m.get(I.documents.get(k))?.push(p)
 app.innerHTML=title('DOCUMENT ARCHIVE','文献档案',jump('policy-list','全库政策索引'))+`<p>按编号查找原始材料、核读状态与关联事实。同一文献可能有多个入口。</p><div class="archive">${search('题名、文号、机构、事实或出处')}${select('region','全部省区',prov.map(x=>x.id))}${select('year','年份',a.map(year).sort().reverse())}${select('issuer','机构',a.map(x=>x.issuer||'机构未载'))}${select('type','文书类型',a.map(docType))}${select('project','关联项目',d.projects.map(x=>x.id))}${select('access','取得情况',a.map(access))}</div><div class="between"><strong id="hits"></strong><button id="reset">重置筛选 ↺</button></div><div id="results"></div><section id="policy-list">`+policyIndex()+jump('app','返回筛选')+'</section>'
 function update(){
 let b=a.filter(x=>match('year',year(x))&&match('issuer',x.issuer||'机构未载')&&match('type',docType(x))&&match('access',access(x))&&(!(get('region')||get('project'))||m.get(x).some(p=>match('region',p.province)&&match('project',p.id)))&&[x.title,x.id,x.issuer,...(byDoc.get(x.id)||[]).flatMap(f=>[f.value,f.id,f.locator,metricLabel(f.metric)])].map(bilingualIndex).join(' ').toLowerCase().includes(get('q').toLowerCase().trim()))
 $('#hits').textContent=b.length+' 条来源记录';$('#results').innerHTML=b.map(docItem).join('')||none
 }bind(update);update()
}
const scopeLabel=s=>({park:'园区',park_unconfirmed:'园区范围待确认',phase:'分期',support_attributed:'配套工程归属'})[s]||s
const metricLabel=k=>n.metric_names[k]||(k==='formal_recognition'?'历史认定':k)
function fact(x){return `<article class="fact"><small>${link('facts',x.id,x.id)}　/　${esc([x.date||'日期未载','评级 '+(x.grade||'未载')].join('　/　'))}</small><h3>${esc(metricLabel(x.metric))}　<em>${esc(x.value)} ${esc(x.unit)}</em></h3><span>${esc([n.kinds[x.kind]||(x.kind==='official_administrative_record'?'行政记录':x.kind),scopeLabel(x.scope)||'范围待核',x.environmental?'环境观察':''].filter(Boolean).join(' · '))}</span><p>${esc(x.limitation||'未列额外限制，口径仍须核对。')}</p>${link(I.projects.has(x.entity)?'projects':'clusters',x.entity)}<br>${link('documents',x.document)}<div class="note">${esc(x.locator||'未附页码')}　${esc(n.access?.[x.id])}</div>${articleLinks(a=>(a.fact_ids||[]).includes(x.id))}</article>`}
const facts=a=>a.map(fact).join('')||none
const split=(l,r)=>`<div class="split"><div>${l}</div><div>${r}</div></div>`
const stageName=s=>({issued:'已印发',formal_recognition:'历史认定'})[s]||s
function timeline(a){
 let events=[...d.events.filter(e=>a.includes(e.entity)).map(e=>[e.date,stageName(e.stage)+(a.length>1?' · '+name(e.entity):''),e.document]),...d.facts.filter(f=>a.includes(f.entity)&&/approval|it_mw_delivered|operation_date|filing_date|schedule|construction_period|completion_target|topped_out/.test(f.metric)).map(f=>[f.date,(n.metric_names[f.metric]||f.metric)+' · '+f.value+(f.unit?' '+f.unit:'')+(a.length>1?' · '+name(f.entity):''),f.document])]
 return '<section class="chronology" id="sequence"><h2>建设、审批与认定时间线</h2><p>按所载日期排列，含报道和预期节点。目标日期不证明完工。</p>'+(events.sort((a,b)=>String(a[0]).localeCompare(String(b[0]))).map(([date,label,s])=>row(date||'日期待核',link('documents',s,label))).join('')||none)+'</section>'
}
function profile(p){
 let a=pFacts(p),rels=d.relations.filter(x=>x.predicate!=='operator_label'&&[x.object,x.subject].includes(p.id))
 let conflicts=(n.conflicts||[]).filter(x=>x.entities.includes(p.id))
 return title('PROJECT　/　'+p.id,p.name,navquery({focus:p.id},'查看行政归属'))+rail([['sequence','时间线'],['observations','事实与口径'],['sources','关联文献']])+split(
 row('实体层级',esc(kinds[p.kind]))+row('运营主体',esc(name(p.operator)))+row('行政归属',esc(addr(p)))+row('空间证据',esc(n.states?.[p.id]?.[2]||'仅行政文字或未定位'))+row('集群关系',(p.cluster?link('clusters',p.cluster)+'<br>':'')+esc(n.labels[p.affiliation]))+row('建设状态',esc([state(p),n.states?.[p.id]?.[1]].filter(Boolean).join(' · ')))+rels.map(x=>row(x.predicate,esc(name(x.subject)+' → '+name(x.object)))).join('')+timeline([p.id])+head('sources','关联文献')+docs(refs(p)),
 conflicts.map(x=>`<h2>${esc(x.title)}</h2><p>${esc(x.note)}</p>${facts(x.observations.map(y=>I.facts.get(y)))}`).join('')+'<div id="observations">'+evidence(a.filter(x=>!conflicts.some(c=>c.observations.includes(x.id))),'项目事实与环境观察')+'</div>'+backlinks(a)+articleLinks(x=>(x.project_ids||[]).includes(p.id)||(x.fact_ids||[]).some(k=>a.some(f=>f.id===k))))
}
function backlinks(a){return d.analyses.filter(x=>x.facts.some(k=>a.some(f=>f.id===k))).map(x=>row('相关专题',link('themes',x.theme))).join('')+stories.filter(s=>s.ids.some(k=>a.some(f=>f.id===k))).map(s=>row('延伸阅读',link('themes',s.id,s.zh))).join('')}
function documentView(x){
 let a=byDoc.get(x.id)||[]
 return title('ARCHIVE　/　'+x.id,x.title,link('documents','','返回文献目录'))+split(row('机构',esc(x.issuer))+row('日期',esc(x.date))+row('类别',esc(docType(x)))+row('取得情况',esc(access(x)))+row('来源',out(x))+survival(x,true)+d.policies.filter(p=>p.document===x.id).map(p=>row('政策阶段',esc([p.stage==='issued'?'已印发':p.stage,p.effective,p.expires].filter(Boolean).join(' · '))+(p.supersedes?' · '+link('policies',p.supersedes,'关联旧政策'):''))+d.events.filter(e=>e.policy===p.id).map(e=>row(e.date||'日期未载',esc(stageName(e.stage))+' · '+link('documents',e.document))).join('')).join('')+d.clusters.filter(c=>c.document===x.id).map(c=>row('起步区',link('clusters',c.id,c.scope))).join('')+paragraphBack(x.id)+'<h2>关联项目与区域背景</h2>'+plist(related(x)),'<h2>支持的事实</h2>'+facts(a)+backlinks(a)+articleLinks(y=>(y.document_ids||[]).includes(x.id)||(y.fact_ids||[]).some(k=>a.some(f=>f.id===k)))+d.analyses.filter(y=>y.documents.includes(x.id)).map(y=>row('文献引用',link('themes',y.theme))).join(''))
}
const entry=(t,k,head,sub,i)=>`<a class="entry" href="${url(t,k)}"><small>${String(i+1).padStart(2,'0')}</small><div>${esc(head)}<span>${esc(sub)}</span></div>↗</a>`
const clusters=()=>d.clusters.map((c,i)=>entry('clusters',c.id,c.name,c.hub+'枢纽 · '+d.projects.filter(p=>p.cluster===c.id).length+' 条关联记录',i)).join('')
function cluster(c){
 let a=d.projects.filter(p=>p.cluster===c.id),v=a.filter(p=>p.affiliation==='start_area_verified'),b=d.dossiers.filter(x=>x.cluster===c.id),ids=[c.id,...a.map(p=>p.id)],fs=d.facts.filter(x=>ids.includes(x.entity)||b.some(z=>z.facts.includes(x.id)))
 let r=window.review?.clusters?.[c.id], full=b.map(x=>articleFor('dossier',x.id)).filter(Boolean)
 return title('CLUSTER　/　'+c.hub+'枢纽',c.name,navquery({cluster:c.id},'在地区目录中查看'))+rail([full.length&&['text-start','地区研究'],['bounds','批复范围'],['core','项目目录'],['sequence','发展阶段'],['resources','资源与环境'],['policies','政策'],['local','地方社会']])+(full.length?full.map(articleFrame).join(''):'<p class="note">区域档案　·　完整研究正文尚未收录。关联项目涵盖区域背景，须逐项核实起步区归属。</p>')+split(`<h2 id="bounds">批复起步区</h2><p class="lead">${esc(c.scope)}</p>${docs([c.document])}<h2>研究边界</h2><p>${esc(gaps[c.id]||'项目位置与起步区范围仍需逐项核对。')}</p>`+(r?`<h3>${esc(r.focus)}</h3><p>待核材料 · ${esc(r.next_evidence)}</p>${r.themes.map(t=>row('相关研究',link('themes',t,stories.find(x=>x.id===t).zh))).join('')}`:'')+b.filter(x=>x.documents.some(y=>y!==c.document)).map(x=>`<h3>${esc(x.title)}</h3>${docs(x.documents)}`).join('')+`<h2 id="core">已核实起步区 · ${v.length}</h2>`+plist(v)+'<h2>其他关联与区域背景</h2>'+[...group(a.filter(x=>!v.includes(x)),x=>x.affiliation)].map(([k,ps])=>'<h3>'+esc(n.labels[k]||k)+'</h3>'+plist(ps)).join('')+clusterPolicy(c,b)+clusterSocial(c),
 timeline(ids)+'<div id="resources"><p class="note">包含区域背景。缺失的水、土地与用能指标不作推算。</p>'+evidence(fs,'项目事实与环境证据')+'</div>'+backlinks(fs))
}
function bars(label,items,fn,key,unit='条档案',limit=8){
 const groups=[...group(items,fn)].sort((a,b)=>b[1].length-a[1].length)
 const draw=([k,v])=>{
  let pct=100*v.length/items.length
  let q=new URLSearchParams(params);q.delete('focus')
  if(key)q.set(key,k)
  let text=key?`<a href="${url('','',esc(q.toString()))}">${esc(name(k)||k)}</a>`:esc(k)
  return `<div class="bar"><div>${text}</div><div class="track"><i style="width:${pct}%"></i></div><b>${v.length}</b><span>${pct.toFixed(1)}%</span></div>`
 }
 return '<section class="chart"><h2>'+label+'</h2><small>当前范围　/　'+items.length+' '+unit+'</small>'+(groups.slice(0,limit).map(draw).join('')||none)+(groups.length>limit?'<details><summary>其余 '+(groups.length-limit)+' 项</summary>'+groups.slice(limit).map(draw).join('')+'</details>':'')+'</section>'
}
function stats(){
 const p=filtered(),a=unique(p.flatMap(refs)).map(k=>I.documents.get(k)),f=p.flatMap(pFacts)
 const known=p.filter(x=>x.operator), missing=p.length-known.length
 const active=[...params.keys()].some(k=>k!=='focus')
 return title('RESEARCH COVERAGE　 /　 '+n.date,active?'筛选范围统计':'全国研究覆盖',`<a href="${url('','',esc(params.toString()))}">返回地区索引 →</a>`)+
 `<p class="lead">${p.length} 条档案中，${p.filter(x=>pFacts(x).length).length} 条有关联事实，共涉及 ${a.length} 个来源编号。</p><p>来源为图集当前快照。园区、分期与配套记录可能重叠，统计仅描述研究覆盖。点击分类会保留其他筛选条件。 ${active?link('stats','','查看全国统计'):''}</p>`+
 split(bars('省级分布',p,x=>x.province||'未定位','province')+bars('关联来源构成',a,docType,null,'个来源编号')+bars('事实评级',f,x=>x.grade||'未载',null,'条事实'),
 bars('档案类型',p,x=>kinds[x.kind],'kind')+bars('建设与运营证据',p,state,'state')+
 `<p class="basis">主体信息待核的档案有 ${missing} 条，单独列示。下图仅统计有主体标签的记录，不推断市场份额。</p>`+bars('已载运营主体',known,x=>x.operator,'operator'))+
 '<details class="national"><summary>查看全国样本与核对说明（不受筛选影响）</summary>'+researchCounts()+'</details>'
}
function readable(s){return window.review||s.ids.every(k=>I.facts.has(k))}
function themes(){
 const published=d.themes.map((t,i)=>entry('themes',t.id,t.title,articleFor('theme',t.id)?'完整研究':'研究摘要',i)).join('')
 const guides=stories.filter(s=>!I.themes.has(s.id)).map((s,i)=>entry('themes',s.id,s.zh,articleFor('theme',s.id)?'完整研究 · '+s.en:readable(s)?'基线短读 · '+s.q:'材料尚未完整开放',i+d.themes.length)).join('')
 return published+guides
}
function theme(k){
 let t=I.themes.get(k), full=articleFor('theme',k)
 if(full)return title('INVESTIGATION',t?.title||stories.find(x=>x.id===k)?.zh||k)+articleFrame(full)+'<h2>继续阅读</h2>'+themes()
 if(t)return title('INVESTIGATION',t.title)+'<p class="note">研究摘要 / 分析索引，完整正文尚未接入。</p>'+(t.analyses.length?'':none)+t.analyses.map(y=>I.analyses.get(y)).map(a=>split(`<p class="lead">${esc(a.text)}</p><h3>限制</h3><p>${esc(a.limitation)}</p>`,facts(a.facts.map(z=>I.facts.get(z)))+docs(a.documents))).join('')
 let s=stories.find(x=>x.id===k)
 if(!s)return ''
 if(!readable(s))return title(s.en,s.zh)+'<p>此专题的关联材料尚未完整开放。</p>'+themes()
 let r=window.review?.stories[k],a=s.ids.map(x=>I.facts.get(x)).filter(Boolean)
 if(r)a=r.projectIds.map(id=>({entity:id}));let main=r?r.body.map(x=>`<p>${esc(x)}</p>`).join(''):`<p>${esc(s.a)}</p><h3>如何核对</h3><p>${esc(s.b)}</p>`
 return title(s.en,s.zh,link('themes','','专题目录'))+readingFrame(`<section class="prose"><small>${r?'内部审阅稿 · 未获发布批准':'基线短读 · 仅据公开快照'}</small><h2>${esc(r?.q||s.q)}</h2>${main}<h3>关联项目与延伸案例</h3>${plist(unique(a.map(x=>I.projects.get(x.entity))).filter(Boolean))}${k==='geography'?docs(d.clusters.filter(c=>['HL','GA'].includes(c.id)).map(x=>x.document)):''}</section>`,r?`<h2>比较证据与限制</h2>`+r.entries.map(x=>`<article><small>${esc(x.id)}</small><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p><p>限制 · ${esc(x.limit)}</p>${x.sources.map(y=>`<details><summary>${esc(y.title)}</summary><p>${esc(y.note)}</p>${out(y)}</details>`).join('')}</article>`).join(''):evidence(a))+`<h2>继续阅读</h2>${themes()}`
}
function media(){return society()}
function about(){return title('METHODOLOGY & ABOUT','关于图集与研究方法')+split(`<h2>研究范围</h2><p>中国数据中心图集是独立公共利益研究项目，跟踪算力设施、资源使用与地方治理。数据版本 ${esc(d.version)} · ${esc(d.mode)}，快照日期 ${esc(n.date)}。</p><p>一个编号代表一份档案。园区、分期、配套及组合记录可能重叠，统计描述研究覆盖，不能当作完整行业普查。没有记录的地区仍可检索。</p><h2>证据与计量</h2><p>沿用来源的 A、B、C、D、L 评级，缺失单列。A 至 C 是原档案对来源性质的分类，L 表示标题线索。当前接口没有统一的分级细则，不能据此给事实打分。请同时核对范围和页码。原件、核读正文、索引及尚未取得分别标注，外部链接不证明取得原件。</p><p>规划 IT 功率、接入负荷、发电装机、实际电量和机柜数量分开阅读。目标与设计值不能推算实际运行。建设与运营优先采用明确记载的状态。缺少状态时按交付、规划容量记录的顺序提示现有证据，均不能推定运营情况。</p>`,
 `<h2>地理精度</h2><p>省级轮廓来自阿里云 DataV.GeoAtlas。颜色仅表示档案数量。选择省区后保留其他省份的对照颜色，目录及页头同步筛选。本图为内部评估稿，未取得适用于本专题的审图证明。没有行政归属的对象保留在目录。具体空间证据需查来源，当前契约不提供设施坐标。</p><p>国家集群以批复起步区文字为准，仅 start_area_verified 计为已核实。区域背景与候选关联单列。</p><h2>更正与补充</h2><p>${link('report','','准备反馈')}　${link('stats','','覆盖统计')}</p>`)}
function render(route){
 chartObserver?.disconnect();chart=null

 let [path,q]=(typeof route==='string'?route:location.hash).slice(2).split('?');params=new URLSearchParams(q)
 ;[tab,id]=path.split('/').map(x=>{try{return decodeURIComponent(x)}catch{return ''}})
 $('nav').innerHTML=Object.entries(tabs).map(([t,x])=>`<a href="${url(t)}" ${t===(({projects:'',dossiers:'clusters',policies:'documents',analyses:'themes',social:'media'})[tab]??tab)?'aria-current="page"':''}>${x}</a>`).join('')
 app.innerHTML='';app.dataset.page=tab||'map'
 if(!tab)regionPage()
 else if(tab==='documents'&&!id)archive()
 else app.innerHTML=({
 stats,about,media,projects:()=>I.projects.has(id)&&profile(I.projects.get(id)),
 clusters:()=>id?I.clusters.has(id)&&cluster(I.clusters.get(id)):title('NATIONAL CLUSTERS','国家数据中心集群')+'<p class="lead">从批复起步区出发，区分已核实的项目与区域背景。关联记录可能跨越不同的行政与工程范围。</p><div class="directory">'+clusters()+'</div>',
 themes:()=>id?theme(id):title('INVESTIGATIONS','专题研究')+'<p class="lead">从一个可查证的问题出发，对读不同项目的口径、来源和证据边界。</p><div class="directory">'+themes()+'</div>',
 documents:()=>I.documents.has(id)&&documentView(I.documents.get(id)),
 facts:()=>I.facts.has(id)&&fact(I.facts.get(id)),
 analyses:()=>I.analyses.has(id)&&theme(I.analyses.get(id).theme),
 dossiers:()=>I.dossiers.has(id)&&cluster(I.clusters.get(I.dossiers.get(id).cluster)),
 policies:()=>I.policies.has(id)&&documentView(I.documents.get(I.policies.get(id).document)),
 social:media,
 report:()=>title('FEEDBACK','更正与反馈')+'<h2>线上提交尚未开放</h2><p>可先记录项目编号、来源网址、页码及建议更正的内容。请勿附上个人信息。本页不收集或上传资料。</p>'
 }[tab]?.()||'<h2>未找到该档案</h2><a href="#/">返回地区索引</a>')
 bindConcerns()
 if(!$('header .preview-mark'))$('.brand small').insertAdjacentHTML('beforeend','<span class="preview-mark"> · '+(buildMeta.status==='approved'?'v0.1.0':'v0.1.0 候选')+'</span>')
 document.title=($('h1')?.textContent||'研究档案')+' · 中国数据中心图集'
 window.scrollTo(0,0);preparePage()
 if(!history.state?.reading&&get('para'))focusSection(get('para'))
 else if(history.state?.reading||history.state?.list){
  for(const i of history.state.open||[]){let node=app.querySelectorAll('details')[i];if(node)node.open=true}
  window.scrollTo(0,history.state.reading)
  if($('#list'))$('#list').scrollTop=history.state.list||0
 }
}
async function start(){
 try{
 window.baseFeatures??=await (await fetch("regions.json")).json()
 ;[d,g,n,research,buildMeta]=window.offlineData||await Promise.all(['public_data/atlas.json','public_data/admin.geojson','public_data/notes.json','public_data/research_content.json','public_data_manifest.json'].map(async f=>{let r=await fetch(f);if(!r.ok)throw Error(f);return r.json()}))
 if(d.version!=='1.0.0'||g.features.length||buildMeta.geometry!=="disabled"||buildMeta.thematic_layer!=="DataV 100000_full"||!d.projects.length)throw Error('schema')
 bindTranslations(d,research)
 I=Object.fromEntries(Object.entries(d).filter(([k,v])=>Array.isArray(v)).map(([k,v])=>[k,new Map(v.map(x=>[x.id,x]))]))
 byDoc=group(d.facts,x=>x.document);byProject=group(d.facts,x=>x.entity);prov=d.admins.filter(x=>x.level==='province')
 if(window.review)document.body.insertAdjacentHTML('afterbegin','<div class="warning">内部审阅 · 含未批准研究稿 · 禁止公开部署</div>')
 history.scrollRestoration='manual'
 document.addEventListener('click',e=>{
   if(e.target.closest('a[href^="#/"]'))history.replaceState({reading:scrollY,list:$('#list')?.scrollTop,open:[...app.querySelectorAll('details')].flatMap((x,i)=>x.open?[i]:[])},'')
 },true)
 render();window.onhashchange=render
 }catch(e){app.innerHTML='<h2>数据未能加载</h2><p>请检查网络或通过本地 HTTP 服务打开网站。</p><button onclick="location.reload()">重新加载</button>';console.error(e,e.stack)}
}
start()
