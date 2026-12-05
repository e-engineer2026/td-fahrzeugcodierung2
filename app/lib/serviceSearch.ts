const groups = [
 ["ahk","anhangerkupplung","anhangervorrichtung","anhangersteuergerat"],
 ["rfk","ruckfahrkamera","heckkamera","rear view"],
 ["gra","tempomat","geschwindigkeitsregelanlage"],
 ["acc","abstandsregelung","abstandstempomat","adaptive cruise","adaptive geschwindigkeitsregelung"],
 ["pdc","einparkhilfe","parksensor"],
 ["pla","parklenkassistent","park assist"],
 ["vze","verkehrszeichenerkennung"],
 ["fla","fernlichtassistent","light assist"],
 ["rdk","rdks","reifendruck","tpms"],
 ["tfl","tagfahrlicht"],
 ["side assist","spurwechsel","blind spot","totwinkel"],
 ["kessy","keyless","komfortschlussel"],
 ["zeigertest","staging","needle sweep"],
 ["ambient","ambientebeleuchtung","ambientelicht"],
 ["spiegel","aussenspiegel","innenspiegel"],
 ["lenkrad","mufu","multifunktionslenkrad"],
 ["heckklappe","easy open","kofferraum"],
];
export const normalizeService = (text:string) => text.toLocaleLowerCase("de").replace(/ß/g,"ss").normalize("NFD").replace(/\p{Diacritic}/gu,"").replace(/[^a-z0-9]+/g," ").trim();
export function serviceMatches(query:string,text:string){
 const q=normalizeService(query), hay=normalizeService(text);
 if(!q||hay.includes(q))return true;
 if(groups.some(group=>group.includes(q)&&group.some(alias=>hay.includes(alias))))return true;
 return q.split(" ").every(term=>hay.includes(term)||groups.some(group=>group.includes(term)&&group.some(alias=>hay.includes(alias))));
}
