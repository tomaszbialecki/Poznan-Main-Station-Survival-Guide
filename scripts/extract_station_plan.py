# Requires PyMuPDF; used only to regenerate the source SVGs.
from pathlib import Path
import pymupdf as f
ROOT=Path(__file__).resolve().parents[1]
p=f.open(ROOT/'dist/station/pkp-plan.pdf')[0]
out=ROOT/'dist/station'
colors={k:('#1e2936' if k=='base' else '#8194a5' if k=='stairs' else '#435467') for k in ['base','blue','orange','cyan','grey','stairs','red','green']}
def category(c):
 r,g,b=c
 if g>.6 and r<.6:return 'green'
 if r>.8 and g>.55:return 'orange'
 if r>.7 and g<.55:return 'red'
 if b>.8:return 'cyan'
 if r<.1 and b>.3:return 'blue'
 if g>.25 and r<.15:return 'green'
 if r>.7:return 'stairs'
 if r>.4:return 'grey'
 return 'base'
def path(d):
 s=[];last=None
 for item in d['items']:
  op=item[0]
  if op=='re':
   r=item[1];s.append(f'M{r.x0} {r.y0}H{r.x1}V{r.y1}H{r.x0}Z')
  elif op=='l':
   a,b=item[1:];s.append(('' if last==a else f'M{a.x} {a.y}')+f'L{b.x} {b.y}');last=b
  elif op=='c':
   a,b,c,z=item[1:];s.append(('' if last==a else f'M{a.x} {a.y}')+f'C{b.x} {b.y} {c.x} {c.y} {z.x} {z.y}');last=z
  elif op=='qu':
   q=item[1];s.append(f'M{q.ul.x} {q.ul.y}L{q.ur.x} {q.ur.y}L{q.lr.x} {q.lr.y}L{q.ll.x} {q.ll.y}Z')
 return ' '.join(s)+('Z' if d.get('closePath') else '')
# Source coordinates retained inside a translated viewBox for registration.
for level,box in [(1,(210,170,710,500)),(2,(260,545,680,875))]:
 crop=f.Rect(box);parts=[]
 for d in p.get_drawings():
  r=d['rect']
  if not d['fill'] or not crop.contains(r) or r.width*r.height<180:continue
  # White square backgrounds belong to pictograms, not room footprints.
  if 17 <= r.width <= 17.6 and 17 <= r.height <= 17.6:continue
  cat='base' if r.width*r.height>100000 else category(d['fill']);parts.append(f'<path d="{path(d)}" data-bounds="{r.x0:.2f},{r.y0:.2f},{r.width:.2f},{r.height:.2f}" fill="{colors[cat]}" stroke="#8194a5" stroke-width=".8"/>')
 # Retain doorway leaves omitted by the old area threshold. Their exact
 # source geometry lies immediately outside the facade; never move walls.
 doors=[]
 for d in p.get_drawings():
  r=d['rect']
  west=(220<r.x0<238 and 170<r.y0<430) if level==1 else (258<r.x0<260 and 750<r.y0<777)
  north=640<r.x0<665 and abs(r.y1-box[1]-(5.8770751953125 if level==1 else 5.23004150390625))<.1
  if d['fill'] and len(d['items'])==10 and 5<r.width<5.7 and 5<r.height<5.7 and (west or north):
   doors.append(f'<path d="{path(d)}" fill="#a5b7c8"/>')
 parts.append('<g data-station-doors="'+str(level)+'" aria-label="Drzwi według planu PKP">'+''.join(doors)+'</g>')
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box[0]} {box[1]} {crop.width} {crop.height}">'+''.join(parts)+'</svg>'
 (out/f'level-{level}.svg').write_text(svg)
 print(level,len(parts))
