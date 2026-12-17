import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHmac} from 'node:crypto';
import {createShop,validateQuote,estimate} from './shop.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const sample=()=>({format:'mj-print-quote-v2',consent:true,customer:{name:'Beispielkunde',email:'kunde@example.invalid',company:'',delivery:'pickup',destination:'',payment:'stripe',note:''},items:[{product:1,color:0,qty:{M:2},objects:{front:[{type:'text',x:.5,y:.5,scale:.6,rotation:0,opacity:1,flip:false,color:'#ffffff',text:'TEAM',font:'Arial',weight:'bold'}],back:[],left:[],right:[]}}]});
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
  stripeSession={id:'cs_test_fake_demo',client_reference_id:id,metadata:{quote_id:id},amount_total:4590,currency:'eur',status:'open',payment_status:'unpaid',url:'https://checkout.stripe.com/c/pay/fake'};return send(stripeSession)
 }
 if(url.includes('stripe.com/v1/checkout/sessions/')&&opt.method==='GET')return send(stripeSession);
 if(url.includes('paypal.com/v1/oauth2/token'))return send({access_token:'sandbox-fake'});
 if(url.endsWith('/v2/checkout/orders')&&opt.method==='POST'){ppCreates++;const j=JSON.parse(opt.body),p=j.purchase_units[0];assert.equal(p.amount.value,'52.90');ppOrder={id:'FAKEORDER123',status:'CREATED',purchase_units:[p],links:[{rel:'payer-action',href:'https://www.sandbox.paypal.com/checkoutnow?token=FAKEORDER123'}]};return send(ppOrder)}
 if(url.endsWith('/capture')){captureCount++;ppOrder.status='COMPLETED';ppOrder.purchase_units[0].payments={captures:[{id:'CAP123',status:'COMPLETED',amount:{currency_code:'EUR',value:'52.90'}}]};return send(ppOrder)}
 if(url.endsWith('/FAKEORDER123'))return send(ppOrder);
 throw Error('unexpected provider '+url)
 };
 const {app,dataReady}=createShop({env:{DATA_DIR:data,PUBLIC_ORIGIN:'http://localhost:8080',ADMIN_TOKEN:token,QUOTES_ENABLED:'true',PAYMENTS_ENABLED:'true',PAYMENT_MODE:'sandbox',STRIPE_SECRET_KEY:'sk_test_fake',STRIPE_WEBHOOK_SECRET:'whsec_fake',PAYPAL_CLIENT_ID:'fake',PAYPAL_CLIENT_SECRET:'fake'},fetchImpl:pretend});
 await dataReady;
 try{
  await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve)});
  const base='http://127.0.0.1:'+app.address().port+'/api/studio/';
  const call=async(route,body,admin=false)=>{const res=await fetch(base+route,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(admin?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});return [res.status,await res.json()]};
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
  const [start,url]=await call('start-payment',{...q,provider:'stripe',accepted:true,totalCents:1});assert.equal(start,200);assert.match(url.url,/checkout.stripe.com/);
  assert.equal((await call('start-payment',{...q,provider:'paypal',accepted:true}))[0],409);
  assert.equal((await call('start-payment',{...q,provider:'stripe',accepted:true}))[0],200);assert.equal(stripeCreates,1);
  assert.equal((await call('confirm-payment',q))[1].paid,false);
  stripeSession.status='complete';stripeSession.payment_status='paid';stripeSession.payment_intent='pi_fake';
  const event=JSON.stringify({type:'checkout.session.completed',data:{object:stripeSession}}),ts=Math.floor(Date.now()/1000),sig=createHmac('sha256','whsec_fake').update(ts+'.'+event).digest('hex');
  let hook=await fetch(base+'stripe-webhook',{method:'POST',headers:{'Stripe-Signature':'t='+ts+',v1=invalid'},body:event});assert.equal(hook.status,400);
  hook=await fetch(base+'stripe-webhook',{method:'POST',headers:{'Stripe-Signature':'t='+ts+',v1='+sig},body:event});assert.equal(hook.status,200);
  assert.equal((await call('offer',q))[1].paid,true);
  assert.equal((await call('start-payment',{...q,provider:'stripe',accepted:true}))[0],409);
  const q2=await create(5290);assert.equal((await call('start-payment',{...q2,provider:'paypal',accepted:true}))[0],200);
  assert.equal((await call('confirm-payment',{...q2,capture:true}))[1].paid,false);assert.equal(captureCount,0);
  ppOrder.status='APPROVED';assert.equal((await call('confirm-payment',{...q2,capture:true}))[1].paid,true);
  assert.equal((await call('confirm-payment',{...q2,capture:true}))[1].paid,true);assert.equal(captureCount,1);assert.equal(ppCreates,1);
  assert.equal((await call('admin/list',undefined,true))[1].quotes.filter(x=>x.state==='paid').length,2)
 }finally{if(app.listening)await new Promise(r=>app.close(r));await fs.rm(data,{recursive:true,force:true})}
});
