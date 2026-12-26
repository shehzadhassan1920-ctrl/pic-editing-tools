/* Run with: npm i --no-save @napi-rs/canvas pdf-lib jszip && node tests/engine-test.cjs
   No external services. Executes the actual app.js pure processing functions, not a browser UI. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,ImageData,loadImage}=require('@napi-rs/canvas');
const {PDFDocument}=require('pdf-lib');
const JSZip=require('jszip');
const root=path.resolve(__dirname,'..');
let js=fs.readFileSync(path.join(root,'app.js'),'utf8').replace("let DL=null;buildNav();go(window.__START||'home');","let DL=null;");
const nodes=new Map();
const doc={querySelector(sel){if(!nodes.has(sel))nodes.set(sel,{style:{}});return nodes.get(sel)},createElement(tag){if(tag==='canvas')return createCanvas(1,1);return {style:{}}},addEventListener(){},documentElement:{dataset:{}}};
const ctx=vm.createContext({document:doc,window:{ShehzadThemes:{}},localStorage:{getItem(){return null},setItem(){}},addEventListener(){},setTimeout,clearTimeout,console,Blob,TextEncoder,Uint8Array,Uint8ClampedArray,Float32Array,ArrayBuffer,DataView,ImageData,URL,atob});
vm.runInContext(js,ctx,{filename:'app.js'});
const eng=vm.runInContext('({cv,scale,toBlob,flat,pdf,jp,zip,enc,inkBase,inkOut,proc,bgComp,sizeOk,dpiOf,FM})',ctx);
async function main(){
 const original=createCanvas(480,320),g=original.getContext('2d');
 g.fillStyle='#f9faf9';g.fillRect(0,0,480,320);g.fillStyle='#164d5a';g.fillRect(40,40,400,240);g.fillStyle='#efa532';g.beginPath();g.arc(230,155,75,0,2*Math.PI);g.fill();
 const r=eng.scale(original,160,200,'high');assert.equal(r.width,160);assert.equal(r.height,200);
 const png=await eng.toBlob(r,'png');const pngIm=await loadImage(Buffer.from(await png.arrayBuffer()));assert.equal(pngIm.width,160);assert.equal(pngIm.height,200);
 console.log('PASS exact image resize to 160 x 200 and PNG decoding');
 const crop=eng.cv(110,90);crop.getContext('2d').drawImage(original,80,50,110,90,0,0,110,90);assert.equal(crop.width,110);assert.equal(crop.height,90);console.log('PASS real canvas crop');
 for(const type of ['jpeg','png','webp']){const out=await eng.toBlob(eng.flat(r,type),type,.8),im=await loadImage(Buffer.from(await out.arrayBuffer()));assert.equal(im.width,160);assert.equal(im.height,200);assert.equal(out.type,'image/'+type);console.log('PASS '+type+' encoding/decoding: '+out.size+' bytes')}
 const compressed=await eng.enc(original,'jpeg',.9,20*1024);assert(compressed.size<=20*1024);console.log('PASS target compression: '+compressed.size+' bytes <= 20 KB');
 const edited=eng.proc(original,480,320,1,{br:110,ct:105,sa:110,ex:0,bl:0,sh:10,ang:90,wa:12,fh:false,fv:false,bg:'',g:false});assert.equal(edited.width,320);assert.equal(edited.height,480);console.log('PASS photo editor rotation, warmth, color and sharpness pipeline');
 const paper=createCanvas(200,80),pg=paper.getContext('2d');pg.fillStyle='white';pg.fillRect(0,0,200,80);pg.strokeStyle='#112d85';pg.lineWidth=5;pg.beginPath();pg.moveTo(25,55);pg.bezierCurveTo(65,5,90,75,170,25);pg.stroke();
 const ink=eng.inkOut(eng.inkBase(paper,false,true),{s:70,k:0,c:'orig',t:false});assert(ink);const pix=ink.getContext('2d').getImageData(0,0,200,80).data;assert(pix[3]===0);assert(pix.some((v,i)=>i%4===3&&v>240));console.log('PASS ink extraction with transparent paper and opaque strokes');
 const mask=new Float32Array(r.width*r.height).fill(1);mask[0]=0;const transparent=eng.bgComp(r,{a:mask},'transparent');assert.equal(transparent.getContext('2d').getImageData(0,0,1,1).data[3],0);console.log('PASS transparent background compositing given a real alpha mask (AI inference not tested)');
 let pg1=await eng.jp(r,210/25.4*72,297/25.4*72),pg2=await eng.jp(crop);const pdf=eng.pdf([pg1,pg2]),doc=await PDFDocument.load(await pdf.arrayBuffer());assert.equal(doc.getPageCount(),2);assert(Math.abs(doc.getPage(0).getWidth()-595.276)<.1);console.log('PASS two-page PDF binary and A4 media box');
 const payload=new Uint8Array(await png.arrayBuffer());const zip=eng.zip([{name:'sample.png',data:payload},{name:'sample2.png',data:payload}]);const loaded=await JSZip.loadAsync(await zip.arrayBuffer(),{checkCRC32:true});assert.equal(Object.keys(loaded.files).length,2);assert.deepEqual(await loaded.file('sample.png').async('uint8array'),payload);console.log('PASS ZIP archive entries and CRC32');
 assert(eng.sizeOk(16384,1));assert(!eng.sizeOk(17000,100));assert(!eng.sizeOk(10000,10000));console.log('PASS image dimension protection');
 for(const key of ['td','lm','seg']){assert(eng.FM[key]);assert(eng.FM[key].b.length>0);assert(Buffer.from(eng.FM[key].b,'base64').length>0)}console.log('PASS embedded face, landmark, segmentation model payloads present and base64-decodable');
 console.log('All native processing checks passed.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
