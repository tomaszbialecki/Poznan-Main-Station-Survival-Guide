const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('dist/app.js','utf8');
const graph=app.slice(app.indexOf('const mean='),app.indexOf('const txt='));
const c=vm.createContext({});
vm.runInContext(fs.readFileSync('dist/station-data.js','utf8')+'\n'+graph+'\nglobalThis.check={findRoute,computeRoute,nodes,edges};',c);
let count=0;
for(const a of ['hall','west','east'])for(let n=1;n<=11;n++){
 assert.equal(c.check.findRoute(a,'p'+n).length,0,'Unverified route must not be offered');count++;
}
assert.deepEqual(Array.from(c.check.computeRoute('west','t11',[['west','t11']])),['west','t11']);
assert.equal(c.check.computeRoute('west','p11',[['west','t11']]).length,0,'Missing links must not fall back to demo graph');
const layout=JSON.parse(fs.readFileSync('dist/avenida/layout.json'));
for(const [id,core] of Object.entries(layout.cores)){
 assert.equal(core.connectionStatus,'unverified');
 for(const z of Object.keys(core.floors))assert.equal(layout.facilities[z].filter(f=>f.id===id).length,1);
}
assert.equal(layout.facilities['2'].find(f=>f.id==='stairs-north-centre').geometryStatus,'unit_overlap');
assert.equal(layout.facilities['1'].find(f=>f.id==='lift-north-centre').geometryStatus,'unit_overlap');
console.log(`PASS: ${count} route requests, disconnected graph, 10 floor correspondences, 2 geometry conflicts.`);
