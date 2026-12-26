const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas}=require('@napi-rs/canvas'),{PDFDocument}=require('pdf-lib');
const html=fs.readFileSync(path.resolve(__dirname,'../cnic-merger.html'),'utf8');
const crop=html.slice(html.indexOf('function morph('),html.indexOf('[0,1].forEach(i=>{',html.indexOf('function autoCrop(')));
const pdf=html.slice(html.indexOf('function pdf(jpeg'),html.indexOf("document.querySelectorAll('[data-x]')"));
const ctx=vm.createContext({document:{createElement(){return createCanvas(1,1)}},Uint8Array,Float32Array,Int32Array,Float64Array,ArrayBuffer,Blob,TextEncoder,console});vm.runInContext(crop+pdf,ctx);
const photo=createCanvas(600,400),g=photo.getContext('2d');g.fillStyle='#324657';g.fillRect(0,0,600,400);g.fillStyle='#f4e5c7';g.fillRect(100,74,400,252);g.fillStyle='#2c5961';g.fillRect(124,102,110,90);g.fillText('SAMPLE - NOT AN ID',250,142);const out=ctx.autoCrop(photo);
assert(out,'Synthetic sample card should be detected');assert(out.width/out.height>1.25 && out.width/out.height<2.1);console.log('PASS synthetic card detection:',out.width+' × '+out.height);
(async()=>{const b=out.toBuffer('image/jpeg'),f=ctx.pdf(new Uint8Array(b),out.width,out.height,210/25.4*72,297/25.4*72);const p=await PDFDocument.load(await f.arrayBuffer());assert.equal(p.getPageCount(),1);assert(Math.abs(p.getPage(0).getWidth()-595.28)<.1);console.log('PASS CNIC PDF generator, A4 size');})().catch(e=>{console.error(e);process.exitCode=1});
