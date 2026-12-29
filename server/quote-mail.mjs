const RECIPIENT='info@mj-print.de';
export const MAIL_LIMIT=24*1024*1024;
const safeEmail=s=>typeof s==='string'&&s.length<=200&&/^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(s);
const error=(message,status=400)=>Object.assign(new Error(message),{status});

// A single compact, labelled JPEG per garment, plus the complete editable project.
export function validatePreviews(raw,count){
 if(!Array.isArray(raw)||raw.length!==count)throw error('Für jedes Textil wird eine Designvorschau benötigt.');
 return raw.map(src=>{
  if(typeof src!=='string'||src.length>800000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src))throw error('Ungültige Designvorschau.');
  const encoded=src.slice(23),bytes=Buffer.from(encoded,'base64');
  if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217||bytes.toString('base64')!==encoded)throw error('Ungültige JPEG-Vorschau.');
  return src;
 });
}
export function buildQuoteMail(record,descriptions){
 const {request,reference}=record,c=request.customer;
 if(!safeEmail(c.email))throw error('Ungültige E-Mail-Adresse.');
 const project=JSON.stringify({...request,reference});
 const attachments=[{filename:reference+'-design.json',content:Buffer.from(project),contentType:'application/json'}];
 for(const [i,src] of record.previews.entries())attachments.push({filename:reference+'-textil-'+(i+1)+'.jpg',content:Buffer.from(src.slice(23),'base64'),contentType:'image/jpeg'});
 if(attachments.reduce((n,a)=>n+a.content.length,0)>MAIL_LIMIT)throw error('Die Anfrage ist zu groß für den E-Mail-Versand. Bitte auf mehrere Anfragen aufteilen.',413);
 const views={front:'Vorne',back:'Hinten',left:'Links',right:'Rechts'};
 const text=['Neue unverbindliche Designanfrage '+reference,'','Kunde: '+c.name,'E-Mail: '+c.email,'Firma: '+(c.company||'–'),'Telefon: '+(c.phone||'–'),'Lieferung: '+(c.delivery==='shipping'?'Versand – '+c.destination:'Abholung in Flensburg'),'Zahlungswunsch: '+({prepayment:'Vorkasse',invoice:'Rechnung',undecided:'Noch offen',stripe:'Online (alt)',paypal:'Online (alt)'}[c.payment]||'Noch offen'),'Anmerkungen: '+(c.note||'–'),'','Textilien:',...descriptions.map((d,i)=>(i+1)+'. '+d.product+' / '+d.color+' – '+d.quantity+' Stück ('+d.sizes+')\n   Motivansichten: '+(d.positions.map(v=>views[v]).join(', ')||'ohne Motiv')),'','Die JPEG-Anhänge zeigen alle vier Ansichten je Textil. Die JSON-Datei enthält die bearbeitbare Gestaltung einschließlich eingebetteter Originalmotive und kann im Designstudio über „Warenkorb öffnen“ geladen werden. Die unveränderten Originalmotive und ggf. bearbeiteten Motivdateien sind zusätzlich einzeln in der geschützten Verwaltung herunterladbar. Vorschau, keine Druckfreigabe.','Keine Bestellung oder Zahlung ausgelöst.'].join('\n');
 return {to:{address:RECIPIENT},replyTo:{address:c.email},subject:'M&J Print | Neue Designanfrage '+reference,text,attachments,disableFileAccess:true,disableUrlAccess:true};
}
export function buildAcceptanceMail(record){
 const c=record.request.customer,a=record.acceptance,o=record.offer,method=a.method==='prepayment'?'Vorkasse':'Rechnung';
 if(!safeEmail(c.email))throw error('Ungültige E-Mail-Adresse.');
 const text=['Guten Tag '+c.name+',','','wir bestätigen den Eingang Ihrer Annahme des Angebots '+record.reference+'.',record.paymentMode==='sandbox'?'TESTUMGEBUNG – keine echte Bestellung.':'','Zahlungsart: '+method,'Gesamtpreis: '+(o.totalCents/100).toLocaleString('de-DE',{style:'currency',currency:'EUR'}),'','Leistungsumfang: '+o.summary,'Lieferung / Abholung: '+o.delivery,'Vereinbarte Zahlungsbedingungen und Hinweise: '+o.paymentTerms,'','Die Rechnung mit den Überweisungsdaten erhalten Sie separat von M&J Print per E-Mail. Dies ist keine Rechnung und keine Bestätigung eines Geldeingangs.','Bei Fragen: info@mj-print.de','','Viele Grüße','M&J Print'].filter(v=>v!==undefined).join('\n');
 return {to:{address:c.email},...(c.email.toLowerCase()===RECIPIENT?{}:{bcc:{address:RECIPIENT}}),replyTo:{address:RECIPIENT},subject:'M&J Print | '+(record.paymentMode==='sandbox'?'Test – ':'')+'Angebotsannahme '+record.reference,text,disableFileAccess:true,disableUrlAccess:true};
}
export function createQuoteMailer({env,sendMail,wanted}){
 let enabled=false,send=sendMail;
 const ready=(async()=>{
  if(!wanted)return;
  if(send){enabled=true;return}
  // Use the same private IONOS SMTP mailbox configuration as customer accounts.
  const host=env.ACCOUNT_SMTP_HOST,user=env.ACCOUNT_SMTP_USER,pass=env.ACCOUNT_SMTP_PASSWORD,from=env.ACCOUNT_MAIL_FROM||user,port=Number(env.ACCOUNT_SMTP_PORT||465);
  if(!host||!user||!pass||!safeEmail(from)||![465,587].includes(port)){console.error('Quote email disabled: incomplete SMTP configuration.');return}
  try{
   const {default:nodemailer}=await import('nodemailer');
   const transport=nodemailer.createTransport({host,port,secure:port===465,requireTLS:port!==465,auth:{user,pass},tls:{minVersion:'TLSv1.2'},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000,logger:false,debug:false});
   await transport.verify();
   send=async message=>{const result=await transport.sendMail({...message,from:{name:'M&J Print',address:from}});const accepted=(result.accepted||[]).map(address=>String(address).toLowerCase()),expected=[message.to.address,message.bcc?.address].filter(Boolean).map(v=>v.toLowerCase());if(!expected.every(v=>accepted.includes(v)))throw Error('Recipient not accepted')};
   enabled=true;
  }catch{console.error('Quote email disabled: SMTP verification failed.')}
 })();
 return {ready,get enabled(){return enabled},async send(message){if(!enabled)throw error('E-Mail-Versand nicht freigeschaltet.',503);await send(message)}};
}
