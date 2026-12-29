const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const {createCanvas,Image:NativeImage}=require('@napi-rs/canvas');
const dir=path.resolve(__dirname,'../docs');const source=fs.readFileSync(path.join(dir,'studio.html'),'utf8');
class El {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={setProperty(){}};this.attrs={};this.hidden=false;this.value='';this.textContent='';this.listeners={};this.className=''}
 append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.listeners[k]=v} focus(){} showModal(){this.open=true} close(){this.open=false} click(){this.onclick?.()} remove(){} matches(){return false}
}
const elements=new Map();for(const id of source.matchAll(/\bid="([^"]+)"/g))elements.set(id[1],new El());
const mainCanvas=createCanvas(600,600);mainCanvas.getBoundingClientRect=()=>({left:0,top:0,width:600,height:600});mainCanvas.addEventListener=()=>{};mainCanvas.setPointerCapture=()=>{};elements.set('canvas',mainCanvas);
const artCanvas=createCanvas(1,1);artCanvas.addEventListener=()=>{};elements.set('artCanvas',artCanvas);
const document={getElementById:id=>elements.get(id)||null,createElement:t=>t==='canvas'?createCanvas(512,512):new El(t),createTextNode:t=>new El('text'),querySelectorAll:s=>[...elements.get(s==='.product'?'products':'swatches').children],addEventListener(){},activeElement:null,body:new El(),querySelector:()=>({value:'stripe'})};
const oldAppend=El.prototype.append;El.prototype.append=function(...x){oldAppend.apply(this,x);for(const item of x)if(item.id)elements.set(item.id,item)};
class Img extends NativeImage {set src(value){super.src=typeof value==='string'&&!value.startsWith('data:')?path.resolve(dir,value.split('?')[0]):value}get src(){return super.src}}
const requests=[];
const serverTest=process.env.MJ_SERVER==='1';
const context=vm.createContext({crypto:require('node:crypto').webcrypto,fetch:async(url,options)=>{
 if(!serverTest)throw Error('Network disabled for editor test');
 if(url.endsWith('/config'))return {ok:true,headers:{get:()=> 'application/json'},json:async()=>({quotes:true,accounts:false})};
 if(url.endsWith('/quotes')){requests.push({options,body:JSON.parse(options.body)});return {ok:true,json:async()=>({reference:'MJ-TEST1234',emailSent:true})}}
 throw Error('Unexpected request '+url)
},document,Image:Img,console,Math,Number,Date,JSON,Uint8Array,Int32Array,Map,Blob,URL,URLSearchParams,setTimeout,location:{protocol:process.env.MJ_PUBLIC==='1'||serverTest?'https:':'file:',hostname:process.env.MJ_PUBLIC==='1'?'floriannitz08-arch.github.io':'',href:serverTest?'https://mj-print.de/studio.html':'file:///studio.html',search:process.env.MJ_QUERY||''}});
const run=s=>vm.runInContext(s,context);run(fs.readFileSync(path.join(dir,'studio-i18n.js'),'utf8'));run(source.match(/<script>([\s\S]*?)<\/script>/)[1]);context.window={MJImageTools:require(path.join(dir,'studio-image-tools.js'))(()=>createCanvas(1,1)),devicePixelRatio:1};run(fs.readFileSync(path.join(dir,'studio-image-editor.js'),'utf8'));delete context.window;run(fs.readFileSync(path.join(dir,'studio-commerce.js'),'utf8'));
setTimeout(async()=>{try {
 for(let t=0;t<100 && run('garments.filter(Boolean).length+rearGarments.filter(Boolean).length+sideGarments.filter(Boolean).length')<18;t++)await new Promise(r=>setTimeout(r,100));
 assert.equal(elements.get('swatches').children.length,5);assert.deepEqual(Array.from(run('STANDARD_COLORS')),[0,1,7,9,5]);
 assert.equal(run('state.product'),process.env.MJ_EXPECT_PRODUCT?Number(process.env.MJ_EXPECT_PRODUCT):1);assert.equal(run('garments.filter(Boolean).length'),6);assert.equal(run('rearGarments.filter(Boolean).length'),6);assert.equal(run('sideGarments.filter(Boolean).length'),6);
 // The first product requests exactly one detailed texture. The page never downloads all 18.
 for(let t=0;t<100 && !run('getDetailImage(state.product,state.view)');t++)await new Promise(r=>setTimeout(r,25));
 assert.equal(run('getDetailImage(state.product,state.view)?.naturalWidth'),1536);
 assert.equal(run('detailedGarment(state.product,state.color,state.view).garment.width'),1536);
 assert.equal(run('detailImages.size'),1);
 assert.equal(run('tinted(state.product,state.color,state.view).width'),512,'original print silhouette remains unchanged');
 const detailFrame=run('detailedGarment(state.product,state.color,state.view)');
 run('setCamera(4.8,300,300);draw()');
 assert.equal(run('detailedGarment(state.product,state.color,state.view)'),detailFrame,'zoom reuses the quality texture without resampling the original');
 run('resetView();render()');
 console.log('PASS: 1536px on-demand texture loads, unchanged print mask and cached 480% zoom.');
 if(serverTest){
  const logo=createCanvas(1600,800);logo.getContext('2d').fillStyle='#f00';logo.getContext('2d').fillRect(0,0,1600,800);
  const src=logo.toDataURL('image/png');context.testSrc=src;context.testImage=await run('decode(testSrc)');
  run("imgCache.set(testSrc,testImage);addObject({type:'image',src:testSrc,name:'Logo.png',aspect:2,pixelWidth:1600,pixelHeight:800});resizeImage(active(),.48,.29,false);setImageShape(active(),'triangle');active().cropX=.8;active().cropZoom=2;selectView('back');addObject({type:'text',text:'BACK'});selectView('left');addObject({type:'shape',shape:'star'});$('request').onclick()");
  assert.equal(elements.get('cartCount').textContent,'0');assert.equal(elements.get('checkoutFields').disabled,false);
  run("$('buyerName').value='Beispiel';$('buyerEmail').value='kunde@example.invalid';$('buyerPhone').value='0123456';$('delivery').value='pickup';$('requestConsent').checked=true");
  await elements.get('checkoutForm').onsubmit({preventDefault(){}});
  assert.equal(requests.length,1);const {body,options}=requests[0];
  assert.equal(options.headers['X-MJ-Quote'],'1');assert.equal(body.customer.name,'Beispiel');assert.equal(body.customer.phone,'0123456');
  assert.equal(body.items.length,1);assert.equal(body.items[0].objects.front[0].src,src);assert.equal(body.items[0].objects.front[0].scale,.48);assert.equal(body.items[0].objects.front[0].heightScale,.29);assert.equal(body.items[0].objects.front[0].imageShape,'triangle');assert.equal(body.items[0].objects.front[0].cropX,.8);assert.equal(body.items[0].objects.front[0].cropZoom,2);assert.equal(body.items[0].objects.back[0].text,'BACK');assert.equal(body.items[0].objects.left.length,1);
  assert.match(body.previews[0],/^data:image\/jpeg;base64,/);context.testPreview=body.previews[0];const pic=await run('decode(testPreview)');assert.equal(pic.width,1200);assert.equal(pic.height,1248);
  assert.match(elements.get('checkoutStatus').textContent,/MJ-TEST1234/);assert.equal(elements.get('checkoutForm').hidden,true);
  run("$('checkoutClose').onclick();state.color=2;state.specialColor='Flieder';state.qty={M:6,L:4};render();$('request').onclick()");
  await elements.get('checkoutForm').onsubmit({preventDefault(){}});
  assert.equal(requests.length,2);assert.equal(requests[1].body.items[0].specialColor,'Flieder');assert.equal(requests[1].body.items[0].qty.M+requests[1].body.items[0].qty.L,10);
  console.log('PASS: direct enquiry, actual four-view JPEG, full-resolution original, optional phone, customer data and confirmed mail response.');return
 }

 if(process.env.MJ_PUBLIC==='1'){
  assert.equal(elements.get('previewBanner').hidden,false);assert.equal(elements.get('request').hidden,false);
  assert.equal(run('studioPreviewOnly'),true);assert.equal(run('studioLang'),process.env.MJ_EXPECT_LANG||'de');
  if(process.env.MJ_EXPECT_PRODUCT_NAME)assert.equal(elements.get('productName').textContent,process.env.MJ_EXPECT_PRODUCT_NAME);
  run("$('cartAdd').onclick()");assert.equal(elements.get('cartCount').textContent,'1');assert.equal(elements.get('cartCheckout').hidden,false);
  run("$('cartCheckout').onclick()");assert.equal(elements.get('checkoutDialog').open,true);assert.equal(elements.get('checkoutFields').disabled,true);await elements.get('checkoutForm').onsubmit({preventDefault(){}});assert.equal(elements.get('offlineActions').hidden,true);
  console.log('PASS: public preview product routing, language labels, cart and quote lock.');return
 }

 // The depth treatment is independent of the textile colour and preserves the exact mask.
 for(const v of ['front','back','left','right'])for(let p=0;p<6;p++){
  context.p=p;context.v=v;const surface=run('fabricSurface(p,v)');
  const lights=surface.lighting.getContext('2d').getImageData(0,0,512,512).data;
  let shade=0,highlight=0;for(let j=0;j<lights.length;j+=4)if(lights[j+3]>3){if(lights[j]===0)shade++;else highlight++;}
  assert.ok(shade>100&&highlight>100,'each photographed garment has distinct light and shade');
  for(const c of [0,1,7,9,5]){
   context.c=c;const rgba=run('tinted(p,c,v)').getContext('2d').getImageData(0,0,512,512).data;
   for(let j=3;j<rgba.length;j+=4)assert.equal(rgba[j],surface.data[j],'fabric depth preserves the original garment alpha');
  }
 }
 assert.ok(run('surfaceCache.size')<=6);assert.ok(run('tintCache.size')<=18);
 // Surface shading affects the mock-up, not the underlying transparent print export.
 run("autoZoom=false;resetView();addObject({type:'shape',shape:'circle',color:'#ffffff',scale:.6});active().scale=.9;preview=true");
 const clean=createCanvas(600,600),lit=createCanvas(600,600);context.clean=clean;context.lit=lit;
 run("drawMotifs(clean.getContext('2d'),tinted(state.product,state.color,state.view));drawMotifs(lit.getContext('2d'),tinted(state.product,state.color,state.view),fabricSurface(state.product,state.view).lighting)");
 const plain=clean.getContext('2d').getImageData(0,0,600,600).data,shaded=lit.getContext('2d').getImageData(0,0,600,600).data;let changed=0;
 for(let j=0;j<plain.length;j+=4){assert.equal(plain[j+3],shaded[j+3]);if(plain[j+3]===255){assert.equal(plain[j],255);if(shaded[j]<250)changed++}}
 assert.ok(changed>100,'preview artwork follows photographed folds');
 run("state.objects.front=[];state.selected=null;history=[];future=[];preview=false;render()");
 console.log('PASS: depth lighting for all 24 garment views and 5 standard colours, bounded cache, unchanged silhouette, and unshaded print files.');
 // Every HD asset exists, is a 1536px RGBA WebP and fits the on-demand transfer budget.
 for(const v of ['front','back','side'])for(let p=0;p<6;p++){
  const file=path.join(dir,'textil-detail',v+'-'+p+'.webp');assert.ok(fs.statSync(file).size<320000);
  const image=new NativeImage();image.src=fs.readFileSync(file);
  assert.equal(image.naturalWidth,1536);assert.equal(image.naturalHeight,1536);
 }
 run("selectView('left')");
 for(let t=0;t<100&&!run('getDetailImage(state.product,state.view)');t++)await new Promise(r=>setTimeout(r,25));
 const sideImage=run('getDetailImage(state.product,state.view)');assert.ok(sideImage);
 run("selectView('right')");assert.equal(run('getDetailImage(state.product,state.view)'),sideImage);
 assert.equal(run('detailedGarment(state.product,state.color,state.view).garment.width'),1536);
 run("selectView('back')");
 for(let t=0;t<100&&!run('getDetailImage(state.product,state.view)');t++)await new Promise(r=>setTimeout(r,25));
 assert.ok(run('getDetailImage(state.product,state.view)'));assert.ok(run('detailImages.size')<=2);
 run("selectView('front')");
 for(let t=0;t<100&&!run('getDetailImage(state.product,state.view)');t++)await new Promise(r=>setTimeout(r,25));
 console.log('PASS: all 18 HD assets, bounded lazy cache, mirrored side view.');
 // Existing geometry tests run in the full overview; dedicated zoom tests follow.
 run('autoZoom=false;resetView()');

 // Special-colour request policy: standard swatches are stable IDs, custom colour and cart MOQ are explicit.
 run("$('swatches').children[4].onclick()");assert.equal(run('state.color'),5);assert.equal(run('isSpecialColor(state)'),false);assert.equal(elements.get('colorName').textContent,'Blau');
 run("$('specialColorButton').onclick()");assert.equal(elements.get('specialColorField').hidden,false);assert.equal(run('isSpecialColor(state)'),true);assert.equal(elements.get('price').textContent,'Preis auf Anfrage');
 run("$('cartAdd').onclick()");assert.equal(elements.get('cartCount').textContent,'0');assert.match(elements.get('status').textContent,/gewünschte Sonderfarbe/);
 run("$('specialColor').value='Flieder';$('specialColor').listeners.input();$('specialColor').listeners.change();state.qty={M:4,L:5};render()");
 run("$('request').onclick()");assert.notEqual(elements.get('checkoutDialog').open,true);assert.match(elements.get('status').textContent,/10 Stück/);
 // Several designs of one textile type and special colour can meet the 10-piece minimum together.
 run("$('cartAdd').onclick()");assert.equal(elements.get('cartCheckout').disabled,true);assert.match(elements.get('cartColorNotice').textContent,/9\/10/);run("$('cartClose').onclick();state.qty={S:1};render();$('cartAdd').onclick()");
 assert.equal(elements.get('cartCheckout').disabled,false);run("$('cartCheckout').onclick()");assert.equal(elements.get('checkoutDialog').open,true);assert.match(elements.get('checkoutSummary').textContent,/Preis auf Anfrage/);
 run("$('checkoutClose').onclick();$('cartOpen').onclick()");for(let until=0;until<2;until++)elements.get('cartItems').children[0].children[2].children[1].onclick();run("$('cartClose').onclick()");
 run("$('swatches').children[0].onclick();state.qty={M:1};render()");assert.equal(run('state.specialColor'),undefined);assert.equal(elements.get('specialColorField').hidden,true);
 // Previously saved colours remain intact, but are treated as special enquiries.
 const legacyColour=run("sanitizeProject({format:'mj-print-studio-v1',state:{...state,color:14}})");
 assert.equal(legacyColour.color,14);assert.equal(legacyColour.specialColor,'Orange');
 console.log('PASS: five standard colours, special-colour input, per-colour MOQ, mixed sizes/designs, cart and old project compatibility.');
 // Every visible garment surface can host designs outside the old rectangles.
 const initial=run('snapshot()');
 run("state.product=1;state.color=0;selectView('front');addObject({type:'shape',shape:'circle',color:'#ff0000',scale:.2})");
 const before=JSON.parse(run('snapshot()')).objects.front[0];
 // Drag directly to the outer left sleeve, outside the previous x=192 print boundary.
 const a=run('area()'),start={clientX:a.x+before.x*a.w,clientY:a.y+before.y*a.h,pointerId:1,preventDefault(){}};
 mainCanvas.onpointerdown(start);mainCanvas.onpointermove({...start,clientX:140,clientY:145});mainCanvas.onpointerup();
 assert.ok(Math.abs(run('active().x')-(140-a.x)/a.w)<.001);assert.ok(Math.abs(run('active().y')-(145-a.y)/a.h)<.001);
 const pix=mainCanvas.getContext('2d').getImageData(140,145,1,1).data;assert.ok(pix[0]>pix[1]+70,'outer sleeve motif must be visible');
 // A large logo crossing the left outline retains paint on the sleeve but not in the empty background.
 run("active().scale=.4;draw()");
 assert.ok(run("artworkCanvas.getContext('2d').getImageData(140,145,1,1).data[3]")>180);
 assert.equal(run("artworkCanvas.getContext('2d').getImageData(60,145,1,1).data[3]"),0);
 // A real bitmap/logo (as opposed to a shape) follows the same free coordinates and mask.
 const logo=await run("decode('data:image/png;base64,'+artworkCanvas.toDataURL('image/png').split(',')[1])");
 context.testLogo=logo;
 run("const logoSrc=artworkCanvas.toDataURL('image/png');imgCache.set(logoSrc,testLogo);addObject({type:'image',src:logoSrc,aspect:1,pixelWidth:600,pixelHeight:600});active().x=.16;active().y=.24;active().scale=.3;bounded(active());draw()");
 assert.equal(run("active().type"),'image');assert.equal(run("active().x"),.16);
 run("remove();state.selected=current()[0].id;render()");

 // Also test the opposite sleeve, bottom hem and side of the tank top.
 run("active().x=.8;active().y=.22;bounded(active());draw()");
 assert.ok(run('active().x')>.75);
 run("active().x=.5;active().y=.90;bounded(active());draw()");
 assert.ok(run('active().y')>.85);
 run("state.product=0;selectView('left');addObject({type:'shape',shape:'circle',scale:.5})");
 assert.equal(run('state.view'),'left');assert.equal(run('current().length'),1);assert.equal(run('allowedViews().length'),4);
 for(const side of ['front','back','left','right'])for(let product=0;product<6;product++){
  context.testSide=side;context.testProduct=product;
  run("state.product=testProduct;state.view=testSide;state.objects[testSide]=[];state.selected=null;addObject({type:'shape',shape:'circle',color:'#ff0000'});active().x=.5;active().y=.5;active().scale=1;preview=true;draw()");
  const rgba=mainCanvas.getContext('2d').getImageData(0,0,600,600).data;
  assert.equal(rgba[3],0,'outside garment remains transparent');
  // A solid motif spanning the full frame must not paint garment-free corners.
  const alpha=run("artworkCanvas.getContext('2d').getImageData(60,50,1,1).data[3]");
  assert.equal(alpha,0,'artwork outside garment outline remains transparent');
  assert.ok(run('tinted(state.product,state.color,state.view)')?.width===512);
 }
 // Old project coordinates retain the exact previous placement when opened.
 const old={format:'mj-print-studio-v1',state:{product:1,color:0,view:'front',qty:{M:1},objects:{front:[{type:'text',x:.5,y:.5,scale:.5,text:'Alt'}],back:[],left:[],right:[]}}};
 context.old=old;const migrated=run('sanitizeProject(old)');
 assert.equal(migrated.layout,'free-v1');assert.ok(Math.abs(migrated.objects.front[0].x-(192+108-48)/504)<1e-8);
 assert.ok(Math.abs(migrated.objects.front[0].scale-108/504)<1e-8);
 const second=run("sanitizeProject({format:'mj-print-studio-v1',state:sanitizeProject(old)})");
 assert.equal(second.objects.front[0].scale,migrated.objects.front[0].scale);
 context.initial=initial;run('restore(initial);preview=false;history=[];future=[]');
 console.log('PASS: free sleeve/hem/side positioning, all 24 views, silhouette clipping and legacy project migration.');
 // Use the real upload handler with a synthetic high-resolution PNG and a FileReader double.
 // Repeated resize must never replace/recompress the original or rasterize at 600px first.
 const sourceLogo=createCanvas(1600,800),sg=sourceLogo.getContext('2d');
 for(let x=0;x<1600;x+=16){sg.fillStyle=x%32===0?'#ffffff':'#03101a';sg.fillRect(x,0,16,800)}
 const originalSrc=sourceLogo.toDataURL('image/png');context.FileReader=class{readAsDataURL(file){this.result=file.data;this.onload()}};
 context.window={devicePixelRatio:1};await elements.get('imageInput').onchange({target:{files:[{type:'image/png',size:sourceLogo.toBuffer('image/png').length,name:'Scharfes Logo.png',data:originalSrc}],value:'logo.png'}});
 assert.equal(elements.get('artEditor').open,true);await elements.get('artAccept').onclick();delete context.window;assert.equal(run('active().src'),originalSrc);assert.equal(run('active().pixelWidth'),1600);assert.equal(run('active().pixelHeight'),800);
 run("active().x=.5;active().y=.55;active().scale=.33;preview=true;");
 const hd=createCanvas(1800,1800);context.hd=hd;
 run("draw(hd.getContext('2d'),true)");
 assert.equal(run('artworkCanvas.width'),1800);assert.equal(run('artworkCanvas.height'),1800);
 const hdBefore=hd.toBuffer('image/png');
 for(const scale of [.05,.87,.12,.65,.33]){context.s=scale;run("active().scale=s;bounded(active());draw(hd.getContext('2d'),true)")}
 assert.deepEqual(hd.toBuffer('image/png'),hdBefore,'resizing back must reproduce the same sharp image pixel-for-pixel');
 assert.equal(run('active().src'),originalSrc,'original uploaded pixels must remain intact');
 // Render a high-DPI, zoomed preview directly at the display resolution.
 context.window={devicePixelRatio:3};
 run("zoom=1.6;draw()");
 assert.equal(mainCanvas.width,1800);assert.equal(run('artworkCanvas.width'),1800);
 assert.equal(elements.get('quality').textContent.includes('zu klein'),false);
 run("active().pixelWidth=40;active().pixelHeight=20;draw()");
 assert.match(elements.get('quality').textContent,/Original zu klein/);
 assert.equal(run('PREVIEW_EXPORT_PIXELS'),1800);assert.equal(run('PRINT_EXPORT_PIXELS'),3000);
 delete context.window;mainCanvas.width=mainCanvas.height=600;
 context.initial=initial;run('restore(initial);resetView();preview=false;history=[];future=[]');
 console.log('PASS: full-resolution upload, high-DPI zoom, quality warning, and lossless repeated resize.');
 // Free image resizing: every handle moves its own edge while the opposite edge stays fixed.
 context.originalSrc=originalSrc;
 run("addObject({type:'image',src:originalSrc,aspect:2,pixelWidth:1600,pixelHeight:800});active().x=.5;active().y=.5;active().scale=.4;active().heightScale=.3;active().rotation=0;render()");
 const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);
 const frame=run('area()');
 for(const [hx,hy] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){
  run("active().x=.5;active().y=.5;active().scale=.4;active().heightScale=.3;active().rotation=0;active().imageShape='rect';active().lockRatio=false;render()");
  const cx=frame.x+frame.w*.5,cy=frame.y+frame.h*.5,sw=.4*frame.w,sh=.3*frame.h;
  const e={clientX:cx+hx*sw/2,clientY:cy+hy*sh/2,pointerId:1,preventDefault(){}};
  mainCanvas.onpointerdown(e);mainCanvas.onpointermove({...e,clientX:e.clientX+hx*30,clientY:e.clientY+hy*24});mainCanvas.onpointerup();
  const o=run('active()');
  approx(o.scale,.4+(hx?30/frame.w:0));approx(o.heightScale,.3+(hy?24/frame.h:0));
  approx(o.x,.5+hx*15/frame.w);approx(o.y,.5+hy*12/frame.h);
  if(hx)approx(frame.x+o.x*frame.w-hx*o.scale*frame.w/2,cx-hx*sw/2);
  if(hy)approx(frame.y+o.y*frame.h-hy*o.heightScale*frame.h/2,cy-hy*sh/2);
 }
 // Rotation-aware right edge grab changes local width, not height.
 run("active().x=.5;active().y=.5;active().scale=.4;active().heightScale=.3;active().rotation=90;render()");
 const xc=frame.x+frame.w/2,yc=frame.y+frame.h/2;
 const rotated={clientX:xc,clientY:yc+.4*frame.w/2,pointerId:1,preventDefault(){}};
 mainCanvas.onpointerdown(rotated);mainCanvas.onpointermove({...rotated,clientY:rotated.clientY+32});mainCanvas.onpointerup();
 approx(run('active().scale'),.4+32/frame.w);approx(run('active().heightScale'),.3);approx(run('active().y'),.5+16/frame.h);
 // Aspect lock and crop modes. Changing aspect, mask and crop never replaces original pixels.
 run("active().rotation=0;active().x=.5;active().y=.5;active().scale=.4;active().heightScale=.2;active().lockRatio=true;resizeImage(active(),.6,.2,true,'width');render()");
 approx(run('active().heightScale'),.3);assert.equal(run('active().src'),originalSrc);
 run("active().lockRatio=false;resizeImage(active(),.4,.4,false);active().imageShape='rect';active().imageFit='stretch';render()");
 const maskCanvas=createCanvas(600,600);context.maskCanvas=maskCanvas;
 function alphaAt(x,y){return maskCanvas.getContext('2d').getImageData(x,y,1,1).data[3]}
 const centerX=Math.round(xc),centerY=Math.round(yc);
 for(const form of ['rect','rounded','circle','oval','triangle','diamond','hexagon','star','heart']){
  context.form=form;run("active().imageShape=form;active().imageFit='cover';maskCanvas.getContext('2d').clearRect(0,0,600,600);drawObject(maskCanvas.getContext('2d'),active(),area())");
  assert.ok(alphaAt(centerX,centerY)>200,form+' centre should be opaque');
  const corner=alphaAt(Math.round(xc-.4*frame.w/2+3),Math.round(yc-.4*frame.h/2+3));
  assert.equal(corner>180,form==='rect',form+' clips its corners');
 }
 run("active().imageShape='rect';setImageShape(active(),'circle');resizeImage(active(),.8,.4,false,'height');render()");approx(run('active().scale'),run('active().heightScale'));assert.equal(elements.get('imageLock').disabled,true);
 run("active().imageShape='triangle';active().imageFit='cover';active().cropX=.8;active().cropY=.2;active().cropZoom=2;active().lockRatio=true;active().heightScale=.33;render()");
 const saved=run("sanitizeProject({format:'mj-print-studio-v1',state:JSON.parse(snapshot())})").objects.front[0];
 assert.equal(saved.src,originalSrc);assert.equal(saved.heightScale,.33);assert.equal(saved.imageShape,'triangle');assert.equal(saved.imageFit,'cover');assert.equal(saved.cropX,.8);assert.equal(saved.cropY,.2);assert.equal(saved.cropZoom,2);assert.equal(saved.lockRatio,true);
 const crop=run('imageGeometry(active(),200,200,1600,800)');approx(crop.sw,400);approx(crop.sh,400);approx(crop.sx,960);approx(crop.sy,80);
 run("$('resetImage').onclick()");assert.equal(run("active().imageShape||'rect'"),'rect');assert.equal(run('active().heightScale'),undefined);approx(run('imageHeight(active())'),run('active().scale/2'));assert.equal(run('active().src'),originalSrc);
 run('undo()');assert.equal(run('active().imageShape'),'triangle');run('redo()');assert.equal(run('active().imageShape'),undefined);
 context.initial=initial;run('restore(initial);resetView();preview=false;history=[];future=[]');
 console.log('PASS: all eight anchored image handles, rotated resizing, locked aspect ratio, nine non-destructive masks, original pixels, project round-trip and undo/reset.');
 // Automatic camera focus focuses the motif without changing its project coordinates or exports.
 run("autoZoom=true;resetView();addObject({type:'image',src:originalSrc,aspect:2,pixelWidth:1600,pixelHeight:800});active().x=.28;active().y=.7;active().scale=.16;active().heightScale=.12;focusSelection(active());render()");
 assert.equal(run('zoom'),4.8);const camera=run('viewCenter'),obj=JSON.parse(run('snapshot()')).objects.front[0];
 approx(camera.x,frame.x+obj.x*frame.w);approx(camera.y,frame.y+obj.y*frame.h);
 context.centerEvent={clientX:300,clientY:300};const point=run('pointer(centerEvent)');approx(point.x,camera.x);approx(point.y,camera.y);
 // Move a selected image using screen deltas; the same zoom is retained and the camera follows after release.
 const startFocus={clientX:300,clientY:300,pointerId:1,preventDefault(){}};
 mainCanvas.onpointerdown(startFocus);mainCanvas.onpointermove({...startFocus,clientX:348,clientY:324});mainCanvas.onpointerup();
 approx(run('active().x'),obj.x+48/4.8/frame.w);approx(run('active().y'),obj.y+24/4.8/frame.h);
 approx(run('viewCenter.x'),frame.x+run('active().x')*frame.w);approx(run('zoom'),4.8);
 // Drawing export/print previews never bakes in viewport zoom or camera pan.
 const whole=createCanvas(600,600);context.whole=whole;run('draw(whole.getContext("2d"),true)');const focusedExport=whole.toBuffer('image/png');
 run('resetView();draw(whole.getContext("2d"),true)');assert.deepEqual(whole.toBuffer('image/png'),focusedExport);
 // Zoomed empty-canvas drag pans the editor without altering artwork coordinates.
 run("active().x=.5;active().y=.5;setCamera(3,300,300);render()");const pos=run('snapshot()');
 const panStart={clientX:20,clientY:20,pointerId:1,preventDefault(){}};
 mainCanvas.onpointerdown(panStart);mainCanvas.onpointermove({...panStart,clientX:80,clientY:60});mainCanvas.onpointerup();approx(run('viewCenter.x'),280);approx(run('viewCenter.y'),300-40/3);assert.equal(run('snapshot()'),pos);
 run("$('zoomReset').onclick()");assert.equal(run('zoom'),1);assert.equal(run('viewCenter.x'),300);
 run("$('autoZoom').onclick()");assert.equal(run('autoZoom'),false);run("focusSelection(active());render()");assert.equal(run('zoom'),1);
 run("$('autoZoom').onclick()");assert.equal(run('autoZoom'),true);assert.ok(run('zoom')>1);
 run("selectView('back')");assert.equal(run('zoom'),1);assert.equal(run('viewCenter.y'),300);
 context.initial=initial;run('autoZoom=false;restore(initial);resetView();preview=false;history=[];future=[]');
 console.log('PASS: automatic motif-focused zoom, camera coordinate inverse, drag-follow, empty-area pan, full view, toggle, unzoomed exports.');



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
