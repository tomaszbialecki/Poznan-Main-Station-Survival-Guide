"""Geometry audit of candidate routes; uses optional svg.path, no floor deformation."""
import json, math, subprocess, xml.etree.ElementTree as ET
from pathlib import Path
from svg.path import parse_path, Move, Close
ROOT=Path(__file__).resolve().parents[1]

def rings(d):
    out=[]; points=[]
    for seg in parse_path(d):
        if isinstance(seg,Move):
            if points: out.append(points)
            points=[]
        else:
            count=max(1,math.ceil(seg.length(error=1e-4)/.5))
            if not points: points=[(seg.start.real,seg.start.imag)]
            points += [(seg.point(t/count).real,seg.point(t/count).imag) for t in range(1,count+1)]
    if points: out.append(points)
    return out

def inside(p, rs):
    x,y=p; result=False
    if not any(min(a[0] for a in r)<=x<=max(a[0] for a in r) and min(a[1] for a in r)<=y<=max(a[1] for a in r) for r in rs): return False
    for ring in rs:
        for a,b in zip(ring,ring[1:]+ring[:1]):
            if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: result=not result
    return result

def mall(p):
    a,b=391.33/846,77.85/846;c,d=-18.09/200.72,90.16/200.72
    return (187.10+a*(p[0]-84.42)+c*(p[1]-205.74),314.78+b*(p[0]-84.42)+d*(p[1]-205.74))

# Use the same registration as the UI; independent floor bounding boxes
# displaced the mezzanine and made any passage check unreliable.
station_geometry=json.JSONDecoder().raw_decode((ROOT/'dist/station-geometry.js').read_text().split(' = ',1)[1])[0]
def hall(p,z):
    h=station_geometry['hall'];x,y=h['origin'];(a,b),(c,d)=h['axes']
    sy=(h['lowerShopFront']-h['lowerRear'])/(h['upperShopFront']-h['upperRear']) if z==2 else 1
    py=h['lowerRear']+sy*(p[1]-h['upperRear']) if z==2 else p[1]
    return (537.56+a*(p[0]-x)+c*(py-y),384.55+b*(p[0]-x)+d*(py-y))

layout=json.loads((ROOT/'dist/avenida/layout.json').read_text()); units={z:[] for z in range(3)}
for z in range(3):
    for e in ET.parse(ROOT/f'dist/avenida/level-{z}.svg').iter():
        id=e.get('id','')
        if id.startswith(('p1013-','p1016-','p1019-')) and int(id.split('-')[1])<10000 and e.get('d'):
            units[z].append((id,[[mall(p) for p in r] for r in rings(e.get('d'))]))
meta=json.loads((ROOT/'dist/store-info.json').read_text())
for u in meta['stationPlan']['units']:
    x,y,w,h=u['rect'];z=u['level'];units[z].append((u['id'],[[hall(p,z) for p in [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]]]))
legacy=json.loads(subprocess.check_output(['node','scripts/audit-connections.cjs'],cwd=ROOT))
collisions=[]
for a,b in legacy['edges']:
    A,B=legacy['nodes'][a],legacy['nodes'][b]
    if A['z']!=B['z']: continue
    steps=max(1,math.ceil(math.hypot(A['x']-B['x'],A['y']-B['y'])/.1))
    hits=set()
    for j in range(steps+1):
        p=(A['x']+(B['x']-A['x'])*j/steps,A['y']+(B['y']-A['y'])*j/steps)
        hits.update(id for id,rs in units.get(A['z'],[]) if inside(p,rs))
    if hits: collisions.append({'edge':[a,b],'level':A['z'],'units':sorted(hits)})
cores=[]
for id,c in layout['cores'].items():
    positions={z:[f['x'],f['y']] for z,fs in layout['facilities'].items() for f in fs if f['id']==id}
    floors=sorted(positions,key=int)
    offsets=[{'floors':[int(a),int(b)],'mapOffset':round(math.dist(mall(positions[a]),mall(positions[b])),2)} for a,b in zip(floors,floors[1:])]
    hits=[{'level':int(z),'units':[u for u,rs in units[int(z)] if inside(mall(p),rs)]} for z,p in positions.items()]
    cores.append({'id':id,'code':c['code'],'status':'unverified','offsets':offsets,'unitOverlaps':[h for h in hits if h['units']]})
shortcuts=[['hall','p5'],['p7','p8'],['p9','p8'],['p6','p5'],['p4','p3']]
invalid=[r for r in legacy['routes'] if any(a in r['path'] and b in r['path'] and abs(r['path'].index(a)-r['path'].index(b))==1 for a,b in shortcuts)]
print(json.dumps({'method':'Sampled outlines (0.5 source units), route samples <=0.1 map units; station unit rectangles are conservative bounds. No proof of real-world walkability.','candidateRoutes':33,'routesUsingUnsupportedShortcuts':len(invalid),'unsupportedShortcuts':shortcuts,'routeUnitCollisions':collisions,'cores':cores},ensure_ascii=False,indent=2))
