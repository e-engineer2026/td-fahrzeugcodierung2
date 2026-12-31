"use client";

import Image from "next/image";
import { openSelectedBooking } from "../lib/bookingShortcut";
import { useEffect, useRef, useState } from "react";
import { vehicles as catalog } from "../data/catalog";
import { homeVehiclePreviewEvent, homeVehicleUpdatedEvent, resolveHomeVehicleSelection, type HomeVehicleSelection } from "../lib/homeVehicleSelection";
import { vehicleHeroImage } from "../lib/vehicleHero";

const vehicles = [
  { src: "/hero-s6-winter.webp", brand: "Audi", label: "Audi S6 C8", alt: "Audi S6 C8 Avant mit S6-Emblem, TD-Schriftzug und eingeschalteten Scheinwerfern" },
  { src: "/hero-rs6-winter.webp", brand: "Audi", label: "Audi RS 6 C8", alt: "Audi RS 6 Avant mit TD-Schriftzug vor winterlichen Bäumen" },
];

const examples: Record<string,string> = {
  Volkswagen:"Golf 8 (CD)", Audi:"A4 / S4 B9", "Škoda":"Octavia 3 5E",
  SEAT:"SEAT Leon 5F", CUPRA:"CUPRA Ateca KH7"
};

// The catalogue scenes place the car on the right. Keep neutral highlights,
// tyres and shadows by transferring chroma while retaining tonal detail.
function paint(data: Uint8ClampedArray, width:number, height:number, hex:string) {
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const low=Math.min(...rgb), span=Math.max(...rgb)-low;
  if(!span)return;
  const [red,green,blue]=rgb.map(c=>(c-low)/span);
  const clamp=(n:number)=>Math.min(1,Math.max(0,n));
  for(let y=Math.floor(height*.19);y<height*.91;y++){
    const v=y/height;
    const edge=clamp((v-.19)*16)*clamp((.91-v)*20);
    for(let x=Math.floor(width*.24);x<width*.99;x++){
      const i=(y*width+x)*4, r=data[i],g=data[i+1],b=data[i+2];
      const min=Math.min(r,g,b), max=Math.max(r,g,b), diff=max-min;
      if(diff<10)continue;
      const weight=edge*clamp((x/width-.24)*12)*clamp((diff-10)/26)*clamp((diff/max-.14)*6);
      if(!weight)continue;
      const strength=span/(span+low);
      const base=min+diff*(1-strength)*.5;
      const chroma=diff*strength;
      data[i]=r+(base+red*chroma-r)*weight;
      data[i+1]=g+(base+green*chroma-g)*weight;
      data[i+2]=b+(base+blue*chroma-b)*weight;
    }
  }
}

export default function HeroVehicleCarousel() {
  const [remoteFlight,setRemoteFlight]=useState(false);
  const remoteInfo=useRef<HTMLDialogElement>(null);
  const showRemote=()=>remoteInfo.current?.showModal();
  const [active, setActive] = useState(0);
  const [secondReady, setSecondReady] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  useEffect(()=>{
    if(!heroReady || secondReady) return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer=window.setTimeout(()=>{if(!motion.matches) setSecondReady(true)},1800);
    return ()=>window.clearTimeout(timer);
  },[heroReady,secondReady]);
  const [selection, setSelection] = useState<HomeVehicleSelection | null>(null);
  const [make,setMake]=useState("");
  const [accent,setAccent]=useState("");
  const [photo,setPhoto]=useState<{src:string;url:string;alt:string}|null>(null);
  const shownSrc=photo?.src;
  const hasSelectedPhoto=Boolean(photo);
  const showDefault=!photo;
  useEffect(()=>{
    const sync=()=>{
      const pressed=document.querySelector<HTMLElement>('.td-home .td-makes button[aria-pressed=true] [data-make]');
      setMake(pressed?.dataset.make || "");
      setAccent(getComputedStyle(document.documentElement).getPropertyValue("--selected-brand").trim());
    };
    const observer=new MutationObserver(sync);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    const picker=document.querySelector(".td-home .td-makes");
    if(picker)observer.observe(picker,{attributes:true,subtree:true,attributeFilter:["aria-pressed"]});
    const media=window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change",sync);
    sync();
    const update=(event:Event)=>setSelection(resolveHomeVehicleSelection((event as CustomEvent<unknown>).detail,catalog));
    window.addEventListener(homeVehiclePreviewEvent,update);
    window.addEventListener(homeVehicleUpdatedEvent,update);
    return ()=>{
      observer.disconnect();
      media.removeEventListener("change",sync);
      window.removeEventListener(homeVehiclePreviewEvent,update);
      window.removeEventListener(homeVehicleUpdatedEvent,update);
    };
  },[]);
  const brand=make==="SEAT"||make==="CUPRA"?"SEAT / CUPRA":make;
  const requested=vehicleHeroImage(selection || (make ? {brand,model:examples[make]} : null));
  useEffect(()=>{
    if(!requested){setPhoto(null);return;}
    const source=new window.Image();
    const {src,label}=requested;
    let cancelled=false;
    source.onload=()=>{
      if(cancelled)return;
      let url=src;
      if(/^#[0-9a-f]{6}$/i.test(accent)){
        try {
          const canvas=document.createElement("canvas");
          const w=canvas.width=Math.min(1920,source.naturalWidth);
          const h=canvas.height=Math.round(source.naturalHeight*w/source.naturalWidth);
          const ctx=canvas.getContext("2d");
          if(ctx){
            ctx.drawImage(source,0,0,w,h);
            const frame=ctx.getImageData(0,0,w,h);
            paint(frame.data,w,h,accent);
            ctx.putImageData(frame,0,0);
            url=canvas.toDataURL("image/webp",.94);
          }
        } catch { /* Keep the original image when canvas access is unavailable. */ }
      }
      setPhoto({src,url,alt:label+" · Modellabbildung"});
    };
    source.onerror=()=>{if(!cancelled)setPhoto(null)};
    source.src=src;
    return ()=>{cancelled=true;};
  },[requested?.src,requested?.label,accent]);

  useEffect(() => {
    if (!heroReady || make || selection || shownSrc) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden && !preference.matches) timer = window.setTimeout(() => setActive((index) => (index + 1) % vehicles.length), 5000);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      preference.removeEventListener("change", schedule);
    };
  }, [active, make, selection, shownSrc, heroReady]);

  return <><div className="td-hero-picture" data-wall-scene={hasSelectedPhoto ? "selected" : String(active)} data-selected-model={selection?.model || ""} data-image-src={hasSelectedPhoto ? shownSrc : showDefault ? vehicles[active].src : ""}>
    <div className="td-snowfall" aria-hidden="true"><span className="td-snowfall-near" /><span className="td-snowfall-far" /></div>
    <div className="td-airplane-sky"><div className="td-airplane-flight" onAnimationIteration={event=>{
      if(event.target===event.currentTarget && event.animationName==="td-airplane-cross")setRemoteFlight(value=>!value);
    }}>
      {remoteFlight ? <button className="td-booking-pennant td-remote-flight" type="button" aria-haspopup="dialog" onClick={showRemote}><strong>Remote-Codierung deutschlandweit</strong></button> : <a className="td-booking-pennant"
        href="#fahrzeugauswahl"
        aria-label="Bis 25 % auf Onlinebuchung – Termin buchen"
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (openSelectedBooking()) event.preventDefault();
        }}>
        <strong>Bis 25 % auf Onlinebuchung</strong>
      </a>}
      <span className="td-airplane-rope" aria-hidden="true" />
      <span className="td-airplane-body" aria-hidden="true"><Image className="td-airplane" src="/airplane-banner-tow.webp" alt="" width={960} height={320} /><span className="td-airplane-propeller" /></span>
    </div></div>
    {vehicles.map((vehicle, index) => <div key={vehicle.src} className={`td-hero-slide${showDefault && active === index ? " is-active" : ""}`} aria-hidden={!showDefault || active !== index}>
      {(index === 0 || secondReady || active === index) && <Image src={vehicle.src} alt={vehicle.alt} fill unoptimized preload={index === 0} loading={index === 0 ? undefined : "lazy"} sizes="100vw" onLoad={index === 0 ? () => setHeroReady(true) : undefined} onError={index === 0 ? () => { setHeroReady(true); setActive(1); } : undefined} />}
      {(index === 0 || secondReady || active === index) && <div className="td-reflection" aria-hidden="true"><Image src={vehicle.src} alt="" fill unoptimized sizes="100vw" /></div>}
    </div>)}
    {photo && <div key={photo.src} className="td-hero-slide td-hero-model-photo is-active">
      <Image src={photo.url} alt={photo.alt} fill unoptimized sizes="100vw" loading="eager" />
      <div className="td-reflection" aria-hidden="true"><Image src={photo.url} alt="" fill unoptimized sizes="100vw" /></div>
    </div>}

  </div>
  {!selection?.model && <button type="button" className="td-sfd-stamp td-remote-stamp" aria-haspopup="dialog" onClick={showRemote}>
    <b>Remote-Codierung</b><span>Deutschlandweit</span><strong>Bequem von zu Hause</strong>
  </button>}
  <dialog ref={remoteInfo} className="td-remote-dialog" aria-labelledby="td-remote-title" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
    <div>
      <form method="dialog"><button aria-label="Schließen" type="submit">×</button></form>
      <h2 id="td-remote-title">Remote-Codierung deutschlandweit</h2>
      <p>Ich verbinde mich zum Termin mit deinem Windows-Laptop und codiere dein Fahrzeug aus Leipzig.</p>
      <h3>Das brauchst du am Fahrzeug</h3>
      <ul><li>Ein kompatibles Diagnoseinterface</li><li>Windows-PC oder Laptop mit stabiler Internetverbindung</li><li>Die vereinbarte Fernwartungssoftware</li></ul>
      <p>Welche Funktionen möglich sind und welche Stromversorgung du brauchst, klären wir vorab.</p>
      <p>Wähle dein Fahrzeug und die Leistungen aus. Unter „Terminart“ klickst du auf „Per Remote“.</p>
      <a href="#fahrzeugauswahl" onClick={()=>remoteInfo.current?.close()}>Zur Fahrzeugauswahl →</a>
    </div>
  </dialog></>;
}
