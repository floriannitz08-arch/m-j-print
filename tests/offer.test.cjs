const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const docs=path.join(__dirname,'..','docs');
const source=fs.readFileSync(path.join(docs,'studio-offer.js'),'utf8');
test('three homepages distinguish current manual payments from seven explicitly unavailable online methods',()=>{
 for(const page of ['index.html','en.html','da.html']){
  const html=fs.readFileSync(path.join(docs,page),'utf8');
  const footer=html.match(/<section class="payment-footer"[\s\S]*?<\/section>/)[0];
  const current=footer.match(/<ul class="payment-methods">[\s\S]*?<\/ul>/)[0];
  assert.deepEqual([...current.matchAll(/<li>(.*?)<\/li>/g)].map(v=>v[1]),({'index.html':['Vorkasse (Banküberweisung)','Kauf auf Rechnung'],'en.html':['Advance bank transfer','Payment by invoice'],'da.html':['Forudbetaling via bankoverførsel','Betaling via faktura']})[page]);
  assert.doesNotMatch(current,/Visa|Mastercard|American Express|PayPal|Klarna|Apple Pay|Google Pay/);
  const planned=footer.match(/<div class="planned-payments"[\s\S]*?<\/div>/)[0];
  assert.match(planned,/<p class="payment-unavailable">(?:Noch nicht verfügbar|Not yet available|Endnu ikke tilgængelige)\.<\/p>/);
  const logos=[...planned.matchAll(/<img src="(payment-logos\/[^"]+\.svg)" width="120" height="80" alt="([^"]+)" loading="lazy" decoding="async">/g)];
  assert.deepEqual(logos.map(match=>match[2]),['Visa','Mastercard','American Express','PayPal','Klarna','Apple Pay','Google Pay']);
  for(const [,src] of logos) assert.ok(fs.existsSync(path.join(docs,src)),src);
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
test('manual offer exposes only approved bank transfer and accepts once without a provider',async()=>{
 const elements=new Map(),calls=[];
 const element=()=>({hidden:false,disabled:false,checked:false,textContent:'',replaceChildren(){},append(){}});
 const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element};
 const q={reference:'MJ-TEST',paid:false,items:[],offer:{totalCents:4590,summary:'T-Shirt',delivery:'Abholung',expiresAt:'2030-01-01',paymentMethods:['prepayment'],paymentTerms:'Vorkasse nach Rechnung'},providers:{stripe:false,paypal:false},paymentPolicy:'manual',canAccept:true,paymentMode:'live'};
 const ctx={document,location:{hash:'#id=abc&token=token',search:'',pathname:'/angebot.html'},history:{replaceState(){}},sessionStorage:{setItem(){}},URLSearchParams,URL,window:{},fetch:async(url,opt)=>{const route=url.split('/').pop(),body=JSON.parse(opt.body);calls.push({route,body});return {ok:true,json:async()=>route==='accept-offer'?{...q,canAccept:false,acceptance:{method:'prepayment',mailStatus:'sent'}}:q}}};
 vm.runInNewContext(source,ctx);await new Promise(setImmediate);const get=id=>document.getElementById(id);
 assert.equal(get('paymentArea').hidden,true);assert.equal(get('manualArea').hidden,false);assert.equal(get('invoiceOption').hidden,true);assert.equal(get('methodPrepayment').checked,true);assert.equal(get('acceptOrder').disabled,true);
 get('manualConsent').checked=true;get('manualConsent').onchange();assert.equal(get('acceptOrder').disabled,false);
 await get('acceptForm').onsubmit({preventDefault(){}});assert.deepEqual(calls.map(c=>c.route),['offer','accept-offer']);assert.equal(calls[1].body.method,'prepayment');assert.equal(get('manualArea').hidden,true);assert.match(get('acceptanceSummary').textContent,/Vorkasse.*Rechnung folgt/);
});
test('homepages include full register number and mobile-safe footer contact and navigation',()=>{
 for(const page of ['index.html','en.html','da.html']){
  const html=fs.readFileSync(path.join(docs,page),'utf8');
  const footer=html.match(/<footer>[\s\S]*?<\/footer>/)[0];
  assert.match(footer,/<p class="footer-contact-summary">/);
  assert.match(footer,/<p class="footer-links">/);
  assert.match(footer,/<span class="register-number">HRB 18284 FL<\/span>/);
  assert.match(footer,/<button class="backtop"/);
  assert.match(html,/a\[href\^="tel:"\],a\[href\^="mailto:"\]\{[^}]*white-space:nowrap/);
  assert.match(html,/\.footer-contact-summary,\.footer-address\{flex-direction:column/);
  assert.match(html,/\.backtop\{position:static/);
  assert.match(html,/"identifier":\{"@type":"PropertyValue","propertyID":"Handelsregisternummer","value":"HRB 18284 FL"\}/);
 }
});
