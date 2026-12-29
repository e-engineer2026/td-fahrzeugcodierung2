import {
  Armchair, AudioLines, Bluetooth, Camera, CarFront, CircleParking, CloudRain, DoorOpen,
  Fan, Gauge, KeyRound, Lightbulb, LockKeyhole, Monitor, Navigation,
  Palette, Radio, Route, ScanLine, ShieldCheck, Signpost, SlidersHorizontal, Smartphone,
  Snowflake, Sun, Thermometer, Timer, Wifi, Wrench, Zap, ArrowLeftRight, Eye, Power,
  CircleGauge, BellRing, PanelTop, Truck, BatteryCharging, Settings2, type LucideIcon
} from "lucide-react";

const symbols: [RegExp,LucideIcon][] = [
  [/carplay|android auto|app.?connect|full link|smartphone/i,Smartphone],
  [/wlan|wi.?fi/i,Wifi],[/bluetooth/i,Bluetooth],[/kamera|rückfahrbild/i,Camera],
  [/verkehrszeichen|schilder/i,Signpost],[/spur|lane assist/i,Route],
  [/acc\b|abstand|tempomat/i,CircleGauge],[/front assist|notbrems|sicherheit/i,ShieldCheck],
  [/park|pdc/i,CircleParking],[/spiegel|totwinkel/i,Eye],[/regen|wischer/i,CloudRain],
  [/ambient|farben/i,Palette],[/blink/i,ArrowLeftRight],[/tagfahr|helligkeit/i,Sun],
  [/licht|leucht|scheinwerfer|home/i,Lightbulb],[/schlüssel|keyless/i,KeyRound],
  [/verriegel|lock|diebstahl/i,LockKeyhole],[/tür|klappe|heckdeckel/i,DoorOpen],
  [/fenster|schiebe|dach/i,PanelTop],[/sitz|massage/i,Armchair],
  [/klima|lüft/i,Fan],[/heiz|temperatur/i,Thermometer],[/frost|winter/i,Snowflake],
  [/zeiger|tacho|geschwindigkeit|cockpit/i,Gauge],[/navigation|karte/i,Navigation],
  [/display|mib|video|anzeige|infotainment/i,Monitor],[/sound|audio|lautstärke/i,AudioLines],
  [/radio|dab/i,Radio],[/piep|warn|gong|ton/i,BellRing],[/anhänger|ahk/i,Truck],
  [/batterie|laden/i,BatteryCharging],[/start.?stop/i,Power],[/zeit|dauer/i,Timer],
  [/motor|dynamik|sport/i,Zap],[/diagnose|fehler/i,ScanLine],[/service/i,Wrench],
  [/assist/i,ShieldCheck],[/komfort/i,CarFront],[/anpass/i,SlidersHorizontal],
];

export default function CodingSymbol({name,group}:{name:string;group:string}) {
  const Icon=symbols.find(([pattern])=>pattern.test(name))?.[1] ??
    symbols.find(([pattern])=>pattern.test(group))?.[1] ?? Settings2;
  return <Icon className="td-symbol" aria-hidden="true" size={18}/>;
}
