/* Exercise app startup and navigation with a small DOM harness, without network. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.style={};this.dataset={};this.className='';this.value='';this.checked=true;this.clientWidth=1000;this.clientHeight=600;this.scrollTop=0;this.scrollLeft=0;this._text='';this.classList={toggle(){},add(){},remove(){}};}
 setAttribute(k,v){if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=v;else if(k==='class')this.className=v;else this[k]=v;}
 set textContent(v){this._text=String(v??'');this.children=[];}
 get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent||'').join('');}
 append(...x){this.children.push(...x);}
 replaceChildren(...x){this._text='';this.children=x;}
 addEventListener(){} removeAttribute(k){delete this[k];} scrollIntoView(){} scrollTo(){} showModal(){} close(){}
}
const ids=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const walk=(e,f)=>{if(!e||typeof e==='string')return [];return [...(f(e)?[e]:[]),...e.children.flatMap(x=>walk(x,f))];};
const doc={baseURI:'file:///family/index.html',getElementById:id=>ids.get(id),querySelector:s=>s.startsWith('#')?ids.get(s.slice(1)):new Element(),querySelectorAll:s=>s==='.node'?walk(ids.get('world'),e=>e.className.split(' ').includes('node')):[],createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag),createTextNode:s=>s,addEventListener(){}};
const window={addEventListener(){},matchMedia(){return {matches:false}},scrollTo(){},setTimeout,clearTimeout};
const c=vm.createContext({console,document:doc,window,URL,Image:Element,requestAnimationFrame:f=>f()});
for(const src of [...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]))vm.runInContext(fs.readFileSync(path.join(root,src),'utf8'),c,{filename:src});
const run=code=>vm.runInContext(code,c);
assert.equal(run('root'),'family');assert.equal(run('selected'),null);assert.equal(run('depth'),3);
assert.match(ids.get('focusLabel').textContent,/youngest generation first/i);
assert.match(ids.get('detail').textContent,/Explore the family/);
for(const id of ['brendan','lyla','nolan','andrea','jenny'])assert.ok(run('!!positions.'+id),id+' visible');
run('selectNode("andrea")');assert.match(ids.get('detail').textContent,/Andrea Blair/);assert.match(ids.get('detail').textContent,/Edward James Blair/);
run('selectNode("jenny")');assert.match(ids.get('detail').textContent,/Don Edward Blair/);assert.match(ids.get('detail').textContent,/Freida May Moore/);
run('focusTree("jenny")');assert.equal(run('root'),'jenny');assert.ok(run('!!positions.don'));
run('focusTree(FAMILY_HOME)');assert.equal(run('root'),'family');assert.equal(run('selected'),null);
run('changeScope("blairSurname")');assert.ok(run('!!positions.andrea'));assert.ok(!run('!!positions.janet'));
run('changeScope("family")');assert.ok(run('!!positions.jenny'));assert.equal(run('depth'),3);
run('showKin("meryl")');assert.match(ids.get('kinDetail').textContent,/Meryl Streep/);assert.match(ids.get('kinDetail').textContent,/Brendan Edward Blair/);
console.log('Passed viewer startup, default overview, both new profiles, focus/reset, surname filter, and kin path.');
