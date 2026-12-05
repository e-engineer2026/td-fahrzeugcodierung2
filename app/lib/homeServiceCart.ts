"use client";
import {useSyncExternalStore} from "react";
type Cart={key:string;retrofits:readonly string[];query:string};
const empty:Cart={key:"",retrofits:[],query:""};
let current=empty;
const listeners=new Set<()=>void>();
const subscribe=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}};
const get=()=>current;
const server=()=>empty;
const update=(next:Cart)=>{current=next;listeners.forEach(fn=>fn())};
export const serviceVehicleKey=(brand:string,model:string,year:number)=>JSON.stringify([brand,model,year]);
export function setServiceVehicle(key:string){if(current.key!==key)update({key,retrofits:[],query:""})}
export function setServiceQuery(key:string,query:string){if(current.key!==key)setServiceVehicle(key);if(current.query!==query)update({...current,query})}
export function toggleRetrofit(key:string,id:string){if(current.key!==key)setServiceVehicle(key);update({...current,retrofits:current.retrofits.includes(id)?current.retrofits.filter(x=>x!==id):[...current.retrofits,id]})}
export function useServiceCart(key:string){const state=useSyncExternalStore(subscribe,get,server);return state.key===key?state:empty}
