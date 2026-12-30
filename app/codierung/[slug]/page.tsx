import {notFound} from "next/navigation";
import SeoServicePage from "../../components/SeoServicePage";
import {searchServices,remoteKey} from "../../lib/searchServices";
import {seoVehicles,vehiclePath,vehicleBrandSlug,vehicleModelSlug} from "../../lib/vehicleSeo";

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return searchServices.map(({slug})=>({slug}));}
async function resolvePage(props:Props){
 const {slug}=await props.params;
 return searchServices.find(item=>item.slug===slug) ?? notFound();
}
export async function generateMetadata(props:Props){
 const s=await resolvePage(props);
 const url="https://td-fahrzeugcodierung.de/codierung/"+s.slug;
 return {title:{absolute:s.title+" | TD"},description:s.intro,alternates:{canonical:url},openGraph:{title:s.title,description:s.intro,url}};
}
export default async function Page(props:Props){
 const s=await resolvePage(props);
 const models=seoVehicles.filter(v=>!v.diagnosticsOnly && remoteKey(vehicleBrandSlug(v),vehicleModelSlug(v))===s.brand);
 const schema={"@context":"https://schema.org","@type":"Service",name:s.title,description:s.intro,url:"https://td-fahrzeugcodierung.de/codierung/"+s.slug,provider:{"@id":"https://td-fahrzeugcodierung.de/#business"},areaServed:s.brand?"Deutschland":"Leipzig"};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
 <SeoServicePage eyebrow={s.brand?"Deutschlandweit per Remote":"Leipzig-Süd"} title={s.title} intro={s.intro}
 benefits={s.brand?["Windows-PC oder Laptop","Kompatibles Diagnoseinterface am Fahrzeug","Stabiles Internet und abgestimmte Fernzugriffssoftware"]:["Fahrzeug und Baujahr wählen","Ausstattung abgleichen","Termin in Leipzig-Süd buchen"]}
 detailsTitle="So bereitest du den Termin vor" details={[s.detail,s.brand?"Stimme Interface und Spannungsversorgung vorab ab. Für Einbau, Messungen oder Kalibrierung kann ein Termin vor Ort erforderlich sein.":"Wähle die Funktion im Fahrzeugkonfigurator aus. Bei abweichender Ausstattung kannst du vor der Buchung die Fahrzeugdaten senden."]}
 modelsTitle="Modell auswählen" modelLinks={models.map(v=>({href:vehiclePath(v),label:v.model}))}
 faq={[{question:s.question,answer:s.answer},{question:"Wo finde ich den Preis für mein Fahrzeug?",answer:"Wähle im Konfigurator Marke, Modell und Baujahr. Die verfügbaren Leistungen stehen dort mit Einzelpreisen. Der Warenkorb zeigt den Gesamtpreis."}]}
 relatedLinks={[{href:"/fahrzeuge",label:"Alle Fahrzeugmodelle"},{href:s.brand?"/remote-fahrzeugcodierung":"/fahrzeugcodierung-leipzig",label:s.brand?"Remote-Ablauf":"Codierung in Leipzig"}]}/></>;
}
