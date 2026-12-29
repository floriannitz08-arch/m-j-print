const test=require('node:test'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const T=require('../docs/studio-image-tools.js')(()=>createCanvas(1,1));
const px=(c,x,y)=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data);
test('full resolution flood-fill, selective recolour, crop, restore and original preservation',()=>{
 const src=createCanvas(1600,800),g=src.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1600,800);g.fillStyle='#f00';g.fillRect(400,200,800,400);g.fillStyle='#00f';g.fillRect(700,300,200,200);
 const before=src.toBuffer('image/png'),auto={kind:'auto',tolerance:3},recolor={kind:'recolor',x:.3,y:.4,tolerance:3,color:'#00ff00',scope:'connected'};
 const p=T.render(src,[auto,recolor],850),out=T.render(src,[auto,recolor],0);
 assert.equal(p.width,850);assert.equal(out.width,1600);assert.equal(out.height,800);
 assert.equal(px(out,10,10)[3],0);assert.deepEqual(px(out,500,350),[0,255,0,255]);assert.deepEqual(px(out,750,350),[0,0,255,255]);
 const crop=T.render(src,[auto,{kind:'trim'}],0);assert.ok(crop.width>=800&&crop.width<=804);assert.ok(crop.height>=400&&crop.height<=404);
 const filled=T.render(src,[auto,{kind:'background',color:'#abcdef',replace:false}],0);assert.deepEqual(px(filled,10,10),[171,205,239,255]);
 const restored=T.render(src,[auto,{kind:'restore',points:[{x:.05,y:.05}],radius:.03}],0);assert.deepEqual(px(restored,80,40),[255,255,255,255]);
 assert.deepEqual(src.toBuffer('image/png'),before);
 for(const [key] of T.patterns){const c=T.pattern(120,80,key,'#123456','#abcdef');assert.equal(c.width,120);assert.equal(px(c,10,10)[3],255)}
});
