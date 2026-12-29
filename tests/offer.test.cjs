const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const docs=path.join(__dirname,'..','docs');
const source=fs.readFileSync(path.join(docs,'studio-offer.js'),'utf8');
test('three homepages show exactly the seven planned payment methods',()=>{
 for(const page of ['index.html','en.html','da.html']){
  const html=fs.readFileSync(path.join(docs,page),'utf8');
  const footer=html.match(/<section class="payment-footer"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...footer.matchAll(/<li>(.*?)<\/li>/g)].map(v=>v[1]),['Visa','Mastercard','American Express','PayPal','Klarna','Apple Pay','Google Pay']);
  assert.doesNotMatch(footer,/Amazon Pay|SEPA|\bLink\b|iDEAL|Bancontact|EPS/);
 }
});
test('offer mounts the Stripe form only on request, uses confirmation and verifies server status',async()=>{
 const elements=new Map(),storage=new Map(),calls=[];let confirmed=false,handler,formDestroyed=false;
 const q={reference:'MJ-TEST',paid:false,items:[],offer:{totalCents:4590,summary:'T-Shirt',delivery:'Abholung',expiresAt:'2030-01-01'},providers:{stripe:true,paypal:true},paymentMode:'sandbox',paymentProvider:null};
 const element=()=>({hidden:false,disabled:false,checked:false,textContent:'',replaceChildren(){},append(){}});
 const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element};
 const context={document,location:{hash:'#id=abc&token=token',search:'',pathname:'/angebot.html',assign(){throw Error('unexpected redirect')}},history:{replaceState(){}},sessionStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)},URLSearchParams,URL,window:{Stripe:key=>{assert.equal(key,'pk_test_fake');return {initCheckoutFormSdk(opts){assert.equal(opts.clientSecret,'cs_test_fake_secret_fake');return {createForm({layout}){assert.equal(layout,'expanded');return {mount(sel){assert.equal(sel,'#checkout-form')},on(event,fn){assert.equal(event,'confirm');handler=fn},destroy(){formDestroyed=true}}},async loadActions(){return {type:'success',actions:{async confirm({formConfirmEvent}){assert.equal(formConfirmEvent,'event');confirmed=true;return {type:'success'}}}}}}}}}},fetch:async(url,opt)=>{
 const route=url.split('/').pop();calls.push(route);const body=JSON.parse(opt.body);assert.equal(body.token,'token');
 return {ok:true,json:async()=>route==='start-payment'?{client_secret:'cs_test_fake_secret_fake',publishable_key:'pk_test_fake'}:route==='confirm-payment'?{...q,paid:true,providers:{stripe:false,paypal:false},paymentProvider:'stripe'}:q}
 }};
 vm.runInNewContext(source,context);await new Promise(setImmediate);assert.deepEqual(calls,['offer']);assert.equal(handler,undefined);
 const el=id=>document.getElementById(id);el('purchaseConsent').checked=true;el('purchaseConsent').onchange();assert.equal(el('payStripe').disabled,false);
 await el('payStripe').onclick();assert.equal(typeof handler,'function');assert.equal(el('checkout-form').hidden,false);assert.equal(el('payPaypal').disabled,true);
 await handler('event');assert.equal(confirmed,true);assert.equal(formDestroyed,true);assert.deepEqual(calls,['offer','start-payment','confirm-payment']);assert.match(el('paymentStatus').textContent,/Testzahlung/);assert.match(el('publicStatus').textContent,/kein echtes Geld/);
});
