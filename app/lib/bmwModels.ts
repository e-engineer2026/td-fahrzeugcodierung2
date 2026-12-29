import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Use the same embedded catalogue as the standalone configurator.
const html = readFileSync(join(process.cwd(),"public","bmw-mini.html"),"utf8");
function table<T>(key:string):T[] {
  const block = html.split("const "+key+"=")[1].split("];")[0];
  return JSON.parse(block.replace(/,\s*$/,"")+"]");
}
type Profile = {brand:string;series:string;gen:string;from:number;until:number|null;options:number[];check?:number[]};
export const items = table<[number,string,number,string,string]>("items");
const profiles = table<Profile>("profiles");
export const series = Array.from(new Set(profiles.map(p=>p.series))).map(name=>{
  const rows=profiles.filter(p=>p.series===name);
  const title=rows[0].brand+" "+name;
  const slug=title.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
  return {slug,title,rows,href:"/bmw-mini/"+slug};
});
