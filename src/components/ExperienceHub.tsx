
"use client";
import { useEffect, useRef, useState } from "react";
import { blogPosts, designs, motivations } from "@/lib/experience";
import { money, type Product } from "@/lib/catalog";
import { translate, type Locale } from "@/lib/i18n";
import { AmbientPlayer } from "./AmbientPlayer";
import { DesignArt } from "./DesignArt";

type TrackedOrder = { reference: string; status: string; date: string; total: number; paymentMethod: string; receiptAvailable: boolean; items: { name: string; quantity: number; size: string; color: string; unitPrice: number; monogram?: string | null; material?: string | null; collar?: string | null; design?: string | null }[] };

export function ExperienceHub({ locale, products, onDesign }: { locale: Locale; products: Product[]; onDesign: (id: string)=>void }) {
  const L=(fr:string,en:string)=>locale==="en"?en:fr;
  const t=(s:string)=>translate(locale,s);
  const [tab,setTab]=useState("journal"), [filter,setFilter]=useState("Tous"), [article,setArticle]=useState("");
  const [favorites,setFavorites]=useState<string[]>([]), [rotation,setRotation]=useState(0), [ready,setReady]=useState(false);
  const [reference,setReference]=useState(""), [tracking,setTracking]=useState<TrackedOrder | null>(null), [trackingError,setTrackingError]=useState(""), [email,setEmail]=useState(""), [message,setMessage]=useState("");
  const supportEmail = useRef<HTMLInputElement>(null);
  const [motivation,setMotivation]=useState<string>(motivations[0]), [notice,setNotice]=useState("");
  useEffect(()=>{
    try { const f=JSON.parse(localStorage.getItem("zambia-favorites")??"[]"); if(Array.isArray(f)) setFavorites(f.filter(x=>typeof x==="string")); } catch {}
    setRotation(Math.floor(Math.random()*designs.length)); setReady(true);
  },[]);
  useEffect(()=>{if(ready) localStorage.setItem("zambia-favorites",JSON.stringify(favorites));},[favorites,ready]);
  function toggle(id:string){setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  async function submit(kind:"support"|"study") {
    setNotice("");
    try {
      const r=await fetch("/api/experience",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,email,message,reference,motivation})});
      const data=await r.json(); if(!r.ok) throw Error(data.error??"Service indisponible.");
      setNotice(data.demo?L("Simulation : aucune donnée enregistrée. MySQL est nécessaire.","Demo: nothing was saved. MySQL is required."):kind==="support"?L("Demande enregistrée : ","Request saved: ")+data.reference:L("Réponse enregistrée.","Response saved."));
      if(kind==="support"&&!data.demo) setMessage("");
    } catch(e){setNotice(e instanceof Error?e.message:"Service indisponible.");}
  }

  async function track() {
    setTracking(null); setTrackingError("");
    try {
      const r=await fetch("/api/tracking/"+encodeURIComponent(reference.trim()),{cache:"no-store"});
      const d=await r.json();
      if (!r.ok) { setTrackingError(L("Commande introuvable. Vérifiez la référence de votre nouvelle commande.","Order not found. Check your new order reference.")); return; }
      setTracking(d as TrackedOrder);
    } catch { setTrackingError(L("Suivi indisponible pour le moment.","Tracking is temporarily unavailable.")); }
  }
  function contactSupport() {
    if (tracking) setReference(tracking.reference);
    supportEmail.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    supportEmail.current?.focus({ preventScroll: true });
  }
  const ordered=[...designs.slice(rotation),...designs.slice(0,rotation)].slice(0,6);
  const shown=filter==="Favoris"?designs.filter(d=>favorites.includes(d.id)):ordered;
  const tabs=[["journal",L("Journal","Journal")],["design",L("Créations","Designs")],["support",L("SAV et suivi","Support and tracking")],["study",L("Votre avis","Your feedback")]];
  return <section className="section experience-hub" id="atelier">
    <div className="eyebrow"><i/>{L("Services de la boutique","Store services")}</div>
    <h2>{L("La communauté.","The community.")}</h2>
    <div className="hub-tabs">{tabs.map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>{setTab(id);setNotice("");setFilter("Tous");setArticle("");}}>{label}</button>)}</div>
    {tab==="journal" && <><div className="hub-filters">{["Tous","Classique","Oversize","Matière"].map(c=><button key={c} aria-pressed={filter===c} onClick={()=>{setFilter(c);setArticle("");}}>{t(c)}</button>)}</div>
      {blogPosts.filter(p=>filter==="Tous"||p.category===filter).map(p=><article className="feature-card" key={p.id}><small>{t(p.category)}</small><h3>{t(p.title)}</h3><p>{t(p.excerpt)}</p>
        <button className="text-button" onClick={()=>setArticle(article===p.id?"":p.id)}>{t(article===p.id?"Fermer l’article":"Lire l’article")}</button>
        {article===p.id && p.paragraphs.map(t=><p key={t}>{translate(locale,t)}</p>)}</article>)}</>}
    {tab==="design" && <><p>{t("Créations originales à imprimer sur un t-shirt. Choisissez un motif pour le personnaliser.")}</p>
      <div className="hub-filters"><button aria-pressed={filter!=="Favoris"} onClick={()=>setFilter("Tous")}>{t("Découvrir")}</button><button aria-pressed={filter==="Favoris"} onClick={()=>setFilter("Favoris")}>{t("Favoris")} ({favorites.length})</button><button onClick={()=>{setRotation(r=>(r+1)%designs.length);setFilter("Tous");}}>{t("Autres motifs")}</button></div>
      <div className="feature-grid">{shown.map(d=><article className="feature-card" key={d.id}><button className="design-preview-button" aria-label={L("Personnaliser ","Customise ")+d.name} onClick={()=>onDesign(d.id)}><DesignArt id={d.id}/></button><h3>{d.name}</h3>
        <button className="text-button" onClick={()=>toggle(d.id)}>{t(favorites.includes(d.id)?"Retirer des favoris":"Enregistrer")}</button>
        <button className="outline-button" onClick={()=>onDesign(d.id)}>{t("Personnaliser")}</button></article>)}</div></>}

    {tab==="support" && <div className="tracking-layout">
      <form className="feature-card" onSubmit={e=>{e.preventDefault();void track();}}>
        <h3>{L("Suivre une commande","Track an order")}</h3>
        <label>{L("Référence de commande","Order reference")}<input required value={reference} onChange={e=>{setReference(e.target.value);setTracking(null);setTrackingError("");}} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" /></label>
        <button className="outline-button">{L("Afficher ma commande","Show my order")}</button>
        {trackingError && <p role="status">{trackingError}</p>}
      </form>
      {tracking && <article className="feature-card tracking-result" aria-live="polite">
        <div className="eyebrow"><i/>{L("Détail de commande","Order details")}</div>
        <h3>{L("Votre commande","Your order")}</h3>
        <p><b>{L("Référence","Reference")}</b> · {tracking.reference}</p>
        <p>Date · {new Date(tracking.date).toLocaleDateString(locale==="en"?"en-GB":"fr-FR",{timeZone:"Africa/Abidjan"})}</p>
        <p className="tracking-status">{t(tracking.status)}</p>
        <div className="tracking-items">{tracking.items.map((item,i)=><div key={i} className="tracking-item">
          <strong>{item.name}</strong><span>{L("Taille","Size")} {item.size} · {item.color} · {L("Quantité","Quantity")} {item.quantity}</span>
          {(item.monogram || item.material || item.collar || item.design) && <small>{[item.monogram,item.material,item.collar,designs.find(d=>d.id===item.design)?.name].filter(Boolean).join(" · ")}</small>}
          <b>{money(item.unitPrice * item.quantity)}</b>
        </div>)}</div>
        <p>{L("Mode de paiement","Payment method")} · {t(tracking.paymentMethod)}</p>
        <strong>Total · {money(tracking.total)}</strong>
        {tracking.receiptAvailable && <a className="outline-button" href={"/api/receipts/"+encodeURIComponent(tracking.reference)} download>{L("Télécharger le reçu PDF","Download PDF receipt")}</a>}
        <button className="text-button" type="button" onClick={contactSupport}>{L("Poser une question sur cette commande","Ask about this order")}</button>
      </article>}
      <form className="feature-card" onSubmit={e=>{e.preventDefault();void submit("support");}}>
        <h3>{L("Service après-vente (SAV)","Customer support")}</h3>
        <p>{L("Besoin d’aide pour une livraison, un article ou un retour ? Envoyez une demande à la boutique.","Need help with delivery, an item or a return? Send a request to the store.")}</p>
        <label>{L("Votre e-mail","Your email")}<input ref={supportEmail} type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <label>{L("Référence (facultatif)","Reference (optional)")}<input value={reference} onChange={e=>setReference(e.target.value)}/></label>
        <label>{t("Votre demande")}<textarea required minLength={10} maxLength={2000} value={message} onChange={e=>setMessage(e.target.value)}/></label>
        <button className="outline-button">{t("Envoyer la demande")}</button>
      </form>
    </div>}
    {tab==="study" && <form className="feature-card" onSubmit={e=>{e.preventDefault();void submit("study");}}><h3>{t("Étude de consommation")}</h3><p>{t("Quel besoin motive votre achat ?")}</p>
      <label>{t("Votre motivation")}<select value={motivation} onChange={e=>setMotivation(e.target.value)}>{motivations.map(m=><option key={m} value={m}>{t(m)}</option>)}</select></label><button className="outline-button">{t("Envoyer mon avis")}</button></form>}
    {notice&&<p className="hub-notice" role="status">{notice}</p>}
    <AmbientPlayer locale={locale} />
  </section>;
}
