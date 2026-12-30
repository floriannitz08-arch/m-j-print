import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomUUID,randomBytes,createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {createCatalog} from './catalog.mjs';
import {createAccounts} from './accounts.mjs';
import {createQuoteMailer,validatePreviews,buildQuoteMail,buildAcceptanceMail} from './quote-mail.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const names=['Tanktop','T-Shirt','Longsleeve','Pullover','Hoodie','Poloshirt'];
const colors=['Schwarz','Weiß','Grau','Anthrazit','Navy','Blau','Hellblau','Rot','Bordeaux','Grün','Khaki','Beige','Gelb','Rosa','Orange','Lila'];
const STANDARD_COLORS=[0,1,7,9,5],SPECIAL_MIN=10;
const isSpecialColor=p=>!STANDARD_COLORS.includes(p.color);
const specialName=p=>p.specialColor??colors[p.color];
const priceGuide=[1795,1795,2495,3995,4795,3295],sizes=['XS','S','M','L','XL','XXL','3XL'];
const sides=['front','back','left','right'],fonts=['Arial','Georgia','Impact','Verdana','Courier New','Trebuchet MS',"Abril Fatface","Alfa Slab One","Allura","Anton","Bangers","Barlow Condensed","Bebas Neue","Black Ops One","Caveat","Cinzel Decorative","Cormorant Garamond","DM Mono","Fraunces","Fredericka the Great","Graduate","Great Vibes","Kaushan Script","Lobster","Monoton","Montserrat","Nunito","Oswald","Pacifico","Playfair Display","Poppins","Press Start 2P","Righteous","Rye","Sacramento","Space Grotesk"];
const shapes=['heart','star','bolt','mountain','circle','diamond','crown','wave','shield','arrow','sparkle','sun','moon','leaf','flower','ring','frame','check','ribbon','burst','hex','plus','cross','play','bars','music','pin','cloud','flame','infinity','heartOutline','doubleHeart','paw','bone','starOutline','butterfly','bow','smile','ball','anchor','feather','raindrop','daisy','speech','gift','butterflySmall','triangle','badge','laurel','eye','tree','snowflake','coffee','beer','car','bike','gamepad','dumbbell','globe','book','camera','gradCap','cat','dog','pumpkin','fish','rocket','tent','pizza','skull','headphones','peace','rainbow','egg'];
function validPhotoFrame(f){
 const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
 return !!f&&Number.isInteger(f.art)&&inRange(f.art,0,141)&&['print','rect','oval','free'].includes(f.kind)
  &&Array.isArray(f.box)&&f.box.length===5&&f.box.every((v,i)=>i===4?inRange(v,-180,180):inRange(v,i<2?0:1,320))
  &&(f.base==null||(typeof f.base==='string'&&f.base.length<=650000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(f.base)))
  &&(f.kind==='free'?(Array.isArray(f.points)&&f.points.length>=6&&f.points.length<=1024&&f.points.length%2===0&&f.points.every(v=>inRange(v,0,320))):f.points==null)
}
const imageShapes=['rect','rounded','circle','oval','triangle','diamond','hexagon','star','heart','paw'];
const imageFits=['stretch','cover','contain'];
const LIMIT=30*1024*1024;
const hash=value=>createHash('sha256').update(String(value)).digest('hex');
const eq=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const assert=(ok,message,status=400)=>{if(!ok)throw Object.assign(new Error(message),{status})};
const idOk=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=200;
const euro=cents=>(cents/100).toFixed(2);
export function validateQuote(raw){
 assert(raw?.format==='mj-print-quote-v2'&&Array.isArray(raw.items)&&raw.items.length>0&&raw.items.length<=20,'Ungültige Anfrage.');
 assert(raw.consent===true,'Bitte Datenschutzhinweise bestätigen.');
 const b=raw.customer||{},customer={name:clean(b.name,120),email:clean(b.email,200),company:clean(b.company,160),phone:clean(b.phone,60),delivery:b.delivery,destination:clean(b.destination,140),note:clean(b.note,1000),payment:b.payment||'undecided'};
 assert(customer.name&&emailOk(customer.email),'Name oder E-Mail ungültig.');
 assert(['pickup','shipping'].includes(customer.delivery)&&(['prepayment','invoice','stripe','paypal','undecided'].includes(customer.payment)),'Ungültige Liefer- oder Zahlungsoption.');
 if(customer.delivery==='shipping')assert(customer.destination,'Versandziel fehlt.');else customer.destination='';
 const items=raw.items.map(p=>{
  assert(p&&Number.isInteger(p.product)&&p.product>=0&&p.product<names.length&&Number.isInteger(p.color)&&p.color>=0&&p.color<colors.length,'Ungültiges Produkt.');
  assert(p.layout==null||p.layout==='free-v1','Unbekanntes Projektformat.');
  const qty={},objects={front:[],back:[],left:[],right:[]};
  for(const size of sizes){const n=p.qty?.[size]??0;assert(Number.isInteger(n)&&n>=0&&n<=999,'Ungültige Stückzahl.');qty[size]=n}
  assert(Object.values(qty).reduce((a,c)=>a+c,0)>0,'Produktmenge fehlt.');
  let specialColor;
  if(isSpecialColor(p)){
   assert(p.specialColor==null||typeof p.specialColor==='string','Ungültige Sonderfarbe.');
   specialColor=(p.specialColor??colors[p.color]).trim().replace(/\s+/g,' ');
   assert(specialColor.length>0&&specialColor.length<=80,'Bitte gewünschte Sonderfarbe angeben.');
  }else assert(!p.specialColor,'Sonderfarbe ist nur als separate Anfrage möglich.');
  for(const side of sides){
   const list=p.objects?.[side];assert(Array.isArray(list)&&list.length<=100,'Ungültige Druckposition oder Ebene.');
   if(p.layout!=='free-v1'&&p.product===0&&(side==='left'||side==='right')){assert(!list.length,'Tanktop besitzt keine Ärmel.');continue}
   for(const o of list){
    assert(o&&['image','shape','text'].includes(o.type),'Ungültiges Motiv.');
    assert(finite(o.x,0,1)&&finite(o.y,0,1)&&finite(o.scale,p.layout==='free-v1'?.005:.08,1)&&finite(o.rotation,-180,180)&&finite(o.opacity,.1,1),'Ungültige Motivposition.');
    const obj={id:randomUUID(),type:o.type,x:o.x,y:o.y,scale:o.scale,rotation:o.rotation,opacity:o.opacity,flip:o.flip===true,color:/^#[0-9a-f]{6}$/i.test(o.color)?o.color:'#ffffff'};
    if(o.type==='text'){if(o.bend!=null){assert(finite(o.bend,-180,180),'Ungültige Textbiegung.');obj.bend=o.bend}obj.text=clean(o.text,160);obj.font=fonts.includes(o.font)?o.font:'Arial';obj.weight=['normal','bold','italic','bold italic'].includes(o.weight)?o.weight:'normal'}
    if(o.type==='shape'){assert(shapes.includes(o.shape),'Unbekannte Form.');obj.shape=o.shape}
    if(o.type==='image'){
     assert(typeof o.src==='string'&&o.src.length<=17000000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=\r\n]+$/.test(o.src),'Ungültige Bilddatei.');
     assert(finite(o.aspect,.001,1000)&&finite(o.pixelWidth,1,50000)&&finite(o.pixelHeight,1,50000)&&o.pixelWidth*o.pixelHeight<=50000000,'Ungültige Bildabmessungen.');
     obj.src=o.src;obj.name=clean(o.name,120)||'Bild';obj.aspect=o.aspect;obj.pixelWidth=o.pixelWidth;obj.pixelHeight=o.pixelHeight;
     if(o.originalSrc!=null&&o.originalSrc!==o.src){
      assert(typeof o.originalSrc==='string'&&o.originalSrc.length<=17000000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=\r\n]+$/.test(o.originalSrc),'Ungültige Originaldatei.');
      assert(finite(o.originalPixelWidth,1,50000)&&finite(o.originalPixelHeight,1,50000)&&o.originalPixelWidth*o.originalPixelHeight<=50000000,'Ungültige Originalabmessungen.');
      obj.originalSrc=o.originalSrc;obj.originalName=clean(o.originalName,120)||obj.name;obj.originalPixelWidth=o.originalPixelWidth;obj.originalPixelHeight=o.originalPixelHeight;
     }
     // Independent image geometry and non-destructive crop metadata must survive the email attachment.
     if(o.heightScale!=null){assert(finite(o.heightScale,.005,1),'Ungültige Bildhöhe.');obj.heightScale=o.heightScale}
     if(o.photoFrame!=null)assert(validPhotoFrame(o.photoFrame),'Ungültiger Motivbereich.');
     if(o.photoFrame!=null){const f=o.photoFrame;if(validPhotoFrame(f))obj.photoFrame={art:f.art,kind:f.kind,box:[...f.box],points:f.points?.slice(),...(f.base?{base:f.base}:{})}}
     if(o.imageShape!=null){assert(imageShapes.includes(o.imageShape),'Ungültige Bildform.');obj.imageShape=o.imageShape}
     if(o.imageFit!=null){assert(imageFits.includes(o.imageFit),'Ungültiger Bildausschnitt.');obj.imageFit=o.imageFit}
     if(obj.imageShape==='circle'){assert(obj.heightScale!=null&&Math.abs(obj.scale-obj.heightScale)<1e-8,'Kreis muss gleich hohe und breite Maße haben.')}
     for(const k of ['cropX','cropY'])if(o[k]!=null){assert(finite(o[k],0,1),'Ungültige Ausschnittposition.');obj[k]=o[k]}
     if(o.cropZoom!=null){assert(finite(o.cropZoom,1,4),'Ungültige Ausschnittvergrößerung.');obj.cropZoom=o.cropZoom}
     if(o.lockRatio!=null){assert(typeof o.lockRatio==='boolean','Ungültiges Seitenverhältnis.');obj.lockRatio=o.lockRatio}

    }
    objects[side].push(obj)
   }
  }
  return {...(p.layout==='free-v1'?{layout:p.layout}:{}),product:p.product,color:p.color,...(specialColor?{specialColor}:{}),view:'front',selected:null,qty,objects}
 });
 // Minimum applies per textile type and requested colour, across all sizes/designs in this request.
 const groups=new Map();
 for(const p of items)if(isSpecialColor(p)){
  const key=p.product+'|'+specialName(p).toLocaleLowerCase('de-DE'),g=groups.get(key)||{quantity:0,product:p.product,name:specialName(p)};
  g.quantity+=Object.values(p.qty).reduce((a,c)=>a+c,0);groups.set(key,g)
 }
 for(const g of groups.values())assert(g.quantity>=SPECIAL_MIN,'Sonderfarbe: Mindestabnahme 10 Stück je Textilart und Sonderfarbe.');
 return {format:'mj-print-quote-v2',customer,items,consent:true}
}
export const describeItems=items=>items.map(p=>({product:names[p.product],color:isSpecialColor(p)?specialName(p)+' (Sonderfarbe auf Anfrage)':colors[p.color],special:isSpecialColor(p),sizes:Object.entries(p.qty).filter(([,n])=>n>0).map(([k,n])=>k+': '+n).join(', '),quantity:Object.values(p.qty).reduce((a,c)=>a+c,0),positions:sides.filter(v=>p.objects[v]?.length)}));
export const estimate=items=>items.reduce((sum,p)=>sum+priceGuide[p.product]*Object.values(p.qty).reduce((a,c)=>a+c,0),0);
function validateOffer(raw,now=Date.now(),manual=true){
 assert(raw&&Number.isInteger(raw.totalCents)&&raw.totalCents>=100&&raw.totalCents<=5000000,'Bestätigten Gesamtpreis in Cent angeben.');
 const summary=clean(raw.summary,2400),delivery=clean(raw.delivery,800),expiresDays=Number(raw.expiresDays||7);
 assert(summary.length>=10&&delivery.length>=5,'Leistungsumfang und Lieferung müssen bestätigt sein.');
 assert(Number.isInteger(expiresDays)&&expiresDays>=1&&expiresDays<=30,'Gültigkeit: 1–30 Tage.');
 assert(raw.confirmed===true,'Preis, Steuern, Umfang, Textilverfügbarkeit und Versand bestätigen.');
 const base={totalCents:raw.totalCents,currency:'EUR',summary,delivery,expiresAt:new Date(now+expiresDays*86400000).toISOString()};
 if(!manual)return {...base,policy:'online'};
 const methods=raw.paymentMethods;
 assert(Array.isArray(methods)&&methods.length>=1&&methods.length<=2&&new Set(methods).size===methods.length&&methods.every(v=>['prepayment','invoice'].includes(v)),'Vorkasse oder Rechnung freigeben.');
 const paymentTerms=clean(raw.paymentTerms,2400);
 assert(['email','phone'].includes(raw.approvalChannel)&&raw.personalApproval===true,'Persönliche Freigabe per E-Mail oder Telefon dokumentieren.');
 assert(paymentTerms.length>=10,'Zahlungsbedingungen und vereinbarte Hinweise angeben.');
 return {...base,policy:'manual',paymentMethods:methods,paymentTerms,approvalChannel:raw.approvalChannel}
}
const noCache={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',...noCache});res.end(JSON.stringify(body))}
async function readBody(req,limit=LIMIT){
 const length=Number(req.headers['content-length']||0);assert(!length||length<=limit,'Anfrage zu groß.',413);
 let n=0,buf=[];for await(const chunk of req){n+=chunk.length;if(n>limit){throw Object.assign(new Error('Anfrage zu groß.'),{status:413})}buf.push(chunk)}
 return Buffer.concat(buf)
}
async function bodyJSON(req,limit){assert(String(req.headers['content-type']||'').includes('application/json'),'JSON erwartet.',415);try{return JSON.parse((await readBody(req,limit)).toString('utf8'))}catch(err){if(err.status)throw err;throw Object.assign(new Error('Ungültiges JSON.'),{status:400})}}
function checkoutUrl(value,provider){
 const u=new URL(value);const ok=provider==='stripe'?u.hostname==='checkout.stripe.com':(['www.paypal.com','www.sandbox.paypal.com'].includes(u.hostname));
 assert(u.protocol==='https:'&&ok,'Zahlungsdienst meldet eine ungültige Checkout-Adresse.',502);return u.href
}
export function createShop({env=process.env,fetchImpl=globalThis.fetch,clock=Date.now,sendAccountMail,sendQuoteMail}={}){
 const docs=path.resolve(env.DOCS_DIR||path.join(root,'..','docs')), data=path.resolve(env.DATA_DIR||path.join(root,'data'));
 assert(!data.startsWith(docs+path.sep)&&data!==docs,'DATA_DIR darf nicht öffentlich sein.',500);
 const origin=String(env.PUBLIC_ORIGIN||'http://localhost:8080').replace(/\/$/,'');
 const parsed=new URL(origin);assert(!parsed.username&&!parsed.password&&parsed.pathname==='/'&&!parsed.search&&!parsed.hash&&(parsed.protocol==='https:'||['localhost','127.0.0.1'].includes(parsed.hostname)),'PUBLIC_ORIGIN muss eine feste HTTPS-Adresse sein.',500);
 const adminKey=String(env.ADMIN_TOKEN||''),strongAdmin=adminKey.length>=32,quoteWanted=env.QUOTES_ENABLED==='true'&&strongAdmin;
 const quoteMailer=createQuoteMailer({env,sendMail:sendQuoteMail,wanted:quoteWanted});
 assert(!env.PAYMENT_MODE||['sandbox','live'].includes(env.PAYMENT_MODE),'PAYMENT_MODE muss sandbox oder live sein.',500);
 const live=env.PAYMENT_MODE==='live',paymentMode=live?'live':'sandbox';
 assert(!env.ORDER_PAYMENT_POLICY||['manual','online'].includes(env.ORDER_PAYMENT_POLICY),'ORDER_PAYMENT_POLICY muss manual oder online sein.',500);
 const manual=env.ORDER_PAYMENT_POLICY!=='online',paymentPolicy=manual?'manual':'online';
 const paymentGate=!manual&&quoteWanted&&env.PAYMENTS_ENABLED==='true'&&(!live||(env.LIVE_PAYMENTS_CONFIRMED==='true'&&parsed.protocol==='https:'));
 const stripeKey=String(env.STRIPE_SECRET_KEY||''),stripeWebhook=String(env.STRIPE_WEBHOOK_SECRET||'');
 const stripePublishable=String(env.STRIPE_PUBLISHABLE_KEY||'');
 const stripeEnabled=paymentGate&&(stripeKey.startsWith(live?'sk_live_':'sk_test_')||stripeKey.startsWith(live?'rk_live_':'rk_test_'))&&stripePublishable.startsWith(live?'pk_live_':'pk_test_')&&stripeWebhook.startsWith('whsec_');
 const paypalEnabled=paymentGate&&!!env.PAYPAL_CLIENT_ID&&!!env.PAYPAL_CLIENT_SECRET;
 const providers={stripe:stripeEnabled,paypal:paypalEnabled};
 const paypalBase=live?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';
 const locks=new Map(),rate=new Map();
 const baseReady=fs.mkdir(data,{recursive:true,mode:0o700});
 // Sandbox and live deliberately never share persistent order/account data.
 const modeReady=(async()=>{
  await baseReady;const file=path.join(data,'payment-environment.json');
  try{const stored=JSON.parse(await fs.readFile(file,'utf8'));assert(stored.mode===paymentMode,'DATA_DIR gehört zur anderen Zahlungsumgebung. Separates Datenverzeichnis verwenden.',500);return}
  catch(e){if(e.code!=='ENOENT')throw e}
  // Older deployments have no marker. Do not silently adopt previously created payments.
  for(const name of (await fs.readdir(data)).filter(n=>/^[\da-f-]{36}\.json$/.test(n))){
   const r=JSON.parse(await fs.readFile(path.join(data,name),'utf8'));
   if(r.payment||r.paid)assert((r.paid?.mode||r.payment?.mode)===paymentMode,'Vorhandene Zahlungen benötigen eine manuelle Umgebungsprüfung. Separates DATA_DIR verwenden.',500)
  }
  try{await fs.writeFile(file,JSON.stringify({mode:paymentMode}),{mode:0o600,flag:'wx'})}
  catch(e){if(e.code!=='EEXIST')throw e;assert(JSON.parse(await fs.readFile(file,'utf8')).mode===paymentMode,'DATA_DIR gehört zur anderen Zahlungsumgebung.',500)}
 })();
 const accounts=createAccounts({env,origin,data,baseReady:modeReady,clock,sendMail:sendAccountMail,loadQuote:load});
 const catalog=createCatalog({data,baseReady:modeReady});
 const dataReady=Promise.all([modeReady,accounts.ready,quoteMailer.ready,catalog.ready]);
 const adminSessions=new Map(),sessionTTL=8*3600000,sessionIdle=30*60000;
 const sessionCookie='mj_admin';
 const cookieId=req=>String(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(sessionCookie+'='))?.slice(sessionCookie.length+1)||'';
 const cookie=(value,maxAge)=>sessionCookie+'='+value+'; Path=/api/studio/admin/; HttpOnly; SameSite=Strict; Max-Age='+maxAge+(parsed.protocol==='https:'?'; Secure':'');
 function cleanSessions(){const now=clock();for(const [k,v] of adminSessions)if(v.expires<=now||v.last+sessionIdle<=now)adminSessions.delete(k)}
 function session(req){cleanSessions();const id=cookieId(req);if(!/^[A-Za-z0-9_-]{43}$/.test(id))return null;const item=adminSessions.get(hash(id));if(!item)return null;item.last=clock();return item}
 function adminOrigin(req){assert(eq(req.headers.origin,origin)&&req.headers['x-mj-admin']==='1','Unzulässige Herkunft.',403)}
 function throttle(req,category,max,windowMs){const now=clock(),ip=req.socket.remoteAddress||'unknown';for(const [k,v] of rate)if(now-v.start>v.window)rate.delete(k);const key=category+':'+ip,entry=rate.get(key)||{start:now,count:0,window:windowMs};assert(entry.count<max,'Zu viele Anfragen. Bitte später erneut versuchen.',429);entry.count++;rate.set(key,entry)}
 const orderPath=id=>{assert(idOk(id),'Anfrage nicht gefunden.',404);return path.join(data,id+'.json')};
 async function load(id){await dataReady;try{return JSON.parse(await fs.readFile(orderPath(id),'utf8'))}catch(err){if(err.code==='ENOENT')throw Object.assign(new Error('Anfrage nicht gefunden.'),{status:404});throw err}}
 async function save(record){await dataReady;const p=orderPath(record.id),tmp=p+'.'+randomBytes(8).toString('hex')+'.tmp';await fs.writeFile(tmp,JSON.stringify(record),{mode:0o600,flag:'wx'});await fs.rename(tmp,p)}
 function originals(r){
  const files=[];
  for(const [itemIndex,item] of r.request.items.entries())for(const side of sides)for(const [layerIndex,o] of item.objects[side].entries()){
   if(o.type!=='image')continue;
   const layerKey=(itemIndex+1)+'-'+side+'-'+(layerIndex+1);
   const add=(src,key,name,width,height,kind)=>{
    const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(src);if(!m)return;
    const ext=m[1]==='jpeg'?'jpg':m[1],safe=(name||'Motiv').replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,90)||'Motiv';
    files.push({key,kind,filename:key+'-'+safe+'.'+ext,name,itemIndex,side,width,height,bytes:Buffer.from(m[2],'base64')})
   };
   if(o.originalSrc&&o.originalSrc!==o.src){
    add(o.originalSrc,layerKey,o.originalName||o.name,o.originalPixelWidth,o.originalPixelHeight,'original');
    add(o.src,layerKey+'-edited',o.name,o.pixelWidth,o.pixelHeight,'edited');
   }else add(o.src,layerKey,o.name,o.pixelWidth,o.pixelHeight,'original');
  }return files
 }
 const originalPath=(id,key)=>path.join(data,'originals',id,key+'.bin');
 async function persistOriginals(r){
  const files=originals(r);if(!files.length)return;
  await fs.mkdir(path.join(data,'originals',r.id),{recursive:true,mode:0o700});
  for(const f of files){const dest=originalPath(r.id,f.key),tmp=dest+'.'+randomBytes(8).toString('hex')+'.tmp';await fs.writeFile(tmp,f.bytes,{mode:0o600,flag:'wx'});await fs.rename(tmp,dest)}
 }
 async function lock(id,fn){const previous=locks.get(id)||Promise.resolve();let release;const current=new Promise(r=>release=r);locks.set(id,current);await previous;try{return await fn()}finally{release();if(locks.get(id)===current)locks.delete(id)}}
 function admin(req){assert(strongAdmin,'Verwaltung nicht konfiguriert.',503);if(eq(req.headers.authorization||'','Bearer '+adminKey))return;assert(session(req),'Nicht autorisiert.',401);if(req.method!=='GET'&&req.method!=='HEAD')adminOrigin(req)}
 function authorize(record,token){assert(record.offer&&typeof token==='string'&&eq(hash(token),record.offer.tokenHash),'Angebot nicht gefunden.',404)}
 const canPay=r=>r.state==='offered'&&new Date(r.offer.expiresAt).getTime()>clock()&&!r.paid&&!['pending','failed','expired'].includes(r.payment?.status);
 const validOffer=r=>r.state==='offered'&&new Date(r.offer.expiresAt).getTime()>clock()&&!r.payment&&!r.acceptance&&!r.paid;
 const manualOffer=r=>r.offer?.policy==='manual';
 function publicOffer(r){return {reference:r.reference,state:r.state,paid:!!r.paid,items:r.itemDescriptions||describeItems(r.request.items),offer:{totalCents:r.offer.totalCents,currency:'EUR',summary:r.offer.summary,delivery:r.offer.delivery,expiresAt:r.offer.expiresAt,paymentMethods:r.offer.paymentMethods||[],paymentTerms:r.offer.paymentTerms||''},paymentPolicy:manualOffer(r)?'manual':paymentPolicy,canAccept:manual&&manualOffer(r)&&validOffer(r)&&quoteMailer.enabled,acceptance:r.acceptance?{method:r.acceptance.method,at:r.acceptance.at,mailStatus:r.acceptance.mailStatus}:null,invoiceSent:!!r.invoice,providers:!manualOffer(r)&&canPay(r)?providers:{stripe:false,paypal:false},paymentProvider:r.payment?.provider||null,paymentState:r.payment?.status||null,paymentMode}}
 function adminRecord(r,detail=false){return {id:r.id,reference:r.reference,state:r.state,emailStatus:r.emailStatus||'legacy',createdAt:r.createdAt,customer:r.request.customer,items:r.itemDescriptions||describeItems(r.request.items),estimateCents:r.estimateCents??estimate(r.request.items),workflow:r.workflow||'new',paymentPolicy,acceptance:r.acceptance||null,invoice:r.invoice||null,paymentState:r.payment?.status||null,offer:r.offer?{totalCents:r.offer.totalCents,summary:r.offer.summary,delivery:r.offer.delivery,expiresAt:r.offer.expiresAt,policy:r.offer.policy||'online',paymentMethods:r.offer.paymentMethods||[],paymentTerms:r.offer.paymentTerms||'',approvalChannel:r.offer.approvalChannel||null}:null,paymentProvider:r.payment?.provider||null,paymentMode,paid:r.paid||null,...(detail?{request:r.request,previews:r.previews||[],originals:originals(r).map(({bytes,...f})=>({...f,size:bytes.length})),internalNote:r.internalNote||''}: {})}}
 async function providerJson(url,options){let response;try{response=await fetchImpl(url,{...options,signal:AbortSignal.timeout(20000)})}catch{throw Object.assign(new Error('Zahlungsdienst nicht erreichbar; nichts erneut auslösen, Status prüfen.'),{status:502})}let j;try{j=await response.json()}catch{throw Object.assign(new Error('Ungültige Antwort des Zahlungsdienstes.'),{status:502})}assert(response.ok,'Zahlungsdienst konnte den Vorgang nicht bestätigen. Bitte Status prüfen.',502);return j}
 const stripeReq=(resource,form,key)=>providerJson('https://api.stripe.com/v1/'+resource,{method:form?'POST':'GET',headers:{Authorization:'Bearer '+stripeKey,'Stripe-Version':'2026-03-25.dahlia',...(form?{'Content-Type':'application/x-www-form-urlencoded'}:{}),...(key?{'Idempotency-Key':key}:{})},...(form?{body:new URLSearchParams(form)}:{})});
 async function paypalToken(){const r=await providerJson(paypalBase+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(env.PAYPAL_CLIENT_ID+':'+env.PAYPAL_CLIENT_SECRET).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});assert(r.access_token,'PayPal-Authentifizierung fehlgeschlagen.',502);return r.access_token}
 async function pp(resource,method='GET',body,key){const token=await paypalToken();return providerJson(paypalBase+'/v2/checkout/orders'+resource,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json',...(key?{'PayPal-Request-Id':key}:{})},...(body?{body:JSON.stringify(body)}:{})})}
 function returnURL(r,token,provider){return origin+'/angebot.html?return='+provider+'&id='+encodeURIComponent(r.id)}
 async function createPayment(r,token,provider){
  assert(!manual&&!manualOffer(r),'Onlinezahlungen sind deaktiviert. Zahlung nur nach persönlicher Freigabe per Vorkasse oder Rechnung.',503);
  assert(canPay(r),'Angebot nicht mehr gültig, Zahlung bereits in Bearbeitung oder abgeschlossen.',409);assert(providers[provider],'Zahlungsart ist nicht freigeschaltet.',503);
  // One provider attempt per offer prevents overlapping charges. Keep retries idempotent.
  if(r.payment){assert(r.payment.mode===paymentMode,'Zahlung gehört zu einer anderen Umgebung.',409);assert(r.payment.provider===provider,'Eine andere Zahlungsart wurde bereits gestartet. Bitte M&J Print kontaktieren.',409)}
  else {
   const expires=Math.min(Math.floor(clock()/1000)+86390,Math.floor(new Date(r.offer.expiresAt).getTime()/1000));
   if(provider==='stripe')assert(expires>Math.floor(clock()/1000)+1800,'Das Angebot läuft in Kürze ab. Bitte M&J Print kontaktieren.',409);
   r.payment={provider,mode:paymentMode,attempt:randomUUID(),externalId:null,url:null,...(provider==='stripe'?{stripeExpiresAt:expires}:{})};await save(r)
  }
  const destination=returnURL(r,token,provider),cancel=destination.replace('?return=','?cancel='),key='mj-'+r.payment.attempt;
  if(provider==='stripe'){
   let session;
   if(r.payment.externalId){
    session=await stripeReq('checkout/sessions/'+encodeURIComponent(r.payment.externalId));
    await applyStripeStatus(r,session);
    assert(canPay(r)&&session.status==='open'&&session.payment_status==='unpaid','Zahlung nicht erneut starten. Bitte Zahlungsstatus prüfen.',409);
    if(r.payment.url)return {url:r.payment.url}; // Previously created hosted Checkout sessions.
   }else{
    assert(r.payment.stripeExpiresAt>Math.floor(clock()/1000)+1800,'Zahlungssitzung abgelaufen oder unklar. Bitte M&J Print kontaktieren.',409);
    session=await stripeReq('checkout/sessions',{
     mode:'payment',ui_mode:'form',expires_at:String(r.payment.stripeExpiresAt),
     billing_address_collection:'auto','phone_number_collection[enabled]':'false','automatic_tax[enabled]':'false',submit_type:'auto',integration_identifier:'custom_embedded_web_0001',
     'line_items[0][price_data][currency]':'eur','line_items[0][price_data][product_data][name]':'M&J Print Angebot '+r.reference,
     'line_items[0][price_data][unit_amount]':String(r.offer.totalCents),'line_items[0][quantity]':'1',
     client_reference_id:r.id,'metadata[quote_id]':r.id,'payment_intent_data[metadata][quote_id]':r.id,
     customer_email:r.request.customer.email,return_url:destination
    },key);
    assert(typeof session.id==='string'&&session.id.startsWith('cs_'),'Stripe-Sitzung fehlt.',502);
    r.payment.externalId=session.id;await save(r);await applyStripeStatus(r,session);
    assert(canPay(r)&&session.status==='open'&&session.payment_status==='unpaid','Zahlungssitzung nicht verfügbar. Bitte Status prüfen.',409);
   }
   assert(typeof session.client_secret==='string'&&session.client_secret.startsWith(session.id+'_secret_'),'Stripe-Zahlungsformular nicht verfügbar.',502);
   return {client_secret:session.client_secret,publishable_key:stripePublishable};
  }
  if(r.payment.url)return {url:r.payment.url};
  const order=await pp('','POST',{intent:'CAPTURE',purchase_units:[{reference_id:r.id,custom_id:r.id,description:'M&J Print Angebot '+r.reference,amount:{currency_code:'EUR',value:euro(r.offer.totalCents)}}],payment_source:{paypal:{experience_context:{user_action:'PAY_NOW',return_url:destination,cancel_url:cancel,shipping_preference:'NO_SHIPPING'}}}},key);
  assert(typeof order.id==='string'&&/^[A-Za-z0-9]+$/.test(order.id),'PayPal-Bestellnummer fehlt.',502);
  r.payment.externalId=order.id;const link=order.links?.find(v=>v.rel==='approve'||v.rel==='payer-action')?.href;assert(link,'PayPal-Freigabelink fehlt.',502);
  r.payment.url=checkoutUrl(link,'paypal');await save(r);
  return {url:r.payment.url}
 }
 async function acceptManual(r,b,channel='online'){
  assert(manual&&manualOffer(r),'Dieses Angebot wurde noch nicht für Vorkasse oder Rechnung freigegeben.',409);
  assert(b.accepted===true&&r.offer.paymentMethods.includes(b.method),'Bitte gültige Zahlungsart auswählen und den Auftrag bestätigen.');
  if(r.acceptance){assert(r.acceptance.method===b.method,'Das Angebot wurde bereits mit einer anderen Zahlungsart angenommen.',409);return}
  assert(validOffer(r),'Angebot ist abgelaufen, wurde bereits angenommen oder Zahlung wurde gestartet.',409);
  assert(channel!=='online'||quoteMailer.enabled,'Bestätigung per E-Mail derzeit nicht möglich. Bitte M&J Print kontaktieren.',503);
  r.acceptance={method:b.method,channel,at:new Date(clock()).toISOString(),totalCents:r.offer.totalCents,currency:'EUR',mailStatus:'pending'};
  r.paymentMode=paymentMode;r.state='accepted';await save(r);
  try{await quoteMailer.send(buildAcceptanceMail(r));r.acceptance.mailStatus='sent'}
  catch{r.acceptance.mailStatus='failed';console.error('Order confirmation email not confirmed: '+r.reference)}
  await save(r)
 }
 async function markPaid(r,provider,transaction){if(r.paid)return;if(r.state==='offered'){r.paid={provider,mode:paymentMode,transaction,at:new Date(clock()).toISOString(),totalCents:r.offer.totalCents};r.state='paid';await save(r)}}
 function checkStripe(r,s){assert(s.id===r.payment.externalId&&s.client_reference_id===r.id&&s.metadata?.quote_id===r.id&&s.amount_total===r.offer.totalCents&&s.currency==='eur'&&s.livemode===live,'Stripe-Zahlungsdaten stimmen nicht mit dem Angebot überein.',409);return s.payment_status==='paid'&&s.status==='complete'}
 async function applyStripeStatus(r,s,eventType){
  if(checkStripe(r,s)){await markPaid(r,'stripe',String(s.payment_intent||s.id));return}
  const next=s.status==='expired'?'expired':s.status==='complete'?(eventType==='checkout.session.async_payment_failed'||r.payment.status==='failed'?'failed':'pending'):null;
  if(next&&r.payment.status!==next){r.payment.status=next;await save(r)}
 }
 function checkPayPal(r,o){assert(o.id===r.payment.externalId&&o.purchase_units?.length===1,'PayPal-Zahlungsdaten stimmen nicht mit dem Angebot überein.',409);const u=o.purchase_units[0];assert(u.reference_id===r.id&&u.custom_id===r.id&&u.amount?.currency_code==='EUR'&&u.amount?.value===euro(r.offer.totalCents),'PayPal-Betrag stimmt nicht mit dem Angebot überein.',409);const captures=u.payments?.captures||[];const completed=captures.filter(c=>c.status==='COMPLETED');if(o.status==='COMPLETED'&&completed.length===1&&completed[0].amount?.currency_code==='EUR'&&completed[0].amount?.value===euro(r.offer.totalCents))return completed[0].id;return null}
 async function reconcile(r,{capture=false,eventType}={}){
  if(r.paid||!r.payment?.externalId)return;
  assert(r.payment.mode===paymentMode,'Zahlung gehört zu einer anderen Umgebung.',409);
  if(r.payment.provider==='stripe'){
   assert(stripeKey,'Stripe nicht konfiguriert.',503);
   const s=await stripeReq('checkout/sessions/'+encodeURIComponent(r.payment.externalId));await applyStripeStatus(r,s,eventType);
  } else {
   assert(env.PAYPAL_CLIENT_ID&&env.PAYPAL_CLIENT_SECRET,'PayPal nicht konfiguriert.',503);
   let o=await pp('/'+encodeURIComponent(r.payment.externalId));let id=checkPayPal(r,o);
   // Capture only when the payer returned from PayPal, or explicitly requests capture after approval.
   if(!id&&capture&&canPay(r)&&paypalEnabled&&o.status==='APPROVED'){
    o=await pp('/'+encodeURIComponent(r.payment.externalId)+'/capture','POST',{},'capture-'+r.payment.attempt);id=checkPayPal(r,o)
   }
   if(id)await markPaid(r,'paypal',id)
  }
 }
 async function stripeEvent(req,res){
  assert(stripeWebhook&&stripeKey,'Webhook nicht eingerichtet.',503);
  const bytes=await readBody(req,1024*1024),parts=String(req.headers['stripe-signature']||'').split(','),ts=parts.find(v=>v.startsWith('t='))?.slice(2),signatures=parts.filter(v=>v.startsWith('v1=')).map(v=>v.slice(3));
  assert(/^\d+$/.test(ts||'')&&Math.abs(clock()/1000-Number(ts))<=300,'Ungültige Webhook-Signatur.',400);
  const sig=createHmac('sha256',stripeWebhook).update(ts+'.').update(bytes).digest('hex');assert(signatures.some(s=>eq(s,sig)),'Ungültige Webhook-Signatur.',400);
  const event=JSON.parse(bytes.toString('utf8'));
  if(['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired'].includes(event.type)){
   const id=event.data?.object?.metadata?.quote_id;
   if(idOk(id))await lock(id,async()=>{const r=await load(id);if(r.payment?.provider==='stripe'&&r.payment.externalId===event.data.object.id)await reconcile(r,{eventType:event.type})})
  }json(res,200,{received:true})
 }
 const types={'.woff2':'font/woff2','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
 async function staticFile(req,res,url){
  assert(req.method==='GET'||req.method==='HEAD','Methode nicht erlaubt.',405);
  const name=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname==='/admin'?'/studio-admin.html':url.pathname);
  assert(!name.split('/').some(s=>s==='..'||s.startsWith('.'))&&!name.includes('\\'),'Nicht gefunden.',404);
  const file=path.resolve(docs,'.'+name);assert(file.startsWith(docs+path.sep),'Nicht gefunden.',404);const type=types[path.extname(file)];assert(type,'Nicht gefunden.',404);
  let bytes;try{bytes=await fs.readFile(file)}catch{throw Object.assign(new Error('Nicht gefunden.'),{status:404})}
  if(['/index.html','/en.html','/da.html','/studio.html','/studio-start.html'].includes(name)){await catalog.ready;const html=bytes.toString('utf8');bytes=Buffer.from((name==='/studio.html'||name==='/studio-start.html')?catalog.renderStudio(html):catalog.renderHome(html,name==='/en.html'?'en':name==='/da.html'?'da':'de'))}
  const csp=name==='/angebot.html'?"default-src 'self'; img-src 'self' data: blob: https://*.stripe.com https://*.link.com; style-src 'self' 'unsafe-inline'; script-src 'self' https://checkout.stripe.com https://*.js.stripe.com https://js.stripe.com https://maps.googleapis.com; connect-src 'self' https://checkout.stripe.com https://api.stripe.com https://maps.googleapis.com https://link.com https://*.link.com; frame-src https://checkout.stripe.com https://*.js.stripe.com https://js.stripe.com https://hooks.stripe.com https://link.com https://*.link.com; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto: https://checkout.stripe.com":"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:";
  res.writeHead(200,{'Content-Type':type,...noCache,'Content-Security-Policy':csp,'Permissions-Policy':'camera=(), microphone=(), geolocation=()'});res.end(req.method==='HEAD'?undefined:bytes)
 }
 const app=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,origin),route=url.pathname;
   if(route==='/admin/'&&(req.method==='GET'||req.method==='HEAD')){res.writeHead(308,{Location:'/admin',...noCache});return res.end()}
   if(route.startsWith('/catalog-images/')){
    assert(req.method==='GET'||req.method==='HEAD','Methode nicht erlaubt.',405);
    const bytes=await catalog.image(route.slice('/catalog-images/'.length));
    res.writeHead(200,{'Content-Type':'image/webp','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=31536000, immutable'});return res.end(req.method==='HEAD'?undefined:bytes)
   }
   if(route.startsWith('/api/account/'))return await accounts.handle(req,res,route);
   if(!route.startsWith('/api/studio/'))return await staticFile(req,res,url);
   if(route==='/api/studio/stripe-webhook'&&req.method==='POST')return await stripeEvent(req,res);
   if(req.method!=='GET'&&req.method!=='HEAD'){
    assert(!req.headers.origin||eq(req.headers.origin,origin),'Unzulässige Herkunft.',403)
   }
   if(req.method==='GET'&&route==='/api/studio/config')return json(res,200,{quotes:quoteMailer.enabled,providers,accounts:accounts.enabled,paymentMode,paymentPolicy});
   if(route==='/api/studio/quotes'&&req.method==='POST'){
    assert(quoteMailer.enabled,'Online-Anfragen und E-Mail-Versand noch nicht freigeschaltet.',503);
    assert(eq(req.headers.origin,origin)&&req.headers['x-mj-quote']==='1','Unzulässige Herkunft.',403);
    throttle(req,'quote',8,3600000);
    const raw=await bodyJSON(req),id=raw.submissionId;
    assert(idOk(id),'Ungültige Anfragenummer.');
    const request=validateQuote(raw);assert(!manual||['prepayment','invoice','undecided'].includes(request.customer.payment),'Es stehen nur Vorkasse und Rechnung nach persönlicher Freigabe zur Verfügung.');const previews=validatePreviews(raw.previews,request.items.length),fingerprint=hash(JSON.stringify(raw)),reference='MJ-'+id.slice(0,8).toUpperCase();
    return await lock(id,async()=>{
     let record;try{record=await load(id)}catch(err){if(err.status!==404)throw err}
     if(record){
      assert(eq(record.fingerprint,fingerprint),'Anfragenummer bereits verwendet.',409);
      if(record.emailStatus==='sent')return json(res,200,{reference,emailSent:true});
      // Never send a second automatic email after an uncertain SMTP result.
      return json(res,502,{reference,emailSent:false,saved:true,error:'Die Anfrage wurde gespeichert, der E-Mail-Versand konnte nicht bestätigt werden. Bitte M&J Print mit dieser Referenz kontaktieren.'});
     }
     const currentCatalog=catalog.snapshot();
     const descriptions=describeItems(request.items);let estimateCents=0;
     for(const [i,item] of request.items.entries()){
      const product=currentCatalog[item.product],rev=raw.items[i].catalogRevision??0;
      assert(product.active&&Number.isInteger(rev)&&rev===product.revision,'Ein Artikel wurde geändert oder ist nicht mehr verfügbar. Bitte Designstudio neu laden und Artikel erneut wählen.',409);
      item.catalogRevision=product.revision;item.productName=product.names.de;
      if(product.revision)descriptions[i].product=product.names.de;
      estimateCents+=product.priceCents*descriptions[i].quantity
     }
     record={id,reference,fingerprint,itemDescriptions:descriptions,estimateCents,workflow:'new',createdAt:new Date(clock()).toISOString(),state:'requested',request,previews,emailStatus:'pending',offer:null,payment:null,paid:null};
     const message=buildQuoteMail(record,descriptions);
     await persistOriginals(record);await save(record);
     try{accounts.linkQuote(req,id,request.customer.email)}catch{console.error('Could not link saved quote to customer account.')}
     try{await quoteMailer.send(message)}catch{record.emailStatus='failed';await save(record);console.error('Quote email delivery not confirmed: '+reference);return json(res,502,{reference,emailSent:false,saved:true,error:'Die Anfrage wurde gespeichert, der E-Mail-Versand konnte nicht bestätigt werden. Bitte M&J Print mit dieser Referenz kontaktieren.'})}
     record.emailStatus='sent';await save(record);return json(res,201,{reference,emailSent:true})
    })
   }
   if(route==='/api/studio/admin/login'&&req.method==='POST'){
    adminOrigin(req);throttle(req,'admin-login',10,15*60000);const b=await bodyJSON(req,4096);
    assert(strongAdmin&&typeof b.password==='string'&&eq(b.password,adminKey),'Anmeldung fehlgeschlagen.',401);
    cleanSessions();assert(adminSessions.size<100,'Zu viele aktive Verwaltungssitzungen.',429);
    adminSessions.delete(hash(cookieId(req)));const id=randomBytes(32).toString('base64url');adminSessions.set(hash(id),{expires:clock()+sessionTTL,last:clock()});
    res.setHeader('Set-Cookie',cookie(id,sessionTTL/1000));return json(res,200,{authenticated:true})
   }
   if(route==='/api/studio/admin/session'&&req.method==='GET')return json(res,200,{configured:strongAdmin,authenticated:strongAdmin&&!!session(req)});
   if(route==='/api/studio/admin/logout'&&req.method==='POST'){adminOrigin(req);adminSessions.delete(hash(cookieId(req)));res.setHeader('Set-Cookie',cookie('',0));return json(res,200,{authenticated:false})}
   if(route==='/api/studio/admin/catalog'&&req.method==='GET'){admin(req);await catalog.ready;return json(res,200,{products:catalog.snapshot()})}
   if(route==='/api/studio/admin/catalog'&&req.method==='POST'){admin(req);const b=await bodyJSON(req,3*1024*1024);return json(res,200,{product:await catalog.update(b)})}
   if(route==='/api/studio/admin/list'&&req.method==='GET'){
    admin(req);await dataReady;const files=(await fs.readdir(data)).filter(n=>/^[\da-f-]{36}\.json$/.test(n));const records=[];
    for(const n of files)records.push(adminRecord(await load(n.slice(0,-5))));
    records.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    const query=(url.searchParams.get('q')||'').trim().slice(0,120).toLowerCase(),filter=url.searchParams.get('filter')||'all',page=Math.max(1,Math.min(100000,Math.floor(Number(url.searchParams.get('page'))||1))),limit=50;
    const counts={all:records.length,new:records.filter(r=>r.workflow==='new').length,accepted:records.filter(r=>r.acceptance&&!r.paid).length,paid:records.filter(r=>r.paid).length,active:records.filter(r=>!['new','completed'].includes(r.workflow)).length};
    const found=records.filter(r=>(filter==='all'||(filter==='paid'?!!r.paid:filter==='accepted'?!!r.acceptance&&!r.paid:filter==='active'?!['new','completed'].includes(r.workflow):r.workflow===filter))&&(!query||[r.reference,r.customer.name,r.customer.email,r.customer.company,...r.items.map(i=>i.product)].some(v=>String(v||'').toLowerCase().includes(query))));
    return json(res,200,{quotes:found.slice((page-1)*limit,page*limit),total:found.length,page,pages:Math.max(1,Math.ceil(found.length/limit)),counts,paymentMode,paymentPolicy})
   }
   if(route==='/api/studio/admin/workflow'&&req.method==='POST'){
    admin(req);const b=await bodyJSON(req,8192);assert(idOk(b.id)&&['new','in_progress','production','ready','shipped','completed'].includes(b.workflow),'Ungültiger Bearbeitungsstatus.');
    assert(typeof b.internalNote==='string'&&b.internalNote.length<=2000,'Notiz ist zu lang.');
    return await lock(b.id,async()=>{const r=await load(b.id);if((manual||manualOffer(r))&&['production','ready','shipped','completed'].includes(b.workflow)){assert(r.acceptance||r.paid,'Auftrag ist noch nicht angenommen.',409);assert(r.acceptance?.method!=='prepayment'||r.paid,'Bei Vorkasse muss der vollständige Geldeingang bestätigt sein.',409)}r.workflow=b.workflow;r.internalNote=b.internalNote.trim();r.updatedAt=new Date(clock()).toISOString();await save(r);return json(res,200,adminRecord(r,true))})
   }
   if(route==='/api/studio/admin/original'&&req.method==='GET'){
    admin(req);const id=url.searchParams.get('id'),key=url.searchParams.get('key');const r=await load(id),f=originals(r).find(v=>v.key===key);assert(f,'Motiv nicht gefunden.',404);
    // Existing requests retain original bytes in the project; recover older files without re-encoding.
    let bytes;try{bytes=await fs.readFile(originalPath(id,f.key))}catch(e){if(e.code!=='ENOENT')throw e;bytes=f.bytes}
    assert(bytes.equals(f.bytes),'Originaldatei stimmt nicht mit der gespeicherten Anfrage überein.',500);
    res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="'+f.filename+'"','Content-Length':bytes.length,...noCache});return res.end(bytes)
   }
   if(route==='/api/studio/admin/detail'&&req.method==='POST'){
    admin(req);const {id}=await bodyJSON(req,4096);return json(res,200,adminRecord(await load(id),true))
   }
   if(route==='/api/studio/admin/offer'&&req.method==='POST'){
    admin(req);const b=await bodyJSON(req,16384);assert(idOk(b.id),'Ungültige Anfrage.',404);
    return await lock(b.id,async()=>{const r=await load(b.id);assert(r.state==='requested'||(r.state==='offered'&&!r.payment&&!r.acceptance),'Angebot kann nach Zahlungsstart nicht ohne manuelle Prüfung geändert werden.',409);const offer=validateOffer(b,clock(),manual),token=randomBytes(32).toString('base64url');r.offer={...offer,tokenHash:hash(token)};r.state='offered';await save(r);return json(res,200,{reference:r.reference,url:origin+'/angebot.html#id='+encodeURIComponent(r.id)+'&token='+encodeURIComponent(token)})})
   }
   if(route==='/api/studio/admin/accept'&&req.method==='POST'){
    admin(req);const b=await bodyJSON(req,8192);assert(idOk(b.id)&&['email','phone'].includes(b.channel),'Annahme per E-Mail oder Telefon dokumentieren.');
    return await lock(b.id,async()=>{const r=await load(b.id);await acceptManual(r,b,b.channel);return json(res,200,adminRecord(r,true))})
   }
   if(route==='/api/studio/admin/invoice'&&req.method==='POST'){
    admin(req);const b=await bodyJSON(req,8192);assert(idOk(b.id)&&b.confirmed===true,'Rechnungsversand ausdrücklich bestätigen.');
    const number=clean(b.number,80),dueDate=clean(b.dueDate,10);
    assert(number&&number.length<=80&&(!dueDate||(/^\d{4}-\d{2}-\d{2}$/.test(dueDate)&&!Number.isNaN(Date.parse(dueDate))&&new Date(dueDate).toISOString().slice(0,10)===dueDate)),'Gültige Rechnungsnummer und ggf. Fälligkeitsdatum eingeben.');
    return await lock(b.id,async()=>{const r=await load(b.id);assert(r.acceptance&&manualOffer(r)&&!r.payment&&!r.paid,'Rechnung erst nach bestätigter Angebotsannahme dokumentieren.',409);
     if(r.invoice){assert(r.invoice.number===number&&r.invoice.dueDate===dueDate,'Rechnungsversand wurde bereits dokumentiert. Bitte intern prüfen.',409)}
     else{r.invoice={number,dueDate,sentAt:new Date(clock()).toISOString()};await save(r)}
     return json(res,200,adminRecord(r,true))})
   }
   if(route==='/api/studio/admin/manual-paid'&&req.method==='POST'){
    admin(req);const b=await bodyJSON(req,8192);assert(idOk(b.id)&&b.confirmed===true,'Vollständigen Geldeingang ausdrücklich bestätigen.');
    return await lock(b.id,async()=>{const r=await load(b.id);assert(r.acceptance&&r.invoice&&manualOffer(r)&&!r.payment,'Rechnung und Angebotsannahme fehlen.',409);
     if(!r.paid){r.paid={provider:'manual',method:r.acceptance.method,mode:paymentMode,totalCents:r.offer.totalCents,at:new Date(clock()).toISOString()};r.state='paid';await save(r)}
     return json(res,200,adminRecord(r,true))})
   }
   if(route==='/api/studio/admin/reconcile'&&req.method==='POST'){
    admin(req);const {id}=await bodyJSON(req,4096);assert(idOk(id),'Ungültige Anfrage.',404);return await lock(id,async()=>{const r=await load(id);await reconcile(r);return json(res,200,adminRecord(r))})
   }
   if(['/api/studio/offer','/api/studio/accept-offer','/api/studio/start-payment','/api/studio/confirm-payment'].includes(route)&&req.method==='POST'){
    throttle(req,'offer',45,60000);const b=await bodyJSON(req,8192);assert(idOk(b.id),'Angebot nicht gefunden.',404);
    return await lock(b.id,async()=>{const r=await load(b.id);authorize(r,b.token);
     if(route.endsWith('/offer'))return json(res,200,publicOffer(r));
     if(route.endsWith('/accept-offer')){await acceptManual(r,b);return json(res,200,publicOffer(r))}
     if(route.endsWith('/start-payment')){assert(b.accepted===true&&['stripe','paypal'].includes(b.provider),'Kaufbestätigung fehlt.');const checkout=await createPayment(r,b.token,b.provider);return json(res,200,checkout)}
     await reconcile(r,{capture:b.capture===true});return json(res,200,publicOffer(r))
    })
   }
   return json(res,404,{error:'Nicht gefunden.'})
  }catch(err){if(res.headersSent){res.end();return}const status=err.status||500;json(res,status,{error:status===500?'Interner Fehler. Bitte M&J Print kontaktieren.':err.message});if(status>=500)console.error('Shop error',status,err.message)}
 });
 app.requestTimeout=60000;app.on('close',()=>accounts.close());return {app,providers,get quotes(){return quoteMailer.enabled},dataReady,accounts}
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const {app,dataReady}=createShop();await dataReady;const port=Number(process.env.PORT||8080),host=process.env.HOST||'127.0.0.1';app.listen(port,host,()=>console.log('M&J Print server listening on '+host+':'+port))
}
