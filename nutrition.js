(()=>{"use strict";
const STORE="lqdd_nutrition_v1_", $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=document.createElement("style");
css.textContent=".nutrition{margin-top:14px;padding:12px;border:2px solid #d5a900;border-radius:12px;background:#fffdf4;color:#2a1a00;text-align:left}.nutrition summary{font-weight:800;color:#7a0f14;cursor:pointer}.nutrition .ngrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}.nutrition .ncard{background:white;border:1px solid #eadca9;border-radius:9px;padding:9px}.nutrition .ncard b{display:block;color:#7a0f14;font-size:1.12rem}.nutrition .nmuted{font-size:.8rem;color:#66552a}.nutrition .nwarn{margin-top:9px;padding:8px;background:#fff1cf;border-radius:8px;font-size:.82rem}.nutrition select{max-width:100%;width:100%;padding:8px;margin-top:8px}#hist .nutri-hist-btn{width:auto;padding:5px 8px;margin-top:5px;background:#176b3a;color:white;font-size:.8rem}";
document.head.appendChild(css);
function code(){try{return window.LQDD_getCodigoActual?String(window.LQDD_getCodigoActual()||"").replace(/\D/g,""):""}catch(_){return ""}}
function parse(p){const n=p.nutriments||{}, keys=["energy-kj_100g","energy-kcal_100g","proteins_100g","carbohydrates_100g","sugars_100g","fat_100g","saturated-fat_100g","fiber_100g","salt_100g"];const has=keys.some(k=>n[k]!=null&&n[k]!=="");const tags=[p.food_groups,p.food_groups_tags,p.categories_tags].flat().join(" ").toLowerCase();if(!(p.ingredients_text||p.ingredients_text_es||p.food_groups||p.food_groups_tags||has||/food|beverage|snack|dairy|meat|cereal|fruit|vegetable|drink/.test(tags)))return null;return {code:p.code||"",name:p.product_name_es||p.product_name||"Producto",brand:p.brands||"",serving:p.serving_size||"",qty:p.product_quantity||0,unit:p.product_quantity_unit||"g/ml",energy:n["energy-kcal_100g"]??(n["energy-kj_100g"]!=null?n["energy-kj_100g"]/4.184:null),protein:n.proteins_100g,carbs:n.carbohydrates_100g,sugars:n.sugars_100g,fat:n.fat_100g,sat:n["saturated-fat_100g"],fiber:n.fiber_100g,salt:n.salt_100g,ingredients:p.ingredients_text_es||p.ingredients_text||"",allergens:p.allergens||"",url:"https://world.openfoodfacts.org/product/"+encodeURIComponent(p.code||"")}}
async function fetchData(c){const fields="code,product_name,product_name_es,brands,product_quantity,product_quantity_unit,serving_size,nutriments,ingredients_text,ingredients_text_es,allergens,food_groups,food_groups_tags,categories_tags";const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),7000);try{const r=await fetch("https://world.openfoodfacts.org/api/v2/product/"+encodeURIComponent(c)+".json?fields="+fields,{signal:ac.signal});if(!r.ok)throw Error("No se pudo consultar la base nutricional.");const j=await r.json();if(j.status!==1||!j.product)throw Error("No hay ficha nutricional para este código.");const d=parse(j.product);if(!d)throw Error("No hay información alimentaria identificable para este producto.");return d}finally{clearTimeout(timer)}}
const fmt=v=>v==null||v===""||!Number.isFinite(Number(v))?"No disponible":Number(v).toLocaleString("es-ES",{maximumFractionDigits:2});
function render(host,d,expanded=false){host.innerHTML="";const box=document.createElement("details");box.className="nutrition";box.open=expanded;box.innerHTML='<summary>Información nutricional</summary><div class="nutriBody"></div>';host.appendChild(box);const body=box.querySelector(".nutriBody");body.insertAdjacentHTML("beforeend",'<div style="font-weight:800;margin-top:8px">'+esc(d.name)+'</div>'+(d.brand?'<div class="nmuted">'+esc(d.brand)+'</div>':"")+'<div class="nmuted">Referencia nutricional</div>');const portion=String(d.serving||'').match(/(\d+(?:[.,]\d+)?)\s*(ml|g|kg|cl|l)\b/i);
const toBase=(n,u)=>Number(String(n).replace(',','.'))*({ml:1,g:1,kg:1000,cl:10,l:1000}[String(u).toLowerCase()]||0);
const serving=portion?toBase(portion[1],portion[2]):0,qty=toBase(d.qty,d.unit);
const sel=document.createElement("select");sel.setAttribute("aria-label","Cantidad de referencia");sel.innerHTML='<option value="100">Por 100 g / 100 ml</option>'+(serving>0?'<option value="'+serving+'">Por ración ('+esc(d.serving)+')</option>':"")+(qty>0?'<option value="'+qty+'">Por envase ('+fmt(d.qty)+" "+esc(d.unit)+')</option>':"");body.appendChild(sel);const grid=document.createElement("div");grid.className="ngrid";body.appendChild(grid);const fields=[["Energía","energy","kcal"],["Proteínas","protein","g"],["Hidratos de carbono","carbs","g"],["Azúcares","sugars","g"],["Grasas","fat","g"],["Saturadas","sat","g"],["Fibra","fiber","g"],["Sal","salt","g"]];function draw(){const factor=Number(sel.value)/100;grid.innerHTML=fields.map(([label,key,unit])=>'<div class="ncard"><small>'+label+'</small><b>'+(d[key]==null||d[key]===""?"No disponible":fmt(Number(d[key])*factor)+" "+unit)+'</b></div>').join("")}sel.onchange=draw;draw();if(d.ingredients||d.allergens){const det=document.createElement("details");det.innerHTML="<summary>Ingredientes y alérgenos</summary>"+(d.ingredients?'<p><b>Ingredientes:</b> '+esc(d.ingredients)+'</p>':"")+(d.allergens?'<p><b>Alérgenos:</b> '+esc(d.allergens)+'</p>':"");body.appendChild(det)}const warning=document.createElement("div");warning.className="nwarn";warning.textContent="Fuente: base de datos Open Food Facts (no es una lectura de la fotografía). Puede faltar información o contener errores. Comprueba siempre la etiqueta física. Los valores por ración/envase se calculan a partir de los datos por 100 g/ml.";body.appendChild(warning);}
function host(){const gs=$("gs1Datos");if(!gs)return null;let h=$("lqddNutritionHost");if(!h){h=document.createElement("div");h.id="lqddNutritionHost";gs.insertAdjacentElement("afterend",h)}return h}
let last="",requestSeq=0;
function message(host,text,retry,expanded=false){host.innerHTML="";const box=document.createElement("details");box.className="nutrition";box.open=expanded;box.innerHTML="<summary>Información nutricional</summary>";const body=document.createElement("div");body.style.marginTop="10px";const p=document.createElement("p");p.className="nmuted";p.textContent=text;body.appendChild(p);if(retry){const b=document.createElement("button");b.type="button";b.id="lqddNutriRetry";b.textContent="Reintentar";b.onclick=()=>load(true);body.appendChild(b)}box.appendChild(body);host.appendChild(box)}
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
    const d=read(item.dataset.code),panel=item.querySelector('.historyBody');
    if(!d||!panel||panel.querySelector('.nutrition'))return;
    const h=document.createElement('div');panel.appendChild(h);render(h,d);
  });
}
function reset(){
 ++requestSeq;last='';
 const h=$('lqddNutritionHost');if(h)h.replaceChildren();
}
window.scannerNutri={remember(c,p){cache(c,parse(p))},reset};
async function load(force=false){
 const c=code();if(!c||(!force&&last===c))return;
 last=c;const seq=++requestSeq,h=host();if(!h)return;
 const old=read(c);
 if(!force&&old&&Date.now()-old.cachedAt<86400000*7){render(h,old);history();return}
 message(h,"Consultando información nutricional…",false,force);
 try{
  const d=await fetchData(c);
  if(seq!==requestSeq||c!==code())return;
  cache(c,d);render(h,d,!!h.querySelector("details")?.open);history();
 }catch(e){
  if(seq!==requestSeq||c!==code())return;
  const open=!!h.querySelector("details")?.open;
  if(old){render(h,old,open);h.querySelector('.nwarn').prepend('Copia guardada sin actualizar. ')}
  else message(h,e.name==="AbortError"?"La consulta ha tardado demasiado.":e.message,true,open);
 }
}
window.addEventListener("lqdd:producto-actualizado",()=>load());
window.addEventListener("lqdd:historial",history);
history();
if(code())load();
})();
