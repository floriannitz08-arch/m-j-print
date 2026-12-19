// Build high-resolution texture maps from the ORIGINAL (not web-compressed) photo grids.
// Usage: node tools/build-detail-textures.cjs front.png back.png side.png
// Requires sharp. Each original is a 1536x1024, 3-by-2 grid matching the existing product IDs.
const sharp=require('sharp'),path=require('node:path'),fs=require('node:fs/promises');
const root=path.join(__dirname,'../docs'),S=512,HD=1536,N=S*S;
const inputs=[['front',process.argv[2],'textilien-neutral.webp',53],['back',process.argv[3],'textilien-ruecken.webp',175],['side',process.argv[4],'textilien-seite.webp',175]];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
async function crop(file,p){
 return sharp(file).extract({left:(p%3)*S,top:Math.floor(p/3)*S,width:S,height:S}).removeAlpha().toColourspace('srgb').raw().toBuffer();
}
async function main(){
 await fs.mkdir(path.join(root,'textil-detail'),{recursive:true});
 for(const [view,original,old,threshold] of inputs){
  if(!original)throw Error('Provide the three original image grids.');
  for(let p=0;p<6;p++){
   const source=await crop(original,p),legacy=await crop(path.join(root,old),p),alpha=new Uint8Array(N);
   const lum=new Float32Array(N);
   for(let k=0;k<N;k++){const j=k*3;lum[k]=(source[j]+source[j+1]+source[j+2])/3;const l=(legacy[j]+legacy[j+1]+legacy[j+2])/3;alpha[k]=Math.round(255*clamp((threshold-l)/(threshold===53?10:48),0,1))}
   // Keep the existing connected-component silhouette, including open necks and armholes.
   if(threshold===53){
    const seen=new Uint8Array(N),queue=new Int32Array(N);let head=0,tail=0;const seed=256*S+256;seen[seed]=1;queue[tail++]=seed;
    while(head<tail){const k=queue[head++],x=k%S,y=Math.floor(k/S);for(const j of [x>0?k-1:-1,x<S-1?k+1:-1,y>0?k-S:-1,y<S-1?k+S:-1])if(j>=0&&!seen[j]&&alpha[j]>90){seen[j]=1;queue[tail++]=j}}
    for(let k=0;k<N;k++)if(!seen[k])alpha[k]=0
   }
   // Close tiny false holes in the legacy cutout (e.g. bright polo buttons),
   // but keep actual openings such as the tanktop armhole. Refine the border
   // using the original photo instead of its compressed preview.
   const core=new Uint8Array(N),visited=new Uint8Array(N),queue=new Int32Array(N);
   for(let k=0;k<N;k++)core[k]=alpha[k]>127?1:0;
   for(let seed=0;seed<N;seed++)if(!core[seed]&&!visited[seed]){
    let head=0,tail=0;visited[seed]=1;queue[tail++]=seed;
    while(head<tail){const k=queue[head++],x=k%S,y=Math.floor(k/S);for(const q of [x>0?k-1:-1,x<S-1?k+1:-1,y>0?k-S:-1,y<S-1?k+S:-1])if(q>=0&&!core[q]&&!visited[q]){visited[q]=1;queue[tail++]=q}}
    if(tail<180)for(let k=0;k<tail;k++)core[queue[k]]=1;
   }
   for(let k=0;k<N;k++){
    const x=k%S,y=Math.floor(k/S);let sum=0,w=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||xx>=S||yy<0||yy>=S)continue;const weight=(dx===0?2:1)*(dy===0?2:1);sum+=core[yy*S+xx]*weight;w+=weight}
    const coverage=sum/w;
    if(coverage<=0||coverage>=1){alpha[k]=coverage*255;continue}
    const matte=threshold===53?clamp((59-lum[k])/27,0,1):clamp((205-lum[k])/160,0,1);
    // Soft subpixel edge, with the original tonal transition guiding the contour.
    alpha[k]=Math.round(255*clamp(.65*coverage+.35*matte,0,1));
   }
   const hist=new Uint32Array(256);let count=0,x0=511,y0=511,x1=0,y1=0;
   for(let k=0;k<N;k++)if(alpha[k]>245){hist[Math.round(lum[k])]++;count++;const x=k%S,y=Math.floor(k/S);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
   const quantile=q=>{let total=0;for(let i=0;i<256;i++){total+=hist[i];if(total>=count*q)return i}return 255};
   const low=quantile(.06),mid=quantile(.5),high=quantile(.94),shadowRange=Math.max(10,mid-low),lightRange=Math.max(10,high-mid);
   // Extract luminance from the full-quality photograph rather than the lossy WebP.
   // Preserve seams and fabric detail, with a tiny alpha-aware noise reduction.
   const rgba=Buffer.alloc(N*4);
   for(let k=0;k<N;k++){
    const j=k*4,a=alpha[k],x=k%S,y=Math.floor(k/S);if(!a)continue;
    let acc=0,w=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(x+dx<0||x+dx>=S||y+dy<0||y+dy>=S)continue;const q=k+dy*S+dx,wt=alpha[q]*(dx===0&&dy===0?4:1);acc+=lum[q]*wt;w+=wt}
    let l=.70*lum[k]+.30*(w?acc/w:lum[k]);
    if(!core[k]){let inside=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<S&&yy>=0&&yy<S&&core[yy*S+xx]){inside+=lum[yy*S+xx];n++}}if(n)l=inside/n}
    const depth=clamp((l-mid)/(l<mid?shadowRange:lightRange)+.36*(.5-(x-x0)/Math.max(1,x1-x0))+.24*(.5-(y-y0)/Math.max(1,y1-y0)),-1.25,1.25);
    const v=Math.round((depth+1.25)*102);rgba[j]=rgba[j+1]=rgba[j+2]=v;rgba[j+3]=a;
   }
   // High quality interpolation and high-quality grayscale coding avoid visible compression blocks.
   // The upsampling does not invent photographic information absent in the original.
   const output=path.join(root,'textil-detail',view+'-'+p+'.webp');
   await sharp(rgba,{raw:{width:S,height:S,channels:4}}).resize(HD,HD,{kernel:'lanczos3'}).webp({quality:95,alphaQuality:100,effort:5}).toFile(output);
   console.log(view,p,(await fs.stat(output)).size);
  }
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
