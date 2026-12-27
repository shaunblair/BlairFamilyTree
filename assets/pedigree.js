// Pure pedigree geometry shared by the offline viewer and regression tests.
const CARD_W=176,CARD_H=80,COL=216,ROW=100;
function layoutPedigree(people,root,depth,allowed){
 const offset=0,positions={};
 const nodes=[],links=[];let cursor=60,maxDepth=0;
 // A pedigree is drawn by relationship path, not unique ID. Shared ancestors
 // may appear more than once; every parent-child edge remains visible.
 function lay(id,d,path=[]){
  if(path.includes(id))return null;
  maxDepth=Math.max(d,maxDepth);
  const parents=d<depth?people[id].parents.filter(allowed).map(x=>lay(x,d+1,[...path,id])).filter(Boolean):[];
  const y=parents.length?(parents[0].y+parents[parents.length-1].y)/2:cursor;
  if(!parents.length)cursor+=ROW;
  const pos={id,d,x:20+(d+offset)*COL,y};
  nodes.push(pos);positions[id]??=pos;parents.forEach(p=>links.push([pos,p]));
  return pos;
 }
 const anchor=lay(root,0);
 const familyLinks=[];
 const width=40+(maxDepth+offset)*COL+CARD_W;
 const height=Math.max(220,...nodes.map(p=>p.y+CARD_H+24));
 return {nodes,links,familyLinks,anchor,positions,maxDepth,offset,width,height};
}

// Shared overview: begin with every member of the youngest generation.
// Parents are deduplicated within each column; known siblings share their
// documented parent cards. A person may recur at different depths.
function layoutFamilyOverview(people,youngestIds,depth,allowed){
 const layers=[[...new Set(youngestIds.filter(id=>people[id]&&allowed(id)))]];
 const siblings=Object.values(people).filter(p=>p.familyOverviewCollateral&&allowed(p.id));
 for(let d=0;d<depth;d++){
  const current=layers[d],next=[...new Set(current.flatMap(id=>people[id].parents.filter(allowed)))];
  if(!next.length)break;
  for(const p of siblings)if(!current.includes(p.id)&&p.parents.some(id=>allowed(id))&&p.parents.filter(allowed).every(id=>next.includes(id)))current.push(p.id);
  layers.push(next);
 }
 const maxDepth=layers.length-1,maxRows=Math.max(1,...layers.map(l=>l.length));
 const positions={},nodes=[],links=[],columns=layers.map((ids,d)=>new Map(ids.map((id,i)=>{
  const p={id,d,x:20+d*COL,y:60+(maxRows-ids.length)*ROW/2+i*ROW};
  nodes.push(p);positions[id]??=p;return [id,p];
 })));
 for(let d=0;d<maxDepth;d++)for(const [id,p] of columns[d])for(const parent of people[id].parents){
  const q=columns[d+1].get(parent);if(q)links.push([p,q]);
 }
 return {nodes,links,familyLinks:[],anchor:{y:60+(maxRows-1)*ROW/2},positions,maxDepth,offset:0,width:40+maxDepth*COL+CARD_W,height:Math.max(220,60+(maxRows-1)*ROW+CARD_H+24)};
}
if(typeof module!=='undefined'&&module.exports)module.exports={layoutPedigree,layoutFamilyOverview,CARD_W,CARD_H,COL,ROW};
