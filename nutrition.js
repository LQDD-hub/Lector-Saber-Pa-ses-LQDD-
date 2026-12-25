(()=>{"use strict";
const STORE="lqdd_nutrition_v1_", $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=document.createElement("style");
css.textContent=".nutrition{margin-top:14px;padding:12px;border:2px solid #d5a900;border-radius:12px;background:#fffdf4;color:#2a1a00;text-align:left}.nutrition summary{font-weight:800;color:#7a0f14;cursor:pointer}.nutrition .ngrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}.nutrition .ncard{background:white;border:1px solid #eadca9;border-radius:9px;padding:9px}.nutrition .ncard b{display:block;color:#7a0f14;font-size:1.12rem}.nutrition .nmuted{font-size:.8rem;color:#66552a}.nutrition .nwarn{margin-top:9px;padding:8px;background:#fff1cf;border-radius:8px;font-size:.82rem}.nutrition select{max-width:100%;width:100%;padding:8px;margin-top:8px}#hist .nutri-hist-btn{width:auto;padding:5px 8px;margin-top:5px;background:#176b3a;color:white;font-size:.8rem}";
css.textContent+=`
.foodQuality{margin-top:14px;padding:14px;border:1px solid #d5dbe2;border-radius:15px;background:#fff;color:#152337;text-align:left}
.qualityHead{display:flex;align-items:center;justify-content:space-between;gap:8px}.qualityHead strong{font-size:1.04rem}.qualityHead small{font-size:.77rem;color:#596579}
.gradeScale{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin:12px 0 8px}.grade{padding:9px 0;border-radius:8px;text-align:center;font-weight:900;font-size:1.1rem;opacity:.42;box-sizing:border-box;border:2px solid transparent}
.grade-a{background:#187b45;color:white}.grade-b{background:#70a83a;color:#14280c}.grade-c{background:#f1ce3c;color:#302600}.grade-d{background:#ee9336;color:#372000}.grade-e{background:#ba2c3c;color:white}
.grade.selected{opacity:1;border-color:#152337;outline:1px solid white;box-shadow:0 2px 6px #15233733}
.gradeText{display:block;color:#152337}.qualityNote{font-size:.8rem;color:#526174;line-height:1.45;margin:5px 0}
.qualityUnavailable{padding:11px 10px;background:#eef2f6;border-radius:9px;margin-top:10px;font-size:.88rem;color:#47576b;font-weight:700}
.qualityFacts{display:flex;flex-direction:column;gap:6px;margin-top:13px}.qualityFact{padding:8px 10px;border-radius:9px;background:#f2f5f8;display:flex;flex-direction:column;gap:3px}.qualityFact span{font-size:.76rem;color:#5a6677}.qualityFact strong{font-size:.87rem;font-weight:700}
.qualityAllergens{background:#fff0d6;border:1px solid #e6ca8b}.qualityAllergens small{font-size:.76rem;color:#664b14}.qualityMore{margin-top:10px}.qualityMore summary{font-weight:750;color:#152337;font-size:.89rem;cursor:pointer}.qualityMore p{font-size:.83rem;line-height:1.45;margin:8px 0}.qualityMetrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.qualityMetrics div{font-size:.78rem;background:#f2f5f8;padding:8px;border-radius:7px;display:flex;flex-direction:column;gap:3px}.qualityAdditivos{padding-left:18px;font-size:.84rem;line-height:1.4}.qualityAdditivos li{margin:8px 0}.qualityAdditivos small{display:block;color:#526174}
`;
document.head.appendChild(css);
function code(){try{return window.LQDD_getCodigoActual?String(window.LQDD_getCodigoActual()||"").replace(/\D/g,""):""}catch(_){return ""}}

const QUAL_SCHEMA=2;
const ADD={
  e100:["Curcumina","Colorante"],e120:["Carmín","Colorante"],e150d:["Caramelo de sulfito amónico","Colorante"],
  e200:["Ácido sórbico","Conservante"],e202:["Sorbato potásico","Conservante"],e211:["Benzoato sódico","Conservante"],
  e250:["Nitrito sódico","Conservante"],e300:["Ácido ascórbico","Antioxidante"],e301:["Ascorbato sódico","Antioxidante"],
  e322:["Lecitinas","Emulgente"],e330:["Ácido cítrico","Regulador de acidez"],e331:["Citratos de sodio","Regulador de acidez"],
  e407:["Carragenanos","Estabilizante / espesante"],e412:["Goma guar","Espesante"],e415:["Goma xantana","Espesante"],
  e440:["Pectinas","Gelificante / espesante"],e500:["Carbonatos de sodio","Gasificante / regulador de acidez"],
  e621:["Glutamato monosódico","Potenciador del sabor"],
  e420:["Sorbitol","Edulcorante"],e421:["Manitol","Edulcorante"],e950:["Acesulfamo K","Edulcorante"],e951:["Aspartamo","Edulcorante"],
  e952:["Ciclamatos","Edulcorante"],e953:["Isomalt","Edulcorante"],e954:["Sacarinas","Edulcorante"],e955:["Sucralosa","Edulcorante"],
  e957:["Taumatina","Edulcorante"],e959:["Neohesperidina DC","Edulcorante"],e960:["Glucósidos de esteviol","Edulcorante"],
  e961:["Neotamo","Edulcorante"],e962:["Sal de aspartamo-acesulfamo","Edulcorante"],e964:["Jarabe de poliglicitol","Edulcorante"],
  e965:["Maltitoles","Edulcorante"],e966:["Lactitol","Edulcorante"],e967:["Xilitol","Edulcorante"],e968:["Eritritol","Edulcorante"],e969:["Advantamo","Edulcorante"]
};
const ALLERGEN_NAMES={gluten:"Gluten",milk:"Leche",eggs:"Huevos",egg:"Huevos",fish:"Pescado",peanuts:"Cacahuetes",soybeans:"Soja",soy:"Soja",nuts:"Frutos de cáscara",celery:"Apio",mustard:"Mostaza","sesame-seeds":"Sésamo",sesame:"Sésamo","sulphur-dioxide-and-sulphites":"Sulfitos",sulphites:"Sulfitos",crustaceans:"Crustáceos",molluscs:"Moluscos",lupin:"Altramuces"};
const NOVA={1:"Sin procesar o mínimamente procesado",2:"Ingrediente culinario procesado",3:"Alimento procesado",4:"Alimento ultraprocesado"};
const GRADE={a:"Perfil más favorable",b:"Perfil favorable",c:"Perfil intermedio",d:"Perfil menos favorable",e:"Perfil menos favorable"};
function normalize(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function codigoAditivo(t){
  const c=String(t||"").toLowerCase().replace(/^en:/,"").replace(/\s/g,"").replace(/^e-/,"e").replace(/\(([ivx]+)\)/g,"-$1");
  return /^e\d{3,4}[a-z]?(?:-[ivx]+)?$/.test(c)?c:"";
}
function additiveInfo(code){
  code=codigoAditivo(code);
  const root=code.match(/^e\d{3,4}[a-z]?/)?.[0],fam=code.match(/^e\d{3,4}/)?.[0];
  const cat=window.LQDD_ADITIVOS||{};
  const exact=cat[code]||ADD[code],base=cat[root]||ADD[root]||cat[fam]||ADD[fam];
  return {code,name:exact?.[0]||base?.[0]||"",role:exact?.[1]||ADD[code]?.[1]||base?.[1]||""};
}
const nombreAditivo=[
  ["e296",/\bacido malico\b/],["e327",/\blactato (?:calcico|de calcio)\b/],
  ["e330",/\bacido citrico\b/],["e331",/\bcitratos? (?:de sodio|sodicos?)\b/],
  ["e332",/\bcitratos? (?:de potasio|potasicos?)\b/],["e414",/\bgoma (?:arabiga|arabe|de acacia)\b/],
  ["e444",/\bacetato (?:de )?isobutirato de sacarosa\b/],["e445",/\besteres glic[eé]ridos de (?:colofonia|resina) de madera\b/],
  ["e200",/\bacido sorbico\b/],["e202",/\bsorbato (?:potasico|de potasio)\b/],["e211",/\bbenzoato (?:sodico|de sodio)\b/],
  ["e300",/\bacido ascorbico\b/],["e322",/\blecitinas?\b/],["e407",/\bcarragenanos?\b/],["e412",/\bgoma guar\b/],
  ["e415",/\bgoma xantana\b/],["e440",/\bpectinas?\b/],["e621",/\bglutamato monosodico\b/],
  ["e420",/\bsorbitol\b/],["e421",/\bmanitol\b/],["e950",/\bacesulfam[oe](?:\s*k|\s*potasico|\s*de potasio)?\b/],
  ["e951",/\baspartam[oe]\b/],["e952",/\bciclamat[oe]s?\b|\bacido ciclamico\b/],["e953",/\bisomalt(?:osa|itol)?\b/],
  ["e954",/\bsacarin[ae]s?\b/],["e955",/\bsucralos[ae]\b/],["e956",/\balitam[oe]\b/],["e957",/\btaumatina\b/],
  ["e959",/\bneohesperidina\b/],["e960",/\bglucosidos? de esteviol\b/],["e961",/\bneotam[oe]\b/],
  ["e962",/\bsal de aspartam[oe][ -]+acesulfam[oe]\b/],["e964",/\bjarabe de poliglicitol\b/],
  ["e965",/\bmaltitol(?:es)?\b/],["e966",/\blactitol\b/],["e967",/\bxilitol\b/],["e968",/\beritritol\b/],["e969",/\badvantam[oe]\b/]
];
function detectarAditivos(ingredientes,tags=[]){
  const codes=new Set((Array.isArray(tags)?tags:[]).map(codigoAditivo).filter(Boolean));
  for(const m of String(ingredientes||"").matchAll(/\bE[\s-]?(\d{3,4}[a-z]?(?:\([ivx]+\)|-[ivx]+)?)(?![\w])/gi)){
    const c=codigoAditivo("e"+m[1]);if(c)codes.add(c);
  }
  const texto=normalize(ingredientes);
  const sinCompuesto=texto.replace(/\bsal de aspartam[oe][ -]+acesulfam[oe]\b/g," ");
  for(const [code,re] of nombreAditivo){
    const zona=code==="e950"||code==="e951"?sinCompuesto:texto;
    const hit=re.exec(zona);
    if(!hit)continue;
    const prev=zona.slice(Math.max(0,hit.index-28),hit.index);
    if(/\b(?:sin|no contiene|libre de)\s+(?:\w+\s+){0,2}$/.test(prev))continue;
    if(![...codes].some(c=>c===code||c.startsWith(code+"-")||(/^e960[a-d]$/.test(c)&&code==="e960")))codes.add(code);
  }
  return [...codes].slice(0,100).map(additiveInfo);
}
function esEdulcorante(a){return /edulcorante/i.test(a.role||"")}
function fraseCalidad(d){
  const grade=String(d?.grade||"").toLowerCase();
  if(/^[a-e]$/.test(grade))return "Calidad nutricional, Nutri Score "+grade.toUpperCase()+", "+GRADE[grade].toLowerCase();
  if(d?.gradeStatus==="not-applicable")return "";
  return d?"Calidad nutricional no disponible":"";
}
function avisarCalidad(c,d){window.LQDD_resumenNutriVozDisponible?.(c,fraseCalidad(d))}
function parseQuality(p){
  const raw=String(p.nutriscore_grade||"").toLowerCase().trim();
  const grade=/^[a-e]$/.test(raw)?raw:"";
  const nova=Number(p.nova_group);
  const ingredients=String(p.ingredients_text_es||p.ingredients_text||"");
  const additives=detectarAditivos(ingredients,p.additives_tags);
  const sweetener=additives.some(esEdulcorante)||/\bedulcorantes?\s*[:(]/i.test(ingredients);
  const tagsAllergens=Array.isArray(p.allergens_tags)?p.allergens_tags:[];
  const allergenNames=[...new Set(tagsAllergens.map(t=>String(t).toLowerCase().replace(/^en:/,"")).map(t=>ALLERGEN_NAMES[t]||t).filter(Boolean))].slice(0,30);
  const allergensDetected=allergenNames.length?allergenNames.join(", "):String(p.allergens||"").trim();
  const n=Number(p.additives_n);
  return {qualitySchema:QUAL_SCHEMA,grade,gradeStatus:raw==="not-applicable"?"not-applicable":grade?"available":"unknown",
    scoreVersion:/^(?:2021|2023)$/.test(String(p.nutriscore_version||""))?String(p.nutriscore_version):"",
    nova:[1,2,3,4].includes(nova)?nova:null,allergensDetected,additives,additiveCount:p.additives_n!==null&&p.additives_n!==undefined&&p.additives_n!==""&&Number.isInteger(n)&&n>=0?n:null,sweetener};
}
function renderQuality(host,d){
  const q=document.createElement("section");q.className="foodQuality";
  q.setAttribute("aria-label","Calidad nutricional");
  const grade=/^[a-e]$/.test(d.grade||"")?d.grade:"";
  const gradeLetter=grade.toUpperCase();
  const parts=["a","b","c","d","e"].map(g=>'<span class="grade grade-'+g+(g===grade?' selected':'')+'"'+(g===grade?' aria-current="true"':'')+'>'+g.toUpperCase()+'</span>').join("");
  const heading='<div class="qualityHead"><strong>Calidad nutricional</strong><small>Nutri-Score</small></div>';
  const main=grade?'<div class="qualityMain"><div class="gradeScale" role="img" aria-label="Nutri-Score '+gradeLetter+' de A a E">'+parts+'</div><strong class="gradeText">'+gradeLetter+' · '+GRADE[grade]+'</strong><p class="qualityNote">Compara productos de la misma categoría.</p></div>':
    '<div class="qualityUnavailable">'+(d.gradeStatus==="not-applicable"?"Nutri-Score no aplicable a este producto.":"Información insuficiente para valorar")+'</div>';
  const nova=d.nova&&NOVA[d.nova]?'<div class="qualityFact"><span>Procesamiento · NOVA '+d.nova+'</span><strong>'+NOVA[d.nova]+'</strong></div>':'';
  // Reenriquece los códigos guardados con el catálogo nuevo, sin nueva petición.
  const list=detectarAditivos(d.ingredients||"",Array.isArray(d.additives)?d.additives.map(a=>a.code):[]);
  const sweetNames=list.filter(esEdulcorante).map(a=>a.name||a.code.toUpperCase());
  const sweet=d.sweetener||sweetNames.length?'<div class="qualityFact"><span>Edulcorantes detectados</span><strong>'+esc(sweetNames.length?sweetNames.join(", "):"Indicados en los ingredientes")+'</strong></div>':'';
  const count=Number.isInteger(d.additiveCount)&&d.additiveCount>=0?Math.max(d.additiveCount,list.length):list.length||null;
  const additives=count!==null?'<div class="qualityFact"><span>Aditivos identificados</span><strong>'+count+'</strong></div>':'';
  const allergens=d.allergensDetected?'<div class="qualityFact qualityAllergens"><span>Alérgenos declarados en la base de datos</span><strong>'+esc(d.allergensDetected)+'</strong><small>Verifica siempre el envase.</small></div>':'';
  q.innerHTML=heading+main+(nova||sweet||additives||allergens?'<div class="qualityFacts">'+nova+sweet+additives+allergens+'</div>':'');
  const more=document.createElement("details");more.className="qualityMore";
  const metrics=[["Azúcares","sugars","g"],["Sal","salt","g"],["Grasas saturadas","sat","g"],["Proteínas","protein","g"],["Fibra","fiber","g"],["Energía","energy","kcal"]].filter(([,k])=>d[k]!=null&&d[k]!==""&&Number.isFinite(Number(d[k]))&&Number(d[k])>=0);
  const metricHtml=metrics.length?'<p class="qualityNote"><b>Por 100 g / 100 ml, según la ficha:</b></p><div class="qualityMetrics">'+metrics.map(([l,k,u])=>'<div><span>'+l+'</span><b>'+fmt(d[k])+' '+u+'</b></div>').join("")+'</div>':'';
  const addHtml=list.length?'<p><b>Aditivos identificados:</b></p><ul class="qualityAdditivos">'+list.map(a=>'<li><b>'+esc(a.code.toUpperCase().replace(/^E/,"E "))+'</b>'+(a.name?' · '+esc(a.name):'')+'<small>'+esc(a.role||"Función no documentada en el catálogo")+'</small></li>').join("")+'</ul>':'';
  more.innerHTML='<summary>Entender la valoración'+(list.length?' e ingredientes':'')+'</summary><p>El Nutri-Score resume la composición nutricional, considerando componentes como azúcares, sal, grasas saturadas, energía, fibra y proteínas según el tipo de alimento. No es una valoración médica ni una lista de alimentos buenos o malos.</p>'+metricHtml+(nova?'<p>NOVA describe el procesamiento y se muestra por separado; no modifica la nota Nutri-Score.</p>':'')+addHtml+(list.length||sweet?'<p>La presencia de aditivos o edulcorantes no equivale por sí sola a un riesgo. Comprueba los ingredientes y alérgenos en el envase.</p>':'')+'<p class="qualityNote">Fuente: Open Food Facts (ficha y taxonomía de aditivos)'+(d.scoreVersion?' · versión '+esc(d.scoreVersion):'')+'. Información orientativa de la base de datos; puede ser incompleta. Las funciones indicadas son categorías técnicas, no una valoración de riesgo o autorización de uso.</p>';
  q.appendChild(more);
  host.appendChild(q);
}

function parse(p){const n=p.nutriments||{}, keys=["energy-kj_100g","energy-kcal_100g","proteins_100g","carbohydrates_100g","sugars_100g","fat_100g","saturated-fat_100g","fiber_100g","salt_100g"];const has=keys.some(k=>n[k]!=null&&n[k]!=="");const tags=[p.food_groups,p.food_groups_tags,p.categories_tags].flat().join(" ").toLowerCase();if(!(p.ingredients_text||p.ingredients_text_es||p.food_groups||p.food_groups_tags||has||/food|beverage|snack|dairy|meat|cereal|fruit|vegetable|drink/.test(tags)))return null;return {code:p.code||"",name:p.product_name_es||p.product_name||"Producto",brand:p.brands||"",serving:p.serving_size||"",qty:p.product_quantity||0,unit:p.product_quantity_unit||"g/ml",energy:n["energy-kcal_100g"]??(n["energy-kj_100g"]!=null?n["energy-kj_100g"]/4.184:null),protein:n.proteins_100g,carbs:n.carbohydrates_100g,sugars:n.sugars_100g,fat:n.fat_100g,sat:n["saturated-fat_100g"],fiber:n.fiber_100g,salt:n.salt_100g,ingredients:p.ingredients_text_es||p.ingredients_text||"",allergens:p.allergens||"",...parseQuality(p),url:"https://world.openfoodfacts.org/product/"+encodeURIComponent(p.code||"")}}
async function fetchData(c){const fields="code,product_name,product_name_es,brands,product_quantity,product_quantity_unit,serving_size,nutriments,ingredients_text,ingredients_text_es,allergens,allergens_tags,food_groups,food_groups_tags,categories_tags,nutriscore_grade,nutriscore_version,nova_group,additives_tags,additives_n";const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),7000);try{const r=await fetch("https://world.openfoodfacts.org/api/v3/product/"+encodeURIComponent(c)+"?fields="+encodeURIComponent(fields),{signal:ac.signal});if(!r.ok)throw Error("No se pudo consultar la base nutricional.");const j=await r.json();if(!j.product)throw Error("No hay ficha nutricional para este código.");const d=parse(j.product);if(!d)throw Error("No hay información alimentaria identificable para este producto.");return d}finally{clearTimeout(timer)}}
const fmt=v=>v==null||v===""||!Number.isFinite(Number(v))?"No disponible":Number(v).toLocaleString("es-ES",{maximumFractionDigits:2});
function render(host,d,expanded=false){host.innerHTML="";renderQuality(host,d);const box=document.createElement("details");box.className="nutrition";box.open=expanded;box.innerHTML='<summary>Información nutricional</summary><div class="nutriBody"></div>';host.appendChild(box);const body=box.querySelector(".nutriBody");body.insertAdjacentHTML("beforeend",'<div style="font-weight:800;margin-top:8px">'+esc(d.name)+'</div>'+(d.brand?'<div class="nmuted">'+esc(d.brand)+'</div>':"")+'<div class="nmuted">Referencia nutricional</div>');const portion=String(d.serving||'').match(/(\d+(?:[.,]\d+)?)\s*(ml|g|kg|cl|l)\b/i);
const toBase=(n,u)=>Number(String(n).replace(',','.'))*({ml:1,g:1,kg:1000,cl:10,l:1000}[String(u).toLowerCase()]||0);
const serving=portion?toBase(portion[1],portion[2]):0,qty=toBase(d.qty,d.unit);
const sel=document.createElement("select");sel.setAttribute("aria-label","Cantidad de referencia");sel.innerHTML='<option value="100">Por 100 g / 100 ml</option>'+(serving>0?'<option value="'+serving+'">Por ración ('+esc(d.serving)+')</option>':"")+(qty>0?'<option value="'+qty+'">Por envase ('+fmt(d.qty)+" "+esc(d.unit)+')</option>':"");body.appendChild(sel);const grid=document.createElement("div");grid.className="ngrid";body.appendChild(grid);const fields=[["Energía","energy","kcal"],["Proteínas","protein","g"],["Hidratos de carbono","carbs","g"],["Azúcares","sugars","g"],["Grasas","fat","g"],["Saturadas","sat","g"],["Fibra","fiber","g"],["Sal","salt","g"]];function draw(){const factor=Number(sel.value)/100;grid.innerHTML=fields.map(([label,key,unit])=>'<div class="ncard"><small>'+label+'</small><b>'+(d[key]==null||d[key]===""?"No disponible":fmt(Number(d[key])*factor)+" "+unit)+'</b></div>').join("")}sel.onchange=draw;draw();if(d.ingredients||d.allergens){const det=document.createElement("details");det.innerHTML="<summary>Ingredientes y alérgenos</summary>"+(d.ingredients?'<p><b>Ingredientes:</b> '+esc(d.ingredients)+'</p>':"")+(d.allergens?'<p><b>Alérgenos:</b> '+esc(d.allergens)+'</p>':"");body.appendChild(det)}const warning=document.createElement("div");warning.className="nwarn";warning.textContent="Fuente: base de datos Open Food Facts (no es una lectura de la fotografía). Puede faltar información o contener errores. Comprueba siempre la etiqueta física. Los valores por ración/envase se calculan a partir de los datos por 100 g/ml.";body.appendChild(warning);}
function host(){const gs=$("gs1Datos");if(!gs)return null;let h=$("lqddNutritionHost");if(!h){h=document.createElement("div");h.id="lqddNutritionHost";gs.insertAdjacentElement("afterend",h)}return h}
let last="",requestSeq=0;
function message(host,text,retry,expanded=false){host.innerHTML="";if(retry)renderQuality(host,{});const box=document.createElement("details");box.className="nutrition";box.open=expanded;box.innerHTML="<summary>Información nutricional</summary>";const body=document.createElement("div");body.style.marginTop="10px";const p=document.createElement("p");p.className="nmuted";p.textContent=text;body.appendChild(p);if(retry){const b=document.createElement("button");b.type="button";b.id="lqddNutriRetry";b.textContent="Reintentar";b.onclick=()=>load(true);body.appendChild(b)}box.appendChild(body);host.appendChild(box)}
const memory=new Map();
function cache(c,d){
  if(!d)return;
  d.cachedAt=Date.now();
  memory.set(c,d);
  if(memory.size>50)memory.delete(memory.keys().next().value);
  try{localStorage.setItem(STORE+c,JSON.stringify(d))}catch{}
}
function read(c){
  try{return memory.get(c)||JSON.parse(localStorage.getItem(STORE+c)||'null')}catch{return null}
}
function history(){
  document.querySelectorAll('#hist .item').forEach(item=>{
    if(window.LQDD_tipoProducto?.(item.dataset.code)!=="alimento")return;
    const d=read(item.dataset.code),panel=item.querySelector('.historyBody');
    if(!d||!panel)return;
    let h=panel.querySelector(".quality-history");
    if(h&&h.dataset.cachedAt===String(d.cachedAt))return;
    if(!h){h=document.createElement("div");h.className="quality-history";panel.appendChild(h)}
    const expanded=!!h.querySelector(".nutrition")?.open;
    h.dataset.cachedAt=String(d.cachedAt);
    render(h,d,expanded);
  });
}
function reset(){
 ++requestSeq;last='';
 const h=$('lqddNutritionHost');if(h)h.replaceChildren();
}
window.scannerNutri={remember(c,p,qualityRequested=false){
  const d=parse(p);if(!d)return;
  if(!qualityRequested){
    if(read(c)?.qualitySchema===QUAL_SCHEMA)return;
    d.qualitySchema=0;
  }
  cache(c,d);
},reset,detectarAditivos,aditivoInfo:additiveInfo,resumenVoz(c){
  const d=read(String(c));
  return d&&d.qualitySchema===QUAL_SCHEMA&&Date.now()-d.cachedAt<86400000*7?{listo:true,texto:fraseCalidad(d)}:{listo:false,texto:""};
}};
async function load(force=false){
 const c=code();if(!c||(!force&&last===c))return;
 if(window.LQDD_tipoProducto?.(c)!=="alimento"){reset();return;}
 last=c;const seq=++requestSeq,h=host();if(!h)return;
 const old=read(c);
 if(!force&&old&&old.qualitySchema===QUAL_SCHEMA&&Date.now()-old.cachedAt<86400000*7){render(h,old);history();avisarCalidad(c,old);return}
 message(h,"Consultando información nutricional…",false,force);
 try{
  const d=await fetchData(c);
  if(seq!==requestSeq||c!==code())return;
  cache(c,d);render(h,d,!!h.querySelector("details")?.open);history();avisarCalidad(c,d);
 }catch(e){
  if(seq!==requestSeq||c!==code())return;
  const open=!!h.querySelector("details")?.open;
  if(old){render(h,old,open);h.querySelector('.nwarn').prepend('Copia guardada sin actualizar. ')}
  else message(h,e.name==="AbortError"?"La consulta ha tardado demasiado.":e.message,true,open);
  avisarCalidad(c,null);
 }
}
window.addEventListener("lqdd:producto-actualizado",()=>load());
window.addEventListener("lqdd:historial",history);
history();
if(code())load();
})();
