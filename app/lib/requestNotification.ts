import "server-only";

// Use the existing contact-form delivery provider, but never send customer names,
// contacts, vehicle details or message bodies to it. Read those in the admin area.
export async function notifyNewRequest(reference:string):Promise<boolean>{
 if(process.env.VERCEL_ENV!=="production" || !/^TD-[A-F0-9]{12}$/.test(reference))return false;
 try{
  const response=await fetch("https://formsubmit.co/ajax/info@td-fahrzeugcodierung.de",{
   method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},signal:AbortSignal.timeout(6000),
   body:JSON.stringify({_subject:"TD Fahrzeugcodierung – neue Kundenanfrage "+reference,_template:"table",_captcha:"false",Vorgang:reference,Verwaltung:"https://td-fahrzeugcodierung.de/konto/anfragen-verwaltung"})
  });
  const result=await response.json();
  return response.ok&&String(result.success)==="true";
 }catch{return false}
}
