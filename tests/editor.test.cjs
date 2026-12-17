const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const {createCanvas,Image:NativeImage}=require('@napi-rs/canvas');
const dir=path.resolve(__dirname,'../docs');const source=fs.readFileSync(path.join(dir,'studio.html'),'utf8');
class El {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={setProperty(){}};this.attrs={};this.hidden=false;this.value='';this.textContent='';this.listeners={};this.className=''}
 append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.listeners[k]=v} focus(){} showModal(){this.open=true} close(){this.open=false} click(){this.onclick?.()} remove(){} matches(){return false}
}
const elements=new Map();for(const id of source.matchAll(/\bid="([^"]+)"/g))elements.set(id[1],new El());
const mainCanvas=createCanvas(600,600);mainCanvas.getBoundingClientRect=()=>({left:0,top:0,width:600,height:600});mainCanvas.addEventListener=()=>{};mainCanvas.setPointerCapture=()=>{};elements.set('canvas',mainCanvas);
const document={getElementById:id=>elements.get(id)||null,createElement:t=>t==='canvas'?createCanvas(512,512):new El(t),createTextNode:t=>new El('text'),querySelectorAll:s=>[...elements.get(s==='.product'?'products':'swatches').children],addEventListener(){},activeElement:null,body:new El(),querySelector:()=>({value:'stripe'})};
const oldAppend=El.prototype.append;El.prototype.append=function(...x){oldAppend.apply(this,x);for(const item of x)if(item.id)elements.set(item.id,item)};
class Img extends NativeImage {set src(value){super.src=typeof value==='string'&&!value.startsWith('data:')?path.resolve(dir,value):value}get src(){return super.src}}
const context=vm.createContext({document,Image:Img,console,Math,Number,Date,JSON,Uint8Array,Int32Array,Map,Blob,URL,URLSearchParams,setTimeout,location:{protocol:process.env.MJ_PUBLIC==='1'?'https:':'file:',hostname:process.env.MJ_PUBLIC==='1'?'floriannitz08-arch.github.io':'',href:'file:///studio.html',search:process.env.MJ_QUERY||''}});
const run=s=>vm.runInContext(s,context);run(fs.readFileSync(path.join(dir,'studio-i18n.js'),'utf8'));run(source.match(/<script>([\s\S]*?)<\/script>/)[1]);run(fs.readFileSync(path.join(dir,'studio-commerce.js'),'utf8'));
setTimeout(async()=>{try {
 for(let t=0;t<100 && run('garments.filter(Boolean).length+rearGarments.filter(Boolean).length+sideGarments.filter(Boolean).length')<18;t++)await new Promise(r=>setTimeout(r,100));
 assert.equal(run('state.product'),process.env.MJ_EXPECT_PRODUCT?Number(process.env.MJ_EXPECT_PRODUCT):1);assert.equal(run('garments.filter(Boolean).length'),6);assert.equal(run('rearGarments.filter(Boolean).length'),6);assert.equal(run('sideGarments.filter(Boolean).length'),6);
 if(process.env.MJ_PUBLIC==='1'){
  assert.equal(elements.get('previewBanner').hidden,false);assert.equal(elements.get('request').hidden,true);
  assert.equal(run('studioPreviewOnly'),true);assert.equal(run('studioLang'),process.env.MJ_EXPECT_LANG||'de');
  if(process.env.MJ_EXPECT_PRODUCT_NAME)assert.equal(elements.get('productName').textContent,process.env.MJ_EXPECT_PRODUCT_NAME);
  run("$('cartAdd').onclick()");assert.equal(elements.get('cartCount').textContent,'1');assert.equal(elements.get('cartCheckout').hidden,true);
  run("$('cartCheckout').onclick()");assert.notEqual(elements.get('checkoutDialog').open,true);
  console.log('PASS: public preview product routing, language labels, cart and quote lock.');return
 }
 
 run("addObject({type:'text',text:'M&J PRINT',font:'Georgia',color:'#e4c15e'})");assert.equal(run('current().length'),1);run("updateField('rotation',25)");assert.equal(run('active().rotation'),25);run("$('duplicate').onclick()");assert.equal(run('current().length'),2);run("remove()");assert.equal(run('current().length'),1);run('undo()');assert.equal(run('current().length'),2);run('redo()');assert.equal(run('current().length'),1);run("selectView('back');addObject({type:'shape',shape:'star'})");assert.equal(run('current().length'),1);run("state.qty.M=3;render()");assert.match(elements.get('price').textContent,/53,85/);run("state.color=1;selectView('front')");assert.equal(run('current().length'),1);const encoded=run("JSON.stringify({format:'mj-print-studio-v1',state})");context.encoded=encoded;run("state=sanitizeProject(JSON.parse(encoded));render()");assert.equal(run('state.objects.back.length'),1);assert.throws(()=>run("sanitizeProject({format:'bad'})"));
 run("state.color=0;state.view='front';state.selected=current()[0].id;draw()");assert.ok(mainCanvas.toBuffer('image/png').length>1000);
 run("selectView('back');draw()");assert.ok(mainCanvas.toBuffer('image/png').length>1000);
 run("selectView('left');addObject({type:'text',text:'LINKS'});draw()");assert.ok(mainCanvas.toBuffer('image/png').length>1000);
 run("$('cartAdd').onclick()");assert.equal(elements.get('cartCount').textContent,'1');assert.equal(elements.get('cartDialog').open,true);assert.match(elements.get('cartSubtotal').textContent,/53,85/);
 // edit the cart item and update it rather than duplicating
 const card=elements.get('cartItems').children[0];card.children[2].children[0].onclick();assert.equal(elements.get('cartEditNote').hidden,false);run("state.qty.M=5;render();$('cartAdd').onclick()");assert.equal(elements.get('cartCount').textContent,'1');assert.match(elements.get('cartSubtotal').textContent,/89,75/);
 run("$('cartCheckout').onclick()");assert.equal(elements.get('checkoutDialog').open,true);assert.match(elements.get('checkoutSummary').textContent,/5 Stück/);
 run("$('buyerName').value='Beispiel';$('buyerEmail').value='kunde@example.invalid';$('delivery').value='pickup';$('requestConsent').checked=true");await elements.get('checkoutForm').onsubmit({preventDefault(){}});assert.equal(elements.get('offlineActions').hidden,false);assert.equal(elements.get('checkoutForm').hidden,true);
 run("$('assistText').value='Team Nord';$('assistStyle').value='badge';$('assistColor').value='#d9b65d';$('assistGenerate').onclick()");assert.equal(elements.get('assistGallery').children.length,3);
 await elements.get('assistGallery').children[0].onclick();assert.equal(run('active().type'),'image');
 
 console.log('PASS: 18 garment assets, Canvas rendering all sides, editor, undo/redo, cart add/edit, price totals, offline inquiry and local generated motif insertion.');
 }catch(e){console.error(e);process.exitCode=1}},50)
