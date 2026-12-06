import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("Golf Plus 5M catalog records retain years 2005 through 2014",()=>{
 for(const path of ["app/data/catalog2.ts","app/data/catalog3.ts"]){const source=read(path);const match=source.match(/model:"Golf Plus 5M",startYear:(\d+),endYear:(\d+)/);assert.ok(match,path);assert.equal(Number(match[1]),2005);assert.equal(Number(match[2]),2014);assert.ok(Number(match[1])<=2010&&Number(match[2])>=2010);}
});
test("consent settings are in normal flow before the mobile bar spacer",()=>{const layout=read("app/layout.tsx");const analytics=read("app/components/GoogleAnalytics.tsx");assert.ok(layout.indexOf("<GoogleAnalytics />")<layout.indexOf("<MobileContactBar />"));assert.match(analytics,/className="td-analytics-footer"/);assert.match(analytics,/className="td-analytics-panel/);assert.doesNotMatch(analytics,/fixed bottom-20 left-3/);assert.match(analytics,/saveChoice\("denied"\)/);assert.match(analytics,/saveChoice\("granted"\)/);});
