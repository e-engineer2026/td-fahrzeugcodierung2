"use client";

import { homeRetrofitsFor } from "../lib/homeRetrofitCatalog";
import { growthServices, workshopServices } from "../lib/growthServices";
import MakeLogo from "./MakeLogo";
import { vehicleSpecificCodings } from "../lib/vehicleCodings";
import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { Pencil, ArrowRight, ScanLine, PackageCheck, Settings2, Wrench } from "lucide-react";
import { vehicles } from "../data/catalog";
import { serviceVehicleKey, setServiceVehicle, useServicePanel, selectServicePanel, panelForHash } from "../lib/homeServiceCart";
import { homeBookingModeEvent, homeVehiclePreviewEvent, homeVehicleSelectedEvent, homeVehicleUpdatedEvent, type HomeVehicleSelection } from "../lib/homeVehicleSelection";

const HomeRetrofitList = dynamic(() => import("./HomeRetrofitList"), { loading: () => <p className="td-retrofit-loading">Nachrüstungen werden geladen …</p> });

export default function HomeVehicleFinder() {
  const panel=useServicePanel();
  const retrofitOpen=panel==="retrofit";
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
  const retrofitCount = useMemo(() => vehicle && ready ? homeRetrofitsFor(vehicle, year).length : 0, [vehicle, ready, year]);
  const electricOnly = vehicle?.platform === "MEB" || vehicle?.platform === "PPE" || model === "e-tron GE";
  const packageFits = (entry: {slug: string}) => !(electricOnly && entry.slug === "service-obd");
  const countBadge = (amount: number) => ready && <b className="absolute right-2 top-1 rounded-full px-1.5 text-xs font-bold tabular-nums" style={{backgroundColor:"color-mix(in srgb, currentColor 12%, transparent)"}}>{amount}</b>;
  const makes = ["Volkswagen","Audi","Škoda","SEAT","CUPRA"];
  const active = brand==="SEAT / CUPRA" ? (badge || model.split(" ")[0]) : brand;
  const cartKey = serviceVehicleKey(brand,model,year);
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
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if(!ready && (panel==="service"||panel==="package")){
      document.getElementById("fahrzeugauswahl")?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      return;
    }
    if(panel==="service"&&window.location.hash==="#service-diagnose"){document.getElementById("service-diagnose")?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});return;}
    if(panel==="package"&&window.location.hash==="#pauschalleistungen"){document.getElementById("pauschalleistungen")?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});return;}
    if (!retrofitOpen) return;
    if (window.location.hash === "#nachruestungen") {
      document.getElementById(ready ? "nachruestungen" : "fahrzeugauswahl")?.scrollIntoView({ block: "start" });
    }
  }, [retrofitOpen, ready, panel]);

  function openRetrofits() {
    selectServicePanel("retrofit");
    window.history.replaceState(window.history.state, "", "#nachruestungen");
  }

  const [editing,setEditing]=useState(false);
  useEffect(()=>{
    const editVehicle=()=>setEditing(true);
    window.addEventListener("td-edit-vehicle",editVehicle);
    return ()=>window.removeEventListener("td-edit-vehicle",editVehicle);
  },[]);
  function guide(id:string){
    requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));
  }
  useEffect(()=>{
    if(!ready || !vehicle)return;
    try{
      const data=JSON.stringify({brand,model,year});
      sessionStorage.setItem("td_current_vehicle",data);
      if(localStorage.getItem("td_last_vehicle")) localStorage.setItem("td_last_vehicle",data);
    }catch{}
  },[brand,model,year,ready,vehicle]);
  const [last,setLast]=useState<{brand:string;model:string;year:number}|null>(null);
  useEffect(()=>{
    try {
      const v=JSON.parse(localStorage.getItem("td_last_vehicle")||"null");
      if(v && Number.isInteger(v.year)&&vehicles.some(x=>x.brand===v.brand&&x.model===v.model&&v.year>=x.startYear&&v.year<=x.endYear))setLast(v);
    } catch {}
  },[]);
  function showServices(){ setEditing(false);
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

  const [canProceed,setCanProceed] = useState(false);
  useEffect(()=>{
    const root=document.getElementById("konfigurator");
    if(!root) return;
    const sync=()=>setCanProceed(Number(root.dataset.selectionCount)>0 && Boolean(root.querySelector("#terminart")));
    const observer=new MutationObserver(sync);
    observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:["data-selection-count"]});
    sync();
    return ()=>observer.disconnect();
  },[]);
  const step = !ready ? 1 : canProceed ? 3 : 2;
  return <><div className="td-finder" role="group" aria-label="Fahrzeugauswahl">
    <ol className="td-config-steps" aria-label="Buchungsfortschritt">
      {["Fahrzeug","Funktionen","Termin"].map((label,i)=><li key={label} aria-current={step===i+1?"step":undefined} data-done={step>i+1}>
        <span aria-hidden="true">{step>i+1?"✓":i+1}</span>{label}
      </li>)}
    </ol>
    {!ready && last && <div className="td-last"><button type="button" onClick={()=>{
      setBrand(last.brand);setModel(last.model);setYear(last.year);setBadge(last.brand==="SEAT / CUPRA"?last.model.split(" ")[0]:"");
      if(panel==="none")selectServicePanel("coding");
      window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent,{detail:{...last,mode,scrollToBooking:false}}));showServices();
    }}>Zuletzt gewählt · {last.model} · {last.year} →</button><button type="button" aria-label="Gespeichertes Fahrzeug entfernen" onClick={()=>{setLast(null);try{localStorage.removeItem("td_last_vehicle")}catch{}}}>×</button></div>}
    {ready && <button type="button" className="td-edit-car" aria-expanded={editing} onClick={()=>{setEditing(!editing);if(!editing)guide("weitere-marken")}}>
      <span>{brand==="SEAT / CUPRA"?"":brand+" "}{model.replace(/\s*\([^()]+\)$/,"")} · {year}</span>
      <Pencil size={18} aria-label="Fahrzeug ändern"/>
    </button>}
    {/* Keep the pressed make in the DOM so the site theme survives collapsing the picker. */}
    <div className="td-showroom" style={ready && !editing ? {display:"none"} : undefined}>
      <div>

        <div id="weitere-marken" className="td-makes" role="group" aria-label="Marke direkt wählen">
          {makes.map((make,i)=><button type="button" key={make} aria-pressed={active===make} onClick={()=>{
            if(active===make)return;
            const next=i>=3?"SEAT / CUPRA":make;
            setBadge(i>=3?make:"");setBrand(next);setModel("");setYear(0);preview(next,"");guide("td-model");
          }}>
            <MakeLogo name={(["volkswagen","audi","skoda","seat","cupra"] as const)[i]} /><span className="td-make-name" data-make={make}>{i===0?"VW":make}</span>
          </button>)}
          <a href="/bmw-mini.html" aria-label="BMW / MINI – zur Codierung">
            <span className="td-duo"><MakeLogo name="bmw"/><MakeLogo name="mini"/></span><span className="td-make-name" data-make="BMW">BMW / MINI</span>
          </a>
          <a href="/toyota.html" aria-label="Toyota – zur Codierung">
            <MakeLogo name="toyota" />
            <span className="td-make-name" data-make="Toyota">Toyota</span>
          </a>
          <a href="/ford.html" aria-label="Ford – zur Codierung">
            <MakeLogo name="ford" />
            <span className="td-make-name" data-make="Ford">Ford</span>
          </a>
          <a href="/man.html" aria-label="MAN – zur Codierung">
            <MakeLogo name="man" />
            <span className="td-make-name" data-make="MAN">MAN</span>
          </a>
          <a href="/nissan.html" aria-label="Nissan – zur Codierung">
            <MakeLogo name="nissan" />
            <span className="td-make-name" data-make="Nissan">Nissan</span>
          </a>
        </div>
      </div>
    </div>
    {(!ready || editing) && <div className="td-finder-fields">
      <label data-current-step={Boolean(brand && !model)}><select id="td-model" aria-label="Modell" required disabled={!brand} value={model} onChange={(e) => { setModel(e.target.value); setYear(0); preview(brand, e.target.value);if(e.target.value)guide("finder-year"); }}><option value="">Modell wählen</option>{models.map((item) => <option key={item.model} value={item.model}>{item.model}</option>)}</select></label>
      <label data-current-step={Boolean(model && !year)}><select aria-label="Baujahr" id="finder-year" required disabled={!vehicle} value={year || ""} onChange={(e) => selectYear(Number(e.target.value))}><option value="">Baujahr</option>{years.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
    </div>}
    <section className="td-service-chooser" id="finder-service-title" aria-label="Leistungen">
      <div className="td-service-choices">
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="coding"} className="td-service-choice" style={{position:"relative"}} onClick={() => { if (!ready) return; selectServicePanel("coding"); window.history.replaceState(window.history.state, "", "#buchen"); window.dispatchEvent(new CustomEvent(homeVehicleSelectedEvent, { detail: { brand, model, year, mode, scrollToBooking: true } })); }}><Settings2 aria-hidden="true"/><span><strong>Codierungen</strong>{countBadge(count)}</span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={retrofitOpen && ready} className="td-service-choice" style={{position:"relative"}} onClick={openRetrofits}><Wrench aria-hidden="true"/><span><strong>Nachrüstungen</strong>{countBadge(retrofitCount)}</span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="service"} className="td-service-choice" style={{position:"relative"}} onClick={()=>{selectServicePanel("service");window.history.replaceState(window.history.state,"","#service-diagnose");requestAnimationFrame(()=>document.getElementById("service-diagnose")?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));}}><ScanLine aria-hidden="true"/><span><strong>Service &amp; Diagnose</strong>{countBadge(workshopServices.filter(packageFits).length)}</span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
        <button type="button" disabled={!ready} aria-pressed={ready && panel==="package"} className="td-service-choice" style={{position:"relative"}} onClick={()=>{selectServicePanel("package");window.history.replaceState(window.history.state,"","#pauschalleistungen");requestAnimationFrame(()=>document.getElementById("pauschalleistungen")?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));}}><PackageCheck aria-hidden="true"/><span><strong>Pauschalleistungen</strong>{countBadge(growthServices.filter(packageFits).length)}</span><ArrowRight className="td-choice-arrow" aria-hidden="true"/></button>
      </div>
    </section>

  </div>
    {retrofitOpen && ready && <section id="nachruestungen" className="td-retrofit-open booking-flow" aria-label="Nachrüstungen auswählen"><HomeRetrofitList key={JSON.stringify([brand,model,year])} brand={brand} model={model} year={year} mode={mode} /></section>}
  </>;
}
