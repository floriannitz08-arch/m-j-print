'use strict';
(() => {
const MAX_CART=20, MAX_BYTES=28*1024*1024;
let cart=[], editId=null, lastRequest=null, serverAvailable=false, accountFeatures=false, submitting=false;
const quoteUIAllowed=()=>!studioPreviewOnly&&(!studioHosted||serverAvailable);
const copy=v=>JSON.parse(JSON.stringify(v));
const totalQty=s=>sizes.reduce((n,k)=>n+(s.qty[k]||0),0);
const amount=s=>Math.round(products[s.product][1]*100)*totalQty(s);
const allowedFor=s=>['front','back','left','right'];
const activeViews=s=>allowedFor(s).filter(k=>s.objects[k]?.length);
const totalCart=()=>cart.reduce((n,i)=>n+totalQty(i.project),0);
const totalAmount=()=>cart.reduce((n,i)=>n+amount(i.project),0);
const sizeSummary=s=>sizes.filter(k=>s.qty[k]>0).map(k=>k+': '+s.qty[k]).join(' · ');
const projSummary=s=>products[s.product][0]+' · '+colors[s.color][0];
const endpoint=name=>new URL('api/studio/'+name,location.href).href;
function cleanedProject(s){const p=copy(s);p.selected=null;p.view='front';for(const v of Object.keys(p.objects))if(!allowedFor(p).includes(v))p.objects[v]=[];return p}
function thumbnail(project){
 const previous=state;try{state={...project,view:'front',selected:null};const c=document.createElement('canvas');c.width=c.height=600;draw(c.getContext('2d'),true);return c.toDataURL('image/webp',.8)}finally{state=previous}
}
function setEdit(id){editId=id;$('cartEditNote').hidden=!id;$('cartAdd').textContent=id?tr('Warenkorb aktualisieren'):tr('In den Warenkorb');$('request').textContent=id?tr('Aktualisieren und anfragen'):tr('Direkt anfragen')}
function renderCart(){
 $('cartCount').textContent=String(cart.length);
 $('cartQty').textContent=totalCart()+' '+(studioLang==='en'&&totalCart()===1?'item':tr('Stück'));$('cartSubtotal').textContent=cart.length?tr('ab')+' '+currency(totalAmount()/100):'–';
 $('cartCheckout').disabled=!cart.length||!quoteUIAllowed();$('cartCheckout').hidden=!quoteUIAllowed();$('cartExport').disabled=!cart.length;
 $('cartItems').replaceChildren();
 if(!cart.length){const p=document.createElement('p');p.className='empty';p.textContent=tr('Noch keine Textilien im Warenkorb.');$('cartItems').append(p);return}
 for(const item of cart){
  const box=document.createElement('article');box.className='cart-item';
  const picture=document.createElement('img');picture.alt=tr('Vorschau')+' '+products[item.project.product][0];picture.src=thumbnail(item.project);
  const info=document.createElement('div'),h=document.createElement('h3'),detail=document.createElement('p'),views=document.createElement('p'),price=document.createElement('p');
  h.textContent=projSummary(item.project);detail.textContent=sizeSummary(item.project);views.textContent=activeViews(item.project).map(v=>labels[v]).join(' · ')||tr('Ohne Motiv');price.className='price';price.textContent=tr('ab')+' '+currency(amount(item.project)/100);info.append(h,detail,views,price);
  const buttons=document.createElement('div');buttons.className='cart-actions';
  const edit=document.createElement('button');edit.textContent=tr('Bearbeiten');edit.onclick=()=>{transact(()=>{state=copy(item.project);state.selected=null;preview=false});setEdit(item.id);$('cartDialog').close();notify('Warenkorbposition geladen. Änderungen anschließend aktualisieren.');$('studio').focus()};
  const remove=document.createElement('button');remove.textContent=tr('Entfernen');remove.setAttribute('aria-label',projSummary(item.project)+' '+tr('entfernen'));remove.onclick=()=>{cart=cart.filter(v=>v.id!==item.id);if(editId===item.id)setEdit(null);renderCart()};
  buttons.append(edit,remove);box.append(picture,info,buttons);$('cartItems').append(box)
 }
}
function addToCart(){
 if(totalQty(state)<=0){notify('Bitte wähle mindestens eine Größe und Menge.');return false}
 if(cart.length>=MAX_CART&&!editId){notify(studioLang==='en'?'Maximum '+MAX_CART+' different garments per request.':studioLang==='da'?'Maks. '+MAX_CART+' forskellige tekstiler pr. forespørgsel.':'Maximal '+MAX_CART+' unterschiedliche Textilien pro Anfrage.');return false}
 const item={id:editId||uid(),project:cleanedProject(state)};
 const next=editId?cart.map(v=>v.id===editId?item:v):[...cart,item];
 if(new Blob([JSON.stringify(next)]).size>MAX_BYTES){notify('Die Motive sind zusammen zu groß. Bitte reduziere Bilddateien oder teile die Anfrage auf.');return false}
 cart=next;setEdit(null);renderCart();notify('Textil im Warenkorb gespeichert.');return true
}
function showCart(){renderCart();$('cartDialog').showModal()}
$('cartOpen').onclick=showCart;$('cartClose').onclick=()=>$('cartDialog').close();
$('cartAdd').onclick=()=>{if(addToCart())showCart()};
$('request').onclick=()=>{if(addToCart())showCheckout()};
$('cartCheckout').onclick=()=>{$('cartDialog').close();showCheckout()};
$('cartExport').onclick=()=>{download(new Blob([JSON.stringify({format:'mj-print-cart-v2',items:cart.map(i=>i.project)})],{type:'application/json'}),'mj-print-warenkorb.json');notify('Warenkorb gespeichert.')};
$('cartImport').onclick=()=>$('cartFile').click();
$('cartFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try {
  if(f.size>MAX_BYTES)throw Error('Datei ist zu groß.');
  const raw=JSON.parse(await f.text());
  if(!['mj-print-cart-v2','mj-print-quote-v2'].includes(raw.format)||!Array.isArray(raw.items)||!raw.items.length||raw.items.length>MAX_CART)throw Error('Ungültiger Warenkorb.');
  const next=[];
  for(const item of raw.items){
   const project=sanitizeProject({format:'mj-print-studio-v1',state:item});
   if(totalQty(project)<=0)throw Error('Menge fehlt.');
   for(const o of Object.values(project.objects).flat().filter(o=>o.type==='image')){
    const im=await decode(o.src);if(im.naturalWidth*im.naturalHeight>50000000)throw Error('Bild zu groß.');
    o.aspect=im.naturalWidth/im.naturalHeight;o.pixelWidth=im.naturalWidth;o.pixelHeight=im.naturalHeight;imgCache.set(o.src,im)
   }
   next.push({id:uid(),project:cleanedProject(project)})
  }
  cart=next;setEdit(null);renderCart();notify('Warenkorb geöffnet.')
 } catch(err){notify(tr('Warenkorb nicht geöffnet: ')+tr(err.message||'Ungültige Datei'))}
};
function showCheckout(){
 if(!quoteUIAllowed()){notify('Online-Anfragen und Zahlungen sind in dieser Vorschau noch nicht aktiviert.');return}
 if(!cart.length)return;
 $('checkoutSummary').textContent=studioLang==='en'?cart.length+' design(s) · '+totalCart()+' items · Indicative price from '+currency(totalAmount()/100)+' (plus any shipping). No binding purchase.':studioLang==='da'?cart.length+' design · '+totalCart()+' stk. · Vejledende pris fra '+currency(totalAmount()/100)+' (evt. fragt). Intet bindende køb.':cart.length+' Gestaltung(en) · '+totalCart()+' Stück · Richtpreis ab '+currency(totalAmount()/100)+' (zzgl. ggf. Versand). Kein verbindlicher Kauf.';
 $('checkoutStatus').textContent='';$('offlineActions').hidden=true;$('checkoutForm').hidden=false;lastRequest=null;$('checkoutMode').textContent=serverAvailable?tr('Deine Anfrage und Motive werden erst beim Absenden an M&J Print übertragen. Kein Onlinekauf und keine Zahlung.'):tr('Offline-Vorschau: Speichere deine Anfrage und sende sie als Anhang per E-Mail. Es werden keine Daten im Hintergrund übertragen.');
 $('checkoutDialog').showModal();prefillAccount()
}
$('checkoutClose').onclick=()=>{$('checkoutDialog').close();$('checkoutStatus').textContent=''};
let checkoutAddresses=[];
async function prefillAccount(){
 $('savedAddressField').hidden=true;checkoutAddresses=[];
 if(!accountFeatures||!serverAvailable)return;
 try{const response=await fetch(endpoint('../account/me'),{credentials:'same-origin',cache:'no-store'});if(!response.ok)return;const {account}=await response.json();if(!account||!$('checkoutDialog').open)return;
 if(!$('buyerName').value)$('buyerName').value=account.name;
 if(!$('buyerEmail').value)$('buyerEmail').value=account.email;
 if(!$('buyerCompany').value)$('buyerCompany').value=account.company;
 checkoutAddresses=account.addresses||[];$('savedAddress').replaceChildren();
 const empty=document.createElement('option');empty.value='';empty.textContent=tr('Adresse wählen');$('savedAddress').append(empty);
 for(const a of checkoutAddresses){const opt=document.createElement('option');opt.value=a.id;opt.textContent=[a.name,a.postal,a.city,a.country].join(' · ');$('savedAddress').append(opt)}
 $('savedAddressField').hidden=$('delivery').value!=='shipping'||!checkoutAddresses.length;
 }catch{}
}
$('savedAddress').onchange=()=>{const a=checkoutAddresses.find(v=>v.id===$('savedAddress').value);if(a)$('destination').value=a.country+', '+a.postal};
$('delivery').onchange=()=>{const shipping=$('delivery').value==='shipping';$('savedAddressField').hidden=!shipping||!checkoutAddresses.length;$('destinationField').hidden=!shipping;$('destination').required=shipping;if(!shipping)$('destination').value=''};
function getRequest(){
 return {format:'mj-print-quote-v2',items:cart.map(i=>cleanedProject(i.project)),customer:{name:$('buyerName').value.trim(),email:$('buyerEmail').value.trim(),company:$('buyerCompany').value.trim(),delivery:$('delivery').value,destination:$('delivery').value==='shipping'?$('destination').value.trim():'',note:$('buyerNote').value.trim(),payment:document.querySelector('input[name="payment"]:checked')?.value||'stripe'},consent:$('requestConsent').checked}
}
function requestFile(){if(!lastRequest)return;download(new Blob([JSON.stringify(lastRequest,null,2)],{type:'application/json'}),'mj-print-angebotsanfrage.json')}
function mailDraft(){
 if(!lastRequest)return;
 const req=lastRequest,c=req.customer,lines=req.items.map((s,i)=>(i+1)+'. '+projSummary(s)+' | '+sizeSummary(s)+' | '+(activeViews(s).map(v=>labels[v]).join(', ')||'ohne Motiv'));
 const body=['Hallo M&J Print,','','ich bitte um ein unverbindliches Angebot für:',...lines,'','Name: '+c.name,'Firma: '+c.company,'E-Mail: '+c.email,'Lieferung: '+(c.delivery==='shipping'?'Versand '+c.destination:'Abholung in Flensburg'),'Zahlungswunsch: '+(c.payment==='paypal'?'PayPal':'Stripe (Karte / Wallet)'),'Anmerkungen: '+c.note,'','Die gespeicherte Anfrage mit den Motiven füge ich als JSON-Datei bei.','Vielen Dank!'].join('\n');
 location.href='mailto:info@mj-print.de?subject='+encodeURIComponent('Unverbindliche M&J Designstudio-Anfrage')+'&body='+encodeURIComponent(body)
}
$('saveRequest').onclick=requestFile;$('mailRequest').onclick=mailDraft;
$('checkoutForm').onsubmit=async e=>{
 e.preventDefault();if(!quoteUIAllowed()||submitting||!cart.length)return;
 const req=getRequest();if(!req.customer.name||!req.customer.email||!req.consent){$('checkoutStatus').textContent=tr('Bitte Namen, E-Mail und Bestätigung prüfen.');return}
 if(new Blob([JSON.stringify(req)]).size>MAX_BYTES){$('checkoutStatus').textContent=tr('Die Anfrage ist zu groß. Bitte teile sie auf.');return}
 lastRequest=req;
 if(!serverAvailable){$('checkoutForm').hidden=true;$('offlineActions').hidden=false;$('checkoutStatus').textContent='';notify('Anfrage vorbereitet. Bitte Datei speichern und manuell an die E-Mail anhängen.');return}
 submitting=true;$('checkoutSubmit').disabled=true;$('checkoutStatus').textContent=tr('Anfrage wird übertragen …');
 try{
  const res=await fetch(endpoint('quotes'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(req)});
  const data=await res.json();if(!res.ok||!data.reference)throw Error(data.error||'Übertragung nicht möglich.');
  $('checkoutMode').textContent='Anfrage '+data.reference+' wurde gespeichert. M&J Print prüft dein Design und sendet dir ein individuelles Angebot.';$('checkoutStatus').textContent='Anfrage '+data.reference+' gespeichert. M&J Print prüft dein Design und sendet dir ein individuelles Angebot. Es wurde keine Zahlung ausgelöst.';$('checkoutForm').hidden=true;$('offlineActions').hidden=true;cart=[];setEdit(null);renderCart();lastRequest=null;
 }catch(err){
  $('checkoutStatus').textContent=tr('Keine bestätigte Übertragung. Du kannst die Anfrage herunterladen und per E-Mail senden. ')+(err.message||'');$('offlineActions').hidden=false
 }finally{submitting=false;$('checkoutSubmit').disabled=false}
};
async function checkServer(){
 if(!/^https?:$/.test(location.protocol)||studioPreviewOnly)return;
 try{const r=await fetch(endpoint('config'),{headers:{Accept:'application/json'},cache:'no-store'});if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return;const conf=await r.json();serverAvailable=conf.quotes===true;accountFeatures=conf.accounts===true;
 if(serverAvailable){$('previewBanner').hidden=true;$('request').hidden=false;$('request').removeAttribute('aria-hidden');$('request').disabled=totalQty(state)<=0;if($('request').nextElementSibling)$('request').nextElementSibling.textContent=tr('Endpreis und Verfügbarkeit werden von M&J Print bestätigt. Bezahlt wird erst nach einem bestätigten Angebot.');renderCart();$('checkoutMode').textContent=tr('Deine Anfrage und Motive werden erst beim Absenden an M&J Print übertragen. Kein Onlinekauf und keine Zahlung.');$('checkoutSubmit').textContent=tr('Angebot anfordern')}
 }catch{}
}
function chooseShape(text,idx){
 const t=text.toLowerCase(),theme=[[/berg|bjerg|mountain|hike|wander|natur/,'mountain'],[/lieb|love|herz|hjerte|kærlighed|hochzeit/,'heart'],[/sport|power|gym|blitz|speed|fit/,'bolt'],[/krone|king|queen|royal/,'crown'],[/wasser|meer|nord|ozean|ocean|surf/,'wave'],[/verein|team|club|schild|crew/,'shield']];
 const chosen=theme.find(([re])=>re.test(t))?.[1]||'star';
 return [chosen,'diamond','star'][idx%3]===chosen&&idx? 'circle':[chosen,'diamond','star'][idx%3]
}
function buildMotif(text,style,color,variant){
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');const shape=chooseShape(text,variant),v=variant%3;
 const h=(hex)=>{const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return a[0]*.299+a[1]*.587+a[2]*.114>135?'#222222':'#f7f1df'};
 const contrast=h(color),words=text.trim().toUpperCase().split(/\s+/),line1=words.slice(0,Math.ceil(words.length/2)).join(' '),line2=words.slice(Math.ceil(words.length/2)).join(' ');
 function lettering(line,y,maxWidth,fontSize=116){if(!line)return;let n=fontSize;g.font='800 '+n+'px '+(style==='minimal'?'Georgia':'Arial');while(g.measureText(line).width>maxWidth&&n>24){n-=3;g.font='800 '+n+'px '+(style==='minimal'?'Georgia':'Arial')}g.textAlign='center';g.textBaseline='middle';g.fillText(line,512,y)}
 g.lineJoin='round';g.lineCap='round';
 if(style==='badge'){
  g.strokeStyle=color;g.lineWidth=20;g.beginPath();g.arc(512,512,425,0,Math.PI*2);g.stroke();g.lineWidth=4;g.beginPath();g.arc(512,512,388,0,Math.PI*2);g.stroke();
  g.save();g.translate(512,365);g.fillStyle=color;drawShape(g,shape,300,260);g.restore();g.fillStyle=color;lettering(line1,line2?600:645,650,110);lettering(line2,728,650,105);g.fillRect(385,803,254,12);
 }else if(style==='minimal'){
  g.fillStyle=color;g.save();g.translate(512,355);drawShape(g,shape,285,230);g.restore();lettering(line1,line2?575:630,850,122);lettering(line2,708,850,122);g.fillRect(332,797,360,9);
 }else{
  g.save();g.translate(512,376);g.fillStyle=color;drawShape(g,shape,350,285);g.restore();g.fillStyle=color;g.fillRect(70,570,884,line2?305:185);g.fillStyle=contrast;lettering(line1,line2?650:665,810,130);lettering(line2,786,810,120)
 }
 // Each graphic is generated locally as a transparent bitmap, never a remote upload.
 return c.toDataURL('image/png')
}
$('assistOpen').onclick=()=>{$('assistDialog').showModal()};$('assistClose').onclick=()=>$('assistDialog').close();
$('assistGenerate').onclick=()=>{
 const t=$('assistText').value.trim();if(!t){$('assistText').focus();notify('Bitte ein Thema oder einen Text eingeben.');return}
 const style=$('assistStyle').value,color=$('assistColor').value;$('assistGallery').replaceChildren();
 for(let i=0;i<3;i++){const src=buildMotif(t,style,color,i),b=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');b.className='assist-option';img.src=src;img.alt=tr('Motivvorschlag')+' '+(i+1);label.textContent=tr('Verwenden');b.append(img,label);b.onclick=async()=>{try{const im=await decode(src);imgCache.set(src,im);addObject({type:'image',src,name:tr('Motiv: ')+t,aspect:1,pixelWidth:1024,pixelHeight:1024,scale:.7});$('assistDialog').close()}catch{notify('Motiv konnte nicht geöffnet werden.')}};$('assistGallery').append(b)}
};
$('openProject').addEventListener('click',()=>setEdit(null));
renderCart();checkServer();
})();

