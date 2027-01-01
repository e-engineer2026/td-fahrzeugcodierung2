"use client";

import {useState} from "react";

type Group={title:string; rows:{name:string;price:number}[]};
export default function PrintCodingList({name,groups}:{name:string;groups:Group[]}) {
  const [blocked,setBlocked]=useState(false);
  function printList(){
    const popup=window.open("","_blank");
    setBlocked(!popup);
    if(!popup)return;
    popup.opener=null;
    const doc=popup.document;
    doc.documentElement.lang="de";
    doc.title=name+" – Codierungsliste";
    function add(parent:HTMLElement,tag:string,text=""){
      const el=doc.createElement(tag);
      el.textContent=text;
      parent.appendChild(el);
      return el;
    }
    const meta=doc.createElement("meta");
    meta.name="viewport";
    meta.content="width=device-width, initial-scale=1";
    doc.head.appendChild(meta);
    add(doc.head,"style",`
      body{margin:24px auto;max-width:760px;padding:0 16px;font:15px/1.45 system-ui;color:#12233e}
      header,h2{color:#164ba5;font-weight:700} h1{font-size:1.55em} h2{font-size:1.12em;break-after:avoid}
      table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:5px;border-bottom:1px solid #ccc}
      td:last-child,th:last-child{text-align:right;white-space:nowrap}tr{break-inside:avoid}
      footer{margin-top:20px;overflow-wrap:anywhere}button{padding:12px;border:0;border-radius:8px;background:#164ba5;color:white}
      @page{margin:15mm} @media print{body{margin:0;padding:0;font-size:10pt}button{display:none}}
    `);
    add(doc.body,"header","TD Fahrzeugcodierung · Leipzig-Süd · "+new Date().toLocaleDateString("de-DE"));
    add(doc.body,"h1",name+" – Codierungsliste");
    add(doc.body,"p","Beispiele für unterstützte Ausstattungen. Einzelpreise vor Rabatt. Baujahr, Hardware und Softwarestand entscheiden über die Verfügbarkeit. Bitte die Hinweise im Konfigurator prüfen. Diese Übersicht enthält keine Codieranleitung.");
    add(doc.body,"button","Drucken / als PDF speichern").onclick=()=>popup.print();
    for(const group of groups){
      add(doc.body,"h2",group.title);
      const table=add(doc.body,"table");
      const head=add(add(table,"thead"),"tr");
      add(head,"th","Funktion");add(head,"th","Einzelpreis");
      const body=add(table,"tbody");
      for(const row of group.rows){
        const tr=add(body,"tr");
        add(tr,"td",row.name);
        add(tr,"td",row.price.toLocaleString("de-DE",{style:"currency",currency:"EUR"}));
      }
    }
    const footer=add(doc.body,"footer","Aktuelle Preise und Terminbuchung · ");
    const link=doc.createElement("a");
    link.href=window.location.origin+window.location.pathname;
    link.textContent=link.href;
    footer.appendChild(link);
  }
  return <div className="mt-4"><button type="button" className="rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white" onClick={printList}>Kostenlose PDF-Übersicht öffnen ↗</button>
    <p className="mt-2 text-sm">In der Druckansicht „Als PDF speichern“ wählen. Enthält Funktionen und Einzelpreise. Technische Anleitungen sind separat erhältlich.</p>
    {blocked&&<p role="alert">Bitte erlaube ein neues Fenster für die Druckansicht und versuche es erneut.</p>}</div>;
}
