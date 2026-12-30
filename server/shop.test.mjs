import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHmac,randomUUID} from 'node:crypto';
import {createShop,validateQuote,estimate,describeItems} from './shop.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const jpeg='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==';
const sample=()=>({submissionId:randomUUID(),previews:[jpeg],format:'mj-print-quote-v2',consent:true,customer:{name:'Beispielkunde',email:'kunde@example.invalid',company:'',delivery:'pickup',destination:'',payment:'undecided',note:''},items:[{product:1,color:0,qty:{M:2},objects:{front:[{type:'text',x:.5,y:.5,scale:.6,rotation:0,opacity:1,flip:false,color:'#ffffff',text:'TEAM',font:'Arial',weight:'bold'}],back:[],left:[],right:[]}}]});
test('studio font and arc survive validation',()=>{
 const raw=sample(),o=raw.items[0].objects.front[0];o.font='Pacifico';o.bend=-120;
 const saved=validateQuote(raw).items[0].objects.front[0];assert.equal(saved.font,'Pacifico');assert.equal(saved.bend,-120);
 o.bend=190;assert.throws(()=>validateQuote(raw));o.bend=0;o.font='missing';assert.equal(validateQuote(raw).items[0].objects.front[0].font,'Arial')
});
test('server validates cart without trusting client price and disallows invalid data',()=>{
 const raw=sample();raw.items[0].price=1;const q=validateQuote(raw);assert.equal(estimate(q.items),3590);assert.equal(q.items[0].price,undefined);
 assert.throws(()=>validateQuote({...raw,consent:false}));raw.items[0].qty.M=-1;assert.throws(()=>validateQuote(raw));
 const image=sample();image.items[0].objects.front=[{type:'image',src:'https://remote.invalid',x:.5,y:.5,scale:.5,rotation:0,opacity:1}];assert.throws(()=>validateQuote(image))
});
test('free placement keeps coordinate version and tiny designs on tank top side views',()=>{
 const raw=sample();const p=raw.items[0];p.product=0;p.layout='free-v1';p.objects.left=[{...p.objects.front[0],x:.12,y:.9,scale:.005}];
 const validated=validateQuote(raw).items[0];assert.equal(validated.layout,'free-v1');assert.equal(validated.objects.left[0].x,.12);assert.equal(validated.objects.left[0].scale,.005);
 p.layout='unknown';assert.throws(()=>validateQuote(raw));delete p.layout;assert.throws(()=>validateQuote(raw));
});
test('no configuration means no quotes or payment providers',async()=>{const dir=await fs.mkdtemp(path.join(root,'data-test-'));try{const s=createShop({env:{DATA_DIR:dir}});await s.dataReady;assert.equal(s.quotes,false);assert.deepEqual(s.providers,{stripe:false,paypal:false})}finally{await fs.rm(dir,{recursive:true,force:true})}});
test('full quote, admin approval, Stripe and PayPal workflows with simulated providers',async()=>{
 const data=await fs.mkdtemp(path.join(root,'data-test-'));const token='a'.repeat(46);
 let stripeSession,ppOrder,captureCount=0,stripeCreates=0,ppCreates=0;
 const pretend=async(url,opt)=>{
 const send=j=>new Response(JSON.stringify(j),{headers:{'Content-Type':'application/json'}});
 if(url.includes('stripe.com/v1/checkout/sessions')&&opt.method==='POST'){
  stripeCreates++;const f=new URLSearchParams(opt.body);assert.equal(f.get('line_items[0][price_data][unit_amount]'),'4590');const id=f.get('client_reference_id');
  assert.equal(opt.headers['Stripe-Version'],'2026-03-25.dahlia');
  for(const [k,v] of Object.entries({mode:'payment',ui_mode:'form',billing_address_collection:'auto','phone_number_collection[enabled]':'false','automatic_tax[enabled]':'false',submit_type:'auto',integration_identifier:'custom_embedded_web_0001',return_url:'http://localhost:8080/angebot.html?return=stripe&id='+id}))assert.equal(f.get(k),v);
  for(const k of ['payment_method_types[0]','automatic_payment_methods','payment_method_collection','success_url','cancel_url'])assert.equal(f.has(k),false);
  stripeSession={id:'cs_test_fake_demo',client_reference_id:id,metadata:{quote_id:id},amount_total:4590,currency:'eur',status:'open',payment_status:'unpaid',livemode:false,client_secret:'cs_test_fake_demo_secret_fake'};return send(stripeSession)
 }
 if(url.includes('stripe.com/v1/checkout/sessions/')&&opt.method==='GET')return send(stripeSession);
 if(url.includes('paypal.com/v1/oauth2/token'))return send({access_token:'sandbox-fake'});
 if(url.endsWith('/v2/checkout/orders')&&opt.method==='POST'){ppCreates++;const j=JSON.parse(opt.body),p=j.purchase_units[0];assert.equal(p.amount.value,'52.90');ppOrder={id:'FAKEORDER123',status:'CREATED',purchase_units:[p],links:[{rel:'payer-action',href:'https://www.sandbox.paypal.com/checkoutnow?token=FAKEORDER123'}]};return send(ppOrder)}
 if(url.endsWith('/capture')){captureCount++;ppOrder.status='COMPLETED';ppOrder.purchase_units[0].payments={captures:[{id:'CAP123',status:'COMPLETED',amount:{currency_code:'EUR',value:'52.90'}}]};return send(ppOrder)}
 if(url.endsWith('/FAKEORDER123'))return send(ppOrder);
 throw Error('unexpected provider '+url)
 };
 const {app,dataReady}=createShop({env:{DATA_DIR:data,PUBLIC_ORIGIN:'http://localhost:8080',ADMIN_TOKEN:token,QUOTES_ENABLED:'true',PAYMENTS_ENABLED:'true',ORDER_PAYMENT_POLICY:'online',PAYMENT_MODE:'sandbox',STRIPE_SECRET_KEY:'rk_test_fake',STRIPE_PUBLISHABLE_KEY:'pk_test_fake',STRIPE_WEBHOOK_SECRET:'whsec_fake',PAYPAL_CLIENT_ID:'fake',PAYPAL_CLIENT_SECRET:'fake'},fetchImpl:pretend,sendQuoteMail:async()=>{}});
 await dataReady;
 try{
  await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve)});
  const base='http://127.0.0.1:'+app.address().port+'/api/studio/';
  const call=async(route,body,admin=false)=>{const res=await fetch(base+route,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json','Origin':'http://localhost:8080','X-MJ-Quote':'1'}:{}),...(admin?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});return [res.status,await res.json()]};
  assert.equal((await call('admin/list'))[0],401);assert.equal((await call('config'))[1].quotes,true);
  async function create(total){
   const [status,out]=await call('quotes',sample());assert.equal(status,201);
   const [,list]=await call('admin/list',undefined,true),r=list.quotes.find(q=>q.reference===out.reference);assert.ok(r);
   const [st,offer]=await call('admin/offer',{id:r.id,totalCents:total,summary:'Bestätigte T-Shirts mit Aufdruck',delivery:'Bestätigte Abholung',expiresDays:7,confirmed:true},true);assert.equal(st,200);
   const f=new URLSearchParams(new URL(offer.url).hash.slice(1));return {id:f.get('id'),token:f.get('token')}
  }
  const q=await create(4590);
  assert.equal((await call('offer',{...q,token:'incorrect'}))[0],404);
  assert.equal((await call('offer',q))[1].offer.totalCents,4590);
  assert.equal((await call('start-payment',{...q,provider:'stripe',accepted:false}))[0],400);
  const [start,url]=await call('start-payment',{...q,provider:'stripe',accepted:true,totalCents:1});assert.equal(start,200);assert.equal(url.client_secret,'cs_test_fake_demo_secret_fake');assert.equal(url.publishable_key,'pk_test_fake');assert.equal(url.url,undefined);assert.equal((await fs.readFile(path.join(data,q.id+'.json'),'utf8')).includes(url.client_secret),false);
  assert.equal((await call('start-payment',{...q,provider:'paypal',accepted:true}))[0],409);
  assert.equal((await call('start-payment',{...q,provider:'stripe',accepted:true}))[0],200);assert.equal(stripeCreates,1);
  assert.equal((await call('confirm-payment',q))[1].paid,false);
  stripeSession.status='complete';stripeSession.payment_status='unpaid';stripeSession.payment_intent='pi_fake';
  const event=JSON.stringify({type:'checkout.session.completed',data:{object:stripeSession}}),ts=Math.floor(Date.now()/1000),sig=createHmac('sha256','whsec_fake').update(ts+'.'+event).digest('hex');
  let hook=await fetch(base+'stripe-webhook',{method:'POST',headers:{'Stripe-Signature':'t='+ts+',v1=invalid'},body:event});assert.equal(hook.status,400);
  hook=await fetch(base+'stripe-webhook',{method:'POST',headers:{'Stripe-Signature':'t='+ts+',v1='+sig},body:event});assert.equal(hook.status,200);
  const pending=(await call('offer',q))[1];assert.equal(pending.paid,false);assert.equal(pending.paymentState,'pending');assert.equal(pending.providers.stripe,false);
  assert.equal((await call('start-payment',{...q,provider:'stripe',accepted:true}))[0],409);
  stripeSession.payment_status='paid';
  const event2=JSON.stringify({type:'checkout.session.async_payment_succeeded',data:{object:stripeSession}}),sig2=createHmac('sha256','whsec_fake').update(ts+'.'+event2).digest('hex');
  hook=await fetch(base+'stripe-webhook',{method:'POST',headers:{'Stripe-Signature':'t='+ts+',v1='+sig2},body:event2});assert.equal(hook.status,200);
  assert.equal((await call('offer',q))[1].paid,true);assert.equal(JSON.parse(await fs.readFile(path.join(data,q.id+'.json'),'utf8')).paid.mode,'sandbox');
  assert.equal((await call('start-payment',{...q,provider:'stripe',accepted:true}))[0],409);
  const q2=await create(5290);assert.equal((await call('start-payment',{...q2,provider:'paypal',accepted:true}))[0],200);
  assert.equal((await call('confirm-payment',{...q2,capture:true}))[1].paid,false);assert.equal(captureCount,0);
  ppOrder.status='APPROVED';assert.equal((await call('confirm-payment',{...q2,capture:true}))[1].paid,true);
  assert.equal((await call('confirm-payment',{...q2,capture:true}))[1].paid,true);assert.equal(captureCount,1);assert.equal(ppCreates,1);
  assert.equal((await call('admin/list',undefined,true))[1].quotes.filter(x=>x.state==='paid').length,2)
 }finally{if(app.listening)await new Promise(r=>app.close(r));await fs.rm(data,{recursive:true,force:true})}
});
test('direct enquiry email: fixed recipient, customer reply address, complete original and four-view image attachment; retry deduplicated',async()=>{
 const data=await fs.mkdtemp(path.join(root,'data-test-'));let mails=[],fail=false;
 const origin='http://localhost:8080',token='a'.repeat(46);
 const {app,dataReady}=createShop({env:{DATA_DIR:data,PUBLIC_ORIGIN:origin,ADMIN_TOKEN:token,QUOTES_ENABLED:'true'},sendQuoteMail:async m=>{mails.push(m);if(fail)throw Error('SMTP failed')}});
 await dataReady;
 try{
  await new Promise(r=>app.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+app.address().port+'/api/studio/';
  const call=async(body,headers={})=>{const res=await fetch(base+'quotes',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,'X-MJ-Quote':'1',...headers},body:JSON.stringify(body)});return [res.status,await res.json()]};
  const q=sample();q.customer.phone='0123456';q.customer.company='Beispiel GmbH';q.customer.note='Bitte bis Freitag';q.customer.recipient='evil@example.invalid';
  const original='data:image/png;base64,iVBORw0KGgo=';q.items[0].objects.back=[{type:'image',src:original,name:'Logo.png',aspect:1,pixelWidth:100,pixelHeight:100,x:.5,y:.5,scale:.5,heightScale:.3,imageShape:'triangle',imageFit:'cover',cropX:.7,cropY:.5,cropZoom:2,rotation:0,opacity:1}];
  assert.equal((await call(q,{Origin:'https://wrong.invalid'}))[0],403);
  const [status,out]=await call(q);assert.equal(status,201);assert.equal(out.emailSent,true);assert.equal(mails.length,1);
  const mail=mails[0];assert.equal(mail.to.address,'info@mj-print.de');assert.equal(mail.replyTo.address,q.customer.email);assert.match(mail.text,/Beispiel GmbH/);assert.match(mail.text,/0123456/);assert.match(mail.text,/Bitte bis Freitag/);assert.match(mail.text,/T-Shirt.*Schwarz.*2 Stück/);assert.match(mail.text,/Hinten/);assert.equal(mail.attachments.length,2);
  const savedImage=JSON.parse(mail.attachments[0].content).items[0].objects.back[0];assert.equal(savedImage.src,original);assert.equal(savedImage.heightScale,.3);assert.equal(savedImage.imageShape,'triangle');assert.equal(savedImage.cropX,.7);assert.equal(savedImage.cropZoom,2);assert.equal(mail.attachments[1].content.toString('base64'),jpeg.split(',')[1]);
  assert.equal((await call(q))[0],200);assert.equal(mails.length,1);
  assert.equal((await call({...q,customer:{...q.customer,name:'Anders'}}))[0],409);
  const invalid=sample();invalid.previews=['data:image/jpeg;base64,abcd'];assert.equal((await call(invalid))[0],400);
  const injected=sample();injected.customer.email='a@example.invalid,b@example.invalid';assert.equal((await call(injected))[0],400);
  fail=true;const bad=sample(),[badStatus,badOut]=await call(bad);assert.equal(badStatus,502);assert.equal(badOut.emailSent,false);assert.equal(badOut.saved,true);assert.equal(mails.length,2);
  assert.equal((await call(bad))[0],502);assert.equal(mails.length,2);
  const list=await fetch(base+'admin/list',{headers:{Authorization:'Bearer '+token}}).then(r=>r.json());assert.equal(list.quotes.find(r=>r.reference===badOut.reference).emailStatus,'failed');assert.equal(list.quotes.find(r=>r.reference===out.reference).emailStatus,'sent');
 }finally{if(app.listening)await new Promise(r=>app.close(r));await fs.rm(data,{recursive:true,force:true})}
});
test('image edit metadata survives quote validation and original image remains unchanged',()=>{
 const raw=sample();raw.items[0].layout='free-v1';
 const image={type:'image',src:'data:image/png;base64,iVBORw0KGgo=',name:'logo.png',aspect:2,pixelWidth:1600,pixelHeight:800,x:.5,y:.5,scale:.4,heightScale:.28,rotation:22,opacity:.8,flip:true,imageShape:'triangle',imageFit:'cover',cropX:.7,cropY:.2,cropZoom:2,lockRatio:true};
 raw.items[0].objects.front=[image];const o=validateQuote(raw).items[0].objects.front[0];
 for(const key of ['src','scale','heightScale','imageShape','imageFit','cropX','cropY','cropZoom','lockRatio','rotation','flip'])assert.equal(o[key],image[key]);
 for(const [key,value] of [['heightScale',0],['heightScale',2],['imageShape','unknown'],['imageFit','bad'],['cropX',2],['cropY',-1],['cropZoom',5],['lockRatio','true'],['imageShape','circle']]){
  raw.items[0].objects.front=[{...image,[key]:value}];assert.throws(()=>validateQuote(raw),undefined,key);
 }
 const photoFrame={art:7,kind:'rect',box:[152,135,214,199,-8.1]};
 raw.items[0].objects.front=[{...image,photoFrame}];
 assert.deepEqual(validateQuote(raw).items[0].objects.front[0].photoFrame.box,photoFrame.box);
 for(const invalid of [{art:-1},{kind:'free',points:[-2,0]},{box:[1,1,0,0,0]},{kind:'invalid'}]){
  raw.items[0].objects.front=[{...image,photoFrame:{...photoFrame,...invalid}}];assert.throws(()=>validateQuote(raw));
 }
 raw.items[0].objects.front=[{...image,imageShape:'paw'}];assert.equal(validateQuote(raw).items[0].objects.front[0].imageShape,'paw');
 raw.items[0].objects.front=[{...image,imageShape:'circle',heightScale:.4}];assert.equal(validateQuote(raw).items[0].objects.front[0].imageShape,'circle');
});
test('five standard textile colours; MOQ of 10 across sizes and designs for a special colour and textile type',()=>{
 const raw=sample(),item=raw.items[0];
 for(const color of [0,1,7,9,5]){item.color=color;item.qty={M:1};delete item.specialColor;assert.equal(validateQuote(raw).items[0].color,color)}
 item.color=2;item.specialColor='Flieder';item.qty={M:4,L:5};assert.throws(()=>validateQuote(raw),/Mindestabnahme 10/);
 item.qty.L=6;let q=validateQuote(raw);assert.equal(q.items[0].specialColor,'Flieder');assert.equal(describeItems(q.items)[0].color,'Flieder (Sonderfarbe auf Anfrage)');
 item.qty={M:5};raw.items.push({...item,qty:{L:5},specialColor:' flieder '});q=validateQuote(raw);assert.equal(q.items.length,2);
 raw.items[1].specialColor='Gelb';assert.throws(()=>validateQuote(raw),/Mindestabnahme/);
 raw.items[1].specialColor='Flieder';raw.items[1].product=2;assert.throws(()=>validateQuote(raw),/Mindestabnahme/);
 raw.items=[{...item,color:12,qty:{M:10}}];delete raw.items[0].specialColor;assert.equal(validateQuote(raw).items[0].specialColor,'Gelb');
 raw.items[0].specialColor='';assert.throws(()=>validateQuote(raw),/Sonderfarbe angeben/);
});

test('sandbox and live cannot share a persistent data directory; restricted keys supported',async()=>{
 const data=await fs.mkdtemp(path.join(root,'data-test-'));let first,second,third;
 try{
  first=createShop({env:{DATA_DIR:data,PAYMENT_MODE:'sandbox',ADMIN_TOKEN:'b'.repeat(48),QUOTES_ENABLED:'true',PAYMENTS_ENABLED:'true',ORDER_PAYMENT_POLICY:'online',STRIPE_SECRET_KEY:'rk_test_example',STRIPE_PUBLISHABLE_KEY:'pk_test_example',STRIPE_WEBHOOK_SECRET:'whsec_example'},sendQuoteMail:async()=>{}});
  await first.dataReady;assert.equal(first.providers.stripe,true);
  assert.equal(JSON.parse(await fs.readFile(path.join(data,'payment-environment.json'),'utf8')).mode,'sandbox');
  second=createShop({env:{DATA_DIR:data,PUBLIC_ORIGIN:'https://mj-print.de',PAYMENT_MODE:'live'}});
  await assert.rejects(second.dataReady,/anderen Zahlungsumgebung/);
  const marker=JSON.parse(await fs.readFile(path.join(data,'payment-environment.json'),'utf8'));assert.equal(marker.mode,'sandbox');
  const other=path.join(data,'live');third=createShop({env:{DATA_DIR:other,PUBLIC_ORIGIN:'https://mj-print.de',PAYMENT_MODE:'live',ADMIN_TOKEN:'b'.repeat(48),QUOTES_ENABLED:'true',PAYMENTS_ENABLED:'true',ORDER_PAYMENT_POLICY:'online',LIVE_PAYMENTS_CONFIRMED:'true',STRIPE_SECRET_KEY:'rk_live_example',STRIPE_PUBLISHABLE_KEY:'pk_live_example',STRIPE_WEBHOOK_SECRET:'whsec_example'},sendQuoteMail:async()=>{}});
  await third.dataReady;assert.equal(third.providers.stripe,true);
  assert.equal(JSON.parse(await fs.readFile(path.join(other,'payment-environment.json'),'utf8')).mode,'live');
 }finally{await fs.rm(data,{recursive:true,force:true})}
});

test('manual approval, individual original downloads, invoice, and bank receipt; online providers stay locked',async()=>{
 const data=await fs.mkdtemp(path.join(root,'data-test-')),admin='z'.repeat(48),origin='http://localhost:8080',mails=[];
 const {app,dataReady,providers}=createShop({env:{DATA_DIR:data,PUBLIC_ORIGIN:origin,ADMIN_TOKEN:admin,QUOTES_ENABLED:'true',PAYMENTS_ENABLED:'true',STRIPE_SECRET_KEY:'rk_test_fake',STRIPE_PUBLISHABLE_KEY:'pk_test_fake',STRIPE_WEBHOOK_SECRET:'whsec_fake',PAYPAL_CLIENT_ID:'fake',PAYPAL_CLIENT_SECRET:'fake'},fetchImpl:async()=>{throw Error('payment provider must never be reached')},sendQuoteMail:async m=>mails.push(m)});
 await dataReady;assert.deepEqual(providers,{stripe:false,paypal:false});
 try{
  await new Promise(r=>app.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+app.address().port+'/api/studio/';
  const call=async(route,body,auth=false)=>{const res=await fetch(base+route,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json',Origin:origin,'X-MJ-Quote':'1'}:{}),...(auth?{Authorization:'Bearer '+admin}:{})},...(body?{body:JSON.stringify(body)}:{})});return [res.status,await res.json()]};
  const q=sample(),id=q.submissionId,src=jpeg;
  q.customer.payment='prepayment';const o={type:'image',src,name:'Original logo.jpeg',aspect:1,pixelWidth:2,pixelHeight:2,x:.5,y:.5,scale:.4,rotation:22,opacity:.8};
  q.items[0].objects.front.push(o);const editedSrc='data:image/png;base64,iVBORw0KGgo=';q.items[0].objects.back.push({...o,name:'Zweites Motiv.jpeg',src:editedSrc,originalSrc:src,originalName:'Zweites Original.jpeg',originalPixelWidth:2,originalPixelHeight:2});
  assert.equal((await call('quotes',q))[0],201);
  const detail=(await call('admin/detail',{id},true))[1];assert.equal(detail.originals.length,3);assert.equal(detail.originals[1].kind,'original');assert.equal(detail.originals[2].kind,'edited');
  assert.equal(detail.originals[0].name,o.name);assert.equal(detail.originals[0].side,'front');
  const bytes=Buffer.from(src.split(',')[1],'base64');
  for(const f of detail.originals){
   const bytes=f.kind==='edited'?Buffer.from(editedSrc.split(',')[1],'base64'):Buffer.from(src.split(',')[1],'base64');
   assert.deepEqual(await fs.readFile(path.join(data,'originals',id,f.key+'.bin')),bytes);
   const endpoint=base+'admin/original?id='+id+'&key='+f.key;
   assert.equal((await fetch(endpoint)).status,401);
   const resp=await fetch(endpoint,{headers:{Authorization:'Bearer '+admin}});assert.equal(resp.status,200);assert.match(resp.headers.get('content-disposition'),/attachment;/);assert.equal(resp.headers.get('cache-control'),'no-store');assert.deepEqual(Buffer.from(await resp.arrayBuffer()),bytes)
  }
  assert.equal((await call('admin/workflow',{id,workflow:'production',internalNote:''},true))[0],409);
  const offer={id,totalCents:4990,summary:'Bestätigte T-Shirts mit Aufdruck',delivery:'Bestätigte Abholung',expiresDays:7,confirmed:true,paymentMethods:['prepayment'],paymentTerms:'Zahlung per Überweisung vor Fertigung.',approvalChannel:'email',personalApproval:true};
  assert.equal((await call('admin/offer',{...offer,personalApproval:false},true))[0],400);
  const [st,out]=await call('admin/offer',offer,true);assert.equal(st,200);const token=new URLSearchParams(new URL(out.url).hash.slice(1)).get('token'),publicId={id,token};
  const pub=(await call('offer',publicId))[1];assert.equal(pub.canAccept,true);assert.equal(pub.paymentPolicy,'manual');assert.deepEqual(pub.providers,{stripe:false,paypal:false});assert.equal(pub.originals,undefined);assert.equal(pub.request,undefined);
  assert.equal((await call('start-payment',{...publicId,provider:'stripe',accepted:true}))[0],503);
  assert.equal((await call('accept-offer',{...publicId,method:'invoice',accepted:true}))[0],400);
  assert.equal((await call('accept-offer',{...publicId,method:'prepayment',accepted:false}))[0],400);
  assert.equal((await call('accept-offer',{...publicId,token:'incorrect',method:'prepayment',accepted:true}))[0],404);
  const [acceptStatus,accepted]=await call('accept-offer',{...publicId,method:'prepayment',accepted:true});assert.equal(acceptStatus,200);assert.equal(accepted.state,'accepted');assert.equal(accepted.paid,false);assert.equal(accepted.acceptance.method,'prepayment');assert.equal(mails.length,2);assert.equal(mails[1].to.address,q.customer.email);
  assert.equal((await call('accept-offer',{...publicId,method:'prepayment',accepted:true}))[0],200);assert.equal(mails.length,2);
  assert.equal((await call('admin/offer',offer,true))[0],409);
  assert.equal((await call('admin/manual-paid',{id,confirmed:true},true))[0],409);
  assert.equal((await call('admin/invoice',{id,number:'RE-1',confirmed:true},true))[0],200);
  assert.equal((await call('admin/workflow',{id,workflow:'production',internalNote:''},true))[0],409);
  assert.equal((await call('admin/manual-paid',{id,confirmed:true},true))[0],200);
  assert.equal((await call('admin/workflow',{id,workflow:'production',internalNote:''},true))[0],200);assert.equal((await call('offer',publicId))[1].paid,true);
  const q2=sample(),id2=q2.submissionId;q2.customer.payment='invoice';assert.equal((await call('quotes',q2))[0],201);
  assert.equal((await call('admin/offer',{...offer,id:id2,paymentMethods:['invoice'],paymentTerms:'Zahlbar nach Rechnungsversand.',approvalChannel:'phone'},true))[0],200);
  assert.equal((await call('admin/accept',{id:id2,method:'invoice',channel:'phone',accepted:true},true))[0],200);
  assert.equal((await call('admin/workflow',{id:id2,workflow:'production',internalNote:''},true))[0],200);
  assert.equal((await call('admin/list?filter=accepted',undefined,true))[1].total,1);
 }finally{if(app.listening)await new Promise(r=>app.close(r));await fs.rm(data,{recursive:true,force:true})}
});
