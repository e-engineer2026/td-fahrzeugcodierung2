"use client";
import {useEffect,useState} from "react";
export default function DeviceVehicle(){
 const [enabled,setEnabled]=useState(false);
 const [car,setCar]=useState("");
 const [error,setError]=useState(false);
 useEffect(()=>{try{
   const saved=localStorage.getItem("td_last_vehicle");
   setEnabled(!!saved);setCar(sessionStorage.getItem("td_current_vehicle")||saved||"");
 }catch{setError(true)}},[]);
 return <section className="my-4 rounded-xl border p-4"><h2 className="font-bold">Geräteeinstellungen</h2>
 <label className="flex items-center gap-2 py-2"><input type="checkbox" checked={enabled} disabled={!car||error} onChange={e=>{
 try{if(e.target.checked)localStorage.setItem("td_last_vehicle",car);else localStorage.removeItem("td_last_vehicle");setEnabled(e.target.checked)}catch{setError(true)}
 }}/>Fahrzeug auf diesem Gerät merken</label>
 {error?<p>Gerätespeicher nicht verfügbar.</p>:!car?<a className="underline" href="/#fahrzeugauswahl">Zuerst ein Fahrzeug auswählen</a>:null}</section>
}