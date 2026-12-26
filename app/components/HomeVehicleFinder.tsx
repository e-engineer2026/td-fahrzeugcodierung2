"use client";

import Image from "next/image";
import { sideProfiles } from "../lib/sideProfiles";
import { vehicleSpecificCodings } from "../lib/vehicleCodings";
import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, BookOpen, MapPin, PackageCheck, Settings2, Wifi, Wrench } from "lucide-react";
import Link from "next/link";
import { brands, vehicles } from "../data/catalog";
import { serviceVehicleKey, setServiceVehicle, setServiceQuery, useServiceCart, useServicePanel, selectServicePanel, panelForHash } from "../lib/homeServiceCart";
import { homeBookingModeEvent, homeVehiclePreviewEvent, homeVehicleSelectedEvent, homeVehicleUpdatedEvent, type HomeVehicleSelection } from "../lib/homeVehicleSelection";

const HomeRetrofitList = dynamic(() => import("./HomeRetrofitList"), { loading: () => <p className="td-retrofit-loading">Nachrüstungen werden geladen …</p> });

export default function HomeVehicleFinder() {
  const panel=useServicePanel();
  const retrofitOpen=panel==="retrofit";
  const [retrofitQuery, setRetrofitQuery] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(0);
  const [mode, setMode] = useState<"onsite" | "remote">("onsite");
  const [badge,setBadge] = useState("");
  const models = vehicles.filter((item) => item.brand === brand && (!badge || item.model.startsWith(badge+" "))).sort((a, b) => a.model.localeCompare(b.model, "de", { numeric: true, sensitivity: "base" }));
  const vehicle = models.find((item) => item.model === model);
  const years = vehicle ? Array.from({ length: vehicle.endYear - vehicle.startYear + 1 }, (_, i) => vehicle.endYear - i) : [];
  const ready = Boolean(vehicle && years.includes(year));
  const count = useMemo(() => vehicle && ready && !vehicle.diagnosticsOnly
    ? vehicleSpecificCodings(vehicle,year,Boolean(vehicle.sfd1From && year>=vehicle.sfd1From && year<2024),false).length : 0,[vehicle,ready,year]);
  const makes = ["Volkswagen","Audi","Škoda","SEAT","CUPRA"];
  const active = brand==="SEAT / CUPRA" ? (badge || model.split(" ")[0]) : brand;
  const picture = sideProfiles[model] || (!model ? "/hero-cutout-"+(["vw","audi","skoda","seat","cupra"][makes.indexOf(active)] || "vw")+".webp" : "");
  const query = { brand, model, year: String(year), mode };
  const cartKey = serviceVehicleKey(brand,model,year);
  const cart = useServiceCart(cartKey);
  useEffect(()=>{setServiceVehicle(cartKey)},[cartKey]);

  function preview(nextBrand: string, nextModel: string, nextYear = 0) {
    window.dispatchEvent(new CustomEvent(homeVehiclePreviewEvent, { detail: { brand: nextBrand, model: nextModel, year: nextYear, mode } }));
  }

  useEffect(() => {
    const synchronize = (event: Event) => {
      const selection = (event as CustomEvent<HomeVehicleSelection>).detail;
      setBadge("");
      setBrand(selection.brand);
      setModel(selection.model);
      setYear(selection.year);
      setMode(selection.mode);
    };
    window.addEventListener(homeVehicleUpdatedEvent, synchronize);
    try {
      if (window.location.hash === "#buchen" && !window.location.search && !window.sessionStorage.getItem("td_vehicle_prefill")) {
        document.getElementById("fahrzeugauswahl")?.scrollIntoView({ block: "start" });
      }
    } catch { /* The form remains usable when browser storage is disabled. */ }
    return () => window.removeEventListener(homeVehicleUpdatedEvent, synchronize);
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const next=panelForHash(window.location.hash);
      if(next)selectServicePanel(next);
      if(next==="retrofit")setRetrofitQuery(new URLSearchParams(window.location.search).get("q") || "");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if(panel==="package"&&window.location.hash==="#pauschalleistungen"){document.getElementById("pauschalleistungen")?.scrollIntoView({block:"start"});return;}
    if (!retrofitOpen) return;
    if (window.location.hash === "#nachruestungen") {
      document.getElementById(ready ? "nachruestungen" : "fahrzeugauswahl")?.scrollIntoView({ block: "start" });
    }
  }, [retrofitOpen, ready, panel]);

  function openRetrofits() {
    selectServicePanel("retrofit");
    window.history.replaceState(window.history.state, "", "#nachruestungen");
  }

  function selectYear(nextYear: number) {
    setYear(nextYear);
    preview(brand, model, nextYear);
    if (!vehicle || !years.includes(nextYear)) return;
    const detail: HomeVehicleSelection = { brand, model, year: nextYear, mode, scrollToBooking: false };
    window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent, { detail }));
  }

  function selectMode(nextMode: "onsite" | "remote") {
    setMode(nextMode);
    window.dispatchEvent(new CustomEvent(homeBookingModeEvent,{detail:nextMode}));
    if (!ready) return;
    const detail: HomeVehicleSelection = { brand, model, year, mode: nextMode, scrollToBooking: false };
    window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent, { detail }));
  }

  return <><div className="td-finder" role="group" aria-labelledby="finder-title">
    <ol className="td-config-steps" aria-label="Schritte zur Leistungsauswahl"><li aria-current={!ready ? "step" : undefined}><span>1</span> Fahrzeug</li><li aria-current={ready ? "step" : undefined}><span>2</span> Leistung</li><li><span>3</span> Angebot &amp; Buchung</li></ol>
    <div className="td-finder-top">
      <div><h2 id="finder-title">Dein Fahrzeug.</h2></div>
      <div className="td-mode" role="group" aria-label="Terminart">
        <button type="button" aria-pressed={mode === "onsite"} onClick={() => selectMode("onsite")}><MapPin aria-hidden="true" />Vor Ort in Leipzig</button>
        <button type="button" aria-pressed={mode === "remote"} onClick={() => selectMode("remote")}><Wifi aria-hidden="true" />Per Remote</button>
      </div>
    </div>
    <div className="td-showroom">
      <div>
        <strong>{model ? (brand==="SEAT / CUPRA" ? model : (brand==="Volkswagen"?"VW":brand)+" "+model) : active || "Wähle deine Marke"}</strong>
        <p>{ready ? [year, vehicle?.platform==="MQBevo"?"MQB evo":vehicle?.platform, count ? count+" Codierungen" : "Diagnose & Kontakt"].filter(Boolean).join(" · ") : "Modell und Baujahr für deine Funktionsliste auswählen"}</p>
        <div className="td-makes" role="group" aria-label="Marke direkt wählen">
          {makes.map((make,i)=><button type="button" key={make} aria-pressed={active===make} onClick={()=>{
            if(active===make)return;
            const next=i>=3?"SEAT / CUPRA":make;
            setBadge(i>=3?make:"");setBrand(next);setModel("");setYear(0);preview(next,"");
          }}>
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              {i===0?<><circle cx="20" cy="13" r="11"/><path d="M15 4l5 8 5-8M10 9l6 12 4-7 4 7 6-12"/></>:i===1?[8,16,24,32].map(x=><circle key={x} cx={x} cy="13" r="7"/>):i===2?<><circle cx="20" cy="13" r="11"/><path d="M11 8l8 3-5-6 8 5-2-6q7 3 5 11h4l-3 3H15l2-3Z"/></>:i===3?<path fill="currentColor" stroke="none" d="M8 5Q8 2 15 2H27Q32 2 32 7H14L32 16V21L8 9ZM8 11L31 23H14Q8 23 8 18H24L8 15Z"/>:<path d="M5 4l15 5 15-5-10 10 5 7-10-9-10 9 5-7Z"/>}
            </svg>{i===0?"VW":make}
          </button>)}
        </div>
      </div>
      {picture && <Image key={picture} src={picture} alt={model || "Beispielfahrzeug"} width={720} height={260} unoptimized />}
    </div>
    <div className="td-finder-fields">
      <label className="td-brand-field" data-current-step={!brand}><span>Marke</span><select required value={brand} onChange={(e) => { setBadge(""); setBrand(e.target.value); setModel(""); setYear(0); preview(e.target.value, ""); }}><option value="">Marke wählen</option>{[...brands].sort((a,b)=>a.localeCompare(b,"de")).map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label data-current-step={Boolean(brand && !model)}><span>Modell / Generation</span><select required disabled={!brand} value={model} onChange={(e) => { setModel(e.target.value); setYear(0); preview(brand, e.target.value); }}><option value="">Modell wählen</option>{models.map((item) => <option key={item.model} value={item.model}>{item.model}</option>)}</select></label>
      <label data-current-step={Boolean(model && !year)}><span>Baujahr</span><select id="finder-year" required disabled={!vehicle} value={year || ""} onChange={(e) => selectYear(Number(e.target.value))}><option value="">Jahr wählen</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
    </div>
    <section className="td-service-chooser" aria-labelledby="finder-service-title">
      <h3 id="finder-service-title">Was möchtest du?</h3>
      <div className="td-service-choices">
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="coding"} className="td-service-choice" onClick={() => { if (!ready) return; selectServicePanel("coding"); setServiceQuery(cartKey,""); window.history.replaceState(window.history.state, "", "#buchen"); window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent, { detail: { brand, model, year, mode, scrollToBooking: true } })); }}><Settings2 aria-hidden="true"/><span><strong>Codierung</strong><small>Funktionen &amp; Preise</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={retrofitOpen && ready} className="td-service-choice" onClick={openRetrofits}><Wrench aria-hidden="true"/><span><strong>Nachrüstung</strong><small>Funktionen auswählen</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" aria-pressed={panel==="package"} className="td-service-choice" onClick={()=>{selectServicePanel("package");window.history.replaceState(window.history.state,"","#pauschalleistungen");requestAnimationFrame(()=>document.getElementById("pauschalleistungen")?.scrollIntoView({block:"start"}));}}><PackageCheck aria-hidden="true"/><span><strong>Pauschalleistungen</strong><small>Feste Preise</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        {ready ? <Link className="td-service-choice" href={{pathname:"/codieranleitungen",query}}><BookOpen aria-hidden="true"/><span><strong>DIY-PDF</strong><small>Selbst codieren</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></Link> : <button type="button" disabled className="td-service-choice"><BookOpen aria-hidden="true"/><span><strong>DIY-PDF</strong><small>Selbst codieren</small></span></button>}
      </div>
    </section>
    {mode === "remote" && <p className="td-remote-note">Mit eigenem Diagnoseinterface, Windows-PC/Laptop, stabiler Internetverbindung und vereinbarter Remote-Software. Interface und Spannungsversorgung stimmen wir vorher ab.</p>}
  </div>
    {retrofitOpen && ready && <section id="nachruestungen" className={`td-retrofit-open booking-flow ${cart.query.trim()?"td-search-active":""}`} aria-label="Nachrüstungen auswählen"><HomeRetrofitList key={JSON.stringify([brand,model,year])} brand={brand} model={model} year={year} mode={mode} initialQuery={retrofitQuery} /></section>}
  </>;
}
