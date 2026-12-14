'use strict'
// Public content only. Every dynamic string is escaped; Markdown raw HTML is literal text.
let research={manifest:{entries:[]},articles:[],extensions:{}},buildMeta={}
const ext=k=>research.extensions?.[k]||[]
const hlink=(u,label)=>{try{let x=new URL(u);if(!['http:','https:'].includes(x.protocol)||x.username||x.password)return esc(label);return `<a target="_blank" rel="noopener noreferrer" href="${esc(x.href)}">${esc(label)} ↗</a>`}catch{return esc(label)}}
function inlineMD(s){return String(s).split(/(\[[^\]\n]+\]\([^\s)]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g).map(x=>{let m=x.match(/^\[([^\]]+)\]\(([^)]+)\)$/);if(m)return hlink(m[2],m[1]);if(x.startsWith('**')&&x.endsWith('**')&&x.length>4)return '<strong>'+esc(x.slice(2,-2))+'</strong>';if(x.startsWith('*')&&x.endsWith('*')&&x.length>2)return '<em>'+esc(x.slice(1,-1))+'</em>';if(x.startsWith('`')&&x.endsWith('`')&&x.length>2)return '<code>'+esc(x.slice(1,-1))+'</code>';return esc(x)}).join('')}
function markdown(s,anchors={}){let lines=String(s||'').replace(/\r\n?/g,'\n').split('\n'),out=[],i=0;const cells=x=>x.trim().replace(/^\||\|$/g,'').split('|').map(y=>y.trim());while(i<lines.length){let p=anchors[i],l=lines[i++],m;if(!l.trim())continue;if((m=l.match(/^(#{1,6})\s+(.+)$/))){let h=Math.max(2,m[1].length);out.push(`<h${h}>${inlineMD(m[2])}</h${h}>`);continue}if(l.includes('|')&&/^\s*\|?\s*:?-{3,}/.test(lines[i]||'')){let hs=cells(l);i++;let rows=[];while(i<lines.length&&lines[i].includes('|')&&lines[i].trim())rows.push(cells(lines[i++]));out.push('<div class="table-scroll"><table><thead><tr>'+hs.map(x=>'<th>'+inlineMD(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+inlineMD(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue}if((m=l.match(/^\s*([-+*]|\d+\.)\s+(.+)$/))){let tag=/\d/.test(m[1])?'ol':'ul',a=[m[2]];while(i<lines.length&&(m=lines[i].match(/^\s*([-+*]|\d+\.)\s+(.+)$/))&&(/\d/.test(m[1])?'ol':'ul')===tag){a.push(m[2]);i++}out.push(`<${tag}>`+a.map(x=>'<li>'+inlineMD(x)+'</li>').join('')+`</${tag}>`);continue}if(l.startsWith('> ')){out.push('<blockquote>'+inlineMD(l.slice(2))+'</blockquote>');continue}let a=[l];while(i<lines.length&&lines[i].trim()&&!/^(#|> |\s*[-+*]\s|\s*\d+\.\s)/.test(lines[i])&&!lines[i].includes('|'))a.push(lines[i++]);let html='<p'+(p?' id="'+esc(p.id)+'"':'')+'>'+inlineMD(a.join(' '))+'</p>';out.push(l.startsWith('来源：[')?'<details><summary>原文所列来源</summary>'+html+'</details>':html+paragraphNote(p))}return out.join('')}
const articleFor=(t,k)=>research.articles.find(x=>x.content_type===t&&x.record_id===k)
const articleRoute=a=>a.content_type==='theme'?link('themes',a.record_id,stories.find(s=>s.id===a.record_id)?.zh||I.themes.get(a.record_id)?.title||a.record_id):a.content_type==='dossier'?link('dossiers',a.record_id,I.dossiers.get(a.record_id)?.title):`<a href="${url('media',a.id)}">${esc(a.title)} ↗</a>`
const allArticles=()=>{let a=ext('society_articles'),old=new Set(a.map(x=>x.supersedes).filter(Boolean));return [...research.articles,...a.filter(x=>!old.has(x.id))]}
function articleLinks(predicate){return allArticles().filter(predicate).map(x=>row('相关完整研究',articleRoute(x))).join('')}
function articleSide(a){let fs=(a.fact_ids||[]).map(k=>I.facts.get(k)).filter(Boolean),as=(a.analysis_ids||[]).map(k=>I.analyses.get(k)).filter(Boolean),ps=unique([...(a.project_ids||[]),...fs.map(f=>f.entity).filter(k=>I.projects.has(k))]),cs=unique([...(a.cluster_ids||[]),...fs.map(f=>f.entity).filter(k=>I.clusters.has(k)),...ps.map(k=>I.projects.get(k)?.cluster)]);let sources=unique([...(a.document_ids||[]),...fs.map(f=>f.document)])
 return contextIndex(a)+'<p class="note">以下为全文关联材料。段落出处见正文。</p>'+(fs.length?evidence(fs,'关联事实'):'')+'<h2>来源文献</h2>'+paperList(sources)+(ps.length||cs.length?'<h2>项目与集群</h2>'+(ps.length?plist(ps.map(k=>I.projects.get(k)).filter(Boolean)):'')+cs.map(k=>row('集群',link('clusters',k))).join(''):'')+(as.length?'<h2>相关分析</h2>'+as.map(x=>row(x.id,esc(x.text)+'<p>'+esc(x.limitation)+'</p>'+link('analyses',x.id))).join(''):'')}
function articleBody(a){return `<section class="prose approved-article"><small>完整研究正文 · ${esc(a.updated_at||'日期未载')}</small>${markdown(inEnglish?english.articles[a.content_id||a.id]:a.body,buildMeta.anchors[a.record_id])}</section>`}
const survivalStates={original_accessible:'原文可访问',original_inaccessible:'原文当前不可访问',republication_available:'存在可读转载',excerpt_available:'存在摘录',secondary_reference:'仅取得其他来源记载',removal_reported:'有来源记载删除',removal_cause_unverified:'删除原因未确认'}
function survival(x,full=false){let a=ext('source_survival').find(s=>s.document_id===x.id);if(!a)return full?row('来源存续','未收录独立存续核查') : '';let result=row('来源存续',a.states.map(k=>esc(survivalStates[k]||k)).join(' · '));return result+(full?row('检查日期',esc(a.checked_at))+row('来源族标识',esc(a.source_family_id))+row('独立性',esc(a.independence_note))+row('原文',a.original_url?hlink(a.original_url,'原文入口'):'未载')+row('其他入口',(a.alternate_urls||[]).map(x=>hlink(x,x)).join('<br>'))+row('证据定位',esc(a.locator))+row('权利限制',esc(a.rights_note))+row('局限',esc(a.limitation)):'')}
const sections=(x,fields)=>fields.map(([k,label])=>`<h3>${esc(label)}</h3><p>${esc(displayTerms[x[k]]||x[k]||'尚未取得或未载明。')}</p>`).join('')
const evidenceLinks=x=>docs(x.document_ids||[])+facts((x.fact_ids||[]).map(k=>I.facts.get(k)).filter(Boolean))+(x.project_ids||[]).map(k=>row('项目',link('projects',k))).join('')+(x.cluster_ids||[]).map(k=>row('集群',link('clusters',k))).join('')
const concernFields=[['scope','研究范围'],['reported_concern','当事人反映'],['administrative_finding','行政调查'],['reported_measurement','文书所载检测'],['remediation','整改措施'],['closure_status','办结状态'],['unresolved','尚未确定'],['locator','文献定位']]
const contestedFields=[['background','研究背景'],['reported_concerns','提出的问题'],['institutional_responses','机构回应'],['evidence_comparison','证据对照'],['source_history','来源历史'],['unresolved','尚未确定']]
function concernView(x){return `<article id="${esc(x.id)}"><h2>${esc(x.title)}</h2><small>${esc([x.region,x.year,x.category,x.investigation_status,x.remediation_status].filter(Boolean).join(' · '))}</small>`+split(sections(x,concernFields),evidenceLinks(x))+'</article>'}
function contestedView(x){return `<article id="${esc(x.id)}"><h2>${esc(x.title)}</h2>`+split(sections(x,contestedFields)+(x.statements||[]).map(s=>`<article><h3>${esc(s.speaker)}</h3><p>${esc(s.statement)}</p>${sections(s,[['date','日期'],['scope','统计对象'],['period','时期'],['boundary','计量边界'],['relationship','证据关系'],['evidence_type','证据性质'],['locator','定位']])}${docs([s.document_id])}${survival(I.documents.get(s.document_id),true)}</article>`).join(''),evidenceLinks(x))+'</article>'}
function concernsPanel(){let a=ext('concerns');return '<h2>公众关切</h2><p>依次查阅当事人反映、行政调查、检测记录、整改与未决问题。未收录不能推断事件没有发生。</p>'+(a.length?`<div class="research-filters">${[['region','地区'],['category','问题类别'],['investigation_status','调查状态'],['remediation_status','整改状态'],['year','年份']].map(([k,t])=>`<label>${t}<select data-concern="${k}"><option value="">全部</option>${unique(a.map(x=>x[k])).map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select></label>`).join('')}</div><div id="concern-results">${a.map(concernView).join('')}</div>`:none)}
function bindConcerns(){let controls=[...app.querySelectorAll('[data-concern]')];for(let el of controls)el.onchange=()=>{$('#concern-results').innerHTML=ext('concerns').filter(x=>controls.every(c=>!c.value||x[c.dataset.concern]===c.value)).map(concernView).join('')||none}}
function researchCounts(){let p=d.projects,counts=Object.entries(kinds).map(([k,v])=>[v,p.filter(x=>x.kind===k).length]);return '<h2>全国公开研究样本</h2><p>档案分类而非独立运营设施普查。未确认独立性的设施类记录不推断行业规模。</p>'+[['研究档案',p.length],...counts,['来源入口',d.documents.length],['来源族（仅统计有标识的材料，不代表独立佐证）',ext('source_survival').some(x=>x.source_family_id)?unique(ext('source_survival').map(x=>x.source_family_id)).length:'未载'],['事实',d.facts.length],['环境观察',d.facts.filter(x=>x.environmental).length],['行政事件',d.events.length],['政策',d.policies.length],['媒体索引',d.media.length],['公众关切（已批准收录）',ext('concerns').length],['完整研究正文',allArticles().length]].map(([k,v])=>row(k,esc(v))).join('')+(buildMeta.coverage_mismatch?.length?'<p class="note">上游 coverage 与当前公开档案不一致；本页按实际数组重新统计，未修改上游记录。</p>':'')}
function policyIndex(){return '<h2>全库政策索引与实施阶段</h2><p class="note">按全库列示，不受上方文献筛选影响。</p><p>拟兑付不等于实际支付，目标不等于完成；缺少关系时不推定政策生命周期。</p>'+d.policies.map(p=>row(stageName(p.stage),link('policies',p.id,I.documents.get(p.document)?.title)+ (p.supersedes?' · 修订关系：'+link('policies',p.supersedes):''))).join('')}

function paragraphBack(doc){
 return Object.entries(buildMeta.anchors).flatMap(([k,ps])=>Object.values(ps).filter(p=>p.documents.includes(doc)).map(p=>row('段落出处',`<a href="#/themes/${enc(k)}?para=${enc(p.id)}">${esc(I.themes.get(k).title)} · ${esc(p.id.split(':p')[1])} ↗</a>`))).join('')
}
function paragraphNote(p){
 if(!p)return ''
 const count=p.documents.length+p.facts.length+p.analyses.length
 const label=p.id.split(':p')[1]
 return `<div class="para"><a href="#/themes/${enc(p.id.split(':')[0])}?para=${enc(p.id)}">§ ${label}</a>`+(count?`<details><summary>本段材料 · ${count}</summary><small>含具名转述或分歧材料。文献关联不代表每项主张均已核实。</small>`+
 p.facts.map(k=>row('事实',link('facts',k))).join('')+p.analyses.map(k=>row('研究解释',esc(I.analyses.get(k).text)+'<p>'+esc(I.analyses.get(k).limitation)+'</p>')).join('')+p.documents.map(k=>row('文献',link('documents',k))).join('')+'</details>':'<small>未绑定独立段落材料</small>')+'</div>'
}
function paperList(ids){
 return docs(ids.slice(0,3))+(ids.length>3?`<details><summary>其余文献 · ${ids.length-3}</summary>${docs(ids.slice(3))}</details>`:'')
}
function contextIndex(a){
 const uses=k=>a.document_ids?.includes(k)
 let result=''
 if(a.record_id==='water'){
  const designs=d.facts.filter(f=>f.metric==='wue'&&f.kind==='design')
  result='<h2>四种用水口径</h2>'+row('设计 WUE','全库指标对照，非本文引用或实测值。'+designs.map(f=>link('facts',f.id,name(f.entity)+' · '+f.value)).join(' / '))+
   [['区域供水能力',['WP09B:R02:D01','WP09A:R03:D10']],['报道所载实际用水',['WP10:AC:C01:DOC-06','WP09E:R05:D03','WP09E:R05:D04']],['争议与归属',['WP10:AC:C01:DOC-01','WP10:AC:C01:DOC-02']]].map(([label,ids])=>row(label,ids.filter(uses).map(k=>link('documents',k)).join('<br>'))).join('')+'<p class="note">供水能力不能推出机房消耗。年度用水与自来水的统计边界仍待核对。</p>'
 }
 if(a.content_type==='dossier')result+='<p class="note">下方目录另列地区背景与项目记录，归属以批复范围为准。</p>'+rail([['core','关联项目'],['sequence','时间线'],['resources','地区证据']])
 let matches=['concerns','contested_evidence'].flatMap(k=>ext(k).filter(x=>x.document_ids.some(uses)).map(x=>row(k==='concerns'?'公众关切':'争议与陈述',`<a href="#/media?section=${enc(x.id)}">${esc(x.title)} ↗</a>`)))
 let traces=ext('source_survival').filter(x=>uses(x.document_id))
 return result+(matches.length?'<h2>共用文献的事件</h2><small>仅提示材料交集，不推定项目归属。</small>'+matches.join(''):'')+(traces.length?'<details><summary>来源存续与传播 · '+traces.length+'</summary>'+traces.map(x=>row('核查记录',link('documents',x.document_id))).join('')+'</details>':'')
}

const displayTerms={
 data_center_or_government_server_room:'数据中心或政务机房',telecom_core_room_boundary:'电信核心机房范围',supporting_infrastructure_pending:'配套基础设施，归属待核',
 no_numeric_measurement:'未列检测数值',reported_result_only:'仅载检测结果',numeric_reported:'文书载有检测数值',
 corporate_statement_via_media:'媒体转述企业陈述',administrative_statement_via_media:'媒体转述行政部门陈述',interview_and_forecast:'访谈与预测',corporate_metric_via_media:'媒体转述企业指标',forecast_or_planning_statement:'预测或规划陈述',reported_regulatory_requirement:'报道所述监管要求',scenario_or_concern:'情景或关切',secondary_reporting:'二次报道',media_reporting:'媒体报道',expert_interpretation:'专家解释',anonymous_statement:'匿名陈述',removal_report:'关于删除的报道'
}
