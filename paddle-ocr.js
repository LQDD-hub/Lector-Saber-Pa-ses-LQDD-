/* LQDD Scanner · PaddleOCR.js / PP-OCRv6
   OCR local en el navegador. La foto no se envía a ningún servidor. */
(function(){
  let instancia=null, carga=null;
  async function obtenerOCR(){
    if(instancia)return instancia;
    if(carga)return carga;
    carga=(async()=>{
      const mod=await import("https://esm.sh/@paddleocr/paddleocr-js?bundle");
      if(!mod||!mod.PaddleOCR)throw new Error("No se pudo cargar PaddleOCR.js");
      instancia=await mod.PaddleOCR.create({
        lang:"es",
        ocrVersion:"PP-OCRv6",
        ortOptions:{
          backend:"wasm",
          wasmPaths:"https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/",
          numThreads:1,
          simd:true
        }
      });
      return instancia;
    })().catch(e=>{carga=null;throw e;});
    return carga;
  }
  function coord(item){
    const p=item&&item.poly;
    if(!Array.isArray(p)||!p.length)return {y:0,x:0};
    const pts=p.map(v=>Array.isArray(v)?v:[0,0]);
    return {y:Math.min(...pts.map(v=>Number(v[1])||0)),x:Math.min(...pts.map(v=>Number(v[0])||0))};
  }
  async function leer(imagen,onProgress){
    if(onProgress)onProgress("Preparando lector inteligente…");
    const ocr=await obtenerOCR();
    if(onProgress)onProgress("Leyendo la etiqueta…");
    const [resultado]=await ocr.predict(imagen,{textRecScoreThresh:0.30});
    const items=(resultado&&Array.isArray(resultado.items)?resultado.items:[])
      .filter(x=>String(x.text||"").trim())
      .sort((a,b)=>{
        const A=coord(a),B=coord(b);
        return Math.abs(A.y-B.y)>12?A.y-B.y:A.x-B.x;
      });
    const lineas=items.map(x=>String(x.text||"").trim()).filter(Boolean);
    const texto=lineas.join("\n");
    const scores=items.map(x=>Number(x.score)).filter(Number.isFinite);
    const confianza=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length*100):0;
    return {texto,confianza,items:items.length,metrics:resultado&&resultado.metrics||null};
  }
  window.LQDD_PaddleOCR={leer};
})();