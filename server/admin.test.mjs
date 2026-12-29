import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createShop} from './shop.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),origin='http://localhost:8080',password='private-test-password-'.repeat(3);
const jpeg='data:image/jpeg;base64,/9j/2Q==';
const sample=(revision=0)=>({submissionId:randomUUID(),previews:[jpeg],format:'mj-print-quote-v2',consent:true,customer:{name:'Beispielkunde',email:'kunde@example.invalid',company:'',delivery:'pickup',destination:'',payment:'undecided',note:''},items:[{product:1,catalogRevision:revision,color:0,qty:{M:2},objects:{front:[],back:[],left:[],right:[]}}]});
test('admin session, persistent catalog and protected order workflow',async()=>{
 const data=await fs.mkdtemp(path.join(root,'data-test-'));let app,base,cookie='',mails=[],clock=Date.now();
 const start=async()=>{const s=createShop({env:{DATA_DIR:data,PUBLIC_ORIGIN:origin,ADMIN_TOKEN:password,QUOTES_ENABLED:'true'},clock:()=>clock,sendQuoteMail:async m=>mails.push(m)});app=s.app;await s.dataReady;await new Promise(r=>app.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+app.address().port};
 const stop=async()=>{if(app?.listening)await new Promise(r=>app.close(r))};
 const call=async(route,body,options={})=>{
  const res=await fetch(base+'/api/studio/'+route,{method:body===undefined?'GET':'POST',headers:{...(cookie?{Cookie:cookie}:{}),...(body===undefined?{}:{'Content-Type':'application/json',Origin:origin,'X-MJ-Admin':'1','X-MJ-Quote':'1'}),...options},...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:res.status,data:await res.json(),cookie:res.headers.get('set-cookie')}
 };
 const login=async()=>{const response=await call('admin/login',{password});assert.equal(response.status,200);assert.match(response.cookie,/HttpOnly/);assert.match(response.cookie,/SameSite=Strict/);cookie=response.cookie.split(';')[0]};
 const get=async p=>{const r=await fetch(base+p);return {status:r.status,text:await r.text(),headers:r.headers}};
 try{
  await start();assert.match((await get('/admin')).text,/Shop-Verwaltung/);
  assert.equal((await call('admin/list')).status,401);
  assert.equal((await call('admin/catalog')).status,401);
  assert.equal((await call('admin/login',{password},{Origin:'https://wrong.invalid'})).status,403);
  assert.equal((await call('admin/login',{password:'incorrect'})).status,401);
  await login();assert.equal((await call('admin/session')).data.authenticated,true);
  const initial=(await call('admin/catalog')).data.products;assert.equal(initial.length,6);assert.equal(initial[1].priceCents,1795);
  const old=sample();assert.equal((await call('quotes',old)).status,201);
  const image='data:image/webp;base64,'+(await fs.readFile(path.join(root,'../docs/logo-neu.webp'))).toString('base64');
  const change={...initial[1],names:{de:'Premium-Shirt <&> $&',en:'Premium shirt',da:'Premium trøje'},descriptions:{de:'Individueller Druck',en:'Custom print',da:'Individuelt tryk'},priceCents:2590,imageData:image};
  assert.equal((await call('admin/catalog',change,{'X-MJ-Admin':'0'})).status,403);
  assert.equal((await call('admin/catalog',{...change,imageData:'data:image/svg+xml;base64,AAAA'})).status,400);
  const result=await call('admin/catalog',change);assert.equal(result.status,200,JSON.stringify(result.data));const p=result.data.product;
  assert.equal(p.revision,1);assert.equal(p.priceCents,2590);assert.match(p.imageUrl,/^catalog-images\/[a-f0-9]{64}\.webp$/);
  const img=await fetch(base+'/'+p.imageUrl);assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/webp');assert.equal((await img.arrayBuffer()).byteLength,Buffer.from(image.slice(23),'base64').length);
  assert.equal((await call('admin/catalog',change)).status,409);
  const de=(await get('/')).text,en=(await get('/en.html')).text,da=(await get('/da.html')).text;
  assert.match(de,/Premium-Shirt &lt;&amp;&gt; \$&amp;/);assert.match(de,/25,90/);assert.match(en,/Premium shirt/);assert.match(da,/Premium trøje/);assert.ok(de.includes(p.imageUrl));assert.equal(de.includes('Premium-Shirt <&>'),false);
  const studio=(await get('/studio.html')).text,embedded=JSON.parse(studio.match(/<script id="mj-catalog" type="application\/json">(.*?)<\/script>/)[1]);assert.equal(embedded[1].names.de,change.names.de);
  assert.equal((await call('quotes',sample())).status,409);
  const current=sample(1);assert.equal((await call('quotes',current)).status,201);
  const records=(await call('admin/list')).data;assert.equal(records.counts.all,2);assert.equal(records.counts.new,2);
  assert.equal(records.quotes.find(r=>r.id===old.submissionId).items[0].product,'T-Shirt');assert.equal(records.quotes.find(r=>r.id===old.submissionId).estimateCents,3590);
  assert.equal(records.quotes.find(r=>r.id===current.submissionId).items[0].product,change.names.de);assert.equal(records.quotes.find(r=>r.id===current.submissionId).estimateCents,5180);
  assert.match(mails[1].text,/Premium-Shirt/);
  assert.equal((await call('admin/detail',{id:current.submissionId})).data.previews[0],jpeg);
  const flow=await call('admin/workflow',{id:current.submissionId,workflow:'in_progress',internalNote:'Druck prüfen'});assert.equal(flow.status,200);assert.equal(flow.data.workflow,'in_progress');assert.equal(flow.data.state,'requested');assert.equal(flow.data.paid,null);
  assert.equal((await call('admin/list?filter=active&q=beispiel')).data.total,1);
  assert.equal((await call('admin/workflow',{id:current.submissionId,workflow:'paid',internalNote:''})).status,400);
  const hidden=await call('admin/catalog',{...p,active:false});assert.equal(hidden.status,200);assert.doesNotMatch((await get('/')).text,/Premium-Shirt/);
  assert.equal((await call('quotes',sample(2))).status,409);
  assert.equal((await call('quotes',old)).status,200); // retry of already stored request remains idempotent
  assert.equal((await call('admin/logout',{})).status,200);assert.equal((await call('admin/list')).status,401);cookie='';
  await login();clock+=31*60000;assert.equal((await call('admin/list')).status,401);cookie='';
  await stop();await start();await login();const saved=(await call('admin/catalog')).data.products[1];assert.equal(saved.active,false);assert.equal(saved.revision,2);assert.equal(saved.imageUrl,p.imageUrl);
  const savedOrder=(await call('admin/detail',{id:current.submissionId})).data;assert.equal(savedOrder.workflow,'in_progress');assert.equal(savedOrder.internalNote,'Druck prüfen');assert.equal(savedOrder.estimateCents,5180);
  const reset=await call('admin/catalog',{...saved,active:true,removeImage:true});assert.equal(reset.status,200);assert.equal(reset.data.product.imageUrl,null);assert.equal((await get('/'+p.imageUrl)).status,404);
 }finally{await stop();await fs.rm(data,{recursive:true,force:true})}
});
