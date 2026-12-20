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
for(let m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))run(m[1].replace('function extraerEtiquetaL(text){','window.extract=extraerEtiquetaL;function extraerEtiquetaL(text){'));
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
