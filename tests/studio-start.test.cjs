const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const dir=path.resolve(__dirname,'../docs');
test('three homepages route generic studio links through the style selector and product links directly to the editor',()=>{
 for(const page of ['index.html','en.html','da.html']){const full=fs.readFileSync(path.join(dir,page),'utf8'),html=full.split('<footer>')[0].split('</header>')[1];assert.equal((full.match(/&amp;vorlage=/g)||[]).length,157);assert.match(html,/href="studio-start\.html\?lang=/);assert.equal((html.match(/class="product-design" href="studio\.html\?lang=\w+&amp;produkt=/g)||[]).length,6)}
});
test('style selector renders 142 links, retains language and product, filters by category and offers blank designer',()=>{
 class El {constructor(){this.children=[];this.dataset={};this.style={};this.attrs={};this.value=''}append(...els){this.children.push(...els)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}}
 const ids=Object.fromEntries(['filterTitle','sortLabel','home','withPhoto','topic','nothing','reset','order','previewNote','photo','related','all','current','panel','total','empty','stylesTitle','selfStart','studioAccountLink','styleFilters','styleCards','styleProduct','styleSearch','stylePrice'].map(k=>[k,new El()]));
 ids.order.append(new El(),new El());
 const c=vm.createContext({matchMedia:()=>({matches:true}),history:{replaceState(){}},document:{getElementById:id=>ids[id],createElement:()=>new El()},studioLang:'da',productKeys:['tanktop','t-shirt','longsleeve','pullover','hoodie','poloshirt'],initialProduct:4,studioLocale:'da-DK',studioParams:new URLSearchParams(),tr:s=>s,encodeURIComponent});
 vm.runInContext(fs.readFileSync(path.join(dir,'studio-start.js'),'utf8'),c);assert.equal(ids.styleCards.children.length,142);assert.equal(ids.selfStart.href,'studio.html?lang=da&produkt=hoodie');
 const card=ids.styleCards.children.find(x=>x.children[1].textContent==='Herzportrait');assert.equal(card.href,'studio.html?lang=da&produkt=hoodie&vorlage=herzportrait');
 ids.styleFilters.children.find(x=>x.dataset.cat==='Haustiere').onclick();assert.equal(ids.styleCards.children.length,11);ids.styleProduct.value='tanktop';ids.styleProduct.onchange();assert.equal(ids.selfStart.href,'studio.html?lang=da&produkt=tanktop');assert.match(ids.stylePrice.textContent,/17,95/);
 assert.equal(ids.panel.open,false);assert.equal(ids.stylesTitle.textContent,'Haustiere');
 ids.photo.value='yes';ids.photo.onchange();assert.equal(ids.styleCards.children.length,10);
 ids.styleSearch.value='no-matches-123';ids.styleSearch.oninput();assert.equal(ids.empty.hidden,false);
 ids.reset.onclick();assert.equal(ids.styleCards.children.length,142);
 ids.order.value='new';ids.order.onchange();assert.match(ids.styleCards.children[0].href,/neon-beats$/);
 assert.ok(fs.statSync(path.join(dir,'studio-template-previews.webp')).size>1000);
});
test('main navigation dropdowns link all categories and all designs with matching language',()=>{
 const rows=JSON.parse(fs.readFileSync(path.join(dir,'studio-start.js'),'utf8').split('\n')[1].slice(18,-1));
 for(const page of fs.readdirSync(dir).filter(p=>/\.html$/.test(p)&&!['angebot.html','studio-admin.html'].includes(p))){
 const html=fs.readFileSync(path.join(dir,page),'utf8'),header=html.split('<header>')[1]?.split('</header>')[0]||'',lang=html.match(/<html lang="(\w+)"/)[1];
 assert.doesNotMatch(html.split('<footer')[1],/mj-prints|mj-catalog-menu|&amp;thema=/);
 if(!['index.html','da.html','en.html'].includes(page))continue;
 assert.ok(header.indexOf('#leistungen')<header.indexOf('id="anlaesse"')&&header.indexOf('id="designs"')<header.indexOf('#ueber-uns'));
 assert.match(header,/id="anlaesse"><summary>(Anlässe|Occasions|Anledninger)<\/summary>/);
 assert.match(header,/id="designs"><summary>Designs<\/summary>/);
 const topics=[...header.matchAll(/&amp;thema=([^"]+)/g)].map(m=>decodeURIComponent(m[1]));
 assert.deepEqual(new Set(topics),new Set(rows.map(r=>r[0])));
 for(const [,name] of rows){const slug=name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-');assert.ok(header.includes('studio.html?lang='+lang+'&amp;produkt=t-shirt&amp;vorlage='+slug+'"'),page+' '+name)}
 }
});
