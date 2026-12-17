"use client";
import {useEffect,useState} from "react";
import {CalendarDays} from "lucide-react";
import {openSelectedBooking} from "../lib/bookingShortcut";
import {trackAnalytics} from "../lib/analytics";
import {combineAppointmentSlots,type AppointmentSlots} from "../lib/combinedAppointments";
const formatter=new Intl.DateTimeFormat("de-DE",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Berlin"});
export default function UpcomingAppointments(){
 const [slots,setSlots]=useState<AppointmentSlots|null>(null);
 const [canBook,setCanBook]=useState(false);
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/availability",{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(setSlots).catch(()=>{if(!controller.signal.aborted)setSlots({onsite:null,remote:null})});
  const update=()=>{const root=document.getElementById("konfigurator");setCanBook(Boolean(root?.dataset.calUrl&&Number(root.dataset.selectionCount)>0));};
  update();
  const observer=new MutationObserver(update);
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["data-selection-count","data-cal-url"]});
  return()=>{controller.abort();observer.disconnect()};
 },[]);
 const rows=slots?combineAppointmentSlots(slots):[];
 const incomplete=slots&&(slots.onsite===null||slots.remote===null);
 return <section className="td-container td-appointments" aria-label="Nächste freie Termine">
  <h2><CalendarDays aria-hidden="true"/> Nächste freie Termine</h2>
  <div className="td-appointments-combined">
   <b>Vor Ort in Leipzig &amp; Remote</b>
   {slots===null?<small>Termine werden geladen …</small>:rows.length?<ul className="td-appointment-slots">{rows.map(row=><li key={row.time}><strong>{formatter.format(new Date(row.time))} Uhr</strong>{row.modes.length===1&&<span>{row.modes[0]==="onsite"?"Vor Ort":"Remote"}</span>}</li>)}</ul>:<small>{incomplete?"Live-Termine derzeit nicht vollständig abrufbar.":"Keine freien Termine in den nächsten 14 Tagen."}</small>}
   {rows.length>0&&incomplete&&<small>{slots?.onsite===null?"Vor-Ort-Termine":"Remote-Termine"} derzeit nicht abrufbar.</small>}
   {canBook&&<a href="#termin-zahlung" className="td-appointment-all" onClick={event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;if(openSelectedBooking())event.preventDefault();}}>Auswahl direkt buchen</a>}
   {!canBook&&<><a href="#fahrzeugauswahl" className="td-appointment-all" onClick={()=>trackAnalytics("booking_section_click",{source:"available_slots"})}>Leistung auswählen &amp; Termin buchen</a><small>Bei Vor-Ort-Terminen ist keine Vorauszahlung erforderlich.</small></>}
  </div>
 </section>
}
