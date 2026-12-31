
MEDIA.push({id:'ellwoodPortrait',title:'Ellwood Janney in uniform, c. 1861–64',kind:'Archival portrait',source:'janneyPortrait',caption:'Genuine Civil War-era photograph in the Janney family papers, Bentley Historical Library, University of Michigan; reference HS9076.',people:['ellwood'],image:P.ellwood.portrait});


const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const label={family:'Family-confirmed',documented:'Source-supported',probable:'Probable / strong later evidence',lead:'Unverified lead'};
const generation={};const chain={};let paths=[];
function walk(id,path=[]){if(path.includes(id))throw new Error('cycle');let p=P[id],next=[...path,id];if(generation[id]===undefined||path.length<generation[id]){generation[id]=path.length;chain[id]=next;} if(!p.parents.length)paths.push(next);p.parents.forEach(x=>walk(x,next));}
const FAMILY_HOME='family',youngestIds=Object.values(P).filter(p=>p.youngestGeneration).map(p=>p.id),collateralIds=Object.values(P).filter(p=>p.familyOverviewCollateral).map(p=>p.id);
youngestIds.forEach(id=>walk(id));
for(const id of collateralIds){generation[id]=Math.min(...P[id].parents.map(x=>generation[x]))-1;}
paths.sort((a,b)=>b.length-a.length);const deepest=paths[0];
$('#total').textContent=Object.keys(P).length;$('#gens').textContent=deepest.length;$('#sourceCount').textContent='('+Object.keys(sources).length+')';
const scopeOptions = {"family":"All branches","ed":"Edward Blair’s family — Blair & Moore","janet":"Janet Young’s family — Young & Janney","don":"Blair / Sears — Don Blair","freida":"Moore / Tyson — Freida Moore","denver":"Young / Sines — Denver Young","florine":"Janney / Linzie — Florine Janney","bruce":"Bruce Blair — Blair, Dodge & Akins","pauline":"Pauline Sears — Sears & Smith","carolinedodge":"Caroline Dodge — colonial branch","pete":"Marion Moore — Moore & Duret","ercel":"Ercel Tyson — Tyson & Bowman","frank":"Frank Young — Young & Heck","goldie":"Goldie Sines — Sines & Hashman","charles":"Charles Janney — Janney & Betts","thelmal":"Thelma Linzie — Linzie & Anderson","blairSurname":"Blair surname line — direct chain & siblings","youngSurname":"Young surname only — direct paternal chain","johnblair1794":"John Blair — older Blair, Henry & allied families","johnblairOlder":"John Blair (1765) — expanded pre-1794 pedigree","fsLJRXGKL":"Bryce Blair — proposed Scottish laird branch"};
const grandBranches={don:'Blair / Sears',freida:'Moore / Tyson',denver:'Young / Sines',florine:'Janney / Linzie'};
const ancestors=id=>{const found=new Set(),visit=x=>{if(!P[x]||found.has(x))return;found.add(x);P[x].parents.forEach(visit)};visit(id);return found};
const surnameSet=id=>{const found=new Set();let cur=id;while(cur&&P[cur]&&!found.has(cur)){found.add(cur);cur=P[cur].parents[0];}return found};
const scopes=Object.fromEntries(Object.keys(scopeOptions).map(x=>[x,x===FAMILY_HOME?new Set(Object.keys(P)):x==='blairSurname'?new Set(youngestIds.flatMap(id=>[...surnameSet(id)])):x==='youngSurname'?surnameSet('denver'):ancestors(x)]));
const scopeRoot=x=>x==='blairSurname'||x===FAMILY_HOME?FAMILY_HOME:x==='youngSurname'?'denver':x;
for(const id of collateralIds){for(const [scope,ids] of Object.entries(scopes)){if(scope==='blairSurname'&&P[id].name.endsWith(' Blair')&&P[id].parents.some(x=>ids.has(x)))ids.add(id);else if(scope!=='blairSurname'&&scope!=='youngSurname'&&ancestors(id).has(scope))ids.add(id);}}
let branchScope=FAMILY_HOME;
function inScope(id){return scopes[branchScope].has(id)}
function kinInScope(k){return inScope(k.anchor)||(k.also&&inScope(k.also))}
function branchLabels(id){const b=Object.keys(grandBranches).filter(x=>scopes[x].has(id)).map(x=>grandBranches[x]);return b.length?b:id==='ed'||id==='jenny'?['Blair & Moore']:id==='janet'?['Young & Janney']:['Recent family']}
function branchPills(id){return branchLabels(id).map(x=>el('span',{class:'branch-pill',text:x}))}
const childMap={};Object.values(P).forEach(p=>p.parents.forEach(x=>(childMap[x]??=[]).push(p.id)));
const spouseMap={shaun:'melanie',melanie:'shaun'};
const personsOfBranch=()=>Object.values(P).filter(p=>inScope(p.id));
const kinOfBranch=()=>K.filter(kinInScope);
function relativeButton(id){const p=P[id];return el('button',{class:'profile-relative','data-focus':id},[p.name,el('small',{text:[p.years,relationshipLabel(id),label[p.status]].filter(Boolean).join(' · ')})])}
function profileGroup(title){return el('section',{class:'profile-section'},[el('h3',{text:title})])}
function uniqueNames(a){return [...new Set(a.filter(Boolean))]}
function profileFacts(p){
 const a=profileGroup('Life at a glance'),facts=[['Full name',p.name],['Life dates',p.years||'Not established'],['Recorded place(s)',p.place||'Not established'],['Generation',(p.candidate?'Possible · ':'')+generationLabel(p.id)],['Family branch',branchLabels(p.id).join(' · ')],...(p.facts||[])];
 const dl=el('dl',{class:'profile-facts'});facts.forEach(([k,v])=>dl.append(el('dt',{text:k}),el('dd',{text:v})));a.append(dl);return a;
}
function relationshipProfile(p){
 const a=profileGroup('Family connections'),children=childMap[p.id]||[],partners=uniqueNames(children.flatMap(x=>P[x].parents.filter(y=>y!==p.id))),grandparents=uniqueNames(p.parents.flatMap(x=>P[x].parents)),siblings=uniqueNames(p.parents.flatMap(x=>childMap[x]||[]).filter(x=>x!==p.id)),grandkids=uniqueNames(children.flatMap(x=>childMap[x]||[]));
 const part=(title,ids,names=[])=>{if(!ids.length&&!names.length)return;a.append(el('div',{class:'small-label',text:title}));ids.forEach(x=>a.append(relativeButton(x)));if(names.length)a.append(el('ul',{class:'profile-plain-list'},names.map(x=>el('li',{text:x}))));};
 part('Parents',p.parents);part('Grandparents',grandparents);part('Siblings identified',siblings,p.knownSiblings||[]);part('Spouse',spouseMap[p.id]?[spouseMap[p.id]]:[]);part('Co-parents recorded in this tree',partners.filter(x=>x!==spouseMap[p.id]));
 part('Children',children,(p.knownChildren||[]).filter(name=>!children.some(x=>P[x].name===name)));part('Grandchildren',grandkids);
 if(p.id==='melanie')a.append(el('div',{class:'profile-context',text:'Melanie’s own ancestry is intentionally not expanded.'}));
 if(!p.parents.length&&!p.immediateFamily)a.append(el('p',{class:'empty',text:'No earlier parents identified in this edition.'}));
 return a;
}
function youngestButtons(){return youngestIds.map(id=>el('button',{'data-focus':id,text:P[id].name}));}
function pathProfile(p){const ids=chain[p.id];if(!ids||ids.length<2)return null;const a=profileGroup('Ancestry path from the youngest generation'),path=el('div',{class:'profile-path'});youngestButtons().forEach((b,i)=>{if(i)path.append(' / ');path.append(b);});ids.slice(1).forEach(id=>path.append(' → ',el('button',{'data-focus':id,text:P[id].name})));a.append(path);return a;}
function timelineProfile(p){const list=p.timeline||[];if(!list.length)return null;const a=profileGroup('Life timeline'),ol=el('ol',{class:'profile-timeline'});list.forEach(([date,x])=>ol.append(el('li',{},[el('strong',{text:date}),el('span',{text:x})])));a.append(ol);return a;}
function distanceTo(start,target){const queue=[[start,0]],seen=new Set();while(queue.length){const [id,d]=queue.shift();if(id===target)return d;if(seen.has(id))continue;seen.add(id);P[id].parents.forEach(x=>queue.push([x,d+1]));}return null}
function kinForProfile(p,k){return distanceTo(p.id,k.anchor)!==null||(k.also&&distanceTo(p.id,k.also)!==null)}
function personalCousin(p,k){if(k.direct)return p.id===k.anchor?'This historical person':'Possible direct ancestor — unproved';const direct=distanceTo(p.id,k.anchor),a=direct===null&&k.also?distanceTo(p.id,k.also):direct,b=(k.path||[]).length;if(k.penn||!Number.isInteger(a)||!b)return 'Historical kinship lead';if(a===0)return 'Descendant of this ancestor';if(Math.min(a,b)===1)return 'Close collateral relative · see path';const n=Math.min(a,b)-1,r=Math.abs(a-b);return (k.half?'Half ':'')+ordinal(n)+' cousin'+(r===0?'':r===1?', once removed':r===2?', twice removed':', '+r+' times removed')}
function relatedKinProfile(p){const found=K.filter(k=>kinForProfile(p,k));if(!found.length)return null;const a=profileGroup('Notable connections through this person');found.forEach(k=>a.append(el('button',{class:'kin-link','data-show-kin':k.id,text:k.name+' — '+personalCousin(p,k)+' · '+k.confidence})));return a;}
function researchGaps(p){if(p.immediateFamily)return null;const gaps=p.gaps||[];if(!gaps.length&&!['probable','lead'].includes(p.status)&&p.parents.length)return null;const a=profileGroup('What remains to establish');a.append(el('ul',{class:'profile-plain-list'},(gaps.length?gaps:[...(!p.parents.length?['Earlier parentage has not been established.']:[]),...(['probable','lead'].includes(p.status)?['This parent-child link needs stronger independent evidence.']:[])]).map(x=>el('li',{text:x}))));return a;}
const generationLabel=id=>generation[id]===0?'Youngest generation':Number.isInteger(generation[id])?'Generation '+(generation[id]+1):'Family member';
const relationshipLabel=generationLabel;
const personOrder=(a,b)=>(generation[a.id]??999)-(generation[b.id]??999)||a.name.localeCompare(b.name);
function el(tag,attrs={},children=[]){const e=document.createElement(tag);for(const [key,val] of Object.entries(attrs)){if(key==='text')e.textContent=val;else if(key==='class')e.className=val;else if(key==='onclick')e.addEventListener('click',val);else e.setAttribute(key,val);}for(const c of children)e.append(c);return e;}
function badge(p){return el('span',{class:'badge '+p.status},[el('i',{class:'dot'}),label[p.status]])}
function sourceLink(s){return el('a',{href:s.local_path||'Source_Catalog.html',target:'_blank',rel:'noreferrer',text:s.title+' · '+s.offline_status})}

const archiveViewer=createArchiveViewer();
function openArchive(m){
  $('#archiveModalCaption').replaceChildren(document.createTextNode(m.caption+' '),sourceLink(sources[m.source]));
  if(m.license)$('#archiveModalCaption').append(' · ',el('a',{href:m.license,target:'_blank',rel:'noreferrer',text:m.license.includes('/publicdomain/')?'Public domain':(m.license.includes('/by-sa/4.0/')?'CC BY-SA 4.0':'Image license')}));
  archiveViewer.open(m);
}
function archiveFigure(m){
  const caption=el('figcaption',{},[el('div',{class:'archive-label',text:m.kind}),el('strong',{text:m.title}),el('div',{text:m.caption}),sourceLink(sources[m.source])]);
  if(m.license)caption.append(' · ',el('a',{href:m.license,target:'_blank',rel:'noreferrer',text:m.license.includes('/publicdomain/')?'Public domain':(m.license.includes('/by-sa/4.0/')?'CC BY-SA 4.0':'Image license')}));
  const thumb=el('img',{alt:m.title,loading:'lazy',decoding:'async'});
  const action=el('span',{class:'archive-action',text:'Open image · inspect at full resolution'});
  let triedOriginal=!m.preview;
  thumb.addEventListener('error',()=>{
    if(!triedOriginal){triedOriginal=true;thumb.src=archiveImageURL(m.image);return;}
    action.textContent='Preview unavailable · open original or retry';
  });
  thumb.src=archiveImageURL(m.preview||m.image);
  return el('figure',{class:'archive-figure'},[el('button',{class:'archive-open',onclick:()=>openArchive(m),'aria-label':'Open image: '+m.title},[thumb,action]),caption]);
}
// Gather explicit media associations and any additional image files saved with this person's sources.
function personImages(p){
 const result=[],seen=new Set();
 const add=m=>{if(!m.image||typeof m.image!=='string')return;const key=m.image; if(seen.has(key))return;seen.add(key);result.push(m);};
 MEDIA.filter(m=>m.people.includes(p.id)).forEach(add);
 for(const ref of p.refs||[]){
  const s=sources[ref],path=s?.local_path;
  if(!path||typeof path!=='string'||/^[a-z]+:/i.test(path)||!/[.](?:jpe?g|png|webp|gif)$/i.test(path)||seen.has(path))continue;
  // A source scan is evidence, not necessarily a portrait of this person.
  add({id:'sourceImage-'+ref,title:s.title,kind:'Source image',source:ref,caption:s.detail,people:[p.id],image:path,doc:true});
 }
 return result.sort((a,b)=>Number(!!a.doc)-Number(!!b.doc)||Number(!/portrait/i.test(a.kind))-Number(!/portrait/i.test(b.kind)));
}
const picturesDialog=$('#personPicturesModal'),picturesGrid=$('#personPicturesGrid'),picturesFilters=$('#personPicturesFilters');
let picturesItems=[],picturesFilter='all';
function drawPersonPictures(){
 const visible=picturesItems.filter(m=>picturesFilter==='all'||(picturesFilter==='records'?!!m.doc:!m.doc));
 picturesGrid.replaceChildren(...visible.map(archiveFigure));
 if(!visible.length)picturesGrid.append(el('p',{class:'empty',text:picturesItems.length?'No saved images in this category.':'No saved photographs or image records for this person yet.'}));
 $$('#personPicturesFilters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pictureFilter===picturesFilter)));
}
function openPersonPictures(p){
 picturesItems=personImages(p);picturesFilter='all';
 $('#personPicturesTitle').textContent=p.name+' — pictures & records';
 const count=picturesItems.length,photos=picturesItems.filter(m=>!m.doc).length;
 picturesFilters.replaceChildren(...[['all','All images',count],['photos','Photos & places',photos],['records','Record scans',count-photos]].map(([filter,name,n])=>el('button',{class:'plain','data-picture-filter':filter,'aria-pressed':'false',text:name+' ('+n+')',onclick:()=>{picturesFilter=filter;drawPersonPictures();}})));
 drawPersonPictures();
 if(!picturesDialog.open)picturesDialog.showModal();
 picturesGrid.scrollTop=0;
}
$('#personPicturesClose').addEventListener('click',()=>picturesDialog.close());
function pictureButton(p,cls='btn'){const n=personImages(p).length;return el('button',{class:cls,onclick:()=>openPersonPictures(p),text:'See all pictures ('+n+')'});}
function personArchive(p){
 const media=personImages(p);if(!media.length)return null;
 const preview=media.filter(m=>!(m.id==='ellwoodPortrait'&&p.portrait)).slice(0,2);
 return el('div',{class:'archive-profile'},[el('h3',{text:'Pictures & records'}),pictureButton(p,'plain'),...preview.map(archiveFigure)]);
}
function renderArchive(){const items=MEDIA.filter(m=>m.people.some(inScope));$('#archiveGalleryPanel').classList.toggle('hidden',!items.length);$('#archiveGallery').replaceChildren(...items.map(archiveFigure));$('#blairDiscovery').classList.toggle('hidden',!['johnblair1794','johnblairOlder','annhenry','fsLH618G4'].some(inScope));}

function relationshipWarning(id){const path=chain[id]||[];return path.slice(1,-1).filter(x=>['probable','lead'].includes(P[x].status));}
const DEFAULT_DEPTH=2,HOME_DEPTH=3;

let root=FAMILY_HOME,selected=null,depth=HOME_DEPTH,zoom=1,chartW=0,chartH=0,positions={},activeTab='tree',focusHistory=[],needsRecenter=false;
function tab(name){
 activeTab=name;$$('.tab').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.tab===name)));
 ['tree','kin','overview','index','sources'].forEach(s=>$('#'+s).classList.toggle('hidden',s!==name));
 if(name==='tree'){render(needsRecenter);needsRecenter=false;}
}
$$('.tab').forEach(t=>t.addEventListener('click',()=>tab(t.dataset.tab)));
function focusTree(id,{remember=true,showTree=true}={}){
 if(id!==FAMILY_HOME&&!P[id])return;
 if(id!==FAMILY_HOME&&!inScope(id))changeScope(FAMILY_HOME,false);
 if(id===FAMILY_HOME&&scopeRoot(branchScope)!==FAMILY_HOME)changeScope(FAMILY_HOME,false);
 const wasHome=root===FAMILY_HOME;
 if(remember&&root!==id)focusHistory.push(root);
 root=id;selected=id===FAMILY_HOME?null:id;$('#branch').value=id;
 if(id===FAMILY_HOME||wasHome){depth=id===FAMILY_HOME?HOME_DEPTH:DEFAULT_DEPTH;$('#depth').value=String(depth);}
 if(P[id]?.status==='lead')$('#leads').checked=true;
 if(showTree&&activeTab!=='tree')tab('tree');
 render(true);
}
function focus(id){
 if(activeTab==='tree'&&inScope(id)&&positions[id]){selectNode(id);return;}
 focusTree(id);document.querySelector('.tabs').scrollIntoView({block:'start',behavior:'smooth'});
}
function selectNode(id){
 detail(id);
 if(window.matchMedia('(max-width:760px)').matches)$('#detail').scrollIntoView({block:'start',behavior:'smooth'});
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-focus]');if(t)focus(t.dataset.focus);if(e.target.closest('[data-blair-research]')){tab('overview');requestAnimationFrame(()=>$('#blairResearch').scrollIntoView({behavior:'smooth',block:'start'}));}});
function detail(id){selected=id;$$('.node').forEach(n=>(n.classList.toggle('selected',n.dataset.person===id),n.setAttribute('aria-pressed',String(n.dataset.person===id))));const p=P[id],d=$('#detail');d.replaceChildren();d.scrollTop=0;
if(!p){d.append(el('div',{class:'small-label',text:'Family overview'}),el('h2',{class:'person-title',text:'Explore the family'}),el('p',{class:'note',text:'Select anyone in the tree to see biographies, family connections, archival records and sources.'}));return;}
d.append(el('div',{class:'small-label',text:(p.candidate?'Candidate · ':'')+generationLabel(id)}),el('h2',{class:'person-title',text:p.name}),badge(p),...branchPills(id));
const actions=el('div',{class:'profile-actions'});
if(id!==root&&p.parents.some(x=>inScope(x)))actions.append(el('button',{class:'btn',onclick:()=>{focusTree(id);$('#tree').scrollIntoView({block:'start',behavior:'smooth'});},text:'Focus tree on '+p.name.split(' ')[0]}));
actions.append(el('button',{class:'plain mobile-return',onclick:()=>$('#tree').scrollIntoView({block:'start',behavior:'smooth'}),text:'↑ Back to tree'}));
actions.append(pictureButton(p));
d.append(actions);
if(p.portrait)d.append(portrait(p));
d.append(profileFacts(p),el('div',{class:'audit-tag',text:p.audit}),el('h3',{text:'Biography'}),el('p',{class:'note',text:p.note||'Only family connections and the listed evidence have been established so far.'}));
if(p.evidenceWarning||p.candidate)d.append(el('div',{class:'warning',text:p.evidenceWarning||'This connection is an unverified research lead; inspect the supporting evidence before treating it as established.'}));
const gaps=relationshipWarning(id);if(gaps.length&&!p.candidate)d.append(el('div',{class:'warning',text:'This line depends on provisional ancestors along the way: '+gaps.map(x=>P[x].name).join(', ')+'.'}));
if(p.event)d.append(el('div',{class:'event',text:p.event}));
const time=timelineProfile(p);if(time)d.append(time);const profileArchive=personArchive(p);if(profileArchive)d.append(profileArchive);
d.append(relationshipProfile(p));const ancestryPath=pathProfile(p);if(ancestryPath)d.append(ancestryPath);
const kin=relatedKinProfile(p);if(kin)d.append(kin);
const limitations=researchGaps(p);if(limitations)d.append(limitations);
d.append(el('hr'),el('div',{class:'small-label',text:'Evidence & sources ('+p.refs.length+')'}));const ul=el('ul',{class:'source-list'});p.refs.forEach(ref=>{const q=sources[ref];ul.append(el('li',{},[sourceLink(q),el('span',{class:'type',text:q.type}),el('div',{class:'empty',text:q.detail})]));});d.append(ul);
}
function visibleParents(id){return P[id].parents.filter(x=>inScope(x)&&($('#leads').checked||P[x].status!=='lead'))}
function render(recenter=false){
 const world=$('#world'),view=$('#viewport'),previousScroll={left:view.scrollLeft,top:view.scrollTop};
 world.replaceChildren();positions={};
 const family=root===FAMILY_HOME,allowed=id=>inScope(id)&&($('#leads').checked||P[id].status!=='lead');
 const layout=family?layoutFamilyOverview(P,youngestIds,depth,allowed):layoutPedigree(P,root,depth,allowed);
 const {nodes,links,familyLinks,anchor,maxDepth,offset}=layout;
 positions=layout.positions;chartW=layout.width;chartH=layout.height;
 world.style.width=chartW+'px';world.style.height=chartH+'px';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','wire');svg.setAttribute('width',chartW);svg.setAttribute('height',chartH);svg.setAttribute('viewBox','0 0 '+chartW+' '+chartH);svg.setAttribute('aria-hidden','true');
 function wire(d,uncertain=false){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('class',uncertain?'pedigree-wire uncertain':'pedigree-wire');svg.append(path);}
 links.forEach(([a,b])=>{const x1=a.x+CARD_W,y1=a.y+CARD_H/2,x2=b.x,y2=b.y+CARD_H/2,mid=(x1+x2)/2;wire('M'+x1+' '+y1+' H'+mid+' V'+y2+' H'+x2,['probable','lead'].includes(P[b.id].status));});
 familyLinks.forEach(d=>wire(d));
 world.append(svg);
 const heading=(text,x)=>{const g=el('div',{class:'generation',text});g.style.left=x+'px';world.append(g);};
 for(let i=0;i<=maxDepth;i++)heading(i===0?(family?'Youngest generation':'Focus person'):i===1?(family?'Parents & siblings':'Parents'):i===2?(family?'Grandparents & siblings':'Grandparents'):i===3?'Great-grandparents':(i-2)+'× great-grandparents',20+(i+offset)*COL);
 nodes.sort((a,b)=>a.x-b.x||a.y-b.y).forEach(pos=>{
  const p=P[pos.id],canExplore=(family||pos.d>0)&&visibleParents(p.id).length>0;
  const card=el('div',{class:'pedigree-card'+(canExplore?' has-explore':'')});
  const node=el('button',{class:'node '+p.status+(p.candidate?' candidate-node':'')+(p.id===root?' root-node':''),'data-person':p.id,'aria-label':p.name+', '+label[p.status],'aria-pressed':'false',onclick:()=>selectNode(p.id)},[el('span',{class:'name',text:p.name}),el('span',{class:'yrs',text:p.years||p.place||(p.status==='family'?'Family-confirmed':'Dates unknown')})]);
  if(p.candidate)node.append(el('span',{class:'candidate-marker',text:'Possible ancestor'}));
  card.append(node);
  if(canExplore)card.append(el('button',{class:'explore-parent',title:'Explore parents of '+p.name,'aria-label':'Explore parents of '+p.name,onclick:()=>{focusTree(p.id);if(window.matchMedia('(max-width:760px)').matches)$('#tree').scrollIntoView({block:'start',behavior:'smooth'});},text:'→'}));
  card.style.left=pos.x+'px';card.style.top=pos.y+'px';world.append(card);
 });
 $('#count').textContent=Object.keys(positions).length+' people · '+(maxDepth+1)+' generations';
 $('#focusLabel').textContent=family?'Family overview · youngest generation first':'Focused on '+P[root].name;
 $('#backFocus').disabled=!focusHistory.length&&root===scopeRoot(branchScope);
 if(recenter){
  // At desktop widths, initially fit the compact pedigree if it stays legible.
  // On phones, retain readable cards and allow horizontal swipe/scroll.
  if(view.clientWidth>0)zoom=Math.min(1,Math.max(.78,view.clientWidth/chartW));
  applyZoom(zoom);
  if(!positions[selected])selected=family?null:root;
  view.scrollLeft=0;view.scrollTop=Math.max(0,(anchor.y+CARD_H/2)*zoom-view.clientHeight/2);
 }else{applyZoom(zoom);view.scrollLeft=previousScroll.left;view.scrollTop=previousScroll.top;if(!positions[selected])selected=family?null:root;}
 detail(selected);
}
function applyZoom(newZoom,{anchor=false}={}){
 const v=$('#viewport'),oldZoom=zoom,worldX=(v.scrollLeft+v.clientWidth/2)/oldZoom,worldY=(v.scrollTop+v.clientHeight/2)/oldZoom;
 zoom=Math.min(1.6,Math.max(.03,newZoom));$('#world').style.transform='scale('+zoom+')';
 $('#stage').style.width=Math.max(chartW*zoom,v.clientWidth)+'px';$('#stage').style.height=Math.max(chartH*zoom,v.clientHeight)+'px';$('#zoomValue').textContent=Math.round(zoom*100)+'%';
 if(anchor){v.scrollLeft=worldX*zoom-v.clientWidth/2;v.scrollTop=worldY*zoom-v.clientHeight/2;}
}
$('#minus').onclick=()=>applyZoom(zoom/1.2,{anchor:true});$('#plus').onclick=()=>applyZoom(zoom*1.2,{anchor:true});
$('#fit').onclick=()=>{const v=$('#viewport');applyZoom(Math.min(v.clientWidth/chartW,v.clientHeight/chartH,1));v.scrollTop=0;v.scrollLeft=0;};
$('#branch').onchange=e=>focusTree(e.target.value);
$('#depth').onchange=e=>{depth=Number(e.target.value);render(true)};$('#leads').onchange=()=>render(true);
$('#backFocus').onclick=()=>{const id=focusHistory.pop()||scopeRoot(branchScope);focusTree(id,{remember:false});};
$('#reset').onclick=()=>{focusHistory=[];root=scopeRoot(branchScope);selected=root===FAMILY_HOME?null:root;depth=root===FAMILY_HOME?HOME_DEPTH:DEFAULT_DEPTH;$('#branch').value=root;$('#depth').value=String(depth);$('#leads').checked=true;$('#search').value='';$('#suggestions').hidden=true;render(true)};
const viewport=$('#viewport');let drag=null;
viewport.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};viewport.setPointerCapture(e.pointerId);viewport.classList.add('is-panning');});
viewport.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;});
for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,()=>{drag=null;viewport.classList.remove('is-panning');});
window.addEventListener('resize',()=>{if(activeTab==='tree')applyZoom(zoom);});
function search(){const q=$('#search').value.trim().toLowerCase(),s=$('#suggestions');s.replaceChildren();if(!q){s.hidden=true;return}const found=personsOfBranch().filter(p=>(p.name+' '+p.years+' '+p.place+' '+p.note+' '+branchLabels(p.id).join(' ')).toLowerCase().includes(q)).sort((a,b)=>{const rank=p=>p.name.toLowerCase()===q?0:p.name.toLowerCase().includes(q)?1:2;return rank(a)-rank(b)||personOrder(a,b)}).slice(0,15);const kFound=kinOfBranch().filter(k=>(k.name+' '+k.role+' '+branchLabels(k.anchor).join(' ')).toLowerCase().includes(q)).slice(0,5);if(!found.length&&!kFound.length)s.append(el('div',{class:'empty',style:'padding:10px',text:'No matching names.'}));found.forEach(p=>s.append(el('button',{onclick:()=>{$('#search').value='';s.hidden=true;focus(p.id);}},[p.name,el('small',{text:[p.years,relationshipLabel(p.id)].filter(Boolean).join(' · ')})])));kFound.forEach(k=>s.append(el('button',{onclick:()=>{$('#search').value='';s.hidden=true;showKin(k.id);}},[k.name,el('small',{text:'Potential famous relative · '+cousin(k)})])));s.hidden=false;}
$('#search').addEventListener('input',search);$('#search').addEventListener('keydown',e=>{if(e.key==='Escape')$('#suggestions').hidden=true;if(e.key==='Enter'){$('#suggestions button')?.click();e.preventDefault()}});document.addEventListener('click',e=>{if(!e.target.closest('.search'))$('#suggestions').hidden=true});
function renderDeep(){const pp=paths.filter(path=>scopeRoot(branchScope)===FAMILY_HOME||path.includes(scopeRoot(branchScope))).map(path=>path.slice(scopeRoot(branchScope)===FAMILY_HOME?0:path.indexOf(scopeRoot(branchScope))).filter(inScope)).sort((a,b)=>b.length-a.length)[0]||[];$('#line').replaceChildren();$('#deepTitle').textContent='Deepest line · '+scopeOptions[branchScope];$('#deepIntro').textContent=pp.length+' people in the longest reported path within this selection. Older links may rely on published genealogies; select any ancestor for evidence.';pp.forEach(id=>{const p=P[id];$('#line').append(el('li',{class:p.event?'highlight':''},[el('span',{class:'n',text:generation[id]+1}),el('div',{},[...(youngestIds.includes(id)?youngestButtons():[el('button',{'data-focus':id,text:p.name})]),el('small',{text:[p.years,generationLabel(id)].filter(Boolean).join(' · ')}),el('small',{text:p.event||label[p.status]})])]));});}
function renderIndex(){const q=$('#indexSearch').value.trim().toLowerCase(),list=personsOfBranch().filter(p=>[p.name,p.years,p.place,p.note,p.event,relationshipLabel(p.id),branchLabels(p.id).join(' ')].join(' ').toLowerCase().includes(q)).sort(personOrder);$('#indexBody').replaceChildren();list.forEach(p=>$('#indexBody').append(el('tr',{},[el('td',{},[el('button',{'data-focus':p.id,text:p.name})]),el('td',{text:p.years||'—'}),el('td',{text:generationLabel(p.id)}),el('td',{text:p.place||'—'}),el('td',{text:branchLabels(p.id).join(' · ')}),el('td',{},[badge(p)])])));if(!list.length)$('#indexBody').append(el('tr',{},[el('td',{colspan:6,text:'No matching people in this branch.'})]));}
$('#indexSearch').addEventListener('input',renderIndex);
function scopeRefs(){if(branchScope===FAMILY_HOME)return new Set(Object.keys(sources));const ids=new Set(personsOfBranch().flatMap(p=>p.refs));kinOfBranch().forEach(k=>[k.source,...(k.evidence||[]),...(k.penn?['pennwedding']:[]),...(k.id==='meryl'?['merylquaker']:[]),...(k.id==='twain'?['twaindeborah']:[])].forEach(r=>ids.add(r)));return ids;}
const PROOF=[["andrea","ed","Family testimony","family20261227collateral","Sibling account; Andrea’s recorded parentage is inferred from this account."],["andrea","janet","Family testimony","family20261227collateral","Sibling account; Andrea’s recorded parentage is inferred from this account."],["jenny","don","Family testimony","family20261227collateral","Family confirms daughter of Don and Freida."],["jenny","freida","Family testimony","family20261227collateral","Family confirms daughter of Don and Freida."],["shaun","ed","Family testimony","family","Living-family information provided directly; vital records not requested."],["ed","don","Family testimony","family grandpaconfirm","Family confirmation; names-only living profiles."],["don","bruce","Census + family","census1950 census1940blair family grandpaconfirm","Household entries name Don as son of Bruce and Pauline; family confirms."],["bruce","donjuanblair","Census + marriage","blair1910Original20261231 blair1920Original20261231 bruceMarriage grandpaconfirm","Child and parents in census; marriage identifies parents."],["donjuanblair","benblair","Census + county history","donjuan1880 blair1885 grandpaconfirm","Household and biography corroborate son Don Juan."],["benblair","johnblair1794","Census + county history","ben1850 blair1885 blair1913","Household and published biographies identify John and Margaret."],["johnblair1794","johnblairOlder","Strong late documentary evidence","sar1949lineage sar1949cover sar1949refs blandfordBirth319 blandfordMarriage293","Signed lineage explicitly names father and mother. Birth date matches compiled genealogy; verify Bible and probate; marriage-date conflict and possible service misattribution."],["johnblairOlder","fsLH618G4","Town register","blandfordBirth319 ancestryJohn1765","Town register transcript names Jacob and Martha as parents. Overall descent still conditional on prior edge."],["fsLH618G4","fsLJRYZCC","Published family history","blair1900","Leavitt pp. 57–58 names Matthew and Mary as Jacob’s parents; seek original deeds/records."],["fsLJRYZCC","fsLYM9D4R","Published family history","blair1900 blairPowers2008","Published genealogy traces Matthew to Robert and Isabella; original-record corroboration pending."],["fsLYM9D4R","fsLJRYCDG","Conflicting origin traditions","blandford1850David blair1900","1850 town history names David; Leavitt hypothesizes James and Rachel. Do not claim this edge as proved."],["fsLJRYCDG","fsLR8H9LS","Unverified shared pedigree","tree_LJRYCDG tree_LR8H9LS","No independent contemporary record connects James to David."],["fsLR8H9LS","fsLJRXGKL","Unverified shared pedigree","tree_LR8H9LS tree_LJRXGKL","No independently documented link to Bryce or the estate family."],["fsLJRXGKL","fsGSKK9NM","Reported medieval path","expandedJohnFS blairEstateTrad blairEstateHES","Multiple intervening generations and titles remain unverified; estate history is not proof of descent."],["freida","pete","Original census + family","ancestryMoore1950 jayObit","Original household explicitly names Freida as daughter of Marion and Ercel."],["pete","aronmoore","Marriage index + death certificate","ancestryMooreMarriage ancestryPeteDeath","A. J. Moore named father; mother Duret/Durst discrepancy remains."],["ercel","herbert","Marriage index + census","ancestryErcelMarriage ercel1920","Marriage identifies Herbert and Bertha as parents; earlier census corroborates."],["denver","frank","Original marriage certificate","ancestryYoungMarriage ancestryYoungDraft","Certificate names Frank and Goldie M. Sines; draft identifies Frank as relative."],["florine","charles","Original marriage certificate","ancestryYoungMarriage florine1930","Certificate names Charles Janney and Thelma Linzie; household corroborates."],["charles","ellwood","Original birth and marriage","charlesBirthImage charlesMarriage","Earlier reviewed original records resolve the parental link."],["herbert","samueltyson","Original death certificate + census","tyson1960 tyson1900","Certificate explicitly names Samuel; census identifies Herbert as son."],["herbert","mattie","Original death certificate + census","tyson1960 tyson1900 tyson1881 tyson1908","Mother is supported; maiden-name spellings conflict and remain unresolved."],["samueltyson","johnwtyson","Death certificate index + census index","tyson1943 tyson1880 tyson1870","Death index names John W. Tyson; 1880 census explicitly identifies Samuel as son."],["samueltyson","louisapike","Death certificate index + census index","tyson1943 tyson1880 tyson1900","Death index names Louisa Pike; census corroborates the family household and New York birthplace."],["bertha","jwbow","Death certificate index + marriage index","bowman1964 bowman1879","Death index names John Bowman; his marriage to Lydia Baker corroborates parental couple."],["bertha","lydiab","Death certificate index + census index","bowman1964 bowman1900","Death index names Lydia Baker, 1900 census identifies Bertha as her daughter."],["jwbow","spbow","Probable household association","bowman1850 spbow","Census places John in the household but does not specify relationships."],["jwbow","sophias","Probable household association","bowman1850 sophia","Census places John in the household but does not specify relationships."]];
PROOF.push(...[["bruce", "myrtleakins", "Original census + marriage", "blair1910Original20261231 blair1920Original20261231 bruceMarriage", "Bruce is recorded in Don and Myrtle’s household in the original 1910 and 1920 census schedules."], ["pauline", "edsears", "Birth + census + marriage", "sears1911BirthOriginal sears1920Original bruceMarriage", "The original birth, childhood census and marriage identify the Sears household. The father’s apparent given/middle-name reversal on the birth certificate remains unresolved."], ["pauline", "florsears", "Birth + census + marriage", "sears1911BirthOriginal sears1920Original bruceMarriage", "Original birth certificate names Florence Maud Smith; childhood census and marriage corroborate her relationship to Pauline."], ["florsears", "henrysmithMcNeal", "Probable • original death certificate", "florence1961DeathOriginal", "Named as father by Florence’s son in 1961. Independent contemporaneous corroboration still needed."], ["florsears", "maryellenmcneal", "Probable • original death certificate", "florence1961DeathOriginal", "Named as mother by Florence’s son in 1961. Independent contemporaneous corroboration still needed."]]);
function renderProof(){const root=$('#proofLedger');root.replaceChildren(...PROOF.filter(([a,b])=>inScope(a)||inScope(b)).map(([a,b,status,refs,detail])=>el("article",{class:"source-card"},[el("div",{class:"type",text:status}),el("h3",{},[el("button",{class:"plain","data-focus":a,text:P[a].name})," → ",el("button",{class:"plain","data-focus":b,text:P[b].name})]),el("p",{text:detail}),...refs.split(" ").filter(r=>sources[r]).map(r=>el("div",{},[sourceLink(sources[r])]))])));}
function renderSources(){renderProof();const refs=scopeRefs(),q=$('#sourceSearch').value.trim().toLowerCase(),list=Object.entries(sources).filter(([id,r])=>refs.has(id)&&[r.title,r.type,r.detail].join(' ').toLowerCase().includes(q));$('#sourceGrid').replaceChildren(...list.map(([id,v])=>el('article',{class:'source-card'},[el('div',{class:'type',text:v.type}),el('h3',{},[sourceLink(v)]),el('p',{text:v.detail})])));$('#sourceCount').textContent='('+list.length+' of '+Object.keys(sources).length+')';if(!list.length)$('#sourceGrid').append(el('p',{class:'empty',text:'No sources match this branch and search.'}));const people=personsOfBranch(),auditCounts=[['Record evidence reviewed',people.filter(p=>p.audit.startsWith('Record evidence checked,')).length],['Earlier source or family testimony',people.filter(p=>!p.audit.startsWith('Record evidence checked,')&&!['probable','lead'].includes(p.status)).length],['Provisional leads',people.filter(p=>['probable','lead'].includes(p.status)).length],['Sources in selected branch',refs.size]];$('#auditStats').replaceChildren(...auditCounts.map(([name,n])=>el('div',{},[el('strong',{text:n}),name])));}
$('#sourceSearch').addEventListener('input',renderSources);
// Famous-relative navigation and relationship math, using the distances in the two descendant paths.
function ordinal(n){return n+([11,12,13].includes(n%100)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'))}
function cousin(k){
 if(k.direct)return 'Possible direct ancestor — unproved';
 if(k.penn)return 'Distant cousin connection';
 if(k.relationship&&k.path?.length===1)return k.relationship;
 const a=generation[k.anchor],b=(k.path||[]).length;
 if(!Number.isInteger(a)||!b)return 'Unresolved degree';
 if(Math.min(a,b)===1)return 'Close collateral relative · see path';
 return ((k.relationship||'').startsWith('Proposed')||k.confidence?.toLowerCase().includes('provisional')?'Proposed ':'')+personalCousin(P[youngestIds[0]],k);
}
function ancestorLabel(k){return P[k.anchor].name+(k.also?' & '+P[k.also].name:'')}
function kinPanel(k){
 const a=P[k.anchor],d=$('#kinDetail'); d.replaceChildren();
 d.append(el('div',{class:'small-label',text:k.category+' · '+k.confidence}),el('h2',{class:'person-title',text:k.name}),el('p',{class:'kin-role',text:k.role}),...branchPills(k.anchor),el('span',{class:'kin-tag',text:cousin(k)}));
 d.append(el('div',{class:'kin-note',text:k.note||'Both lines descend from the same reported Betts family. The relationship is calculated from the generations in the two paths below.'}));
 d.append(el('div',{class:'warning',text:k.direct?'This person or tradition appears in historical sources; descent to the living family is NOT proved. The older Blair path relies on shared-tree links, and several are disputed.':k.id==='meryl'?'Strong documentary support: the Janney bridge is resolved. Published historical genealogy plus modern records support the shared Betts couple. This is not DNA confirmation or original-record proof of every link.':k.confidence.includes('obituary')?'Published obituary identifies the family connection.':k.id==='luciusfairchild'||k.id==='cassiusfairchild'?'Published collateral genealogy supports the Fairchild branch; descent to the living family remains conditional on the John-to-John bridge.':k.branch==='blair'?'Historical county biographies support this direct-ancestor sibling connection.':k.branch==='dodge'?'Provisional paternal kinship: Caroline’s parentage is supported, but Anthony Dodge’s parentage and earlier links still rely on compiled genealogy.':'Published relationship lead: the earlier Janney bridge is resolved, but older links and this notable person’s side are not individually rechecked. The degree is calculated from the displayed pathway.'}));
 const kinArchive=personArchive(a);if(kinArchive)d.append(kinArchive);
 const common=el('div',{class:'common-ancestor'},[el('div',{class:'small-label',text:k.direct?'Reported ancestor (unproved)':k.penn?'Connection in the family tree':'Shared ancestor'+(k.also?'s':'')}),el('button',{'data-focus':k.anchor,text:ancestorLabel(k)}),el('small',{text:a.years||''})]);d.append(common);
 const paths=el('div',{class:'kin-paths'});const left=el('div',{class:'kin-path'},[el('h3',{text:'Family line — youngest generation'}),el('p',{class:'small-label',text:generation[k.anchor]+' parent steps'})]);const right=el('div',{class:'kin-path'},[el('h3',{text:k.direct?'Historical identity':k.name+'’s line'}),el('p',{class:'small-label',text:k.direct?'Direct-ancestor candidate, not a cousin':k.penn?'Historical kinship, degree uncertain':k.path.length+' parent steps'})]);
 const ancestry=(chain[k.anchor]||[]).slice(0,-1).reverse();let ol=el('ol',{class:'kin-steps'});ancestry.forEach(id=>ol.append(el('li',{},[...(youngestIds.includes(id)?youngestButtons():[el('button',{'data-focus':id,text:P[id].name})]),el('small',{text:P[id].years||' '})])));left.append(ol);
 if(k.direct){right.append(el('p',{class:'kin-note',text:'The left column follows the shared pedigree from this historical figure to the youngest generation. Every older step must be independently established before a direct descent can be claimed. No collateral cousin degree is calculated.'}));}else if(k.penn){right.append(el('div',{class:'kin-note',text:'Rebecca Crispin Blackfan → cousin of William Penn (historical sources disagree on exact degree). No direct line from William Penn to the living family is claimed.'}));}
 else {const list=el('ol',{class:'kin-steps'});k.path.forEach(name=>list.append(el('li',{},[el('span',{text:name})])));right.append(list);}
 paths.append(left,right);d.append(paths);
 const sourcebox=el('div',{class:'kin-evidence'},[el('div',{class:'small-label',text:'Source for reported relationship'}),el('p',{},[sourceLink(sources[k.source])])]);if(k.penn)sourcebox.append(el('p',{},[sourceLink(sources.pennwedding)]));if(k.id==='meryl')sourcebox.append(el('p',{},[sourceLink(sources.merylquaker)]));(k.evidence||[]).forEach(r=>sourcebox.append(el('p',{},[sourceLink(sources[r])])));if(k.id==='twain')sourcebox.append(el('p',{},[sourceLink(sources.twaindeborah)]));sourcebox.append(el('p',{class:'empty',text:k.direct?'The historical references provide biographical context; the FamilySearch profile supplies the reported family link only.':k.penn?'The published history and historic site identify the kinship; the exact common ancestor is not yet traced.':'The linked chart may begin at an older ancestor. This view starts at the shared ancestor identified in the displayed paths. Every intervening parent–child step is listed, excluding spouses who are not on that path.'}));d.append(sourcebox);
 $$('.kin-card').forEach(b=>{b.classList.toggle('selected',b.dataset.kin===k.id);b.setAttribute('aria-pressed',String(b.dataset.kin===k.id));});currentKin=k.id;
}
let currentKin='';
function renderKinList(){const q=$('#kinSearch').value.toLowerCase().trim(),cat=$('#kinCategory').value,grid=$('#kinList');grid.replaceChildren();const inBranch=kinOfBranch().slice().sort((a,b)=>a.name.localeCompare(b.name)),found=inBranch.filter(k=>(!cat||cat==='all'||k.category===cat)&&[k.name,k.role,k.category,cousin(k),ancestorLabel(k),...branchLabels(k.anchor)].join(' ').toLowerCase().includes(q));$('#kinCount').textContent=found.length+' of '+inBranch.length+' in this branch · '+K.length+' total';if(!found.some(k=>k.id===currentKin))currentKin=found[0]?.id||'';found.forEach(k=>{
 const b=el('button',{class:'kin-card'+(k.id===currentKin?' selected':''),'data-kin':k.id,'aria-pressed':String(k.id===currentKin),onclick:()=>kinPanel(k)},[
 el('div',{class:'kin-category',text:branchLabels(k.anchor).join(' · ')+' — '+k.category}),
 el('strong',{text:k.name}),
 el('span',{class:'kin-role-small',text:k.role}),
 el('span',{class:'kin-relationship',text:cousin(k)}),el('small',{class:'empty',text:k.confidence})]);grid.append(b);
 });if(found.length)kinPanel(found.find(k=>k.id===currentKin)||found[0]);else{grid.append(el('p',{class:'empty',text:'No notable relatives traced in this selection. Try another branch or search.'}));$('#kinDetail').replaceChildren(el('h2',{text:'No matching relatives'}),el('p',{class:'empty',text:inBranch.length?'Clear the search or category to see other relatives in this branch.':'No noteworthy collateral connections have been established in this branch yet. Other branches may have documented or provisional leads.'}));}}
function showKin(id){const k=K.find(k=>k.id===id)||K[0];if(!kinInScope(k))changeScope(FAMILY_HOME,false);$('#kinSearch').value='';$('#kinCategory').value='all';currentKin=k.id;tab('kin');renderKinList();kinPanel(k);window.scrollTo({top:document.querySelector('.tabs').offsetTop-10,behavior:'smooth'});}
$('#kinSearch').addEventListener('input',renderKinList);$('#kinCategory').addEventListener('change',renderKinList);
document.addEventListener('click',e=>{const t=e.target.closest('[data-show-kin]');if(t)showKin(t.dataset.showKin);});
$('#kinTotal').textContent=K.length;

function portrait(p){return el('figure',{class:'portrait-wrap'},[el('img',{src:p.portrait,alt:'Archival portrait of '+p.name,loading:'lazy'}),el('figcaption',{},['Ellwood Janney in Civil War uniform, c. 1861–64. ',sourceLink(sources.janneyPortrait)])]);}
function storyCard(p){const a=el('article',{class:'story-card'},[el('div',{class:'small-label',text:[p.years,p.place].filter(Boolean).join(' · ')}),el('h3',{text:p.name}),badge(p),el('div',{class:'audit-tag',text:p.audit})]);a.append(...branchPills(p.id));if(p.portrait)a.append(portrait(p));a.append(el('p',{text:p.note||'No additional biographical detail has yet been identified.'}));if(p.event)a.append(el('div',{class:'event',text:p.event}));if(p.evidenceWarning)a.append(el('div',{class:'warning',text:p.evidenceWarning}));const profileArchive=personArchive(p);if(profileArchive)a.append(profileArchive);const family=[p.parents.length?'Parents: '+p.parents.map(x=>P[x].name).join(' and '):'',(childMap[p.id]||[]).length?'Children in the tree: '+(childMap[p.id]||[]).map(x=>P[x].name).join(', '):''].filter(Boolean);if(family.length)a.append(el('div',{class:'story-family',text:family.join(' · ')}));const refs=el('details',{},[el('summary',{text:'Sources ('+p.refs.length+')'})]);p.refs.forEach(r=>refs.append(el('p',{},[sourceLink(sources[r])])));a.append(refs,el('button',{class:'plain','data-focus':p.id,text:'Explore in tree'}));return a;}
function collateral(name,dates,story,refs,kin){const a=el('article',{class:'story-card'},[el('div',{class:'small-label',text:dates}),el('h3',{text:name}),el('p',{text:story})]);refs.forEach(r=>a.append(el('p',{},[sourceLink(sources[r])])));if(kin)a.append(el('button',{class:'plain','data-show-kin':kin,text:'See relationship path'}));return a;}
const featured=["ed", "don", "bruce", "donjuanblair", "benblair", "johnblair1794", "johnblairOlder", "annhenry", "janet", "ellwood", "fsLYM9D4R", "fsLJRYZCC", "fsLH618G4", "fsLJTR4FT", "fsLJRYCDG", "fsLZ38D3B", "fsLR8H9LS", "fsGSKK9NM", "fsLB39CBK", "fsLVNMZ8Y", "fs98NCDDX", "fsLZ8WWH5", "fsGSRRXGK", "carolinedodge", "hollisakins", "pauline", "freida", "pete", "ercel", "herbert", "samueltyson", "mattie", "johnwtyson", "louisapike", "jwbow", "lydiab", "florine", "denver", "frank", "andrew", "sarahash", "charles", "stephen", "thomas34", "richbet", "willcrisp", "rebeccac", "francisdodge1759", "richarddodge1602", "elizabethdodge1736"];
const collateralStories=[{"anchor": "johnblair1794", "name": "The 1949 paper trail that connects two John Blairs", "date": "27 Jan – 4 Feb 1949 • Florida", "note": "Harold Humphrey Blair’s signed SAR application states his chain of descent through General Lewis Jackson Blair to John and Margaret Douglas, then John and Anna Henry. He referenced a family Bible, gravestones, local histories and a second SAR application. It is a rare window into how family memory traveled across generations. The application is meaningful evidence; the original Bible and contemporary documentation still matter.", "refs": ["sar1949cover", "sar1949lineage", "sar1949refs"]}, {"anchor": "fsLH618G4", "name": "From Blandford to the Wisconsin governor’s office", "date": "19th century • Ohio, Wisconsin and Europe", "note": "Jacob’s son James had a daughter, Sally Blair, who married Jairus Fairchild. Their sons Cassius and Lucius became Wisconsin public figures. Lucius searched for gold, served in the Civil War, then governed Wisconsin and represented the United States abroad. The family connection is documented in Leavitt’s genealogy but remains conditional on the older John link.", "refs": ["fairchild1900", "luciusFairchildBio", "cassiusFairchildBio", "luciusSargent"], "kin": "luciusfairchild"}, {"anchor": "denver", "name": "A tinsmith and a teacher", "date": "24 November 1948 • Lambertville, Michigan", "note": "The original marriage certificate gives a snapshot of the newlyweds before Denver became a postmaster: he was a tinsmith, age 26, and Florine a teacher, age 25. Their two families are named on the record, a tangible link between the Young/Sines and Janney/Linzie lines.", "refs": ["ancestryYoungMarriage", "ancestryYoungDraft", "denver"]}, {"anchor": "pete", "name": "A working week in Wilmington Township", "date": "1950 • DeKalb County, Indiana", "note": "At 34 Marion was supervising at a clutch factory, working 40 hours. Ercel, 33, and their five children were recorded at the same household. Their daughter Freida was ten. The census supplies a contemporary portrait of the family, independent of the later obituary.", "refs": ["ancestryMoore1950", "ancestryPeteDeath", "jayObit"]}, {"anchor": "benblair", "name": "A respected Newville citizen", "date": "May 1908 • Newville, Indiana", "note": "A newspaper reported Benjamin’s death the day after he died, describing him as an esteemed longtime citizen. The ordinary domestic scene it recounts makes his life feel closer than a date on a gravestone.", "refs": ["ancestryBenNews", "blair1885"]},

 {anchor:'johnblairOlder',name:'The old Mantua hotel',date:'Early 1800s · Mantua, Portage County, Ohio',note:'The 1885 county history recounts the home of John and his second wife Pattie Smith. It was an early frame house constructed with materials brought from Pittsburgh, and served as lodging for travelers and arriving settlers. Accounts differ on when the family arrived. The older John’s son Chauncy was born in 1819; his household and Elston’s biography preserve the story. It is an intriguing parallel to the Indiana pioneer John, who ran an Ohio tavern, and the 1949 signed SAR lineage now explicitly states their father-son relationship; underlying evidence remains to be inspected.',refs:['portage1885','blair1850correction','blandfordMarriage293']},
 {anchor:'fsLH618G4',name:'A family living through the American Revolution',date:'1765–1783 · Blandford, Massachusetts',note:'The 1765 town register places Jacob and Martha’s son John in colonial Blandford. The Bicentennial history written by a descendant of Matthew Blair reports that Jacob and his son Reuben served in the Revolution. The reported service should be checked in Massachusetts military records, and descent from these Blairs remains conditional on the Indiana-to-Massachusetts bridge.',refs:['blandfordBirth319','blandfordHistory','blair1900']},

 {anchor:'johnblair1794',kin:'generalblair',name:'General L. J. Blair',date:'1829 · Ohio to Indiana',note:K.find(k=>k.id==='generalblair').note,refs:['blair1885']},
 {anchor:'pete',name:'Jay Moore',date:'Local firefighter and factory worker',note:'Freida’s brother Jay served as a firefighter for 19 years and worked at BF Goodrich for 34 years. His obituary remembers his fishing and NASCAR interests, and confirms Freida was Marion and Ercel’s daughter.',refs:['jayObit']},
 {anchor:'johnblair1794',name:'William L. Blair and the family artifacts',date:'The pioneer orchard · 1836',note:'Benjamin’s brother William preserved stories and relics of the pioneer family: a walking stick made from an apple tree his father John planted, an 1826 Mexican silver dollar from his Ohio tavern days, and a gold-mounted cedar cane associated in the county history with Mount Vernon. The biography describes these objects; they were not located in this research.',refs:['blair1885']},
 ...K.filter(k=>['imogenebenson','dorishummon','stevencollet'].includes(k.id)).map(k=>({anchor:k.anchor,kin:k.id,name:k.name,date:k.role,note:k.note,refs:[k.source,...(k.evidence||[])]}))
];
function renderStories(){renderArchive();const q=$('#storySearch').value.trim().toLowerCase(),search=p=>[p.name,p.place,p.years,p.note,p.event,...branchLabels(p.id),...(p.facts||[]).flat()].join(' ').toLowerCase().includes(q),people=personsOfBranch().filter(search).sort(personOrder),features=featured.filter(id=>inScope(id)&&search(P[id])).map(id=>storyCard(P[id])),extras=collateralStories.filter(c=>(inScope(c.anchor)||(c.kin&&kinInScope(K.find(k=>k.id===c.kin))))&&[c.name,c.date,c.note,...branchLabels(c.anchor)].join(' ').toLowerCase().includes(q)).map(c=>collateral(c.name,c.date,c.note,c.refs,c.kin));$('#featuredStories').replaceChildren(...features,...extras);if(!features.length&&!extras.length)$('#featuredStories').append(el('p',{class:'empty',text:'No featured stories match. See individual profiles below.'}));$('#storyCount').textContent=people.length+' profiles in '+scopeOptions[branchScope];$('#allStories').replaceChildren(...people.map(storyCard));if(!people.length)$('#allStories').append(el('p',{class:'empty',text:'No matching ancestor stories.'}));}
$('#storySearch').addEventListener('input',renderStories);
function fillTreeFocus(){const ids=personsOfBranch().sort(personOrder);$('#branch').replaceChildren(...(scopeRoot(branchScope)===FAMILY_HOME?[el('option',{value:FAMILY_HOME,text:'Youngest generation — family overview'})]:[]),...ids.map(p=>el('option',{value:p.id,text:p.name+(p.id===scopeRoot(branchScope)?' — selected branch root':'')})));$('#branch').value=root;}
function changeScope(scope,redraw=true){if(!scopes[scope])scope=FAMILY_HOME;branchScope=scope;$('#globalBranch').value=scope;root=scopeRoot(scope);selected=root===FAMILY_HOME?null:root;focusHistory=[];zoom=1;depth=root===FAMILY_HOME?HOME_DEPTH:DEFAULT_DEPTH;$('#depth').value=String(depth);fillTreeFocus();const people=personsOfBranch(),kin=kinOfBranch();$('#scopeSummary').textContent=people.length+' people and leads · '+kin.length+' notable kin · '+scopeRefs().size+' sources. This filter stays active when you change tabs.';$('#clearScope').disabled=scope===FAMILY_HOME;$$('[data-branch-card]').forEach(c=>{const branch=c.dataset.branchCard;c.classList.toggle('hidden',!Array.from(scopes[branch]).some(id=>inScope(id)));});$$('[data-gap-branch]').forEach(c=>{const b=c.dataset.gapBranch;c.classList.toggle('hidden',b!==FAMILY_HOME&&!Array.from(scopes[b]).some(id=>inScope(id)));});renderIndex();renderStories();renderDeep();renderSources();renderKinList();if($('#search').value)search();if(redraw&&activeTab==='tree')render(true);else if(activeTab!=='tree')needsRecenter=true;}
$('#globalBranch').addEventListener('change',e=>changeScope(e.target.value));$('#clearScope').onclick=()=>changeScope(FAMILY_HOME);
changeScope(FAMILY_HOME,false);

render(true);
