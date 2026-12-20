// Ejecutar con node tests/scanner.cjs. Cámara, red y almacenamiento simulados.
const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const file=name=>fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const html=file('index.html'),js=file('nutrition.js');
const ids=[...html.split("<script>")[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const nodes={},listeners={},store=new Map();
class Elem{
 constructor(){this.style={};this.dataset={};this.classList={toggle(){},contains(){return false}};this.innerHTML="";this.children=[]}
 setAttribute(k,v){this[k]=v}removeAttribute(k){delete this[k]}appendChild(x){this.children.push(x)}remove(){}replaceChildren(...args){this.children=args}
 insertAdjacentElement(a,b){nodes[b.id]=b}
 insertAdjacentHTML(a,b){this.innerHTML+=b}
 querySelector(s){return this[s]??=new Elem()}querySelectorAll(){return []}
 getBoundingClientRect(){return {top:120}}
 play(){return Promise.resolve()}
}
for(let id of ids)nodes[id]=new Elem();
const document={getElementById:id=>nodes[id],head:new Elem(),body:new Elem(),createElement:()=>new Elem(),querySelectorAll:()=>[],addEventListener(){}};
const context={console,setTimeout,clearTimeout,performance,AbortController,document,navigator:{},innerHeight:740,MutationObserver:class{observe(){}},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},addEventListener(k,f){(listeners[k]??=[]).push(f)},dispatchEvent(e){for(let f of listeners[e.type]||[])f(e)}};
context.window=context;vm.createContext(context);
const run=x=>vm.runInContext(x,context);
for(let m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))run(m[1].replace('function controlesEtiqueta(track){','window.testCam={zonaEtiqueta,calidadZona,consejoZona,evaluarLectura,reconocerZona,pedirNuevaFoto,controlesEtiqueta,marcoEtiqueta,abrirCamaraEtiqueta,cerrarCamaraEtiqueta};function controlesEtiqueta(track){').replace('function extraerEtiquetaL(text){','window.extract=extraerEtiquetaL;function extraerEtiquetaL(text){'));
run(js);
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
let resolve,stopped=false;context.BarcodeDetector=class{static async getSupportedFormats(){return ['ean_13']}};
context.navigator.mediaDevices={getUserMedia:()=>new Promise(r=>resolve=r)};
let open=context.iniciar();await new Promise(r=>setTimeout(r,5));await context.parar();resolve({getTracks:()=>[{stop(){stopped=true}}]});await open;
assert(stopped);assert.equal(run('activo'),false);console.log('PASS camera cancel');
const {zonaEtiqueta,calidadZona,consejoZona,evaluarLectura,reconocerZona,pedirNuevaFoto}=context.testCam;
const ocr=(text,confidence)=>({data:{text,confidence}});
assert(!evaluarLectura(ocr("E me E Pa E Y E FE e Pe Ue o FL E TN Rea ua",88)).fiable);
assert(!evaluarLectura(ocr("Ingredientes azúcar, leche y cacao",28)).fiable);
assert(evaluarLectura(ocr("Ingredientes: agua, harina y sal.",90)).fiable);
assert(evaluarLectura(ocr("Fabricado en España",82)).fiable);
assert(evaluarLectura(ocr("Proteínas 3,2 g",84)).fiable);
assert(evaluarLectura(ocr("Azúcares 4,8 g",84)).fiable);
assert(evaluarLectura(ocr("Valor energético 478 kcal",84)).fiable);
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
const worker={recognize:async()=>++reads===1?ocr("x x g j",5):ocr("Ingredientes: leche y azúcar.",88)};
assert((await reconocerZona(worker,canvas,{})).fiable);assert.equal(reads,2);
assert((await reconocerZona(worker,canvas,{})).fiable);assert.equal(reads,3);
pedirNuevaFoto("Foto oscura");
assert.equal(nodes.lqddTextoEtiqueta.children[1].textContent,"Repetir foto");
assert.equal(nodes.lqddTextoEtiqueta.children[2].textContent,"Usar cámara del teléfono");
console.log("PASS OCR rejects noise, retries once, accepts clear text and respects frame bounds");
const {controlesEtiqueta,marcoEtiqueta,abrirCamaraEtiqueta,cerrarCamaraEtiqueta}=context.testCam;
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
 for(const [,id] of el.innerHTML.matchAll(/id="([^"]+)"/g))nodes[id]=new Elem();
 nodes.lqddCancelarCamEtiqueta.focus=()=>{};
 Object.assign(nodes.lqddVideoEtiqueta,{videoWidth:1080,videoHeight:1920});
};
context.navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[track],getVideoTracks:()=>[track]});
await abrirCamaraEtiqueta();
assert.equal(nodes.etUno['aria-pressed'],'true');
await nodes.etLuz.onclick();await nodes.etDos.onclick();assert(settings.torch&&settings.zoom===2);
cerrarCamaraEtiqueta();assert(track.closed);assert(!nodes.lqddCamEtiqueta);
document.body.appendChild=append;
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
