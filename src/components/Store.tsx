"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { colors, sizes, money, type Product, type Size } from "@/lib/catalog";
import { ExperienceHub } from "./ExperienceHub";
import { DesignArt } from "./DesignArt";
import { motivations, materials, collars, designs, greeting } from "@/lib/experience";
import { translate, type Locale } from "@/lib/i18n";
import { createReceiptPdf, methodLabel, type Receipt } from "@/lib/receipt";

const ModelCanvas = dynamic(() => import("./ModelCanvas"), { ssr: false, loading: () => <div className="canvas-loading">Chargement du studio 3D…</div> });
type Line = { productId: string; color: number; size: Size; quantity: number; monogram?: string; material?: string; collar?: string; design?: string };
function ShirtIcon({ color, fit = "classic" }: { color: string; fit?: string }) {
  const paths: Record<string,string> = {
    classic: "M70 20 L99 12 Q120 36 141 12 L170 20 226 65 199 104 170 85 177 193 Q120 204 63 193 L70 85 41 104 14 65Z",
    oversize: "M60 21 L96 12 Q120 36 144 12 L180 21 233 75 204 114 180 98 187 194 Q120 205 53 194 L60 98 36 114 7 75Z",
    polo: "M73 22 L98 12 120 28 142 12 167 22 224 68 198 105 170 86 177 193 Q120 204 63 193 L70 86 42 105 16 68Z",
    hoodie: "M71 29 Q76 3 120 3 Q164 3 169 29 L179 31 231 132 203 148 176 99 183 194 Q120 204 57 194 L64 99 37 148 9 132 61 31Z",
    jacket: "M72 20 L98 9 120 28 142 9 168 20 182 32 232 147 203 158 173 88 181 193 Q120 203 59 193 L67 88 37 158 8 147 58 32Z",
    dress: "M80 12 L98 10 Q120 42 142 10 L160 12 163 44 151 80 194 195 Q120 211 46 195 L89 80 77 44Z"
  };
  return <svg viewBox="0 0 240 210" aria-hidden="true" className="shirt-icon">
    <path d={paths[fit] ?? paths.classic} fill={color} stroke="#30251f66" strokeWidth="2" />
    {fit === "hoodie" && <g fill="none" stroke="#30251f88" strokeWidth="3"><path d="M90 29 Q120 61 150 29 M106 43 L104 78 M134 43 L136 78 M83 153 Q120 139 157 153 L161 176 79 176Z" /></g>}
    {(fit === "polo" || fit === "jacket") && <g fill="none" stroke="#30251f99" strokeWidth="3"><path d="M98 12 L110 45 120 29 130 45 142 12 M120 29 V75" />{fit === "jacket" && <path d="M120 75 V195 M74 133 L100 128 M140 128 L166 133" />}</g>}
    {fit === "dress" && <path d="M89 80 Q120 91 151 80 M96 92 L81 185 M144 92 L159 185" fill="none" stroke="#30251f66" strokeWidth="2" />}
  </svg>;
}
export function Store({ products }: { products: Product[] }) {
  if (!products.length) return <main className="empty-page">La collection est en préparation.</main>;
  return <StoreContent products={products} />;
}
function StoreContent({ products }: { products: Product[] }) {
  const [locale, setLocale] = useState<Locale>("fr");
  const t = (text: string) => translate(locale, text);
const chapters = [
  { label: "Collection signature", title: <>{t("La mode en")} <em>{t("mouvement.")}</em></>, text: "Une collection à explorer sous tous les angles. Défilez pour découvrir la silhouette." },
  { label: "La silhouette", title: <>{t("Une coupe qui")} <em>{t("prend vie.")}</em></>, text: "Découvrez le vêtement porté pendant que le mannequin tourne avec votre défilement." },
  { label: "La matière", title: <>{t("Au cœur du")} <em>{t("tissu.")}</em></>, text: "Approchez-vous de la coupe et de ses détails dans le studio." },
  { label: "Personnalisation", title: <>{t("À votre")} <em>{t("façon.")}</em></>, text: "Choisissez votre modèle, votre coloris et votre taille dans le studio d’essayage." },
];
  const [material, setMaterial] = useState<string>(materials[0]);
  const [collar, setCollar] = useState<string>(collars[0]);
  const [design, setDesign] = useState("");
  const [motivation, setMotivation] = useState<string>(motivations[0]);
  const [confirmedMotivation, setConfirmedMotivation] = useState("");
  const [reminder, setReminder] = useState(false);
  const [prospectId, setProspectId] = useState("");
  const [productId, setProductId] = useState(products[0].id);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState<Size>("M");
  const [quantity, setQuantity] = useState(1);
  const [monogram, setMonogram] = useState("");
  const [solo, setSolo] = useState(false);
  const [delivery, setDelivery] = useState({ customerName: "", email: "", phone: "", address: "", paymentMethod: "CASH_ON_DELIVERY" });
  const [orderRef, setOrderRef] = useState("");
  const [demoReceipt, setDemoReceipt] = useState<Receipt | null>(null);
  const [confirmation, setConfirmation] = useState<"paid" | "ordered" | "demo" | "review" | "pending">("pending");
  const [lines, setLines] = useState<Line[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [walking, setWalking] = useState(true);
  const [checkout, setCheckout] = useState<"cart" | "delivery" | "review" | "done">("cart");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const story = useRef<HTMLElement>(null);
  const progress = useRef({ value: 0 });
  const progressBar = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const chapterRef = useRef(0);
  const runwayOrder = ["classic", "polo", "hoodie", "jacket", "oversize", "dress"];
  const looks = [...products].sort((a,b) => (runwayOrder.indexOf(a.fit) < 0 ? 99 : runwayOrder.indexOf(a.fit)) - (runwayOrder.indexOf(b.fit) < 0 ? 99 : runwayOrder.indexOf(b.fit))).map(p => ({ id: p.id, color: colors[p.id === productId ? color : products.findIndex(x => x.id === p.id) % colors.length].hex, fit: p.fit, size: p.id === productId ? size : "M" as Size }));
  const product = products.find(p => p.id === productId) ?? products[0];
  const availableStock = product.variants?.length ? (product.variants.find(v => v.size === size && v.color === colors[color].name)?.stock ?? 0) : product.stock;
  const total = lines.reduce((n, l) => n + (products.find(p => p.id === l.productId)?.price ?? 0) * l.quantity, 0);
  const count = lines.reduce((n, l) => n + l.quantity, 0);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("zambia-cart") ?? "[]");
      if (Array.isArray(saved)) setLines(saved.filter((l: Line) => l && products.some(p => p.id === l.productId) && colors[l.color] && sizes.includes(l.size) && Number.isInteger(l.quantity) && l.quantity > 0 && l.quantity <= 99));
    } catch { /* start with an empty cart */ }
    try { const savedLocale = localStorage.getItem("zambia-locale"); if (savedLocale === "en") setLocale("en"); } catch {}
    setHydrated(true);
    const query = new URLSearchParams(window.location.search);
    const payment = query.get("payment");
    if (payment) {
      setConfirmation(payment === "paid" ? "paid" : payment === "review" ? "review" : "pending");
      setCartOpen(true); setCheckout("done"); setOrderRef(query.get("reference") ?? "");
      setMessage(payment === "paid" ? "Paiement confirmé." : payment === "review" ? "Paiement reçu. La commande nécessite une vérification." : "Paiement non confirmé. Contactez la boutique avant de réessayer.");
      if (payment === "paid" || payment === "review") { setLines([]); try { setConfirmedMotivation(sessionStorage.getItem("zambia-motivation") ?? ""); sessionStorage.removeItem("zambia-motivation"); } catch {} }
      window.history.replaceState({}, "", window.location.pathname);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    setWalking(!reduced.matches);
  }, [products]);
  useEffect(() => { if (hydrated) { try { localStorage.setItem("zambia-cart", JSON.stringify(lines)); } catch { /* storage unavailable */ } } }, [lines, hydrated]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (!story.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = gsap.to(progress.current, {
      value: 1, ease: "none",
      scrollTrigger: {
        trigger: story.current, start: "top top", end: "bottom bottom", scrub: reduced ? true : .65,
        onUpdate: self => {
          if (progressBar.current) progressBar.current.style.width = (self.progress * 100) + "%";
          const next = Math.min(3, Math.floor(self.progress * 4));
          if (next !== chapterRef.current) { chapterRef.current = next; setChapter(next); }
        },
      },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, []);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (cartOpen && !d.open) d.showModal();
    if (!cartOpen && d.open) d.close();
  }, [cartOpen]);
  function selectProduct(id: string) {
    setProductId(id); angle.current = 0; setQuantity(1); setDesign(""); setCollar(products.find(p => p.id === id)?.fit === "polo" ? "Col polo" : "Col rond");
  }
  function openCart() { setCheckout("cart"); setMessage(""); setCartOpen(true); }
  function addToCart() {
    if (availableStock < 1) return;
    const amount = Math.min(quantity, availableStock, 99);
    setLines(old => {
      const existing = old.find(l => l.productId === product.id && l.color === color && l.size === size && (l.monogram ?? "") === monogram && (l.material ?? "") === material && (l.collar ?? "") === collar && (l.design ?? "") === design);
      return existing ? old.map(l => l === existing ? { ...l, quantity: Math.min(99, product.stock, l.quantity + amount) } : l)
        : [...old, { productId: product.id, color, size, quantity: amount, monogram, material, collar, design }];
    });
    openCart(); setMessage("Article ajouté au panier.");
  }
  function changeQuantity(index: number, delta: number) {
    setLines(old => old.map((l, i) => i === index ? { ...l, quantity: Math.max(1, Math.min(99, products.find(p => p.id === l.productId)?.stock ?? 1, l.quantity + delta)) } : l));
    setMessage("");
  }
  function showStudio() {
    requestAnimationFrame(() => {
      const studio = document.getElementById("studio");
      studio?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      studio?.focus({ preventScroll: true });
    });
  }
  function goToStudio(id: string) {
    selectProduct(id); setSolo(false);
    showStudio();
  }
  async function reviewOrder() {
    setMessage("");
    if (reminder) {
      try {
        const r = await fetch("/api/experience", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "prospect", email: delivery.email, consent: true }) });
        const d = await r.json(); if (!r.ok) { setMessage(d.error ?? "Impossible d’enregistrer votre accord."); return; }
        setProspectId(d.id ?? "");
      } catch { setMessage("Impossible d’enregistrer votre accord. Réessayez ou décochez le rappel."); return; }
    } else setProspectId("");
    setCheckout("review");
  }
  async function placeOrder() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...delivery, motivation, prospectId, items: lines.map(l => ({ productId: l.productId, quantity: l.quantity, size: l.size, color: colors[l.color].name, monogram: l.monogram ?? "", material: l.material, collar: l.collar, design: l.design })) }) });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error ?? "Commande indisponible."); return; }
      if (data.paymentUrl) { try { sessionStorage.setItem("zambia-motivation", motivation); } catch {} window.location.assign(data.paymentUrl); return; }
      setConfirmedMotivation(motivation);
      setConfirmation(data.demo ? "demo" : "ordered");
      setDemoReceipt(data.demo ? {
        reference: data.id, date: new Date().toLocaleDateString("fr-FR"), demo: true,
        status: "Simulation, aucun paiement", method: methodLabel(delivery.paymentMethod), total: data.total,
        items: lines.map(l => ({ name: products.find(p => p.id === l.productId)?.name ?? "", size: l.size,
          color: colors[l.color].name, material: l.material, collar: l.collar, design: l.design, quantity: l.quantity, unitPrice: products.find(p => p.id === l.productId)?.price ?? 0 }))
      } : null);
      setOrderRef(data.id); setLines([]); setCheckout("done"); setMessage(data.demo ? "Simulation terminée. Aucune commande ni aucun paiement réel." : "Commande enregistrée.");
    } catch { setMessage("Impossible de joindre le service de commande."); }
    finally { setBusy(false); }
  }
  function downloadDemoReceipt() {
    if (!demoReceipt) return;
    const bytes = createReceiptPdf(demoReceipt);
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url; link.download = "recu-" + demoReceipt.reference + ".pdf"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function continueShopping() {
    setCartOpen(false);
    document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
  }
  return <main>
    <section ref={story} className="story" id="accueil">
      <div className="story-stage">
        <header className="site-header">
          <a className="wordmark" href="#accueil">ZAMBIA <small>STORE</small></a>
          <nav aria-label="Navigation principale"><a href="#defile">{t("Défilé")}</a><a href="#collection">{t("Collection")}</a><a href="#studio">{t("Studio 3D")}</a><a href="#atelier">{locale === "en" ? "Community" : "Communauté"}</a></nav>
          <select className="locale-select" aria-label="Language / Langue" value={locale} onChange={e => { const value = e.target.value as Locale; setLocale(value); try { localStorage.setItem("zambia-locale", value); } catch {} }}><option value="fr">FR</option><option value="en">EN</option></select>
          <button className="bag-button" onClick={openCart}>{t("Panier")} <span>{count}</span></button>
        </header>
        <div className="hero-model"><ModelCanvas color={colors[color].hex} size={size} fit={product.fit} progress={progress} /></div>
        <div className="hero-copy" key={chapter}>
          <div className="eyebrow"><i />{String(chapter + 1).padStart(2, "0")} / {t(chapters[chapter].label)}</div>
          <h1>{chapters[chapter].title}</h1>
          <p>{t(chapters[chapter].text)}</p>
          <a className="primary-link" href="#studio">{t("Ouvrir le studio")} <span>↗</span></a>
        </div>
        <div className="story-foot"><span>{t("Défiler pour explorer ↓")}</span><div className="progress-track"><div ref={progressBar} /></div><span>0{chapter + 1} / 04</span></div>
      </div>
    </section>
    <section className="runway section" id="defile">
      <div className="section-heading">
        <div><div className="eyebrow"><i />{t("Collection en mouvement")}</div><h2>{t("Le défilé.")}</h2></div>
        <button className="outline-button" onClick={() => setWalking(w => !w)}>{walking ? t("Pause du défilé") : t("Animer le défilé")}</button>
      </div>
      <div className="runway-stage">
        <ModelCanvas color={colors[color].hex} size={size} fit={product.fit} lineup playing={walking} looks={looks} selectedLook={product.id} onSelectLook={id => { const i = products.findIndex(p => p.id === id); if (i >= 0) { selectProduct(id); setColor(i % colors.length); } }} />
        <div className="runway-label"><div className="eyebrow">{t("Pièce sélectionnée")}</div><h3>{product.name}</h3><p>{money(product.price)}</p><button className="primary-link" onClick={() => goToStudio(product.id)}>Essayer ↗</button></div>
      </div>
      <p className="runway-help">{t("Cliquez sur un mannequin pour le faire avancer, ou choisissez une pièce sur le portant.")}</p>
      <div className="rail-header"><h3>{t("Le portant")}</h3><span>{t("Sélectionnez une pièce")}</span></div>
      <div className="rail">
        {products.map((p, i) => <button key={p.id} className={"rail-card " + (p.id === product.id ? "selected" : "")}
          onClick={() => { selectProduct(p.id); setColor(i % colors.length); }} aria-pressed={p.id === product.id}>
          <ShirtIcon color={colors[i % colors.length].hex} fit={p.fit} /><span><b>{p.name}</b><small>{money(p.price)}</small></span>
        </button>)}
      </div>
    </section>
    <section className="section collection" id="collection">
      <div className="eyebrow"><i />{t("La sélection")}</div><h2>{t("Nos essentiels.")}</h2>
      <div className="product-grid">
        {products.map((p, i) => <article className="product-card" key={p.id}>
          <button className={"product-image product-image-" + i % 3} onClick={() => goToStudio(p.id)} aria-label={"Personnaliser " + p.name}>
            <ShirtIcon color={colors[i % colors.length].hex} fit={p.fit} />
          </button>
          <div className="product-info"><h3>{p.name}</h3><span>{money(p.price)}</span></div>
          <button className="text-button" onClick={() => goToStudio(p.id)}>Personnaliser ↗</button>
        </article>)}
      </div>
    </section>
    <section className="section studio" id="studio" tabIndex={-1} aria-label={t("Studio d’essayage")}>
      <div className="studio-visual">
        <ModelCanvas color={colors[color].hex} size={size} fit={product.fit} angle={angle} solo={solo} monogram={monogram} design={design} />
        <div className="studio-product-label">{product.name}</div>
        {design && <div className="studio-design-preview"><DesignArt id={design} color={colors[color].hex}/><span>{designs.find(d => d.id === design)?.name}</span></div>}
        <span className="fit-badge">{t("Taille")} {size} · Vue 3D</span>
        <div className="view-toggle"><button className={!solo ? "selected" : ""} onClick={() => { setSolo(false); angle.current = 0; }}>{t("Sur mannequin")}</button><button className={solo ? "selected" : ""} onClick={() => { setSolo(true); angle.current = 0; }}>{t("Article seul")}</button></div>
      </div>
      <div className="studio-controls">
        <div className="eyebrow"><i />{t("Studio d’essayage")}</div><h2>{t("À votre façon.")}</h2>
        <p>{t("Faites glisser le mannequin pour le tourner. La coupe évolue avec la taille sélectionnée.")}</p>
        <label className="field-label" htmlFor="product">{t("Modèle")}</label>
        <select id="product" value={product.id} onChange={e => selectProduct(e.target.value)}>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <div className="field-label">Coloris · {colors[color].name}</div>
        <div className="swatches">{colors.map((c, i) => <button key={c.name} className={"swatch " + (color === i ? "selected" : "")} style={{ background: c.hex }} aria-label={c.name} aria-pressed={color === i} onClick={() => setColor(i)} />)}</div>
        <div className="field-label">Taille · {size}</div>
        <div className="sizes">{sizes.map(s => <button key={s} className={size === s ? "selected" : ""} aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>)}</div>
        {(product.fit === "classic" || product.fit === "oversize") && <div className="studio-motif"><label className="field-label" htmlFor="motif">{locale === "en" ? "Print design" : "Motif à imprimer"}</label>
          <select id="motif" value={design} onChange={e => setDesign(e.target.value)}><option value="">{locale === "en" ? "No print" : "Sans motif"}</option>{designs.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
          {design && <DesignArt id={design} color={colors[color].hex}/>}</div>}
        <div className="studio-options"><label>{t("Matière")}<select value={material} onChange={e => setMaterial(e.target.value)}>{materials.map(m => <option key={m} value={m}>{t(m)}</option>)}</select></label>
          <label>{t("Style de col")}<select value={collar} onChange={e => setCollar(e.target.value)}>{collars.map(c => <option key={c} value={c}>{t(c)}</option>)}</select></label></div>
        <p className="option-note">{locale === "en" ? "Options are recorded with the order. Final fabric and collar availability must be confirmed by the store." : "Ces options sont enregistrées avec la commande. Leur disponibilité doit être confirmée par la boutique."}</p>
        {design && <div className="selected-design"><DesignArt id={design} color={colors[color].hex}/><span>{designs.find(d => d.id === design)?.name}</span><button className="text-button" onClick={() => setDesign("")}>{t("Retirer")}</button></div>}
        <label className="field-label" htmlFor="monogram">{t("Monogramme facultatif")}</label>
        <input className="monogram-input" id="monogram" maxLength={12} placeholder={t("Vos initiales")} value={monogram} onChange={e => setMonogram(e.target.value.toUpperCase())} />
        <div className="purchase-row">
          <label className="quantity">{t("Quantité")} <input type="number" min={1} max={Math.min(99, availableStock)} value={quantity} onChange={e => setQuantity(Math.max(1, Math.min(availableStock, 99, Number(e.target.value) || 1)))} /></label>
          <strong>{money(product.price * quantity)}</strong>
        </div>
        <p className="option-note">{locale === "en" ? "Available stock" : "Stock disponible"} · {availableStock}</p>
        <button className="primary-link add-button" disabled={!availableStock} onClick={addToCart}>{t("Ajouter au panier")} <span>↗</span></button>
      </div>
    </section>
    <ExperienceHub locale={locale} products={products} onDesign={id => { const tee = products.find(p => p.fit === "classic") ?? products[0]; selectProduct(tee.id); setSolo(false); setDesign(id); showStudio(); }} />
    <footer><a className="wordmark" href="#accueil">ZAMBIA <small>STORE</small></a><span>Studio de mode · Abidjan</span></footer>
    <dialog ref={dialog} className="cart-drawer" onClose={() => setCartOpen(false)} onClick={e => { if (e.target === e.currentTarget) setCartOpen(false); }}>
      <div className="drawer-inner">
        <div className="drawer-head"><div><div className="eyebrow">Zambia Store</div><h2>{checkout === "done" ? t("Confirmation.") : t("Votre panier.")}</h2></div><button className="close-button" aria-label={t("Fermer")} onClick={() => setCartOpen(false)}>×</button></div>
        {message && checkout !== "done" && <p className="notice" role="status">{message}</p>}
        <div className="drawer-lines">
          {checkout === "cart" && !lines.length && <p>{t("Votre panier est vide.")}</p>}
          {checkout === "delivery" && <form id="delivery-form" className="delivery-form" onSubmit={e => { e.preventDefault(); void reviewOrder(); }}>
            <h3>{t("Livraison et paiement")}</h3>
            <label>{t("Nom complet")}<input required minLength={2} maxLength={120} autoComplete="name" value={delivery.customerName} onChange={e => setDelivery({ ...delivery, customerName: e.target.value })} /></label>
            <label>{t("Téléphone")}<input required minLength={8} maxLength={32} type="tel" autoComplete="tel" value={delivery.phone} onChange={e => setDelivery({ ...delivery, phone: e.target.value })} /></label>
            <label>{t("Adresse de livraison")}<textarea required minLength={5} maxLength={250} value={delivery.address} onChange={e => setDelivery({ ...delivery, address: e.target.value })} /></label>
            <label>{locale === "en" ? "What motivates your purchase?" : "Quel besoin motive votre achat ?"}<select value={motivation} onChange={e => setMotivation(e.target.value)}>{motivations.map(m => <option key={m} value={m}>{t(m)}</option>)}</select></label>
            <label className="payment-option"><input type="checkbox" checked={reminder} onChange={e => setReminder(e.target.checked)} /> {locale === "en" ? "I agree to an email reminder if I leave checkout." : "J’accepte un rappel par e-mail si je ne termine pas ma commande."}</label>
            {reminder && delivery.paymentMethod === "CASH_ON_DELIVERY" && <label>{t("E-mail")}<input type="email" required maxLength={254} value={delivery.email} onChange={e => setDelivery({ ...delivery, email: e.target.value })} /></label>}
            <fieldset><legend>{t("Mode de paiement")}</legend>
              <label className="payment-option"><input type="radio" checked={delivery.paymentMethod === "CASH_ON_DELIVERY"} onChange={() => setDelivery({ ...delivery, paymentMethod: "CASH_ON_DELIVERY" })} /> {t("À la livraison")}</label>
              <label className="payment-option"><input type="radio" checked={delivery.paymentMethod === "MOBILE_MONEY"} onChange={() => setDelivery({ ...delivery, paymentMethod: "MOBILE_MONEY" })} /> Mobile Money</label>
              <label className="payment-option"><input type="radio" checked={delivery.paymentMethod === "CARD"} onChange={() => setDelivery({ ...delivery, paymentMethod: "CARD" })} /> {t("Carte bancaire")}</label>
              <p>Mobile Money via Flutterwave : Orange Money, Moov Money, MTN MoMo et Wave selon disponibilité.</p>
              {delivery.paymentMethod !== "CASH_ON_DELIVERY" && <label>{t("E-mail")}<input type="email" required maxLength={254} autoComplete="email" value={delivery.email} onChange={e => setDelivery({ ...delivery, email: e.target.value })} /></label>}

            </fieldset>
          </form>}
          {checkout === "review" && <div className="review-details"><h3>{t("Récapitulatif")}</h3><p>{delivery.customerName} · {delivery.phone}</p><p>{delivery.address}</p><p>Paiement {delivery.paymentMethod === "CASH_ON_DELIVERY" ? "à la livraison" : delivery.paymentMethod === "CARD" ? "par carte via Flutterwave" : "par Mobile Money via Flutterwave"}</p><button className="text-button" onClick={() => setCheckout("delivery")}>{t("Modifier les informations")}</button></div>}
          {checkout === "done" && <section className={"confirmation-panel " + (confirmation === "paid" || confirmation === "ordered" || confirmation === "demo" ? "celebrate" : "")} aria-live="polite">
            {(confirmation === "paid" || confirmation === "ordered" || confirmation === "demo") && <div className="confetti" aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => <i key={i} style={{
                "--x": (i * 37 % 100) + "%", "--delay": (i % 9 * 0.09) + "s",
                "--drift": ((i % 7 - 3) * 23) + "px", "--spin": (i % 2 ? 580 : -480) + "deg",
                "--piece": ["#a33855", "#d89b42", "#44775c", "#a47cbd", "#e6ba8d"][i % 5]
              } as React.CSSProperties} />)}
            </div>}
            <div className="confirmation-icon" aria-hidden="true">{confirmation === "paid" || confirmation === "ordered" ? "✓" : "i"}</div>
            <div className="eyebrow">Zambia Store</div>
            <h3>{confirmation === "paid" ? t("Paiement confirmé !") : confirmation === "ordered" ? t("Commande validée !") :
              confirmation === "demo" ? "Simulation terminée" : confirmation === "review" ? "Paiement reçu" : "Paiement en attente"}</h3>
            <p>{confirmation === "paid" ? t("Merci pour votre achat ! Votre paiement a été confirmé et votre commande est enregistrée.") :
              confirmation === "ordered" ? t("Merci pour votre confiance ! Votre commande est enregistrée. Vous paierez à la livraison.") :
              confirmation === "demo" ? "Le parcours de démonstration est terminé. Aucun paiement réel n’a été effectué." :
              confirmation === "review" ? "Votre paiement a été reçu. La boutique doit vérifier votre commande avant de la préparer." :
              "Nous n’avons pas encore pu confirmer votre paiement. Contactez la boutique avant de réessayer."}</p>
            {confirmedMotivation && (confirmation === "paid" || confirmation === "ordered" || confirmation === "demo") && <div className="personal-card"><small>ZAMBIA STORE</small><strong>{greeting(confirmedMotivation)}</strong></div>}
            {orderRef && <div className="confirmation-reference"><span>{t("Référence de commande")}</span><strong>{orderRef}</strong><small>Conservez cette référence pour votre suivi.</small></div>}
            {orderRef && (demoReceipt ? <button className="primary-link" onClick={downloadDemoReceipt}>{t("Télécharger le reçu PDF")}</button>
              : ["paid", "ordered", "review"].includes(confirmation) &&
                <a className="primary-link" href={"/api/receipts/" + encodeURIComponent(orderRef)} download>{t("Télécharger le reçu PDF")}</a>)}
          </section>}
          {(checkout === "cart" || checkout === "review") && lines.map((l, i) => {
            const p = products.find(x => x.id === l.productId);
            if (!p) return null;
            return <article className="cart-line" key={l.productId + "-" + l.color + "-" + l.size + "-" + (l.monogram ?? "") + "-" + (l.design ?? "") + "-" + (l.material ?? "") + "-" + (l.collar ?? "")}>
              <div className="cart-art"><ShirtIcon color={colors[l.color].hex} fit={p.fit} /></div>
              <div><h3>{p.name}</h3><p>{colors[l.color].name} · {l.size}{l.monogram ? " · " + l.monogram : ""}</p><b>{money(p.price * l.quantity)}</b>{(l.material || l.collar || l.design) && <p>{[l.material, l.collar, designs.find(d => d.id === l.design)?.name].filter(Boolean).join(" · ")}</p>}
                <div className="line-actions"><button aria-label="Diminuer" disabled={l.quantity <= 1} onClick={() => changeQuantity(i, -1)}>−</button><span>{l.quantity}</span><button aria-label="Augmenter" onClick={() => changeQuantity(i, 1)}>+</button>
                  <button className="remove" onClick={() => setLines(old => old.filter((_, j) => j !== i))}>{t("Retirer")}</button></div>
              </div>
            </article>;
          })}
        </div>
        <div className="drawer-foot">
          {checkout !== "done" && <div className="total"><span>{t("Sous-total")}</span><b>{money(total)}</b></div>}
          {checkout === "cart" && <button className="primary-link" disabled={!lines.length} onClick={() => { setCheckout("delivery"); setMessage(""); }}>Passer commande ↗</button>}
          {checkout === "delivery" && <button className="primary-link" type="submit" form="delivery-form">Vérifier la commande ↗</button>}
          {checkout === "review" && <button className="primary-link" disabled={busy} onClick={() => void placeOrder()}>{busy ? "Enregistrement…" : t("Confirmer la commande")}</button>}
          {(checkout === "delivery" || checkout === "review") && <button className="outline-button" onClick={() => { setCheckout("cart"); setMessage(""); }}>{t("Retour au panier")}</button>}
          {(checkout === "cart" || checkout === "done") && <button className="outline-button" onClick={continueShopping}>{t("Continuer mes achats")}</button>}
        </div>
      </div>
    </dialog>
  </main>;
}
