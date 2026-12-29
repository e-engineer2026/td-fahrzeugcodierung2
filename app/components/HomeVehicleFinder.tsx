"use client";

import { vehicleSpecificCodings } from "../lib/vehicleCodings";
import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, ScanLine, PackageCheck, Settings2, Wrench } from "lucide-react";
import { vehicles } from "../data/catalog";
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
  const cartKey = serviceVehicleKey(brand,model,year);
  const cart = useServiceCart(cartKey);
  useEffect(()=>{setServiceVehicle(cartKey)},[cartKey]);

  function preview(nextBrand: string, nextModel: string, nextYear = 0) {
    window.dispatchEvent(new CustomEvent(homeVehiclePreviewEvent, { detail: { brand: nextBrand, model: nextModel, year: nextYear, mode } }));
  }

  useEffect(() => {
    const synchronize = (event: Event) => {
      const selection = (event as CustomEvent<HomeVehicleSelection>).detail;
      setBadge(selection.brand==="SEAT / CUPRA" ? selection.model.split(" ")[0] : "");
      setBrand(selection.brand);
      setModel(selection.model);
      setYear(selection.year);
      setMode(selection.mode);
    };
    const syncMode = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      if (value === "onsite" || value === "remote") setMode(value);
    };
    window.addEventListener(homeBookingModeEvent, syncMode);
    window.addEventListener(homeVehicleUpdatedEvent, synchronize);
    try {
      if (window.location.hash === "#buchen" && !window.location.search && !window.sessionStorage.getItem("td_vehicle_prefill")) {
        document.getElementById("fahrzeugauswahl")?.scrollIntoView({ block: "start" });
      }
    } catch { /* The form remains usable when browser storage is disabled. */ }
    return () => { window.removeEventListener(homeVehicleUpdatedEvent, synchronize); window.removeEventListener(homeBookingModeEvent, syncMode); };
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
    if(!ready && (panel==="service"||panel==="package")){
      document.getElementById("fahrzeugauswahl")?.scrollIntoView({block:"start"});
      return;
    }
    if(panel==="service"&&window.location.hash==="#service-diagnose"){document.getElementById("service-diagnose")?.scrollIntoView({block:"start"});return;}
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

  const [last,setLast]=useState<{brand:string;model:string;year:number}|null>(null);
  useEffect(()=>{
    try {
      const v=JSON.parse(localStorage.getItem("td_last_vehicle")||"null");
      if(v && Number.isInteger(v.year)&&vehicles.some(x=>x.brand===v.brand&&x.model===v.model&&v.year>=x.startYear&&v.year<=x.endYear))setLast(v);
    } catch {}
  },[]);
  function showServices(){
    requestAnimationFrame(()=>document.getElementById("finder-service-title")?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));
  }
  function selectYear(nextYear: number) {
    setYear(nextYear);
    preview(brand, model, nextYear);
    if (!vehicle || !years.includes(nextYear)) return;
    if (panel === "none") selectServicePanel("coding");
    showServices();
    const detail: HomeVehicleSelection = { brand, model, year: nextYear, mode, scrollToBooking: false };
    window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent, { detail }));
  }

  return <><div className="td-finder" role="group" aria-labelledby="finder-title">
    <ol className="td-config-steps" aria-label="Schritte zur Leistungsauswahl"><li aria-current={!ready ? "step" : undefined}><span>1</span> Fahrzeug</li><li aria-current={ready ? "step" : undefined}><span>2</span> Leistung</li><li><span>3</span> Buchung</li></ol>
    {!ready && last && <div className="td-last"><button type="button" onClick={()=>{
      setBrand(last.brand);setModel(last.model);setYear(last.year);setBadge(last.brand==="SEAT / CUPRA"?last.model.split(" ")[0]:"");
      if(panel==="none")selectServicePanel("coding");
      window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent,{detail:{...last,mode,scrollToBooking:false}}));showServices();
    }}>Zuletzt gewählt · {last.model} · {last.year} →</button><button type="button" aria-label="Gespeichertes Fahrzeug entfernen" onClick={()=>{setLast(null);try{localStorage.removeItem("td_last_vehicle")}catch{}}}>×</button></div>}
    <div className="td-showroom">
      <div>
        <strong id="finder-title">{model ? (brand==="SEAT / CUPRA" ? model : (brand==="Volkswagen"?"VW":brand)+" "+model) : "Marke wählen"}</strong>
        {ready && <p>{[year, vehicle?.platform==="MQBevo"?"MQB evo":vehicle?.platform, count ? count+" Codierungen" : "Diagnose & Kontakt"].filter(Boolean).join(" · ")}</p>}
        <div id="weitere-marken" className="td-makes" role="group" aria-label="Marke direkt wählen">
          {makes.map((make,i)=><button type="button" key={make} aria-pressed={active===make} onClick={()=>{
            if(active===make)return;
            const next=i>=3?"SEAT / CUPRA":make;
            setBadge(i>=3?make:"");setBrand(next);setModel("");setYear(0);preview(next,"");
          }}>
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              {i===0?<><circle cx="20" cy="13" r="11"/><path d="M15 4l5 8 5-8M10 9l6 12 4-7 4 7 6-12"/></>:i===1?[8,16,24,32].map(x=><circle key={x} cx={x} cy="13" r="7"/>):i===2?<><circle cx="20" cy="13" r="11"/><path d="M11 8l8 3-5-6 8 5-2-6q7 3 5 11h4l-3 3H15l2-3Z"/></>:i===3?<path fill="currentColor" stroke="none" d="M8 5Q8 2 15 2H27Q32 2 32 7H14L32 16V21L8 9ZM8 11L31 23H14Q8 23 8 18H24L8 15Z"/>:<path d="M5 4l15 5 15-5-10 10 5 7-10-9-10 9 5-7Z"/>}
            </svg><span className="td-make-name" data-make={make}>{i===0?"VW":make}</span>
          </button>)}
          <a href="/bmw-mini.html" aria-label="BMW / MINI – zur Codierung">
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" aria-hidden="true">
              <circle cx="20" cy="13" r="11" strokeWidth="1.7" />
              <circle cx="20" cy="13" r="7.5" strokeWidth="1" />
              <path fill="currentColor" stroke="none" d="M20 13h-7.5A7.5 7.5 0 0 1 20 5.5ZM20 13h7.5a7.5 7.5 0 0 1-7.5 7.5Z" />
            </svg><span className="td-make-name" data-make="BMW">BMW / MINI</span>
          </a>
          <a href="/toyota.html" aria-label="Toyota – zur Codierung">
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <ellipse cx="20" cy="13" rx="17" ry="11" /><ellipse cx="20" cy="13" rx="4.6" ry="10.6" /><ellipse cx="20" cy="7.5" rx="13.8" ry="5" />
            </svg>
            <span className="td-make-name" data-make="Toyota">Toyota</span>
          </a>
          <a href="/ford.html" aria-label="Ford – zur Codierung">
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <ellipse cx="20" cy="13" rx="19" ry="8.5" /><text x="20" y="17" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" fontStyle="italic" fontWeight="bold" stroke="none" fill="currentColor">Ford</text>
            </svg>
            <span className="td-make-name" data-make="Ford">Ford</span>
          </a>
          <a href="/man.html" aria-label="MAN – zur Codierung">
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M3 11Q20 -5 37 11" strokeWidth="2.6" /><path d="M4 23V13L9 19L14 13V23M16 23L20 13L24 23M17 20H23M27 23V13L35 23V13" strokeWidth="2.6" strokeLinejoin="bevel" />
            </svg>
            <span className="td-make-name" data-make="MAN">MAN</span>
          </a>
          <a href="/nissan.html" aria-label="Nissan – zur Codierung">
            <svg viewBox="0 0 40 26" width="38" height="25" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M9 8a12 12 0 0 1 22 0M9 18a12 12 0 0 0 22 0M4 8h5m22 0h5M4 18h5m22 0h5" /><text x="20" y="16" textAnchor="middle" fontSize="8.5" fontFamily="Arial, sans-serif" fontWeight="bold" stroke="none" fill="currentColor">NISSAN</text>
            </svg>
            <span className="td-make-name" data-make="Nissan">Nissan</span>
          </a>
        </div>
      </div>
    </div>
    <div className="td-finder-fields">
      <label data-current-step={Boolean(brand && !model)}><span>Modell / Generation</span><select required disabled={!brand} value={model} onChange={(e) => { setModel(e.target.value); setYear(0); preview(brand, e.target.value); }}><option value="">Modell wählen</option>{models.map((item) => <option key={item.model} value={item.model}>{item.model}</option>)}</select></label>
      <label data-current-step={Boolean(model && !year)}><span>Baujahr</span><select id="finder-year" required disabled={!vehicle} value={year || ""} onChange={(e) => selectYear(Number(e.target.value))}><option value="">Jahr wählen</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
    </div>
    {ready && <label className="td-remember"><input type="checkbox" checked={last?.model===model && last.brand===brand && last.year===year} onChange={e=>{
      const v=e.target.checked?{brand,model,year}:null;
      try{if(v)localStorage.setItem("td_last_vehicle",JSON.stringify(v));else localStorage.removeItem("td_last_vehicle");setLast(v)}catch{e.target.checked=false}
    }}/> Fahrzeug auf diesem Gerät merken</label>}
    <section className="td-service-chooser" aria-labelledby="finder-service-title">
      <h3 id="finder-service-title">Was möchtest du?</h3>
      <div className="td-service-choices">
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="coding"} className="td-service-choice" onClick={() => { if (!ready) return; selectServicePanel("coding"); setServiceQuery(cartKey,""); window.history.replaceState(window.history.state, "", "#buchen"); window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent, { detail: { brand, model, year, mode, scrollToBooking: true } })); }}><Settings2 aria-hidden="true"/><span><strong>Codierung</strong><small>{ready && count ? count+" Codierungen" : "Funktionen & Preise"}</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={retrofitOpen && ready} className="td-service-choice" onClick={openRetrofits}><Wrench aria-hidden="true"/><span><strong>Nachrüstung</strong><small>Funktionen auswählen</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="service"} className="td-service-choice" onClick={()=>{selectServicePanel("service");window.history.replaceState(window.history.state,"","#service-diagnose");requestAnimationFrame(()=>document.getElementById("service-diagnose")?.scrollIntoView({block:"start"}));}}><ScanLine aria-hidden="true"/><span><strong>Service &amp; Diagnose</strong><small>Wartung &amp; Tests</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="package"} className="td-service-choice" onClick={()=>{selectServicePanel("package");window.history.replaceState(window.history.state,"","#pauschalleistungen");requestAnimationFrame(()=>document.getElementById("pauschalleistungen")?.scrollIntoView({block:"start"}));}}><PackageCheck aria-hidden="true"/><span><strong>Pauschalleistungen</strong><small>Feste Preise</small></span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
      </div>
    </section>

  </div>
    {retrofitOpen && ready && <section id="nachruestungen" className={`td-retrofit-open booking-flow ${cart.query.trim()?"td-search-active":""}`} aria-label="Nachrüstungen auswählen"><HomeRetrofitList key={JSON.stringify([brand,model,year])} brand={brand} model={model} year={year} mode={mode} initialQuery={retrofitQuery} /></section>}
  </>;
}
