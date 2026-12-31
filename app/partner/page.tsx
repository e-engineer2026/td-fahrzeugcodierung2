import Portal from "./Portal";
export async function generateMetadata({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const query=await searchParams;
  return {
    title:{absolute:"Fahrzeugcodierung für Werkstätten und Autohändler in Leipzig | TD"},
    description:"Diagnose, Codierung und Kaufprüfung in Ihrem Betrieb. Konditionen ansehen und ein kostenloses Kennenlernen in Leipzig vereinbaren.",
    alternates:{canonical:"/partner"},
    robots:{index:!("p" in query),follow:true}
  };
}
export default function Page(){return <Portal/>}
