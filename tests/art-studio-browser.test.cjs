const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{createCanvas}=require('@napi-rs/canvas');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.MJ_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'../docs/studio.html'));await p.waitForFunction(()=>typeof window.mjUpdateTemplateSlots==='function');
 await p.locator('#addTemplate').click();assert.equal(await p.locator('#templateCards button').count(),142);
 await p.locator('#templateCategory').selectOption('Haustiere');assert.equal(await p.locator('#templateCards button').count(),11);
 await p.locator('#templateAccent').fill('#ff0088');await p.locator('#templateCards button').filter({hasText:'Tierportrait mit Herzen'}).click();
 assert.equal(await p.evaluate(()=>current().filter(o=>o.type==='shape'&&o.color==='#ff0088').length),4);
 assert.ok(await p.locator('#templateSlots').isVisible());
 const c=createCanvas(1200,900),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1200,900);g.fillStyle='#f00';g.fillRect(300,200,600,500);
 const raw=c.toBuffer('image/png');const chooser=p.waitForEvent('filechooser');await p.locator('#templateSlotButtons button').click();await (await chooser).setFiles({name:'dog.png',mimeType:'image/png',buffer:raw});
 await p.locator('#artEditor').waitFor({state:'visible'});await p.locator('#artAuto').click();
 assert.equal(await p.evaluate(()=>document.getElementById('artCanvas').getContext('2d').getImageData(0,0,1,1).data[3]),0);
 await p.locator('#artAccept').click();await p.locator('#artEditor').waitFor({state:'hidden'});
 const o=await p.evaluate(()=>active());assert.equal(o.imageShape,'heart');assert.equal(o.pixelWidth,1200);assert.equal(o.pixelHeight,900);assert.equal(o.originalSrc,'data:image/png;base64,'+raw.toString('base64'));assert.notEqual(o.src,o.originalSrc);
 await p.locator('#addShape').click();assert.equal(await p.locator('#motifButtons button').count(),74);await p.locator('#motifSearch').fill('Pfote');await p.locator('#motifColor').fill('#00dd88');await p.locator('#motifButtons button').click();assert.equal(await p.evaluate(()=>active().color),'#00dd88');
 await p.locator('#addBackground').click();assert.equal(await p.locator('#artLayerPatterns button').count(),14);await p.locator('#artLayerPatterns button').first().click();await p.locator('#artBackgroundDialog').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>current()[0].type),'image');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);console.log('PASS mobile template photo upload, original preservation, vector palette colour and background layers');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
