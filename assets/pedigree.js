// Pure pedigree geometry shared by the offline viewer and regression tests.
const CARD_W=176,CARD_H=80,COL=216,ROW=100;
function layoutPedigree(people,root,depth,allowed,family=false){
 const offset=family?1:0,positions={};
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
 if(family){
  const mate={id:'melanie',d:0,x:anchor.x,y:anchor.y+ROW};
  nodes.push(mate);positions.melanie=mate;
  const children=Object.values(people).filter(p=>p.immediateFamily&&p.parents.includes('shaun')&&p.parents.includes('melanie')).map(p=>p.id);
  const firstY=Math.max(60,anchor.y+ROW/2-(children.length-1)*ROW/2);
  const childNodes=children.map((id,i)=>({id,d:-1,x:20,y:firstY+i*ROW}));
  childNodes.forEach(p=>{nodes.push(p);positions[p.id]=p;});
  const junctionX=anchor.x-20,center=p=>p.y+CARD_H/2;
  // The two parents join one child branch. Only Shaun's ancestral links
  // continue to the right; no Shinkle ancestors are inferred.
  familyLinks.push('M'+anchor.x+' '+center(anchor)+' H'+junctionX+' V'+center(mate)+' H'+mate.x);
  if(childNodes.length){
   const branchX=20+CARD_W+10,unionY=(center(anchor)+center(mate))/2;
   familyLinks.push('M'+junctionX+' '+unionY+' H'+branchX+' V'+center(childNodes[0]));
   familyLinks.push('M'+branchX+' '+center(childNodes[0])+' V'+center(childNodes.at(-1)));
   childNodes.forEach(p=>familyLinks.push('M'+(p.x+CARD_W)+' '+center(p)+' H'+branchX));
  }
 }
 const width=40+(maxDepth+offset)*COL+CARD_W;
 const height=Math.max(220,...nodes.map(p=>p.y+CARD_H+24));
 return {nodes,links,familyLinks,anchor,positions,maxDepth,offset,width,height};
}
if(typeof module!=='undefined'&&module.exports)module.exports={layoutPedigree,CARD_W,CARD_H,COL,ROW};
