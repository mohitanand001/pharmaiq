const test=require('node:test');
const assert=require('node:assert/strict');
require('../engine.js');
const E=globalThis.PharmaEngine;
const primary=E.batches[0];
test('documented baseline and 90-day totals',()=>{
  const b=E.risk(primary);
  assert.equal(b.sold,300);
  assert.equal(b.unsold,700);
  assert.equal(b.exposure,17500);
  const all=E.batches.map(E.risk);
  for(const [key,value] of Object.entries({unsold:2604,stockValue:209000,exposure:110060}))
    assert.equal(all.reduce((a,b)=>a+b[key],0),value);
});
test('documented alternative economics',()=>{
  const o=Object.fromEntries(E.options(primary).map(v=>[v.id,E.evaluate(primary,v)]));
  assert.equal(o.scheduled.net,11900);
  assert.equal(o.third.net,10700);
  assert.equal(o.dedicated.net,7200);
  assert.equal(o.return.net,11500);
  assert.equal(o.third.residual,5000);
  assert.equal(E.best(primary).id,'scheduled');
});
test('ineligible options and negative economics',()=>{
  const o=E.options(primary)[1];
  for(const change of [{qty:701},{capacity:100},{transit:30},{compatible:false},{daily:NaN},{cost:NaN},{qty:1.5}])
    assert.equal(E.evaluate(primary,o,change).eligible,false);
  assert.ok(E.evaluate(primary,o,{cost:20000}).net<0);
  assert.equal(E.evaluate(primary,E.options(primary)[4],{open:false}).eligible,false);
});
test('recovery is capped by incremental destination demand',()=>{
  const o=E.options(primary)[1];
  const v=E.evaluate(primary,o,{daily:5,existing:100,transit:2});
  assert.equal(v.recovered,40);
  assert.equal(v.gross,1000);
  assert.equal(v.net,400);
});
test('partial credit and no-action fallback',()=>{
  const o=E.options(primary)[4];
  assert.equal(E.evaluate(primary,o,{credit:50}).net,5250);
  assert.equal(E.best({...primary,days:0}).id,'none');
});
test('multi-objective ranking respects feasibility and priorities',()=>{
 const ranked=E.multiRank(primary);
 assert.equal(ranked[0].id,'scheduled');
 assert.ok(ranked[0].score>=0&&ranked[0].score<=100);
 const blocked=E.multiRank(primary,{scheduled:{compatible:false}});
 assert.equal(blocked.find(r=>r.id==='scheduled').recommendable,false);
 assert.notEqual(blocked[0].id,'scheduled');
 const expensive=E.multiRank(primary,{scheduled:{cost:50000}});
 assert.equal(expensive.find(r=>r.id==='scheduled').recommendable,false);
 const speed={financial:0,expiry:0,time:100,service:0,evidence:0};
 assert.equal(E.multiRank(primary,{},speed)[0].id,'dedicated');
 assert.ok(E.multiRank(primary,{},{}).every(r=>!r.recommendable));
});
test('editable evidence and option assumptions affect scores',()=>{
 const a=E.multiRank(primary,{},E.priorityPresets.Balanced).find(r=>r.id==='scheduled');
 const b=E.multiRank(primary,{scheduled:{evidence:10}},E.priorityPresets.Balanced).find(r=>r.id==='scheduled');
 assert.ok(b.score<a.score);
 assert.equal(E.multiRank(primary,{scheduled:{evidence:101}}).find(r=>r.id==='scheduled').eligible,false);
});
test('consolidation uses qualified compartments and charges a shared trip once',()=>{
 const plans=E.shipmentPlans(),best=plans[0];
 assert.equal(best.vehicle.id,'dual');
 assert.equal(best.items.length,4);
 assert.equal(best.gross,43500);
 assert.equal(best.cost,4450);
 assert.equal(best.net,39050);
 assert.equal(best.separate,7450);
 assert.equal(best.savings,3000);
 assert.ok(!best.items.some(i=>i.id==='SIM-E'));
 assert.equal(best.assignments.find(a=>a.id==='SIM-C').compartment,'Chilled');
});
test('capacity, availability, temperature and deadlines constrain bundles',()=>{
 const dual=structuredClone(E.vehicles[2]);
 dual.compartments[1].capacity=0;
 assert.equal(E.shipmentPlan(dual,E.cargo).items.length,2);
 dual.available=false;
 assert.equal(E.shipmentPlan(dual,E.cargo).items.length,0);
 assert.match(E.fitReason(E.cargo[2],E.vehicles[0],E.vehicles[0].compartments[0]),/Temperature/);
 assert.match(E.fitReason({...E.cargo[0],days:2},E.vehicles[0],E.vehicles[0].compartments[0]),/window/);
});
test('same-SKU batches retain distinct expiry dates and share demand in FEFO order',()=>{
 const a=structuredClone(E.cargo.find(c=>c.id==='SIM-A'));
 const f=structuredClone(E.cargo.find(c=>c.id==='SIM-F'));
 assert.equal(a.sku,f.sku);
 assert.notEqual(a.batchNumber,f.batchNumber);
 assert.ok(f.expiryDay<a.expiryDay);
 a.cartons=25;
 const p=E.shipmentPlan(E.vehicles[0],[a,f]);
 assert.equal(p.items.length,2);
 assert.equal(p.assignments.find(x=>x.id===f.id).recovered,100);
 assert.equal(p.assignments.find(x=>x.id===a.id).recovered,200);
 assert.equal(p.gross,7500);
 const r=E.risk(E.batches[0]);
 assert.equal(r.expiryDate,'2026-08-07');
 assert.equal(r.lastSaleDate,'2026-07-31');
});
