import { registerHooks } from "node:module";
import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
// This is a build-only script, not a browser or request-time route.
registerHooks({resolve(specifier,context,nextResolve) {
  if(specifier==="server-only")return {url:"data:text/javascript,export%20%7B%7D",shortCircuit:true};
  if(specifier.startsWith(".")&&context.parentURL&&!/\.[cm]?[jt]sx?$/.test(specifier)){
    const target=new URL(specifier+".ts",context.parentURL);
    if(existsSync(fileURLToPath(target)))return nextResolve(target.href,context);
  }
  return nextResolve(specifier,context);
}});
const {adminPriceCatalog} = await import("../app/lib/buildPriceCatalog.ts");
const rows=adminPriceCatalog();
if(rows.length<100)throw Error("Preislisten-Generierung unvollständig");
writeFileSync(new URL("../app/data/livePriceCatalog.generated.json",import.meta.url),JSON.stringify(rows,null,2)+"\n");
console.log("Preispositionen:",rows.length);
