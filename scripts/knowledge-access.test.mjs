import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("public FAQ and account routes stay separate",()=>{
 const page=read("app/wissenswertes/page.tsx");
 assert.doesNotMatch(page,/await auth|redirect\(|Exklusiver Bereich/);
 assert.match(page,/Wie buche ich einen Termin/);
 assert.match(read("app/konto/wissenswertes/page.tsx"),/redirect\("\/wissenswertes"\)/);
 assert.ok(read("proxy.ts").includes("/konto/:path*"));
 for(const path of ["app/page.tsx","app/components/HomeMenu.tsx"]) assert.ok(read(path).includes('href="/wissenswertes"'));
});
test("request copy requires personal confirmation",()=>{
 assert.doesNotMatch(read("app/components/ConfiguratorLiveActions.tsx"),/Deine Terminanfrage wird persönlich geprüft und bestätigt/);
 assert.match(read("app/components/ConfiguratorLiveActions.tsx"),/Erst die persönliche Bestätigung/);
 assert.match(read("app/components/ContactBox.tsx"),/Anfrage persönlich/);
});
