// Ejecutar con node tests/scanner.cjs. Cámara, red y almacenamiento simulados.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const file=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const html=file('index.html'),js=file('nutrition.js');
const ids=[...html.split("<script>")[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const nodes={},listeners={},store=new Map();
class Elem{
 constructor(){this.style={};this.dataset={};this.classList={toggle(){},add(){},remove(){},contains(){return false}};this.innerHTML="";this.children=[]}
 setAttribute(k,v){this[k]=v}removeAttribute(k){delete this[k]}appendChild(x){this.children.push(x)}remove(){}replaceChildren(...args){this.children=args}
 insertAdjacentElement(a,b){nodes[b.id]=b}
 insertAdjacentHTML(a,b){this.innerHTML+=b}
 querySelector(s){return this[s]??=new Elem()}querySelectorAll(){return []}
 getBoundingClientRect(){return {top:120}}scrollIntoView(){}append(...args){this.children.push(...args)}
 play(){return Promise.resolve()}
}
for(let id of ids)nodes[id]=new Elem();
const document={getElementById:id=>nodes[id],head:new Elem(),body:new Elem(),createElement:()=>new Elem(),querySelectorAll:()=>[],addEventListener(){}};
const context={console,setTimeout,clearTimeout,performance,AbortController,document,navigator:{},innerHeight:740,MutationObserver:class{observe(){}},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},addEventListener(k,f){(listeners[k]??=[]).push(f)},dispatchEvent(e){for(let f of listeners[e.type]||[])f(e)}};
context.window=context;vm.createContext(context);
const run=x=>vm.runInContext(x,context);
for(let m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))run(m[1].replace('function controlesEtiqueta(track){','window.testCam={tipoEtiquetaL,lecturaParcialL,direccionImpresoL,dimensionesCaptura,fotoDesdeCanvasL,conLimiteCamara,dimensionesOCR,contrasteLocal,mejorLectura,revisarLecturaParcial,zonaEtiqueta,calidadZona,consejoZona,evaluarLectura,reconocerZona,pedirNuevaFoto,controlesEtiqueta,marcoEtiqueta,abrirCamaraEtiqueta,cerrarCamaraEtiqueta};function controlesEtiqueta(track){').replace('function extraerEtiquetaL(text){','window.extract=extraerEtiquetaL;function extraerEtiquetaL(text){'));
run(file("aditivos.js"));run(js);
const {gtinValido,codigoLeido,extraerGS1,extract}=context;
for(const c of ['8429359272005','4006381333931','036000291452','96385074','08429359272005'])assert(gtinValido(c),c);
for(const c of ['00000000','12345678','8429359272006','842935927200','abc','12345678912542'])assert(!gtinValido(c),c);
assert.equal(codigoLeido('04252614','upc_e'),'042100005264');
assert.equal(extraerGS1('4221234567890').origen,null);
assert.equal(extraerGS1('(01)08429359272005(422)724').origen,'España');
assert.equal(extraerGS1('https://example.test/01/08429359272005?422=724').gtin,'8429359272005');
assert.equal(context.paisDe('18429359272005'),'España');
console.log('PASS codes');
const text='Ingredientes: leche de vaca, azúcar.\nInformación nutricional\nValor energético 2000 kJ / 478 kcal\nGrasas 1,08 g\nDe las cuales saturadas 0,58 g\nHidratos de carbono 19 g\nAzúcares 4,8 g\nProteínas 3,2 g\nSal 0,13 g';
let out=extract(text);
assert.equal(out.nutricion.energiaKcal,'478 kcal');assert.equal(out.nutricion.grasas,'1,08 g');assert.equal(out.nutricion.saturadas,'0,58 g');assert.equal(out.nutricion.azucares,'4,8 g');assert.equal(out.nutricion.proteinas,'3,2 g');assert.equal(out.nutricion.sal,'0,13 g');
assert.equal(extract('Grasas\nProteínas 8 g').nutricion.grasas,'');
assert.equal(extract('Fabricado por Panes SA\nCalle Grande 22, 29002 Málaga España').fabricadoEn,'');
assert.equal(extract('Envasado en España').fabricadoEn,'');
assert.equal(extract('Fabricado en Francia').fabricadoEn,'Francia');
console.log('PASS etiqueta');
(async()=>{
let queries=0;context.fetch=async (url,opts)=>{
 if(url.includes('openfoodfacts')){queries++;return {ok:true,json:async()=>({status:1,product:{product_name:'Leche',brands:'Muestra',nutriments:{proteins_100g:3.2},ingredients_text_es:"Leche"}})}}
 return {ok:true,json:async()=>[]};
};
run('vozActiva=false;guardarProductoCentralLQDD=async()=>{}');
await context.mostrar('4006381333931');
assert.equal(queries,1);assert.equal(context.cargarHist().length,1);assert(store.has('lqdd_nutrition_v1_4006381333931'));
await context.mostrar('4006381333931');assert.equal(context.cargarHist().length,1);assert.equal(queries,1);
assert(nodes.hist.innerHTML.includes('Leche'));assert(nodes.hist.innerHTML.includes('<details>'));
console.log('PASS producto + historial + nutrición');
let offQueries=0;
context.fetch=async url=>{
 if(url.includes('openfoodfacts')){offQueries++;return {ok:true,json:async()=>({status:0})}}
 if(url.includes('openbeautyfacts'))return {ok:true,json:async()=>({product:{product_name:'Champú',brands:'Muestra',ingredients_text:'Aqua'}})};
 return {ok:true,json:async()=>[]};
};
await context.mostrar('8429359272005');
assert.equal(context.LQDD_tipoProducto('8429359272005'),'cosmetica');
assert.equal(offQueries,1);
assert(!store.has('lqdd_nutrition_v1_8429359272005'));
await context.mostrar('4006381333931');
console.log('PASS non-food identification without nutrition lookup');
let resolve,stopped=false;context.BarcodeDetector=class{static async getSupportedFormats(){return ['ean_13']}};
context.navigator.mediaDevices={getUserMedia:()=>new Promise(r=>resolve=r)};
let open=context.iniciar();await new Promise(r=>setTimeout(r,5));await context.parar();resolve({getTracks:()=>[{stop(){stopped=true}}]});await open;
assert(stopped);assert.equal(run('activo'),false);console.log('PASS camera cancel');
const {zonaEtiqueta,calidadZona,consejoZona,evaluarLectura,reconocerZona,pedirNuevaFoto}=context.testCam;
const ocr=(text,confidence)=>({data:{text,confidence}});
assert(!evaluarLectura(ocr("E me E Pa E Y E FE e Pe Ue o FL E TN Rea ua",88)).fiable);
assert(!evaluarLectura(ocr("Ingredientes azúcar, leche y cacao",28)).fiable);
assert(evaluarLectura(ocr("Ingredientes: agua, harina y sal.",90)).fiable);
assert(evaluarLectura(ocr("Aplicar sobre la piel húmeda\nEvitar contacto con los ojos",42)).parcial);
assert.equal(context.LQDD_tipoProducto("4006381333931"),"alimento");
assert(evaluarLectura(ocr("Fabricado en España",82)).fiable);
assert(evaluarLectura(ocr("Proteínas 3,2 g",84)).fiable);
assert(evaluarLectura(ocr("Azúcares 4,8 g",84)).fiable);
assert(evaluarLectura(ocr("Valor energético 478 kcal",84)).fiable);
// Regression from a phone: the confidence alone must not validate random lines.
for(const bad of ["£\nvv\nEo","£\nvv\nEo\nProteínas 3,2 g","£ vv Eo Proteínas 3,2 g","£\nvv\nEo\n478 kcal"]){
 assert(!evaluarLectura(ocr(bad,96)).fiable,bad);
}
assert(evaluarLectura(ocr("Grasas\n1,08 g\nProteínas\n3,2 g",84)).fiable);
assert.equal(extract("Grasas 18\nProteínas 8\nEo 250 k1").nutricion.grasas,"");
assert.equal(extract("Eo 250 k1").nutricion.energiaKj,"");
assert(!evaluarLectura(ocr("£\nvv\nEo",99)).parcial);
assert.equal(context.testCam.tipoEtiquetaL("Uso externo. No ingerir.","desconocido"),"otros");
assert.equal(context.testCam.tipoEtiquetaL("Información nutricional. Grasas 3 g.","desconocido"),"alimento");
assert.equal(context.testCam.tipoEtiquetaL("Ingredientes: agua, perfume","desconocido"),"desconocido");
assert.equal(context.testCam.tipoEtiquetaL("Información nutricional", "cosmetica"),"cosmetica");
console.log("PASS noise on the user screenshot cannot activate nutritional values");
const dark=calidadZona(new Uint8ClampedArray(400).fill(63),10,10);
assert(dark.oscura&&dark.borrosa);assert(consejoZona(dark,true,false).includes("Luz"));
for(const [w,h] of [[1080,1920],[1920,1080]]){
 for(const zoom of [1,2]){
  const full=zonaEtiqueta(w,h,zoom,false,0);
  assert.equal(full.width,w/zoom);assert.equal(full.height,h/zoom);
  for(const centro of [0,.5,1]){
   const band=zonaEtiqueta(w,h,zoom,true,centro);
   assert(band.y>=full.y&&band.y+band.height<=full.y+full.height&&band.height<full.height);
  }
 }
}
let reads=0;
const canvas={width:10,height:10,getContext:()=>({getImageData:()=>({data:new Uint8ClampedArray(400).fill(120)}),putImageData(){}})};
const modes=[],rotations=[];const worker={setParameters:async p=>{modes.push(p.tessedit_pageseg_mode);assert.equal(p.tessedit_do_invert,p.tessedit_pageseg_mode==="6"?"0":"1")},recognize:async(_canvas,opts)=>{rotations.push(!!opts.rotateAuto);return ++reads===1?ocr("x x g j",5):ocr("Ingredientes: leche y azúcar.",88)}};
assert((await reconocerZona(worker,canvas,{})).fiable);assert.equal(reads,2);
assert((await reconocerZona(worker,canvas,{})).fiable);assert.equal(reads,3);
assert.deepEqual(rotations,[false,true,false]);assert.deepEqual(modes,["6","11","6"]); // do not retry an already good read
const {dimensionesOCR,contrasteLocal,mejorLectura,revisarLecturaParcial}=context.testCam;
assert.deepEqual({...dimensionesOCR(2560,1440)},{w:2560,h:1440});
assert.deepEqual({...dimensionesOCR(1200,600)},{w:2100,h:1050});
const big=dimensionesOCR(6000,4000);assert(big.w<=3200&&big.w*big.h<=6001000);
const partial=evaluarLectura(ocr("Ingredientes: azúcar, leche y cacao",34));
assert(partial.parcial&&!partial.fiable);
assert(!evaluarLectura(ocr("E me E Pa E Y E FE e Pe Ue o FL E TN Rea ua",88)).parcial);
assert.equal(mejorLectura(partial,evaluarLectura(ocr("E k t E",90))).texto,partial.texto);
const sequence=[ocr("Ingredientes: azúcar, leche y cacao",34),ocr("l o k E N",16),ocr("Proteínas 3,2 g",84)],attempts=[];
const third={setParameters:async p=>attempts.push(p.tessedit_pageseg_mode),recognize:async()=>sequence.shift()};
assert((await reconocerZona(third,canvas,{})).fiable);assert.deepEqual(attempts,["6","11","4"]);
const incomplete=[ocr("Nutrition Azúcares 4,8 g Sal 0,13 g",86),ocr(text,91)];
const better=await reconocerZona({setParameters:async()=>{},recognize:async()=>incomplete.shift()},canvas,{});
assert(better.texto.includes("Valor energético 2000 kJ / 478 kcal"));assert.equal(incomplete.length,0);
const weak=[ocr("Ingredientes: azúcar, leche y cacao",34),ocr("E A T",12),ocr("x x x",10)];
assert((await reconocerZona({setParameters:async()=>{},recognize:async()=>weak.shift()},canvas,{})).parcial);
const sample=(background,ink)=>{
 const w=60,h=40,arr=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,v=x>=28&&x<=31&&y>5&&y<35?ink:background;
  arr[i]=arr[i+1]=arr[i+2]=v;arr[i+3]=255;
 }
 contrasteLocal(arr,w,h);return [arr[(20*w+29)*4],arr[(20*w+5)*4]];
};
let ink=sample(230,40);assert(ink[0]<ink[1]-80);
ink=sample(35,230);assert(ink[0]<ink[1]-80);
const before=store.size;
revisarLecturaParcial(partial);
const review=nodes.lqddTextoEtiqueta.children.at(-1);
assert.equal(review.querySelector("textarea").value,partial.texto);
assert.equal(store.size,before);
review.querySelector("textarea").value="";
review.querySelector(".parse").onclick();assert(review.querySelector('[role="status"]').textContent.includes("fragmento legible"));
const direc="Fabricado por Productos Ejemplo SL\nC/ Mayor 18\n29002 Málaga, España\nIngredientes: agua y sal.";
const datosDireccion=context.testCam.lecturaParcialL(direc);
assert(datosDireccion.direccion.includes("C/ Mayor 18"));
assert(datosDireccion.direccion.includes("29002 Málaga"));
assert.equal(datosDireccion.codigoPostal,"29002");
assert.equal(datosDireccion.pais,"España");
assert.equal(datosDireccion.ingredientes,"agua y sal.");
assert(!context.testCam.lecturaParcialL("Lote 29002\nAgua y sal").direccion);
assert(extract("Ingredientes: agua y sal.\nFabricado por Ejemplo SL\nCalle Mayor 18").ingredientes==="agua y sal.");
revisarLecturaParcial({texto:direc});
assert(nodes.lqddTextoEtiqueta.innerHTML.includes("C/ Mayor 18"));
assert(nodes.lqddTextoEtiqueta.innerHTML.includes("Ingredientes / composición"));
assert(!nodes.lqddTextoEtiqueta.innerHTML.includes("Fotografiar otra zona"));
assert.equal(nodes.lqddIngredientesEtiqueta.style.display,"none");
assert.equal(nodes.lqddTextoEtiqueta.children.at(-1).querySelector("details").open,undefined);
console.log("PASS visible useful fields, literal address in partial OCR and no duplicate controls");
console.log("PASS OCR full resolution, inverted text, alternate segmentation and partial review");
pedirNuevaFoto("Foto oscura");
assert.equal(nodes.lqddTextoEtiqueta.children.length,1);
assert.equal(nodes.lqddTextoEtiqueta.children[0].textContent,"Foto oscura");
console.log("PASS OCR rejects noise, retries once, accepts clear text and respects frame bounds");
const {controlesEtiqueta,marcoEtiqueta,abrirCamaraEtiqueta,cerrarCamaraEtiqueta,dimensionesCaptura,fotoDesdeCanvasL,conLimiteCamara}=context.testCam;
context.Blob=Blob;context.atob=atob;
const nativeJPEG=new Blob([Uint8Array.of(255,216,255,217)],{type:"image/jpeg"});
const encodedJPEG="data:image/jpeg;base64,/9j/2Q==";
assert.deepEqual({...dimensionesCaptura(1080,1920)},{w:1080,h:1920});
const capped=dimensionesCaptura(3840,2160);
assert(capped.w<=2560&&capped.w*capped.h<=3601000);
assert.equal(await fotoDesdeCanvasL({toBlob:cb=>cb(nativeJPEG)}),nativeJPEG);
let fallbackUsed=0;
const fallbackCanvas={toBlob:()=>{},toDataURL:()=>{fallbackUsed++;return encodedJPEG}};
assert.equal((await fotoDesdeCanvasL(fallbackCanvas,5)).size,4);
assert.equal(fallbackUsed,1);
assert.equal((await fotoDesdeCanvasL({toBlob:cb=>cb(null),toDataURL:()=>encodedJPEG},5)).type,"image/jpeg");
await assert.rejects(fotoDesdeCanvasL({toBlob:()=>{},toDataURL:()=>"data:,"},5),/codificar/);
await assert.rejects(conLimiteCamara(new Promise(()=>{}),5),/agotado/);
console.log("PASS camera capture caps resolution, recovers a timeout or null blob, errors without hanging");
const settings={zoom:1,torch:false};
const track={
 getCapabilities:()=>({zoom:{min:1,max:4},focusMode:['continuous'],torch:true}),
 applyConstraints:async c=>Object.assign(settings,...c.advanced),
 getSettings:()=>settings,
 stop(){this.closed=true}
};
const controls=controlesEtiqueta(track);
assert(controls.luz);
assert.equal((await controls.cambiar(1,false)).zoom,1);
assert.equal(settings.focusMode,'continuous');
assert.equal((await controls.cambiar(2,true)).digital,1);
assert.equal(settings.zoom,2);assert(settings.torch);
assert((await controls.cambiar(1,true)).torch);
assert.equal(settings.zoom,1);assert(!(await controls.cambiar(1,false)).torch);
const basic=controlesEtiqueta({});
assert(!basic.luz);
assert.equal((await basic.cambiar(2,false)).digital,2);
assert.deepEqual({...marcoEtiqueta(1080,1920,1)},{x:0,y:0,width:1080,height:1920});
assert.deepEqual({...marcoEtiqueta(1920,1080,2)},{x:480,y:270,width:960,height:540});
const limited=controlesEtiqueta({...track,applyConstraints:async()=>{throw Error('unsupported')}});
const fallback=await limited.cambiar(2,true);
assert(fallback.errorLuz);assert.equal(fallback.digital,2);
console.log('PASS 1x, 2x, torch, continuous focus, digital crop and unsupported settings');
const append=document.body.appendChild;
document.body.appendChild=function(el){
 append.call(this,el);
 el.isConnected=true;el.remove=()=>{el.isConnected=false;delete nodes[el.id]};
 nodes[el.id]=el;
 for(const [,id] of el.innerHTML.matchAll(/id=["']([^"']+)["']/g))nodes[id]=new Elem();
 if(el.id==="lqddCamEtiqueta"){
  nodes.lqddCancelarCamEtiqueta.focus=()=>{};
  Object.assign(nodes.lqddVideoEtiqueta,{videoWidth:1080,videoHeight:1920,readyState:2});
 }
};
context.navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[track],getVideoTracks:()=>[track]});
await abrirCamaraEtiqueta();
assert.equal(nodes.etUno['aria-pressed'],'true');assert.equal(nodes.etZona['aria-pressed'],'false');
await nodes.etLuz.onclick();await nodes.etDos.onclick();assert(settings.torch&&settings.zoom===2);
// Actual shutter: the screenshot must move from the live camera to the review.
const createElement=document.createElement;
context.URL={createObjectURL:()=> "blob:local-test",revokeObjectURL(){}};
let capture;
document.createElement=tag=>tag==="canvas"?(capture={
 getContext:()=>({drawImage(...args){capture.args=args}}),
 toBlob(cb,format,q){assert.equal(format,"image/jpeg");assert.equal(q,.98);cb(nativeJPEG)}
}):createElement(tag);
await nodes.lqddFotoCamEtiqueta.onclick();
assert(track.closed);assert(!nodes.lqddCamEtiqueta);
assert(nodes.lqddRevisionFotoEtiqueta);
assert.equal(nodes.lqddVistaFotoEtiqueta.src,"blob:local-test");
assert.equal(capture.args[3],1080);assert.equal(capture.args[4],1920);
await nodes.lqddNoProbarFotoEtiqueta.onclick();
assert(!nodes.lqddRevisionFotoEtiqueta);
document.createElement=createElement;document.body.appendChild=append;
console.log('PASS label camera controls and release');
let now=0,tick,accepted=[];
context.performance={now:()=>now};
context.setTimeout=fn=>{tick=fn;return 1};context.clearTimeout=()=>{};
context.navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){}}]});
let codes=['4006381333931'];
context.BarcodeDetector.prototype.detect=async()=>codes.map(rawValue=>({rawValue,format:'ean_13'}));
context.mostrar=async c=>accepted.push(c);
await context.iniciar();await Promise.resolve();
async function frame(ms){now+=ms;const fn=tick;tick=null;await fn()}
codes.push('8429359272005');await frame(600);assert.equal(accepted.length,0);
codes.shift();await frame(160);await frame(320);assert.equal(accepted.length,0);
await frame(200);assert.deepEqual(accepted,['8429359272005']);assert(!run('activo'));
console.log('PASS one stable code only');
const sw=file('sw.js');
const version=html.match(/src="(nutrition.js[^"]*)"/)[1];
assert(sw.includes('./'+version));
assert(!html.includes('.unregister()'));
console.log('PASS cache scope and assets');
})().catch(e=>{console.error(e);process.exitCode=1});
