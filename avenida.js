// One shared floor selector and camera for the complete transport complex.
let mallSelected=null,mallReady=false,mallError=false;
const mallFloors=[],mallNames={},mallUnits={},stationRenderer=render;
let mallBoard=null;
// The north edge now includes the bus-terminal volume, not just the retail outline.
// Approximate registration, not a survey or proof of floor-to-floor connections.
// Each ECE drawing has its own margins. Use the same three shell landmarks
// on every floor: the rounded end's tangent and both terminal-side corners.
const mallFloorMatrices = [
  { left: 86.89, right: 928.67, top: 201.53, bottom: 409.17 },
  { left: 84.42, right: 930.42, top: 205.74, bottom: 406.46 },
  { left: 84.73, right: 930.57, top: 208.89, bottom: 415.59 }
].map(({left, right, top, bottom}) => {
  const [westX, westY] = [187.10, 314.78];
  const [nearX, nearY] = [578.43, 392.63];
  const [farX, farY] = [560.34, 482.79];
  const a = (nearX - westX) / (right - left);
  const b = (nearY - westY) / (right - left);
  const c = (farX - nearX) / (bottom - top);
  const d = (farY - nearY) / (bottom - top);
  return new DOMMatrix([a, b, c, d, westX - a*left - c*top, westY - b*left - d*top]);
});
const stationUnitLevels={};
const mallFloorOf=id=>id.startsWith('pkp-')?stationUnitLevels[id]:({'1013':0,'1016':1,'1019':2})[id.slice(1,5)];
const floorName=n=>n===0?(english?'Ground floor':'Parter'):(n>0?'+':'')+n;
function cameraMall(){zoom=2;pan=[(525-410)*zoom,(360-385)*zoom]}
function unitName(id){return mallNames[id]||(+id.split('-')[1]>=10000?(english?'Service point — see icon':'Punkt usługowy — zobacz ikonę'):(english?'Unit without a description':'Lokal bez opisu'))}
function levelButtons(){$('.levels').innerHTML=[2,1,0,-1].map(n=>`<button data-level="${n}" class="${n===level?'active':''}" aria-pressed="${n===level}">${n===-1?'−1':n>0?'+'+n:n}</button>`).join('');document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{level=+b.dataset.level;mallSelected=null;$('#mall-selection').textContent=english?'Choose a unit or search by name.':'Wybierz lokal lub wyszukaj nazwę.';render()})}
function selectMall(id){mallSelected=id;level=mallFloorOf(id);cameraMall();render();$('#mall-selection').textContent=unitName(id)+' · '+floorName(level)}
function mallCode(id){return mallUnits[id]?.code||''}
function mallResultLabel(id,name){return name+(mallCode(id)?' · '+mallCode(id):'')+' · '+floorName(mallFloorOf(id))}
function mallResults(){const q=$('#mall-search').value.trim().toLocaleLowerCase('pl'),box=$('#mall-results');box.replaceChildren();if(!q)return;const matches=Object.entries(mallNames).filter(([id,name])=>name.toLocaleLowerCase('pl').includes(q)||mallCode(id).toLocaleLowerCase('pl')===q).sort(([a],[b])=>Number(mallCode(b).toLocaleLowerCase('pl')===q)-Number(mallCode(a).toLocaleLowerCase('pl')===q)).slice(0,8);if(!matches.length){box.textContent=english?'No matching units.':'Nie znaleziono lokalu.';return}for(const [id,name]of matches){const b=document.createElement('button');b.textContent=mallResultLabel(id,name);b.onclick=()=>selectMall(id);box.append(b)}}
function updateUnifiedText(){$('.notice').textContent=english?'DRAFT MAP • Website under construction.':'MAPA ROBOCZA • Strona w budowie.';$('#mall-search').setAttribute('aria-label',english?'Search a unit':'Szukaj lokalu');$('label[for="mall-search"]').textContent=english?'FIND A UNIT':'ZNAJDŹ LOKAL';$('.mall-hint').textContent=english?'Tap a unit to see its floor and opening hours.':'Dotknij lokalu, aby sprawdzić piętro i godziny.';$('.source-link').textContent=english?'Official Avenida map ↗':'Oficjalny plan Avenidy ↗';const keys=$('.map-bottom').querySelectorAll(':scope > span');keys[0].innerHTML='<i class="key platform"></i>'+(english?'Platforms / units':'Perony / lokale');keys[1].innerHTML='<i class="key path"></i>'+(english?'Demo route':'Trasa demo');keys[2].textContent=english?'Hatching: incomplete plan':'Kreskowanie: brak pełnego rzutu';if(mallSelected)$('#mall-selection').textContent=unitName(mallSelected)+' · '+floorName(level)}
function zoneLabel(x,y,text,small){return txt(x,y,text,9,'#adbac7','text-anchor="middle" paint-order="stroke" stroke="#1e2936" stroke-width="2"')+(small?txt(x,y+11,small,6.5,'#adbac7','text-anchor="middle" paint-order="stroke" stroke="#1e2936" stroke-width="2"'):'')}
// Avenida service-target suffixes, matched to the pictograms on each source plan.
const facilityTypes=[
  {1:'wc',2:'lift',3:'lift',4:'escalator',5:'stairs',6:'stairs'},
  {0:'lift',1:'lift',2:'lift',3:'lift',5:'wc',6:'stairs',7:'stairs',8:'stairs',9:'stairs',11:'escalator',13:'escalator'},
  {0:'lift',1:'lift',2:'lift',3:'stairs',4:'stairs',5:'stairs',6:'stairs',7:'wc',8:'wc',9:'lift',11:'lift'}
];
const facilities=[[],[],[]];
function readFacilities(doc,i){
  const targets=doc.querySelector('#service-targets');
  facilities[i]=[];
  for(const el of targets.children){
    const type=facilityTypes[i][Number(el.id.split('-')[1])-10000];
    if(!type)continue;
    const x=+el.getAttribute('x')+el.getAttribute('width')/2;
    const y=+el.getAttribute('y')+el.getAttribute('height')/2;
    const point=mallFloorMatrices[i].transformPoint({x,y});
    facilities[i].push({type,x:point.x,y:point.y});
  }
  for(const item of mallBoard?.facilities?.[i]||[]){const point=mallFloorMatrices[i].transformPoint(item);if(!facilities[i].some(f=>f.type===item.type&&Math.hypot(f.x-point.x,f.y-point.y)<4))facilities[i].push({type:item.type,x:point.x,y:point.y});}
  targets.remove();
  doc.querySelector('#service-icons').remove();
}
function drawFacilities(root){
  const icons={
    atm:['Bankomat','ATM','#e6c96f','<rect x="-6" y="-7" width="12" height="9" rx="1"/><path d="M-3-3H3 M-3 1V7H3V1"/>'],
    wc:['WC','WC','#9ad9ff','<text x="0" y="3.1" font-size="9" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none">WC</text>'],
    lift:['Winda','Lift','#80e2c6','<path d="M-4 5V-5m-2.7 2.8L-4-5l2.7 2.8M4-5V5m-2.7-2.8L4 5l2.7-2.8"/>'],
    stairs:['Schody','Stairs','#edf3f9','<path d="M-7 5h4V1h4v-4h4v-3h2"/>'],
    escalator:['Schody ruchome','Escalator','#edf3f9','<path d="M-7 2h3l6-6h4a1.6 1.6 0 0 1 0 3H3L-3 5h-4a1.5 1.5 0 0 1 0-3Zm4-1v-3"/><circle cx="-3" cy="-5" r=".8"/>']
  };
  const size=Math.min(10,Math.max(4.4,22/zoom));
  for(const {type,x,y} of facilities[level]||[]){
    const [pl,en,color,glyph]=icons[type],label=english?en:pl;
    root.insertAdjacentHTML('beforeend',`<g class="facility" role="img" aria-label="${label}" transform="translate(${x} ${y}) scale(${size/20})" color="${color}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><title>${label}</title><rect x="-10" y="-10" width="20" height="20" rx="5" fill="#152331" stroke-width="1"/>${glyph}</g>`);
  }
  return size;
}
function doorSymbol(){
  return `<path d="M-1.6 -3.8H3V3.8H-1.6Z" fill="#263443"/>
      <path d="M0 -4.5V-3.7H3.7 M0 4.5V3.7H3.7" stroke="#e0e9ef" stroke-width=".65"/>
      <path d="M3.7 -3.7A3.7 3.7 0 0 1 0 0 A3.7 3.7 0 0 1 3.7 3.7" stroke="#a5b7c8" stroke-width=".32"/>`;
}
function groundFloorDoors(){
  const m=mallFloorMatrices[0], angle=Math.atan2(m.b,m.a)*180/Math.PI-90;
  return [528,678.4,838.145].map(center=>{
    const {x,y}=m.transformPoint({x:center,y:409.92});
    return `<g class="mall-door" transform="translate(${x} ${y}) rotate(${angle})" fill="none" aria-label="${english?'Doors':'Drzwi'}">${doorSymbol()}</g>`;
  }).join('');
}
function busGeometry(){
  // ZKZL schematic rotated 180°. Use the floor transform so the doors meet the recessed facade.
  const m=mallFloorMatrices[0], origin=m.transformPoint({x:928.67,y:201.53});
  const sx=Math.hypot(m.a,m.b),sy=Math.hypot(m.c,m.d);
  const x=(923.08-928.67)*sx, y=(323.39-201.53)*sy;
  const door=english?'Bus terminal doors':'Drzwi na plac autobusowy';
  let s=`<g class="bus-bays" transform="matrix(${m.a/sx} ${m.b/sx} ${m.c/sy} ${m.d/sy} ${origin.x} ${origin.y})">
    <g fill="none" stroke-linejoin="round">
      <path d="M10 93V25 Q10 12 25 12H78 M46 97V36 Q46 22 70 22H79" stroke="#718aa3" opacity=".09" stroke-width="10"/>
      <path d="M26 96V38 Q26 33 23 30 C17 24 21 18 28 18 C36 18 39 25 33 31 Q30 34 30 38V96" fill="#435364" stroke="#8296a7" stroke-width=".55"/>
      <path d="M28 93V38 M48 27Q52 21 70 21H78" stroke="#8296a7" stroke-width=".45" stroke-dasharray="3 3"/>
      <path d="M0 5H2V49H0 M0 58H2V92" stroke="#8194a5" stroke-width=".55"/>
    </g>
    <g transform="translate(${x} ${y})" aria-label="${door}" fill="none">
      ${doorSymbol()}
      <path d="M4 -2.5H28 M32 -2.5H40 M4 2.5H28 M32 2.5H40" stroke="#c3cfda" stroke-width=".62" stroke-dasharray=".8 1.1"/>
    </g>`;
  function bay(n,u,v,angle){
    // Open-ended pavement markings, with upright numbers.
    s+=`<path transform="translate(${u} ${v}) rotate(${angle})" d="M-6.5 -2.65H6.5V2.65H-6.5" fill="none" stroke="#9eafbf" stroke-width=".52" opacity=".87"/>`;
    s+=`<g transform="translate(${u} ${v}) rotate(-11.25)">${txt(0,0,n,4.2,'#e5edf4','text-anchor="middle" dominant-baseline="central"')}</g>`;
  }
  [12,20,28,36,44,63,71,79,87].forEach((v,i)=>bay(i+1,11,v,146));
  [91,83,75,67,59,43,35].forEach((v,i)=>bay(i+10,45,v,-34));
  [39,54,69].forEach((u,i)=>bay(19-i,u,14,0));
  return s+'</g>';
}
render=function(){stationRenderer();levelButtons();updateUnifiedText();const root=svg.querySelector(':scope > g');const parking=STATION.buildings.find(b=>b.kind==='parking'),bus=STATION.buildings.find(b=>b.kind==='bus');const defs=svg.querySelector('defs');defs.insertAdjacentHTML('beforeend',`<pattern id="missing-plan" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="6" stroke="#adbac7" stroke-width=".65" opacity=".45"/></pattern>`);
if(level>=0&&level<=2&&mallReady){
  // The detailed floor supplies its own exterior. Keep the rough outline as a loading fallback.
  root.querySelector('[data-building="mall"]')?.remove();
  if(level === 2) root.querySelector('[data-building="bus"]')?.remove();
  const outer=document.createElementNS('http://www.w3.org/2000/svg','g');outer.setAttribute('class','unified-mall');const wrapper=document.createElementNS('http://www.w3.org/2000/svg','g');const {a,b,c,d,e,f}=mallFloorMatrices[level];wrapper.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${e} ${f})`);wrapper.setAttribute('class','mall-plan');wrapper.innerHTML=mallFloors[level];outer.append(wrapper);root.append(outer);for(const el of wrapper.querySelectorAll('[data-shop]')){const id=el.dataset.shop;el.classList.toggle('selected',id===mallSelected);el.onclick=()=>selectMall(id);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectMall(id)}}}}
if(!mallReady)$('#mall-selection').textContent=mallError?(english?'Floor plans failed to load. Refresh to retry.':'Nie udało się wczytać planów. Odśwież stronę.'):(english?'Loading floor plans…':'Wczytywanie planów…');
let overlays='';if(level===0){
  root.querySelector('[data-building="bus"]')?.remove();
  overlays+=groundFloorDoors()+busGeometry()+zoneLabel(576,509,english?'BUS TERMINAL':'DWORZEC AUTOBUSOWY',english?'19 bays · schematic':'19 stanowisk · schemat');
  overlays+=zoneLabel(259,356,'P A–B',english?'2 levels · interior plan missing':'2 poziomy · brak rzutu wnętrz');}
if(level===1){overlays+=`<polygon points="${pts(bus.points)}" fill="#303e4e" stroke="#9aabba" stroke-width="1"/>`;}

if(level>0){overlays+=`<g aria-label="Parking C D E — obrys trzech poziomów, pełne rzuty nieznane"><polygon points="${pts(parking.points)}" fill="#263443" fill-opacity=".75" stroke="#adbac7" stroke-width="1" stroke-dasharray="4 2"/><polygon points="${pts(parking.points)}" fill="url(#missing-plan)"/></g>`+zoneLabel(444,337,'P C–D–E',english?(level===1?'Access to C · full plans missing':'Access to E · full plans missing'):(level===1?'Dojście do C · brak pełnych rzutów':'Dojście do E · brak pełnych rzutów'));}
// Keep the station hall footprint visible on its own level.
if(level===1){const h=STATION.buildings.find(b=>b.kind==='hall');overlays+=`<polygon points="${pts(h.points)}" fill="#435467" stroke="#9aabba" stroke-width="1"/>`+zoneLabel(566,354,english?'STATION HALL':'HALA DWORCA');}
root.insertAdjacentHTML('beforeend',overlays);
};
$('#mall-search').oninput=mallResults;$('#focus-mall').onclick=()=>{cameraMall();render()};

async function loadMall(){try{const responses=await Promise.all([fetch('avenida/names.json?v=20261228-07.2',{cache:'no-cache'}),fetch('avenida/board-2026-12-17.json?v=20261228-07.2',{cache:'no-cache'}),...Array.from({length:3},(_,i)=>fetch('avenida/level-'+i+'.svg?v=20261228-07.2',{cache:'no-cache'}))]);if(responses.some(r=>!r.ok))throw Error('Missing floor data');Object.assign(mallNames,await responses[0].json());mallBoard=await responses[1].json();Object.assign(mallUnits,mallBoard.units);const raw=await Promise.all(responses.slice(2).map(r=>r.text()));const colors={'#dedde0':'#263443','#c7c8ca':'#263443','#676767':'#8194a5','#d0de97':'#435467','#c5add4':'#435467','#84c2cf':'#435467','#fff':'#eef2f5','#32304e':'#1e2936','#2c304f':'#eef2f5'};for(let i=0;i<3;i++){const doc=new DOMParser().parseFromString(raw[i],'image/svg+xml');if(doc.querySelector('parsererror'))throw Error('Invalid SVG');readFacilities(doc,i);for(const e of doc.querySelectorAll('*')){if(['script','foreignObject','image'].includes(e.localName)){e.remove();continue}for(const a of [...e.attributes])if(a.name.startsWith('on')||a.name.includes('href'))e.removeAttribute(a.name);for(const a of ['fill','stroke'])if(colors[e.getAttribute(a)])e.setAttribute(a,i===0&&e.getAttribute(a)==='#2c304f'?'#1e2936':colors[e.getAttribute(a)]);const id=e.id;if(/^p10(13|16|19)-\d+$/.test(id)){e.dataset.shop=id;e.setAttribute('class','mall-shop');e.setAttribute('role','button');e.setAttribute('tabindex','0');const name=mallNames[id]||(+id.split('-')[1]>=10000?(english?'Service point — see icon':'Punkt usługowy — zobacz ikonę'):(english?'Unit without a description':'Lokal bez opisu'));e.setAttribute('aria-label',mallResultLabel(id,name));const title=doc.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=name;e.append(title)}e.removeAttribute('id')}mallFloors[i]=doc.documentElement.innerHTML;}mallReady=true;$('#mall-selection').textContent=english?'Choose a floor or tap a unit.':'Wybierz piętro lub dotknij lokalu.';render()}catch(e){mallError=true;$('#mall-selection').textContent=english?'Floor plans could not load. Refresh the page to retry.':'Nie udało się wczytać planów. Odśwież stronę, aby spróbować ponownie.';$('#mall-selection').setAttribute('role','alert')}}
render();loadMall();
