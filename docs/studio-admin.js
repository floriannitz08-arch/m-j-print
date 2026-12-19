'use strict';
(()=>{
 const $=id=>document.getElementById(id);let token='',records=[],detail=null,link='',busy=false;
 const euro=cents=>(cents/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'}),status=t=>$('adminStatus').textContent=t;
 const states={requested:'Anfrage',offered:'Angebot erstellt',paid:'Bezahlt'};
 const mailStates={sent:'E-Mail angenommen',pending:'E-Mail nicht bestätigt',failed:'E-Mail nicht bestätigt',legacy:'Ältere Anfrage'};
 async function api(route,body){
  const res=await fetch('api/studio/admin/'+route,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Server nicht erreichbar.');return data
 }
 function renderList(){const list=$('adminList');list.replaceChildren();if(!records.length){const p=document.createElement('p');p.textContent='Noch keine Anfragen.';list.append(p)}
  for(const r of records){const b=document.createElement('button');b.className='admin-item';if(detail?.id===r.id)b.classList.add('selected');b.textContent=r.reference+' · '+states[r.state]+' · '+(mailStates[r.emailStatus]||'E-Mail-Status unbekannt')+' · '+r.customer.name+' · '+new Date(r.createdAt).toLocaleDateString('de-DE');b.onclick=()=>loadDetail(r.id);list.append(b)}
 }
 async function refresh(){if(busy)return;busy=true;try{records=(await api('list')).quotes;$('adminPanel').hidden=false;$('adminActions').hidden=false;$('loginForm').hidden=true;renderList();status(records.length+' Anfrage(n) geladen.')}catch(e){status(e.message);logout(false)}finally{busy=false}}
 function displayDetail(r){detail=r;$('detailPanel').hidden=false;$('detailRef').textContent=r.reference+' · '+states[r.state];$('detailContact').textContent=[r.customer.name,r.customer.company,r.customer.email,r.customer.phone,'E-Mail-Status: '+(mailStates[r.emailStatus]||'Unbekannt'),'Lieferung: '+r.customer.delivery+' '+r.customer.destination,r.customer.payment&&r.customer.payment!=='undecided'?'Zahlungswunsch: '+r.customer.payment:'',r.customer.note].filter(Boolean).join('\n');$('detailItems').replaceChildren();for(const i of r.items){const li=document.createElement('li');li.textContent=i.product+' · '+i.color+' · '+i.quantity+' Stück\n'+i.sizes+'\n'+i.positions.join(', ');$('detailItems').append(li)}$('detailPrice').textContent=r.items.some(i=>i.special)?'Sonderfarbe: Preis und Verfügbarkeit individuell bestätigen.':'Unverbindliche Richtpreise: ab '+euro(r.estimateCents);
  $('currentOffer').hidden=!r.offer;$('currentOffer').textContent=r.offer?('Angebot: '+euro(r.offer.totalCents)+' · '+r.offer.summary+' · '+r.offer.delivery+(r.paid?' · Zahlung bestätigt':'')+(r.paymentProvider?' · Zahlungsart: '+r.paymentProvider:'')):'';
  $('refreshTransaction').hidden=!r.paymentProvider||!!r.paid;$('offerForm').hidden=r.state==='paid'||!!r.paymentProvider;$('offerConfirm').checked=false;
  $('finalPrice').value=r.offer?(r.offer.totalCents/100).toFixed(2).replace('.',','):'';$('offerSummary').value=r.offer?.summary||'';$('offerDelivery').value=r.offer?.delivery||'';$('offerLink').hidden=true;link='';renderList()
 }
 async function loadDetail(id){try{displayDetail(await api('detail',{id}));status('Anfrage geladen.')}catch(e){status(e.message)}}
 function logout(clear=true){token='';records=[];detail=null;link='';$('adminToken').value='';$('loginForm').hidden=false;$('adminPanel').hidden=true;$('adminActions').hidden=true;$('detailPanel').hidden=true;$('adminList').replaceChildren();if(clear)status('Abgemeldet.')}
 $('loginForm').onsubmit=e=>{e.preventDefault();token=$('adminToken').value;$('adminToken').value='';refresh()};$('refreshOrders').onclick=refresh;$('logout').onclick=()=>logout();
 $('downloadDesign').onclick=()=>{if(!detail?.request)return;const url=URL.createObjectURL(new Blob([JSON.stringify(detail.request,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=detail.reference+'-anfrage.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
 $('offerForm').onsubmit=async e=>{e.preventDefault();if(!detail||busy)return;const p=$('finalPrice').value.trim().replace(',','.');if(!/^\d{1,5}(\.\d{1,2})?$/.test(p)){status('Bitte einen gültigen EUR-Betrag eingeben.');return}const totalCents=Math.round(Number(p)*100);busy=true;$('createOffer').disabled=true;
  try{const r=await api('offer',{id:detail.id,totalCents,summary:$('offerSummary').value,delivery:$('offerDelivery').value,expiresDays:Number($('validity').value),confirmed:$('offerConfirm').checked});link=r.url;$('offerLinkValue').textContent=link;$('offerLink').hidden=false;status('Angebot erstellt. Link manuell an die Kundin oder den Kunden senden.');$('offerConfirm').checked=false}
  catch(e){status(e.message)}finally{busy=false;$('createOffer').disabled=false}
 };
 $('copyOfferLink').onclick=async()=>{if(link)try{await navigator.clipboard.writeText(link);status('Angebotslink kopiert.')}catch{status('Bitte den angezeigten Link manuell kopieren.')}};
 $('mailOfferLink').onclick=()=>{if(link&&detail){const body='Guten Tag '+detail.customer.name+',\n\nIhr individuelles M&J Print-Angebot finden Sie hier:\n'+link+'\n\nBitte prüfen Sie die Angaben vor der Bestellung.\n\nViele Grüße\nM&J Print';location.href='mailto:'+encodeURIComponent(detail.customer.email)+'?subject='+encodeURIComponent('Ihr Angebot '+detail.reference)+'&body='+encodeURIComponent(body)}};
 $('refreshTransaction').onclick=async()=>{if(!detail)return;try{await api('reconcile',{id:detail.id});await loadDetail(detail.id)}catch(e){status(e.message)}};
})();

