"""Register the photographed schematic floors to a common diagram, not a survey.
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
# Canonical locations follow the +1 drawing; correspondences are schematic.
CORES={
 'escalator-centre':{'type':'escalator','at':[490.215,343.095],'floors':{'0':[530.355,331.145],'1':[490.215,343.095],'2':[501.955,346.625]}},
 'escalator-east':{'type':'escalator','at':[810.555,327.415],'floors':{'0':[867.145,342.065],'1':[810.555,327.415],'2':[812.705,340.955]}},
 'escalator-west':{'type':'escalator','at':[261.325,297.295],'floors':{'1':[261.325,297.295],'2':[269.075,306.825]}},
 'lift-front-centre':{'type':'lift','at':[465.095,391.155],'floors':{'0':[521.512,388.028],'1':[465.095,391.155],'2':[470.405,404.315]}},
 'lift-front-east':{'type':'lift','at':[802.205,391.155],'floors':{'0':[869.335,391.795],'1':[802.205,391.155],'2':[816.295,400.665]}},
 'lift-north-centre':{'type':'lift','at':[503.315,217.385],'floors':{'1':[503.315,217.385],'2':[471.535,220.355]}},
 'lift-north-east':{'type':'lift','at':[736.305,217.385],'floors':{'1':[736.305,217.385],'2':[758.185,226.355]}},
}

def normalize(points,i):
 p=np.array(points,dtype=float);l,r,t,b=BOUNDS[i];ml,mr,mt,mb=MASTER
 return (p-[l,t])*[(mr-ml)/(r-l),(mb-mt)/(b-t)]+[ml,mt]
def kernel(r2):return r2*np.log(r2+1e-30)
class Warp:
 def __init__(self,i):
  self.i=i
  if i==1:return
  ml,mr,mt,mb=MASTER
  # Protect the exterior and its proportions; correct the interior around shared cores.
  boundary=[[ml,mt],[mr,mt],[mr,mb],[443.32,mb],[75,297],[69.68,247],[ml+(mr-ml)*.25,mt],[ml+(mr-ml)*.5,mt],[ml+(mr-ml)*.75,mt],[mr,306]]
  self.p=np.array(boundary+[normalize([c['floors'][str(i)]],i)[0].tolist() for c in CORES.values() if str(i) in c['floors']])/1000
  target=np.array(boundary+[c['at'] for c in CORES.values() if str(i) in c['floors']])/1000
  n=len(self.p);diff=self.p[:,None,:]-self.p[None,:,:];k=kernel(np.sum(diff**2,axis=2));p=np.c_[np.ones(n),self.p]
  self.weights=np.linalg.solve(np.block([[k+np.eye(n)*1e-12,p],[p.T,np.zeros((3,3))]]),np.r_[target-self.p,np.zeros((3,2))])
 def __call__(self,points):
  points=normalize(points,self.i)
  if self.i==1:return points
  p=points/1000;delta=p[:,None,:]-self.p[None,:,:]
  design=np.c_[kernel(np.sum(delta**2,axis=2)),np.ones(len(p)),p]
  return points+1000*design@self.weights

warps=[Warp(i) for i in range(3)]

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

layout={'version':8,'method':'schematic_landmark_registration','sourceDate':'2026-12-17','metricSurvey':False,'masterBounds':list(MASTER),'cores':CORES,'facilities':{},'units':{},'portals':{}}
board=json.loads((ROOT/'dist/avenida/board-2026-12-17.json').read_text())
for i in range(3):
 tree=ET.parse(ROOT/f'sources/avenida/level-{i}.svg');root=tree.getroot();warp=warps[i]
 for group in list(root):
  if group.get('id') in ['service-targets','service-icons']:root.remove(group)
 # Warp every visible vector shape, including its interactive footprint and decorative borders.
 for el in root.iter():
  paths=geometry(el)
  if not paths:continue
  path=[]
  for points,closed in paths:
   points=warp(apply_transform(points,el.get('transform')))
   path.append('M'+' L'.join(f'{x:.3f},{y:.3f}' for x,y in points)+(' Z' if closed else ''))
  keep={k:v for k,v in el.attrib.items() if k not in ['d','points','x','y','width','height','rx','ry','cx','cy','r','transform']}
  el.attrib.clear();el.attrib.update(keep);el.tag='{'+NS+'}path';el.set('d',' '.join(path))
 # The shared stair/lift landings are drawn by the app, not baked into each floor.
 ET.SubElement(root,'{'+NS+'}g',{'id':'service-targets'});ET.SubElement(root,'{'+NS+'}g',{'id':'service-icons'})
 tree.write(ROOT/f'dist/avenida/level-{i}.svg',encoding='unicode')
 facility=[]
 for id,c in CORES.items():
  if str(i) in c['floors']:facility.append({'id':id,'type':c['type'],'x':c['at'][0],'y':c['at'][1],'levels':sorted(map(int,c['floors'])),'status':'schematic_correspondence'})
 if i==0:extras=[('parking-escalator','escalator',371.375,303.265),('parking-stairs','stairs',339.8,293),('wc-east','wc',832.27,248.725)]
 elif i==1:extras=[('lift-west','lift',279,280),('wc-centre','wc',441.57,217.435),('stairs-north-centre','stairs',472.645,217.385),('stairs-north-east','stairs',767.5,217.385)]
 else:extras=[('lift-west','lift',309.695,288.915),('wc-centre','wc',440.04,220.415),('wc-east','wc',816.3,226.415),('stairs-north-centre','stairs',502.205,220.355),('stairs-north-east','stairs',785,226.415)]
 for id,type,x,y in extras:
  p=warp([[x,y]])[0];facility.append({'id':id,'type':type,'x':round(p[0],3),'y':round(p[1],3),'levels':[i],'status':'floor_plan_only'})
 for j,f in enumerate(board.get('facilities',{}).get(str(i),[])):
  if f['type']=='atm':
   p=warp([[f['x'],f['y']]])[0];facility.append({'id':f'atm-{j}','type':'atm','x':round(p[0],3),'y':round(p[1],3),'levels':[i],'status':'floor_plan_only'})
 layout['facilities'][str(i)]=facility
 for id,u in board['units'].items():
  if u['level']==i:layout['units'][id]={'code':u['code']}
 if i>0:
  layout['portals'][str(i)]=[{'id':'station','x':905,'y':205.74,'kind':'station','label':'Kierunek dworca','status':'direction_on_board'}, {'id':'parking-centre','x':503.315,'y':205.74,'kind':'parking','label':'Parking '+('C' if i==1 else 'E'),'status':'direction_on_board'},{'id':'parking-east','x':736.305,'y':205.74,'kind':'parking','label':'Parking '+('C' if i==1 else 'E'),'status':'direction_on_board'}]
 else:layout['portals']['0']=[]
# Preserve source-based exterior door references in the registered frame.
layout['groundDoors']=warps[0]([[528,409.92],[678.4,409.92],[838.145,409.92]]).round(3).tolist()
layout['busOrigin']=warps[0]([[928.67,201.53]])[0].round(3).tolist();layout['busDoor']=warps[0]([[923.08,323.39]])[0].round(3).tolist()
# Validate the map registration itself, not the physical accessibility of routes.
checks=[]
for i,warp in enumerate(warps):
 maxerr=max((np.linalg.norm(warp([c['floors'][str(i)]])[0]-c['at']) for c in CORES.values() if str(i) in c['floors']),default=0)
 # Positive Jacobian: no folded or inverted parts throughout the sampled drawing frame.
 grid=np.array([[x,y] for x in np.linspace(90,925,100) for y in np.linspace(211,404,45)])
 p=warp(grid);dx=warp(grid+[.01,0])-p;dy=warp(grid+[0,.01])-p;det=(dx[:,0]*dy[:,1]-dx[:,1]*dy[:,0])/.0001
 checks.append({'floor':i,'maxAnchorError':round(float(maxerr),6),'minJacobian':round(float(det.min()),6)})
 if maxerr>.02 or det.min()<=0:raise ValueError(f'Invalid registration: {checks[-1]}')
layout['validation']=checks
(ROOT/'dist/avenida/layout.json').write_text(json.dumps(layout,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(checks))
