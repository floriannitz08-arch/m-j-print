'use strict';
(()=>{
 const $=id=>document.getElementById(id),fragment=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);
 const id=fragment.get('id')||query.get('id'),returnProvider=query.get('return');
 let token=fragment.get('token'),quote=null,busy=false;
 // Keep the offer token out of payment-provider redirect URLs. Session storage is scoped to the return flow.
 try{if(id&&token)sessionStorage.setItem('mj-offer-'+id,token);else if(id)token=sessionStorage.getItem('mj-offer-'+id)}catch{}
 const currency=n=>(n/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'}),status=t=>$('publicStatus').textContent=t;
 async function call(route,body={}){
  const res=await fetch('api/studio/'+route,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({id,token,...body})});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Angebot konnte nicht abgerufen werden.');return data
 }
 function controls(){const allow=quote&&!quote.paid&&!busy&&$('purchaseConsent').checked;for(const [id,p] of [['payStripe','stripe'],['payPaypal','paypal']])$(id).disabled=!(allow&&quote.providers[p]&&(!quote.paymentProvider||quote.paymentProvider===p))}
 function render(q){
  quote=q;$('offerContent').hidden=false;$('reference').textContent='Angebot '+q.reference;$('itemList').replaceChildren();for(const item of q.items){const li=document.createElement('li');li.textContent=item.product+' · '+item.color+' · '+item.quantity+' Stück\n'+item.sizes;$('itemList').append(li)}
  $('summary').textContent=q.offer.summary;$('deliveryText').textContent=q.offer.delivery;$('expires').textContent='Gültig bis '+new Date(q.offer.expiresAt).toLocaleString('de-DE');$('total').textContent=currency(q.offer.totalCents);
  const any=q.providers.stripe||q.providers.paypal;$('paymentArea').hidden=q.paid||!any;$('refreshPayment').hidden=q.paid||!q.paymentProvider;
  if(q.paid){status('Zahlung bestätigt. Vielen Dank! M&J Print prüft die Fertigstellung deines Auftrags.');$('paymentStatus').textContent='Bezahlt: '+currency(q.offer.totalCents)}
  else if(q.paymentMode==='sandbox')status('Zahlungs-Testumgebung. Es wird kein reales Geld abgebucht.');
  else if(!any)status('Die Onlinezahlung ist nicht verfügbar. Bitte kontaktiere M&J Print.');
  else status('Bitte prüfe dein Angebot vor der Zahlung.');
  if(q.paymentProvider&&!q.paid)$('paymentStatus').textContent='Zahlung mit '+(q.paymentProvider==='stripe'?'Stripe':'PayPal')+' wurde begonnen. Der Status wird beim Zahlungsanbieter geprüft.';
  controls()
 }
 async function start(provider){if(busy||!$('purchaseConsent').checked)return;busy=true;controls();$('paymentStatus').textContent='Zahlungsseite wird vorbereitet …';
  try{const data=await call('start-payment',{provider,accepted:true});const u=new URL(data.url);if(u.protocol!=='https:'||!(provider==='stripe'?u.hostname==='checkout.stripe.com':['www.paypal.com','www.sandbox.paypal.com'].includes(u.hostname)))throw Error('Ungültige Zahlungsadresse.');location.assign(u.href)}
  catch(e){$('paymentStatus').textContent=e.message;busy=false;controls()}
 }
 async function refresh(capture=false){if(busy)return;busy=true;controls();try{render(await call('confirm-payment',{capture}))}catch(e){$('paymentStatus').textContent=e.message}finally{busy=false;controls()}}
 $('purchaseConsent').onchange=controls;$('payStripe').onclick=()=>start('stripe');$('payPaypal').onclick=()=>start('paypal');$('refreshPayment').onclick=()=>refresh(false);
 (async()=>{if(!id||!token){status('Öffne den persönlichen Angebotslink, den du von M&J Print erhalten hast.');return}try{render(await call('offer'));if(returnProvider==='stripe'||returnProvider==='paypal')await refresh(returnProvider==='paypal')}catch(e){status(e.message)}})()
})();
