// Run only after installing Playwright and its Chromium build in a private development environment:
// npm install --no-save playwright && npx playwright install chromium
// node tests/browser.test.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.MJ_CHROMIUM?{executablePath:process.env.MJ_CHROMIUM}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('file://'+path.resolve(__dirname,'../docs/studio.html'));
  await page.waitForFunction(()=>typeof sideGarments!=='undefined'&&[garments,rearGarments,sideGarments].every(a=>a.filter(Boolean).length===6));
  await page.locator('#addText').click();await page.locator('#textValue').fill('M&J PRINT');await page.locator('#rotation').fill('25');await page.locator('#duplicate').click();
  assert.equal(await page.locator('#layers .layer').count(),2);await page.locator('#delete').click();await page.locator('#undo').click();assert.equal(await page.locator('#layers .layer').count(),2);await page.locator('#redo').click();
  await page.locator('#viewButtons').getByText('Hinten').click();await page.locator('#assistOpen').click();await page.locator('#assistText').fill('Team Nord');await page.locator('#assistGenerate').click();assert.equal(await page.locator('#assistGallery button').count(),3);await page.locator('#assistGallery button').first().click();await page.waitForFunction(()=>current().length===1);
  await page.locator('#viewButtons').getByText('Linke Seite').click();await page.locator('#imageInput').setInputFiles(path.resolve(__dirname,'../docs/logo-neu.webp'));await page.locator('#artAccept').click();await page.waitForFunction(()=>current().length===1);
  assert.ok(await page.evaluate(()=>zoom>1));await page.locator('#zoomReset').click();assert.equal(await page.evaluate(()=>zoom),1);await page.locator('#autoZoom').click();assert.equal(await page.evaluate(()=>autoZoom),false);await page.locator('#autoZoom').click();assert.ok(await page.evaluate(()=>zoom>1));
  // The actual uploaded image must remain the original after changing its size.
  const before=await page.evaluate(()=>({src:active().src,w:active().pixelWidth,h:active().pixelHeight}));
  for(const size of ['0.1','0.8','0.2','0.4'])await page.locator('#imageWidth').fill(size);
  await page.locator('#imageHeight').fill('0.25');assert.ok(Math.abs(await page.evaluate(()=>active().heightScale)-.25)<.001);
  await page.locator('#imageShape').selectOption('circle');assert.equal(await page.evaluate(()=>active().heightScale===active().scale),true);
  await page.locator('#imageShape').selectOption('triangle');await page.locator('#imageFit').selectOption('cover');await page.locator('#cropZoom').fill('2');await page.locator('#cropX').fill('0.8');
  assert.equal(await page.evaluate(()=>active().imageShape),'triangle');
  await page.locator('#zoomIn').click();await page.locator('#zoomIn').click();
  assert.deepEqual(await page.evaluate(()=>({src:active().src,w:active().pixelWidth,h:active().pixelHeight})),before);
  assert.equal(await page.evaluate(()=>canvas.width>=canvas.getBoundingClientRect().width*2 && artworkCanvas.width===canvas.width),true);
  await page.locator('#qty-M').fill('3');await page.locator('#qty-M').press('Tab');assert.match(await page.locator('#price').innerText(),/53,85/);
  const png=page.waitForEvent('download');await page.locator('#downloadPrint').click();assert.match((await png).suggestedFilename(),/motiv.png/);
  await page.locator('#cartAdd').click();assert.equal(await page.locator('#cartCount').innerText(),'1');assert.match(await page.locator('#cartSubtotal').innerText(),/53,85/);await page.locator('#cartCheckout').click();
  await page.locator('#buyerName').fill('Beispielkunde');await page.locator('#buyerEmail').fill('kunde@example.invalid');await page.locator('#delivery').selectOption('shipping');await page.locator('#destination').fill('Deutschland, 24937');await page.locator('#requestConsent').check();await page.locator('#checkoutSubmit').click();assert.equal(await page.locator('#offlineActions').isVisible(),true);const request=page.waitForEvent('download');await page.locator('#saveRequest').click();assert.match((await request).suggestedFilename(),/angebotsanfrage.json/);await page.locator('#checkoutClose').click();
  for(const viewport of [{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:720}]){
   await page.setViewportSize(viewport);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.locator('#cartOpen').click();assert.equal(await page.locator('#cartDialog').isVisible(),true);await page.locator('#cartClose').click()
  }
  for(const [locale,product,name] of [['en','hoodie','Hoodie'],['da','longsleeve','Langærmet T-shirt']]){
   await page.goto('file://'+path.resolve(__dirname,'../docs/studio.html')+'?lang='+locale+'&produkt='+product);
   await page.waitForFunction(()=>typeof sideGarments!=='undefined'&&[garments,rearGarments,sideGarments].every(a=>a.filter(Boolean).length===6));
   assert.equal(await page.locator('#productName').innerText(),name);
   assert.equal(await page.locator('html').getAttribute('lang'),locale);
  }
  assert.deepEqual(errors,[]);console.log('PASS desktop/tablet/mobile viewport checks and editing, upload, motif assistant, cart, offline inquiry and PNG export.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
