"use client";
import { useSyncExternalStore } from "react";
import type { PriceMap } from "./livePriceKeys";

type State = { prices: PriceMap | null; error: boolean };
const initial:State={prices:null,error:false};
let state:State=initial;
let controller:AbortController|undefined;
let timer:ReturnType<typeof setInterval>|undefined;
const listeners=new Set<()=>void>();
function publish(next:State){
  if(state.error===next.error&&JSON.stringify(state.prices)===JSON.stringify(next.prices))return;
  state=next;
  listeners.forEach(listener=>listener());
}
async function refresh(){
  controller?.abort();
  const current=new AbortController();controller=current;
  try {
    const response=await fetch("/api/service-prices",{cache:"no-store",signal:current.signal});
    if(!response.ok)throw new Error("prices unavailable");
    const data=await response.json();
    if(!data.prices||typeof data.prices!=="object"||Array.isArray(data.prices))throw new Error("wrong response");
    if(listeners.size&&!current.signal.aborted)publish({prices:data.prices,error:false});
  }catch{
    if(listeners.size&&!current.signal.aborted)publish({prices:null,error:true});
  }
}
function subscribe(listener:()=>void){
  listeners.add(listener);
  if(listeners.size===1){
    void refresh();
    timer=setInterval(refresh,30000);
    window.addEventListener("focus",refresh);
  }
  return ()=>{
    listeners.delete(listener);
    if(!listeners.size){
      controller?.abort();
      if(timer!==undefined)clearInterval(timer);
      timer=undefined;
      window.removeEventListener("focus",refresh);
      state=initial;
    }
  };
}
export function useLivePrices(): State {
  return useSyncExternalStore(subscribe,()=>state,()=>initial);
}
