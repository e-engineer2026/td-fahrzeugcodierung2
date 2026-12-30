"use client";

import Image from "next/image";
import { openSelectedBooking } from "../lib/bookingShortcut";
import { useEffect, useRef, useState } from "react";
import { vehicles as catalog } from "../data/catalog";
import { homeVehiclePreviewEvent, homeVehicleUpdatedEvent, resolveHomeVehicleSelection, type HomeVehicleSelection } from "../lib/homeVehicleSelection";
import { vehicleHeroImage, type VehicleHeroImage } from "../lib/vehicleHero";

const vehicles = [
  { src: "/hero-s6-winter.webp", brand: "Audi", label: "Audi S6 C8", alt: "Blauer Audi S6 C8 Avant mit S6-Emblem, TD-Schriftzug und eingeschalteten Scheinwerfern" },
  { src: "/hero-rs6-winter.webp", brand: "Audi", label: "Audi RS 6 C8", alt: "Roter Audi RS 6 Avant mit TD-Schriftzug vor winterlichen Bäumen" },
];

const sportVariants: Array<{ model: string; from: number; until: number; src: string; label: string }> = [
  { model: "A3 / S3 8V", from: 2017, until: 2020, src: "/vehicle-images/sport/audi-s3-8v-scene.webp", label: "Blauer Audi S3 8V" },
  { model: "A4 / S4 B9", from: 2016, until: 2019, src: "/vehicle-images/colorized/audi-s4-b9-sport.webp", label: "Blauer Audi S4 B9 Avant" },
  { model: "A5 / S5 F5", from: 2020, until: 2023, src: "/vehicle-images/sport/audi-rs5-f5-scene.webp", label: "Grüner Audi RS5 F5 Sportback" },
  { model: "A6 / S6 C8", from: 2020, until: 2026, src: "/vehicle-images/colorized/audi-rs6-c8-sport.webp", label: "Roter Audi RS6 C8 Avant" },
  { model: "A7 / S7 4K", from: 2020, until: 2026, src: "/vehicle-images/sport/audi-rs7-4k-scene.webp", label: "Roter Audi RS7 4K Sportback" },
  { model: "A8 D4 (4H)", from: 2014, until: 2017, src: "/vehicle-images/sport/audi-s8-d4-scene.webp", label: "Schwarzer Audi S8 D4" },
];
function sportImage(choice: HomeVehicleSelection | null): VehicleHeroImage | null {
  if (!choice || choice.brand !== "Audi" || !choice.year) return null;
  const match = sportVariants.find((item) => item.model === choice.model && choice.year >= item.from && choice.year <= item.until);
  return match ? { src: match.src, label: match.label, alt: `${match.label} als beispielhafte Modellillustration` } : null;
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
  const [photos, setPhotos] = useState<VehicleHeroImage[]>([]);
  const [shownSrc, setShownSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const wantedSrc = useRef<string | null>(null);
  const loadedSources = useRef(new Set<string>());
  const failedSources = useRef(new Set<string>());
  const requested = vehicleHeroImage(selection);
  const sport = sportImage(selection);
  // Keep the last loaded vehicle visible until the newly requested image is ready.
  const hasSelectedPhoto = Boolean(shownSrc && photos.some((photo) => photo.src === shownSrc));
  const showDefault = !hasSelectedPhoto && (!selection || Boolean(requested && failedSrc !== requested.src));

  useEffect(() => {
    const synchronize = (event: Event) => {
      const choice = resolveHomeVehicleSelection((event as CustomEvent<unknown>).detail, catalog);
      const image = vehicleHeroImage(choice);
      const variant = image ? sportImage(choice) : null;
      wantedSrc.current = image?.src ?? null;
      setSelection(choice);
      setFailedSrc(image && failedSources.current.has(image.src) ? image.src : null);
      if (!image) { if (choice?.year) setShownSrc(null); return; }
      setPhotos((previous) => { const next = [...previous]; for (const photo of [image, variant]) if (photo && !next.some((item) => item.src === photo.src)) next.push(photo); return next; });
      if (loadedSources.current.has(image.src)) setShownSrc(image.src);
    };
    window.addEventListener(homeVehiclePreviewEvent, synchronize);
    window.addEventListener(homeVehicleUpdatedEvent, synchronize);
    return () => {
      window.removeEventListener(homeVehiclePreviewEvent, synchronize);
      window.removeEventListener(homeVehicleUpdatedEvent, synchronize);
    };
  }, []);

  useEffect(() => {
    if (!heroReady || selection || shownSrc) return;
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
  }, [active, selection, shownSrc, heroReady]);

  useEffect(() => {
    if (!requested || !sport) return;
    const mainSrc = requested.src;
    const sportSrc = sport.src;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const schedule = () => {
      window.clearInterval(timer);
      if (!document.hidden && !preference.matches) timer = window.setInterval(() => {
        setShownSrc((current) => {
          if (current === mainSrc && loadedSources.current.has(sportSrc) && !failedSources.current.has(sportSrc)) return sportSrc;
          if (current === sportSrc && loadedSources.current.has(mainSrc)) return mainSrc;
          return current;
        });
      }, 5000);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    preference.addEventListener("change", schedule);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", schedule); preference.removeEventListener("change", schedule); };
  }, [requested?.src, sport?.src]);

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
    {photos.map((photo) => <div key={`selected-${photo.src}`} className={`td-hero-slide td-hero-model-photo${hasSelectedPhoto && shownSrc === photo.src ? " is-active" : ""}`} aria-hidden={!hasSelectedPhoto || shownSrc !== photo.src}>
      <Image src={photo.src} alt={photo.alt} fill unoptimized sizes="100vw" loading="eager" onLoad={() => {
        loadedSources.current.add(photo.src);
        if (wantedSrc.current === photo.src) setShownSrc(photo.src);
      }} onError={() => { failedSources.current.add(photo.src); if (wantedSrc.current === photo.src) { setFailedSrc(photo.src); setShownSrc(null); } }} />
      {shownSrc===photo.src && <div className="td-reflection" aria-hidden="true"><Image src={photo.src} alt="" fill unoptimized sizes="100vw" /></div>}
    </div>)}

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
