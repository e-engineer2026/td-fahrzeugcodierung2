"use client";
import {useEffect,useState} from "react";
import {Star} from "lucide-react";
type Rating={rating:number;count:number;checkedAt:string};
export default function GoogleRating({href}:{href:string}){
 const [value,setValue]=useState<Rating|null>(null);
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/business-rating",{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(!controller.signal.aborted&&Number.isFinite(data.rating)&&data.rating>=1&&data.rating<=5&&Number.isInteger(data.count)&&data.count>0&&/^\d{4}-\d{2}-\d{2}$/.test(data.checkedAt))setValue(data)}).catch(()=>{});
  return()=>controller.abort();
 },[]);
 const date=value?new Date(value.checkedAt+"T12:00:00Z").toLocaleDateString("de-DE",{timeZone:"Europe/Berlin"}):"";
 const label=value?`Google-Bewertung: ${value.rating.toFixed(1)} von 5 bei ${value.count} Rezensionen, Stand ${date}`:"Google-Bewertungen ansehen";
 return <a href={href} className="td-top-google-rating" target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Star aria-hidden="true"/>{value&&<span><strong>{value.rating.toFixed(1)}</strong></span>}</a>
}
