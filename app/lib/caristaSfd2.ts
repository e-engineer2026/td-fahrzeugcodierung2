// Manually curated TD services. Check each generation against its linked Carista page.
// A catalog match is a request for review, never a diagnosis or a booking authorization.
export const caristaOptions = {
  tank: { name: "Nachtankmenge im Bordcomputer", price: 15, category: "Cockpit" },
  logo: { name: "Startlogo im Kombiinstrument", price: 19, category: "Cockpit" },
  style: { name: "Cockpit-Design auswählen", price: 25, category: "Cockpit" },
  compass: { name: "Kompass für die Navigation", price: 19, category: "Cockpit" },
  staging: { name: "Zeigertest beim Start", price: 15, category: "Cockpit" },
  speed: { name: "Digitale Geschwindigkeit im Bordcomputer", price: 15, category: "Cockpit" },
  oil: { name: "Öltemperatur anzeigen", price: 19, category: "Cockpit" },
  gearbox: { name: "Getriebetemperatur anzeigen", price: 19, category: "Cockpit" },
  turbo: { name: "Ladedruck anzeigen", price: 19, category: "Cockpit" },
  torque: { name: "Drehmoment anzeigen", price: 19, category: "Cockpit" },
  power: { name: "Motorleistung anzeigen", price: 19, category: "Cockpit" },
  gforce: { name: "G-Meter im Cockpit", price: 19, category: "Cockpit" },
  gear: { name: "Aktuellen Gang anzeigen", price: 19, category: "Cockpit" },
  phone: { name: "Telefonansicht im Cockpit", price: 19, category: "Cockpit" },
  lap: { name: "Rundenzeit im Cockpit", price: 19, category: "Cockpit" },
  lang: { name: "Sprache im Kombiinstrument", price: 15, category: "Einheiten & Sprache" },
  date: { name: "Datumsformat", price: 15, category: "Einheiten & Sprache" },
  time: { name: "Uhrzeit im 12- oder 24-Stunden-Format", price: 15, category: "Einheiten & Sprache" },
  temp: { name: "Temperatureinheit", price: 15, category: "Einheiten & Sprache" },
  press: { name: "Einheit für Druckangaben", price: 15, category: "Einheiten & Sprache" },
  fuel: { name: "Einheit für den Kraftstoffverbrauch", price: 15, category: "Einheiten & Sprache" },
  volume: { name: "Volumeneinheit", price: 15, category: "Einheiten & Sprache" },
  distance: { name: "Entfernungseinheit", price: 15, category: "Einheiten & Sprache" },
  mirror: { name: "Außenspiegel beim Verriegeln anklappen", price: 25, category: "Komfort & Klima" },
  wiper: { name: "Heckwischer beim Rückwärtsfahren mit aktiven Frontwischern", price: 15, category: "Komfort & Klima" },
  fan: { name: "Gebläsestufe im Automatikbetrieb anzeigen", price: 19, category: "Komfort & Klima" },
  air: { name: "Letzte Umlufteinstellung merken", price: 19, category: "Komfort & Klima" },
  care: { name: "Air Care beim Neustart beibehalten", price: 19, category: "Komfort & Klima" },
  climate: { name: "Klimaanlage für warme Regionen anpassen", price: 19, category: "Komfort & Klima" },
  coming: { name: "Coming Home beim Aussteigen", price: 19, category: "Licht" },
  leaving: { name: "Leaving Home beim Entriegeln", price: 19, category: "Licht" },
  blink: { name: "Anzahl der Komfortblinksignale", price: 15, category: "Licht" },
  lock: { name: "Blinkbestätigung beim Abschließen", price: 15, category: "Licht" },
  unlock: { name: "Blinkbestätigung beim Aufschließen", price: 15, category: "Licht" },
  puddle: { name: "Einstiegslicht auf der Fahrerseite", price: 19, category: "Licht" },
  passenger: { name: "Einstiegslicht auf der Beifahrerseite", price: 19, category: "Licht" },
  interior: { name: "Innenlicht bei geöffneter Tür und laufendem Motor", price: 19, category: "Licht" },
  pdcRear: { name: "Lautstärke der Einparkhilfe hinten", price: 15, category: "Einparkhilfe" },
  pdcFront: { name: "Lautstärke der Einparkhilfe vorn", price: 15, category: "Einparkhilfe" },
  pdcSoundRear: { name: "Warnton der Einparkhilfe hinten", price: 15, category: "Einparkhilfe" },
  pdcSoundFront: { name: "Warnton der Einparkhilfe vorn", price: 15, category: "Einparkhilfe" },
  pdcStart: { name: "Bestätigungston beim Einschalten der Einparkhilfe", price: 15, category: "Einparkhilfe" },
} as const;

export type OptionId = keyof typeof caristaOptions;
export type CaristaProfile = {
  brand: string;
  model: string;
  variant: string;
  from: number;
  until: number;
  source: string;
  options: OptionId[];
};

export const caristaProfiles: CaristaProfile[] = [
  {
    brand: "Volkswagen", model: "Golf 8 (CD)", variant: "Golf 8.5 · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/vw/golf/mk8new",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance", "wiper"],
  },
  {
    brand: "Volkswagen", model: "Passat B9", variant: "Passat B9", from: 2024, until: 2026,
    source: "https://carista.com/de-us/apps/supported-cars/vw/passat/b9",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance"],
  },
  {
    brand: "Volkswagen", model: "Polo AW", variant: "Polo VI · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/vw/polo/mk6-fl_sfd2",
    options: ["staging", "speed", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Volkswagen", model: "T-Roc A11", variant: "T-Roc I · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/vw/t-roc/1st-gen-fl",
    options: ["staging", "speed", "lap", "mirror", "fan", "air", "care", "climate", "puddle", "passenger", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Volkswagen", model: "T-Cross C1", variant: "T-Cross I · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/vw/t-cross/1st-gen-fl",
    options: ["staging", "speed", "lap", "air", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Volkswagen", model: "Touran 5T", variant: "Touran II", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/vw/touran/2nd-gen_sfd2",
    options: ["staging", "speed", "mirror", "fan", "care", "climate", "puddle", "passenger", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Audi", model: "A1 GB", variant: "A1 GB · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/audi/a1/mqb-fl_sfd2",
    options: ["staging", "speed", "mirror", "puddle", "passenger", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Audi", model: "A3 / S3 8Y", variant: "A3 8Y · Facelift", from: 2025, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/audi/a3/8yfl",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance", "wiper"],
  },
  {
    brand: "Audi", model: "A4 / S4 B9", variant: "A4 B9", from: 2024, until: 2024,
    source: "https://carista.com/de-eu/apps/supported-cars/audi/a4/b9_sfd2",
    options: ["logo", "staging", "gear", "phone", "lang", "air", "coming", "leaving", "blink", "lock", "unlock", "interior", "pdcStart"],
  },
  {
    brand: "Audi", model: "A5 / S5 F5", variant: "A5 F5", from: 2024, until: 2024,
    source: "https://carista.com/de/apps/supported-cars/audi/a5/b9_sfd2",
    options: ["logo", "staging", "gear", "phone", "lang", "air", "coming", "leaving", "blink", "lock", "unlock", "interior", "pdcStart"],
  },
  {
    brand: "Audi", model: "A6 / S6 C8", variant: "A6 C8", from: 2024, until: 2025,
    source: "https://carista.com/de-eu/apps/supported-cars/audi/a6/c8_sfd2",
    options: ["logo", "staging", "gear", "phone", "lang", "mirror", "coming", "leaving", "blink", "lock", "unlock", "interior", "pdcStart"],
  },
  {
    brand: "Audi", model: "A7 / S7 4K", variant: "A7 C8 · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/audi/a7/c8-fl_sfd2",
    options: ["logo", "staging", "phone", "lang", "coming", "leaving", "blink", "lock", "unlock", "interior", "pdcStart"],
  },
  {
    brand: "Audi", model: "Q2 GA", variant: "Q2 GA · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/audi/q2/1st-gen-fl_sfd2",
    options: ["staging", "oil", "lap", "mirror", "air", "puddle", "passenger", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Audi", model: "Q5 FY", variant: "Q5 FY", from: 2024, until: 2024,
    source: "https://carista.com/de/apps/supported-cars/audi/q5/fy_sfd2",
    options: ["logo", "staging", "gear", "phone", "lang", "air", "coming", "leaving", "blink", "lock", "unlock", "interior", "pdcStart"],
  },
  {
    brand: "Audi", model: "Q7 4M", variant: "Q7 4M · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/audi/q7/4mfl",
    options: ["logo", "staging", "phone", "lang", "coming", "leaving", "blink", "lock", "unlock", "interior", "pdcStart"],
  },
  {
    brand: "Škoda", model: "Octavia 4 NX", variant: "Octavia IV · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/skoda/octavia/mk4-fl",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance", "wiper"],
  },
  {
    brand: "Škoda", model: "Kodiaq II (PS)", variant: "Kodiaq II", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/skoda/kodiaq/2nd-gen",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance"],
  },
  {
    brand: "Škoda", model: "Karoq NU", variant: "Karoq · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de-us/apps/supported-cars/skoda/karoq/1st-gen-fl",
    options: ["staging", "speed", "mirror", "fan", "air", "care", "climate", "puddle", "passenger", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Škoda", model: "Kamiq NW", variant: "Kamiq · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/skoda/kamiq/1st-gen-fl",
    options: ["staging", "speed", "lap", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "Škoda", model: "Scala NW", variant: "Scala · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/skoda/scala/1st-gen-fl",
    options: ["staging", "speed", "lap", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "SEAT / CUPRA", model: "SEAT Leon KL", variant: "SEAT Leon IV · Facelift", from: 2025, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/seat/leon/mk4-fl",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance", "wiper"],
  },
  {
    brand: "SEAT / CUPRA", model: "SEAT Arona KJ7", variant: "SEAT Arona · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/seat/arona/1st-gen-fl",
    options: ["staging", "speed", "lap", "fan", "air", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "SEAT / CUPRA", model: "SEAT Ateca KH7", variant: "SEAT Ateca · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/seat/ateca/1st-gen-fl",
    options: ["mirror", "puddle", "passenger", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "SEAT / CUPRA", model: "SEAT Ibiza KJ", variant: "SEAT Ibiza V · Facelift", from: 2024, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/seat/ibiza/mk5-fl",
    options: ["staging", "speed", "lap", "fan", "air", "pdcRear", "pdcFront", "pdcSoundRear", "pdcSoundFront", "pdcStart"],
  },
  {
    brand: "SEAT / CUPRA", model: "CUPRA Leon KL", variant: "CUPRA Leon IV · Facelift", from: 2025, until: 2026,
    source: "https://carista.com/de/apps/supported-cars/cupra/leon/mk4-fl_sfd2",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance", "wiper"],
  },
  {
    brand: "SEAT / CUPRA", model: "CUPRA Formentor KM", variant: "CUPRA Formentor · Facelift", from: 2025, until: 2026,
    source: "https://carista.com/de-eu/apps/supported-cars/cupra/formentor/1st-gen-fl",
    options: ["tank", "logo", "style", "compass", "oil", "gearbox", "turbo", "torque", "power", "gforce", "date", "time", "temp", "press", "fuel", "volume", "distance", "wiper"],
  },
];

export function caristaProfile(brand: string, model: string, year: number) {
  if (!Number.isInteger(year)) return undefined;
  return caristaProfiles.find(p => p.brand === brand && p.model === model && year >= p.from && year <= p.until);
}

export function caristaSummary(p: CaristaProfile, year: number, ids: readonly OptionId[], remote = false) {
  const selected = p.options.filter(id => ids.includes(id)).map(id => caristaOptions[id]);
  const total = selected.reduce((sum, item) => sum + item.price, 0);
  const model = p.brand === "SEAT / CUPRA" ? p.variant : p.brand + " " + p.variant;
  const message = [
    "Hallo Timo, bitte prüfe diese Carista-Anpassungen für mein Fahrzeug.",
    model + " · Baujahr " + year + " · SFD2 noch zu prüfen",
    ...selected.map(item => "– " + item.name + " (" + item.price + " €)"),
    "Unverbindliche Summe: " + total + " €",
    remote ? "Ist die Umsetzung per Fernzugriff möglich?" : "Terminwunsch in Leipzig nach Prüfung.",
  ].join("\n");
  return { selected, total, href: "https://wa.me/4915563047044?text=" + encodeURIComponent(message) };
}
