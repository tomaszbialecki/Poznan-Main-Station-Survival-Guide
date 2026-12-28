// One shared floor selector and camera for the complete transport complex.
let mallSelected=null,mallReady=false,mallError=false;
const mallFloors=[],mallNames={},mallUnits={},stationRenderer=render;
let mallBoard=null;
mallNames['bus-terminal']='Dworzec autobusowy · poczekalnia i kasy';
// All floors share one immutable shell and one geographic transform.
// Preserve source interiors and landing positions; never warp rooms to icons.
let mallLayout=null,mallCoreSelected=null;
const mallFloorMatrices=Array.from({length:3},()=>{
  const left=84.42,right=930.42,top=205.74,bottom=406.46;
  const [westX,westY]=[187.10,314.78], [nearX,nearY]=[578.43,392.63], [farX,farY]=[560.34,482.79];
  const a=(nearX-westX)/(right-left),b=(nearY-westY)/(right-left),c=(farX-nearX)/(bottom-top),d=(farY-nearY)/(bottom-top);
  return new DOMMatrix([a,b,c,d,westX-a*left-c*top,westY-b*left-d*top]);
});
const stationUnitLevels={};
const mallFloorOf=id=>id==='bus-terminal'?0:id.startsWith('pkp-')?stationUnitLevels[id]:({'1013':0,'1016':1,'1019':2})[id.slice(1,5)];
const floorName=n=>n===0?(english?'Ground floor':'Parter'):(n>0?'+':'')+n;
function cameraMall(){zoom=2;pan=[(525-410)*zoom,(360-385)*zoom]}
function unitName(id){return mallNames[id]||(+id.split('-')[1]>=10000?(english?'Service point — see icon':'Punkt usługowy — zobacz ikonę'):(english?'Unit without a description':'Lokal bez opisu'))}
function levelButtons(){$('.levels').innerHTML=[2,1,0,-1].map(n=>`<button data-level="${n}" class="${n===level?'active':''}" aria-pressed="${n===level}">${n===-1?'−1':n>0?'+'+n:n}</button>`).join('');document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{const next=+b.dataset.level,selected=mallCoreSelected;level=next;mallSelected=null;mallCoreSelected=(facilities[next]||[]).some(f=>f.id===selected)?selected:null;$('#mall-selection').textContent=english?'Choose a unit or search by name.':'Wybierz lokal lub wyszukaj nazwę.';render();if(mallCoreSelected)showMallCore(mallCoreSelected)})}
function selectMall(id){mallSelected=id;level=mallFloorOf(id);cameraMall();render();$('#mall-selection').textContent=unitName(id)+' · '+floorName(level)}
function mallCode(id){return mallUnits[id]?.code||''}
function mallResultLabel(id,name){return name+(mallCode(id)?' · '+mallCode(id):'')+' · '+floorName(mallFloorOf(id))}
function mallResults(){const q=$('#mall-search').value.trim().toLocaleLowerCase('pl'),box=$('#mall-results');box.replaceChildren();if(!q)return;const matches=Object.entries(mallNames).filter(([id,name])=>name.toLocaleLowerCase('pl').includes(q)||mallCode(id).toLocaleLowerCase('pl')===q).sort(([a],[b])=>Number(mallCode(b).toLocaleLowerCase('pl')===q)-Number(mallCode(a).toLocaleLowerCase('pl')===q)).slice(0,8);if(!matches.length){box.textContent=english?'No matching units.':'Nie znaleziono lokalu.';return}for(const [id,name]of matches){const b=document.createElement('button');b.textContent=mallResultLabel(id,name);b.onclick=()=>selectMall(id);box.append(b)}}
function updateUnifiedText(){$('.notice').textContent=english?'DRAFT MAP • Website under construction.':'MAPA ROBOCZA • Strona w budowie.';$('#mall-search').setAttribute('aria-label',english?'Search a unit':'Szukaj lokalu');$('label[for="mall-search"]').textContent=english?'FIND A UNIT':'ZNAJDŹ LOKAL';$('.mall-hint').textContent=english?'Tap a unit to see its floor and opening hours.':'Dotknij lokalu, aby sprawdzić piętro i godziny.';$('.source-link').textContent=english?'Official Avenida map ↗':'Oficjalny plan Avenidy ↗';const keys=$('.map-bottom').querySelectorAll(':scope > span');keys[0].innerHTML='<i class="key platform"></i>'+(level===-1?(english?'Tunnels':'Tunele'):level===0?(english?'Platforms / units':'Perony / lokale'):level===1?(english?'Hall / units':'Hala / lokale'):(english?'Mezzanine / units':'Antresola / lokale'));keys[1].innerHTML='<i class="key path"></i>'+(english?'Routes: unverified':'Trasy: niezweryfikowane');keys[2].textContent=level===-1?(english?'Dashed outline: above ground':'Przerywany obrys: nad ziemią'):(english?'Dimmed: other levels':'Przygaszone: inne poziomy');if(mallSelected)$('#mall-selection').textContent=unitName(mallSelected)+' · '+floorName(level)}
function zoneLabel(x,y,text,small){return txt(x,y,text,9,'#adbac7','text-anchor="middle" paint-order="stroke" stroke="#1e2936" stroke-width="2"')+(small?txt(x,y+11,small,6.5,'#adbac7','text-anchor="middle" paint-order="stroke" stroke="#1e2936" stroke-width="2"'):'')}
const facilities=[[],[],[]];
function readFacilities(doc,i){
  facilities[i]=(mallLayout.facilities[i]||[]).map(item=>{const p=mallFloorMatrices[i].transformPoint(item);return {...item,x:p.x,y:p.y}});
  doc.querySelector('#service-targets')?.remove();doc.querySelector('#service-icons')?.remove();
}
function showMallCore(id){
  const item=facilities[level].find(f=>f.id===id);if(!item)return;
  mallCoreSelected=id;mallSelected=null;for(const marker of svg.querySelectorAll('[data-core]')){marker.classList.toggle('core-selected',marker.dataset.core===id);if(marker.dataset.core===id&&!marker.querySelector('.core-code')){const badge=document.createElementNS(marker.namespaceURI,'text');badge.setAttribute('class','core-code');badge.setAttribute('x','12');badge.setAttribute('y','-7');badge.textContent=item.code;marker.append(badge)}}for(const unit of svg.querySelectorAll('[data-shop].selected'))unit.classList.remove('selected');
  const box=$('#mall-selection');box.replaceChildren();
  const names={lift:english?'Lift':'Winda',escalator:english?'Escalator':'Schody ruchome',stairs:english?'Stairs':'Schody'};
  addText(box,'strong',(item.code?item.code+' · ':'')+(english?(names[item.type]||id):(item.label||names[item.type]||id)),'place-name');
  addText(box,'p',english?'Floor correspondence is unverified. These buttons compare plan symbols; they do not confirm a working connection.':'Powiązanie pięter niepotwierdzone. Przyciski porównują symbole na rzutach; nie potwierdzają ciągłości przejścia.','place-note');
  addText(box,'p',item.evidence==='ground_photo_and_directory'?(english?'Ground-floor location identified in the photos; upper floors matched using the directory.':'Położenie na parterze rozpoznano na zdjęciach; wyższe piętra powiązano według tablicy.'):(english?'Position from this floor plan. The connection to other floors is approximate.':'Położenie według rzutu tego piętra. Powiązanie z innymi poziomami jest orientacyjne.'),'place-note');
  const group=document.createElement('div');group.className='core-levels';
  for(const n of item.levels){const button=addText(group,'button',n===0?(english?'Compare ground floor':'Porównaj parter'):(english?'Compare floor ':'Porównaj poziom ')+floorName(n));button.type='button';const landing=(facilities[n]||[]).find(f=>f.id===id);const conflict=landing?.geometryStatus==='unit_overlap';button.disabled=n===level||conflict;if(conflict){button.textContent+=' · '+(english?'position disputed':'położenie sporne');addText(box,'p',english?'A symbol on the comparison floor overlaps a unit and is hidden until its position is verified.':'Symbol na porównywanym poziomie nakłada się na lokal i pozostaje ukryty do weryfikacji położenia.','place-note')}button.onclick=()=>{level=n;render();showMallCore(id)}}box.append(group);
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
  for(const {id,type,x,y,levels,geometryStatus} of facilities[level]||[]){
    if(geometryStatus==='unit_overlap')continue;
    const [pl,en,color,glyph]=icons[type],label=english?en:pl;
    root.insertAdjacentHTML('beforeend',`<g class="facility" role="img" aria-label="${label}" transform="translate(${x} ${y}) scale(${size/20})" color="${color}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><title>${label}</title><rect x="-10" y="-10" width="20" height="20" rx="5" fill="#152331" stroke-width="1"/>${glyph}</g>`);
  }
  for(const item of facilities[level]||[]){
    if(item.levels.length<2)continue;
    const target=[...root.querySelectorAll('.facility')].find(el=>el.getAttribute('transform').startsWith('translate('+item.x+' '+item.y+')'));
    if(!target)continue;target.dataset.core=item.id;target.dataset.connectionCode=item.code;target.dataset.connectionStatus='unverified';target.classList.toggle('core-selected',mallCoreSelected===item.id);target.setAttribute('role','button');target.setAttribute('tabindex','0');
    target.setAttribute('aria-label',(item.code?item.code+' · ':'')+(!english&&item.label?item.label:item.type==='lift'?(english?'Lift':'Winda'):item.type==='stairs'?(english?'Stairs':'Schody'):(english?'Escalator':'Schody ruchome'))+' · '+(english?'Unverified floor correspondence: ':'Niepotwierdzone powiązanie pięter: ')+item.levels.map(floorName).join(' / '));
    if(item.code&&(zoom>=2.6||mallCoreSelected===item.id)){const badge=document.createElementNS(target.namespaceURI,'text');badge.setAttribute('class','core-code');badge.setAttribute('x','12');badge.setAttribute('y','-7');badge.textContent=item.code;target.append(badge)}
    target.onclick=()=>showMallCore(item.id);target.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showMallCore(item.id)}};
  }
  return size;
}
function busTerminalCard(){
 const box=$('#mall-selection');box.replaceChildren();
 addText(box,'strong',english?'Bus station · waiting room and ticket office':'Dworzec autobusowy · poczekalnia i kasy','place-name');
 addText(box,'div',english?'Ground floor · external entrance':'Parter · wejście od zewnątrz','place-floor');
 addText(box,'p',english?'Entrance beside Super-Pharm, before Covrig, approximately opposite bays 3–4.':'Wejście obok Super-Pharm, przed Covrig, orientacyjnie naprzeciw stanowisk 3–4.','place-note');
 addText(box,'p',english?'Location follows the photographed directory and your site reference. The waiting-room area and doorway position are approximate.':'Położenie według fotografii tablicy i wskazania z miejsca. Zasięg poczekalni i położenie drzwi są orientacyjne.','place-note');
}
function busTerminalGeometry(){
 const t=mallLayout?.busTerminal;if(!t)return '';
 const [x,y,w,h]=t.bounds,m=mallFloorMatrices[0];
 const label=english?'BUS STATION':'DWORZEC AUTOBUSOWY';
 return `<g class="bus-terminal" data-poi="bus-terminal" role="button" tabindex="0" aria-label="${label} · ${english?'waiting room, ticket office and external entrance near bays 3–4':'poczekalnia, kasy i wejście od stanowisk 3–4'}" transform="matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})"><title>${label}</title><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#35525e" stroke="#8bc8ce" stroke-width=".7" stroke-dasharray="2 1.5"/><g fill="#d5eff0" text-anchor="middle" pointer-events="none"><text x="${x+w/2}" y="${y+15}" font-size="6.7">${english?'BUS':'DWORZEC'}</text><text x="${x+w/2}" y="${y+23}" font-size="5.1">${english?'STATION':'AUTOBUSOWY'}</text><text x="${x+w/2}" y="${y+38}" font-size="5.5">${english?'WAITING ROOM':'POCZEKALNIA'}</text><text x="${x+w/2}" y="${y+45}" font-size="5.5">${english?'TICKETS':'KASY'}</text></g></g>`;
}
function doorSymbol(){
  return `<path d="M-1.6 -3.8H3V3.8H-1.6Z" fill="#263443"/>
      <path d="M0 -4.5V-3.7H3.7 M0 4.5V3.7H3.7" stroke="#e0e9ef" stroke-width=".65"/>
      <path d="M3.7 -3.7A3.7 3.7 0 0 1 0 0 A3.7 3.7 0 0 1 3.7 3.7" stroke="#a5b7c8" stroke-width=".32"/>`;
}
function groundFloorDoors(){
  const m=mallFloorMatrices[0], angle=Math.atan2(m.b,m.a)*180/Math.PI-90;
  return (mallLayout?.groundDoors||[]).map(([px,py],index)=>{
    const {x,y}=m.transformPoint({x:px,y:py});
    return `<g class="mall-door" transform="translate(${x} ${y}) rotate(${angle})" fill="none" data-entrance="front-${index}" aria-label="${index===0?(english?'Entrance by Play / Rainbow':'Wejście przy Play / Rainbow'):(english?'Gallery entrance':'Wejście do galerii')}"><title>${index===0?'Play / Rainbow':(english?'Gallery entrance':'Wejście do galerii')}</title>${doorSymbol()}</g>`;
  }).join('');
}
function busGeometry(){
  // ZKZL schematic rotated 180°. Use the floor transform so the doors meet the recessed facade.
  const m=mallFloorMatrices[0], origin=m.transformPoint({x:mallLayout.busOrigin[0],y:mallLayout.busOrigin[1]});
  const sx=Math.hypot(m.a,m.b),sy=Math.hypot(m.c,m.d);
  const x=(mallLayout.busDoor[0]-mallLayout.busOrigin[0])*sx, y=(mallLayout.busDoor[1]-mallLayout.busOrigin[1])*sy;
  const door=english?'External bus station entrance · opposite bays 3–4':'Wejście zewnętrzne do dworca autobusowego · naprzeciw stanowisk 3–4';
  let s=`<g class="bus-bays" transform="matrix(${m.a/sx} ${m.b/sx} ${m.c/sy} ${m.d/sy} ${origin.x} ${origin.y})">
    <g fill="none" stroke-linejoin="round">
      <path d="M10 93V25 Q10 12 25 12H78 M46 97V36 Q46 22 70 22H79" stroke="#718aa3" opacity=".09" stroke-width="10"/>
      <path d="M26 96V38 Q26 33 23 30 C17 24 21 18 28 18 C36 18 39 25 33 31 Q30 34 30 38V96" fill="#435364" stroke="#8296a7" stroke-width=".55"/>
      <path d="M28 93V38 M48 27Q52 21 70 21H78" stroke="#8296a7" stroke-width=".45" stroke-dasharray="3 3"/>
      <path d="M0 5H2V49H0 M0 58H2V92" stroke="#8194a5" stroke-width=".55"/>
    </g>
    <g transform="translate(${x} ${y})" data-entrance="bus-terminal-external" aria-label="${door}" fill="none">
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
if(level===-1&&mallReady&&mallLayout){
 root.querySelector('[data-building="mall"]')?.remove();
 const context=document.createElementNS('http://www.w3.org/2000/svg','g');context.setAttribute('class','mall-context');context.setAttribute('data-layer','above-ground-context');context.setAttribute('aria-label',english?'Avenida · above-ground outline':'Avenida · obrys nadziemny');
 const {a,b,c,d,e,f}=mallFloorMatrices[0];context.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${e} ${f})`);
 const outline=document.createElementNS(context.namespaceURI,'path');outline.setAttribute('d',mallLayout.shellPath);outline.setAttribute('data-building-shell','avenida');outline.setAttribute('fill','none');outline.setAttribute('stroke','#71879a');outline.setAttribute('stroke-width','1.2');outline.setAttribute('stroke-opacity','.45');outline.setAttribute('stroke-dasharray','7 6');context.append(outline);root.append(context);
}
if(level>=0&&level<=2&&mallReady){
  // The detailed floor supplies its own exterior. Keep the rough outline as a loading fallback.
  root.querySelector('[data-building="mall"]')?.remove();for(const label of root.querySelectorAll('text'))if(label.textContent==='AVENIDA')label.remove();
  root.querySelector('[data-building="bus"]')?.remove();
  const outer=document.createElementNS('http://www.w3.org/2000/svg','g');outer.setAttribute('class','unified-mall');const wrapper=document.createElementNS('http://www.w3.org/2000/svg','g');const {a,b,c,d,e,f}=mallFloorMatrices[level];wrapper.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${e} ${f})`);wrapper.setAttribute('class','mall-plan');wrapper.innerHTML=mallFloors[level];outer.append(wrapper);root.append(outer);for(const el of wrapper.querySelectorAll('[data-shop]')){const id=el.dataset.shop;el.classList.toggle('selected',id===mallSelected);el.onclick=()=>selectMall(id);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectMall(id)}}}}
if(!mallReady)$('#mall-selection').textContent=mallError?(english?'Floor plans failed to load. Refresh to retry.':'Nie udało się wczytać planów. Odśwież stronę.'):(english?'Loading floor plans…':'Wczytywanie planów…');
let overlays='';if(level===0&&mallLayout){
  root.querySelector('[data-building="bus"]')?.remove();
  overlays+=groundFloorDoors()+busTerminalGeometry()+busGeometry()+zoneLabel(576,509,english?'BUS TERMINAL':'DWORZEC AUTOBUSOWY',english?'19 bays · schematic':'19 stanowisk · schemat');
  overlays+=zoneLabel(259,356,'P A–B',english?'2 levels · interior plan missing':'2 poziomy · brak rzutu wnętrz');}


// The parking outline overlaps the photographed retail/food-court floor.
// Keep directory arrows; an opaque guessed parking polygon hides real units.
// Keep the station hall footprint visible on its own level.
if(level===1){const h=STATION.buildings.find(b=>b.kind==='hall');overlays+=`<polygon points="${pts(h.points)}" fill="#435467" stroke="#9aabba" stroke-width="1"/>`+zoneLabel(566,354,english?'STATION HALL':'HALA DWORCA');}
root.insertAdjacentHTML('beforeend',overlays);
const terminal=root.querySelector('[data-poi="bus-terminal"]');if(terminal){terminal.onclick=()=>selectMall('bus-terminal');terminal.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectMall('bus-terminal')}}}
};
$('#mall-search').oninput=mallResults;$('#focus-mall').onclick=()=>{cameraMall();render()};

async function loadMall(){try{const responses=await Promise.all([fetch('avenida/names.json?v=20261228-15',{cache:'no-cache'}),fetch('avenida/board-2026-12-17.json?v=20261228-15',{cache:'no-cache'}),fetch('avenida/layout.json?v=20261228-15',{cache:'no-cache'}),...Array.from({length:3},(_,i)=>fetch('avenida/level-'+i+'.svg?v=20261228-15',{cache:'no-cache'}))]);if(responses.some(r=>!r.ok))throw Error('Missing floor data');Object.assign(mallNames,await responses[0].json());mallBoard=await responses[1].json();Object.assign(mallUnits,mallBoard.units);mallLayout=await responses[2].json();const raw=await Promise.all(responses.slice(3).map(r=>r.text()));const colors={'#dedde0':'#263443','#c7c8ca':'#263443','#676767':'#8194a5','#d0de97':'#435467','#c5add4':'#435467','#84c2cf':'#435467','#fff':'#eef2f5','#32304e':'#1e2936','#2c304f':'#eef2f5'};for(let i=0;i<3;i++){const doc=new DOMParser().parseFromString(raw[i],'image/svg+xml');if(doc.querySelector('parsererror'))throw Error('Invalid SVG');readFacilities(doc,i);for(const e of doc.querySelectorAll('*')){if(['script','foreignObject','image'].includes(e.localName)){e.remove();continue}for(const a of [...e.attributes])if(a.name.startsWith('on')||a.name.includes('href'))e.removeAttribute(a.name);for(const a of ['fill','stroke'])if(colors[e.getAttribute(a)])e.setAttribute(a,i===0&&e.getAttribute(a)==='#2c304f'?'#1e2936':colors[e.getAttribute(a)]);const id=e.id;if(/^p10(13|16|19)-\d+$/.test(id)){e.dataset.shop=id;e.setAttribute('class','mall-shop');e.setAttribute('role','button');e.setAttribute('tabindex','0');const name=mallNames[id]||(+id.split('-')[1]>=10000?(english?'Service point — see icon':'Punkt usługowy — zobacz ikonę'):(english?'Unit without a description':'Lokal bez opisu'));e.setAttribute('aria-label',mallResultLabel(id,name));const title=doc.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=name;e.append(title)}if(!id.startsWith('avenida-shell-'))e.removeAttribute('id')}mallFloors[i]=doc.documentElement.innerHTML;}mallReady=true;$('#mall-selection').textContent=english?'Choose a floor or tap a unit.':'Wybierz piętro lub dotknij lokalu.';render()}catch(e){mallError=true;$('#mall-selection').textContent=english?'Floor plans could not load. Refresh the page to retry.':'Nie udało się wczytać planów. Odśwież stronę, aby spróbować ponownie.';$('#mall-selection').setAttribute('role','alert')}}
render();loadMall();
