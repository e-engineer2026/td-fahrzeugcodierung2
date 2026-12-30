"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { vehicles } from "../data/catalog";
import { homeVehiclePreviewEvent, homeVehicleSelectedEvent, homeVehicleUpdatedEvent, resolveHomeVehicleSelection, type HomeVehicleSelection } from "../lib/homeVehicleSelection";
import { vehicleHeroImage } from "../lib/vehicleHero";
import { sideProfiles } from "../lib/sideProfiles";

export default function SelectedVehicleHeader({initialSelection = null, changeHref = "#fahrzeugauswahl"}: {initialSelection?: HomeVehicleSelection | null; changeHref?: string} = {}) {
  const [selection, setSelection] = useState<HomeVehicleSelection | null>(initialSelection);
  useEffect(() => {
    const update = (event: Event) => setSelection(resolveHomeVehicleSelection((event as CustomEvent<unknown>).detail, vehicles));
    window.addEventListener(homeVehiclePreviewEvent, update);
    window.addEventListener(homeVehicleSelectedEvent, update);
    window.addEventListener(homeVehicleUpdatedEvent, update);
    return () => {
      window.removeEventListener(homeVehiclePreviewEvent, update);
      window.removeEventListener(homeVehicleSelectedEvent, update);
      window.removeEventListener(homeVehicleUpdatedEvent, update);
    };
  }, []);
  if (!selection) return null;

  const originalImage = vehicleHeroImage(selection);
  const side = ["Audi", "Volkswagen", "Škoda", "SEAT / CUPRA"].includes(selection.brand) ? sideProfiles[selection.model] : undefined;
  const coloredThumbnail = originalImage?.src.startsWith("/vehicle-images/colorized/") ? originalImage.src.replace(/\.webp$/, "-thumb.webp") : null;
  const image = coloredThumbnail && originalImage ? { ...originalImage, src: coloredThumbnail } : side ? { src: side, label: selection.model, alt: `${selection.brand} ${selection.model} als Modellillustration im Seitenprofil` } : originalImage;
  const brand = selection.brand === "SEAT / CUPRA" ? "" : selection.brand + " ";
  return <a href={changeHref} onClick={event=>{
    if(changeHref==="#fahrzeugauswahl" && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey){
      window.dispatchEvent(new Event("td-edit-vehicle"));
    }
  }} className="td-selected-vehicle" aria-label={`Gewähltes Fahrzeug: ${brand}${selection.model}${selection.year ? ` Baujahr ${selection.year}` : ""}. Fahrzeug ändern.`}>
    {image && <Image src={image.src} alt="" width={86} height={48} className="td-selected-vehicle-image" />}
    <span><small>{image?.label.endsWith("· Modellabbildung") ? "Modellabbildung · Ausführung kann abweichen" : "Dein Fahrzeug"}</small><strong>{brand}{selection.model}{selection.year ? ` · ${selection.year}` : ""}</strong></span>
  </a>;
}
