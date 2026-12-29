const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const dir=path.join(__dirname,'../docs'),html=fs.readFileSync(path.join(dir,'studio-admin.html'),'utf8'),source=fs.readFileSync(path.join(dir,'studio-admin.js'),'utf8');
test('admin page includes all referenced controls and forbids indexing',()=>{
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const [,id] of source.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.has(id),'missing #'+id);
 for(const l of ['De','En','Da'])for(const field of ['productName','productDesc'])assert.ok(ids.has(field+l));assert.match(html,/noindex,nofollow/);
});
test('static preview does not accept administrator passwords',async()=>{
 const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,{textContent:'',disabled:true,hidden:false,addEventListener(){}});return elements.get(id)};
 vm.runInNewContext(source,{document:{getElementById:get},fetch:async()=>({headers:{get:()=> 'text/html'},ok:false}),URLSearchParams});
 await new Promise(setImmediate);assert.equal(get('adminToken').disabled,true);assert.equal(get('loginButton').disabled,true);assert.match(get('loginStatus').textContent,/GitHub-Vorschau/);
});
test('admin UI logs in, loads orders, edits a product and logs out without browser storage',async()=>{
 const elements=new Map(),calls=[];
 const make=()=>({textContent:'',value:'',checked:false,hidden:false,disabled:false,children:[],style:{},classList:{toggle(){}},addEventListener(){},removeAttribute(){},setAttribute(){},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a}});
 const get=id=>{if(!elements.has(id))elements.set(id,make());return elements.get(id)};
 const products=Array.from({length:6},(_,id)=>({id,revision:0,active:true,names:{de:'Textil '+id,en:'Garment '+id,da:'Tekstil '+id},descriptions:{de:'Beschreibung',en:'Description',da:'Beskrivelse'},priceCents:1795,imageUrl:null}));
 const ctx={document:{getElementById:get,createElement:make},URLSearchParams,confirm:()=>true,matchMedia:()=>({matches:false}),fetch:async(url,opt)=>{
 const route=url.split('admin/')[1],body=opt.body?JSON.parse(opt.body):undefined;calls.push({route,body});
 let data;if(route==='session')data={configured:true,authenticated:false};else if(route==='login')data={authenticated:true};else if(route.startsWith('list?'))data={quotes:[],total:0,page:1,pages:1,counts:{all:0,new:0,active:0,paid:0}};else if(route==='catalog')data=body?{product:{...products[body.id],...body,revision:1}}:{products};else if(route==='logout')data={authenticated:false};else throw Error('unexpected '+route);
 return {ok:true,headers:{get:()=> 'application/json'},json:async()=>data}
 }};
 vm.runInNewContext(source,ctx);await new Promise(setImmediate);assert.equal(get('loginButton').disabled,false);
 get('adminToken').value='example-password';await get('loginForm').onsubmit({preventDefault(){}});await new Promise(setImmediate);assert.equal(get('dashboard').hidden,false);assert.equal(get('adminToken').value,'');
 get('navCatalog').onclick();await new Promise(setImmediate);assert.equal(get('catalogList').children.length,6);assert.equal(get('productNameDe').value,'Textil 0');
 get('productNameDe').value='Neue Ware';get('productPrice').value='22,90';await get('productForm').onsubmit({preventDefault(){}});
 const saved=calls.find(x=>x.route==='catalog'&&x.body);assert.equal(saved.body.priceCents,2290);assert.equal(saved.body.names.de,'Neue Ware');assert.match(get('adminStatus').textContent,/gespeichert/);
 await get('logout').onclick();assert.equal(get('dashboard').hidden,true);assert.equal(get('loginPanel').hidden,false);
});
