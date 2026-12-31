export const growthServices = [
 {slug:"gebrauchtwagen-kaufpruefung-leipzig",title:"Gebrauchtwagen-Kaufprüfung Leipzig",price:69,description:"Gebrauchtwagen-Kaufprüfung für VW, Audi, Škoda, SEAT und CUPRA inklusive Auto-Scan, Kilometerstand- und Lackdickenprüfung.",details:["Fehlerspeicher aller erreichbaren Steuergeräte und Diagnoseprotokoll.","Prüfung des Original-Kilometerstands auf Plausibilität anhand verfügbarer Steuergerätedaten und Hinweise auf mögliche Manipulationen. Ein zweifelsfreier Nachweis der tatsächlichen Laufleistung ist nicht immer möglich.","Lackdickenprüfung mit Schichtdickenmessgerät an geeigneten Karosserieflächen zur Erkennung von Hinweisen auf Nachlackierungen und Reparaturen.","Je nach Ausstattung: Messwerte zu Motor, DPF, DSG, Allrad und Assistenzsystemen."],mode:"Vor Ort in Leipzig-Süd"},
 {slug:"mib-radio-software-wiederherstellung",title:"MIB-Radio-Software wiederherstellen",price:69,description:"Wiederherstellung nach fehlgeschlagenem Update. MIB-Generation und Teilenummer vorab prüfen.",details:["Teilenummer, Softwarestand und aktuelles Fehlerbild vorab mitteilen.","Geeignete MIB-Systeme mit erreichbarem Wiederherstellungsmodus können geprüft werden.","Keine Hardware-Reparatur; Erfolg hängt von Systemzustand und kompatibler Software ab."],mode:"Nach technischer Abklärung"},
 {slug:"anhaengerkupplung-codieren-leipzig",title:"Anhängerkupplung codieren Leipzig",price:69,description:"Softwareseitige Inbetriebnahme einer bereits eingebauten Anhängerkupplung.",details:["Passenden Elektrosatz und fachgerechten mechanischen Einbau vorausgesetzt.","Einbindung der Anhängererkennung in unterstützte Steuergeräte und Funktionsprüfung nach Herstellervorgaben.","Kein Hardwareeinbau. SFD1 bei Bedarf zusätzlich 10 €, SFD2 wird nicht angeboten."],mode:"Leipzig-Süd oder Remote nach Eignung"},
 {slug:"fahrzeugdiagnose-leipzig",title:"Fahrzeugdiagnose und Fehlerspeicher",price:39,description:"Fehlerspeicher auslesen und elektronische Fehler an unterstützten VAG-Fahrzeugen eingrenzen.",details:["Auto-Scan der erreichbaren Steuergeräte und Bewertung des Fehlerbilds.","Messwerte nach Bedarf prüfen und sinnvolle weitere Diagnoseschritte besprechen.","Eine elektronische Diagnose ersetzt keine mechanische Untersuchung."],mode:"Vor Ort in Leipzig-Süd"}
] as const;
export const workshopServices = [
 {slug:"service-vim",title:"Video in Motion (VIM)",price:49,description:"Nur bei kompatiblem Infotainmentsystem. Die Teilenummer findest du unter Einstellungen → Systeminformationen. Während der Fahrt ausschließlich für Mitfahrer. Keine Nutzung durch den Fahrer."},
 {slug:"service-reset",title:"Service- und Ölwechselanzeige zurücksetzen",price:15,description:"Nach durchgeführter Wartung oder einem Ölwechsel."},
 {slug:"service-battery",title:"Batterie anlernen",price:35,description:"Neue 12-V-Batterie registrieren. Kapazität und Batterietyp passen wir an, sofern das Fahrzeug dies unterstützt. Nur bei erforderlichem Anlernen."},
 {slug:"service-ecu",title:"Steuergeräteinformationen auslesen",price:15,description:"Teilenummern und Softwarestände ermitteln."},
 {slug:"service-obd",title:"Abgasbereitschaft prüfen (OBD)",price:19,description:"Bereitschaft der Abgasüberwachung auslesen. Ersetzt keine AU."},
 {slug:"service-acceleration",title:"Beschleunigung messen",price:25,description:"Zeitmessung auf geeigneter abgesperrter Strecke."},
 {slug:"service-dyno",title:"Digitale Leistungsmessung (Dyno)",price:25,description:"Leistung aus Fahrdaten auf abgesperrter Strecke schätzen. Kein Prüfstandsprotokoll."},
 {slug:"service-fault",title:"Fehlerspeicher auslesen und löschen",price:25,description:"Gespeicherte Fehler anzeigen und nach Rücksprache löschen. Für die Ursachenanalyse bitte Fahrzeugdiagnose wählen."}
] as const;
export const bookablePackages = [...growthServices,...workshopServices];
export const inspectionPrice = growthServices[0].price;
export const serviceHref=(slug:string)=>"/leistungen/"+slug;
export const partnerHref="/partner/werkstatt";
export function serviceWhatsApp(title:string){return "https://wa.me/4915563047044?text="+encodeURIComponent("Hallo, ich interessiere mich für "+title+". Fahrzeug / Baujahr: ");}

// Fixed-price packages are not subject to the coding discount ladder.
export function packageAvailable(slug:string,mode:"onsite"|"remote"){return mode==="onsite"||slug==="anhaengerkupplung-codieren-leipzig";}
export function packageConflicts(slug:string,names:readonly string[]){
 if (["service-fault", "fahrzeugdiagnose-leipzig", "gebrauchtwagen-kaufpruefung-leipzig"].includes(slug)
     && names.some(n => /^(Fehlerdiagnose Steuergeräte|Gebrauchtwagen-Kaufprüfung|Fahrzeugdiagnose und Fehlerspeicher|Fehlerspeicher auslesen und löschen)/i.test(n))) return true;
 if(slug==="service-vim")return names.some(n=>/video in motion|\bvim\b|videofreischaltung/i.test(n));
 if(slug==="service-battery")return names.some(n=>/batterie.*(anlern|registr|anpass)/i.test(n));
 if(slug==="service-reset")return names.some(n=>/(service|ölwechsel).*(reset|zurücksetz)/i.test(n));
 if(slug==="service-fault")return names.some(n=>/fehlerspeicher|fahrzeugdiagnose|komplettdiagnose/i.test(n));
 return slug==="anhaengerkupplung-codieren-leipzig"?names.some(n=>/anhängerkupplung|anhängervorrichtung|\bahk\b/i.test(n)):slug==="fahrzeugdiagnose-leipzig"?names.some(n=>/^(?:fahrzeugdiagnose|steuergeräte.diagnose|komplettdiagnose|fehlerspeicher auslesen)(?:\s|$)/i.test(n)):false;}
export function packageDiscountTotals(codingAndRetrofit:number,packages:number,rate:number){const subtotal=codingAndRetrofit+packages;const discount=Math.round(codingAndRetrofit*rate*100)/100;return {subtotal,discount,total:Math.round((subtotal-discount)*100)/100};}

/** Page-specific search snippets and useful preparation information, separate from booking data. */
export const serviceSeo = {
  "gebrauchtwagen-kaufpruefung-leipzig": {
    title: `Gebrauchtwagencheck Leipzig – Kaufprüfung für ${inspectionPrice} €`,
    description: `Gebrauchtwagencheck in Leipzig-Süd für ${inspectionPrice} € mit Fehlerspeicher, Kilometerstand-Check und Lackdickenmessung für VW, Audi, Škoda, SEAT und CUPRA.`,
    heading: "Vor dem Gebrauchtwagenkauf gezielt prüfen lassen",
    guidance: "Bei Fahrzeugen von VW, Audi, Škoda, SEAT und CUPRA können gespeicherte Fehler und auffällige Messwerte zusätzliche Hinweise für die Kaufentscheidung liefern. Bringe das Fahrzeug nach Absprache mit dem Verkäufer zum Termin. Die Ergebnisse dienen als Grundlage für deine Entscheidung und gegebenenfalls weitere Untersuchungen.",
    article: "gebrauchtwagen-elektronische-kaufpruefung",
    articleLabel: "Ratgeber: Was zeigt eine elektronische Kaufprüfung?"
  },
  "mib-radio-software-wiederherstellung": {
    title: "MIB-Radio Software wiederherstellen – 69 €",
    description: "VAG-MIB-Radio hängt nach einem Update? Software-Wiederherstellung geeigneter Infotainmentsysteme für 69 € nach technischer Prüfung anfragen.",
    heading: "Bei Updatefehlern des Infotainments",
    guidance: "Notiere vor der Anfrage die Teilenummer, den Softwarestand und die sichtbare Fehlermeldung. Auch Fotos vom Bildschirm und Angaben zum vorausgegangenen Update helfen bei der Einschätzung. Ob eine Wiederherstellung möglich ist, wird anhand des konkreten Geräts geprüft.",
    article: "mib2-software-update-fehler",
    articleLabel: "Ratgeber: MIB2-Updatefehler und benötigte Angaben"
  },
  "anhaengerkupplung-codieren-leipzig": {
    title: "Anhängerkupplung codieren Leipzig – 69 €",
    description: "Nachgerüstete Anhängerkupplung bei geeigneten VAG-Fahrzeugen für 69 € codieren lassen. Vor Ort in Leipzig-Süd oder Remote nach Eignung.",
    heading: "Software-Inbetriebnahme nach der AHK-Nachrüstung",
    guidance: "Nach der Montage einer Anhängerkupplung mit passendem Elektrosatz können je nach Fahrzeug Anpassungen an mehreren Steuergeräten nötig sein. Gib bei der Anfrage Fahrzeugmodell, Baujahr und Hersteller beziehungsweise Teilenummer des verbauten Elektrosatzes an. Für SFD1 gilt bei Bedarf der angegebene Aufpreis.",
    article: "anhaengerkupplung-nachruesten-codieren",
    articleLabel: "Ratgeber: Warum die AHK-Codierung wichtig ist"
  },
  "fahrzeugdiagnose-leipzig": {
    title: "Fahrzeugdiagnose Leipzig – 39 €",
    description: "Fehlerspeicher bei VW, Audi, Škoda, SEAT und CUPRA in Leipzig-Süd auslesen und bewerten lassen. Elektronische Fahrzeugdiagnose für 39 € buchen.",
    heading: "Fehler eingrenzen statt auf Verdacht Teile tauschen",
    guidance: "Bei Warnmeldungen, sporadischen Störungen oder unklaren Elektronikproblemen hilft ein fahrzeugbezogener Auto-Scan bei der Wahl der nächsten Diagnoseschritte. Beschreibe, wann das Problem auftritt, welche Meldungen angezeigt werden und welche Arbeiten bereits durchgeführt wurden.",
    article: "fehlerspeicher-auslesen-leipzig",
    articleLabel: "Fehlerspeicher auslesen lassen – Ablauf und Vorbereitung"
  },
} satisfies Record<(typeof growthServices)[number]["slug"], {title:string;description:string;heading:string;guidance:string;article:string;articleLabel:string}>;
