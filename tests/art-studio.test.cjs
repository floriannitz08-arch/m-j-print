const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const {createCanvas,Image:NativeImage}=require('@napi-rs/canvas');
const dir=path.resolve(__dirname,'../docs');const source=fs.readFileSync(path.join(dir,'studio.html'),'utf8');
class El {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.style={setProperty(){}};this.attrs={};this.hidden=false;this.value='';this.textContent='';this.listeners={};this.className=''}
 append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,v){this.listeners[k]=v} focus(){} showModal(){this.open=true} close(){this.open=false} click(){this.onclick?.()} remove(){} matches(){return false}
}
const elements=new Map();for(const id of source.matchAll(/\bid="([^"]+)"/g))elements.set(id[1],new El());
const mainCanvas=createCanvas(600,600);mainCanvas.getBoundingClientRect=()=>({left:0,top:0,width:600,height:600});mainCanvas.addEventListener=()=>{};mainCanvas.setPointerCapture=()=>{};elements.set('canvas',mainCanvas);
const artCanvas=createCanvas(1,1);const handlers={};artCanvas.addEventListener=(name,fn)=>handlers[name]=fn;
artCanvas.getBoundingClientRect=()=>({left:0,top:0,width:artCanvas.width,height:artCanvas.height});elements.set('artCanvas',artCanvas);
const partCanvas=createCanvas(640,640);partCanvas.setAttribute=()=>{};partCanvas.setPointerCapture=()=>{};partCanvas.getBoundingClientRect=()=>({left:0,top:0,width:640,height:640});elements.set('partCanvas',partCanvas);
const document={getElementById:id=>elements.get(id)||null,createElement:t=>t==='canvas'?Object.assign(createCanvas(1,1),{style:{}}):new El(t),createTextNode:t=>new El('text'),querySelectorAll:s=>[...elements.get(s==='.product'?'products':'swatches').children],addEventListener(){},activeElement:null,body:new El(),querySelector:()=>({value:'stripe'})};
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
const run=s=>vm.runInContext(s,context);run(fs.readFileSync(path.join(dir,'studio-i18n.js'),'utf8'));run(source.match(/<script>([\s\S]*?)<\/script>/)[1]);context.window={MJImageTools:require(path.join(dir,'studio-image-tools.js'))(()=>createCanvas(1,1)),devicePixelRatio:1};run(fs.readFileSync(path.join(dir,'studio-image-editor.js'),'utf8'));run(fs.readFileSync(path.join(dir,'studio-templates.js'),'utf8'));

(async()=>{
 const $=id=>elements.get(id);
 if(process.env.MJ_QUERY?.includes('vorlage=')){for(let i=0;i<200&&!run('active()?.src');i++)await new Promise(r=>setTimeout(r,30));assert.ok(run('active().src.startsWith("data:image/png")'));assert.equal(run('active().type'),'image');console.log('PASS editable image in template',run('active().name'));return}
 for(let t=0;t<100 && run('garments.filter(Boolean).length')<6;t++)await new Promise(r=>setTimeout(r,25));
 $('addTemplate').onclick();assert.equal($('templateCards').children.length,142);$('templateCategory').value='Haustiere';$('templateCategory').onchange();assert.equal($('templateCards').children.length,11);
 $('templateAccent').value='#ff0088';$('templateAccent').oninput();const card=$('templateCards').children.find(b=>b.children[1]?.textContent==='Magnolia Poodle');await card.onclick();assert.equal(run('current().filter(o=>o.type==="image").length'),1);
 assert.equal($('templateSlots').hidden,false);
 const c=createCanvas(1200,900),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1200,900);g.fillStyle='#f00';g.fillRect(300,200,600,500);const src=c.toDataURL('image/png');
 context.FileReader=class{readAsDataURL(f){this.result=f.data;this.onload()}};
 $('templateSlotButtons').children[0].onclick();await $('templateFile').onchange({target:{files:[{type:'image/png',size:c.toBuffer('image/png').length,name:'dog.png',data:src}],value:''}});
 assert.equal($('artEditor').open,true);$('artAuto').onclick();assert.equal(artCanvas.getContext('2d').getImageData(0,0,1,1).data[3],0);
 await $('artAccept').onclick();assert.equal($('artEditor').open,false);assert.equal(run('active().imageShape'),'circle');assert.equal(run('active().originalSrc'),src);assert.equal(run('active().pixelWidth'),1200);assert.notEqual(run('active().src'),src);
 $('addTemplate').onclick();
 await $('templateCards').children.find(b=>b.children[1]?.textContent==='Forest Tracks').onclick();
 const beforePaw=run('current().length'),pawId=run('active().id');
 assert.match($('templateSlotButtons').children[0].textContent,/Pfote/);
 $('templateSlotButtons').children[0].onclick();
 await $('templateFile').onchange({target:{files:[{type:'image/png',size:c.toBuffer('image/png').length,name:'dog.png',data:src}],value:''}});
 await $('artAccept').onclick();
 assert.equal(run('current().length'),beforePaw);assert.equal(run('active().id'),pawId);
 assert.equal(run('active().imageShape'),'paw');assert.equal(run('active().imageFit'),'cover');
 assert.equal(run('active().src'),src);assert.equal($('cropControls').hidden,false);
 const mask=createCanvas(320,320);context.mask=mask;
 run("(()=>{const g=mask.getContext('2d');g.translate(160,160);imagePath(g,'paw',320,320);g.fill()})()");
 const alpha=(x,y)=>mask.getContext('2d').getImageData(x,y,1,1).data[3];
 for(const [x,y] of [[51,132],[121,68],[207,68],[272,134],[160,225]])assert.equal(alpha(x,y),255);
 for(const [x,y] of [[3,3],[163,68],[160,315]])assert.equal(alpha(x,y),0);
 run('undo()');assert.equal(run('active().name'),'Forest Tracks.png');
 run('redo()');assert.equal(run('active().imageShape'),'paw');
 console.log('PASS photo fills paw, crop controls, mask, undo and redo');
 const templatesData=JSON.parse(fs.readFileSync(path.join(dir,'studio-start.js'),'utf8').split('const startStyles=')[1].split(';')[0]);
 const savedName=run('active().name');run("active().imageShape='rect'");
 let targeted=0;
 for(const [,title,,id] of templatesData){
  context.testName=title+'.png';run("active().name=testName;window.mjUpdateTemplateSlots()");
  const buttons=$('templateSlotButtons').children.map(b=>b.textContent);
  assert.ok(buttons.includes('Bereich selbst markieren'),title);
  assert.ok(buttons.includes(id===12?'Pfote mit eigenem Foto füllen':'Motiv mit Foto füllen'),title);
  assert.equal($('personalLine').hidden,false);if(buttons.length>2||id===12)targeted++
 }
 context.testName=savedName;run("active().name=testName;active().imageShape='paw';window.mjUpdateTemplateSlots()");
 console.log('PASS photo, custom area and text actions on all',templatesData.length,'designs;',targeted,'specialised shortcuts');
 const pressPart=title=>{const b=$('templateSlotButtons').children.find(b=>b.textContent===title);assert.ok(b,title);return b.onclick()};
 const acceptPart=async()=>{await $('templateFile').onchange({target:{files:[{type:'image/png',size:c.toBuffer('image/png').length,name:'pet.png',data:src}],value:''}});await $('artAccept').onclick();assert.equal($('artEditor').open,false)};
 $('addTemplate').onclick();await $('templateCards').children.find(b=>b.children[1]?.textContent==='Polaroid Sunset').onclick();
 pressPart('Foto im Polaroid ersetzen');await acceptPart();
 assert.equal(run('active().photoFrame.art'),7);assert.equal(run('active().src'),src);
 const shot=createCanvas(320,320);context.shot=shot;
 run("drawObject(shot.getContext('2d'),{...active(),scale:1,heightScale:1,x:.5,y:.5},{x:0,y:0,w:320,h:320})");
 const pixelAt=(x,y)=>[...shot.getContext('2d').getImageData(x,y,1,1).data];
 assert.deepEqual(pixelAt(152,135),[255,0,0,255]);assert.ok(pixelAt(162,262)[1]>160);assert.equal(pixelAt(0,0)[3],0);
 assert.equal(run("sanitizeProject(JSON.parse(JSON.stringify({format:'mj-print-studio-v1',state}))).objects.front.at(-1).photoFrame.art"),7);
 await pressPart('Originalmotiv wiederherstellen');pressPart('Bereich selbst markieren');$('partFree').onclick();
 const drag=(x,y)=>({clientX:x,clientY:y,isPrimary:true,pointerId:1});
 partCanvas.onpointerdown(drag(60,80));partCanvas.onpointermove(drag(560,80));partCanvas.onpointerup(drag(260,450));
 await $('partPhoto').onclick();await acceptPart();assert.equal(run('active().photoFrame.kind'),'free');
 await pressPart('Originalmotiv wiederherstellen');pressPart('Bereich selbst markieren');await $('partClear').onclick();assert.ok(run('active().originalSrc'));run('undo()');
 pressPart('Motiv mit Foto füllen');await acceptPart();assert.equal(run('active().photoFrame.kind'),'print');
 $('lineText').value='Milo & Luna';$('personalLine').onsubmit({preventDefault(){}});
 assert.equal(run("active().text"),'Milo & Luna');
 assert.equal(run("new Set(typeGroups.flatMap(g=>g.slice(1))).size"),36);
 $('browseType').onclick();$('typeFind').value='pacifico';$('typeFind').oninput();
 assert.equal($('typeCards').children.length,1);await $('typeCards').children[0].onclick();
 assert.equal(run('active().font'),'Pacifico');
 $('bendUp').onclick();const up=run('textMetrics(ctx,active(),320)');
 $('bendDown').onclick();const down=run('textMetrics(ctx,active(),320)');
 assert.ok(up.glyphs[0].y>0&&down.glyphs[0].y<0);
 const arc=run("sanitizeProject(JSON.parse(JSON.stringify({format:'mj-print-studio-v1',state}))).objects.front.at(-1)");
 assert.equal(arc.font,'Pacifico');assert.equal(arc.bend,-100);
 $('bendFlat').onclick();assert.equal(run('active().bend'),0);
 run('undo();undo();undo();undo();undo()');
 console.log('PASS font search, opposite curves, reset, undo and save');
 console.log('PASS Polaroid inset, project persistence, freehand, erase and silhouette');
 $('addShape').onclick();assert.equal($('motifButtons').children.length,74);$('motifSearch').value='Pfote';$('motifColor').value='#00dd88';$('motifSearch').oninput();assert.equal($('motifButtons').children.length,1);$('motifButtons').children[0].onclick();assert.equal(run('active().color'),'#00dd88');
 $('addBackground').onclick();assert.equal($('artLayerPatterns').children.length,14);await $('artLayerPatterns').children[0].onclick();assert.equal(run('current()[0].type'),'image');
 const photo=createCanvas(5000,3500),photoCtx=photo.getContext('2d');
 photoCtx.fillStyle='#fe0011';photoCtx.fillRect(0,0,5000,3500);
 const upload=photo.toDataURL('image/jpeg');
 await $('imageInput').onchange({target:{files:[{type:'image/jpeg',size:upload.length,name:'large.jpg',data:upload}],value:''}});
 assert.equal($('artEditor').open,true);
 $('artErase').onclick();
 const event={pointerId:1,clientX:artCanvas.width*.35,clientY:artCanvas.height*.5,preventDefault(){}};
 handlers.pointerdown(event);handlers.pointermove({...event,clientX:artCanvas.width*.65});handlers.pointerup(event);
 await $('artAccept').onclick();
 assert.equal($('artEditor').open,false,$('artStatus').textContent);
 const item=run('active()');
 assert.ok(item.originalSrc===upload);assert.equal(item.originalPixelWidth,5000);
 assert.ok(item.pixelWidth*item.pixelHeight<=16000000&&item.pixelWidth>4700);
 const sample=createCanvas(100,70).getContext('2d');
 sample.drawImage(run('imgCache.get(active().src)'),0,0,100,70);
 assert.equal(sample.getImageData(50,35,1,1).data[3],0);
 assert.equal(sample.getImageData(5,5,1,1).data[3],255);
 console.log('PASS erase and accept 17.5 MP photo with original preserved',item.pixelWidth,item.pixelHeight);
 console.log('PASS 142 templates, 74 shapes, upload editor and photo slot, separate original, 14 background patterns');
})().catch(e=>{console.error(e);process.exit(1)});
