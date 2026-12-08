import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseRequest,parseAdminUpdate,customerProjection,canShareOffer,publicOfferHtml} from "../app/lib/customerRequestModel.ts";

const valid={name:"Testkunde",email:"test@example.invalid",phone:"",vehicle:"Golf 7",year:"2017",services:["Spiegelanklappen"],message:"",mode:"onsite",consent:true,idempotencyKey:"6274cf3a-a205-4126-965e-8524bc26206c",estimateCents:2500};
const update={version:1,status:"angebot",feasibility:"machbar",paymentStatus:"offen",offerCents:2500,offerLines:"Software-Anpassung",customerNote:"",internalNote:"",appointmentAt:null};
const row={id:valid.idempotencyKey,reference:"TD-TEST",name:"SECRET NAME",email:"SECRET EMAIL",phone:"SECRET PHONE",vehicle:"Golf 7",year:"2017",mode:"onsite",services:["Spiegelanklappen"],message:"SECRET MESSAGE",estimate_cents:2500,status:"angebot",feasibility:"machbar",payment_status:"offen",offer_cents:2500,offer_lines:"Spiegelanklappen",customer_note:"PRIVATE NOTE",internal_note:"INTERNAL",clerk_user_id:"CLERK_SECRET",customer_reply:"PRIVATE REPLY",appointment_at:null,version:1,created_at:"2026-12-08T12:00:00Z",updated_at:"2026-12-08T12:00:00Z",expires_at:"2027-01-07T12:00:00Z"};
test("intake requires consent, contact, vehicle and services; ignores privileged fields",()=>{
 assert.deepEqual(parseRequest({...valid,status:"abgeschlossen",offerCents:1,clerk_user_id:"attacker"}),valid);
 for(const change of [{consent:false},{name:""},{email:"",phone:""},{email:"not-an-email"},{vehicle:""},{year:"1800"},{idempotencyKey:"bad"},{services:[],message:""}])assert.throws(()=>parseRequest({...valid,...change}));
 assert.equal(parseRequest({...valid,services:["A","A"],estimateCents:-10}).services.length,1);
 assert.equal(parseRequest({...valid,estimateCents:1.2}).estimateCents,null);
});
test("offers and appointments need explicit personal approval and valid amounts",()=>{
 assert.equal(parseAdminUpdate(update).offerCents,2500);
 for(const change of [{feasibility:"offen"},{feasibility:"nicht_machbar"},{offerCents:0},{offerCents:null},{offerCents:-1},{offerLines:""},{version:0},{paymentStatus:"auto-paid"},{status:"termin",appointmentAt:null}])assert.throws(()=>parseAdminUpdate({...update,...change}));
 assert.throws(()=>parseAdminUpdate({...update,appointmentAt:"2026-12-12T10:00"}));
 assert.equal(parseAdminUpdate({...update,status:"termin",appointmentAt:"2026-12-12T10:00:00+01:00"}).appointmentAt,"2026-12-12T09:00:00.000Z");
 assert.equal(parseAdminUpdate({...update,status:"neu",feasibility:"offen",offerCents:null,offerLines:""}).offerCents,null);
});
test("customer projection never returns internal notes or Clerk IDs",()=>{
 const publicRow=customerProjection(row);
 assert.equal("internal_note" in publicRow,false);assert.equal("clerk_user_id" in publicRow,false);assert.equal("idempotency_key" in publicRow,false);
 assert.equal(canShareOffer(publicRow),true);
 assert.equal(canShareOffer({...publicRow,status:"neu"}),false);
 assert.equal(canShareOffer({...publicRow,feasibility:"offen"}),false);
});
test("shared offer is contact-free, HTML-escaped and contains no account or payment data",()=>{
 const html=publicOfferHtml({...row,vehicle:'<script>alert("XSS")</script>',offer_lines:'<img src=x onerror=alert(1)>'});
 for(const secret of [row.name,row.email,row.phone,row.message,row.customer_note,row.internal_note,row.clerk_user_id,row.customer_reply])assert.equal(html.includes(secret),false);
 assert.equal(html.includes("<script>"),false);assert.equal(html.includes("<img"),false);
 assert.ok(html.includes("&lt;script&gt;"));assert.ok(html.includes("25,00"));assert.ok(html.includes("noindex,nofollow,noarchive"));
});
test("API authorization, ownership, stale-edit checks and capability expiry remain explicit",()=>{
 const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
 const intake=read("app/api/customer-requests/route.ts");
 assert.match(intake,/clerk_user_id=\$\{userId\}/);assert.match(intake,/await isGuideAdmin\(\)/);assert.match(intake,/ON CONFLICT\(idempotency_key\) DO NOTHING/);assert.match(intake,/allowRequest\(request\)/);
 const edit=read("app/api/customer-requests/[id]/route.ts");assert.match(edit,/AND version=\$\{v.version\}/);assert.match(edit,/clerk_user_id=\$\{userId\}/);assert.match(edit,/sameOrigin\(request\)/);
 const share=read("app/api/customer-requests/[id]/share/route.ts");assert.match(share,/randomBytes\(32\)/);assert.match(share,/tokenHash\(token\)/);assert.match(share,/clerk_user_id=\$\{userId\}/);
 const offer=read("app/angebot/[token]/route.ts");assert.match(offer,/expires_at>now\(\)/);assert.match(offer,/l.version=r.version/);assert.match(offer,/frame-ancestors 'none'/);
 assert.match(read("proxy.ts"),/\/api\/customer-requests\/:path\*/);
});
