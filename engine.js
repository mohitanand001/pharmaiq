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
function risk(b){let sold=Math.min(b.packs,Math.max(0,Math.floor(b.days*b.daily)));let unsold=b.packs-sold;return {...b,sold,unsold,stockValue:b.packs*b.cost,exposure:unsold*b.cost}}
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
root.PharmaEngine={AS_OF,warehouses,batches,dateAt,risk,options,evaluate,ranked,best};
})(typeof window!=='undefined'?window:globalThis);
