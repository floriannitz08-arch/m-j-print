'use strict';
(()=>{
 const $=id=>document.getElementById(id),fragment=new URLSearchParams(location.hash.slice(1)),query=new URLSearchParams(location.search);
 const id=fragment.get('id')||query.get('id'),returnProvider=query.get('return');
 let token=fragment.get('token'),quote=null,busy=false,mounted=false,form=null,stripeLoading=null;
 // Keep the offer token out of payment-provider redirect URLs.
 try{if(id&&token){sessionStorage.setItem('mj-offer-'+id,token);history.replaceState(null,'',location.pathname+'?id='+encodeURIComponent(id))}else if(id)token=sessionStorage.getItem('mj-offer-'+id)}catch{}
 const currency=n=>(n/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'}),status=t=>$('publicStatus').textContent=t;
 async function call(route,body={}){
  const res=await fetch('api/studio/'+route,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({id,token,...body})});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Angebot konnte nicht abgerufen werden.');return data
 }
 function controls(){const allow=quote&&!quote.paid&&!busy&&!mounted&&$('purchaseConsent').checked;for(const [id,p] of [['payStripe','stripe'],['payPaypal','paypal']])$(id).disabled=!(allow&&quote.providers[p]&&(!quote.paymentProvider||quote.paymentProvider===p));$('purchaseConsent').disabled=busy||mounted;$('refreshPayment').disabled=busy;$('acceptOrder').disabled=busy||!quote?.canAccept||!$('manualConsent').checked||!($('methodPrepayment').checked||$('methodInvoice').checked)}
 function clearForm(){if(form){try{form.destroy()}catch{}form=null}mounted=false;$('checkout-form').replaceChildren();$('checkout-form').hidden=true}
 function render(q){
  quote=q;$('offerContent').hidden=false;$('reference').textContent='Angebot '+q.reference;$('itemList').replaceChildren();for(const item of q.items){const li=document.createElement('li');li.textContent=item.product+' · '+item.color+' · '+item.quantity+' Stück\n'+item.sizes;$('itemList').append(li)}
  $('summary').textContent=q.offer.summary;$('deliveryText').textContent=q.offer.delivery;$('expires').textContent='Gültig bis '+new Date(q.offer.expiresAt).toLocaleString('de-DE');$('total').textContent=currency(q.offer.totalCents);
  const manual=q.paymentPolicy==='manual';
  $('manualTerms').hidden=!manual||!q.offer.paymentTerms;$('manualTermsText').textContent=q.offer.paymentTerms||'';
  $('manualArea').hidden=!manual||!q.canAccept;$('acceptanceSummary').hidden=!manual||!q.acceptance;
  if(manual){
   const methods=q.offer.paymentMethods||[],pre=methods.includes('prepayment'),inv=methods.includes('invoice');
   $('prepaymentOption').hidden=!pre;$('invoiceOption').hidden=!inv;$('methodPrepayment').disabled=!pre;$('methodInvoice').disabled=!inv;
   if(!pre)$('methodPrepayment').checked=false;if(!inv)$('methodInvoice').checked=false;
   if(!$('methodPrepayment').checked&&!$('methodInvoice').checked){$('methodPrepayment').checked=pre;$('methodInvoice').checked=!pre&&inv}
   $('paymentArea').hidden=true;$('refreshPayment').hidden=true;clearForm();
   const test=q.paymentMode==='sandbox'?'Testumgebung – keine echte Bestellung. ':'';
   status(test+(q.paid?'Geldeingang bestätigt. Vielen Dank!':q.acceptance?'Deine Bestellung wurde angenommen.':q.canAccept?'Bitte prüfe dein Angebot und wähle eine freigegebene Zahlungsart.':'Dieses Angebot ist nicht zur Annahme verfügbar. Bitte kontaktiere M&J Print.'));
   $('acceptanceSummary').textContent=q.acceptance?'Zahlungsart: '+(q.acceptance.method==='prepayment'?'Vorkasse':'Rechnung')+(q.invoiceSent?' · Rechnung versendet':' · Rechnung folgt separat per E-Mail')+(q.paid?' · Geldeingang bestätigt':''):'';
   $('paymentStatus').textContent=q.acceptance?.mailStatus==='failed'?'Bestellung gespeichert. E-Mail-Bestätigung nicht bestätigt; bitte M&J Print kontaktieren.':'';
   controls();return
  }
  const any=q.providers.stripe||q.providers.paypal;$('paymentArea').hidden=q.paid||!any;$('refreshPayment').hidden=q.paid||!q.paymentProvider;
  $('payStripe').hidden=!q.providers.stripe||!!(q.paymentProvider&&q.paymentProvider!=='stripe');$('payPaypal').hidden=!q.providers.paypal||!!(q.paymentProvider&&q.paymentProvider!=='paypal');
  if(q.paid||!any)clearForm();
  if(q.paid){status(q.paymentMode==='sandbox'?'Testzahlung bestätigt. Es wurde kein echtes Geld abgebucht.':'Zahlung bestätigt. Vielen Dank! M&J Print prüft die Fertigstellung deines Auftrags.');$('paymentStatus').textContent=(q.paymentMode==='sandbox'?'Testzahlung: ':'Bezahlt: ')+currency(q.offer.totalCents)}
  else {
   if(q.paymentMode==='sandbox')status('Zahlungs-Testumgebung. Es wird kein reales Geld abgebucht.');
   else if(!any)status('Die Onlinezahlung ist nicht verfügbar. Bitte kontaktiere M&J Print.');
   else status('Bitte prüfe dein Angebot vor der Zahlung.');
   const messages={pending:'Deine Zahlung wird verarbeitet. Bitte nicht erneut bezahlen.',failed:'Die Zahlung konnte nicht abgeschlossen werden. Bitte kontaktiere M&J Print.',expired:'Die Zahlungssitzung ist abgelaufen. Bitte kontaktiere M&J Print.'};
   $('paymentStatus').textContent=messages[q.paymentState]||(q.paymentProvider?'Zahlung mit '+(q.paymentProvider==='stripe'?'Stripe':'PayPal')+' wurde begonnen. Der Status wird beim Zahlungsanbieter geprüft.':'');
  }
  controls()
 }
 function loadStripe(){
  if(window.Stripe)return Promise.resolve(window.Stripe);
  if(!stripeLoading)stripeLoading=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://js.stripe.com/dahlia/stripe.js';script.async=true;
   script.onload=()=>window.Stripe?resolve(window.Stripe):reject(Error('Stripe konnte nicht geladen werden.'));
   script.onerror=()=>{script.remove();reject(Error('Stripe konnte nicht geladen werden.'))};document.head.append(script)
  }).catch(e=>{stripeLoading=null;throw e});
  return stripeLoading
 }
 const appearance={theme:'stripe',labels:'auto',inputs:'spaced',variables:{borderRadius:'4px',colorBackground:'#ffffff',colorDanger:'#df1b41',colorPrimary:'#0570de',colorSuccess:'#00c853',colorText:'#30313d',fontFamily:'default',fontSizeBase:'16px',spacingUnit:'4px'}};
 async function start(provider){if(busy||mounted||!quote||!$('purchaseConsent').checked)return;busy=true;controls();$('paymentStatus').textContent='Zahlungsformular wird vorbereitet …';
  try{
   const data=await call('start-payment',{provider,accepted:true});quote.paymentProvider=provider;$('refreshPayment').hidden=false;
   if(data.url){const u=new URL(data.url);if(u.protocol!=='https:'||!(provider==='stripe'?u.hostname==='checkout.stripe.com':['www.paypal.com','www.sandbox.paypal.com'].includes(u.hostname)))throw Error('Ungültige Zahlungsadresse.');location.assign(u.href);return}
   if(provider!=='stripe'||typeof data.client_secret!=='string'||!/^pk_(test|live)_/.test(data.publishable_key||''))throw Error('Zahlungsformular nicht verfügbar.');
   const Stripe=await loadStripe(),stripe=Stripe(data.publishable_key),checkout=stripe.initCheckoutFormSdk({clientSecret:data.client_secret,appearance});
   form=checkout.createForm({layout:'expanded'});$('checkout-form').hidden=false;form.mount('#checkout-form');
   const result=await checkout.loadActions();if(result.type!=='success')throw Error('Stripe konnte das Zahlungsformular nicht vorbereiten.');
   mounted=true;$('paymentStatus').textContent='Wähle deine Zahlungsmethode und bestätige die Zahlung im Formular.';
   let confirming=false;
   form.on('confirm',async event=>{
    if(confirming)return;confirming=true;busy=true;controls();
    try{
     const response=await result.actions.confirm({formConfirmEvent:event});
     if(response?.type==='error'){$('paymentStatus').textContent='Zahlung nicht abgeschlossen. Bitte prüfe die Angaben im Zahlungsformular.';return}
     render(await call('confirm-payment')); 
    }catch{$('paymentStatus').textContent='Zahlungsstatus unklar. Bitte aktualisiere den Zahlungsstatus, bevor du erneut zahlst.'}
    finally{confirming=false;busy=false;controls()}
   });
  }catch(e){clearForm();$('paymentStatus').textContent=e.message}
  finally{busy=false;controls()}
 }
 async function refresh(capture=false){if(busy)return;busy=true;controls();try{render(await call('confirm-payment',{capture}))}catch(e){$('paymentStatus').textContent=e.message}finally{busy=false;controls()}}
 $('manualConsent').onchange=controls;$('methodPrepayment').onchange=controls;$('methodInvoice').onchange=controls;
 $('acceptForm').onsubmit=async e=>{e.preventDefault();if(busy||!quote?.canAccept||!$('manualConsent').checked)return;const method=$('methodPrepayment').checked?'prepayment':$('methodInvoice').checked?'invoice':null;if(!method)return;busy=true;controls();try{render(await call('accept-offer',{method,accepted:true}))}catch(e){$('paymentStatus').textContent=e.message}finally{busy=false;controls()}};
 $('purchaseConsent').onchange=controls;$('payStripe').onclick=()=>start('stripe');$('payPaypal').onclick=()=>start('paypal');$('refreshPayment').onclick=()=>refresh(false);
 (async()=>{if(!id||!token){status('Öffne den persönlichen Angebotslink, den du von M&J Print erhalten hast.');return}try{render(await call('offer'));if(returnProvider==='stripe'||returnProvider==='paypal')await refresh(returnProvider==='paypal')}catch(e){status(e.message)}})()
})();
