import { servicePrice } from "./servicePrice";
import { codingNameKey, hasDisplayPrice } from "./codingListCleanup";
import type { PlatformCodingGroup } from "../data/platformCodingPricing";
import { hardwareForName } from "../data/hardware";
import { isSmartphoneAidId } from "../data/smartphoneAid";
import { isSelectedGolf7OfferId, selectedGolf7OfferKey } from "../data/selectedGolf7Offers";

export type UnifiedCodingEntry = {
  id: string;
  name: string;
  price: number;
  uiGroup: PlatformCodingGroup;
  hardware?: string;
  requirements?: string;
  interfaceInfo?: string;
  sfd?: "Ja" | "Nein" | "Unklar";
  source: "vehicle" | "platform";
  reviewOnly?: boolean;
  included?: {id: string; name: string}[];
};

export function mergePrerequisites(...values: Array<string | undefined>): string | undefined {
  const unique = Array.from(new Set(values.map((value) => value?.trim()).filter((value): value is string => Boolean(value))));
  // A specific hint can already contain a generic one after an earlier merge.
  const complete = unique.filter((value, index) => !unique.some((other, otherIndex) => otherIndex !== index && other.includes(value)));
  return complete.length ? complete.join(" ") : undefined;
}

function mergedEvidence(entries: UnifiedCodingEntry[]) {
  return {
    hardware: mergePrerequisites(...entries.map((entry) => entry.hardware)),
    requirements: mergePrerequisites(...entries.map((entry) => entry.requirements)),
    interfaceInfo: mergePrerequisites(...entries.map((entry) => entry.interfaceInfo)),
    reviewOnly: entries[0]?.uiGroup === "Assistenz"
      ? entries.some(entry => entry.reviewOnly === true || (entry.source === "platform" && entry.reviewOnly === undefined))
      : entries[0]?.reviewOnly,
  };
}

type CuratedAssistRule = {
  name: string;
  price: number;
  match: RegExp;
};

const curatedAssistRules: CuratedAssistRule[] = [
  // Freischaltungen / Aktivierungen zuerst
  // MQB-evo Spurhalteassistent – ausschließlich bis einschließlich 2023
  { name: "Spurhalteassistent / Spurverlassenwarnung – Einschaltzustand anpassen (bis 2023)", price: 29, match: /spurhalteassistent.*spurverlassenwarnung.*einschaltzustand/i },
  { name: "Adaptive Spurführung aktivieren (bis 2023)", price: 29, match: /adaptive spurführung.*aktivier/i },

  { name: "Klassischen Tempomat freischalten", price: 25, match: /(klassisch.*tempomat|tempomat.*keine abstandsregelung|tempomat.*ohne abstandsregelung)/i },
  { name: "Geschwindigkeitsbegrenzer freischalten", price: 25, match: /(geschwindigkeits.?begrenzer|geschwindigkeits.?limiter|speed.?limiter)/i },
  { name: "Lane Assist – Freischaltung", price: 65, match: /(lane assist|spurhalteassistent).*(freischalt|aktivier)/i },
  { name: "Traffic Jam Assist freischalten", price: 85, match: /(traffic jam assist|stauassistent)/i },
  { name: "Emergency Assist freischalten", price: 85, match: /emergency assist/i },
  { name: "Verkehrszeichenerkennung freischalten", price: 55, match: /verkehrszeichenerkennung.*(freischalt|aktivier)/i },
  { name: "Fernlichtassistent freischalten", price: 55, match: /(?=.*(fernlichtassistent|light assist|\bhba\b))(?=.*(freischalt|aktivier))(?!.*(dynamic|dynamisch|\bdla\b|matrix))/i },
  { name: "Dynamisches Fernlicht / DLA freischalten", price: 75, match: /(dynamic light assist|dynamisches fernlicht|dynamischer lichtassistent|\bdla\b|matrix.?licht|matrix led)/i },
  { name: "Trailer Assist freischalten", price: 55, match: /(anhängerrangierassistent|anhaengerrangierassistent|trailer assist)/i },
  { name: "Park Assist freischalten", price: 55, match: /(intelligenter park assist|park assist|einparkassistent|parklenkassistent|\bipa\b)/i },
  { name: "Manövrierassistent freischalten", price: 55, match: /(manövrierassistent|manoevrierassistent)/i },
  { name: "Rückfahrkamera freischalten", price: 45, match: /(?=.*(rückfahrkamera|rueckfahrkamera|rear view))(?=.*(freischalt|aktivier|nachrüstung|nachruestung))/i },
  { name: "Bergabfahrassistent freischalten", price: 35, match: /bergabfahrassistent/i },
  { name: "Prädiktiven Effizienzassistenten aktivieren", price: 35, match: /(prädiktiv.*effizienz|praediktiv.*effizienz|effizienzassistent)/i },
  { name: "Gespannstabilisierung aktivieren", price: 25, match: /gespannstabilisierung/i },

  // Danach reine Einstellungen / Anpassungen
  { name: "ACC Abstandseinstellung anpassen", price: 20, match: /acc.*abstandseinstellung/i },
  { name: "ACC Fahrprofilauswahl aktivieren", price: 35, match: /acc.*fahrprofil/i },
  { name: "ACC Schritteinstellung auf 1 km/h ändern", price: 25, match: /acc.*(schritteinstellung|1\s*km\/h|1km\/h)/i },
  { name: "ACC Rechtsüberholsperre anpassen", price: 20, match: /(acc.*rechts.*überhol|rechtsüberholen.*acc)/i },
  { name: "Lane Assist – Einstellungen anpassen", price: 20, match: /(?=.*(lane assist|spurhalteassistent))(?=.*(einstell|eingriff|warn|vibration|lenkunterstützung|lenkunterstuetzung|empfindlichkeit|fahrerinaktivität|fahrerinaktivitaet|speicher|inaktiv))(?!.*(freischalt|aktivier))/i },
  { name: "Travel Assist Einstellungen anpassen", price: 55, match: /travel assist/i },
  { name: "Front Assist Vorwarnung anpassen", price: 20, match: /front assist.*vorwarn/i },
  { name: "Fernlichtassistent – letzte Einstellung speichern", price: 20, match: /(?=.*(fernlichtassistent|light assist|\bhba\b))(?=.*(reset|speicher|memory|letzte))(?!.*(dynamic|dynamisch|\bdla\b|matrix|freischalt|aktivier))/i },
  { name: "Einparkhilfe automatisch aktivieren", price: 20, match: /einparkhilfe.*automatische aktivierung/i },
  { name: "Einparkhilfe Abschaltgeschwindigkeit anpassen", price: 20, match: /einparkhilfe.*abschaltgeschwindigkeit/i },
  { name: "Einparkhilfe Bordsteinabstand anpassen", price: 20, match: /einparkhilfe.*bordsteinabstand/i },
  { name: "Einparkhilfe Anzeige anpassen", price: 20, match: /einparkhilfe.*(darstellung|anzeige|hilfslinien)/i },
  { name: "Area View / Surround View Dual View aktivieren", price: 55, match: /(dual.*(area view|surround)|area view.*dual|surround.*dual)/i },
  { name: "Rückfahrkamera Abschaltverhalten anpassen", price: 45, match: /(?=.*(rückfahrkamera|rueckfahrkamera|rear view))(?=.*(deaktivierung|abschalt|geschwindigkeit|heckklappe|waschfunktion))(?!.*(freischalt|aktivier|nachrüstung|nachruestung))/i },
  { name: "Berganfahrassistent anpassen", price: 25, match: /berganfahrassistent/i },
  { name: "Auto Hold anpassen", price: 20, match: /auto[ -]?hold/i },
];

function firstMatchingRule<T extends { name: string; match: RegExp }>(entry: UnifiedCodingEntry, rules: T[], priority: string[] = []): number {
  const preferred = priority.map(name => rules.findIndex(rule => rule.name === name))
    .find(index => index >= 0 && rules[index].match.test(entry.name));
  return preferred ?? rules.findIndex(rule => rule.match.test(entry.name));
}

function curateAssistEntries(entries: UnifiedCodingEntry[]): UnifiedCodingEntry[] {
  const assistCandidate = (entry: UnifiedCodingEntry) =>
    entry.uiGroup === "Assistenz" ||
    /(tempomat|speed.?limiter|geschwindigkeits.?begrenzer|geschwindigkeits.?limiter|bergabfahrassistent|berganfahrassistent|auto[ -]?hold|gespannstabilisierung|manövrierassistent|manoevrierassistent|anhängerrangierassistent|anhaengerrangierassistent)/i.test(entry.name);

  const candidates = entries.filter(assistCandidate);
  const otherEntries = entries.filter((entry) =>
  !assistCandidate(entry) &&
  !/(ausstiegswarnung|front.*kamera.*kalibrier|vorfeldkamera.*kalibrier)/i.test(entry.name)
);

  const ownership = new Map(candidates.map(entry => [entry, firstMatchingRule(entry, curatedAssistRules)]));
  const curated = curatedAssistRules.flatMap((rule, index) => {
    const matches = candidates.filter((entry) => ownership.get(entry) === index || (rule.name === "Emergency Assist freischalten" && /traffic jam assist|stauassistent/i.test(entry.name) && rule.match.test(entry.name)));
    if (!matches.length) return [];

    const source = matches[0];
    const sfd = matches.some((entry) => entry.sfd === "Ja")
      ? "Ja" as const
      : matches.some((entry) => entry.sfd === "Unklar")
        ? "Unklar" as const
        : matches.some((entry) => entry.sfd === "Nein")
          ? "Nein" as const
          : undefined;

    return [{
      ...source,
      ...mergedEvidence(matches),
      id: `assist-curated-${index}`,
      name: rule.name,
      price: rule.price,
      uiGroup: "Assistenz" as const,
      sfd,
    }];
  });

  return [...otherEntries, ...curated];
}

type CuratedComfortRule = {
  name: string;
  price: number;
  match: RegExp;
};

const curatedComfortRules: CuratedComfortRule[] = [
  { name: "Auto-Lock / Auto-Unlock freischalten", price: 25, match: /^(?:auto[- ]?lock(?:\s*\/\s*auto[- ]?unlock)?|auto[- ]?unlock)\s+(?:aktivieren|anpassen|freischalten)$/i },
  { name: "KESSY / Keyless – Funktionen anpassen", price: 25, match: /(kessy|keyless)/i },
  { name: "Automatisches Verriegeln / Entriegeln anpassen", price: 20, match: /(automatisch.*(verriegel|entriegel)|(verriegel|entriegel).*automatisch)/i },
  { name: "Einzeltüröffnung / Safe-Lock anpassen", price: 20, match: /(einzeltüröffnung|einzeltueroeffnung|safe[- ]?lock)/i },
  { name: "Akustische / optische Verriegelungsquittierung", price: 15, match: /(hornquittierung|quittierungston|quittierung.*(verriegel|entriegel)|optische rückmeldung|optischen rückmeld)/i },
  { name: "Diebstahlwarnanlage – Einstellungen anpassen", price: 25, match: /(\bdwa\b|diebstahlwarnanlage)/i },

  { name: "Komfort-Fensterbedienung aktivieren", price: 15, match: /(komfort[- ]?fensterbedienung|komfortbedienung.*fenster|fenster.*komfort)/i },
  { name: "Fensterbedienung bei Zündung / Türöffnung anpassen", price: 20, match: /(fensterbedienung|fensterheber|freigabenachlauf|short[- ]?drop)/i },
  { name: "Regenschließen aktivieren", price: 25, match: /regenschließ|regenschliess/i },
  { name: "Schiebedach – Komfortöffnen / Komfortschließen", price: 20, match: /schiebedach.*komfort(öffnen|oeffnen|schließen|schliessen)/i },
  { name: "Schiebedach – Einstellungen anpassen", price: 20, match: /schiebedach/i },

  { name: "Außenspiegel automatisch anklappen", price: 25, match: /spiegel.*(anklapp|anklap)/i },
  { name: "Beifahrerspiegelabsenkung aktivieren", price: 25, match: /(spiegel.*absenk|beifahrer.*spiegel.*absenk|bordsteinautomatik)/i },
  { name: "Außenspiegel – Einstellungen anpassen", price: 20, match: /spiegel.*(heizung|synchron|einstellung|verstellung)/i },

  { name: "Elektrische Heckklappe – Funktionen anpassen", price: 30, match: /(elektr.*heckklappe|heckklappe \(elektrisch\)|heckklappe.*(taster|ffb|öffnungshöhe|oeffnungshoehe|warnsignal|schlüssel|schluessel|nahbereich))/i },
  { name: "Easy Open / Easy Close anpassen", price: 30, match: /(easy ?open|easy ?close)/i },

  { name: "Heckwischer – Verhalten anpassen", price: 15, match: /(heckwischer|heckscheibenwischer)/i },
  { name: "Tränenwischen Front / Heck aktivieren", price: 15, match: /(tränenwischen|traenenwischen|tropfenwischen)/i },

  { name: "Easy Entry / Komforteinstieg aktivieren", price: 25, match: /(easy entry|komforteinstieg)/i },
  { name: "Sitzheizung – Einstellungen & Speicherfunktion", price: 20, match: /sitzheizung/i },
  { name: "Sitzmemory / Schlüsselzuordnung anpassen", price: 30, match: /(sitzmemory|sitz-memory|sitze.*funkschlüssel|sitze.*funkschluessel|schlüssel.*sitz|schluessel.*sitz)/i },
  { name: "Air Care / Klimaeinstellungen anpassen", price: 20, match: /(air ?care|klimaanlage|klimaeinstellung|gebläse|geblaese|umluft)/i },

  { name: "Komfortblinken anpassen", price: 15, match: /komfortblinken/i },
  { name: "Komfortaktionen per Fernbedienung bei laufendem Motor", price: 20, match: /komfortaktionen.*(ffb|fernbedienung).*(zündung|zuendung|motorlauf|motor)/i },
];

function curateComfortEntries(entries: UnifiedCodingEntry[]): UnifiedCodingEntry[] {
  const candidates = entries.filter((entry) => entry.uiGroup === "Komfort");
  const otherEntries = entries.filter((entry) => entry.uiGroup !== "Komfort");

  const ownership = new Map(candidates.map(entry => [entry, firstMatchingRule(entry, curatedComfortRules, ["Easy Open / Easy Close anpassen", "Tränenwischen Front / Heck aktivieren", "Schiebedach – Komfortöffnen / Komfortschließen"])]));
  const curated = curatedComfortRules.flatMap((rule, index) => {
    const matches = candidates.filter((entry) => ownership.get(entry) === index);
    if (!matches.length) return [];
    // The combined offer requires evidence for both functions, not just a menu or a tank-lock setting.
    if (index === 0 && !(matches.some((entry) => /auto[- ]?lock/i.test(entry.name)) && matches.some((entry) => /auto[- ]?unlock/i.test(entry.name)))) return [];

    const source = matches[0];
    const sfd = matches.some((entry) => entry.sfd === "Ja")
      ? "Ja" as const
      : matches.some((entry) => entry.sfd === "Unklar")
        ? "Unklar" as const
        : matches.some((entry) => entry.sfd === "Nein")
          ? "Nein" as const
          : undefined;

    return [{
      ...source,
      ...mergedEvidence(matches),
      id: `comfort-curated-${index}`,
      name: rule.name,
      hardware: mergePrerequisites(...matches.map((entry) => entry.hardware), hardwareForName(rule.name)),
      price: rule.price,
      uiGroup: "Komfort" as const,
      sfd,
    }];
  });

  return [...otherEntries, ...curated];
}

type CuratedDisplayRule = {
  name: string;
  price: number;
  match: RegExp;
  hardware?: string | null;
};

const curatedLightRules: CuratedDisplayRule[] = [
  { name: "Coming Home / Leaving Home aktivieren", price: 30, match: /(?=.*(coming home|leaving home))(?=.*(aktivier|freischalt))/i, hardware: "Entsprechende Leuchten/LED-Module und Verkabelung sowie kompatibles BCM müssen vorhanden sein." },
  { name: "Coming Home / Leaving Home Einstellungen anpassen", price: 15, match: /(?=.*(coming home|leaving home))(?!.*(aktivier|freischalt))/i, hardware: null },
  { name: "Tagfahrlicht mit Heckleuchten aktivieren", price: 15, match: /(?=.*(tagfahrlicht|\btfl\b))(?=.*(heckleucht|rückleucht|rueckleucht))/i },
  { name: "Tagfahrlicht Einstellungen anpassen", price: 15, match: /(?=.*(tagfahrlicht|\btfl\b))(?!.*(heckleucht|rückleucht|rueckleucht|us[- ]))/i },
  { name: "US-Standlicht / US-Tagfahrlicht aktivieren", price: 20, match: /(us[- ]?standlicht|us[- ]?tagfahrlicht)/i },
  { name: "Abbiegelicht über Nebelscheinwerfer aktivieren", price: 20, match: /abbiegelicht/i },
  { name: "Nebelscheinwerfer Funktionen / LED anpassen", price: 20, match: /(?=.*nebelscheinwerfer)(?!.*abbiegelicht)/i },
  { name: "Standlicht / Parklicht anpassen", price: 15, match: /(?=.*(standlicht|parklicht))(?!.*us[- ])/i },
  { name: "Kennzeichenbeleuchtung auf LED anpassen", price: 15, match: /kennzeichenbeleuchtung/i },
  { name: "Ambientebeleuchtung freischalten", price: 35, match: /(?=.*ambient)(?=.*(aktivier|freischalt|nachrüstung|nachruestung))/i },
  { name: "Ambientebeleuchtung – Farben erweitern bis zu 10", price: 20, match: /(?=.*ambient)(?=.*(farben erweitern|bis zu 10 farben))/i, hardware: "Mehrfarbige RGB-Leuchten, kompatible Steuergeräte und geeignetes Infotainment erforderlich; bis zu 10 Farben je nach Fahrzeug." },
  { name: "Ambientebeleuchtung – Farben anpassen", price: 20, match: /(?=.*ambient)(?=.*farb)(?!.*(erweitern|bis zu 10|fahrprofil))/i, hardware: "Mehrfarbige RGB-Leuchten und geeignete Steuergeräte erforderlich." },
  { name: "Ambientebeleuchtung – Verhalten anpassen", price: 20, match: /(?=.*ambient)(?!.*(aktivier|freischalt|nachrüstung|nachruestung|farben erweitern|bis zu 10|farben anpassen))/i },
  { name: "Fußraumbeleuchtung freischalten / anpassen", price: 20, match: /(fußraumbeleuchtung|fussraumbeleuchtung)/i },
  { name: "Umfeldbeleuchtung freischalten / anpassen", price: 25, match: /umfeldbeleuchtung/i },
  { name: "Innenbeleuchtung Einstellungen anpassen", price: 15, match: /(innenlicht|innenraum[- ]?licht|innenbeleuchtung)/i },
  { name: "Rücklicht-Inszenierung aktivieren", price: 20, match: /(rücklicht|ruecklicht).*inszenierung/i },
  { name: "Rückleuchten / Heckleuchten Funktionen anpassen", price: 20, match: /(?=.*(rückleucht|rueckleucht|heckleucht))(?!.*(tagfahrlicht|\btfl\b|inszenierung))/i },
  { name: "Licht-/Regensensor Empfindlichkeit anpassen", price: 20, match: /(licht.*regensensor|regensensor.*licht|lichtsensorempfindlichkeit|lichtsensor.*empfindlichkeit)/i },
  { name: "Scheinwerfer Einstellungen / Reisemodus anpassen", price: 20, match: /scheinwerfer.*(reisemodus|einstellung|dauerfahrlicht|lichtschalter|blackout)/i },
  { name: "Scheinwerferreinigungsanlage / SWRA anpassen", price: 20, match: /(scheinwerferreinigungsanlage|\bswra\b)/i },
  { name: "Lichthupe Einstellungen anpassen", price: 15, match: /lichthupe/i },
];

const curatedInfotainmentRules: CuratedDisplayRule[] = [
  { name: "Apple CarPlay Wireless aktivieren", price: 35, match: /(?=.*carplay)(?=.*wireless)/i },
  { name: "Android Auto / Smartphone-Integration anpassen", price: 35, match: /^(?!.*(?:wireless|carplay))(?=.*(?:android auto|mirrorlink|smartphone.*integration)).*$/i },
  { name: "Bluetooth / Zweites Telefon anpassen", price: 15, match: /(zweites telefon|bluetooth.*telefon|telefon.*bluetooth)/i },
  { name: "Green / Hidden / Developer Menu freischalten", price: 20, match: /(green menu|hidden menu|developer mode|entwicklermenü|entwicklermenu)/i },
  { name: "Sprachbedienung aktivieren", price: 25, match: /sprachbedienung/i },
  { name: "WLAN / Media-Streaming aktivieren", price: 25, match: /(wlan.*stream|media.*stream|streaming)/i },
  { name: "Infotainment Startlogo / Bootanimation anpassen", price: 20, match: /(bootanimation|startlogo|startbildschirm)/i },
  { name: "Infotainment Skin / Darstellung anpassen", price: 20, match: /(infotainment.*skin|discover pro.*skin|darstellung.*infotainment|skin ändern|skin aendern)/i },
  { name: "Begrüßungssound aktivieren", price: 15, match: /(begrüßungssound|begruessungssound|welcome sound)/i },
  { name: "Radiofunktionen anpassen", price: 15, match: /(radio.*am deaktiv|radio-modulation am|hybridradio)/i },
  { name: "Offroad- / Zusatzanzeigen aktivieren", price: 20, match: /(offroadanzeige|offroad-anzeige|g-meter|beschleunigungsanzeige|beschleunigungsmessung)/i },
  { name: "Kombiinstrument Zeigertest aktivieren", price: 15, match: /(zeigertest|needle sweep|staging)/i },
  { name: "Kombiinstrument Zusatzanzeigen aktivieren", price: 15, match: /(öltemperatur|oeltemperatur|laptimer|rundenzähler|rundenzaehler|nachtank|nachzutank|act \/ cod|zylinderabschaltung)/i },
  { name: "Virtual Cockpit / Tacho Darstellung anpassen", price: 20, match: /(virtual cockpit|\bvc\b|\baid\b|\bfpk\b|tachomaximum|skalendarstellung|skaleneinteilung|tacho.*darstellung|kombiinstrument.*skin)/i },
  { name: "Ganganzeige / Fahrdatenanzeige anpassen", price: 15, match: /(ganganzeige|fahrdaten|schaltempfehlung)/i },
  { name: "Navigations- / Kartendarstellung anpassen", price: 20, match: /(kartendarstellung|navigation.*anzeige|karte.*kombiinstrument|kompass)/i },
  { name: "Telefon / Freisprecheinrichtung anpassen", price: 15, match: /(mikrofonempfindlichkeit|freisprecheinrichtung|telefonieren über|telefonieren ueber)/i },
  { name: "Apple CarPlay / App-Connect aktivieren", price: 35, match: /^(?!.*wireless)(?=.*carplay).*$/i },
  { name: "Android Auto Wireless aktivieren", price: 35, match: /(?=.*android auto)(?=.*wireless)/i },
];

function curateDisplayGroup(
  entries: UnifiedCodingEntry[],
  group: "Licht" | "Infotainment",
  rules: CuratedDisplayRule[],
  idPrefix: string
): UnifiedCodingEntry[] {
  const candidates = entries.filter((entry) => entry.uiGroup === group);
  const otherEntries = entries.filter((entry) => entry.uiGroup !== group);

  const priority = group === "Licht" ? ["Coming Home / Leaving Home aktivieren", "Coming Home / Leaving Home Einstellungen anpassen", "US-Standlicht / US-Tagfahrlicht aktivieren", "Tagfahrlicht mit Heckleuchten aktivieren", "Ambientebeleuchtung – Farben erweitern bis zu 10", "Fußraumbeleuchtung freischalten / anpassen", "Lichthupe Einstellungen anpassen"] : ["Navigations- / Kartendarstellung anpassen", "Virtual Cockpit / Tacho Darstellung anpassen"];
  const ownership = new Map(candidates.map(entry => [entry, firstMatchingRule(entry, rules, priority)]));
  const curated = rules.flatMap((rule, index) => {
    const matches = candidates.filter((entry) => ownership.get(entry) === index);
    if (!matches.length) return [];

    const source = matches[0];
    const sfd = matches.some((entry) => entry.sfd === "Ja")
      ? "Ja" as const
      : matches.some((entry) => entry.sfd === "Unklar")
        ? "Unklar" as const
        : matches.some((entry) => entry.sfd === "Nein")
          ? "Nein" as const
          : undefined;

    return [{
      ...source,
      ...mergedEvidence(matches),
      id: `${idPrefix}-curated-${index}`,
      name: rule.name,
      price: rule.price,
      uiGroup: group,
      hardware: mergePrerequisites(...matches.map((entry) => entry.hardware), rule.hardware ?? hardwareForName(rule.name)),
      sfd,
    }];
  });

  return [...otherEntries, ...curated];
}

function curateLightAndInfotainmentEntries(entries: UnifiedCodingEntry[]): UnifiedCodingEntry[] {
  const light = curateDisplayGroup(entries, "Licht", curatedLightRules, "light");
  return curateDisplayGroup(light, "Infotainment", curatedInfotainmentRules, "infotainment");
}


// Preserve explicit offers when a matching entry exists for the selected vehicle.
const specificOffers: Array<{
  id: string; name: string; price: number; uiGroup: PlatformCodingGroup;
  match: RegExp; hardware: string;
}> = [
  { id: "aircare-memory", name: "Air Care – Einstellung speichern", price: 19, uiGroup: "Komfort", match: /air\s?care.*(?:speicher|zustand)/i, hardware: "Vorhandenes Air Care und kompatibles Klimasteuergerät erforderlich." },
  { id: "recirculation-memory", name: "Umluft – Einstellung speichern", price: 15, uiGroup: "Komfort", match: /umluft(?:einstellung|speicherung)?.*(?:speichern|speicherfunktion)/i, hardware: "Kompatibles Klimasteuergerät erforderlich." },
  { id: "seatheat-stepdown", name: "Sitzheizung automatisch zurückstufen", price: 19, uiGroup: "Komfort", match: /sitzheizung.*(?:automatisch zurückstufen|niedere stufe)/i, hardware: "Sitzheizung und kompatibles Klimasteuergerät erforderlich." },
  { id: "fan-profiles", name: "Lüftungsprofile freischalten", price: 19, uiGroup: "Komfort", match: /lüfterstufen.*sanft.*mittel.*intensiv/i, hardware: "Kompatible Klimaanlage und Infotainment erforderlich." },
  { id: "ambient-profile", name: "Ambientebeleuchtung – Farbe nach Fahrprofil", price: 19, uiGroup: "Licht", match: /ambient.*fahrprofil|fahrprofil.*ambient/i, hardware: "Mehrfarbige Ambientebeleuchtung und kompatible Steuergeräte erforderlich." },
  { id: "interior-tailgate", name: "Innenlicht beim Öffnen der Heckklappe", price: 15, uiGroup: "Licht", match: /innenbeleuchtung.*(?:öffnen|öffnung).*heckklappe/i, hardware: "Kompatible Innenbeleuchtung und Bordnetzsteuergerät erforderlich." },
  { id: "unlock-dsg", name: "Automatisch entriegeln bei DSG in P", price: 19, uiGroup: "Komfort", match: /automatisches\s+entsperren.*dsg.*parkposition|automatisches entriegeln bei dsg.wählhebel in p/i, hardware: "DSG und kompatibles Komfortsteuergerät erforderlich." },
  { id: "cockpit-values", name: "Digital Cockpit – zusätzliche Fahrdaten anzeigen", price: 19, uiGroup: "Infotainment", match: /(?:ladedruckanzeige|drehmomentanzeige|motorleistung|getriebetemperaturanzeige).*aid/i, hardware: "Kompatibles Digital Cockpit und verfügbare Fahrzeugdaten erforderlich; Anzeigen je nach Ausstattung." },
  { id: "laptimer", name: "Laptimer / Rundenzähler aktivieren", price: 19, uiGroup: "Infotainment", match: /laptimer|rundenzähler|rundenzaehler/i, hardware: "Kompatibles Kombiinstrument erforderlich." },
  { id: "maneuver-light", name: "Umfeldbeleuchtung als Manövrierlicht", price: 25, uiGroup: "Licht", match: /umfeldbeleuchtung.*manövrierleuchte/i, hardware: "Umfeldleuchten und geeignetes Area-View- oder Rückfahrkamera-High-Steuergerät erforderlich; Softwarestand prüfen." },
];

function separateSpecificOffers(entries: UnifiedCodingEntry[]) {
  const matched = new Set<UnifiedCodingEntry>();
  const offers = specificOffers.flatMap((rule) => {
    const candidates = entries.filter((entry) => rule.match.test(entry.name));
    if (!candidates.length) return [];
    candidates.forEach((entry) => matched.add(entry));
    const sfd = candidates.some((entry) => entry.sfd === "Ja") ? "Ja" as const
      : candidates.some((entry) => entry.sfd === "Unklar") ? "Unklar" as const
      : candidates.some((entry) => entry.sfd === "Nein") ? "Nein" as const : undefined;
    return [{ ...candidates[0], ...mergedEvidence(candidates), id: "specific-" + rule.id, name: rule.name,
      price: rule.price, uiGroup: rule.uiGroup, hardware: mergePrerequisites(...candidates.map((entry) => entry.hardware), rule.hardware), sfd }];
  });
  return { offers, remaining: entries.filter((entry) => !matched.has(entry)) };
}

/**
 * Identische Anzeige-Funktionen aus mehreren fahrzeug- und plattformweiten Quellen
 * nur einmal anbieten. Freischaltung und Anpassung bleiben eigene Funktionen.
 * Hinweise und SFD-Schutz des doppelten Eintrags gehen nicht verloren.
 */
function dedupePricedDisplayEntries(entries: UnifiedCodingEntry[]): UnifiedCodingEntry[] {
  const byName = new Map<string, UnifiedCodingEntry>();
  for (const entry of entries) {
    if (!hasDisplayPrice(entry.price)) continue;
    const key = codingNameKey(entry.name);
    if (!key) continue;
    const previous = byName.get(key);
    if (!previous) {
      byName.set(key, entry);
      continue;
    }
    const preferred = previous.source === "vehicle" ? previous :
      entry.source === "vehicle" ? entry : previous;
    const sfd = previous.sfd === "Ja" || entry.sfd === "Ja" ? "Ja" :
      previous.sfd === "Unklar" || entry.sfd === "Unklar" ? "Unklar" :
        previous.sfd === "Nein" || entry.sfd === "Nein" ? "Nein" : undefined;
    byName.set(key, {
      ...preferred,
      sfd,
      reviewOnly: Boolean(previous.reviewOnly || entry.reviewOnly),
      hardware: mergePrerequisites(previous.hardware, entry.hardware),
      interfaceInfo: mergePrerequisites(previous.interfaceInfo, entry.interfaceInfo),
      requirements: mergePrerequisites(previous.requirements, entry.requirements),
    });
  }
  return Array.from(byName.values());
}

// Shared by the configurator and every vehicle price page.
export function curateCodingEntries(entries: UnifiedCodingEntry[]): UnifiedCodingEntry[] {
  // Eintraege mit 0 Euro duerfen auch durch Sammelregeln keinen Preis erhalten.
  entries = entries.filter((entry) => hasDisplayPrice(entry.price));
  entries = entries.flatMap((entry) => /(?=.*wireless)(?=.*carplay)(?=.*android auto)/i.test(entry.name)
    ? [{ ...entry, id: entry.id + "-carplay", name: "Apple CarPlay Wireless aktivieren" }, { ...entry, id: entry.id + "-android", name: "Android Auto Wireless aktivieren" }]
    : [entry]);
  const selectedGolf7Offers = entries.filter((entry) => isSelectedGolf7OfferId(entry.id));
  // An undefined key means "unrelated offer", not "duplicate of the Golf 7 PDF".
  // Never treat unrelated entries with undefined keys as duplicates. The
  // model-specific VZE activation now has its own explicit overlap key.
  const selectedKeys = new Set(selectedGolf7Offers
    .map((entry) => selectedGolf7OfferKey(entry.name))
    .filter((key): key is string => Boolean(key)));
  entries = entries.filter((entry) => {
    if (isSelectedGolf7OfferId(entry.id)) return false;
    const key = selectedGolf7OfferKey(entry.name);
    return !key || !selectedKeys.has(key);
  });
  // Preserve the dedicated smartphone navigation offer and its exact device requirements instead
  // of merging it into generic cockpit design or navigation display settings.
  const smartphoneAid = entries.filter((entry) => isSmartphoneAidId(entry.id));
  entries = entries.filter((entry) => !isSmartphoneAidId(entry.id));
  const cockpitDesigns = entries.filter((entry) => /^(vehicle-)?cockpit-design-/.test(entry.id));
  const specific = separateSpecificOffers(entries.filter((entry) => !/^(vehicle-)?cockpit-design-/.test(entry.id)));
  const normalized = specific.remaining.map((entry) => {
    if (!/(coming[ -]home|leaving[ -]home)/i.test(entry.name)) return entry;
    return {
      ...entry,
      name: entry.name.replace(/(coming|leaving)-home/gi, "$1 Home"),
      uiGroup: "Licht" as const,
    };
  });
  const displayed = [...curateLightAndInfotainmentEntries(curateComfortEntries(curateAssistEntries(normalized))), ...specific.offers, ...cockpitDesigns, ...smartphoneAid, ...selectedGolf7Offers].map((entry) => {
    const smartphoneActivation = /(carplay|android auto|app-connect)/i.test(entry.name) && /(freischalt|aktivier)/i.test(entry.name);
    const startStopDeactivation = /start[- /]?stopp?/i.test(entry.name) && /deaktivier/i.test(entry.name);
    // Konkrete fahrzeugspezifische Assistenzangebote dürfen auswählbar sein.
    // Die nötige Hardware-/Lizenzprüfung bleibt als Hinweis bestehen.
    // Unbestätigte, rein plattformweite Referenzen behalten reviewOnly=true.
    const assistantActivation = entry.uiGroup === "Assistenz" && /(freischalt|aktivier)/i.test(entry.name);
    const reviewOnly = Boolean(entry.reviewOnly ||
      (assistantActivation && /adaptive spurführung|verkehrszeichenerkennung/i.test(entry.name)) ||
      (entry.uiGroup !== "Assistenz" && (smartphoneActivation || startStopDeactivation)));
    return { ...entry, price: servicePrice(entry.price), reviewOnly,
      // Bereits fahrzeugspezifisch beschriebene Lane-Assist-Hardware nicht mit
      // dem allgemeinen Kamera-/Lenkungs-Hinweis doppelt ausgeben.
      hardware: mergePrerequisites(
        entry.hardware,
        entry.uiGroup === "Assistenz" && /(lane assist|spurhalteassistent)/i.test(entry.name) && entry.hardware
          ? undefined
          : hardwareForName(entry.name),
      ),
      requirements: mergePrerequisites(
        entry.requirements,
        assistantActivation && !reviewOnly
          ? "Technische Machbarkeit vor Durchführung anhand von Ausstattung, Steuergeräten, Softwarestand und gegebenenfalls Funktionslizenzen prüfen."
          : undefined,
        reviewOnly ? "Vor Auftrag sind Teilenummern, Ausstattung, Softwarestand und gegebenenfalls vorhandene Funktionslizenzen zu prüfen. Erst nach Bestätigung buchbar." : undefined,
      ),
    };
  });
  return dedupePricedDisplayEntries(displayed);
}
