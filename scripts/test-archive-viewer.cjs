/* No network, browser installation or third-party packages required.
 * Exercises the exact viewer controller with controlled image-load events.
 */
const assert = require('node:assert/strict');
const {createArchiveViewer,archiveImageURL} = require('../assets/archive-viewer.js');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
class Element {
  constructor(){this.children=[];this.hidden=false;this.open=false;this.attrs={};this.style={};this.events={};this.classes=new Set();this.classList={toggle:(c,v)=>v?this.classes.add(c):this.classes.delete(c),remove:c=>this.classes.delete(c)};this.clientWidth=1100;this.scrollTop=this.scrollLeft=0;}
  replaceChildren(...items){this.children=items;}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this[k];}
  addEventListener(k,f){this.events[k]=f;}
  showModal(){this.open=true;}
  close(){this.open=false;this.events.close?.();}
}
function harness(baseURI='https://example.test/BlairFamilyTree/'){
  const elements={}, images=[], timers=new Map();let time=0;
  const doc={baseURI,getElementById:id=>elements[id]??=(new Element())};
  class FakeImage extends Element {
    constructor(){super();images.push(this);this.complete=false;this.naturalWidth=0;}
    succeed(w=1600){this.complete=true;this.naturalWidth=w;this.onload?.();}
    fail(){this.complete=true;this.naturalWidth=0;this.onerror?.();}
  }
  const clock={setTimeout:f=>{timers.set(++time,f);return time;},clearTimeout:id=>timers.delete(id),requestAnimationFrame:f=>f()};
  const viewer=createArchiveViewer(doc,FakeImage,clock);
  return {el:doc.getElementById,images,timers,viewer,latest:()=>images.at(-1),click:id=>elements[id].onclick(),timeout:()=>Array.from(timers.values()).forEach(f=>f())};
}
const record={id:'tyson1881',title:'1881 marriage',kind:'Historical document',doc:true,image:'Records/Freida Moore Research/1881_Samuel_Tyson_Mattie_Rose_Marriage.jpg',preview:'assets/previews/tyson1881.jpg'};
const h=harness();
h.viewer.open(record);
assert.equal(h.el('archiveModal').open,true);
assert.match(h.el('archiveStatus').textContent,/Loading image preview/);
assert.equal(h.el('archiveEntry').hidden,true,'unmapped records must not show a generic jump button');
assert.equal(h.latest().src,'https://example.test/BlairFamilyTree/assets/previews/tyson1881.jpg');
assert.equal(h.el('archiveOpenOriginal').href,'https://example.test/BlairFamilyTree/Records/Freida%20Moore%20Research/1881_Samuel_Tyson_Mattie_Rose_Marriage.jpg');
assert.equal(h.el('archiveDownload').download,'1881_Samuel_Tyson_Mattie_Rose_Marriage.jpg');
h.latest().succeed();const preview=h.latest();
assert.equal(h.el('archiveModalBody').children[0],preview);
h.click('archiveZoom');
assert.equal(h.el('archiveModalBody').children[0],preview,'keep preview visible while original loads');
h.timeout();assert.equal(h.el('archiveRetry').hidden,false);assert.match(h.el('archiveStatus').textContent,/Still loading/);
h.latest().fail();assert.match(h.el('archiveStatus').textContent,/preview is still available/);
assert.equal(h.el('archiveModalBody').children[0],preview);
h.click('archiveRetry');assert.match(h.latest().src,/_retry=/);
h.latest().succeed(7188);
assert.ok(h.el('archiveModalBody').classes.has('zoomed'));
assert.equal(h.el('archiveModalBody').children[0].naturalWidth,7188);
h.click('archiveFit');assert.ok(!h.el('archiveModalBody').classes.has('zoomed'));
assert.equal(h.el('archiveRetry').hidden,true);
// Preview error falls back to the archived original, then offers retry on failure.
h.viewer.open(record);h.latest().fail();
assert.match(h.latest().src,/Records\/Freida%20Moore/);
h.latest().fail();assert.match(h.el('archiveStatus').textContent,/could not load/);
assert.equal(h.el('archiveRetry').hidden,false);
// Ignore obsolete results when switching documents, even if a queued handler fires.
h.viewer.open(record);
const stale=h.latest(), oldHandler=stale.onload;
const birth={...record,id:'birth319',title:'John Blair birth',image:'Images/birth319.jpg',preview:'assets/previews/birth319.jpg'};
h.viewer.open(birth);stale.naturalWidth=1400;oldHandler();
assert.equal(h.el('archiveModalBody').children.length,0);
assert.equal(h.el('archiveEntry').hidden,false);
h.latest().succeed();h.click('archiveEntry');h.latest().succeed(4560);
assert.equal(h.el('archiveModalBody').scrollTop,1810);
assert.equal(h.el('archiveModalBody').children[0].style.width,'2400px');
h.click('archiveClose');assert.equal(h.el('archiveModalBody').children.length,0);
assert.equal(h.timers.size,0);
// Offline relative paths with spaces, punctuation and Unicode remain valid.
const offline=harness('file:///Users/Shaun/Documents/BlairFamilyTree/index.html');
offline.viewer.open({...record,preview:null,image:'Records/Matthew Blair/Scan #1 — will.jpg'});
assert.equal(offline.latest().src,'file:///Users/Shaun/Documents/BlairFamilyTree/Records/Matthew%20Blair/Scan%20%231%20%E2%80%94%20will.jpg');
offline.latest().fail();offline.click('archiveRetry');assert.ok(!offline.latest().src.includes('?'));
offline.latest().succeed();assert.match(offline.el('archiveStatus').textContent,/Original image ready/);
assert.equal(archiveImageURL('Images/birth319.jpg','https://example.test/BlairFamilyTree/index.html'),'https://example.test/BlairFamilyTree/Images/birth319.jpg');
// Preview files must be genuine JPEGs and lighter than their originals.
const root=path.join(__dirname,'..');
const media=vm.runInNewContext(fs.readFileSync(path.join(root,'data/media.js'),'utf8')+'\nMEDIA');
for(const m of media){
  const original=path.join(root,m.image);
  assert.ok(fs.existsSync(original),m.image);
  if(m.preview){
    const previewPath=path.join(root,m.preview), bytes=fs.readFileSync(previewPath);
    assert.equal(bytes.subarray(0,2).toString('hex'),'ffd8');
    assert.ok(bytes.length<fs.statSync(original).size,m.id+' preview must be smaller');
  }
}
console.log('Passed archive viewer: preview/fallback, full-resolution, slow/error/retry, stale requests, entry zoom, original download links, offline and GitHub Pages paths.');
