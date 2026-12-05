// Pauschalangebot betrifft ausschließlich Codierung und Freischaltung.
export const RETROFIT_SFD1_CENTS = 1000;
export const retrofitOffers = [
  {id:"general-ahk",title:"Anhängerkupplung (AHK)",search:"Elektrosatz Anhänger"},
  {id:"general-rfk",title:"Rückfahrkamera (RFK)",search:"Low High Kamera"},
  {id:"general-ambient",title:"Ambientebeleuchtung",search:"Licht Innenraum"},
  {id:"general-gra",title:"Tempomat / GRA",search:"Geschwindigkeitsregelanlage"},
  {id:"general-acc",title:"Adaptive Geschwindigkeitsregelung (ACC)",search:"Abstandsregelung"},
  {id:"general-pdc",title:"Einparkhilfe (PDC)",search:"Parksensoren"},
  {id:"general-lane",title:"Lane Assist",search:"Spurhalteassistent"},
  {id:"general-vze",title:"Verkehrszeichenerkennung",search:"VZE"},
  {id:"general-fla",title:"Fernlichtassistent",search:"FLA Light Assist"},
  {id:"general-side",title:"Spurwechselassistent",search:"Side Assist Blind Spot"},
  {id:"general-infotainment",title:"Infotainment / Smartphone-Integration",search:"CarPlay Android Auto MIB MMI"},
  {id:"general-sound",title:"Soundsystem / Lautsprecher",search:"Audio Verstärker"},
  {id:"general-mirror",title:"Anklappbare Außenspiegel",search:"Spiegel"},
  {id:"general-seat",title:"Sitzheizung",search:"Heizmatten"},
] as const;
export type Protection = "unknown" | "none" | "sfd1" | "sfd2";
export function retrofitTotal(baseCents:number, protection:Protection):number|null {
  if(!Number.isSafeInteger(baseCents)||baseCents<=0||baseCents>10000000) return null;
  if(protection==="none") return baseCents;
  if(protection==="sfd1") return baseCents+RETROFIT_SFD1_CENTS;
  return null;
}
export function retrofitApproval(input:{ protection:Protection; baseCents:number; tested:boolean; hardwareConfirmed:boolean; legalConfirmed:boolean }):boolean {
  return input.tested && input.hardwareConfirmed && input.legalConfirmed && retrofitTotal(input.baseCents,input.protection)!==null;
}
