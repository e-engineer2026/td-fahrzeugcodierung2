const $=id=>document.getElementById(id);
const tabs=[['Codierung','Funktionen & Preise','M3 7h8m4 0h6M3 17h3m4 0h11M11 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],['Nachrüstung','Wunsch anfragen','M14 4a6 6 0 0 0-6 8l-6 6 4 4 6-6a6 6 0 0 0 8-7l-4 4-4-4 4-5Z'],['Service & Diagnose','Batterie und Diagnose','M12 2 2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10M7 5l10 5']];

let brand='',tab=0,chosen=new Set(),last;
const key='td-'+profiles[0].brand+'-v1',money=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'}),wa=t=>'https://wa.me/4915563047044?text='+encodeURIComponent(t);
const period=p=>p.until?p.from+'–'+p.until:'ab '+p.from;
const modelKey=p=>p.gen+' · '+period(p);
const profile=()=>profiles.find(p=>p.brand===brand&&p.series===$('series').value&&modelKey(p)===$('model').value);
const car=()=>[brand,$('series').value,profile()?.gen,$('year').value].join(' ');
const available=g=>(profile()?.options||[]).filter(i=>items[i][0]===g);
function options(id,values,label){
 const el=$(id);
 el.replaceChildren(new Option(label,''),...values.map(v=>new Option(v,v)));
 el.disabled=!values.length;
}
function make(b){
 brand=b;
 options('series',[...new Set(profiles.filter(p=>p.brand===brand).map(p=>p.series))],'Modell wählen');
 generations();
}
function generations(){
 const matching=profiles.filter(p=>p.brand===brand&&p.series===$('series').value);
 options('model',matching.map(modelKey),'Generation wählen');
 if(matching.length===1)$('model').value=modelKey(matching[0]);
 years();
}
function years(){
 const p=profile(),end=p?.until||new Date().getFullYear();
 options('year',p?Array.from({length:Math.max(0,end-p.from+1)},(_,i)=>String(end-i)):[],'Jahr …');
 reset();
}
function reset(){
 chosen.clear();
 const p=profile(),year=$('year').value;
 tab=p&&!available(0).length?2:0;
 $('save').hidden=!year;
 $('remember').checked=!!last&&car()===last.label;
 $('vehicleNote').hidden=!p;
 if(p){
  const notes=[p.gen+' · '+period(p)+' · '+available(0).length+' Codierungen'];
  
  if(p.review)notes.push('Die Katalogangaben zur Baureihe oder zum Baujahr sind uneindeutig. Wir prüfen die Zuordnung vor der Terminbestätigung.');
  if(year&&+year<=2007)notes.push('Bei älteren Steuergeräten prüfen wir die Kompatibilität der Diagnoseschnittstelle vorab.');
  $('vehicleNote').textContent=notes.join(' ');
 }
 render();sum();
}
$('series').onchange=generations;$('model').onchange=years;
$('year').onchange=()=>{reset();if($('year').value)$('choices').scrollIntoView()};
function lastButton(){
 $('last').hidden=!last;
 $('last').textContent=last?'Zuletzt gewählt · '+last.label+' →':'';
}
$('remember').onchange=()=>{
 try{
  if($('remember').checked){
   last={brand,series:$('series').value,model:$('model').value,year:$('year').value,label:car()};
   localStorage.setItem(key,JSON.stringify(last));
  }else{localStorage.removeItem(key);last=null}
  lastButton();
 }catch{last=null;$('remember').checked=false;lastButton()}
};
try{
 const saved=JSON.parse(localStorage.getItem(key));
 const p=profiles.find(p=>p.brand===saved?.brand&&p.series===saved.series&&modelKey(p)===saved.model);
 if(p&&/^\d{4}$/.test(saved.year)&&+saved.year>=p.from&&+saved.year<=(p.until||new Date().getFullYear())){
  last={...saved,label:[p.brand,p.series,p.gen,saved.year].join(' ')};
 }
}catch{}
lastButton();
$('last').onclick=()=>{if(!last)return;make(last.brand);$('series').value=last.series;generations();$('model').value=last.model;years();$('year').value=last.year;reset();$('choices').scrollIntoView()};
const batteryId=items.length;
const batteryNotes={
 Ford:'Bei vorhandenem Batteriesensor setzen wir nach dem Wechsel das Batteriemanagement zurück.',
 MAN:'Wir registrieren die neue Batterie und passen Kapazität und Typ an, soweit unterstützt.',
 Nissan:'Bei geeigneten Varianten setzen wir nach dem Wechsel die gespeicherten Entladewerte zurück.',
 Toyota:'Bei geeigneten Varianten initialisieren wir nach dem Wechsel die gespeicherten Stromwerte.'
};
items.push([2,'Batterie anlernen',35,batteryNotes[profiles[0].brand]+' Nur 12-V-Batterien. Keine Hochvoltarbeiten.','Service']);
// Keep published prices and enquiry totals in sync with the central administration.
const priceCatalog=profiles[0].brand;
const basePrices=items.map(entry=>[...entry]);
let pricingReady=false,pricingError=false;
let priceRequest;
async function refreshPrices(){
 if(priceRequest)priceRequest.abort();
 const current=new AbortController();priceRequest=current;
 try{
  const response=await fetch('/api/service-prices',{cache:'no-store',signal:current.signal});
  if(!response.ok)throw Error('prices unavailable');
  const data=await response.json();
  if(!data.prices||typeof data.prices!=='object'||Array.isArray(data.prices))throw Error('invalid prices');
  if(current.signal.aborted)return;
  let changed=!pricingReady;
  basePrices.forEach((base,i)=>{
   const key=JSON.stringify(['brand',priceCatalog,base[1],base[2],base[4]]);
   const value=Object.prototype.hasOwnProperty.call(data.prices,key)?data.prices[key]:null;
   const price=Number.isInteger(value)&&value>=1&&value<=9999?value:base[2];
   if(items[i][2]!==price){items[i][2]=price;changed=true}
  });
  pricingReady=true;pricingError=false;
  
  if(changed){render();sum()}
 }catch{
  if(current.signal.aborted)return;
  pricingReady=false;pricingError=true;
  
  render();sum();
 }
}
function needsCheck(i){return i===batteryId}
function noteFor(i){return items[i][3]}
function line(i){
 const [,title,price]=items[i],note=noteFor(i),name=title+(needsCheck(i)?' (auf Anfrage)':'');
 return '<div class="item row"><label><input type="checkbox" data-item="'+i+'" '+(chosen.has(i)?'checked':'')+'> '+name+'</label>'+(note?'<button type="button" aria-label="Hinweise zu '+name+'" data-note="'+i+'">ⓘ</button>':'')+'<strong>'+price+' €</strong></div>';
}
function render(){
 const ready=!!$('year').value;
 $('tiles').innerHTML=tabs.map(([t,h,d],i)=>{
  const count=available(i).length,disabled=!ready||(!i&&!count);
  const caption=ready&&i===0?count?count+' Leistungen':'Nicht gelistet':h;
  return '<button '+(disabled?'disabled':'')+' aria-pressed="'+(ready&&tab===i)+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'+t+'<small>'+caption+'</small></button>';
 }).join('');
 [...$('tiles').children].forEach((el,i)=>el.onclick=()=>{tab=i;render();$('list').scrollIntoView()});
 $('list').hidden=!ready;
 if(!ready){$('list').innerHTML='';return}
 if(!pricingReady){$('list').innerHTML='<p role="status">'+(pricingError?'Preise derzeit nicht verfügbar. Bitte Seite neu laden.':'Aktuelle Preise werden geladen …')+'</p>';return}
 let html='<div class="eyebrow">'+car()+'</div><h2>'+tabs[tab][0]+'</h2>';
 if(tab===2){
  html+=line(batteryId)+'<p class="model-help">Nur bei erforderlichem Anlernen der 12-V-Batterie. Wir prüfen die Ausstattung vorab. '+items[batteryId][2]+' € nur bei Durchführung.</p>';
  html+='<p>Diagnose für dein Fahrzeug individuell anfragen.</p><a class="btn" href="'+wa('Hallo, ich möchte für '+car()+' eine Diagnose anfragen.')+'">Diagnose anfragen →</a>'}else if(tab===1){
  html+='<p>Welche '+'Nachrüstung'+' interessiert dich?</p><a class="btn" href="'+wa('Hallo, ich suche für '+car()+' eine '+tabs[tab][0]+'. Mein Wunsch: ')+'">Per WhatsApp anfragen →</a>';
 }else{
  const ids=available(tab),groups=[...new Set(ids.map(i=>items[i][4]))];
  html+='<p class="model-help">Preise gelten pro Leistung. Wir prüfen vorab, was bei deiner Motorisierung, Ausstattung und Software möglich und zulässig ist.</p>';
  if(ids.length>6)html+='<input type="search" id="filter" placeholder="Leistung suchen …" aria-label="Leistung suchen">';
  for(const [index,group] of groups.entries()){
   const rows=ids.filter(i=>items[i][4]===group);
   html+='<details class="group" '+(index===0||ids.length<=12||rows.some(i=>chosen.has(i))?'open':'')+'><summary>'+group+'<span>'+rows.length+'</span></summary>'+rows.map(line).join('')+'</details>';
  }
  html+='<p id="noResult" hidden>Keine passende Leistung gefunden. Probiere einen kürzeren Suchbegriff.</p>';
 }
 $('list').innerHTML=html;
 if(tab!==2 && $('filter'))$('filter').oninput=()=>{
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  const q=norm($('filter').value);let hits=0;
  $('list').querySelectorAll('details').forEach((el,index)=>{
   let count=0;
   el.querySelectorAll('.item').forEach(row=>{
    const i=+row.querySelector('input').dataset.item;
    row.hidden=!norm(items[i][1]+items[i][3]+items[i][4]).includes(q);
    if(!row.hidden)count++;
   });
   el.hidden=!count;el.open=!!q||index===0||el.querySelector('input:checked')!==null;
   el.querySelector('summary span').textContent=count;hits+=count;
  });
  $('noResult').hidden=!!hits;
 };
$('list').querySelectorAll('[data-note]').forEach(el=>el.onclick=()=>{const x=items[el.dataset.note];$('info').querySelector('strong').textContent=x[1];$('info').querySelector('p').textContent=noteFor(+el.dataset.note);$('info').showModal()});
$('list').querySelectorAll('input').forEach(el=>el.onchange=()=>{const i=+el.dataset.item;if(!Number.isInteger(i))return;if(el.checked){chosen.add(i)}else chosen.delete(i);sum()})
}
function sum(){
 if(!pricingReady){$('cart').hidden=true;$('cart').innerHTML='';$('bag').textContent='Auswahl';$('bag').href=$('next').href='#vehicle';$('next').textContent='Termin';$('wa').href=wa('Hallo, ich möchte einen Termin anfragen. '+($('year').value?car():priceCatalog));return;}
let raw=0,extra=0,lines=[];for(const i of chosen){const x=items[i];if(x[0])extra+=x[2];else raw+=x[2];lines.push(x[1]+(needsCheck(i)?' (auf Anfrage)':'')+' · '+x[2]+' €')}
const goal=[50,100,150,200].find(n=>raw<n),rate=raw<50?0:raw<100?10:raw<150?15:raw<200?20:25,total=([...chosen].some(needsCheck)?'Richtpreis ':'')+money(extra+raw*(1-rate/100)),n=chosen.size;
document.querySelectorAll('.steps b').forEach((el,i)=>el.classList.toggle('active',i===(n?2:$('year').value?1:0)));
$('bag').textContent=n?'Warenkorb · '+n:'Auswahl · 0';$('next').textContent=n?total+' →':'Termin';$('bag').href=$('next').href=n?'#cart':$('year').value?'#choices':'#vehicle';
$('cart').hidden=!n;$('wa').href=wa('Hallo, ich möchte einen Termin in Leipzig anfragen. '+($('year').value?car():profiles[0].brand)+(n?'\n'+lines.join('\n')+'\nGesamt '+total:''));
if(!n){$('cart').innerHTML='';return;}
$('cart').innerHTML='<h2>Deine Auswahl</h2>'+[...chosen].map((i,j)=>'<div class="row item">'+lines[j]+'<button aria-label="'+items[i][1]+' entfernen" data-remove="'+i+'">×</button></div>').join('')+(raw?'<progress value="'+raw+'" max="'+(goal||200)+'"></progress><small>'+(goal?'Noch '+money(goal-raw)+' bis '+(goal/10+5)+' % Rabatt':'Maximalrabatt erreicht')+'</small>':'')+(rate?'<p class="accent">Du sparst '+money(raw*rate/100)+' ('+rate+' %)</p>':'')+'<hr><h3 class="row">Gesamt <span>'+total+'</span></h3><small>Vor Ort in Leipzig-Süd · Der Termin wird persönlich vereinbart.</small><a class="btn" href="'+$('wa').href+'">Termin per WhatsApp anfragen →</a>';
$('cart').querySelectorAll('button').forEach(el=>el.onclick=()=>{chosen.delete(+el.dataset.remove);render();sum()})
}
make(profiles[0].brand);
if($('series').options.length===2){$('series').selectedIndex=1;generations()}
const requestModel=new URLSearchParams(location.search);
const requested=profiles.find(p=>['brand','series','gen','from'].every(k=>String(p[k])===requestModel.get(k)));
if(requested){
 make(requested.brand);
 $('series').value=requested.series;
 generations();
 $('model').value=modelKey(requested);
 years();
}

refreshPrices();window.addEventListener('focus',refreshPrices);window.setInterval(refreshPrices,30000);
