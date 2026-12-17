import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {combineAppointmentSlots} from "../app/lib/combinedAppointments.ts";
const now=Date.parse("2026-12-06T00:00:00Z");
test("appointments for both modes appear once, in chronological order",()=>{
 const a="2026-12-07T16:00:00+01:00",b="2026-12-07T17:00:00+01:00",c="2026-12-07T18:00:00+01:00";
 assert.deepEqual(combineAppointmentSlots({onsite:[b,a,a],remote:[new Date(a).toISOString(),c]},now),[{time:Date.parse(a),modes:["onsite","remote"]},{time:Date.parse(b),modes:["onsite"]},{time:Date.parse(c),modes:["remote"]}]);
});
test("missing API data never creates a slot; invalid and expired times are ignored",()=>{
 assert.deepEqual(combineAppointmentSlots({onsite:null,remote:["invalid","2026-12-05T00:00:00Z"]},now),[]);
 const time="2026-12-07T10:00:00Z";
 assert.deepEqual(combineAppointmentSlots({onsite:null,remote:[time]},now),[{time:Date.parse(time),modes:["remote"]}]);
});
test("public appointments list does not expose direct Cal.com booking links without a service",()=>{
 const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
 const ui=read("app/components/UpcomingAppointments.tsx"),booking=read("app/components/BookingConfigurator.tsx");
 assert.doesNotMatch(ui,/https:\/\/cal\.com/);
 assert.ok(ui.includes('canBook&&<a href="#termin-zahlung"')); 
 assert.doesNotMatch(ui,/Zuerst Leistung auswählen/);
 assert.ok(booking.includes('const calUrl = bookingDisabled ? ""'));
});

test("mobile booking menu includes retrofit selection and hides timezone note",()=>{
 const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
 const mobile=read("app/components/MobileContactBar.tsx");
 assert.match(mobile,/Termin für Nachrüstungen/);
 assert.ok(mobile.includes('hasRetrofitSelection ? "#termin-zahlung" : "/#nachruestungen"'));
 assert.ok(mobile.includes('Boolean(calUrl) && codings.some(name => name.startsWith("Nachrüstung: "))'));
 assert.match(read("app/components/HomeVehicleFinder.tsx"),/ready \? "nachruestungen" : "fahrzeugauswahl"/);
 assert.doesNotMatch(read("app/components/UpcomingAppointments.tsx"),/Zeitzone Deutschland/);
});

test("the appointments section offers an actionable path before and after selection",()=>{
 const ui=readFileSync(new URL("../app/components/UpcomingAppointments.tsx",import.meta.url),"utf8");
 const embed=readFileSync(new URL("../app/components/BookingEmbed.tsx",import.meta.url),"utf8");
 assert.match(ui,/href="#fahrzeugauswahl"/);
 assert.match(ui,/if\(openSelectedBooking\(\)\)event\.preventDefault\(\)/);
 assert.match(embed,/booking_calendar_/);
 assert.match(embed,/reportCalendar\("failed", "timeout"\)/);
 assert.match(embed,/externalUrl\.searchParams\.set\("metadata\[td_source\]", "website"\)/);
});
