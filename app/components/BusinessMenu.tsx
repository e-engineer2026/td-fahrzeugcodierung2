"use client";
import {BriefcaseBusiness,ChevronDown} from "lucide-react";
import {useRef} from "react";

export default function BusinessMenu(){
  const menu=useRef<HTMLDetailsElement>(null);
  return <details className="td-business" ref={menu}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open=false}}
    onKeyDown={e=>{if(e.key==="Escape" && menu.current){menu.current.open=false;menu.current.querySelector("summary")?.focus()}}}>
    <summary><BriefcaseBusiness size={16}/>Unternehmenspartner<ChevronDown size={14}/></summary>
    <div>
      <a href="/partner/werkstatt">Werkstätten</a>
      <a href="/partner/autohaendler">Autohändler</a>
      <a href="/partner/geschaeftskunden">Geschäftskunden</a>
      <a href="/partner/login">Partner-Login</a>
    </div>
  </details>
}
