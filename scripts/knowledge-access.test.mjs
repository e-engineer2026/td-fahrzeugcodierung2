import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("knowledge content is server-gated and excluded from indexing",()=>{
 const page=read("app/konto/wissenswertes/page.tsx");
 assert.match(page,/await auth\(\)/);
 assert.ok(page.indexOf("if (!userId) redirect")<page.indexOf("return <main"));
 assert.match(page,/index: false, follow: false/);
 assert.doesNotMatch(read("app/page.tsx"),/Wie funktioniert der Aktionsrabatt\?/);
 assert.match(read("proxy.ts"),/\/konto\/:path\*/);
 assert.doesNotMatch(read("app/sitemap.ts"),/\/konto\/wissenswertes/);
 assert.match(read("app/components/HomeMenu.tsx"),/\/konto\/wissenswertes/);
});
test("request copy requires personal confirmation",()=>{
 assert.doesNotMatch(read("app/components/ConfiguratorLiveActions.tsx"),/Deine Terminanfrage wird persönlich geprüft und bestätigt/);
 assert.match(read("app/components/ConfiguratorLiveActions.tsx"),/Erst die persönliche Bestätigung/);
 assert.match(read("CALCOM-EINRICHTUNG.md"),/Requires confirmation/);
 assert.match(read("app/components/ContactBox.tsx"),/Anfrage persönlich/);
});
