
"use client";
import { translate, type Locale } from "@/lib/i18n";
import { useState, useRef, useEffect } from "react";
export function PhotoVideo({ productName, locale }: { productName: string; locale: Locale }) {
  const t=(s:string)=>translate(locale,s);
  const [file, setFile] = useState<File | null>(null), [busy, setBusy] = useState(false), [result, setResult] = useState(""), [error, setError] = useState("");
  const urlRef = useRef(""); const resultType = useRef("");
  useEffect(()=>()=>{ if(urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  async function render() {
    if (!file) return;
    if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) { setError("La création vidéo n’est pas disponible dans ce navigateur."); return; }
    setBusy(true); setError("");
    const source = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = source; await img.decode();
      const canvas = document.createElement("canvas"); canvas.width=720; canvas.height=900;
      const context=canvas.getContext("2d"); if(!context) throw Error(); const ctx: CanvasRenderingContext2D = context;
      const stream=canvas.captureStream(30);
      const mime = ["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm","video/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
      if(!mime) { stream.getTracks().forEach(t=>t.stop()); throw Error(); }
      const recorder=new MediaRecorder(stream,{mimeType:mime}); const chunks: Blob[]=[];
      const done = new Promise<Blob>((resolve,reject)=>{ recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data)}; recorder.onstop=()=>resolve(new Blob(chunks,{type:mime})); recorder.onerror=()=>reject(Error()); });
      recorder.start(); const start=performance.now();
      await new Promise<void>(resolve=>{ function frame(now:number) {
        const t=Math.min(1,(now-start)/4500); ctx.fillStyle="#35251f";ctx.fillRect(0,0,720,900);
        const scale=Math.max(720/img.width,900/img.height)*(1+.1*t);
        const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(720-w)/2,(900-h)/2,w,h);
        const grad=ctx.createLinearGradient(0,680,0,900);grad.addColorStop(0,"transparent");grad.addColorStop(1,"#30251fdd");ctx.fillStyle=grad;ctx.fillRect(0,680,720,220);
        ctx.fillStyle="#fff0dc";ctx.font="bold 42px Georgia";ctx.fillText("ZAMBIA STORE",40,810); ctx.font="24px Arial"; ctx.fillText(productName.slice(0,45),40,855);
        if(t<1) requestAnimationFrame(frame); else resolve();
      } requestAnimationFrame(frame); });
      recorder.stop(); const blob=await done; stream.getTracks().forEach(t=>t.stop());
      if(urlRef.current) URL.revokeObjectURL(urlRef.current); resultType.current=mime; urlRef.current=URL.createObjectURL(blob); setResult(urlRef.current);
    } catch { setError("Impossible de créer la vidéo à partir de cette image."); }
    finally { URL.revokeObjectURL(source); setBusy(false); }
  }
  return <div className="feature-card"><h3>{t("Créer une vidéo produit")}</h3><p>{t("Importez une photo pour créer une courte présentation animée aux couleurs de la boutique.")}</p>
    <input type="file" accept="image/*" onChange={e=>{setFile(e.target.files?.[0]??null);setResult("");setError("");}}/>
    <button className="outline-button" disabled={!file||busy} onClick={()=>void render()}>{t(busy?"Création…":"Créer la vidéo")}</button>
    {result && <><video controls src={result}/><a className="text-button" href={result} download={"zambia-presentation."+(resultType.current.includes("mp4")?"mp4":"webm")}>{t("Télécharger la vidéo")}</a></>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
