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
const run=s=>vm.runInContext(s,context);run(fs.readFileSync(path.join(dir,'studio-i18n.js'),'utf8'));run(source.match(/<script>([\s\S]*?)<\/script>/)[1]);context.window={MJImageTools:require(path.join(dir,'studio-image-tools.js'))(()=>createCanvas(1,1)),devicePixelRatio:1};run(fs.readFileSync(path.join(dir,'studio-image-editor.js'),'utf8'));run(fs.readFileSync(path.join(dir,'studio-templates.js'),'utf8'));

(async()=>{
 const $=id=>elements.get(id);
 if(process.env.MJ_QUERY?.includes('vorlage=')){assert.equal($('templateUploadPrompt').open,true);assert.equal($('templatePromptName').textContent,'Herzportrait');assert.ok(run('current().length>=3'));$('templatePromptSkip').onclick();assert.equal($('templateUploadPrompt').open,false);console.log('PASS landing route applies chosen template and shows photo upload prompt');return}
 for(let t=0;t<100 && run('garments.filter(Boolean).length')<6;t++)await new Promise(r=>setTimeout(r,25));
 $('addTemplate').onclick();assert.equal($('templateCards').children.length,133);$('templateCategory').value='Haustiere';$('templateCategory').onchange();assert.equal($('templateCards').children.length,10);
 $('templateAccent').value='#ff0088';$('templateAccent').oninput();const card=$('templateCards').children.find(b=>b.children[1]?.textContent==='Tierportrait mit Herzen');card.onclick();assert.equal(run('current().filter(o=>o.type==="shape"&&o.color==="#ff0088").length'),4);
 assert.equal($('templateSlots').hidden,false);
 const c=createCanvas(1200,900),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1200,900);g.fillStyle='#f00';g.fillRect(300,200,600,500);const src=c.toDataURL('image/png');
 context.FileReader=class{readAsDataURL(f){this.result=f.data;this.onload()}};
 await $('templateFile').onchange({target:{files:[{type:'image/png',size:c.toBuffer('image/png').length,name:'dog.png',data:src}],value:''}});
 assert.equal($('artEditor').open,true);$('artAuto').onclick();assert.equal(artCanvas.getContext('2d').getImageData(0,0,1,1).data[3],0);
 await $('artAccept').onclick();assert.equal($('artEditor').open,false);assert.equal(run('active().imageShape'),'heart');assert.equal(run('active().originalSrc'),src);assert.equal(run('active().pixelWidth'),1200);assert.notEqual(run('active().src'),src);
 $('addShape').onclick();assert.equal($('motifButtons').children.length,74);$('motifSearch').value='Pfote';$('motifColor').value='#00dd88';$('motifSearch').oninput();assert.equal($('motifButtons').children.length,1);$('motifButtons').children[0].onclick();assert.equal(run('active().color'),'#00dd88');
 $('addBackground').onclick();assert.equal($('artLayerPatterns').children.length,14);await $('artLayerPatterns').children[0].onclick();assert.equal(run('current()[0].type'),'image');
 console.log('PASS 133 templates, 74 shapes, upload editor and photo slot, separate original, 14 background patterns');
})().catch(e=>{console.error(e);process.exit(1)});
