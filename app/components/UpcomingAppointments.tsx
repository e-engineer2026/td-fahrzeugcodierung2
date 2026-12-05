"use client";
import {useEffect,useState} from "react";
import {CalendarDays} from "lucide-react";
type Slots={onsite:string[]|null;remote:string[]|null};
const base="https://cal.com/timo-drechsler-lej6jm/";
const formatter=new Intl.DateTimeFormat("de-DE",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Berlin"});
export default function UpcomingAppointments(){
 const [slots,setSlots]=useState<Slots|null>(null);
 useEffect(()=>{const controller=new AbortController();fetch("/api/availability",{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(setSlots).catch(()=>{if(!controller.signal.aborted)setSlots({onsite:null,remote:null})});return()=>controller.abort()},[]);
 return <section className="td-container td-appointments" aria-label="Nächste freie Termine"><h2><CalendarDays aria-hidden="true"/> Nächste freie Termine</h2><div className="td-appointment-grid">{(["onsite","remote"] as const).map(mode=>{const values=slots?.[mode];const url=base+(mode==="onsite"?"vag-codierung-vor-ort":"remote-codierung");return <div key={mode}><b>{mode==="onsite"?"Vor Ort in Leipzig":"Remote"}</b>{slots===null?<small>Termine werden geladen …</small>:values===null?<small>Live-Termine derzeit nicht abrufbar.</small>:!values?.length?<small>Keine freien Termine in den nächsten 14 Tagen.</small>:<div className="td-appointment-slots">{values.filter(v=>Date.parse(v)>Date.now()).map(value=><a key={value} href={url+"?date="+encodeURIComponent(value)} target="_blank" rel="noopener noreferrer">{formatter.format(new Date(value))} Uhr</a>)}</div>}<a className="td-appointment-all" href={url} target="_blank" rel="noopener noreferrer">Alle Termine ansehen</a></div>})}</div><small>Zeitzone Deutschland. Verfügbarkeit wird bei der Buchung erneut geprüft.</small></section>
}
