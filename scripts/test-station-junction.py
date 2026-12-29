import sys,json,math,xml.etree.ElementTree as ET
from svg.path import parse_path,Move
from pathlib import Path
R=Path.cwd();g=json.JSONDecoder().raw_decode((R/'dist/station-geometry.js').read_text().split(' = ',1)[1])[0];h=g['hall'];a,b=h['axes'][0];c,d=h['axes'][1];e=537.56-a*226.33-c*175.88;f=384.55-b*226.33-d*175.88

def inverse(p):
 x,y=p[0]-e,p[1]-f;det=a*d-b*c
 return ((d*x-c*y)/det,(-b*x+a*y)/det)
def mall(p):
 x,y=p;return (187.10+391.33/846*(x-84.42)-18.09/200.72*(y-205.74),314.78+77.85/846*(x-84.42)+90.16/200.72*(y-205.74))
def rings(d):
 out=[];p=[]
 for seg in parse_path(d):
  if isinstance(seg,Move):
   if p:out.append(p)
   p=[]
  else:
   n=max(1,math.ceil(seg.length() / 2));p +=[(seg.point(i/n).real,seg.point(i/n).imag) for i in range(n+1)]
 if p:out.append(p)
 return out

def clip(poly,rect):
 for axis,v,sgn in [(0,rect[0],1),(0,rect[2],-1),(1,rect[1],1),(1,rect[3],-1)]:
  out=[]
  for A,B in zip(poly,poly[1:]+poly[:1]):
   ia=(A[axis]-v)*sgn>=0;ib=(B[axis]-v)*sgn>=0
   if ia:out.append(A)
   if ia!=ib:
    t=(v-A[axis])/(B[axis]-A[axis]);out.append(tuple(A[j]+t*(B[j]-A[j]) for j in [0,1]))
  poly=out
  if not poly:break
 return poly

def area(p):return abs(sum(A[0]*B[1]-B[0]*A[1] for A,B in zip(p,p[1:]+p[:1])))/2 if p else 0

connection=g['connection'];rects={1:[[190,-115,226.33,175.56],[190,175.56,215.82,223.944],[190,223.944,226.33,400.92],[190,400.92,237.4,489.17]],2:[[190,-115,264.232,489.17]]}
sx,sy,sw,sh=connection['stairs'];stair=[sx,sy,sx+sw,sy+sh]
assert connection['outline1'][-2:]==[[237.4,489.17],[190,489.17]]
for z in [1,2]:
 kiosk_holes=[]
 for el in ET.parse(R/f'dist/avenida/level-{z}.svg').iter():
  if el.get('id','').startswith(('p1016-','p1019-')) and int(el.get('id').split('-')[1])<10000 and el.get('d'):
   for ring in rings(el.get('d')):
    p=[inverse(mall(p)) for p in ring]
    assert area(clip(p,stair))<.01, ('Stairs overlap mall unit',z,el.get('id'))
    if sum(area(clip(p,r)) for r in rects[z])>.01:kiosk_holes.append(el.get('id'))
 for el in list(ET.parse(R/f'dist/station/level-{z}.svg').getroot())[1:]:
  if el.get('fill')=='#435467' and el.get('d'):
   for ring in rings(el.get('d')):
    p=[(x,h['lowerRear']+(y-h['upperRear'])*(h['lowerShopFront']-h['lowerRear'])/(h['upperShopFront']-h['upperRear'])) if z==2 else (x,y) for x,y in ring]
    assert sum(area(clip(p,r)) for r in rects[z])<.01, ('Corridor overlaps station room',z,el.get('data-bounds'))
    assert area(clip(p,stair))<.01, ('Stairs overlap station room',z,el.get('data-bounds'))
 print(f'PASS +{z}: corridor clear of station rooms; stairs clear of all units; mall footprints cut out: {kiosk_holes}')
# The +1 external bridge centre reaches the shared landing, not its edge.
bridge=[inverse(p) for p in g['footbridge']['points']]
assert any(r[0]<=bridge[2][0]<=r[2] and r[1]<=bridge[2][1]<=r[3]+.1 for r in rects[1])
# Both landings use exactly the same stair rectangle; +2 ends on its source edge.
assert connection['outline2'][1][0]==264.232
assert 190<sx<sx+sw<215.82
source=(R/'dist/places.js').read_text()
assert 'mask="url(#station-corridor-clearance)"' in source and 'connection.kioskClearance*2' in source
assert 'pointer-events="none"' in source
print('PASS: shared stair footprint, upper-floor contact and external bridge landing')
