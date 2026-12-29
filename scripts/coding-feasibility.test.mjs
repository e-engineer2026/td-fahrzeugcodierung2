import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = fileURLToPath(new URL('../', import.meta.url));
const cache = new Map();
// Exercise the real production modules, including catalog composition and curation.
function loadTs(file) {
  file = path.resolve(root, file);
  if (!path.extname(file)) file += '.ts';
  if (cache.has(file)) return cache.get(file).exports;
  const moduleRecord = { exports: {} }; cache.set(file, moduleRecord);
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  const localRequire = (specifier) => specifier.startsWith('.') ? loadTs(path.resolve(path.dirname(file), specifier)) : require(specifier);
  vm.compileFunction(source, ['require', 'module', 'exports'], { filename: file })(localRequire, moduleRecord, moduleRecord.exports);
  return moduleRecord.exports;
}
const { vehicles } = loadTs('app/data/catalog');
const { vehicleSpecificCodings, needsProtectionReview, yearAllowed } = loadTs('app/lib/vehicleCodings');
const { curateCodingEntries, mergePrerequisites } = loadTs('app/lib/codingDisplay');
const entriesFor = (model, year) => {
  const vehicle = vehicles.find((v) => v.model === model); assert.ok(vehicle);
  return vehicleSpecificCodings(vehicle, year, Boolean(vehicle.sfd1From && year >= vehicle.sfd1From && year < 2024), needsProtectionReview(year, vehicle));
};

test('all catalog model/year combinations enforce the final year and protection restrictions', () => {
  let combinations = 0;
  for (const vehicle of vehicles) for (let year = vehicle.startYear; year <= vehicle.endYear; year++) {
    const entries = vehicleSpecificCodings(vehicle, year, Boolean(vehicle.sfd1From && year >= vehicle.sfd1From && year < 2024), false);
    combinations++;
    if (year >= 2024) {
      const { sfd2Profile } = loadTs("app/lib/sfd2Codings");
      const profile = sfd2Profile(vehicle.brand, vehicle.model, year);
      assert.equal(needsProtectionReview(year, vehicle), !profile);
      assert.deepEqual(entries.flatMap(e=>e.included?.map(i=>i.id)??[e.id]).sort(), (profile?.options ?? []).map(id=>"vehicle-sfd2-"+id).sort(), `${vehicle.model} ${year}`);
    }
    for (const entry of entries) assert.ok(yearAllowed(entry.name, year), `${vehicle.model} ${year}: ${entry.name}`);
    assert.equal(new Set(entries.map((e) => e.id)).size, entries.length, `${vehicle.model}: duplicate offer IDs`);
    const { codingNameKey } = loadTs("app/lib/codingListCleanup");
    assert.equal(new Set(entries.map(e=>codingNameKey(e.name))).size, entries.length, `${vehicle.model} ${year}: duplicate display names`);
  }
  assert.ok(combinations > 700);
});

test('an unmarked 2024 Audi needs review without claiming SFD2 was detected', () => {
  assert.equal(needsProtectionReview(2024), true);
  assert.deepEqual(entriesFor('Q3 F3', 2024), []);
  assert.equal(needsProtectionReview(2023), false);
});

test('MQB-evo assistant entries do not leak to ordinary MQB and SFD1 activations do not return from platform lists', () => {
  assert.ok(!entriesFor('Polo AW', 2022).some((e) => /bis 2023/.test(e.name)));
  assert.ok(!entriesFor('Golf 8 (CD)', 2022).some((e) => /Fernlichtassistent freischalten/.test(e.name)));
  assert.ok(!entriesFor('Octavia 3 5E', 2015).some((e) => /Emergency Assist|Traffic Jam Assist|Trailer Assist/.test(e.name)));
});

test('camera software, licensing, navigation and Travel Assist prerequisites survive grouping', () => {
  const adaptive = entriesFor('Golf 8 (CD)', 2022).find((e) => /Adaptive Spurführung/.test(e.name));
  assert.ok(adaptive?.reviewOnly); assert.match(adaptive.requirements, /Travel Assist ab Werk/);
  const vze = entriesFor('Golf 7 (5G)', 2018).filter((e) => /Verkehrszeichenerkennung.*(?:freischalt|aktivier)/i.test(e.name));
  assert.equal(vze.length, 1); assert.equal(vze[0].price, 49);
  assert.ok(vze[0].reviewOnly); assert.match(vze[0].hardware, /Navigation/); assert.match(vze[0].hardware, /FEC.*SWaP|SWaP\/FEC/);
  const maps = entriesFor('Golf 7 (5G)', 2018).find((e) => /Smartphone-Navigation/.test(e.name));
  assert.match(maps.requirements, /MU1102|MU1367/);
  const rain = entriesFor('Golf 7 (5G)', 2018).find((e) => /Regenschließen/.test(e.name));
  assert.match(rain.hardware, /Sensor|sensor/); assert.match(rain.hardware, /Softwarestand/);
});

test('Apple-only wireless evidence never creates Android support and keeps wired/licensing prerequisites', () => {
  const apple = curateCodingEntries([{ id: 'apple', name: 'Wireless CarPlay aktivieren', price: 35, uiGroup: 'Infotainment', source: 'vehicle', requirements: 'Nur Software P2470 oder höher.' }]);
  assert.equal(apple.length, 1); assert.equal(apple[0].name, 'Apple CarPlay Wireless aktivieren');
  assert.ok(apple[0].reviewOnly); assert.match(apple[0].hardware, /bereits per USB/); assert.match(apple[0].requirements, /P2470/);
  const both = curateCodingEntries([{ id: 'both', name: 'Wireless CarPlay / Android Auto aktivieren', price: 35, uiGroup: 'Infotainment', source: 'vehicle' }]);
  assert.deepEqual(both.map((e) => e.name).sort(), ['Android Auto Wireless aktivieren', 'Apple CarPlay Wireless aktivieren']);
  assert.ok(both.every((e) => e.reviewOnly));
});

test('grouping preserves restrictions from every matching source', () => {
  const entries = curateCodingEntries([
    { id: 'first', name: 'Lane Assist aktivieren', price: 49, uiGroup: 'Assistenz', source: 'vehicle', hardware: 'Kamera A erforderlich.', requirements: 'Nur Software X.', interfaceInfo: 'VCDS nach Prüfung.' },
    { id: 'second', name: 'Lane Assist freischalten', price: 49, uiGroup: 'Assistenz', source: 'platform', hardware: 'Lenkungssteuergerät B erforderlich.', requirements: 'Kalibrierung erforderlich.' },
  ]);
  const lane = entries.find((e) => /Lane Assist – Freischaltung/.test(e.name));
  assert.match(lane.hardware, /Kamera A/); assert.match(lane.hardware, /Lenkungssteuergerät B/);
  assert.match(lane.requirements, /Software X/); assert.match(lane.requirements, /Kalibrierung/);
  assert.match(lane.interfaceInfo, /VCDS/); assert.equal(lane.reviewOnly, true);
});

test('ordinary supported comfort offers remain bookable', () => {
  const entries = entriesFor('Golf 7 (5G)', 2018);
  assert.ok(entries.some((e) => /Komfortblinken/.test(e.name) && !e.reviewOnly));
  assert.ok(entries.some((e) => /Auto-Lock/.test(e.name) && !e.reviewOnly));
  assert.ok(entries.some((e) => /Tagfahrlicht mit Heckleuchten/.test(e.name) && !e.reviewOnly));
});


test('repeated evidence stays readable without dropping specific restrictions', () => {
  assert.equal(mergePrerequisites('Kamera erforderlich. Software X nötig.', 'Kamera erforderlich.'), 'Kamera erforderlich. Software X nötig.');
});

test('restore matching MQB platform references as visible but unbookable until model check', () => {
  const entries = entriesFor('Golf 7 (5G)', 2018);
  // A previous undefined duplicate key reduced this vehicle from dozens of offers to just five.
  assert.ok(entries.length >= 40, `Golf 7 list unexpectedly reduced to ${entries.length} entries`);
  const restored = entries.filter((entry) => entry.source === 'platform' && entry.reviewOnly);
  assert.ok(restored.length >= 1, 'platform references should no longer all disappear');
  for (const entry of restored) {
    assert.match(entry.requirements ?? '', /Vor Auftrag|Plattformreferenz|Erst nach Bestätigung|Fahrzeugausstattung/);
    assert.ok(entry.price > 0, entry.name);
  }
  assert.ok(entries.some((entry) => /Komfortblinken/.test(entry.name) && !entry.reviewOnly));
});

test('restored platform functions cannot bypass protection or year checks', () => {
  assert.ok(entriesFor('Golf 8 (CD)', 2024).every(e=>e.source==='vehicle'));
  assert.ok(!entriesFor('Octavia 3 5E', 2015).some((entry) => /Emergency Assist|Traffic Jam Assist|Trailer Assist/.test(entry.name)));
  assert.ok(!entriesFor('Polo AW', 2022).some((entry) => /MQB.evo|bis 2023/.test(entry.name)));
});

test("specific evidence does not create a second generic service",()=>{
  const example = (name, uiGroup) => ({id:"sample",name,uiGroup,price:20,source:"vehicle"});
  for(const [name,group] of [
    ["Schiebedach - Komfortöffnen via Fernbedienung","Komfort"],
    ["Coming Home/Leaving Home via Nebelscheinwerfer","Licht"],
    ["Ambientebeleuchtung (mehrfarbig) - Aktivierung/Freischaltung","Licht"],
    ["Spurhalteassistent / Spurverlassenwarnung – Einschaltzustand anpassen","Assistenz"],
    ["US-Tagfahrlicht oder Standlicht - Aufhebung der Dimmung beim Blinken","Licht"],
  ]) assert.equal(curateCodingEntries([example(name,group)]).length,1,name);
});

test("Golf 7: one VZE activation at the approved model-specific price across all model years",()=>{
 const vehicle=vehicles.find(v=>v.model==="Golf 7 (5G)");
 for(let year=vehicle.startYear;year<=vehicle.endYear;year++){
   const offers=entriesFor(vehicle.model,year).filter(e=>/Verkehrszeichenerkennung.*(?:freischalt|aktivier)/i.test(e.name));
   assert.equal(offers.length,1,`Golf 7 ${year}`);
   assert.equal(offers[0].price,49);
   assert.ok(offers[0].reviewOnly);
 }
 const {selectedGolf7OfferKey}=loadTs("app/data/selectedGolf7Offers");
 assert.equal(selectedGolf7OfferKey("Verkehrszeichenerkennung – Aufhebungszeichen anzeigen"),undefined);
 assert.equal(selectedGolf7OfferKey("Verkehrszeichenerkennung deaktivieren"),undefined);
});

test('SFD2 offers are directly bookable only within each variant and year range', () => {
  const { sfd2Profiles, sfd2Profile, sfd2Options } = loadTs('app/lib/sfd2Codings');
  const { sfdDatesForVehicle } = loadTs('app/lib/sfdProtection');
  const keys = new Set();
  for (const p of sfd2Profiles) {
    const vehicle = vehicles.find(v => v.brand === p.brand && v.model === p.model);
    assert.ok(vehicle && !vehicle.diagnosticsOnly, p.model);
    const date = sfdDatesForVehicle({vehicleBrand:p.brand,vehicleModel:p.model}).sfd2;
    assert.ok(date && (Number(date.slice(-4)) <= p.from || (p.from===2024 && p.variant.includes("Facelift") && Number(date.slice(-4))===2025)), p.model);
    assert.ok(vehicle.startYear <= p.from && p.from <= p.until && p.until <= vehicle.endYear, p.model);
    assert.ok(p.options.length && new Set(p.options).size === p.options.length);
    assert.ok(p.options.every(id => sfd2Options[id]?.price > 0));
    for (let year = p.from; year <= p.until; year++) {
      const key = [p.brand,p.model,year].join('|');
      assert.ok(!keys.has(key)); keys.add(key);
      assert.equal(sfd2Profile(p.brand,p.model,year),p);
      const entries = entriesFor(p.model,year);
      assert.deepEqual(entries.flatMap(e=>(e.included??[e]).map(i=>[i.name,e.price])).sort(), p.options.map(id=>[sfd2Options[id].name,sfd2Options[id].price]).sort());
      assert.ok(entries.every(e=>[15,19,25].includes(e.price) && Boolean(e.reviewOnly) === ["Touran 5T","A4 / S4 B9","Q5 FY"].includes(p.model) && !e.sfd && e.source==='vehicle'));
      assert.deepEqual(vehicleSpecificCodings(vehicle,year,false,true),[]);
      assert.deepEqual(vehicleSpecificCodings({...vehicle,diagnosticsOnly:true},year,false,false),[]);
    }
  }
  assert.equal(sfd2Profiles.length,26);
  assert.equal(sfd2Profiles.reduce((sum,p)=>sum+p.options.length,0),340);
  assert.equal(sfd2Profile('Volkswagen','Golf 8 (CD)',2023),undefined);
  assert.equal(sfd2Profile('Audi','A6 / S6 C8',2026),undefined);
  assert.equal(sfd2Profile('Audi','Q6 e-tron (GF)',2025),undefined);
  assert.equal(sfd2Profile('SEAT / CUPRA','CUPRA Born K11',2025),undefined);
  assert.equal(sfd2Profile('Audi','Golf 8 (CD)',2025),undefined);
});

test('SEAT Leon KL MQB evo has model-specific offers only before the facelift', () => {
  for (const year of [2020,2021,2022,2023]) {
    const list = entriesFor('SEAT Leon KL',year);
    const added = list.filter(e=>e.id.startsWith('vehicle-leon-kl-'));
    assert.equal(added.length,30);
    assert.ok(added.every(e=>e.hardware && !e.reviewOnly && [15,19,25].includes(e.price)));
    assert.ok(list.some(e=>e.id==='vehicle-leon-kl-mirror'));
  }
  for (const year of [2024,2025,2026]) assert.ok(!entriesFor('SEAT Leon KL',year).some(e=>e.id.startsWith('vehicle-leon-kl-')));
});

test("2024 facelift uses a single price for all MFA settings",()=>{
  for (const model of ["Golf 8 (CD)","SEAT Leon KL","CUPRA Leon KL","CUPRA Formentor KM","A3 / S3 8Y"]) {
    const list=entriesFor(model,2024);
    assert.deepEqual(list,entriesFor(model,2025));
    const mfa=list.filter(e=>e.name==="MFA-Anpassung");
    assert.equal(mfa.length,1,model);
    assert.equal(mfa[0].price,15);
    assert.ok(mfa[0].included.length>=2);
  }
});

test("shared work IDs, hardware review and model-specific gaps",()=>{
  const tc=entriesFor("T-Cross C1",2022);
  for(const [pattern,id] of [[/Batterie anlernen/,"mqb-23"],[/Start.Stopp.*deaktivieren/,"mqb-224"]]){
    const matches=tc.filter(e=>pattern.test(e.name));
    assert.equal(matches.length,1);
    assert.ok(matches[0].previousIds.includes(id));
    assert.ok(matches[0].reviewOnly);
  }
  assert.equal(entriesFor("Golf 7 (5G)",2018).filter(e=>/^XDS/.test(e.name)).length,1);
  assert.ok(entriesFor("A8 D4 (4H)",2015).some(e=>e.price===119 && e.reviewOnly && /8E/.test(e.hardware)));
  assert.ok(entriesFor("SEAT Leon KL",2023).some(e=>e.price===35 && e.reviewOnly && /Wireless Full Link/.test(e.name)));
  assert.equal(vehicles.find(v=>v.model==="Q5 GU").platform,"PPC");
});
