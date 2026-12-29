'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const money=cents=>(cents/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'}),status=t=>$('adminStatus').textContent=t;
 const paymentNames={prepayment:'Vorkasse',invoice:'Rechnung',undecided:'Noch offen'};
 const states={requested:'Anfrage',offered:'Angebot erstellt',accepted:'Angebot angenommen',paid:'Bezahlt'};
 const workflows={new:'Neu',in_progress:'In Prüfung',production:'In Fertigung',ready:'Abholbereit',shipped:'Versendet',completed:'Abgeschlossen'};
 const mailStates={sent:'E-Mail angenommen',pending:'E-Mail nicht bestätigt',failed:'E-Mail nicht bestätigt',legacy:'Ältere Anfrage'};
 const paymentStates={pending:'Zahlung ausstehend',failed:'Zahlung fehlgeschlagen',expired:'Zahlungssitzung abgelaufen'};
 let records=[],detail=null,link='',page=1,pages=1,products=[],editing=null,imageData=null,removeImage=false,uploading=false,saving=false,productDirty=false,logged=false,tab='orders',detailRequest=0,listRequest=0;
 const node=(type,t,cls)=>{const el=document.createElement(type);if(t!=null)el.textContent=t;if(cls)el.className=cls;return el};
 async function api(route,body){
  const res=await fetch('api/studio/admin/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:{Accept:'application/json','X-MJ-Admin':'1',...(body===undefined?{}:{'Content-Type':'application/json'})},cache:'no-store',...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Die Verwaltung benötigt den eigenen M&J Print Server.');
  const data=await res.json();if(!res.ok){if(res.status===401&&logged)clearSession('Sitzung abgelaufen. Bitte erneut anmelden.');throw Error(data.error||'Server nicht erreichbar.')}return data
 }
 function clearSession(message){
  logged=false;detailRequest++;listRequest++;records=[];detail=null;products=[];editing=null;imageData=null;link='';productDirty=false;
  $('dashboard').hidden=true;$('adminActions').hidden=true;$('loginPanel').hidden=false;$('adminToken').value='';$('loginStatus').textContent=message;
  $('adminList').replaceChildren();$('catalogList').replaceChildren();$('designPreviews').replaceChildren();$('originalFiles').replaceChildren();closeDesign();$('detailItems').replaceChildren();$('detailContact').textContent='';$('internalNote').value='';$('offerSummary').value='';$('offerDelivery').value='';$('offerLinkValue').textContent='';$('detailPanel').hidden=true;$('emptyDetail').hidden=false;$('productEditor').hidden=true;
 }
 function loggedIn(){logged=true;$('loginPanel').hidden=true;$('dashboard').hidden=false;$('adminActions').hidden=false;switchTab('orders');refreshOrders()}
 function switchTab(next){tab=next;$('ordersPanel').hidden=next!=='orders';$('catalogPanel').hidden=next!=='catalog';$('navOrders').setAttribute('aria-pressed',String(next==='orders'));$('navCatalog').setAttribute('aria-pressed',String(next==='catalog'));if(next==='catalog'&&!products.length)refreshCatalog()}
 $('navOrders').onclick=()=>switchTab('orders');$('navCatalog').onclick=()=>switchTab('catalog');
 $('loginForm').onsubmit=async e=>{e.preventDefault();const password=$('adminToken').value;$('adminToken').value='';$('loginButton').disabled=true;try{await api('login',{password});loggedIn()}catch(e){$('loginStatus').textContent=e.message}finally{$('loginButton').disabled=false}};
 $('logout').onclick=async()=>{try{await api('logout',{});clearSession('Abgemeldet.')}catch(e){status('Abmeldung nicht bestätigt. Bitte Browser schließen. '+e.message)}};
 $('refreshAll').onclick=()=>tab==='orders'?refreshOrders():refreshCatalog(true);
 function tag(r){return r.invoice&&!r.paid?'Rechnung versendet':r.paid?(r.paid.mode==='sandbox'||r.paymentMode==='sandbox'?'Testzahlung bestätigt':'Bezahlt'):paymentStates[r.paymentState]||states[r.state]||'Anfrage'}
 function renderList(){
  const list=$('adminList');list.replaceChildren();if(!records.length){list.append(node('p','Keine passenden Aufträge.','muted'));return}
  for(const r of records){const b=node('button',null,'order-item');b.type='button';b.classList.toggle('selected',detail?.id===r.id);const top=node('div',null,'order-row'),badge=node('span',tag(r),'status-tag'+(r.paid?' paid':''));top.append(node('strong',r.reference),badge);b.append(top,node('span',r.customer.name||'—'),node('small',new Date(r.createdAt).toLocaleString('de-DE')+' · '+(workflows[r.workflow]||'Neu')+' · '+r.items.reduce((n,i)=>n+i.quantity,0)+' Stück'));b.onclick=()=>loadDetail(r.id,true);list.append(b)}
 }
 async function refreshOrders(){
  const serial=++listRequest;
  try{const params=new URLSearchParams({q:$('orderSearch').value,filter:$('orderFilter').value,page:String(page)}),out=await api('list?'+params);if(serial!==listRequest||!logged)return;
   records=out.quotes;page=out.page;pages=out.pages;if(page>pages){page=pages;return refreshOrders()}
   $('metricPaidLabel').textContent=out.paymentMode==='sandbox'?'Testzahlungen bestätigt':'Bezahlt';
   for(const [id,k] of [['metricAll','all'],['metricNew','new'],['metricActive','active'],['metricPaid','paid']])$(id).textContent=out.counts[k];
   $('prevPage').disabled=page<=1;$('nextPage').disabled=page>=pages;$('pageInfo').textContent='Seite '+page+' von '+pages+' · '+out.total;renderList();status(out.total+' Auftrag/Aufträge gefunden.');
  }catch(e){if(logged)status(e.message)}
 }
 $('searchForm').onsubmit=e=>{e.preventDefault();page=1;refreshOrders()};$('orderFilter').onchange=()=>{page=1;refreshOrders()};$('prevPage').onclick=()=>{if(page>1){page--;refreshOrders()}};$('nextPage').onclick=()=>{if(page<pages){page++;refreshOrders()}};
 function displayDetail(r,preserveLink=false){
  detail=r;$('detailPanel').hidden=false;$('emptyDetail').hidden=true;$('detailRef').textContent=r.reference;$('detailState').textContent=tag(r);$('detailState').classList.toggle('paid',!!r.paid);
  $('detailContact').textContent=[r.customer.name,r.customer.company,r.customer.email,r.customer.phone,'E-Mail: '+(mailStates[r.emailStatus]||'Unbekannt'),'Lieferung: '+(r.customer.delivery==='shipping'?'Versand '+r.customer.destination:'Abholung'),'Zahlungswunsch: '+(paymentNames[r.customer.payment]||'Noch offen'),r.customer.note].filter(Boolean).join('\n');
  $('detailItems').replaceChildren();for(const i of r.items)$('detailItems').append(node('li',i.product+' · '+i.color+' · '+i.quantity+' Stück\n'+i.sizes+'\n'+(i.positions||[]).map(v=>({front:'Vorne',back:'Hinten',left:'Links',right:'Rechts'}[v]||v)).join(', ')));
  $('detailPrice').textContent=r.items.some(i=>i.special)?'Sonderfarbe: Preis individuell bestätigen.':'Unverbindlicher Richtpreis: ab '+money(r.estimateCents);
  $('designPreviews').replaceChildren();for(const [i,src] of (r.previews||[]).entries()){if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src))continue;const fig=node('figure'),im=node('img'),a=node('a','Vorschau herunterladen');im.src=src;im.alt='Designvorschau '+(i+1)+' · '+(r.items[i]?.product||'Textil');im.decoding='async';const zoom=node('button','Vergrößern','secondary');zoom.type='button';zoom.onclick=()=>{$('designLarge').src=src;$('designLarge').alt=im.alt;$('designDialog').showModal()};im.onclick=zoom.onclick;a.href=src;a.download=r.reference+'-textil-'+(i+1)+'.jpg';fig.append(node('figcaption',im.alt+' · Vorne / Hinten / Links / Rechts'),im,zoom,a);$('designPreviews').append(fig)}
  $('originalFiles').replaceChildren();for(const f of r.originals||[]){const row=node('div',null,'original-row'),label=node('span',(f.name||f.filename)+' · '+(r.items[f.itemIndex]?.product||'Textil')+' · '+({front:'Vorne',back:'Hinten',left:'Links',right:'Rechts'}[f.side]||f.side)+' · '+f.width+' × '+f.height+' px'),a=node('a',f.kind==='edited'?'Bearbeitetes Motiv herunterladen':'Original herunterladen','secondary');a.href='api/studio/admin/original?id='+encodeURIComponent(r.id)+'&key='+encodeURIComponent(f.key);a.download=f.filename;row.append(label,a);$('originalFiles').append(row)}if(!r.originals?.length)$('originalFiles').append(node('p','Keine hochgeladenen Bildmotive.','muted'));
  $('workflow').value=r.workflow||'new';$('internalNote').value=r.internalNote||'';
  $('currentOffer').hidden=!r.offer;$('currentOffer').textContent=r.offer?('Angebot: '+money(r.offer.totalCents)+'\n'+r.offer.summary+'\n'+r.offer.delivery+'\n'+tag(r)+(r.paymentProvider?' · '+r.paymentProvider:'')):'';
  $('refreshTransaction').hidden=!r.paymentProvider||!!r.paid;$('offerForm').hidden=r.state==='paid'||!!r.paymentProvider||!!r.acceptance;
  const manual=r.paymentPolicy!=='online'||r.offer?.policy==='manual';$('manualOfferFields').hidden=!manual;
  $('approvalChannel').value=r.offer?.approvalChannel||'';$('personalApproval').checked=false;$('offerPrepayment').checked=r.offer?.paymentMethods?.includes('prepayment')??true;$('offerInvoice').checked=r.offer?.paymentMethods?.includes('invoice')??false;$('offerPaymentTerms').value=r.offer?.paymentTerms||'';
  $('manualAcceptForm').hidden=!(r.offer?.policy==='manual'&&!r.acceptance&&!r.paid&&new Date(r.offer.expiresAt)>new Date());$('manualAcceptMethod').replaceChildren();for(const method of r.offer?.paymentMethods||[]){const opt=node('option',paymentNames[method]);opt.value=method;$('manualAcceptMethod').append(opt)}$('manualAcceptConfirm').checked=false;
  $('invoiceForm').hidden=!r.acceptance||!!r.invoice||!!r.paid;$('invoiceNumber').value=r.invoice?.number||'';$('invoiceDue').value=r.invoice?.dueDate||'';$('invoiceConfirm').checked=false;
  $('manualPaidForm').hidden=!r.invoice||!!r.paid;$('manualPaidConfirm').checked=false;
  if(r.offer?.paymentTerms)$('currentOffer').textContent+='\nZahlungsbedingungen: '+r.offer.paymentTerms;
  if(r.acceptance)$('currentOffer').textContent+='\nAngenommen: '+paymentNames[r.acceptance.method]+' · '+new Date(r.acceptance.at).toLocaleString('de-DE')+(r.acceptance.mailStatus==='failed'?' · E-Mail nicht bestätigt':'');
  if(r.invoice)$('currentOffer').textContent+='\nRechnung '+r.invoice.number+' versendet'+(r.invoice.dueDate?' · Fällig '+r.invoice.dueDate:'');

  $('offerConfirm').checked=false;$('finalPrice').value=r.offer?(r.offer.totalCents/100).toFixed(2).replace('.',','):'';$('offerSummary').value=r.offer?.summary||'';$('offerDelivery').value=r.offer?.delivery||'';
  if(!preserveLink){$('offerLink').hidden=true;$('offerLinkValue').textContent='';link=''}renderList()
 }
 async function loadDetail(id,scroll=false){
  const serial=++detailRequest;
  try{const r=await api('detail',{id});if(serial!==detailRequest||!logged)return;displayDetail(r);status('Auftrag geladen.');if(scroll&&matchMedia('(max-width:850px)').matches)$('detailPanel').scrollIntoView({block:'start',behavior:'smooth'})}catch(e){if(logged)status(e.message)}
 }
 $('downloadDesign').onclick=()=>{if(!detail?.request)return;const url=URL.createObjectURL(new Blob([JSON.stringify(detail.request,null,2)],{type:'application/json'})),a=node('a');a.href=url;a.download=detail.reference+'-anfrage.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 $('workflowForm').onsubmit=async e=>{e.preventDefault();if(!detail)return;const id=detail.id;try{const r=await api('workflow',{id,workflow:$('workflow').value,internalNote:$('internalNote').value});if(detail?.id===id)displayDetail(r,true);await refreshOrders();status('Bearbeitung gespeichert.')}catch(e){status(e.message)}};
 const cents=value=>{const p=value.trim().replace(',','.');return /^\d{1,5}(\.\d{1,2})?$/.test(p)?Math.round(Number(p)*100):NaN};
 $('offerForm').onsubmit=async e=>{e.preventDefault();if(!detail)return;const id=detail.id,totalCents=cents($('finalPrice').value);if(!Number.isInteger(totalCents)){status('Bitte gültigen EUR-Betrag eingeben.');return}$('createOffer').disabled=true;
  try{const out=await api('offer',{id,totalCents,summary:$('offerSummary').value,delivery:$('offerDelivery').value,expiresDays:Number($('validity').value),confirmed:$('offerConfirm').checked,approvalChannel:$('approvalChannel').value,personalApproval:$('personalApproval').checked,paymentMethods:[...($('offerPrepayment').checked?['prepayment']:[]),...($('offerInvoice').checked?['invoice']:[])],paymentTerms:$('offerPaymentTerms').value});if(detail?.id===id){displayDetail(await api('detail',{id}),true);link=out.url;$('offerLinkValue').textContent=link;$('offerLink').hidden=false}await refreshOrders();status('Angebot erstellt. Link an den Kunden senden.')}catch(e){status(e.message)}finally{$('createOffer').disabled=false}
 };
 function closeDesign(){if($('designDialog').open)$('designDialog').close();$('designLarge').removeAttribute('src')}
 $('closeDesign').onclick=closeDesign;$('designDialog').onclose=()=>$('designLarge').removeAttribute('src');
 async function manualAction(e,route,body,message){e.preventDefault();if(!detail)return;const id=detail.id;try{const r=await api(route,{id,...body});if(detail?.id===id)displayDetail(r,true);await refreshOrders();status(message)}catch(e){status(e.message)}}
 $('manualAcceptForm').onsubmit=e=>manualAction(e,'accept',{method:$('manualAcceptMethod').value,channel:$('manualAcceptChannel').value,accepted:$('manualAcceptConfirm').checked},'Annahme gespeichert.');
 $('invoiceForm').onsubmit=e=>manualAction(e,'invoice',{number:$('invoiceNumber').value,dueDate:$('invoiceDue').value,confirmed:$('invoiceConfirm').checked},'Rechnungsversand dokumentiert.');
 $('manualPaidForm').onsubmit=e=>manualAction(e,'manual-paid',{confirmed:$('manualPaidConfirm').checked},'Geldeingang bestätigt.');
 $('copyOfferLink').onclick=async()=>{if(link)try{await navigator.clipboard.writeText(link);status('Angebotslink kopiert.')}catch{status('Bitte den angezeigten Link manuell kopieren.')}};
 $('mailOfferLink').onclick=()=>{if(link&&detail){const body='Guten Tag '+detail.customer.name+',\n\nIhr individuelles M&J Print-Angebot finden Sie hier:\n'+link+'\n\nBitte prüfen Sie die Angaben vor der Bestellung.\n\nViele Grüße\nM&J Print';location.href='mailto:'+encodeURIComponent(detail.customer.email)+'?subject='+encodeURIComponent('Ihr Angebot '+detail.reference)+'&body='+encodeURIComponent(body)}};
 $('refreshTransaction').onclick=async()=>{if(!detail)return;const id=detail.id;try{const r=await api('reconcile',{id});if(detail?.id===id)await loadDetail(id);await refreshOrders();status('Zahlungsstatus abgeglichen.')}catch(e){status(e.message)}};
 function showImage(el,p,temporary=null){const src=temporary||p.imageUrl;if(src&&(/^(catalog-images\/[a-f0-9]{64}\.webp|data:image\/webp;base64,[A-Za-z0-9+/]+=*)$/.test(src))){el.style.backgroundImage='url("'+src+'")';el.style.backgroundSize='contain';el.style.backgroundPosition='center'}else{el.style.backgroundImage='url("textilien-neutral.webp?v=1")';el.style.backgroundSize='300% 200%';el.style.backgroundPosition=(p.id%3*50)+'% '+(Math.floor(p.id/3)*100)+'%'}}
 function renderCatalog(){const list=$('catalogList');list.replaceChildren();$('catalogCount').textContent=products.filter(p=>p.active).length+' sichtbar';for(const p of products){const b=node('button',null,'catalog-item');b.type='button';b.classList.toggle('selected',editing?.id===p.id);const pic=node('span',null,'catalog-thumb');showImage(pic,p);b.append(pic,node('strong',p.names.de),node('small','ab '+money(p.priceCents)),node('span',p.active?'Sichtbar':'Ausgeblendet','status-tag'));b.onclick=()=>selectProduct(p.id,true);list.append(b)}}
 async function refreshCatalog(confirmDiscard=false){if(saving||uploading)return;if(confirmDiscard&&productDirty&&!confirm('Ungespeicherte Artikeländerungen verwerfen?'))return;try{products=(await api('catalog')).products;const id=editing?.id??products[0]?.id;productDirty=false;selectProduct(id,false);status('Artikel geladen.')}catch(e){status(e.message)}}
 function selectProduct(id,ask){if(uploading||saving)return;if(ask&&productDirty&&!confirm('Ungespeicherte Änderungen verwerfen?'))return;editing=products.find(p=>p.id===id);if(!editing)return;
  imageData=null;removeImage=false;productDirty=false;$('productEditor').hidden=false;$('editorTitle').textContent=editing.names.de+' bearbeiten';$('productActive').checked=editing.active;$('productPrice').value=(editing.priceCents/100).toFixed(2).replace('.',',');
  for(const [lang,suffix] of [['de','De'],['en','En'],['da','Da']]){$('productName'+suffix).value=editing.names[lang];$('productDesc'+suffix).value=editing.descriptions[lang]}
  $('productImage').value='';$('imageStatus').textContent='';showImage($('productPreview'),editing);renderCatalog();
  if(ask&&matchMedia('(max-width:850px)').matches)$('productEditor').scrollIntoView({block:'start',behavior:'smooth'})
 }
 $('productForm').addEventListener('input',()=>{productDirty=true});
 $('cancelProduct').onclick=()=>editing&&selectProduct(editing.id,true);
 $('resetImage').onclick=()=>{if(!editing||uploading)return;imageData=null;removeImage=true;productDirty=true;$('productImage').value='';showImage($('productPreview'),{...editing,imageUrl:null});$('imageStatus').textContent='Standardbild ausgewählt. Änderungen speichern.'};
 $('productImage').onchange=async e=>{const file=e.target.files[0];if(!file||!editing)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024){$('imageStatus').textContent='Bitte JPG, PNG oder WebP bis 20 MB auswählen.';e.target.value='';return}
  uploading=true;$('saveProduct').disabled=true;$('imageStatus').textContent='Bild wird vorbereitet …';let bitmap;
  try{bitmap=await createImageBitmap(file);if(bitmap.width*bitmap.height>50000000)throw Error('Bildabmessungen zu groß.');const ratio=Math.min(1,1200/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);const src=canvas.toDataURL('image/webp',.86);if(!src.startsWith('data:image/webp;')||src.length>2800000)throw Error('Bild konnte nicht als WebP optimiert werden.');imageData=src;removeImage=false;productDirty=true;showImage($('productPreview'),editing,src);$('imageStatus').textContent='Bild vorbereitet. Änderungen speichern.'}catch(e){$('imageStatus').textContent=e.message||'Bild konnte nicht geöffnet werden.';e.target.value=''}finally{bitmap?.close();uploading=false;$('saveProduct').disabled=false}
 };
 $('productForm').onsubmit=async e=>{e.preventDefault();if(!editing||uploading||saving)return;const current=editing,priceCents=cents($('productPrice').value);if(!Number.isInteger(priceCents)){status('Bitte einen gültigen Richtpreis eingeben.');return}const names={},descriptions={};for(const [lang,suffix] of [['de','De'],['en','En'],['da','Da']]){names[lang]=$('productName'+suffix).value;descriptions[lang]=$('productDesc'+suffix).value}
  saving=true;$('saveProduct').disabled=true;try{const {product}=await api('catalog',{id:current.id,revision:current.revision,active:$('productActive').checked,priceCents,names,descriptions,removeImage,...(imageData?{imageData}:{})});if(!logged)return;products=products.map(p=>p.id===product.id?product:p);productDirty=false;saving=false;selectProduct(product.id,false);status('Artikel gespeichert. Die neue Version ist auf dem eigenen Server verfügbar.')}catch(e){status(e.message)}finally{saving=false;$('saveProduct').disabled=false}
 };
 // No passwords or customer data are stored on GitHub Pages or in browser storage.
 (async()=>{try{const conf=await api('session');if(!conf.configured){$('loginStatus').textContent='Die Verwaltung ist noch nicht auf dem Server eingerichtet.';return}$('adminToken').disabled=false;$('loginButton').disabled=false;$('loginStatus').textContent='';if(conf.authenticated)loggedIn()}catch{$('loginStatus').textContent='Die Verwaltung benötigt den eigenen M&J Print Server. Auf der GitHub-Vorschau ist keine Anmeldung möglich.'}})()
})();
