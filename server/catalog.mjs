import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomBytes} from 'node:crypto';

export const productKeys=['tanktop','t-shirt','longsleeve','pullover','hoodie','poloshirt'];
const languages=['de','en','da'];
const rows=[
 ['Tanktop','Tank top','Tanktop','Ärmellose Shirts mit individuellem Aufdruck.','Sleeveless shirts with custom printing.','Ærmeløse trøjer med individuelt tryk.',1795],
 ['T-Shirt','T-shirt','T-shirt','T-Shirts mit Ihrem Motiv oder Firmenlogo.','T-shirts with your design or company logo.','T-shirts med dit motiv eller firmalogo.',1795],
 ['Longsleeve','Long sleeve','Langærmet T-shirt','Langarmshirts mit individuellem Aufdruck.','Long-sleeved shirts with custom printing.','Langærmede T-shirts med individuelt tryk.',2495],
 ['Pullover','Sweatshirt','Sweatshirt','Pullover für Freizeit, Arbeit und Vereine.','Sweatshirts for leisure, work and clubs.','Sweatshirts til fritid, arbejde og foreninger.',3995],
 ['Hoodie','Hoodie','Hættetrøje','Kapuzenpullover mit Ihrem Wunschmotiv.','Hoodies with your chosen design.','Hættetrøjer med dit ønskede motiv.',4795],
 ['Poloshirt','Polo shirt','Poloshirt','Ein gemeinsamer Auftritt für Teams und Firmen.','A coordinated look for teams and businesses.','Ensartet beklædning til hold og virksomheder.',3295]
];
const defaultProducts=()=>rows.map((r,id)=>({id,key:productKeys[id],active:true,revision:0,priceCents:r[6],names:Object.fromEntries(languages.map((l,i)=>[l,r[i]])),descriptions:Object.fromEntries(languages.map((l,i)=>[l,r[i+3]])),image:null}));
const fail=(ok,message,status=400)=>{if(!ok)throw Object.assign(new Error(message),{status})};
const sha=b=>createHash('sha256').update(b).digest('hex');
const imageName=/^[a-f0-9]{64}\.webp$/;
const plain=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max&&!/[\x00-\x1f\x7f]/.test(v);
function validateProduct(p,old){
 fail(p&&p.id===old.id&&p.revision===old.revision,'Artikel wurde zwischenzeitlich geändert. Bitte neu laden.',409);
 fail(typeof p.active==='boolean'&&Number.isInteger(p.priceCents)&&p.priceCents>=100&&p.priceCents<=500000,'Gültigen Richtpreis und Sichtbarkeit angeben.');
 const names={},descriptions={};
 for(const l of languages){fail(plain(p.names?.[l],80)&&plain(p.descriptions?.[l],500),'Name und Beschreibung in allen drei Sprachen angeben.');names[l]=p.names[l].trim();descriptions[l]=p.descriptions[l].trim()}
 return {...old,names,descriptions,active:p.active,priceCents:p.priceCents,revision:old.revision+1};
}
// Only a small WebP raster file is accepted. No SVG, remote URL, arbitrary filename or HTML.
function webpBytes(src){
 fail(typeof src==='string'&&src.length<=2800000&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(src),'Bitte ein WebP-Bild bis 2 MB verwenden.');
 const enc=src.slice(23),bytes=Buffer.from(enc,'base64');
 fail(bytes.length>=30&&bytes.length<=2*1024*1024&&bytes.toString('base64')===enc&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'&&bytes.readUInt32LE(4)+8===bytes.length,'Ungültige WebP-Datei.');
 let w=0,h=0,hasRaster=false;
 for(let pos=12;pos+8<=bytes.length;){
  const chunk=bytes.toString('ascii',pos,pos+4),length=bytes.readUInt32LE(pos+4),d=pos+8;
  fail(d+length<=bytes.length,'Ungültiger WebP-Block.');
  if(chunk==='VP8X'&&length>=10){fail(!(bytes[d]&2),'Animierte Bilder werden nicht unterstützt.');w=1+bytes.readUIntLE(d+4,3);h=1+bytes.readUIntLE(d+7,3)}
  if(chunk==='VP8 '&&length>=10&&bytes[d+3]===0x9d&&bytes[d+4]===1&&bytes[d+5]===0x2a){hasRaster=true;w=w||bytes.readUInt16LE(d+6)&0x3fff;h=h||bytes.readUInt16LE(d+8)&0x3fff}
  if(chunk==='VP8L'&&length>=5&&bytes[d]===0x2f){hasRaster=true;const bits=bytes.readUInt32LE(d+1);w=w||((bits&0x3fff)+1);h=h||(((bits>>>14)&0x3fff)+1)}
  fail(chunk!=='ANIM'&&chunk!=='ANMF','Animierte Bilder werden nicht unterstützt.');
  pos=d+length+(length%2)
 }
 fail(hasRaster&&w>0&&h>0&&w<=1600&&h<=1600,'Bildabmessungen sind ungültig (maximal 1600 × 1600).');
 return bytes
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageUrl=p=>p.image?'catalog-images/'+p.image:null;
export function createCatalog({data,baseReady}){
 const dir=path.join(data,'catalog-images'),file=path.join(data,'catalog.json');
 let products=defaultProducts(),queue=Promise.resolve();
 const ready=(async()=>{await baseReady;await fs.mkdir(dir,{recursive:true,mode:0o700});try{const saved=JSON.parse(await fs.readFile(file,'utf8'));fail(saved?.schema===1&&Array.isArray(saved.products)&&saved.products.length===6,'Ungültige Katalogdatei.',500);for(const [i,p] of saved.products.entries()){fail(p.id===i&&p.key===productKeys[i]&&Number.isSafeInteger(p.revision)&&p.revision>=0&&(p.image===null||imageName.test(p.image)),'Ungültige Katalogdatei.',500);validateProduct(p,p)}products=saved.products}catch(e){if(e.code!=='ENOENT')throw e}})();
 const snapshot=()=>products.map(p=>({...p,names:{...p.names},descriptions:{...p.descriptions},imageUrl:imageUrl(p)}));
 async function save(p){
  const next=products.map(x=>x.id===p.id?p:x),tmp=file+'.'+randomBytes(8).toString('hex')+'.tmp';
  await fs.writeFile(tmp,JSON.stringify({schema:1,products:next}),{mode:0o600,flag:'wx'});
  await fs.rename(tmp,file);products=next
 }
 async function update(raw){
  await ready;
  const job=queue.then(async()=>{
   const old=products[raw?.id];fail(old&&Number.isInteger(raw.id),'Artikel nicht gefunden.',404);
   const p=validateProduct(raw,old);fail(p.active||products.some(x=>x.id!==p.id&&x.active),'Mindestens ein Artikel muss sichtbar bleiben.');
   if(raw.removeImage===true)p.image=null;
   if(raw.imageData!=null){
    const bytes=webpBytes(raw.imageData),name=sha(bytes)+'.webp';
    try{await fs.writeFile(path.join(dir,name),bytes,{mode:0o600,flag:'wx'})}catch(e){if(e.code!=='EEXIST')throw e}
    p.image=name
   }
   await save(p);
   if(old.image&&old.image!==p.image&&!products.some(x=>x.image===old.image))await fs.unlink(path.join(dir,old.image)).catch(()=>{});
   return snapshot().find(x=>x.id===p.id)
  });queue=job.catch(()=>{});return job
 }
 async function image(name){await ready;fail(imageName.test(name)&&products.some(p=>p.image===name),'Bild nicht gefunden.',404);return fs.readFile(path.join(dir,name))}
 function renderHome(html,lang){
  // Existing product markup and illustrations remain unchanged until edited.
  let index=0;
  return html.replace(/<article><div class="photo">[\s\S]*?<\/article>/g,(original)=>{
   const p=products[index++];if(!p)return original;if(!p.active)return '';if(!p.revision)return original;
   const name=escape(p.names[lang]),desc=escape(p.descriptions[lang]),price=(p.priceCents/100).toLocaleString(lang==='de'?'de-DE':lang==='en'?'en-GB':'da-DK',{style:'currency',currency:'EUR'}),prefix={de:'ab',en:'from',da:'fra'}[lang],cta={de:'Jetzt gestalten',en:'Design now',da:'Design nu'}[lang];
   let photo=original.match(/<div class="photo">([\s\S]*?)<\/div>/)?.[1]||'';
   if(p.image)photo='<img src="'+imageUrl(p)+'" alt="'+name+'" width="720" height="720" loading="lazy" decoding="async" style="width:100%;height:auto;aspect-ratio:1;object-fit:contain;display:block">';
   return '<article><div class="photo">'+photo+'</div><div class="copy"><h3>'+name+'</h3><p>'+desc+'</p><div class="productprice">'+prefix+' '+escape(price)+'</div><a class="product-design" href="studio-start.html?lang='+lang+'&amp;produkt='+p.key+'" aria-label="'+name+' – '+cta+'">'+cta+'</a></div></article>'
  })
 }
 function renderStudio(html){
  return html.replace('<script src="studio-i18n.js', ()=>'<script id="mj-catalog" type="application/json">'+JSON.stringify(snapshot()).replace(/</g,'\\u003c')+'</script><script src="studio-i18n.js')
 }
 return {ready,snapshot,update,image,renderHome,renderStudio}
}
