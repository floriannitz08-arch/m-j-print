'use strict';
// U²-Net (Qin et al., Pattern Recognition, 2020), portable weights, Apache-2.0.
// https://github.com/xuebinqin/U-2-Net | ONNX Runtime Web, MIT.
// Only static resources are fetched. Pixel data stays inside this worker.
self.onmessage=async({data:rgba})=>{
 try{
  const base='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.3/dist/';
  importScripts(base+'ort.wasm.min.js');
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=base;
  const response=await fetch('https://huggingface.co/edgetools/u2netp/resolve/main/u2netp.onnx',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('model');
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!=='309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8')throw Error('weights');
  const model=await ort.InferenceSession.create(new Uint8Array(bytes),{executionProviders:['wasm']});
  const n=320*320,input=new Float32Array(3*n),mean=[.485,.456,.406],std=[.229,.224,.225];
  let max=1;
  for(let i=0;i<rgba.length;i+=4)max=Math.max(max,rgba[i],rgba[i+1],rgba[i+2]);
  for(let k=0;k<3;k++)for(let i=0;i<n;i++)input[k*n+i]=(rgba[4*i+k]/max-mean[k])/std[k];
  const result=await model.run({[model.inputNames[0]]:new ort.Tensor('float32',input,[1,3,320,320])});
  const scores=result[model.outputNames[0]].data;
  let lo=Infinity,hi=-Infinity;
  for(const s of scores){lo=Math.min(lo,s);hi=Math.max(hi,s)}
  if(!(hi-lo>.08)){postMessage({empty:true});return}
  const alpha=new Uint8ClampedArray(n);
  for(let i=0;i<n;i++){
   const t=Math.max(0,Math.min(1,((scores[i]-lo)/(hi-lo)-.12)/.76));
   alpha[i]=255*t*t*(3-2*t)
  }
  postMessage({alpha},[alpha.buffer])
 }catch{postMessage({failed:true})}
};
