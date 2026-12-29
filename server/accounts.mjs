import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes,randomUUID,createHash,scrypt as scryptCallback,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {isIP} from 'node:net';

const scrypt=promisify(scryptCallback),DAY=86400000;
const sha=v=>createHash('sha256').update(v).digest('hex');
const token=()=>randomBytes(32).toString('base64url');
const safe=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const emailOf=v=>safe(v,200).toLowerCase();
const validEmail=v=>/^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(v)&&v.length<=200;
const validToken=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v);
const assert=(v,code,status=400)=>{if(!v)throw Object.assign(new Error(code),{status,accountCode:code})};
const validPass=v=>typeof v==='string'&&[...v].length>=15&&[...v].length<=128&&Buffer.byteLength(v)<=512;
const passwordInput=v=>typeof v==='string'&&Buffer.byteLength(v)<=512?v:'';
const languages=['de','en','da'];
const language=v=>languages.includes(v)?v:'de';
const cookieValue=(req,name)=>String(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.slice(name.length+1)||'';
const safeAddress=a=>{
 const v={name:safe(a?.name,120),company:safe(a?.company,120),street:safe(a?.street,160),extra:safe(a?.extra,120),postal:safe(a?.postal,20),city:safe(a?.city,100),country:safe(a?.country,100)};
 assert(v.name&&v.street&&v.postal&&v.city&&v.country,'ADDRESS_INVALID');return v
};
const emailMessages={
 de:{register:['M&J Print – Kundenkonto einrichten','Öffne diesen Link, um dein Kundenkonto anzulegen. Der Link ist 24 Stunden gültig.'],reset:['M&J Print – Passwort zurücksetzen','Öffne diesen Link, um dein Passwort zurückzusetzen. Der Link ist 30 Minuten gültig.'],ignore:'Falls du das nicht angefordert hast, kannst du diese E-Mail ignorieren.'},
 en:{register:['M&J Print – create your account','Open this link to create your account. The link is valid for 24 hours.'],reset:['M&J Print – reset your password','Open this link to reset your password. The link is valid for 30 minutes.'],ignore:'If you did not request this, you can ignore this email.'},
 da:{register:['M&J Print – opret din konto','Åbn dette link for at oprette din konto. Linket gælder i 24 timer.'],reset:['M&J Print – nulstil adgangskode','Åbn dette link for at nulstille din adgangskode. Linket gælder i 30 minutter.'],ignore:'Hvis du ikke har bedt om dette, kan du ignorere e-mailen.'}
};
export function createAccounts({env,origin,data,baseReady,clock=Date.now,sendMail,loadQuote}){
 const https=new URL(origin).protocol==='https:',cookieName=https?'__Host-mj_session':'mj_session';
 let db=null,available=false,mailer=sendMail,hashing=0;
 const rate=new Map();
 const mailConfigured=!!(env.ACCOUNT_SMTP_HOST&&env.ACCOUNT_SMTP_USER&&env.ACCOUNT_SMTP_PASSWORD&&validEmail(emailOf(env.ACCOUNT_MAIL_FROM||env.ACCOUNT_SMTP_USER)));
 const wanted=env.ACCOUNTS_ENABLED==='true'&&(!!sendMail||mailConfigured);
 const ready=(async()=>{
  if(!wanted)return;
  try{
   await baseReady;
   if(!mailer){
    const {default:nodemailer}=await import('nodemailer');
    const port=Number(env.ACCOUNT_SMTP_PORT||465);assert([465,587].includes(port),'SMTP_PORT',500);
    const transport=nodemailer.createTransport({host:env.ACCOUNT_SMTP_HOST,port,secure:port===465,requireTLS:port!==465,auth:{user:env.ACCOUNT_SMTP_USER,pass:env.ACCOUNT_SMTP_PASSWORD},tls:{minVersion:'TLSv1.2'},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000,logger:false,debug:false});
    await transport.verify();
    mailer=message=>transport.sendMail({from:{name:'M&J Print',address:emailOf(env.ACCOUNT_MAIL_FROM||env.ACCOUNT_SMTP_USER)},to:{address:message.to},subject:message.subject,text:message.text,disableFileAccess:true,disableUrlAccess:true});
   }
   const {DatabaseSync}=await import('node:sqlite');
   const file=path.join(data,'accounts.sqlite');
   const fd=await fs.open(file,'a',0o600);await fd.close();await fs.chmod(file,0o600);
   db=new DatabaseSync(file);
   db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=DELETE; PRAGMA secure_delete=ON; PRAGMA busy_timeout=5000;
   CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,name TEXT NOT NULL,company TEXT NOT NULL,salt TEXT NOT NULL,password TEXT NOT NULL,created INTEGER NOT NULL,addresses TEXT NOT NULL DEFAULT '[]');
   CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,customer TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
   CREATE INDEX IF NOT EXISTS sessions_customer ON sessions(customer);
   CREATE TABLE IF NOT EXISTS account_tokens(hash TEXT PRIMARY KEY,email TEXT NOT NULL,kind TEXT NOT NULL,expires INTEGER NOT NULL);
   CREATE INDEX IF NOT EXISTS tokens_email ON account_tokens(email,kind);
   CREATE TABLE IF NOT EXISTS customer_quotes(customer TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,quote TEXT NOT NULL UNIQUE,created INTEGER NOT NULL);
   CREATE INDEX IF NOT EXISTS quotes_customer ON customer_quotes(customer,created);`);
   db.prepare('DELETE FROM account_tokens WHERE expires<=?').run(clock());db.prepare('DELETE FROM sessions WHERE expires<=?').run(clock());
   available=true;
  }catch{console.error('Customer accounts are disabled: verify private data directory, Node SQLite and SMTP configuration.');db?.close();db=null}
 })();
 function throttle(req,category,max,period,email=''){
  const now=clock();
  for(const [k,v] of rate)if(v.until<=now)rate.delete(k);
  if(rate.size>20000)throw Object.assign(new Error('RATE_LIMIT'),{status:429,accountCode:'RATE_LIMIT'});
  const remote=req.socket.remoteAddress||'unknown',real=String(req.headers['x-real-ip']||'');
  const ip=env.ACCOUNT_TRUST_LOCAL_PROXY==='true'&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remote)&&isIP(real)?real:remote;
  const keys=[category+':ip:'+ip,...(email?[category+':email:'+sha(email)]:[])];
  for(const key of keys){const p=rate.get(key);assert(!p||p.count<max,'RATE_LIMIT',429)}
  for(const key of keys){const p=rate.get(key)||{count:0,until:now+period};p.count++;rate.set(key,p)}
 }
 async function derive(pass,salt){
  assert(hashing<4,'RATE_LIMIT',429);hashing++;
  try{return (await scrypt(passwordInput(pass),Buffer.from(salt,'hex'),64,{N:32768,r:8,p:3,maxmem:64*1024*1024})).toString('hex')}finally{hashing--}
 }
 async function newPassword(pass){assert(validPass(pass),'PASSWORD_INVALID');const salt=randomBytes(16).toString('hex');return {salt,password:await derive(pass,salt)}}
 async function checkPassword(user,pass){const p=await derive(pass,user?.salt||'a'.repeat(32));return !!user&&timingSafeEqual(Buffer.from(p,'hex'),Buffer.from(user.password,'hex'))}
 const byEmail=e=>db.prepare('SELECT * FROM customers WHERE email=?').get(e);
 const byId=id=>db.prepare('SELECT * FROM customers WHERE id=?').get(id);
 const publicUser=u=>u?{id:u.id,email:u.email,name:u.name,company:u.company,addresses:JSON.parse(u.addresses)}:null;
 function session(req){
  if(!available)return null;
  const t=cookieValue(req,cookieName);if(!validToken(t))return null;
  return db.prepare('SELECT c.* FROM sessions s JOIN customers c ON c.id=s.customer WHERE s.hash=? AND s.expires>?').get(sha(t),clock())||null
 }
 function clearCookie(res){res.setHeader('Set-Cookie',cookieName+'=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0'+(https?'; Secure':''))}
 function revokeCurrent(req){const t=cookieValue(req,cookieName);if(validToken(t))db.prepare('DELETE FROM sessions WHERE hash=?').run(sha(t))}
 function signIn(req,res,u){
  revokeCurrent(req);db.prepare('DELETE FROM sessions WHERE expires<=?').run(clock());
  const t=token();db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sha(t),u.id,clock()+DAY);
  res.setHeader('Set-Cookie',cookieName+'='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400'+(https?'; Secure':''))
 }
 function transaction(fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result}catch(err){db.exec('ROLLBACK');throw err}}
 const json=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});res.end(JSON.stringify(body))};
 async function body(req){
  assert(req.headers.origin===origin&&req.headers['x-mj-account']==='1','ORIGIN_INVALID',403);
  assert(/^application\/json(?:;|$)/i.test(String(req.headers['content-type']||'')),'JSON_REQUIRED',415);
  const chunks=[];let total=0;for await(const part of req){total+=part.length;assert(total<=16384,'TOO_LARGE',413);chunks.push(part)}
  try{const b=JSON.parse(Buffer.concat(chunks).toString('utf8'));assert(b&&typeof b==='object'&&!Array.isArray(b),'JSON_REQUIRED');return b}catch{throw Object.assign(new Error('JSON_REQUIRED'),{status:400,accountCode:'JSON_REQUIRED'})}
 }
 function issue(email,kind,lang){
  // Separate, single-use, hashed tokens; public responses never reveal account existence.
  const key=token(),duration=kind==='register'?DAY:1800000;
  db.prepare('DELETE FROM account_tokens WHERE expires<=?').run(clock());
  db.prepare('INSERT INTO account_tokens VALUES(?,?,?,?)').run(sha(key),email,kind,clock()+duration);
  const words=emailMessages[language(lang)],link=origin+'/konto.html?lang='+language(lang)+'#'+kind+'='+key;
  Promise.resolve().then(()=>mailer({to:email,subject:words[kind][0],text:words[kind][1]+'\n\n'+link+'\n\n'+words.ignore})).catch(()=>console.error('Account email delivery failed; check SMTP configuration.'));
 }
 function getToken(key,kind){
  assert(validToken(key),'TOKEN_INVALID');
  const t=db.prepare('SELECT * FROM account_tokens WHERE hash=? AND kind=? AND expires>?').get(sha(key),kind,clock());assert(t,'TOKEN_INVALID');return t
 }
 function accountRequired(req){const u=session(req);assert(u,'LOGIN_REQUIRED',401);return u}
 async function handle(req,res,route){
  try{
   await ready;
   if(route==='/api/account/config'&&req.method==='GET')return json(res,200,{enabled:available});
   assert(available,'NOT_AVAILABLE',503);
   if(route==='/api/account/me'&&req.method==='GET')return json(res,200,{account:publicUser(session(req))});
   if(route==='/api/account/orders'&&req.method==='GET'){
    const u=accountRequired(req);throttle(req,'orders',60,60000);
    const ids=db.prepare('SELECT quote FROM customer_quotes WHERE customer=? ORDER BY created DESC LIMIT 50').all(u.id);
    const records=await Promise.all(ids.map(async row=>{try{const r=await loadQuote(row.quote);return r?{reference:r.reference,createdAt:r.createdAt,state:r.state,paid:!!r.paid,paymentMode:r.paid?.mode||(env.PAYMENT_MODE==='live'?'live':'sandbox'),totalCents:r.offer?.totalCents??null}:null}catch{return null}}));
    return json(res,200,{orders:records.filter(Boolean)})
   }
   assert(req.method==='POST','METHOD_NOT_ALLOWED',405);
   const b=await body(req);
   if(route==='/api/account/register'||route==='/api/account/forgot'){
    const e=emailOf(b.email);assert(validEmail(e),'EMAIL_INVALID');const kind=route.endsWith('/register')?'register':'reset';
    throttle(req,'mail-'+kind,4,3600000,e);
    const exists=!!byEmail(e);if((kind==='register'&&!exists)||(kind==='reset'&&exists))issue(e,kind,b.lang);
    return json(res,200,{ok:true})
   }
   if(route==='/api/account/complete-register'||route==='/api/account/complete-reset'){
    const kind=route.endsWith('register')?'register':'reset';throttle(req,'complete',12,3600000);
    const t=getToken(b.token,kind),p=await newPassword(b.password);
    transaction(()=>{
     const fresh=getToken(b.token,kind);
     const u=byEmail(fresh.email);
     if(kind==='register'){
      assert(!u,'TOKEN_INVALID');const name=safe(b.name,120);assert(name,'NAME_INVALID');
      db.prepare('INSERT INTO customers(id,email,name,company,salt,password,created) VALUES(?,?,?,?,?,?,?)').run(randomUUID(),fresh.email,name,safe(b.company,120),p.salt,p.password,clock());
     }else{
      assert(u,'TOKEN_INVALID');db.prepare('UPDATE customers SET salt=?,password=? WHERE id=?').run(p.salt,p.password,u.id);db.prepare('DELETE FROM sessions WHERE customer=?').run(u.id)
     }
     db.prepare('DELETE FROM account_tokens WHERE email=?').run(t.email);
    });return json(res,200,{ok:true})
   }
   if(route==='/api/account/login'){
    const e=emailOf(b.email);throttle(req,'login',8,900000,e);
    const u=byEmail(e),ok=await checkPassword(u,b.password);
    assert(ok&&byId(u.id)?.password===u.password,'LOGIN_INVALID',401);signIn(req,res,u);return json(res,200,{account:publicUser(u)})
   }
   if(route==='/api/account/logout'){revokeCurrent(req);clearCookie(res);return json(res,200,{ok:true})}
   const u=accountRequired(req);throttle(req,'profile',60,60000);
   if(route==='/api/account/profile'){
    const name=safe(b.name,120);assert(name,'NAME_INVALID');db.prepare('UPDATE customers SET name=?,company=? WHERE id=?').run(name,safe(b.company,120),u.id);return json(res,200,{account:publicUser(byId(u.id))})
   }
   if(route==='/api/account/address-save'){
    const a=safeAddress(b.address),arr=JSON.parse(u.addresses),id=typeof b.id==='string'&&b.id?b.id:null;
    const index=id?arr.findIndex(x=>x.id===id):-1;assert(!id||index>=0,'ADDRESS_NOT_FOUND',404);assert(id||arr.length<8,'ADDRESS_LIMIT');
    const entry={id:id||randomUUID(),...a,default:!!b.default||!arr.length};
    if(index>=0){entry.default=entry.default||arr[index].default;arr[index]=entry}else arr.push(entry);
    if(entry.default)for(const x of arr)if(x.id!==entry.id)x.default=false;
    db.prepare('UPDATE customers SET addresses=? WHERE id=?').run(JSON.stringify(arr),u.id);return json(res,200,{account:publicUser(byId(u.id))})
   }
   if(route==='/api/account/address-remove'){
    const old=JSON.parse(u.addresses),arr=old.filter(x=>x.id!==b.id);assert(arr.length!==old.length,'ADDRESS_NOT_FOUND',404);if(arr.length&&!arr.some(x=>x.default))arr[0].default=true;
    db.prepare('UPDATE customers SET addresses=? WHERE id=?').run(JSON.stringify(arr),u.id);return json(res,200,{account:publicUser(byId(u.id))})
   }
   if(route==='/api/account/password'||route==='/api/account/delete'){
    throttle(req,'sensitive',5,900000,u.email);assert(await checkPassword(u,b.currentPassword),'LOGIN_INVALID',401);
    const p=route.endsWith('/password')?await newPassword(b.password):null;
    transaction(()=>{assert(byId(u.id)?.password===u.password,'LOGIN_REQUIRED',401);
     db.prepare('DELETE FROM sessions WHERE customer=?').run(u.id);db.prepare('DELETE FROM account_tokens WHERE email=?').run(u.email);
     if(p)db.prepare('UPDATE customers SET salt=?,password=? WHERE id=?').run(p.salt,p.password,u.id);
     else{assert(b.confirm===true,'CONFIRM_REQUIRED');db.prepare('DELETE FROM customers WHERE id=?').run(u.id)}
    });clearCookie(res);return json(res,200,{ok:true})
   }
   return json(res,404,{error:'NOT_FOUND'})
  }catch(err){const status=err.status||500;if(status>=500&&!err.accountCode)console.error('Customer account request failed.');return json(res,status,{error:err.accountCode||'SERVER_ERROR'})}
 }
 function linkQuote(req,quote,email){
  const u=session(req);if(u&&u.email===emailOf(email)){db.prepare('INSERT OR IGNORE INTO customer_quotes VALUES(?,?,?)').run(u.id,quote,clock());return true}return false
 }
 return {get enabled(){return available},ready,handle,session,linkQuote,close(){db?.close();db=null;available=false}}
}
