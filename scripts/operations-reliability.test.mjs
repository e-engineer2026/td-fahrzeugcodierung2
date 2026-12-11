import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("new customer requests notify once on the server and remain saved if delivery fails",()=>{
 const api=read("app/api/customer-requests/route.ts"),mail=read("app/lib/requestNotification.ts");
 assert.match(api,/if\(rows.length&&!admin\)/);
 assert.match(api,/notificationStatus=await notifyNewRequest/);
 assert.match(api,/ON CONFLICT\(idempotency_key\) DO NOTHING/);
 assert.match(mail,/VERCEL_ENV!=="production"/);
 assert.doesNotMatch(mail,/draft\.|customerEmail|customerPhone/);
 assert.doesNotMatch(read("app/components/ContactBox.tsx"),/formsubmit\.co\/ajax/);
 assert.match(read("app/konto/business-center/page.tsx"),/notification_status IN/);
});
test("availability refresh is cleaned up and does not overlap",()=>{
 const c=read("app/components/UpcomingAppointments.tsx");
 assert.match(c,/setInterval\(refresh,60000\)/);
 assert.match(c,/clearInterval\(interval\)/);
 assert.match(c,/document.hidden\|\|active/);
 assert.match(c,/active\?\.abort\(\)/);
});
test("rating editing requires admin and production with explicit confirmation",()=>{
 const admin=read("app/konto/bewertung/page.tsx");
 assert.match(admin,/if\(!\(await isGuideAdmin\(\)\)\)notFound\(\)/);
 assert.match(admin,/form.get\("verified"\)!=="on"/);
 assert.match(admin,/VERCEL_ENV!=="production"/);
 assert.match(read("app/components/GoogleRating.tsx"),/\/api\/business-rating/);
 assert.doesNotMatch(read("app/page.tsx"),/<strong>5\.0<\/strong>/);
});
