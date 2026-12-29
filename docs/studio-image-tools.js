'use strict';
// Pixel editing is local. Preview operations replay against the original-resolution
// image on confirmation, never against a scaled-down preview.
(function(factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else window.MJImageTools=factory(()=>document.createElement('canvas'));
})(function(createCanvas){
 const LIMIT=16000000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const size=im=>({w:im.naturalWidth||im.width,h:im.naturalHeight||im.height});
 const canvas=(w,h)=>{const c=createCanvas();c.width=w;c.height=h;return c};
 const copy=im=>{const {w,h}=size(im),c=canvas(w,h);c.getContext('2d').drawImage(im,0,0);return c};
 function rect(op,w,h){const x=clamp(Math.round(op.x*w),0,w-1),y=clamp(Math.round(op.y*h),0,h-1);return {x,y,w:Math.max(1,clamp(Math.round((op.x+op.w)*w),x+1,w)-x),h:Math.max(1,clamp(Math.round((op.y+op.h)*h),y+1,h)-y)}}
 function crop(im,r){const c=canvas(r.w,r.h);c.getContext('2d').drawImage(im,r.x,r.y,r.w,r.h,0,0,r.w,r.h);return c}
 function trimRect(c){
  const w=c.width,h=c.height,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  let left=w,right=-1,top=h,bottom=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>0){if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y}
  return right<0?null:{x:left,y:top,w:right-left+1,h:bottom-top+1}
 }
 const colorAt=(d,i)=>[d[i*4],d[i*4+1],d[i*4+2]];
 const distance=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
 // Sample all four borders. Ignore isolated colours and transparent padding.
 function palette(d,w,h,tol){
  const samples=[],colors=[],band=3*Math.max(5,tol*.65)**2;
  for(let i=0;i<48;i++){
   const x=Math.round(i*(w-1)/47),y=Math.round(i*(h-1)/47);
   for(const j of [x,(h-1)*w+x,y*w,y*w+w-1])if(d[4*j+3]>220)samples.push(colorAt(d,j))
  }
  if(samples.length<48)return colors;
  while(colors.length<8&&samples.length){
   let best,count=0;
   for(const a of samples){
    let hits=0;for(const b of samples)if(distance(a,b)<=band)hits++;
    if(hits>count){count=hits;best=a}
   }
   if(count<9)break;
   colors.push(best);
   for(let i=samples.length-1;i>=0;i--)if(distance(best,samples[i])<=band)samples.splice(i,1)
  }
  return colors
 }
 function mask(c,op){
  const m=canvas(320,320),ctx=m.getContext('2d'),im=ctx.createImageData(320,320);
  for(let i=0;i<op.alpha.length;i++)im.data[i*4+3]=op.alpha[i];
  ctx.putImageData(im,0,0);
  const g=c.getContext('2d');g.save();g.globalCompositeOperation='destination-in';
  g.imageSmoothingEnabled=true;g.drawImage(m,0,0,c.width,c.height);g.restore()
 }
 // Flood-fill only connected matching pixels, preserving similarly coloured areas
 // inside the motif unless the user specifically clicks them with the wand.
 function remove(c,op){
  const w=c.width,h=c.height,g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),d=im.data,tol=clamp(Number(op.tolerance)||0,0,150);
  const x=clamp(Math.floor((op.x||0)*w),0,w-1),y=clamp(Math.floor((op.y||0)*h),0,h-1),start=y*w+x;
  const auto=op.kind==='auto',colors=auto?palette(d,w,h,tol):(d[start*4+3]?[colorAt(d,start)]:[]);
  if(!colors.length)return c;
  const threshold=3*tol*tol,queue=new Int32Array(w*h);let head=0,tail=0;
  function offer(i){
   const j=i*4;if(!d[j+3])return;
   for(let k=0;k<colors.length;k++){
    const t=colors[k],r=d[j]-t[0],g=d[j+1]-t[1],b=d[j+2]-t[2];
    if(r*r+g*g+b*b<=threshold){d[j+3]=0;queue[tail++]=i;return}
   }
  }
  if(op.kind==='wand')offer(start);else{for(let a=0;a<w;a++){offer(a);offer((h-1)*w+a)}for(let b=1;b<h-1;b++){offer(b*w);offer(b*w+w-1)}}
  while(head<tail){const i=queue[head++],x=i%w;if(x>0)offer(i-1);if(x<w-1)offer(i+1);if(i>=w)offer(i-w);if(i<w*(h-1))offer(i+w)}
  if(auto){
   // Avoid replacing a low-contrast or already transparent logo with a blank.
   let remains=false;
   for(let j=3;j<d.length;j+=4)if(d[j]>32){remains=true;break}
   if(!remains)return c;
  }
  g.putImageData(im,0,0);return c
 }
 const rgb=hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
 function recolor(c,op){
  const w=c.width,h=c.height,g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,w,h),d=im.data,x=clamp(Math.floor(op.x*w),0,w-1),y=clamp(Math.floor(op.y*h),0,h-1),start=y*w+x;
  if(!d[start*4+3])return c;
  const target=colorAt(d,start),replacement=rgb(op.color),threshold=3*clamp(op.tolerance||0,0,150)**2;
  const matches=i=>{const j=i*4;if(!d[j+3])return false;const r=d[j]-target[0],g=d[j+1]-target[1],b=d[j+2]-target[2];return r*r+g*g+b*b<=threshold};
  function paint(i){const j=i*4;for(let k=0;k<3;k++)d[j+k]=clamp(replacement[k]+d[j+k]-target[k],0,255)}
  if(op.scope==='all'){for(let i=0;i<w*h;i++)if(matches(i))paint(i)}
  else{const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;function offer(i){if(!seen[i]&&matches(i)){seen[i]=1;queue[tail++]=i}}offer(start);while(head<tail){const i=queue[head++],x=i%w;if(x>0)offer(i-1);if(x<w-1)offer(i+1);if(i>=w)offer(i-w);if(i<w*(h-1))offer(i+w);paint(i)}}
  g.putImageData(im,0,0);return c
 }
 function background(c,op){
  if(op.replace){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let transparent=false;for(let i=3;i<d.length;i+=4)if(d[i]<32){transparent=true;break}if(!transparent)remove(c,{kind:'auto',tolerance:op.tolerance})}
  const g=c.getContext('2d');g.save();g.globalCompositeOperation='destination-over';g.fillStyle=op.color;g.fillRect(0,0,c.width,c.height);g.restore();return c
 }
 const patterns=[['solid','Einfarbig'],['gradient','Farbverlauf'],['diagonal','Diagonale Streifen'],['stripes','Querstreifen'],['dots','Punkte'],['checker','Schachbrett'],['grid','Raster'],['waves','Wellen'],['sunburst','Sonnenstrahlen'],['halftone','Halbton'],['zigzag','Zickzack'],['confetti','Konfetti'],['retro','Retro-Bögen'],['geo','Geometrisch']];
 function pattern(w,h,key,base,accent){
  const c=canvas(w,h),g=c.getContext('2d'),u=Math.min(w,h),cx=w/2,cy=h/2;g.fillStyle=base;g.fillRect(0,0,w,h);g.fillStyle=accent;g.strokeStyle=accent;
  const step=Math.max(2,u/9);function circle(x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  switch(key){
   case 'gradient':{const d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,base);d.addColorStop(1,accent);g.fillStyle=d;g.fillRect(0,0,w,h);break}
   case 'diagonal':g.lineWidth=step*.42;for(let i=-h;i<w+h;i+=step){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke()}break;
   case 'stripes':for(let y=0;y<h;y+=step)g.fillRect(0,y,w,step*.42);break;
   case 'dots':for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step)circle(x,y,step*.21);break;
   case 'checker':for(let y=0,j=0;y<h;y+=step,j++)for(let x=0,i=0;x<w;x+=step,i++)if((i+j)%2===0)g.fillRect(x,y,step+.1,step+.1);break;
   case 'grid':g.lineWidth=Math.max(1,step*.08);for(let x=0;x<w;x+=step){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=step){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}break;
   case 'waves':g.lineWidth=step*.13;for(let y=-step;y<h+step;y+=step){g.beginPath();for(let x=0;x<=w+step/8;x+=step/8){const yy=y+Math.sin(x/step*Math.PI)*step*.23;x===0?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}break;
   case 'sunburst':{const r=Math.hypot(w,h);for(let i=0;i<24;i+=2){const a=i*Math.PI/12;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,a,a+Math.PI/12);g.closePath();g.fill()}break}
   case 'halftone':for(let y=step/2;y<h;y+=step*.74)for(let x=step/2;x<w;x+=step*.74)circle(x,y,step*(.07+.28*y/h));break;
   case 'zigzag':g.lineWidth=step*.16;for(let y=-step;y<h+step;y+=step){g.beginPath();for(let x=0,i=0;x<w+step;x+=step*.5,i++){const yy=y+(i%2?step*.45:0);i?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke()}break;
   case 'confetti':for(let i=0;i<100;i++){const x=((i*73+17)%101)/101*w,y=((i*41+9)%103)/103*h;g.save();g.translate(x,y);g.rotate(i*.89);g.fillRect(-step*.075,-step*.18,step*.15,step*.36);g.restore()}break;
   case 'retro':g.lineWidth=step*.22;for(let i=0;i<6;i++){g.beginPath();g.arc(cx,h*.82,u*(.08+i*.13),Math.PI,0);g.stroke()}break;
   case 'geo':for(let y=0,j=0;y<h;y+=step,j++)for(let x=0,i=0;x<w;x+=step,i++){g.beginPath();if((i+j)%2){g.moveTo(x,y);g.lineTo(x+step,y);g.lineTo(x+step,y+step)}else{g.moveTo(x,y);g.lineTo(x+step,y+step);g.lineTo(x,y+step)}g.closePath();g.fill()}break;
  }return c
 }
 function patternBackground(c,op){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let transparent=false;for(let i=3;i<d.length;i+=4)if(d[i]<32){transparent=true;break}if(!transparent)remove(c,{kind:'auto',tolerance:op.tolerance});g.save();g.globalCompositeOperation='destination-over';g.drawImage(pattern(c.width,c.height,op.pattern,op.base,op.accent),0,0);g.restore();return c}
 function outline(c,op){
  const radius=Math.max(1,Math.round(Math.min(c.width,c.height)*op.thickness)),w=c.width+radius*2,h=c.height+radius*2;
  if(w*h>LIMIT||Math.max(w,h)>8192){
   const ratio=Math.min(Math.sqrt(LIMIT/(w*h)),8192/Math.max(w,h))*.999;
   const smaller=canvas(Math.max(1,Math.floor(c.width*ratio)),Math.max(1,Math.floor(c.height*ratio)));
   const ctx=smaller.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(c,0,0,smaller.width,smaller.height);
   return outline(smaller,op)
  }
  const out=canvas(w,h),g=out.getContext('2d');
  // Draw the motif alpha in radial offsets, colour it, and composite the original on top.
  for(let i=0;i<32;i++){const a=i*Math.PI/16;g.drawImage(c,radius+Math.round(Math.cos(a)*radius),radius+Math.round(Math.sin(a)*radius))}
  g.drawImage(c,radius,radius);g.globalCompositeOperation='source-in';g.fillStyle=op.color;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.drawImage(c,radius,radius);return out
 }
 function tone(c,op){
  const g=c.getContext('2d',{willReadFrequently:true}),im=g.getImageData(0,0,c.width,c.height),d=im.data;
  const brightness=clamp(op.brightness||0,-100,100)*1.6,contrast=clamp(op.contrast||0,-100,100),factor=(259*(contrast+255))/(255*(259-contrast)),sat=clamp(op.saturation??100,0,200)/100;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let r=factor*(d[i]-128)+128+brightness,g=factor*(d[i+1]-128)+128+brightness,b=factor*(d[i+2]-128)+128+brightness;const l=.2126*r+.7152*g+.0722*b;d[i]=clamp(l+(r-l)*sat,0,255);d[i+1]=clamp(l+(g-l)*sat,0,255);d[i+2]=clamp(l+(b-l)*sat,0,255)}
  g.putImageData(im,0,0);return c
 }
 function rotate(c,quarter){const out=canvas(c.height,c.width),g=out.getContext('2d');g.translate(out.width/2,out.height/2);g.rotate(quarter*Math.PI/2);g.drawImage(c,-c.width/2,-c.height/2);return out}
 function flip(c,axis){const out=canvas(c.width,c.height),g=out.getContext('2d');g.translate(axis==='x'?c.width:0,axis==='y'?c.height:0);g.scale(axis==='x'?-1:1,axis==='y'?-1:1);g.drawImage(c,0,0);return out}
 function brushPath(g,c,op){
  const radius=Math.max(.5,Math.min(c.width,c.height)*op.radius),pts=op.points;
  if(!pts.length)return;
  g.beginPath();
  const circle=(x,y)=>{g.moveTo(x+radius,y);g.arc(x,y,radius,0,Math.PI*2)};
  let prev=null;for(const p of pts){const x=p.x*c.width,y=p.y*c.height;if(prev){const count=Math.max(1,Math.ceil(Math.hypot(x-prev.x,y-prev.y)/Math.max(.5,radius*.65)));for(let i=1;i<=count;i++)circle(prev.x+(x-prev.x)*i/count,prev.y+(y-prev.y)*i/count)}else circle(x,y);prev={x,y}}
 }
 function brush(c,op,reference){
  const g=c.getContext('2d');g.save();brushPath(g,c,op);
  if(op.kind==='restore'&&reference){g.clip();g.clearRect(0,0,c.width,c.height);g.drawImage(reference,0,0)}
  else if(op.kind==='erase'){g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.fill()}
  g.restore();return c
 }
 function render(source,ops=[],previewMax=0){
  const {w,h}=size(source);if(!w||!h)throw Error('Ungültiges Bild');
  // Crop directly from the upload when possible, before limiting the working bitmap.
  const start=!previewMax&&ops[0]?.kind==='crop'?1:0;
  const r=start?rect(ops[0],w,h):{x:0,y:0,w,h};
  const ratio=Math.min(1,(previewMax||8192)/Math.max(r.w,r.h),Math.sqrt(LIMIT/(r.w*r.h)));
  const round=previewMax?Math.round:Math.floor;
  let c=canvas(Math.max(1,round(r.w*ratio)),Math.max(1,round(r.h*ratio))),ref=null;
  const needsRestore=ops.some(op=>op.kind==='restore');
  const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(source,r.x,r.y,r.w,r.h,0,0,c.width,c.height);
  for(const op of ops.slice(start)){
   switch(op.kind){
    case 'crop':{const r=rect(op,c.width,c.height);c=crop(c,r);if(ref)ref=crop(ref,r);break}
    case 'trim':{const r=trimRect(c);if(!r)throw Error('Das Motiv ist vollständig transparent.');c=crop(c,r);if(ref)ref=crop(ref,r);break}
    case 'rotate':c=rotate(c,op.quarter);if(ref)ref=rotate(ref,op.quarter);break;
    case 'flip':c=flip(c,op.axis);if(ref)ref=flip(ref,op.axis);break;
    case 'tone':tone(c,op);if(ref)tone(ref,op);break;
    case 'recolor':recolor(c,op);if(ref)recolor(ref,op);break;
    case 'background':if(needsRestore&&!ref)ref=copy(c);background(c,op);break;
    case 'pattern':if(needsRestore&&!ref)ref=copy(c);patternBackground(c,op);break;
    case 'outline':c=outline(c,op);if(ref)ref=outline(ref,op);break;
    case 'mask':if(needsRestore&&!ref)ref=copy(c);mask(c,op);break;
    case 'auto':case 'wand':if(needsRestore&&!ref)ref=copy(c);remove(c,op);break;
    case 'erase':if(needsRestore&&!ref)ref=copy(c);brush(c,op,ref);break;
    case 'restore':brush(c,op,ref);break;
    default:throw Error('Unbekannter Bearbeitungsschritt.')
   }
  }return c
 }
 return {render,trimRect,pattern,patterns,limitPixels:LIMIT}
});
