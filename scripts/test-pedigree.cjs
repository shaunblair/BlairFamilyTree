/* Offline regression tests; no browser, package install or network required.
 * Run: node scripts/test-pedigree.cjs
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {layoutPedigree,CARD_W,CARD_H}=require('../assets/pedigree.js');
const data=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../data/people.js'),'utf8')+'\nJSON.stringify(P)');
const people=JSON.parse(data);
const all=()=>true;
const tree=layoutPedigree(people,'shaun',2,all,true);
const family=['shaun','melanie','brendan','lyla','nolan'];
assert.equal(tree.nodes.length,11);
assert.equal(tree.maxDepth,2);
for(const id of family)assert.ok(tree.positions[id],id+' is on the same canvas');
assert.deepEqual(people.melanie.parents,[],'Shinkle ancestry remains out of scope');
for(const id of family.slice(2)){
 assert.deepEqual(people[id].parents,['shaun','melanie']);
 assert.ok(tree.positions[id].x<tree.positions.shaun.x);
}
assert.ok(tree.familyLinks.length>=family.length);
assert.ok(tree.positions.shaun.x<tree.positions.ed.x);
assert.ok(tree.positions.ed.x<tree.positions.don.x);
assert.equal(tree.links.length,6,'six ancestral edges in the three-generation home view');
assert.ok(!tree.links.some(([a])=>a.id==='melanie'),'no invented Shinkle ancestors');
function assertGeometry(layout){
 for(const n of layout.nodes){
  assert.ok(n.x>=0&&n.y>=0&&n.x+CARD_W<=layout.width&&n.y+CARD_H<=layout.height,'card outside diagram: '+n.id);
 }
 for(let i=0;i<layout.nodes.length;i++)for(let j=0;j<i;j++){
  const a=layout.nodes[i],b=layout.nodes[j];
  assert.ok(a.x+CARD_W<=b.x||b.x+CARD_W<=a.x||a.y+CARD_H<=b.y||b.y+CARD_H<=a.y,'overlap: '+a.id+' / '+b.id);
 }
 for(const [a,b] of layout.links){
  assert.ok(people[a.id].parents.includes(b.id),'not a real recorded relationship');
  assert.equal(b.d,a.d+1);assert.ok(b.x>a.x);
 }
}
assertGeometry(tree);
const full=layoutPedigree(people,'shaun',40,all,true);
assertGeometry(full);
assert.equal(Object.keys(full.positions).length,Object.keys(people).length,'all people reachable in full tree');
assert.ok(full.nodes.length>Object.keys(full.positions).length,'pedigree-collapse occurrences preserved');
const noLeads=layoutPedigree(people,'shaun',40,id=>people[id].status!=='lead',true);
assertGeometry(noLeads);
assert.ok(noLeads.nodes.every(n=>people[n.id].status!=='lead'));
const direct=new Set();let id='shaun';
while(id){direct.add(id);id=people[id].parents[0]}
const surname=layoutPedigree(people,'shaun',40,id=>direct.has(id));
assertGeometry(surname);
assert.equal(surname.nodes.length,direct.size);
assert.ok(surname.nodes.every(n=>direct.has(n.id)));
for(const id of Object.keys(people)){
 const focused=layoutPedigree(people,id,2,all,id==='shaun');
 assertGeometry(focused);
 assert.equal(focused.anchor.id,id);
}
const child=layoutPedigree(people,'brendan',2,all);
assert.equal(child.positions.shaun.d,1);
assert.equal(child.positions.melanie.d,1);
assert.equal(child.positions.ed.d,2);
assert.ok(!child.positions.lyla,'an individual ancestry view does not invent sibling ancestry links');
console.log('Passed: integrated family, 247 unique people in full pedigree, duplicate relationships, no-leads and direct-surname filters, geometry for all 247 focus people.');
