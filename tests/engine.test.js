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
