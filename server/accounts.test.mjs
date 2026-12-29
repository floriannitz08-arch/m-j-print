import {randomUUID} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {createShop} from './shop.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const safePass='unique test password 2026!',newPass='another test password 2026!';
const origin='https://example.invalid';
const email1='one@example.invalid',email2='two@example.invalid';
const jpeg='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==';
const quote=e=>({submissionId:randomUUID(),previews:[jpeg],format:'mj-print-quote-v2',consent:true,customer:{name:'Beispielkunde',email:e,company:'',delivery:'pickup',destination:'',payment:'undecided',note:''},items:[{product:1,color:0,qty:{M:1},objects:{front:[],back:[],left:[],right:[]}}]});
test('accounts are unavailable by default, even with an enable flag but no SMTP',async()=>{
 for(const env of [{},{ACCOUNTS_ENABLED:'true'}]){
  const dir=await fs.mkdtemp(path.join(root,'accounts-test-'));try{const s=createShop({env:{...env,DATA_DIR:dir}});await s.dataReady;assert.equal(s.accounts.enabled,false);assert.equal((await fs.readdir(dir)).includes('accounts.sqlite'),false)}finally{await fs.rm(dir,{recursive:true,force:true})}
 }
});
test('verified registration, isolation, address CRUD, account quote history, password reset and deletion',async()=>{
 const dir=await fs.mkdtemp(path.join(root,'accounts-test-')),mails=[];
 const s=createShop({env:{DATA_DIR:dir,PUBLIC_ORIGIN:origin,ACCOUNTS_ENABLED:'true',QUOTES_ENABLED:'true',ADMIN_TOKEN:'a'.repeat(46)},sendAccountMail:async m=>{mails.push(m)},sendQuoteMail:async()=>{}});await s.dataReady;assert.equal(s.accounts.enabled,true);
 await new Promise((ok,fail)=>{s.app.once('error',fail);s.app.listen(0,'127.0.0.1',ok)});
 const base='http://127.0.0.1:'+s.app.address().port+'/api/';
 const call=async(route,body,cookie,overrides={})=>{const r=await fetch(base+route,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json','Origin':origin,'X-MJ-Account':'1','X-MJ-Quote':'1'}),...(cookie?{Cookie:cookie}:{}),...overrides},...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')}};
 const extract=(email,action)=>{const mail=mails.findLast(x=>x.to===email&&x.text.includes('#'+action+'='));assert.ok(mail);return new URL(mail.text.match(/https:\/\/[^\s]+/)[0]).hash.split('=')[1]};
 try{
  assert.deepEqual((await call('account/config')).data,{enabled:true});assert.equal((await call('account/me')).data.account,null);
  assert.equal((await call('account/address-save',{address:{}},null)).status,401);
  assert.equal((await call('account/register',{email:email1},null,{Origin:'https://evil.invalid'})).status,403);
  const a=await call('account/register',{email:email1,lang:'de'});assert.deepEqual(a.data,{ok:true});assert.equal(a.cookie,null);
  assert.equal((await call('account/login',{email:email1,password:safePass})).status,401);
  const firstToken=extract(email1,'register');
  assert.equal((await call('account/complete-register',{token:firstToken,name:'Kunde Eins',password:'short'})).status,400);
  assert.equal((await call('account/complete-register',{token:firstToken,name:'Kunde Eins',password:safePass})).status,200);
  assert.equal((await call('account/complete-register',{token:firstToken,name:'Kunde Eins',password:safePass})).status,400);
  const duplicate=await call('account/register',{email:email1});assert.deepEqual(duplicate.data,a.data);
  const au=await call('account/login',{email:email1,password:safePass});assert.equal(au.status,200);assert.match(au.cookie,/__Host-mj_session=/);assert.match(au.cookie,/Secure/);assert.match(au.cookie,/HttpOnly/);assert.match(au.cookie,/SameSite=Strict/);
  assert.equal(au.data.account.password,undefined);const c1=au.cookie.split(';')[0];
  const address={name:'Kunde Eins',street:'Beispielstraße 1',postal:'24937',city:'Flensburg',country:'Deutschland',company:'',extra:''};
  const add=await call('account/address-save',{address,default:true},c1);assert.equal(add.status,200);const id=add.data.account.addresses[0].id;assert.equal(add.data.account.addresses[0].default,true);
  assert.equal((await call('account/address-save',{id,address:{...address,street:'Musterweg 2'}},c1)).data.account.addresses[0].street,'Musterweg 2');
  const second=await call('account/address-save',{address:{...address,street:'Andere 3'},default:true},c1);assert.equal(second.data.account.addresses[0].default,false);assert.equal(second.data.account.addresses[1].default,true);
  assert.equal((await call('account/profile',{name:'Kunde Neu',company:'Musterfirma'},c1)).data.account.company,'Musterfirma');
  // A second customer cannot read or modify the first customer's addresses/history.
  await call('account/register',{email:email2,lang:'en'});const secondToken=extract(email2,'register');await call('account/complete-register',{token:secondToken,name:'Kunde Zwei',password:safePass});
  const login2=await call('account/login',{email:email2,password:safePass});assert.equal(login2.status,200);const c2=login2.cookie.split(';')[0];
  assert.deepEqual((await call('account/me',undefined,c2)).data.account.addresses,[]);assert.equal((await call('account/address-save',{id,address},c2)).status,404);assert.equal((await call('account/address-remove',{id},c2)).status,404);
  assert.equal((await call('account/profile',{name:'Angriff'},c1,{'X-MJ-Account':'0'})).status,403);
  assert.equal((await call('studio/quotes',quote(email1),c1)).status,201);
  assert.equal((await call('account/orders',undefined,c1)).data.orders.length,1);assert.equal((await call('account/orders',undefined,c2)).data.orders.length,0);
  assert.equal((await call('studio/quotes',quote(email1),c2)).status,201);assert.equal((await call('account/orders',undefined,c2)).data.orders.length,0);
  const db=new DatabaseSync(path.join(dir,'accounts.sqlite'),{readOnly:true});const stored=db.prepare('SELECT * FROM customers WHERE email=?').get(email1);assert.notEqual(stored.password,safePass);assert.equal(stored.password.length,128);assert.equal(stored.salt.length,32);assert.equal(db.prepare('SELECT count(*) AS n FROM sessions').get().n,2);db.close();
  assert.equal((await call('account/forgot',{email:email1})).status,200);const reset=extract(email1,'reset');assert.equal((await call('account/complete-reset',{token:reset,password:newPass})).status,200);assert.equal((await call('account/complete-reset',{token:reset,password:newPass})).status,400);
  assert.equal((await call('account/me',undefined,c1)).data.account,null);assert.equal((await call('account/login',{email:email1,password:safePass})).status,401);
  const login3=await call('account/login',{email:email1,password:newPass});assert.equal(login3.status,200);const c3=login3.cookie.split(';')[0];
  assert.equal((await call('account/address-remove',{id},c3)).status,200);
  const removed=await call('account/delete',{currentPassword:newPass,confirm:true},c3);assert.equal(removed.status,200);assert.equal((await call('account/me',undefined,c3)).data.account,null);
  assert.equal((await call('account/logout',{},c2)).status,200);assert.equal((await call('account/me',undefined,c2)).data.account,null);
  assert.equal((await fs.stat(path.join(dir,'accounts.sqlite'))).mode&0o777,0o600);
 }finally{await new Promise(r=>s.app.close(r));await fs.rm(dir,{recursive:true,force:true})}
});
