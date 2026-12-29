const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const dir=path.resolve(__dirname,'../docs');
test('three homepages route generic studio links through the style selector and product links directly to the editor',()=>{
 for(const page of ['index.html','en.html','da.html']){const full=fs.readFileSync(path.join(dir,page),'utf8'),html=full.split('<footer>')[0];assert.equal((full.match(/&amp;vorlage=/g)||[]).length,139);assert.match(html,/href="studio-start\.html\?lang=/);assert.equal((html.match(/href="studio\.html\?lang=\w+&amp;produkt=/g)||[]).length,6)}
});
test('style selector renders 133 links, retains language and product, filters by category and offers blank designer',()=>{
 class El {constructor(){this.children=[];this.dataset={};this.style={};this.attrs={};this.value=''}append(...els){this.children.push(...els)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
 const ids=Object.fromEntries(['selfStart','studioAccountLink','styleFilters','styleCards','styleProduct','styleSearch','stylePrice'].map(k=>[k,new El()]));
 const c=vm.createContext({document:{getElementById:id=>ids[id],createElement:()=>new El()},studioLang:'da',productKeys:['tanktop','t-shirt','longsleeve','pullover','hoodie','poloshirt'],initialProduct:4,studioLocale:'da-DK',studioParams:new URLSearchParams(),tr:s=>s,encodeURIComponent});
 vm.runInContext(fs.readFileSync(path.join(dir,'studio-start.js'),'utf8'),c);assert.equal(ids.styleCards.children.length,133);assert.equal(ids.selfStart.href,'studio.html?lang=da&produkt=hoodie');
 const card=ids.styleCards.children.find(x=>x.children[1].textContent==='Herzportrait');assert.equal(card.href,'studio.html?lang=da&produkt=hoodie&vorlage=herzportrait');
 ids.styleFilters.children.find(x=>x.dataset.cat==='Haustiere').onclick();assert.equal(ids.styleCards.children.length,10);ids.styleProduct.value='tanktop';ids.styleProduct.onchange();assert.equal(ids.selfStart.href,'studio.html?lang=da&produkt=tanktop');assert.match(ids.stylePrice.textContent,/17,95/);
 assert.ok(fs.statSync(path.join(dir,'studio-template-previews.webp')).size>1000);
});
