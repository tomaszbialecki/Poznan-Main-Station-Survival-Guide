"""Build an immutable common shell with undistorted source interiors.
Requires numpy and svg.path. Originals are preserved in sources/avenida.
"""
from pathlib import Path
import json, math, re, xml.etree.ElementTree as ET
import numpy as np
from svg.path import parse_path, Move, Close
ROOT=Path(__file__).resolve().parents[1]
NS='http://www.w3.org/2000/svg';ET.register_namespace('',NS)
BOUNDS=[(86.89,928.67,201.53,409.17),(84.42,930.42,205.74,406.46),(84.73,930.57,208.89,415.59)]
MASTER=BOUNDS[1]
# Connection IDs are provisional. Per-floor positions come from the source
# drawing and must never be used to deform the surrounding rooms.
CORES={
 'escalator-centre':{'type':'escalator','floors':{'0':[530.355,331.145],'1':[490.215,343.095],'2':[501.955,346.625]}},
 'escalator-east':{'type':'escalator','floors':{'0':[867.145,342.065],'1':[810.555,327.415],'2':[812.705,340.955]}},
 'escalator-west':{'type':'escalator','floors':{'1':[261.325,297.295],'2':[269.075,306.825]}},
 'lift-front-centre':{'type':'lift','floors':{'0':[521.512,388.028],'1':[465.095,391.155],'2':[470.405,404.315]}},
 'lift-front-east':{'type':'lift','floors':{'0':[869.335,391.795],'1':[802.205,391.155],'2':[816.295,400.665]}},
 'lift-west':{'type':'lift','floors':{'1':[279,280],'2':[309.695,288.915]}},
 'stairs-north-centre':{'type':'stairs','floors':{'1':[472.645,217.385],'2':[502.205,220.355]}},
 'stairs-north-east':{'type':'stairs','floors':{'1':[767.5,217.385],'2':[785,226.415]}},
 'lift-north-centre':{'type':'lift','floors':{'1':[503.315,217.385],'2':[471.535,220.355]}},
 'lift-north-east':{'type':'lift','floors':{'1':[736.305,217.385],'2':[758.185,226.355]}},
}

def normalize(points,i):
 p=np.array(points,dtype=float);l,r,t,b=BOUNDS[i];ml,mr,mt,mb=MASTER
 return (p-[l,t])*[(mr-ml)/(r-l),(mb-mt)/(b-t)]+[ml,mt]
class Frame:
 """One affine transform per drawing; icons cannot distort room geometry."""
 def __init__(self,i):self.i=i
 def __call__(self,points):return normalize(points,self.i)

warps=[Frame(i) for i in range(3)]

def apply_transform(points,value):
 p=np.array(points,dtype=float);m=np.eye(3)
 for kind,body in re.findall(r'(\w+)\(([^)]+)\)',value or ''):
  v=[float(x) for x in re.findall(r'[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?',body)];a=np.eye(3)
  if kind=='translate':a[:2,2]=[v[0],v[1] if len(v)>1 else 0]
  elif kind=='scale':a[0,0]=v[0];a[1,1]=v[1] if len(v)>1 else v[0]
  else:raise ValueError('Unsupported transform '+kind)
  m=m@a
 return (np.c_[p,np.ones(len(p))]@m.T)[:,:2]

def poly_samples(points,closed):
 result=[points[0]]
 for start,end in zip(points,points[1:]+([points[0]] if closed else [])):
  n=max(1,math.ceil(math.dist(start,end)/3))
  result.extend([[start[0]+(end[0]-start[0])*j/n,start[1]+(end[1]-start[1])*j/n] for j in range(1,n+1)])
 return result

def geometry(el):
 tag=el.tag.split('}')[-1]
 if tag=='path':
  paths=[];points=[]
  for seg in parse_path(el.get('d','')):
   if isinstance(seg,Move):
    if points:paths.append((points,False))
    points=[[seg.end.real,seg.end.imag]]
   else:
    if not points:points=[[seg.start.real,seg.start.imag]]
    n=max(1,math.ceil(seg.length(error=1e-3)/3))
    points.extend([[seg.point(j/n).real,seg.point(j/n).imag] for j in range(1,n+1)])
    if isinstance(seg,Close):paths.append((points,True));points=[]
  if points:paths.append((points,False))
  return paths
 if tag in ['polygon','polyline']:
  values=[float(v) for v in re.findall(r'[-+]?(?:\d*\.\d+|\d+)',el.get('points',''))];p=[values[k:k+2] for k in range(0,len(values),2)]
  return [(poly_samples(p,tag=='polygon'),tag=='polygon')]
 if tag=='rect':
  x,y,w,h=[float(el.get(a,'0')) for a in ['x','y','width','height']]
  return [(poly_samples([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],True),True)]
 if tag in ['circle','ellipse']:
  x,y=float(el.get('cx','0')),float(el.get('cy','0'));rx=float(el.get('r',el.get('rx','0')));ry=float(el.get('r',el.get('ry','0')))
  return [([[x+rx*math.cos(t),y+ry*math.sin(t)] for t in np.linspace(0,2*math.pi,max(20,int(max(rx,ry)*4)))],True)]
 return []

layout={'version':16,'method':'source_affine_no_icon_deformation','sourceDate':'2026-12-17','metricSurvey':False,'masterBounds':list(MASTER),'cores':CORES,'facilities':{},'units':{},'portals':{}}
board=json.loads((ROOT/'dist/avenida/board-2026-12-17.json').read_text())
# One immutable envelope, copied verbatim to every floor. No spline deformation.
master_tree=ET.parse(ROOT/'sources/avenida/level-1.svg')
master_floor=next(e for e in master_tree.getroot() if e.get('id')=='floor')
SHELL=list(master_floor)[0].get('d')
layout['shellPath']=SHELL
layout['photoEvidence']={
 'lift-front-centre':{'photos':['IMG_20261217_152023377.jpg','IMG_20261217_152025293.jpg','IMG_20261217_152037261.jpg'],'observation':'Parter: winda w bocznym holu przy Play, naprzeciw Rainbow i przy wejściu.'},
 'escalator-centre':{'photos':['IMG_20261217_152041879.jpg'],'observation':'Parter: para schodów ruchomych w atrium między apteką i Paris Optique.'},
 'bus-entrance':{'photos':['IMG_20261217_152813418.jpg','IMG_20261217_152814928.jpg','IMG_20261217_152854461.jpg'],'observation':'Przeszklony przedsionek oddziela galerię od stanowisk; kasa i poczekalnia są osobną strefą parteru.'},
 'unlocated-escalator':{'photos':['IMG_20261217_133924738.jpg'],'observation':'Zdjęcie potwierdza parę schodów prowadzącą na 0, ale nie identyfikuje jej jednoznacznie na rzucie.'}
}
for id,core in CORES.items():
 core['code']={'escalator-centre':'S1','escalator-east':'S2','escalator-west':'S3','lift-front-centre':'W1','lift-front-east':'W2','lift-west':'W3','lift-north-centre':'W4','lift-north-east':'W5','stairs-north-centre':'P1','stairs-north-east':'P2'}[id]
 core['label']={'escalator-centre':'Schody w centralnym atrium','escalator-east':'Schody we wschodnim atrium','escalator-west':'Schody w zachodniej części','lift-front-centre':'Winda przy Play / Rainbow','lift-front-east':'Winda przy wschodnim wejściu','lift-west':'Winda w zachodniej części','stairs-north-centre':'Schody przy parkingu — środek','stairs-north-east':'Schody przy parkingu — wschód','lift-north-centre':'Winda przy parkingu — środek','lift-north-east':'Winda przy parkingu — wschód'}[id]
 core['connectionStatus']='unverified'
 core['evidence']='ground_photo_and_directory' if id in ['escalator-centre','lift-front-centre'] else 'directory_correspondence'
layout['connections']=[{'core':id,'from':a,'to':b,'type':core['type'],'status':'unverified'} for id,core in CORES.items() for a,b in zip(sorted(map(int,core['floors'])),sorted(map(int,core['floors']))[1:])]

for i in range(3):
 source=ET.parse(ROOT/f'sources/avenida/level-{i}.svg').getroot();warp=warps[i]
 root=ET.Element('{'+NS+'}svg',{'viewBox':'0 0 1000 600','class':'avenida-floor'})
 defs=ET.SubElement(root,'{'+NS+'}defs');clip_id=f'avenida-shell-{i}'
 clip=ET.SubElement(defs,'{'+NS+'}clipPath',{'id':clip_id,'clipPathUnits':'userSpaceOnUse'})
 ET.SubElement(clip,'{'+NS+'}path',{'d':SHELL})
 ET.SubElement(root,'{'+NS+'}path',{'d':SHELL,'data-building-shell':'avenida','fill':'#c7c8ca'})
 interior=ET.SubElement(root,'{'+NS+'}g',{'clip-path':f'url(#{clip_id})','data-floor-interior':str(i)})
 shops=next(e for e in source if e.get('id')=='shops');interior.append(shops)
 # Preserve source room proportions, straight walls and corridor widths.
 for el in shops.iter():
  paths=geometry(el)
  if not paths:continue
  path=[]
  for points,closed in paths:
   points=warp(apply_transform(points,el.get('transform')))
   path.append('M'+' L'.join(f'{x:.3f},{y:.3f}' for x,y in points)+(' Z' if closed else ''))
  keep={k:v for k,v in el.attrib.items() if k not in ['d','points','x','y','width','height','rx','ry','cx','cy','r','transform']}
  el.attrib.clear();el.attrib.update(keep);el.tag='{'+NS+'}path';el.set('d',' '.join(path))
 ET.SubElement(root,'{'+NS+'}path',{'d':SHELL,'data-shell-outline':'avenida','fill':'none','stroke':'#8194a5','stroke-width':'1.1','stroke-linejoin':'round','pointer-events':'none'})
 ET.SubElement(root,'{'+NS+'}g',{'id':'service-targets'});ET.SubElement(root,'{'+NS+'}g',{'id':'service-icons'})
 ET.ElementTree(root).write(ROOT/f'dist/avenida/level-{i}.svg',encoding='unicode')
 facility=[]
 for id,c in CORES.items():
  if str(i) in c['floors']:
   point=normalize([c['floors'][str(i)]],i)[0];facility.append({'id':id,'type':c['type'],'x':round(point[0],3),'y':round(point[1],3),'levels':sorted(map(int,c['floors'])),'label':c['label'],'code':c['code'],'evidence':c['evidence'],'status':'source_position_provisional_connection'})
 if i==0:extras=[('parking-escalator','escalator',371.375,303.265),('parking-stairs','stairs',339.8,293),('wc-east','wc',832.27,248.725)]
 elif i==1:extras=[('wc-centre','wc',441.57,217.435)]
 else:extras=[('wc-centre','wc',440.04,220.415),('wc-east','wc',816.3,226.415)]
 for id,type,x,y in extras:
  p=warp([[x,y]])[0];facility.append({'id':id,'type':type,'x':round(p[0],3),'y':round(p[1],3),'levels':[i],'status':'floor_plan_only'})
 for j,f in enumerate(board.get('facilities',{}).get(str(i),[])):
  if f['type']=='atm':
   p=warp([[f['x'],f['y']]])[0];facility.append({'id':f'atm-{j}','type':'atm','x':round(p[0],3),'y':round(p[1],3),'levels':[i],'status':'floor_plan_only'})
 for f in facility:
  if len(f['levels'])>1:f['connectionStatus']='unverified'
  if (i,f['id']) in [(2,'stairs-north-centre'),(1,'lift-north-centre')]:f['geometryStatus']='unit_overlap';f['status']='withheld_geometry_conflict'
 layout['facilities'][str(i)]=facility
 for id,u in board['units'].items():
  if u['level']==i:layout['units'][id]={'code':u['code']}
 if i>0:
  layout['portals'][str(i)]=[{'id':'station','x':905,'y':205.74,'kind':'station','label':'Kierunek dworca','status':'direction_on_board'}, {'id':'parking-centre','x':503.315,'y':205.74,'kind':'parking','label':'Parking '+('C' if i==1 else 'E'),'status':'direction_on_board'},{'id':'parking-east','x':736.305,'y':205.74,'kind':'parking','label':'Parking '+('C' if i==1 else 'E'),'status':'direction_on_board'}]
 else:layout['portals']['0']=[]
# Preserve source-based exterior door references in the registered frame.
layout['groundDoors']=[[float(normalize([[x,409.17]],0)[0,0]),406.46] for x in [528,678.4,838.145]]
layout['busOrigin']=[930.42,205.74];layout['busDoor']=[930.42,277.0]
layout['busGalleryDoor']=[930.42,323.539]
layout['busTerminal']={'id':'bus-terminal','level':0,'path':'M895.2 247.52 H919.707 V294.5 Q919.707 299.8 914.4 299.8 H906.8 Q900 299.8 896.8 303.2 L893.848 300.687 V247.52 Z','bounds':[893.848,247.52,25.859,55.68],'entrance':[930.42,277.0],'nearbyBays':[3,4],'positionStatus':'approximate_photo_and_user_reference','sourcePhotos':['IMG_20261217_152103868.jpg','IMG_20261217_152805408.jpg']}
# Validate geometric fidelity, not forced agreement between decorative icons.
checks=[]
for i in range(3):
 root=ET.parse(ROOT/f'dist/avenida/level-{i}.svg').getroot()
 assert next(e for e in root if e.get('data-building-shell')).get('d')==SHELL
 # Affine images of a straight segment must stay collinear and preserve ratios.
 points=warps[i]([[500,250],[550,250],[600,250],[500,350]])
 assert np.linalg.norm(points[1]-(points[0]+points[2])/2)<1e-10
 assert abs(np.linalg.det(np.array([points[1]-points[0],points[2]-points[0]])))<1e-8
 checks.append({'floor':i,'identicalShell':True,'affineOnly':True,'straightWalls':True})
layout['validation']=checks
(ROOT/'dist/avenida/layout.json').write_text(json.dumps(layout,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(checks))
