// One shared floor selector and camera for the complete transport complex.
let mallSelected=null,mallReady=false,mallError=false;
const mallFloors=[],mallNames={},stationRenderer=render;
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
function cameraMall(){zoom=2;pan=[(525-380)*zoom,(360-385)*zoom]}
function unitName(id){return mallNames[id]||(+id.split('-')[1]>=10000?(english?'Service point — see icon':'Punkt usługowy — zobacz ikonę'):(english?'Unit without a description':'Lokal bez opisu'))}
function levelButtons(){$('.levels').innerHTML=[2,1,0,-1].map(n=>`<button data-level="${n}" class="${n===level?'active':''}" aria-pressed="${n===level}">${n===-1?'−1':n>0?'+'+n:n}</button>`).join('');document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{level=+b.dataset.level;mallSelected=null;$('#mall-selection').textContent=english?'Choose a unit or search by name.':'Wybierz lokal lub wyszukaj nazwę.';render()})}
function selectMall(id){mallSelected=id;level=mallFloorOf(id);cameraMall();render();$('#mall-selection').textContent=unitName(id)+' · '+floorName(level)}
function mallResults(){const q=$('#mall-search').value.trim().toLocaleLowerCase('pl'),box=$('#mall-results');box.replaceChildren();if(!q)return;const matches=Object.entries(mallNames).filter(([,name])=>name.toLocaleLowerCase('pl').includes(q)).slice(0,8);if(!matches.length){box.textContent=english?'No matching units.':'Nie znaleziono lokalu.';return}for(const [id,name]of matches){const b=document.createElement('button');b.textContent=name+' · '+floorName(mallFloorOf(id));b.onclick=()=>selectMall(id);box.append(b)}}
function updateUnifiedText(){$('.notice').textContent=english?'DRAFT MAP • Website under construction.':'MAPA ROBOCZA • Strona w budowie.';$('#mall-search').setAttribute('aria-label',english?'Search a unit':'Szukaj lokalu');$('label[for="mall-search"]').textContent=english?'FIND A UNIT':'ZNAJDŹ LOKAL';$('.mall-hint').textContent=english?'Tap a unit to see its floor and opening hours.':'Dotknij lokalu, aby sprawdzić piętro i godziny.';$('.source-link').textContent=english?'Official Avenida map ↗':'Oficjalny plan Avenidy ↗';const keys=$('.map-bottom').querySelectorAll(':scope > span');keys[0].innerHTML='<i class="key platform"></i>'+(english?'Platforms / units':'Perony / lokale');keys[1].innerHTML='<i class="key path"></i>'+(english?'Demo route':'Trasa demo');keys[2].textContent=english?'Hatching: incomplete plan':'Kreskowanie: brak pełnego rzutu';if(mallSelected)$('#mall-selection').textContent=unitName(mallSelected)+' · '+floorName(level)}
function zoneLabel(x,y,text,small){return txt(x,y,text,9,'#adbac7','text-anchor="middle" paint-order="stroke" stroke="#1e2936" stroke-width="2"')+(small?txt(x,y+11,small,6.5,'#adbac7','text-anchor="middle" paint-order="stroke" stroke="#1e2936" stroke-width="2"'):'')}
function busGeometry(){let s='';const local=(u,v)=>[537.56+40.87*u-17.74*v,384.55+8.08*u+87.78*v];const shape=pp=>`<polygon points="${pts(pp.map(p=>local(...p)))}" fill="#435467" stroke="#9aabba" stroke-width=".5"/>`;
// Schematic bay positions preserve the official numbering order, not measured dimensions.
for(let n=1;n<=9;n++){const v=.93-(n-1)*.095;s+=shape([[.08,v-.035],[.34,v-.06],[.37,v],[.08,v+.025]]);const p=local(.2,v);s+=txt(p[0],p[1]+1.6,n,4.5,'#eef2f5','text-anchor="middle"');}
for(let n=10;n<=16;n++){const v=.12+(n-10)*.11;s+=shape([[.65,v-.025],[.91,v-.05],[.93,v+.01],[.67,v+.035]]);const p=local(.8,v);s+=txt(p[0],p[1]+1.6,n,4.5,'#eef2f5','text-anchor="middle"');}
for(let n=17;n<=19;n++){const u=.42+(n-17)*.16;s+=shape([[u,.94],[u+.12,.94],[u+.12,.99],[u,.99]]);const p=local(u+.06,.975);s+=txt(p[0],p[1],n,3.5,'#eef2f5','text-anchor="middle"');}
s+=line([local(.47,.06),local(.47,.84),local(.51,.91),local(.6,.91),local(.64,.84),local(.64,.06)],'#9aabba',.7);return s;}
render=function(){stationRenderer();levelButtons();updateUnifiedText();const root=svg.querySelector(':scope > g');const parking=STATION.buildings.find(b=>b.kind==='parking'),bus=STATION.buildings.find(b=>b.kind==='bus');const defs=svg.querySelector('defs');defs.insertAdjacentHTML('beforeend',`<pattern id="missing-plan" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="6" stroke="#adbac7" stroke-width=".65" opacity=".45"/></pattern><clipPath id="mall-ground-clip"><path d="M-1000 -1000H2000V2000H-1000Z M${bus.points.map(p=>p.join(' ')).join(' L')} Z" clip-rule="evenodd" fill-rule="evenodd"/></clipPath>`);
if(level>=0&&level<=2&&mallReady){
  // The detailed floor supplies its own exterior. Keep the rough outline as a loading fallback.
  root.querySelector('[data-building="mall"]')?.remove();
  if(level === 2) root.querySelector('[data-building="bus"]')?.remove();
  const outer=document.createElementNS('http://www.w3.org/2000/svg','g');outer.setAttribute('class','unified-mall');if(level<2)outer.setAttribute('clip-path','url(#mall-ground-clip)');const wrapper=document.createElementNS('http://www.w3.org/2000/svg','g');const {a,b,c,d,e,f}=mallFloorMatrices[level];wrapper.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${e} ${f})`);wrapper.setAttribute('class','mall-plan');wrapper.innerHTML=mallFloors[level];outer.append(wrapper);root.append(outer);for(const el of wrapper.querySelectorAll('[data-shop]')){const id=el.dataset.shop;el.classList.toggle('selected',id===mallSelected);el.onclick=()=>selectMall(id);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectMall(id)}}}}
if(!mallReady)$('#mall-selection').textContent=mallError?(english?'Floor plans failed to load. Refresh to retry.':'Nie udało się wczytać planów. Odśwież stronę.'):(english?'Loading floor plans…':'Wczytywanie planów…');
let overlays='';if(level===0){overlays+=`<polygon points="${pts(bus.points)}" fill="#303e4e" stroke="#9aabba" stroke-width="1"/>`+busGeometry()+zoneLabel(604,445,english?'BUS TERMINAL':'DWORZEC AUTOBUSOWY',english?'19 bays · schematic':'19 stanowisk · schemat');overlays+=line([[567,439],[581,442]],'#9aabba',.8);overlays+=zoneLabel(286,370,'P A–B',english?'2 levels · interior plan missing':'2 poziomy · brak rzutu wnętrz');}
if(level===1){overlays+=`<polygon points="${pts(bus.points)}" fill="#303e4e" stroke="#9aabba" stroke-width="1"/>`;}

if(level>0){overlays+=`<g aria-label="Parking C D E — obrys trzech poziomów, pełne rzuty nieznane"><polygon points="${pts(parking.points)}" fill="#263443" fill-opacity=".75" stroke="#adbac7" stroke-width="1" stroke-dasharray="4 2"/><polygon points="${pts(parking.points)}" fill="url(#missing-plan)"/></g>`+zoneLabel(444,337,'P C–D–E',english?'3 levels · full plans missing':'3 poziomy · brak pełnych rzutów');}
// Keep the station hall footprint visible on its own level.
if(level===1){const h=STATION.buildings.find(b=>b.kind==='hall');overlays+=`<polygon points="${pts(h.points)}" fill="#435467" stroke="#9aabba" stroke-width="1"/>`+zoneLabel(566,354,english?'STATION HALL':'HALA DWORCA');}
root.insertAdjacentHTML('beforeend',overlays);
};
$('#mall-search').oninput=mallResults;$('#focus-mall').onclick=()=>{cameraMall();render()};

async function loadMall(){try{const responses=await Promise.all([fetch('avenida/names.json'),...Array.from({length:3},(_,i)=>fetch('avenida/level-'+i+'.svg'))]);if(responses.some(r=>!r.ok))throw Error('Missing floor data');Object.assign(mallNames,await responses[0].json());const raw=await Promise.all(responses.slice(1).map(r=>r.text()));const colors={'#dedde0':'#263443','#c7c8ca':'#263443','#676767':'#8194a5','#d0de97':'#435467','#c5add4':'#435467','#84c2cf':'#435467','#fff':'#eef2f5','#32304e':'#1e2936','#2c304f':'#eef2f5'};for(let i=0;i<3;i++){const doc=new DOMParser().parseFromString(raw[i],'image/svg+xml');if(doc.querySelector('parsererror'))throw Error('Invalid SVG');for(const e of doc.querySelectorAll('*')){if(['script','foreignObject','image'].includes(e.localName)){e.remove();continue}for(const a of [...e.attributes])if(a.name.startsWith('on')||a.name.includes('href'))e.removeAttribute(a.name);for(const a of ['fill','stroke'])if(colors[e.getAttribute(a)])e.setAttribute(a,colors[e.getAttribute(a)]);const id=e.id;if(/^p10(13|16|19)-\d+$/.test(id)){e.dataset.shop=id;e.setAttribute('class','mall-shop');e.setAttribute('role','button');e.setAttribute('tabindex','0');const name=mallNames[id]||(+id.split('-')[1]>=10000?(english?'Service point — see icon':'Punkt usługowy — zobacz ikonę'):(english?'Unit without a description':'Lokal bez opisu'));e.setAttribute('aria-label',name);const title=doc.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=name;e.append(title)}e.removeAttribute('id')}mallFloors[i]=doc.documentElement.innerHTML;}mallReady=true;$('#mall-selection').textContent=english?'Choose a floor or tap a unit.':'Wybierz piętro lub dotknij lokalu.';render()}catch(e){mallError=true;$('#mall-selection').textContent=english?'Floor plans could not load. Refresh the page to retry.':'Nie udało się wczytać planów. Odśwież stronę, aby spróbować ponownie.';$('#mall-selection').setAttribute('role','alert')}}
render();loadMall();
