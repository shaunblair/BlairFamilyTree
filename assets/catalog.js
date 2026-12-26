// Source catalog is rendered from the same records used by the interactive tree.
const catalog = document.getElementById("catalog");
const searchInput = document.getElementById("q");
const localOnly = document.getElementById("local");
const entries = Object.entries(sources);
const local = (s) => Boolean(s.local_path && !s.local_path.startsWith("Source_Catalog.html#"));
document.getElementById("summary").textContent =
  entries.length + " source entries · " + entries.filter(([,s])=>local(s)).length +
  " entries have a locally saved document, image, archive packet, or research note. Other entries preserve citation and research description, not a downloaded original. Original source addresses are retained for provenance.";
const add = (parent, tag, content, cls) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.textContent = content || "";
  parent.append(e);
  return e;
};
for (const [id, s] of entries) {
  const a=document.createElement("article");
  a.id=id; a.dataset.saved=local(s)?"1":"0";
  add(a,"div",s.offline_status+" · "+(s.type||""),"status"+(local(s)?"":" missing"));
  add(a,"h3",s.title);add(a,"p",s.detail);
  if(local(s)){
    const link=add(add(a,"p",""),"a","Open saved file or record");
    link.href=s.local_path;
  }
  if(s.url)add(a,"div","Original source address: "+s.url,"url");
  catalog.append(a);
}
function filter(){
  const query=searchInput.value.toLowerCase();
  for(const a of catalog.querySelectorAll("article")){
    a.classList.toggle("hidden",!a.textContent.toLowerCase().includes(query)||(localOnly.checked&&a.dataset.saved!=="1"));
  }
}
searchInput.addEventListener("input",filter);localOnly.addEventListener("change",filter);
if(location.hash){
  try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch {}
}
