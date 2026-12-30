import { sfd2Options, sfd2Profile, type OptionId } from "./sfd2Codings";
import { curateCodingEntries, type UnifiedCodingEntry, mergePrerequisites } from "./codingDisplay";
import { isSmartphoneAidId, smartphoneAidForVehicle } from "../data/smartphoneAid";
import { cockpitDesignForVehicle, isCockpitDesignName } from "../data/cockpitDesigns";
import { codingCatalog, codingsForVehicle, type Vehicle } from "../data/catalog";
import { platformCodingSources, type PlatformCodingEntry, type PlatformCodingSource } from "../data/platformCodingLists";
import { mqbCodingEntries } from "../data/mqbCodingList";
import { pricePlatformSource, type PlatformCodingGroup, type PricedPlatformCodingEntry } from "../data/platformCodingPricing";

// A year alone never enables the legacy platform catalog for newer models.
export function needsProtectionReview(year: number, vehicle?: Vehicle): boolean {
  return year >= 2024 && (!vehicle || !!vehicle.diagnosticsOnly || !sfd2Profile(vehicle.brand, vehicle.model, year));
}
export const protectionReviewMessage = "Für diese Baureihe sind ab 2024 keine Codierungen zur direkten Buchung hinterlegt. Diagnose und individuelle Anfragen sind weiterhin möglich.";

const sfd2Groups = {
  Cockpit: "Infotainment",
  "Einheiten & Sprache": "Infotainment",
  "Komfort & Klima": "Komfort",
  Licht: "Licht",
  Einparkhilfe: "Assistenz",
} as const satisfies Record<(typeof sfd2Options)[keyof typeof sfd2Options]["category"], PlatformCodingGroup>;


type PricedPlatformCodingSource = Omit<PlatformCodingSource, "entries"> & { entries: PricedPlatformCodingEntry[] };

const modelHintRules: Array<{ hint: RegExp; vehicle: RegExp }> = [
  { hint: /audi a3 8v/i, vehicle: /A3 \/ S3 8V/i },
  { hint: /audi a3 8y/i, vehicle: /A3 \/ S3 8Y/i },
  { hint: /leon (iii )?5f/i, vehicle: /Leon 5F/i },
  { hint: /octavia (iii )?5e/i, vehicle: /Octavia 3 5E/i },
  { hint: /golf (vii|7)/i, vehicle: /Golf 7/i },
  { hint: /passat b8/i, vehicle: /Passat B8/i },
  { hint: /tiguan/i, vehicle: /Tiguan II/i },
  { hint: /formentor/i, vehicle: /Formentor/i },
  { hint: /golf 8/i, vehicle: /Golf 8/i },
];

const capabilityTerms: Array<[string, string[]]> = [
  ["acc", ["adaptive cruise", "acc ", "acc-", "front assist", "notbrems"]],
  ["lane", ["lane assist", "spurhalte", "spurwechsel", "side assist", "totwinkel"]],
  ["dla", ["dynamic light assist", "dynamisches fernlicht", "matrix"]],
  ["fla", ["fernlichtassistent", "light assist", "hba"]],
  ["vze", ["verkehrszeichen", "vze"]],
  ["park", ["einpark", "park assist", "parklenk", "pdc"]],
  ["rear-view", ["rückfahrkamera", "rear view", "back-up camera"]],
  ["trailer", ["anhänger", "anhaenger", "trailer assist", "gespann"]],
  ["kessy", ["kessy", "keyless", "easy open", "easy close"]],
  ["tfl", ["tagfahrlicht", "tfl", "dauerfahrlicht"]],
  ["chlh", ["coming home", "leaving home"]],
  ["mirror", ["spiegel", "bordsteinautomatik"]],
  ["rain", ["regenschließ", "regenschliess", "regensensor"]],
  ["lock", ["auto-lock", "auto-unlock", "zentralverriegel", "verriegel"]],
  ["belt", ["gurtwarner", "gurterkennung"]],
  ["staging", ["zeigertest", "needle sweep", "staging"]],
  ["indicator", ["komfortblinken", "blinker"]],
  ["wiper", ["wischer", "tränenwisch", "traenenwisch"]],
  ["windows", ["fenster", "komfortöffnung", "komfortoeffnung", "komfortschließ", "komfortschliess"]],
  ["ambient", ["ambientebeleuchtung", "ambiente-farben"]],
  ["footwell", ["fußraumbeleuchtung", "fussraumbeleuchtung"]],
  ["tailgate", ["heckklappe"]],
  ["tpms", ["reifendruck", "tpms", "rdk"]],
  ["startstop", ["start-stopp", "start/stop"]],
  ["xds", ["xds", "differenzialsperre"]],
  ["esc", ["esc sport", "esp ", "asr "]],
  ["steering", ["lenkung", "lenkunterstützung", "lenkunterstuetzung", "lenkkennlinie"]],
  ["sound", ["soundaktor", "motorsound"]],
  ["seat", ["sitzheizung", "sitzmemory", "sitz-memory", "easy entry"]],
  ["climate", ["klimaanlage", "air care", "gebläse", "geblaese"]],
  ["infotainment", ["infotainment", "discover", "mmi", "carplay", "android auto", "mirrorlink", "bluetooth", "radio", "navigation", "green menu", "hidden menu", "developer mode"]],
  ["instrument", ["kombiinstrument", "tacho", "virtual cockpit", "öltemperatur", "oeltemperatur", "laptimer", "nachtankmenge"]],
  ["lighting", ["abbiegelicht", "standlicht", "parklicht", "kennzeichenbeleuchtung", "scheinwerferreinigungsanlage", "lichtfunktion", "leuchte"]],
  ["hold", ["auto hold", "berganfahr", "hill hold"]],
  ["diagnose", ["diagnose", "kalibrier", "grundeinstellung", "batterie anlernen", "serviceintervall"]],
];


function normalize(value: string) { return value.toLocaleLowerCase("de").normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, " ").trim(); }
function capabilityForName(name: string): string | undefined { const n = name.toLocaleLowerCase("de"); return capabilityTerms.find(([, terms]) => terms.some((term) => n.includes(term)))?.[0]; }
function meaningfulTokens(name: string): string[] { const stop = new Set(["aktivieren", "deaktivieren", "anpassen", "andern", "aendern", "freischaltung", "freischalten", "einstellen", "funktion", "funktionen", "variante", "moglich", "moeglich", "uber", "ueber", "oder", "und", "bei", "mit", "ohne", "des", "der", "die", "das", "fur", "fuer", "von", "auf", "im", "menu", "anzeige"]); return normalize(name).split(" ").filter((token) => token.length >= 4 && !stop.has(token)); }
function tokenRelated(a: string, b: string) { const left = new Set(meaningfulTokens(a)); const right = meaningfulTokens(b); return right.some((token) => left.has(token)); }
export function yearAllowed(name: string, year: number) { if (/(video in motion|\bvim\b)/i.test(name)) return false; const until = name.match(/\bbis (?:mj\s*)?(\d{4})\b/i); if (until && year > Number(until[1])) return false; const from = name.match(/\bab (?:mj\s*)?(\d{4})\b/i); if (from && year < Number(from[1])) return false; return true; }
function modelHintAllowed(name: string, vehicle: Vehicle) { const combined = `${vehicle.brand} ${vehicle.model}`; for (const rule of modelHintRules) { if (rule.hint.test(name) && !rule.vehicle.test(combined)) return false; } return true; }
const exactMqbSource = platformCodingSources.find((source) => source.id === "mqb");
const mlbEvoSource = platformCodingSources.find((source) => source.platform === "MLBevo");
const mqbEvoSources = platformCodingSources.filter((source) => source.platform === "MQBevo");
const mergedMqbEvoEntries = Array.from(new Map<string, PlatformCodingEntry>(mqbEvoSources.flatMap((source) => source.entries).map((entry) => [entry.name, entry])).values());
const baseCodingSources: PlatformCodingSource[] = [
  ...(exactMqbSource ? [{ ...exactMqbSource, entries: mqbCodingEntries.map((name) => ({ name })) }] : []),
  ...(mqbEvoSources.length ? [{ id: "mqbevo", platform: "MQBevo" as const, title: "MQB evo Codierungen", scope: "Plattformweite Referenzliste", description: "Zusammengefasste Codiermöglichkeiten für Fahrzeuge auf MQB evo.", entries: mergedMqbEvoEntries }] : []),
  ...(mlbEvoSource ? [mlbEvoSource] : []),
];
const codingSources: PricedPlatformCodingSource[] = baseCodingSources.map((source) => ({ ...source, entries: pricePlatformSource(source) }));

// Leon IV before facelift, 2020–23. Reference: https://carista.com/en-intl/apps/supported-cars/seat/leon/mk4
function leonKlCodings(): UnifiedCodingEntry[] {
  const ids = [
    "tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce",
    "time", "date", "temp", "distance", "fuel", "press", "volume", "mirror", "wiper", "climate", "puddle", "passenger",
  ] as const;
  const extras: [string, string, PlatformCodingGroup, number, string][] = [
    ["dip", "Beifahrerspiegel beim Rückwärtsfahren absenken", "Komfort", 25, "Spiegel mit Positionsspeicher und geeignetes Türsteuergerät"],
    ["park", "Türen in Stellung P automatisch entriegeln", "Komfort", 19, "Automatikgetriebe"],
    ["locking", "Menü für automatisches Ver- und Entriegeln", "Komfort", 19, "Kompatibles Infotainment"],
    ["windows", "Komfortöffnen und -schließen der Fenster per Schlüssel im Menü", "Komfort", 25, "Elektrische Fensterheber mit Automatikfunktion"],
    ["roof", "Öffnungsverhalten des Schiebedachs per Schlüssel", "Komfort", 19, "Elektrisches Schiebedach mit Komfortöffnung"],
    ["fade", "Innenbeleuchtung sanft ein- und ausblenden", "Licht", 19, "Dimmbare Innenbeleuchtung"],
    ["splash", "Startlogo im Infotainment", "Infotainment", 19, "Infotainment mit hinterlegten Startlogos"],
    ["speed-unit", "Einheit der Geschwindigkeitsanzeige", "Infotainment", 15, "Kombiinstrument mit umstellbaren Einheiten"],
  ];
  return [
    ...ids.map((id): UnifiedCodingEntry => {
      const item = sfd2Options[id];
      const hardware = id === "mirror" ? "Elektrisch anklappbare Außenspiegel"
        : id === "wiper" ? "Heckscheibenwischer"
        : id === "climate" ? "Climatronic"
        : item.category === "Licht" ? "Einstiegsleuchte auf der jeweiligen Seite"
        : id === "compass" ? "Werksnavigation mit Anzeige im Kombiinstrument"
        : "Kompatibles Kombiinstrument und verfügbare Anzeigedaten je nach Motor und Getriebe";
      return { id: "vehicle-leon-kl-" + id, name: item.name, price: item.price, uiGroup: sfd2Groups[item.category], hardware, source: "vehicle" };
    }),
    ...extras.map(([id, name, uiGroup, price, hardware]): UnifiedCodingEntry =>
      ({id: "vehicle-leon-kl-" + id, name, price, uiGroup, hardware, source: "vehicle"})),
  ];
}

// Group only related settings available for this variant at one identical price.
const settingGroups: {key:string; name:string; ids: OptionId[]}[] = [
  {key:"mfa", name:"MFA-Anpassung", ids:["tank","speed","lang","date","time","temp","press","fuel","volume","distance"]},
  {key:"performance", name:"Sport- und Motoranzeigen", ids:["oil","gearbox","turbo","torque","power","gforce","lap"]},
  {key:"cockpit", name:"Cockpit-Anzeigen", ids:["gear","phone","compass"]},
  {key:"pdc", name:"Einparkhilfe – Töne und Lautstärke", ids:["pdcRear","pdcFront","pdcSoundRear","pdcSoundFront","pdcStart"]},
  {key:"climate", name:"Klimaautomatik anpassen", ids:["fan","air","care","climate"]},
  {key:"puddle", name:"Einstiegsbeleuchtung", ids:["puddle","passenger"]},
  {key:"home", name:"Coming Home und Leaving Home", ids:["coming","leaving"]},
  {key:"confirmation", name:"Blinkbestätigung beim Ver- und Entriegeln", ids:["lock","unlock"]},
];

function groupedSettings(options: OptionId[]): UnifiedCodingEntry[] {
  const result: UnifiedCodingEntry[] = [];
  const used = new Set<OptionId>();
  for (const id of options) {
    if (used.has(id)) continue;
    const item = sfd2Options[id];
    const group = settingGroups.find(g => g.ids.includes(id));
    const members = group?.ids.filter(key => options.includes(key) && sfd2Options[key].price === item.price) ?? [];
    const bundle = members.length > 1 ? group : undefined;
    if (bundle) members.forEach(key => used.add(key));
    result.push({
      id: bundle ? "vehicle-sfd2-bundle-"+bundle.key+"-"+item.price : "vehicle-sfd2-"+id,
      name: bundle?.name ?? item.name, price: item.price,
      uiGroup: sfd2Groups[item.category], source: "vehicle",
      hardware: id === "mirror" ? "Elektrisch anklappbare Außenspiegel" : undefined,
      included: bundle ? members.map(key => ({id:"vehicle-sfd2-"+key,name:sfd2Options[key].name})) : undefined,
    });
  }
  return result;
}

// Only price existing VZE activations. Equipment and approval checks still apply.
const audiVzeOffers = new Map<string, { price: number; hint: string }>();
for (const model of ["A4 / S4 B9", "A5 / S5 F5", "Q5 FY", "Q7 4M"]) {
  audiVzeOffers.set(model, { price: 99, hint: "Kameraparametrierung inklusive." });
}
for (const model of ["A6 / S6 C7", "A7 / S7 4G", "A8 D4 (4H)"]) {
  audiVzeOffers.set(model, { price: 119, hint: "Parametrierung der Bildverarbeitung inklusive." });
}

function applyAudiVzeOffer(vehicle: Vehicle, entry: UnifiedCodingEntry): UnifiedCodingEntry {
  if (vehicle.brand !== "Audi" || entry.name !== "Verkehrszeichenerkennung freischalten") return entry;
  const offer = audiVzeOffers.get(vehicle.model);
  if (!offer) return entry;
  return { ...entry, price: offer.price, requirements: mergePrerequisites(offer.hint, entry.requirements) };
}

function baseVehicleCodings(
  vehicle: Vehicle,
  year: number,
  isSfd1: boolean,
  requiresProtectionReview: boolean
): UnifiedCodingEntry[] {
  if (requiresProtectionReview || !Number.isInteger(year) || year < vehicle.startYear || year > vehicle.endYear) return [];
  if (year >= 2024) {
    const profile = !vehicle.diagnosticsOnly && sfd2Profile(vehicle.brand, vehicle.model, year);
    if (!profile) return [];
    return groupedSettings(profile.options);
  }

  const ids = new Set(codingsForVehicle(vehicle));
  const vehicleCatalog = codingCatalog
    .filter((coding) => ids.has(coding.id))
    .filter((coding) => !coding.id.startsWith("mqbevo-") || vehicle.platform === "MQBevo")
    .filter((coding) => yearAllowed(coding.name, year))
    .filter((coding) => !isSmartphoneAidId(coding.id) || coding.id === smartphoneAidForVehicle(vehicle, year)?.id)
    .filter((coding) => !coding.id.startsWith("cockpit-design-") || coding.id === cockpitDesignForVehicle(vehicle, year)?.id)
    .filter((coding) => {
      if (!isSfd1 || coding.category !== "Assistenzsysteme") return true;
      if (coding.id === "mqbevo-lane-onstate" || coding.id === "mqbevo-adaptive-lane") return true;
      return !/(aktivier|freischalt|codier|parametrier)/i.test(coding.name);
    });

  const vehicleEntries: UnifiedCodingEntry[] = vehicleCatalog.map((coding) => ({
    id: `vehicle-${coding.id}`,
    name: coding.name,
    price: coding.price,
    uiGroup: coding.uiGroup as PlatformCodingGroup,
    hardware: coding.hardware,
    requirements: coding.requirements,
    interfaceInfo: coding.interfaceInfo,
    // Only explicitly identified SFD1-protected coding items are marked.
    sfd: isSfd1 && (coding.id.startsWith("caddysb-") || /SFD1-Freischaltung/i.test(coding.requirements ?? "")) ? "Ja" as const : undefined,
    source: "vehicle" as const,
  }));
  const source = codingSources.find((item) => item.platform === vehicle.platform);
  if (!source) return curateCodingEntries(vehicleEntries.filter((entry) => yearAllowed(entry.name, year))).filter((entry) => yearAllowed(entry.name, year)).map((entry) => ({ ...applyAudiVzeOffer(vehicle, entry), sfd: isSfd1 && entry.sfd === "Ja" ? "Ja" as const : undefined }));
  // The Golf 8 source is not evidence that these newly added features work on
  // every MQB-evo vehicle. Only use that source for its reference model.
  const golf8Only = /aircare einstellung speichern|sitzheizung nach bestimmter zeit auf niedere stufe|umlufteinstellung speichern|lüfterstufen.*sanft|(?:ladedruckanzeige|drehmomentanzeige|motorleistung|getriebetemperaturanzeige).*aid/i;
  const allowedCapabilities = new Set(vehicleCatalog.map((coding) => capabilityForName(coding.name)).filter((value): value is string => Boolean(value)));
  const platformEntries: UnifiedCodingEntry[] = source.entries
    .filter((entry) => entry.uiGroup !== "Assistenz" || !/(aktivier|freischalt|codier|parametrier)/i.test(entry.name))
    .filter((entry) => vehicle.platform !== "MQBevo" || !golf8Only.test(entry.name) || (vehicle.brand === "Volkswagen" && vehicle.model === "Golf 8 (CD)"))
    .filter((entry) => !cockpitDesignForVehicle(vehicle) || !isCockpitDesignName(entry.name))
    .filter((entry) => yearAllowed(entry.name, year))
    .filter((entry) => modelHintAllowed(entry.name, vehicle))
    // Restore the previous capability-aware platform listing without treating a platform
    // reference as verified evidence for this exact model and control-unit revision.
    .filter((entry) => {
      const exactModelOffer = vehicleCatalog.some((coding) => normalize(entry.name) === normalize(coding.name));
      const knownGolf8 = vehicle.brand === "Volkswagen" && vehicle.model === "Golf 8 (CD)" && golf8Only.test(entry.name);
      if (exactModelOffer || knownGolf8) return true;
      // Systems that require dedicated vehicle support must not be inferred from
      // generic words such as "Assist" on an unrelated MQB model.
      if (/(emergency assist|traffic jam assist|trailer assist|stauassistent|anhängerrangierassistent)/i.test(entry.name)) return false;
      const capability = capabilityForName(entry.name);
      return (capability !== undefined && allowedCapabilities.has(capability))
        || vehicleCatalog.some((coding) => tokenRelated(entry.name, coding.name));
    })
    .map((entry) => {
      const exactModelOffer = vehicleCatalog.some((coding) => normalize(entry.name) === normalize(coding.name));
      const knownGolf8 = vehicle.brand === "Volkswagen" && vehicle.model === "Golf 8 (CD)" && golf8Only.test(entry.name);
      const needsModelCheck = !exactModelOffer && !knownGolf8;
      return {
        id: entry.id, name: entry.name, price: entry.price, uiGroup: entry.uiGroup,
        hardware: entry.hardware, interfaceInfo: entry.interfaceInfo, sfd: entry.sfd,
        source: "platform" as const,
        reviewOnly: needsModelCheck,
        requirements: needsModelCheck
          ? "Ergänzende Plattformreferenz: vor Auftrag Fahrzeugausstattung, Steuergeräte, Softwarestand und gegebenenfalls Funktionslizenzen prüfen."
          : undefined,
      };
    });
  const byName = new Map<string, UnifiedCodingEntry>();
  for (const entry of [...vehicleEntries, ...platformEntries]) {
    const key = normalize(entry.name);
    const previous = byName.get(key);
    if (!previous) { byName.set(key, entry); continue; }
    const preferred = entry.source === "vehicle" ? entry : previous;
    const sfd = previous.sfd === "Ja" || entry.sfd === "Ja" ? "Ja" :
      previous.sfd === "Unklar" || entry.sfd === "Unklar" ? "Unklar" :
      previous.sfd === "Nein" || entry.sfd === "Nein" ? "Nein" : undefined;
    byName.set(key, { ...preferred, hardware: mergePrerequisites(previous.hardware, entry.hardware), requirements: mergePrerequisites(previous.requirements, entry.requirements), sfd });
  }
  const entries = curateCodingEntries(Array.from(byName.values()).filter((entry) => yearAllowed(entry.name, year))).filter((entry) => yearAllowed(entry.name, year))
    .map((entry) => ({ ...applyAudiVzeOffer(vehicle, entry), sfd: isSfd1 && entry.sfd === "Ja" ? "Ja" as const : undefined }));
  if (vehicle.platform === "MQBevo" && vehicle.brand === "SEAT / CUPRA" && vehicle.model === "SEAT Leon KL" && year >= 2020 && year <= 2023 && !vehicle.diagnosticsOnly) {
    return [...entries, ...leonKlCodings()];
  }
  return entries;
}

// Same job, different source IDs. Keep saved links usable after consolidation.
function workKey(name: string) {
  if (/^Start[-/]Stopp.*deaktivieren/i.test(name)) return "start-stop";
  if (/^XDS\b/i.test(name)) return "xds";
  if (/^(Neue )?Batterie anlernen/i.test(name)) return "battery";
  if (/^(ESC Sport \/ ASR Off Menü aktivieren|ESP - Verfügbare Modi ändern)/.test(name)) return "esc";
  return undefined;
}

export function vehicleSpecificCodings(vehicle: Vehicle, year: number, isSfd1: boolean, requiresProtectionReview: boolean): UnifiedCodingEntry[] {
  const entries = baseVehicleCodings(vehicle, year, isSfd1, requiresProtectionReview);
  if (!entries.length || vehicle.diagnosticsOnly) return entries;
  const model = vehicle.model;
  if (year >= 2024) {
    if (!["Touran 5T", "A4 / S4 B9", "Q5 FY"].includes(model)) return entries;
    return entries.map(e => ({...e, reviewOnly: true, requirements: mergePrerequisites(
      "Verfügbarkeit vorab anhand von Steuergerät und Softwarestand prüfen.", e.requirements)}));
  }
  if (model === "A8 D4 (4H)" && !entries.some(e => /Verkehrszeichenerkennung/.test(e.name))) {
    entries.push(applyAudiVzeOffer(vehicle, {
      id: "vehicle-a8-4h-vze", name: "Verkehrszeichenerkennung freischalten", uiGroup: "Assistenz",
      source: "vehicle", price: 119, reviewOnly: true,
      hardware: "Geeignete Frontkamera, Bildverarbeitung (8E), Kombiinstrument und Navigation erforderlich.",
      requirements: "Teilenummer, Datenstand und Freigabe vorab prüfen. Hardwareumbau und Kalibrierung separat."
    }));
  }
  if (model === "SEAT Leon KL" && year >= 2020 && !entries.some(e => /Wireless Full Link/.test(e.name))) {
    entries.push({
      id: "vehicle-full-link-kl", name: "Wireless Full Link – Apple CarPlay / Android Auto", uiGroup: "Infotainment",
      source: "vehicle", price: 35, reviewOnly: true,
      hardware: "Kompatibles MIB3 mit WLAN, freigeschaltetem Full Link und funktionierender USB-Verbindung erforderlich.",
      requirements: "Unterstützung je Smartphone und Softwarestand prüfen. Keine Lizenz enthalten."
    });
  }
  const jobs = new Map<string, UnifiedCodingEntry>();
  const result: UnifiedCodingEntry[] = [];
  for (const original of entries) {
    const e = {...original};
    const key = workKey(e.name);
    const previous = key && jobs.get(key);
    if (previous) {
      previous.previousIds = [...(previous.previousIds ?? []), e.id];
      previous.hardware = mergePrerequisites(previous.hardware, e.hardware);
      previous.requirements = mergePrerequisites(previous.requirements, e.requirements);
      previous.interfaceInfo = mergePrerequisites(previous.interfaceInfo, e.interfaceInfo);
      previous.reviewOnly ||= e.reviewOnly;
      if (e.sfd === "Ja") previous.sfd = "Ja";
      continue;
    }
    if (key) jobs.set(key, e);
    const check = (hint: string) => {
      e.reviewOnly = true;
      e.requirements = mergePrerequisites(hint, e.requirements);
    };
    if (key === "battery") {
      e.price = 35;
      e.requirements = mergePrerequisites("Nur für 12-V-Batterien mit Batteriemanagement. Anpassung von Kapazität und Batterietyp, soweit unterstützt.", e.requirements);
    }
    if (key === "esc") check("ESC-Menü und verfügbare Modi gemeinsam prüfen. Nur freigegebene Einstellungen.");
    if (key === "xds" && year < 2009) check("XDS-Unterstützung anhand der ABS-Teilenummer nachweisen.");
    if (key === "start-stop" && year < 2009) check("Nur bei nachgewiesenem Start-Stopp-System ab Werk.");
    if (year < 2011 && /Verkehrszeichenerkennung/.test(e.name)) check("Kamera und Bildverarbeitung der konkreten Modellversion prüfen.");
    if (year < 2016 && /CarPlay Wireless/.test(e.name)) check("Gerätegeneration, WLAN und Lizenz prüfen, insbesondere bei nachgerüsteten Radios.");
    if (/Dynamisches Fernlicht/.test(e.name)) check("DLA benötigt geeignete Scheinwerfer, Kamera und Lichtsteuergeräte. Vorab prüfen.");
    if (/US-Standlicht|ACC Rechtsüberholsperre/.test(e.name)) check("Nur nach Prüfung der Funktion und Zulässigkeit für dieses Fahrzeug.");
    if (vehicle.brand !== "Volkswagen" && e.name.startsWith("Discover Pro -")) {
      e.name = "Navigation – Geschwindigkeitsbegrenzung aus Kartendaten anzeigen";
      e.hardware = e.hardware?.replace(/Discover Pro/g, "Navigationssystem");
      check("Kartendatenanzeige ohne kamerabasierte Verkehrszeichenerkennung.");
    }
    if (e.name === "Fehlerdiagnose Steuergeräte") e.requirements = "Fehlerspeicher auslesen und Fehlerbild vorbewerten. Für eine vertiefte Prüfung mit Messwerten das Diagnosepaket wählen.";
    if (e.name === "Rückfahrkamera freischalten") e.requirements = mergePrerequisites("Für bereits verbaute Kameras. Bei Nachrüstung ist die Freischaltung enthalten.", e.requirements);
    if (/^Coming Home .*aktivieren/.test(e.name)) e.requirements = mergePrerequisites("Erstaktivierung. Für Dauer und Auslöser einer aktiven Funktion die Einstellungen wählen.", e.requirements);
    if (/^Auto-Lock/.test(e.name)) e.requirements = mergePrerequisites("Erstfreischaltung. Vorhandene Verriegelungsfunktionen über die Anpassung einstellen.", e.requirements);
    if (/^Lenk.*kennlinie/.test(e.name)) e.requirements = mergePrerequisites("Variante passend zur Fahrprofilauswahl wählen.", e.requirements);
    result.push(e);
  }
  return result;
}
