/* Pure, deterministic demo analytics. All values are synthetic. */
(function(root){
'use strict';
const AS_OF='2026-07-01';
const warehouses=['Bengaluru','Mysuru','Hubballi','Mangaluru'];
const batches=[
 {id:'PCM-042',sku:'PCM-500',name:'Paracetamol 500 mg',warehouse:'Bengaluru',days:30,packs:1000,daily:10,cost:25,supplier:'Aster Remedies'},
 {id:'PAN-108',sku:'PAN-040',name:'Pantoprazole 40 mg',warehouse:'Mysuru',days:18,packs:800,daily:12,cost:65,supplier:'Meridian Pharma'},
 {id:'CTZ-091',sku:'CTZ-010',name:'Cetirizine 10 mg',warehouse:'Hubballi',days:45,packs:1500,daily:20,cost:18,supplier:'Aster Remedies'},
 {id:'MET-023',sku:'MET-500',name:'Metformin 500 mg',warehouse:'Bengaluru',days:12,packs:600,daily:15,cost:40,supplier:'Crestline Labs'},
 {id:'VIT-065',sku:'VIT-D3',name:'Vitamin D3',warehouse:'Mangaluru',days:75,packs:900,daily:8,cost:90,supplier:'Meridian Pharma'}
];
const dateAt=days=>{let d=new Date(AS_OF+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)};
function risk(b){let sold=Math.min(b.packs,Math.max(0,Math.floor(b.days*b.daily)));let unsold=b.packs-sold;return {...b,batchNumber:b.id,expiryDate:dateAt(b.days+7),lastSaleDate:dateAt(b.days),sold,unsold,stockValue:b.packs*b.cost,exposure:unsold*b.cost}}
function options(b){
 const isPrimary=b.id==='PCM-042';
 const target=warehouses.find(w=>w!==b.warehouse&&w==='Mysuru')||'Bengaluru';
 return [
 {id:'none',label:'No action',type:'Baseline',destination:'',cost:0,transit:0,capacity:0,daily:0,existing:0,credit:0,open:true},
 {id:'scheduled',label:'Scheduled shipment',type:'Transfer',destination:target,cost:600,transit:2,capacity:isPrimary?600:250,daily:isPrimary?25:18,existing:isPrimary?100:80,credit:0,open:true},
 {id:'third',label:'Third-party logistics',type:'Transfer',destination:target,cost:1800,transit:3,capacity:600,daily:isPrimary?25:18,existing:isPrimary?100:80,credit:0,open:true},
 {id:'dedicated',label:'Dedicated transport',type:'Transfer',destination:target,cost:5300,transit:1,capacity:1000,daily:isPrimary?25:18,existing:isPrimary?100:80,credit:0,open:true},
 {id:'return',label:'Supplier return',type:'Return',destination:b.supplier,cost:1000,transit:3,capacity:500,daily:0,existing:0,credit:100,open:b.days>=15}
 ];
}
function evaluate(b,o,change={}){
 const base=risk(b);
 const v={...o,qty:Math.min(500,base.unsold),...change};
 const result={...v,base,eligible:true,reason:'',recovered:0,gross:0,net:0,residual:base.exposure};
 if(v.id==='none')return result;
 const fail=reason=>({...result,eligible:false,reason});
 if(!Number.isFinite(b.cost)||b.cost<=0||!Number.isFinite(b.daily)||b.daily<0)return fail('Missing cost or demand evidence');
 if(!Number.isInteger(v.qty)||v.qty<=0)return fail('Enter a positive whole-pack quantity');
 if(v.evidence!==undefined&&(!Number.isFinite(v.evidence)||v.evidence<0||v.evidence>100))return fail('Evidence score must be between 0 and 100');
 if(!Number.isFinite(v.cost)||v.cost<0||!Number.isFinite(v.transit)||v.transit<0||!Number.isFinite(v.capacity)||v.capacity<0)return fail('Invalid cost, transit or capacity');
 if(v.qty>base.unsold)return fail('Quantity exceeds source surplus');
 if(v.qty>v.capacity)return fail('Insufficient capacity');
 if(v.transit>=b.days)return fail('Arrival is after the last selling day');
 if(v.id==='return'){
   if(!v.open)return fail('Supplier return window closed');
   if(v.credit<0||v.credit>100||!Number.isFinite(v.credit))return fail('Invalid credit percentage');
   result.recovered=v.qty;
   result.gross=v.qty*b.cost*v.credit/100;
 }else{
   if(v.compatible===false)return fail('Storage conditions incompatible');
   if(!Number.isFinite(v.daily)||v.daily<0||!Number.isFinite(v.existing)||v.existing<0)return fail('Destination demand unavailable');
   // Conservative independent scenario: reserve all existing destination stock against its sale window.
   const incremental=Math.max(0,Math.floor(v.daily*(b.days-v.transit)-v.existing));
   result.recovered=Math.min(v.qty,incremental);
   result.gross=result.recovered*b.cost;
 }
 result.residual=base.exposure-result.recovered*b.cost;
 result.net=result.gross-v.cost;
 return result;
}
function ranked(b){return options(b).map(o=>evaluate(b,o)).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.net-a.net)}
function best(b){return ranked(b).find(o=>o.eligible&&o.net>0)||evaluate(b,options(b)[0])}
// Multi-objective decision support. Scores are illustrative, not probabilities.
const priorityPresets={
 Balanced:{financial:30,expiry:25,time:15,service:20,evidence:10},
 Finance:{financial:60,expiry:20,time:5,service:5,evidence:10},
 Operations:{financial:15,expiry:15,time:35,service:25,evidence:10},
 Inventory:{financial:20,expiry:45,time:10,service:15,evidence:10}
};
const evidenceAssumptions={none:50,scheduled:80,third:70,dedicated:85,return:75};
const clamp=n=>Math.max(0,Math.min(100,n));
function decisionScores(b,v){
 const base=risk(b);
 const isNone=v.id==='none';
 const evidence=v.evidence===undefined?evidenceAssumptions[v.id]:v.evidence;
 return {
   financial:isNone?0:clamp(base.exposure>0?100*v.net/base.exposure:0),
   expiry:isNone?0:clamp(base.unsold>0?100*v.recovered/base.unsold:0),
   time:isNone?50:clamp(100*(1-v.transit/Math.max(1,b.days))),
   service:isNone||v.type==='Return'?50:clamp(50+50*v.recovered/Math.max(1,v.qty)),
   evidence:Number.isFinite(evidence)?clamp(evidence):0
 };
}
function multiRank(b,overrides={},weights=priorityPresets.Balanced){
 const keys=Object.keys(priorityPresets.Balanced);
 const w=Object.fromEntries(keys.map(k=>[k,Number.isFinite(weights[k])?Math.max(0,weights[k]):0]));
 const total=keys.reduce((a,k)=>a+w[k],0);
 return options(b).map(o=>{
   const v=evaluate(b,o,overrides[o.id]||{});
   const scores=decisionScores(b,v);
   const score=v.eligible&&total>0?keys.reduce((a,k)=>a+scores[k]*w[k],0)/total:0;
   const recommendable=v.eligible&&total>0&&(v.id==='none'||v.net>0);
   return {...v,scores,score,recommendable,rankingReason:!v.eligible?v.reason:total===0?'Set at least one priority':v.id!=='none'&&v.net<=0?'No positive net benefit':''};
 }).sort((a,b)=>Number(b.recommendable)-Number(a.recommendable)||Number(b.eligible)-Number(a.eligible)||b.score-a.score||b.net-a.net);
}
// Separate synthetic consolidation fixture. Profiles are product-specific inputs.
const cargo=[
 {id:'SIM-A',sku:'TAB-A',batchNumber:'A-101',expiryDay:37,name:'Demo tablet A',profile:'Room-condition profile',min:15,max:25,group:'General',verified:true,cartons:30,packsPerCarton:10,atRisk:300,demand:300,cost:25,handling:10,days:30},
 {id:'SIM-B',sku:'CAP-B',batchNumber:'B-204',expiryDay:31,name:'Demo capsule B',profile:'Room-condition profile',min:15,max:25,group:'General',verified:true,cartons:20,packsPerCarton:12,atRisk:240,demand:240,cost:65,handling:10,days:24},
 {id:'SIM-C',sku:'VIAL-C',batchNumber:'C-307',expiryDay:27,name:'Demo vial C',profile:'Chilled profile',min:2,max:8,group:'Chilled',verified:true,cartons:18,packsPerCarton:5,atRisk:90,demand:90,cost:120,handling:25,days:20},
 {id:'SIM-D',sku:'VIAL-D',batchNumber:'D-412',expiryDay:25,name:'Demo vial D',profile:'Chilled profile',min:2,max:8,group:'Chilled',verified:true,cartons:12,packsPerCarton:10,atRisk:120,demand:120,cost:80,handling:25,days:18},
 {id:'SIM-E',sku:'PROD-E',batchNumber:'E-503',expiryDay:22,name:'Demo product E',profile:'Unverified profile',min:null,max:null,group:'Unknown',verified:false,cartons:8,packsPerCarton:10,atRisk:80,demand:80,cost:35,handling:10,days:15},
 {id:'SIM-F',sku:'TAB-A',batchNumber:'A-102',expiryDay:19,name:'Demo tablet A',profile:'Room-condition profile',min:15,max:25,group:'General',verified:true,cartons:10,packsPerCarton:10,atRisk:100,demand:120,cost:25,handling:10,days:12}
];
const vehicles=[
 {id:'standard',name:'Qualified room-condition vehicle',fixed:900,days:2,compartments:[{id:'Room',min:18,max:24,group:'General',capacity:60,qualified:true}]},
 {id:'chilled',name:'Qualified chilled vehicle',fixed:2200,days:3,compartments:[{id:'Chilled',min:3,max:7,group:'Chilled',capacity:35,qualified:true}]},
 {id:'dual',name:'Qualified dual-compartment vehicle',fixed:3200,days:2,compartments:[{id:'Room',min:18,max:24,group:'General',capacity:60,qualified:true},{id:'Chilled',min:3,max:7,group:'Chilled',capacity:35,qualified:true}]}
];
function fitReason(item,vehicle,comp){
 if(!item.verified||!Number.isFinite(item.min)||!Number.isFinite(item.max))return 'Storage profile unverified';
 if(vehicle.available===false)return 'Vehicle unavailable';
 if(vehicle.days>=item.days)return 'Arrival misses selling window';
 if(!comp.qualified)return 'Compartment not qualified';
 if(comp.min<item.min||comp.max>item.max)return 'Temperature range incompatible';
 if(comp.group!==item.group)return 'Segregation group incompatible';
 return '';
}
function shipmentPlan(vehicle,items,alternatives=vehicles){
 const caps=vehicle.compartments.map(c=>c.capacity);
 let best={items:[],cost:0,gross:0,net:0,handling:0,fixed:0,assignments:[]};
 // Allocate each SKU's cumulative destination demand in expiry order.
 function allocate(chosen,assignments){
   const used={},result=assignments.map(a=>({...a,recovered:0}));
   [...chosen].sort((a,b)=>a.expiryDay-b.expiryDay||a.id.localeCompare(b.id)).forEach(item=>{
     const available=Math.max(0,item.demand-(used[item.sku]||0));
     const recovered=Math.min(item.cartons*item.packsPerCarton,available);
     used[item.sku]=(used[item.sku]||0)+recovered;
     result.find(a=>a.id===item.id).recovered=recovered;
   });
   return {assignments:result,gross:result.reduce((n,a)=>n+a.recovered*chosen.find(i=>i.id===a.id).cost,0)};
 }
 function visit(i,chosen,handling,assignments){
   if(i===items.length){
     const allocation=allocate(chosen,assignments);
     const fixed=chosen.length?vehicle.fixed:0,cost=fixed+handling,net=allocation.gross-cost;
     if(net>best.net||(net===best.net&&chosen.length<best.items.length))
       best={items:[...chosen],handling,gross:allocation.gross,fixed,cost,net,assignments:allocation.assignments};
     return;
   }
   const item=items[i],qty=item.cartons;
   visit(i+1,chosen,handling,assignments);
   if(!Number.isInteger(qty)||qty<=0||qty*item.packsPerCarton>item.atRisk)return;
   vehicle.compartments.forEach((c,j)=>{
     if(fitReason(item,vehicle,c)||caps[j]<qty)return;
     caps[j]-=qty;
     visit(i+1,[...chosen,item],handling+qty*item.handling,[...assignments,{id:item.id,compartment:c.id,recovered:0}]);
     caps[j]+=qty;
   });
 }
 visit(0,[],0,[]);
 const separate=best.items.reduce((sum,item)=>{
   const costs=alternatives.filter(v=>v.compartments.some(c=>!fitReason(item,v,c)&&c.capacity>=item.cartons)).map(v=>v.fixed+item.cartons*item.handling);
   return sum+(costs.length?Math.min(...costs):0);
 },0);
 return {...best,vehicle,separate,savings:separate-best.cost};
}
function shipmentPlans(items=cargo,customVehicles=vehicles){return customVehicles.map(v=>shipmentPlan(v,items,customVehicles)).sort((a,b)=>b.net-a.net)}
root.PharmaEngine={AS_OF,warehouses,batches,dateAt,risk,options,evaluate,ranked,best,priorityPresets,decisionScores,multiRank,cargo,vehicles,fitReason,shipmentPlan,shipmentPlans};
})(typeof window!=='undefined'?window:globalThis);
