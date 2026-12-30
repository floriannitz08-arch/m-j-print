'use strict';
(()=>{
 const T=window.MJImageTools;if(!T)return;
 const dialog=$('artEditor'),display=$('artCanvas'),msg=t=>$('artStatus').textContent=tr(t),PREVIEW=850,MAX_STEPS=60;
 let session=null,queue=[],opening=false,busy=false,mode='none',compare=false,cropDraft={x:0,y:0,w:1,h:1},gesture=null;
 const cropIds=['artCropLeft','artCropRight','artCropTop','artCropBottom'];
 const modeIds={wand:'artWand',erase:'artErase',restore:'artRestore',crop:'artCrop',recolor:'artRecolor'};
 const hint={none:'Das Schachbrett zeigt transparente Stellen. Dein Original bleibt erhalten.',wand:'Tippe auf die zu entfernende Farbe. Die Farbtoleranz bestimmt den ausgewählten Bereich.',erase:'Fahre mit Finger oder Maus über Stellen, die du entfernen möchtest.',restore:'Fahre über zuvor entfernte Stellen, um sie wiederherzustellen.',crop:'Ziehe einen Ausschnitt auf dem Bild auf oder verwende die vier Regler.',recolor:'Tippe auf die Farbe im Bild, die du ersetzen möchtest.'};
 const dim=im=>({w:im.naturalWidth||im.width,h:im.naturalHeight||im.height});
 const dataColor=id=>/^#[0-9a-f]{6}$/i.test($(id).value)?$(id).value:'#ffffff';
 const tol=()=>clamp(Number($('artTolerance').value)||0,0,120),radius=()=>clamp(Number($('artBrush').value)||5,1,20)/100;
 function tone(){return {kind:'tone',brightness:Number($('artBrightness').value)||0,contrast:Number($('artContrast').value)||0,saturation:Number($('artSaturation').value)}}
 const hasTone=()=>{const t=tone();return t.brightness!==0||t.contrast!==0||t.saturation!==100};
 function resetTone(){for(const [id,v] of [['artBrightness',0],['artContrast',0],['artSaturation',100]])$(id).value=String(v);updateValues()}
 function updateValues(){
  for(const [id,out,suffix] of [['artTolerance','artToleranceValue',''],['artBrush','artBrushValue',' %'],['artBrightness','artBrightnessValue',''],['artContrast','artContrastValue',''],['artSaturation','artSaturationValue',' %'],['artOutlineSize','artOutlineValue',' %']])$(out).textContent=$(id).value+suffix;
 }
 function resetCrop(){cropDraft={x:0,y:0,w:1,h:1};syncCrop()}
 function syncCrop(){const margins=[cropDraft.x,1-cropDraft.x-cropDraft.w,cropDraft.y,1-cropDraft.y-cropDraft.h];cropIds.forEach((id,i)=>{$(id).value=String(Math.round(margins[i]*100));$(id+'Value').textContent=$(id).value+' %'})}
 function setMode(next){if(!session||busy)return;mode=next;compare=false;gesture=null;for(const [k,id] of Object.entries(modeIds))$(id).setAttribute('aria-pressed',String(k===mode));$('artCropControls').hidden=mode!=='crop';$('artHint').textContent=tr(hint[mode]);paint()}
 function paint(){
  if(!session)return;
  let c=session.working;
  if(compare)c=session.originalPreview;
  else if(hasTone())try{c=T.render(session.working,[tone()],PREVIEW)}catch{}
  display.width=c.width;display.height=c.height;const g=display.getContext('2d');g.drawImage(c,0,0);
  if(!compare&&mode==='crop'){
   const x=cropDraft.x*c.width,y=cropDraft.y*c.height,w=cropDraft.w*c.width,h=cropDraft.h*c.height;
   g.fillStyle='rgba(0,0,0,.52)';g.fillRect(0,0,c.width,y);g.fillRect(0,y,x,h);g.fillRect(x+w,y,c.width-x-w,h);g.fillRect(0,y+h,c.width,c.height-y-h);
   g.strokeStyle='#fff4c2';g.lineWidth=Math.max(2,c.width/220);g.setLineDash?.([7,5]);g.strokeRect(x,y,w,h);g.setLineDash?.([]);
  }
  if(!compare&&gesture?.points?.length&&['erase','restore'].includes(mode)){
   const pts=gesture.points;g.lineCap='round';g.lineJoin='round';g.strokeStyle=mode==='erase'?'rgba(255,73,73,.65)':'rgba(62,220,128,.65)';g.lineWidth=Math.max(2,2*radius()*Math.min(c.width,c.height));g.beginPath();g.moveTo(pts[0].x*c.width,pts[0].y*c.height);for(const p of pts.slice(1))g.lineTo(p.x*c.width,p.y*c.height);if(pts.length===1)g.lineTo(pts[0].x*c.width+.1,pts[0].y*c.height);g.stroke()
  }
  $('artCompare').textContent=tr(compare?'Bearbeitung anzeigen':'Original anzeigen');$('artCompare').setAttribute('aria-pressed',String(compare));
  $('artUndo').disabled=busy||!session.ops.length;$('artRedo').disabled=busy||!session.redo.length;
 }
 function applyOp(op,withTone=true){
  if(!session||busy)return false;
  const draft=withTone&&hasTone()?[tone()]:[],next=[...session.ops,...draft,op].filter(Boolean);
  if(next.length>MAX_STEPS){msg('Zu viele Bearbeitungsschritte. Bitte Motiv übernehmen und erneut öffnen.');return false}
  try{const c=T.render(session.source,next,PREVIEW);session.ops=next;session.redo=[];session.working=c;resetTone();compare=false;gesture=null;paint();msg('Bildbearbeitung aktualisiert.');return true}catch(e){msg(e.message);return false}
 }
 function undoStep(){
  if(!session||busy)return;if(hasTone()){resetTone();paint();return}if(!session.ops.length)return;
  session.redo.push(session.ops.pop());session.working=T.render(session.source,session.ops,PREVIEW);compare=false;resetCrop();setMode('none');msg('Änderung rückgängig gemacht.')
 }
 function redoStep(){if(!session||busy||!session.redo.length)return;session.ops.push(session.redo.pop());session.working=T.render(session.source,session.ops,PREVIEW);compare=false;resetCrop();setMode('none');msg('Änderung wiederhergestellt.')}
 function fillPatterns(containerId,baseId,accentId,click){
  const grid=$(containerId);grid.replaceChildren();
  for(const [key,label] of T.patterns){const button=document.createElement('button'),img=document.createElement('img'),span=document.createElement('span');button.type='button';img.src=T.pattern(120,80,key,dataColor(baseId),dataColor(accentId)).toDataURL('image/png');img.alt='';img.width=120;img.height=80;span.textContent=tr(label);button.append(img,span);button.onclick=()=>click(key,label);grid.append(button)}
 }
 function fillArtPatterns(){fillPatterns('artPatterns','artBgColor','artBgAccent',(key)=>{if(applyOp({kind:'pattern',pattern:key,base:dataColor('artBgColor'),accent:dataColor('artBgAccent'),tolerance:tol()}))setMode('none')})}
 async function openArt(data){
  const source=imgCache.get(data.src)||await decode(data.src),originalSrc=data.originalSrc||data.src,raw=originalSrc===data.src?source:await decode(originalSrc),d=dim(raw);
  if(d.w*d.h>50000000||dim(source).w*dim(source).h>50000000)throw Error('Bild ist zu groß.');
  session={data,source,sourceSrc:data.src,raw,originalSrc,originalName:data.originalName||data.name||'Bild',originalW:d.w,originalH:d.h,ops:[],redo:[],working:T.render(source,[],PREVIEW),originalPreview:T.render(raw,[],PREVIEW)};
  compare=false;mode='none';gesture=null;resetTone();resetCrop();$('artTolerance').value='38';$('artBrush').value='5';$('artOutlineSize').value='2';updateValues();$('artMeta').textContent=session.originalName+' · '+d.w+' × '+d.h+' px';fillArtPatterns();setMode('none');
  $('artPhotoStatus').hidden=true;
  msg(d.w*d.h>T.limitPixels||Math.max(d.w,d.h)>8192?'Großes Foto – die Arbeitskopie wird automatisch angepasst. Das Original bleibt erhalten.':'');if(!dialog.open)dialog.showModal()
 }
 async function nextFile(){
  if(opening||busy||session)return;opening=true;
  try{while(queue.length){const f=queue.shift();try{if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>12*1024*1024)throw Error('PNG, JPEG oder WebP bis 12 MB verwenden.');const src=await readFile(f);const slot=window.mjTakeTemplateSlot?.();await openArt({type:'image',src,name:f.name,scale:.65,...(slot||{})});return}catch(e){notify(tr('Upload nicht möglich: ')+tr(e.message||'Ungültiges Bild'))}}}finally{opening=false}
 }
 $('imageInput').onchange=async e=>{if(session||opening||busy)return;queue=Array.from(e.target.files).slice(0,8);e.target.value='';await nextFile()};
 $('openArtEditor').onclick=async()=>{const o=active();if(!o||o.type!=='image'||session||opening||busy)return;opening=true;try{await openArt({...o,targetId:o.id,targetView:state.view})}catch(e){notify(e.message||'Ungültiges Bild')}finally{opening=false}};
 function finish(cancelAll=false){if(cancelAll)queue=[];session=null;gesture=null;compare=false;display.width=display.height=1;if(dialog.open)dialog.close();if(!cancelAll)nextFile()}
 $('artClose').onclick=$('artCancel').onclick=()=>{if(!busy)finish(true)};
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)finish(true)});
 $('artUndo').onclick=undoStep;$('artRedo').onclick=redoStep;$('artCompare').onclick=()=>{if(!session||busy)return;compare=!compare;paint()};
 $('artReset').onclick=()=>{if(!session||busy)return;session.source=session.raw;session.sourceSrc=session.originalSrc;session.ops=[];session.redo=[];session.working=T.render(session.raw,[],PREVIEW);resetTone();resetCrop();setMode('none');msg('Original wiederhergestellt.')};
 $('artPhoto').onclick=async()=>{
  if(!session||busy)return;
  const status=$('artPhotoStatus'),button=$('artPhoto');
  const report=t=>{status.hidden=false;status.textContent=tr(t);button.textContent=tr(busy?t:'Foto mit KI freistellen')};
  let worker,timer;
  setBusy(true);report('Motiv wird erkannt …');
  try{
   const c=document.createElement('canvas');c.width=c.height=320;
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,320,320);
   g.drawImage(hasTone()?T.render(session.working,[tone()],PREVIEW):session.working,0,0,320,320);
   const pixels=g.getImageData(0,0,320,320).data;
   worker=new Worker('studio-cutout-worker.js?v=1');
   const res=await new Promise((resolve,reject)=>{
    timer=setTimeout(()=>reject(Error('timeout')),60000);
    worker.onmessage=e=>resolve(e.data);worker.onerror=reject;
    worker.postMessage(pixels,[pixels.buffer])
   });
   if(res.failed)throw Error('model');
   setBusy(false);
   if(res.empty)return report('Kein klares Motiv erkannt. Versuche den Zauberstab.');
   if(applyOp({kind:'mask',alpha:res.alpha})){
    setMode('none');report('Kanten mit Radierer oder Wiederherstellen verfeinern.')
   }else report($('artStatus').textContent)
  }catch{setBusy(false);report('KI nicht verfügbar. Verwende die Automatik oder den Zauberstab.')}
  finally{clearTimeout(timer);worker?.terminate()}
 };
 $('artAuto').onclick=()=>{if(applyOp({kind:'auto',tolerance:tol()}))setMode('none')};
 for(const k of ['wand','erase','restore','recolor'])$(modeIds[k]).onclick=()=>setMode(mode===k?'none':k);
 $('artCrop').onclick=()=>{if(!session)return;resetCrop();setMode(mode==='crop'?'none':'crop')};
 cropIds.forEach((id,i)=>$(id).oninput=()=>{const m=cropIds.map(k=>Number($(k).value)/100);if(i<2&&m[0]+m[1]>.98)m[i]=.98-m[1-i];if(i>=2&&m[2]+m[3]>.98)m[i]=.98-m[5-i];cropDraft={x:m[0],y:m[2],w:1-m[0]-m[1],h:1-m[2]-m[3]};syncCrop();paint()});
 $('artApplyCrop').onclick=()=>{if(cropDraft.w===1&&cropDraft.h===1)return;if(applyOp({kind:'crop',...cropDraft})){resetCrop();setMode('none')}};
 $('artTrim').onclick=()=>{if(applyOp({kind:'trim'}))setMode('none')};
 $('artRotateLeft').onclick=()=>{if(applyOp({kind:'rotate',quarter:-1}))setMode('none')};$('artRotateRight').onclick=()=>{if(applyOp({kind:'rotate',quarter:1}))setMode('none')};
 $('artFlipX').onclick=()=>{if(applyOp({kind:'flip',axis:'x'}))setMode('none')};$('artFlipY').onclick=()=>{if(applyOp({kind:'flip',axis:'y'}))setMode('none')};
 $('artBgReplace').onclick=()=>{if(applyOp({kind:'background',color:dataColor('artBgColor'),replace:true,tolerance:tol()}))setMode('none')};
 $('artBgFill').onclick=()=>{if(applyOp({kind:'background',color:dataColor('artBgColor'),replace:false,tolerance:tol()}))setMode('none')};
 $('artBgColor').oninput=$('artBgAccent').oninput=fillArtPatterns;
 $('artOutline').onclick=()=>{if(applyOp({kind:'outline',color:dataColor('artOutlineColor'),thickness:clamp(Number($('artOutlineSize').value)||2,1,8)/100}))setMode('none')};
 for(const id of ['artTolerance','artBrush','artOutlineSize','artBrightness','artContrast','artSaturation'])$(id).oninput=()=>{updateValues();if(['artBrightness','artContrast','artSaturation'].includes(id)){compare=false;paint()}};
 $('artApplyTone').onclick=()=>{if(hasTone()&&applyOp(tone(),false))setMode('none')};
 function point(e){const r=display.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width,0,.999999),y:clamp((e.clientY-r.top)/r.height,0,.999999)}}
 display.addEventListener('pointerdown',e=>{
  if(!session||busy||compare||mode==='none')return;e.preventDefault();const p=point(e);
  if(mode==='wand'){applyOp({kind:'wand',...p,tolerance:tol()});return}
  if(mode==='recolor'){applyOp({kind:'recolor',...p,tolerance:tol(),color:dataColor('artReplaceColor'),scope:$('artColorEverywhere').checked?'all':'connected'});return}
  gesture={id:e.pointerId,start:p,points:[p]};display.setPointerCapture?.(e.pointerId);if(mode!=='crop')paint()
 });
 display.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const p=point(e);if(mode==='crop'){const a=gesture.start;cropDraft={x:Math.min(a.x,p.x),y:Math.min(a.y,p.y),w:Math.max(.02,Math.abs(a.x-p.x)),h:Math.max(.02,Math.abs(a.y-p.y))};cropDraft.x=Math.min(cropDraft.x,1-cropDraft.w);cropDraft.y=Math.min(cropDraft.y,1-cropDraft.h);syncCrop()}else if(gesture.points.length<1600)gesture.points.push(p);paint()});
 display.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const points=gesture.points;gesture=null;if(mode==='erase'||mode==='restore')applyOp({kind:mode,points,radius:radius()});else paint();display.releasePointerCapture?.(e.pointerId)});
 display.addEventListener('pointercancel',()=>{gesture=null;paint()});
 dialog.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.stopPropagation();e.shiftKey?redoStep():undoStep()}});
 function setBusy(v){busy=v;if(dialog.querySelector){dialog.querySelector('.art-grid').inert=v;}for(const id of ['artAccept','artCancel','artClose','artDownload','artUndo','artRedo','artReset','artCompare'])$(id).disabled=v;if(!v)paint()}
 async function fullResult(){
  const s=session,ops=[...s.ops,...(hasTone()?[tone()]:[])];if(mode==='crop'&&(cropDraft.w!==1||cropDraft.h!==1))ops.push({kind:'crop',...cropDraft});
  if(!ops.length){return {src:s.sourceSrc,im:s.source}}
  const budget=Math.min(17000000,23*1024*1024-s.originalSrc.length);
  const out=T.render(s.source,ops,0);
  let src;
  try{
   // Scan alpha in strips so checking a large photo doesn't duplicate the full bitmap.
   const g=out.getContext('2d');let visible=false;
   for(let y=0;y<out.height&&!visible;y+=128){
    const pixels=g.getImageData(0,y,out.width,Math.min(128,out.height-y)).data;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]){visible=true;break}
   }
   if(!visible)throw Error('Das Motiv ist vollständig transparent.');
   const formats=[['png'],['webp',.96],['webp',.88],['webp',.76]];
   for(const [format,quality] of formats){
    const mime='image/'+format;
    const url=out.toDataURL(mime,quality);
    if(url.startsWith('data:'+mime+';base64,')&&url.length<=budget){src=url;break}
   }
   if(!src)throw Error('Die bearbeitete Datei ist zu groß. Bitte wähle einen kleineren Ausschnitt.');
  }finally{out.width=out.height=1}
  const im=await decode(src);return {src,im}
 }
 $('artAccept').onclick=async()=>{
  if(!session||busy)return;setBusy(true);msg('Motiv wird verarbeitet …');await new Promise(r=>setTimeout(r,25));
  try{
   const s=session,{src,im}=await fullResult(),d=dim(im),data={type:'image',src,name:s.originalName,aspect:d.w/d.h,pixelWidth:d.w,pixelHeight:d.h};
   if(src!==s.originalSrc)Object.assign(data,{originalSrc:s.originalSrc,originalName:s.originalName,originalPixelWidth:s.originalW,originalPixelHeight:s.originalH});
   imgCache.set(src,im);
   if(s.data.targetId){const o=state.objects[s.data.targetView]?.find(v=>v.id===s.data.targetId);if(!o)throw Error('Motiv nicht gefunden.');transact(()=>{delete o.originalSrc;delete o.originalName;delete o.originalPixelWidth;delete o.originalPixelHeight;Object.assign(o,data);
    if(s.data.newFrame||s.data.replaceArt||s.data.pawPhoto){
     delete o.photoFrame;
     if(s.data.newFrame)o.photoFrame=s.data.newFrame;
     Object.assign(o,{imageShape:'rect',imageFit:'cover',cropX:.5,cropY:.5,cropZoom:1,lockRatio:true})
    }
    if(s.data.pawPhoto)Object.assign(o,{imageShape:'paw',imageFit:'cover',cropX:.5,cropY:.5,cropZoom:1,lockRatio:true});
    bounded(o);if(active()===o)focusSelection(o)});if(s.data.templateSlot)window.mjTemplatePhotoDone?.(s.data.templateSlot,o.id)}
   else {const {templateSlot,...slot}=s.data;const geometry=templateSlot?{id:uid(),x:slot.x,y:slot.y,scale:slot.scale,heightScale:slot.heightScale,imageShape:slot.imageShape,imageFit:'cover'}:{scale:s.data.scale??.65};addObject({...data,...geometry});if(templateSlot)window.mjTemplatePhotoDone?.(templateSlot,active()?.id)}
   setBusy(false);finish();notify('Motiv übernommen.')
  }catch(e){msg(e.message||'Bild konnte nicht verarbeitet werden.');setBusy(false)}
 };
 $('artDownload').onclick=async()=>{if(!session||busy)return;setBusy(true);msg('Motiv wird verarbeitet …');await new Promise(r=>setTimeout(r,25));try{const {im}=await fullResult();const c=T.render(im,[]);c.toBlob(blob=>{if(blob)download(blob,'mj-print-motiv.png')},'image/png');msg('PNG-Datei erstellt.')}catch(e){msg(e.message)}finally{setBusy(false)}};
 // The same configurable pattern library also works as an independent shirt layer.
 const layerDialog=$('artBackgroundDialog');
 function fillLayers(){fillPatterns('artLayerPatterns','artLayerBase','artLayerAccent',async (key,label)=>{try{const c=T.pattern(1440,1440,key,dataColor('artLayerBase'),dataColor('artLayerAccent')),src=c.toDataURL('image/png'),im=await decode(src);imgCache.set(src,im);addObject({type:'image',src,name:tr(label),aspect:1,pixelWidth:1440,pixelHeight:1440,scale:.8});const o=active(),list=current(),i=list.indexOf(o);if(i>0){list.splice(i,1);list.unshift(o);render()}layerDialog.close()}catch(e){notify(e.message||'Bild konnte nicht verarbeitet werden.')}})}
 $('addBackground').onclick=()=>{fillLayers();layerDialog.showModal()};$('artBackgroundClose').onclick=()=>layerDialog.close();$('artLayerBase').oninput=$('artLayerAccent').oninput=fillLayers;
})();
