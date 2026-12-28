const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({});
vm.runInContext(fs.readFileSync('dist/station-data.js','utf8')+'\n'+fs.readFileSync('dist/station-geometry.js','utf8')+'\nglobalThis.check={geometry:STATION_GEOMETRY,matrix:stationHallMatrix,bridge:STATION.bridge};',c);
const {geometry:g,matrix,bridge}=c.check;
const point=(z,x,y)=>{const [a,b,c,d,e,f]=matrix(z);return [a*x+c*y+e,b*x+d*y+f]};
const near=(a,b,tol=1e-8)=>assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<tol,`${a} differs from ${b}`);
// Physical anchors, independent of floor crop dimensions: the shop fronts
// and common rear facade must stay in the same place when switching floors.
for(const x of [264.23,353.91,423.63,572.22,634.82]){
 near(point(1,x,355.84),point(2,x,746.97));
 near(point(1,x,175.8770751953125),point(2,x,550.2325439453125));
}
// Preserve the existing main hall registration and parallel straight walls.
near(point(1,226.33,175.88),[537.56,384.55]);
for(const z of [1,2]){const [a,b,c,d]=matrix(z);assert.ok(a*d-b*c>0);}
assert.equal(matrix(1)[0],matrix(2)[0]);assert.equal(matrix(1)[1],matrix(2)[1]);
// Every original road segment occurs exactly once in a continuous chain.
assert.equal(g.roads.length,2);
for(const segment of bridge)for(let i=1;i<segment.points.length;i++){
 const [a,b]=[segment.points[i-1],segment.points[i]];
 const count=g.roads.reduce((n,r)=>n+r.points.slice(1).filter((p,j)=>
  JSON.stringify([r.points[j],p])===JSON.stringify([a,b])||JSON.stringify([r.points[j],p])===JSON.stringify([b,a])).length,0);
 assert.equal(count,1,`Road segment ${segment.osmId} must occur once`);
}
const foot=g.footbridge;assert.equal(foot.level,1);
near(foot.points[2],[578.28,393.36]);near(foot.points.at(-1),[602.72,398.41]);
assert.ok(Math.hypot(...point(1,226.33,489.17).map((v,i)=>v-foot.points[2][i]))<1,'Bridge meets the hall corner');
const html=fs.readFileSync('dist/index.html','utf8');assert.ok(html.indexOf('station-geometry.js')<html.indexOf('app.js'));
console.log('PASS: shared facade and shop fronts, unchanged hall, two continuous carriageways, source footbridge landing.');
