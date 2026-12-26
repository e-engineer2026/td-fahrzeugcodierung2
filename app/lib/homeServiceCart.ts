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

export type ServicePanel="none"|"coding"|"retrofit"|"package"|"service";
let panel:ServicePanel="none";
const panelListeners=new Set<()=>void>();
const subscribePanel=(fn:()=>void)=>{panelListeners.add(fn);return()=>{panelListeners.delete(fn)}};
const getPanel=()=>panel;
const serverPanel=():ServicePanel=>"none";
export function selectServicePanel(next:ServicePanel){if(panel!==next){panel=next;panelListeners.forEach(fn=>fn())}}
export function useServicePanel(){return useSyncExternalStore(subscribePanel,getPanel,serverPanel)}
export function panelForHash(hash:string):ServicePanel|null{if(hash==="#service-diagnose")return "service";if(hash==="#pauschalleistungen")return "package";if(hash==="#nachruestungen")return "retrofit";if(hash==="#buchen"||hash==="#konfigurator")return "coding";return null;}
