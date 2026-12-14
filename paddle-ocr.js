/* LQDD Scanner · PaddleOCR.js / PP-OCRv6 Tiny
   OCR local en el navegador. La foto no se envía a ningún servidor.
   En GitHub Pages se ejecuta en el hilo principal: el worker del SDK no está
   validado con el importador CDN +esm y podía fallar al inicializarse. */
(function(){
  let instancia=null, carga=null;
  function conLimite(promesa,ms,mensaje){
    let timer;
    return Promise.race([
      promesa,
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(mensaje)),ms);})
    ]).finally(()=>clearTimeout(timer));
  }
  async function obtenerOCR(){
    if(instancia)return instancia;
    if(carga)return carga;
    carga=(async()=>{
      const mod=await conLimite(
        import("https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm"),
        12000,"No se pudo descargar el motor OCR a tiempo"
      );
      if(!mod||!mod.PaddleOCR)throw new Error("No se pudo cargar PaddleOCR.js");
      instancia=await conLimite(
        mod.PaddleOCR.create({
          textDetectionModelName:"PP-OCRv6_tiny_det",
          textRecognitionModelName:"PP-OCRv6_tiny_rec",
          // Modo directo compatible con GitHub Pages +esm. Auto usa WebGPU
          // cuando está disponible y WASM como alternativa en Android.
          worker:false,
          ortOptions:{backend:"auto",wasmPaths:"https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/",numThreads:2,simd:true}
        }),
        30000,"El modelo OCR tardó demasiado en prepararse"
      );
      return instancia;
    })().catch(e=>{carga=null;throw e;});
    return carga;
  }
  function caja(item){
    const p=item&&item.poly;
    if(!Array.isArray(p)||!p.length)return {x:0,y:0,top:0,bottom:0,height:12};
    const pts=p.map(v=>Array.isArray(v)?v:[0,0]);
    const xs=pts.map(v=>Number(v[0])||0),ys=pts.map(v=>Number(v[1])||0);
    const top=Math.min(...ys),bottom=Math.max(...ys);
    return {x:Math.min(...xs),y:(top+bottom)/2,top,bottom,height:Math.max(1,bottom-top)};
  }
  // Paddle entrega a menudo palabras/cajas separadas. Primero reconstruimos
  // las líneas por su posición vertical y después ordenamos cada línea por X.
  // Emitir una palabra por línea rompía los encabezados de ingredientes y nutrientes.
  function reconstruirLineas(items){
    const cajas=items.map(item=>({item,box:caja(item)})).sort((a,b)=>a.box.y-b.box.y||a.box.x-b.box.x);
    const alturas=cajas.map(x=>x.box.height).filter(x=>x>2).sort((a,b)=>a-b);
    const mediana=alturas.length?alturas[Math.floor(alturas.length/2)]:16;
    const tolerancia=Math.max(7,Math.min(24,mediana*.62));
    const filas=[];
    for(const entry of cajas){
      let mejor=null,dist=Infinity;
      for(const fila of filas){
        const d=Math.abs(fila.y-entry.box.y);
        const solape=Math.max(0,Math.min(fila.bottom,entry.box.bottom)-Math.max(fila.top,entry.box.top));
        const altura=Math.max(1,Math.min(fila.bottom-fila.top,entry.box.height));
        if(d<=tolerancia||solape/altura>=.35){
          if(d<dist){dist=d;mejor=fila;}
        }
      }
      if(!mejor){
        filas.push({y:entry.box.y,top:entry.box.top,bottom:entry.box.bottom,parts:[entry]});
      }else{
        mejor.parts.push(entry);
        const ys=mejor.parts.map(x=>x.box.y);
        mejor.y=ys.reduce((a,b)=>a+b,0)/ys.length;
        mejor.top=Math.min(mejor.top,entry.box.top);
        mejor.bottom=Math.max(mejor.bottom,entry.box.bottom);
      }
    }
    return filas.sort((a,b)=>a.y-b.y).map(fila=>
      fila.parts.sort((a,b)=>a.box.x-b.box.x).map(x=>String(x.item.text||"").trim()).filter(Boolean).join(" ")
    ).filter(Boolean);
  }
  async function leer(imagen,onProgress){
    if(onProgress)onProgress("Preparando lector inteligente…");
    const ocr=await obtenerOCR();
    if(onProgress)onProgress("Leyendo la etiqueta…");
    const [resultado]=await conLimite(
      ocr.predict(imagen,{textRecScoreThresh:0.38}),
      22000,"La lectura OCR superó el tiempo máximo"
    );
    const items=(resultado&&Array.isArray(resultado.items)?resultado.items:[])
      .filter(x=>String(x.text||"").trim());
    const lineas=reconstruirLineas(items);
    const scores=items.map(x=>Number(x.score)).filter(Number.isFinite);
    const confianza=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*100):0;
    return {texto:lineas.join("\n"),confianza,items:items.length,filas:lineas.length,metrics:resultado&&resultado.metrics||null};
  }
  window.LQDD_PaddleOCR={leer};
})();
