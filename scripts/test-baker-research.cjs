/* Historical overlay regression: no network or package installation needed. */
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const context=vm.createContext({});
for(const source of ['people.js','sources.js','media.js','notable-relatives.js','baker-research.js'])vm.runInContext(fs.readFileSync(path.join(root,'data',source),'utf8'),context);
const data=JSON.parse(vm.runInContext('JSON.stringify({P,sources,MEDIA,K})',context));
assert.deepEqual(data.P.lydiab.parents,['davidbaker','elizabethweaver']);
assert.deepEqual(data.P.davidbaker.parents,['peterbaker','elizabethlentz']);
assert.equal(data.P.elizabethweaver.status,'probable');
assert.match(data.P.peterbaker.evidenceWarning,/conflict/i);
assert.deepEqual(data.P.peterbaker.parents,[]);
const records=data.MEDIA.filter(m=>m.id.startsWith('baker'));
assert.equal(records.length,10);
for(const m of records){assert.ok(fs.existsSync(path.join(root,m.image)));assert.ok(fs.existsSync(path.join(root,m.preview)));assert.ok(data.sources[m.source]);}
assert.equal(data.K.find(k=>k.id==='notable_jwbow').documentedDirect,true);
const {layoutPedigree}=require('../assets/pedigree.js');
const layout=layoutPedigree(data.P,'lydiab',2,()=>true);
for(const id of ['davidbaker','elizabethweaver','peterbaker','elizabethlentz'])assert.ok(layout.positions[id]);
assert.match(fs.readFileSync(path.join(root,'Freida_Moore_Research_Addendum.html'),'utf8'),/id="baker-tree"/);
assert.match(fs.readFileSync(path.join(root,'Source_Catalog.html'),'utf8'),/data\/baker-research\.js/);
console.log('Passed Baker historical overlay, evidence qualifications, four ancestry placements, ten original scans/previews, and notable ancestor.');
