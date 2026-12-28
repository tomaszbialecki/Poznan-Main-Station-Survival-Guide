// Inspect the legacy demonstration graph without loading browser UI.
const fs=require('node:fs'),vm=require('node:vm');
const app=fs.readFileSync('dist/app.js','utf8');
const graph=app.slice(app.indexOf('const mean='),app.indexOf('const txt='));
const context=vm.createContext({});
vm.runInContext(fs.readFileSync('dist/station-data.js','utf8')+'\n'+graph+'\nglobalThis.audit={nodes,edges,routes:["hall","west","east"].flatMap(start=>Array.from({length:11},(_,i)=>({start,end:"p"+(i+1),path:computeRoute(start,"p"+(i+1),edges)}))),stairs:STATION.stairs,platforms:STATION.platforms};',context);
process.stdout.write(JSON.stringify(context.audit,null,2));
