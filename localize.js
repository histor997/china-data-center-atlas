'use strict'
let inEnglish=false
const dict=english.dictionary
const originals=new WeakMap()
const terms=new Map()
const han=/[\u3400-\u9fff]/
for(const key of Object.keys(dict).sort((a,b)=>b.length-a.length)){
 if(!terms.has(key[0]))terms.set(key[0],[])
 terms.get(key[0]).push(key)
}
function bindTranslations(data,content){
 for(const [group,records] of Object.entries(english.records)){
  for(const item of data[group]||content.extensions[group]||[]){
   for(const [k,v] of Object.entries(records[item.id]||{})) dict[item[k]]=v
  }
 }
}
function translateText(t){
 if(t==='link_and_original_summary_only')return 'Links and original summaries only'
 if(t==='not_applicable')return 'Not applicable'
 if(!han.test(t))return t
 let out=''
 for(let i=0;i<t.length;){
  let k=terms.get(t[i])?.find(k=>t.startsWith(k,i))
  if(!k){out+=t[i++];continue}
  let val=dict[k]
  if(/[\w)]$/.test(out)&&/^\w/.test(val))out+=' '
  out+=val;i+=k.length
  if(/\w$/.test(val)&&/[A-Za-z0-9]/.test(t[i]||''))out+=' '
 }
 return out.replace('responds_to','Responds to').replace('different_scope','Different scope').replace('removal_reported','Removal reported').replaceAll('。','. ').replaceAll('，',', ').replaceAll('、',', ').replaceAll('（',' (').replaceAll('）',')').replaceAll('：',' · ').replaceAll('；','. ').replaceAll('　',' ').replace(/ +([,.])/g,'$1').replace(/\. +\./g,'.').replace(/ +/g,' ')
}
function bilingualIndex(t){return (t||'')+' '+translateText(t||'')}
function applyLocale(root){
 if(!root?.isConnected)return
 let it=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
 for(let el=root;el;el=it.nextNode()){
  if(el.nodeType===3){
   if(!el.parentElement||el.parentElement.closest('script,style,#locale'))continue
   let src=originals.get(el)
   if(inEnglish){
    if(!han.test(el.data)&&!['link_and_original_summary_only','not_applicable'].includes(el.data))continue
    if(!src){src=el.data;originals.set(el,src)}
    const txt=translateText(src)
    if(el.parentElement.tagName==='OPTION'&&!el.parentElement.hasAttribute('value'))el.parentElement.value=src
    if(el.data!==txt)el.data=txt
   }else if(src){el.data=src;originals.delete(el)}
  }else if(el.nodeType===1){
   for(let attr of ['aria-label','placeholder','title']){
    let v=el.getAttribute(attr)
    if(!v)continue
    if(inEnglish&&han.test(v)){
     let obj=originals.get(el)||{};obj[attr]??=v;originals.set(el,obj)
     let next=translateText(v);if(next!==v)el.setAttribute(attr,next)
    }else if(!inEnglish&&originals.get(el)?.[attr])el.setAttribute(attr,originals.get(el)[attr])
   }
  }
 }
}
new MutationObserver(changes=>{
 if(!inEnglish)return
 for(let m of changes)for(let el of m.addedNodes)applyLocale(el)
}).observe(document.documentElement,{subtree:true,childList:true})
const controls=document.querySelectorAll('#locale button')
controls.forEach((btn,i)=>btn.onclick=()=>{
 if(inEnglish===!!i)return
 let sc=scrollY, list=document.querySelector('#list'),top=list?.scrollTop
 inEnglish=!!i
 document.documentElement.lang=inEnglish?'en':'zh-CN'
 controls.forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
 if(document.querySelector('.approved-article')){
  const open=Array.from(app.querySelectorAll('details'),x=>x.open)
  const filters=Array.from(app.querySelectorAll('.evfilter select'),x=>x.value)
  render()
  app.querySelectorAll('details').forEach((x,j)=>x.open=!!open[j])
  app.querySelectorAll('.evfilter select').forEach((x,j)=>{x.value=filters[j];x.onchange?.()})
 }
 if(document.querySelector('#land'))window.relabelMap?.()
 applyLocale(document.documentElement)
 if(list)list.scrollTop=top
 if(typeof params!=='undefined'&&get('para'))focusSection(get('para'))
 else scrollTo(0,sc)
})
