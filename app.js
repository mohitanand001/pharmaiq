'use strict';
const E=window.PharmaEngine;
const icons={
 logo:'<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/><path d="m5 12 4 0 2-4 3 8 2-4h3" stroke="white" stroke-width="1.5"/>',
 focus:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 5 9-5M12 12v9"/>',
 warehouse:'<path d="m2 9 10-6 10 6v12H2zM6 21V11h12v10M6 15h12m-12 3h12"/>',
 file:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>',
 chart:'<path d="M3 3v18h18M7 17v-5m5 5V7m5 10V9"/>',
 settings:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="white"/><circle cx="15" cy="17" r="3" fill="white"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M8 8h8m-8 3h8m-6-3c5 0 5 5 0 5h-2l7 5"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 spark:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 pill:'<path d="m5 19 14-14a5 5 0 0 0-7-7L-2 12a5 5 0 0 0 7 7z" transform="translate(3 4)"/><path d="m8 10 6 6"/>',
 truck:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2" fill="white"/><circle cx="18" cy="18" r="2" fill="white"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
function icon(n,s=19){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]||icons.box}</svg>`}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const num=n=>Number(n).toLocaleString('en-IN');
const fmtDate=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
const pages=[['Start here',[['Product tour','spark'],['Interview guide','file']]],['Intelligence',[['Expiry intelligence','focus'],['Inventory','box'],['Warehouses','warehouse'],['Shipment planner','truck']]],['Workspace',[['Decision drafts','file'],['Reports','chart']]],['System',[['Settings','settings']]]];
let cargoSelected=new Set(E.cargo.filter(c=>c.id!=='SIM-F').map(c=>c.id)),vehicleChoice='Auto',vehicleEdits={},plannerDetails=false;
let priority='Balanced',weights={...E.priorityPresets.Balanced},optionChanges={},weightsOpen=false;
let interviewCategory='All topics',interviewSearch='';
let current='Product tour',warehouse='All warehouses',horizon=90,search='',sort='Exposure',menu=false,drawer=null,selected='scheduled',changes={},drafts=[];
try{drafts=JSON.parse(localStorage.getItem('pharmaiq-drafts-v1'))||[]}catch{}
try{if(sessionStorage.getItem('pharmaiq-tour-seen'))current='Expiry intelligence'}catch{}
function persist(){try{localStorage.setItem('pharmaiq-drafts-v1',JSON.stringify(drafts))}catch{toast('Browser storage unavailable. Drafts last for this session.')}}
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',2800)}
function filtered(){return E.batches.filter(b=>(warehouse==='All warehouses'||b.warehouse===warehouse)&&b.days<=horizon&&(!search||[b.name,b.id,b.sku,b.warehouse].join(' ').toLowerCase().includes(search.toLowerCase()))).map(E.risk).sort((a,b)=>sort==='Urgency'?a.days-b.days:b.exposure-a.exposure)}
function go(p){if(p==='Product tour')tourStep=0;current=p;warehouse='All warehouses';horizon=90;search='';sort='Exposure';menu=false;close();render();window.scrollTo(0,0)}
function sidebar(){return `<aside class="sidebar ${menu?'open':''}"><div class="brand"><div class="brandmark">${icon('logo',28)}</div><div><div class="brandname">Next<span>Gen</span></div><div class="brandsub">Intelligence suite</div></div><button class="closemenu push" data-act="menu" aria-label="Close navigation">${icon('close')}</button></div>
 ${pages.map(([label,items])=>`<div class="navlabel">${label}</div>${items.map(([p,i])=>`<button class="navitem ${p===current?'active':''}" data-go="${p}" ${p===current?'aria-current="page"':''}>${icon(i,19)}${p}${p==='Decision drafts'&&drafts.length?`<span class="navcount">${drafts.length}</span>`:''}</button>`).join('')}`).join('')}
 <div class="sidefoot"><div class="workspace"><div class="workspace-icon">${icon('warehouse')}</div><div><b>Shree Pharma</b><small>Demo distributor</small></div></div></div></aside>`}
function topbar(){return `<header class="topbar"><button class="iconbtn mobilemenu" data-act="menu" aria-label="Open navigation">${icon('menu')}</button><div class="breadcrumb"><span class="parent">Workspace</span><span class="parent">${icon('chevron',13)}</span><b>${current}</b></div><div class="actions"><span class="demo"><i></i> Synthetic demo</span><button class="iconbtn" data-act="search" aria-label="Search batches">${icon('search',17)}</button><span class="avatar" title="Demo operator">SP</span></div></header>`}
function head(title,subtitle,tag='Inventory intelligence'){return `<div class="heading"><div><div class="eyebrow">${tag}</div><h1>${title}</h1><p class="sub">${subtitle}</p></div><div class="date">${icon('calendar',16)} As of ${fmtDate(E.AS_OF)}</div></div>`}
function filters(showHorizon=true){return `<div class="filters"><span class="filterlabel">${icon('filter',15)} Filters</span><select class="field" id="warehouse" aria-label="Warehouse">${['All warehouses',...E.warehouses].map(w=>`<option ${w===warehouse?'selected':''}>${w}</option>`).join('')}</select>${showHorizon?`<select class="field" id="horizon" aria-label="Expiry horizon">${[30,60,90].map(n=>`<option value="${n}" ${n===horizon?'selected':''}>Next ${n} days</option>`).join('')}</select>`:''}${search?`<button class="btn" data-act="clearsearch">Search: ${esc(search)} ${icon('close',14)}</button>`:''}<button class="btn push" data-act="export">${icon('download',16)} Export CSV</button></div>`}
function metric(label,value,note,i,style,index){return `<article class="metric"><div class="metric-top"><span class="metric-icon ${style}">${icon(i,18)}</span><span class="metric-index">0${index}</span></div><div class="metric-value">${value}</div><div class="metric-label">${label}</div><div class="metric-note">${note}</div></article>`}
function metrics(rows){let sum=k=>rows.reduce((a,r)=>a+r[k],0);return `<div class="metrics">${metric('Projected exposure',money(sum('exposure')),'Unsold packs × cost','coin','warm',1)}${metric('Near-expiry stock',money(sum('stockValue')),'Acquisition value','layers','',2)}${metric('At-risk batches',num(rows.filter(r=>r.unsold>0).length),'Batch–warehouse records','focus','red',3)}${metric('Potential unsold',num(sum('unsold')),'Packs before expiry','box','',4)}</div>`}
function chart(rows){let groups=E.warehouses.map(w=>({w,v:rows.filter(r=>r.warehouse===w).reduce((a,r)=>a+r.exposure,0)})).filter(r=>r.v>0).sort((a,b)=>b.v-a.v);let max=groups[0]?.v||1;return `<section class="panel"><div class="panelhead"><div><h2>Exposure by warehouse</h2><p class="sub">Projected unsold value at acquisition cost</p></div><span class="metric-icon">${icon('chart',18)}</span></div><div class="chartrows">${groups.map(g=>`<div class="chartrow"><div class="barlabel"><span>${g.w}</span><b>${money(g.v)}</b></div><div class="track"><div class="bar" style="width:${g.v/max*100}%"></div></div></div>`).join('')||'<div class="empty">No exposure in this view.</div>'}</div><div class="chartfoot">${icon('info',14)} Estimates before mitigation · INR</div></section>`}
function spotlight(rows){let b=rows.find(r=>r.id==='PCM-042')||rows[0];if(!b)return `<section class="panel spotlight"><div class="empty">No batch to review in this view.</div></section>`;let o=E.best(b);return `<section class="panel spotlight"><div class="spot-label">${icon('spark',15)} Decision spotlight</div><h2>${esc(b.name)}</h2><p class="spot-meta">${b.id} · ${num(b.unsold)} packs projected unsold</p><div class="route"><span class="route-stop">${icon('warehouse',14)} ${b.warehouse}</span>${o.id!=='none'?`<span class="route-line"></span>${icon('arrow',14)}<span class="route-stop">${esc(o.destination)}</span>`:''}</div><div class="benefit">${money(o.net)}</div><div class="benefit-note">Best projected net benefit · ${esc(o.label)}</div><button class="btn primary" data-batch="${b.id}">Explore decision ${icon('arrow',16)}</button></section>`}
function table(rows){return `<div class="tablewrap"><table><thead><tr><th>Product / batch</th><th>Warehouse</th><th>Selling days</th><th>Eligible packs</th><th>Unsold packs</th><th>Exposure</th><th></th></tr></thead><tbody>${rows.map(b=>`<tr><td><div class="prod"><span class="prod-icon">${icon('pill',17)}</span><div><b>${esc(b.name)}</b><small>${b.id} · ${b.sku}</small></div></div></td><td>${b.warehouse}</td><td><span class="status ${b.days<=15?'high':''}"><i></i>${b.days} days</span></td><td>${num(b.packs)}</td><td>${num(b.unsold)}</td><td><b>${money(b.exposure)}</b></td><td><button class="textbtn" data-batch="${b.id}" aria-label="Review ${b.id}">Review ${icon('chevron',14)}</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No matching batches. Try a wider horizon or another warehouse.</td></tr>'}</tbody></table></div>`}
function routeArt(){return `<svg class="route-art" viewBox="0 0 240 108" fill="none" aria-hidden="true">
<defs><pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#6d9b7e" opacity=".4"/></pattern></defs>
<rect width="240" height="108" fill="url(#grain)"/>
<g stroke="#43816d" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
<path d="m9 58 22-14 22 14v25H9zM15 83V62h32v21m-27-15h22m-22 5h22m-22 5h22"/>
<path d="m183 43 24-15 24 15v29h-48zM190 72V49h34v23m-28-17h22m-22 6h22m-22 6h22"/>
<path d="M57 73c30 0 27-30 59-30 21 0 28 13 55 10" stroke-dasharray="4 4"/>
<path d="m165 49 7 4-5 6"/>
<path d="M84 30h21v13H84zM105 34h8l6 6v3h-14z"/><circle cx="90" cy="45" r="3" fill="#dcefe1"/><circle cx="111" cy="45" r="3" fill="#dcefe1"/>
</g></svg>`}
function decisionBrief(rows){
 let b=rows.find(r=>r.id==='PCM-042')||rows[0];
 if(!b)return `<section class="brief"><div class="empty">No batches match these filters.</div></section>`;
 let o=E.best(b),percent=b.packs?Math.round(b.sold/b.packs*100):0;
 let action=o.id==='none'?'Keep stock in place':o.id==='return'?'Return to '+o.destination:'Move '+num(o.qty)+' packs to '+o.destination;
 return `<section class="brief" aria-label="Featured expiry decision">
 <div class="brief-main"><div class="brief-kicker"><span class="brief-dot"></span> Decision brief <span class="brief-divider"></span> ${b.id}</div>
 <h2 class="brief-title">${num(b.unsold)} packs may go unsold.</h2>
 <p class="brief-intro"><b>${esc(b.name)}</b> in ${b.warehouse} has ${num(b.packs)} eligible packs and ${b.days} selling days left. At ${num(b.daily)} packs a day, the current stock is likely to outlast demand.</p>
 <div class="stock-visual"><div class="stock-caption"><span>Projected stock outcome</span><span>${num(b.packs)} packs</span></div>
 <div class="stock-bar" role="img" aria-label="${b.sold} packs projected sold, ${b.unsold} projected unsold"><span class="sold-bar" style="width:${percent}%"></span><span class="risk-bar" style="width:${100-percent}%"></span></div>
 <div class="stock-key"><span><i class="key-sold"></i><b>${num(b.sold)}</b> likely sold</span><span><i class="key-risk"></i><b>${num(b.unsold)}</b> at risk</span></div></div>
 <div class="exposure-line"><span>Value at risk</span><strong>${money(b.exposure)}</strong><small>${num(b.unsold)} packs × ${money(b.cost)} acquisition cost</small></div>
 </div>
 <div class="brief-action"><div class="action-kicker">${icon('spark',15)} ${o.id==='none'?'Suggested decision':'Best feasible option'}</div>
 ${routeArt()}<h3>${esc(action)}</h3><p class="action-copy">${o.id==='none'?'No positive net benefit from the available alternatives.':esc(o.label)+' · '+(o.type==='Transfer'?o.transit+' days in transit':'supplier credit')}</p>
 <div class="action-math"><div><span>Gross recovery</span><b>${money(o.gross)}</b></div><div><span>Incremental cost</span><b>− ${money(o.cost)}</b></div></div>
 <div class="net-line"><span>Projected net benefit</span><strong>${money(o.net)}</strong></div>
 <button class="btn primary brief-button" data-batch="${b.id}">Compare options ${icon('arrow',16)}</button></div>
 </section>`;
}
function dashboard(){
 let rows=filtered(),sum=k=>rows.reduce((a,r)=>a+r[k],0);
 return `<div class="story-heading"><div><div class="eyebrow">Inventory intelligence / Expiry</div><h1>Expiry intelligence</h1><p class="sub">Spot stock likely to expire and decide whether moving or returning it is worth the cost.</p></div>
 <div class="date">${icon('calendar',16)} As of ${fmtDate(E.AS_OF)}</div></div>`
 +decisionBrief(rows)+
 `<section class="portfolio"><div class="portfolio-head"><div><div class="eyebrow">Portfolio view</div><h2>Where the risk sits</h2></div><div class="portfolio-totals">
 <div><strong>${money(sum('exposure'))}</strong><span>Projected exposure</span></div>
 <div><strong>${num(sum('unsold'))}</strong><span>At-risk packs</span></div>
 <div><strong>${rows.length}</strong><span>Batch locations</span></div></div></div>
 ${filters()}<div class="register"><div class="register-head"><div><h3>Batch register</h3><p class="sub">Review a batch to compare its recovery options.</p></div><select class="field" id="sort" aria-label="Sort batches">${['Exposure','Urgency'].map(s=>`<option ${s===sort?'selected':''}>${s}</option>`).join('')}</select></div>
 ${table(rows)}</div>
 <details class="warehouse-detail"><summary>Exposure by warehouse</summary>${chart(rows)}</details>
 <p class="method-note">${icon('info',14)} Synthetic estimates using daily demand × selling days. Each decision is evaluated independently.</p></section>`;
}
function inventory(){let rows=filtered();return head('Inventory register','Inspect synthetic product batches and their current location.','Workspace inventory')+filters()+metrics(rows)+`<section class="panel tablepanel"><div class="panelhead"><h2>Batch inventory</h2><span class="sub">${rows.length} records</span></div>${table(rows)}</section>`}
function warehouses(){return head('Warehouse network','Compare expiry exposure across the four demo locations.','Network view')+`<div class="cards3">${E.warehouses.map(w=>{let r=E.batches.filter(b=>b.warehouse===w).map(E.risk);return `<section class="panel"><div class="panelhead"><span class="metric-icon">${icon('warehouse')}</span><span class="status good"><i></i> Demo location</span></div><h2>${w}</h2><p class="sub">${r.length} batch records · ${num(r.reduce((a,b)=>a+b.packs,0))} packs</p><div class="listrow"><span>Projected exposure</span><b>${money(r.reduce((a,b)=>a+b.exposure,0))}</b></div><button class="textbtn" data-warehouse="${w}">View location ${icon('arrow',15)}</button></section>`}).join('')}</div>`}
function plannerVehicles(){return E.vehicles.map(v=>({...v,...vehicleEdits[v.id],compartments:v.compartments.map(c=>({...c,capacity:vehicleEdits[v.id]?.capacities?.[c.id]??c.capacity}))}))}
function shipmentPlanner(){
 let items=E.cargo.filter(c=>cargoSelected.has(c.id)),vehicles=plannerVehicles(),plans=E.shipmentPlans(items,vehicles);
 let plan=vehicleChoice==='Auto'?plans[0]:plans.find(p=>p.vehicle.id===vehicleChoice)||plans[0],v=plan.vehicle;
 const included=new Set(plan.items.map(c=>c.id)),assign=new Map(plan.assignments.map(a=>[a.id,a]));
 function reason(c){
  const fits=v.compartments.filter(comp=>!E.fitReason(c,v,comp));
  if(!fits.length)return [...new Set(v.compartments.map(comp=>E.fitReason(c,v,comp)))].join(' · ');
  if(fits.every(comp=>comp.capacity<c.cartons))return 'Compartment capacity too small';
  return 'Not included in the best feasible bundle';
 }
 return head('Shipment planner','Compare shared transport for several batches on one warehouse route.','Network planning')+
 `<div class="lane-banner"><div><div class="eyebrow">Demo route</div><h2>Bengaluru <span>→</span> Mysuru</h2><p>One direct trip · synthetic product profiles and costs</p></div><span class="lane-icon">${icon('truck',27)}</span></div>
 <div class="planner-layout"><section class="panel planner-cargo"><div class="panelhead"><div><h2>Candidate batches</h2><p class="sub">Select batches to consider for the shared trip.</p></div></div>
 ${E.cargo.map(c=>`<label class="cargo-row"><input type="checkbox" data-cargo="${c.id}" ${cargoSelected.has(c.id)?'checked':''}><span><b>${esc(c.name)}</b><small>SKU ${c.sku} · Batch ${c.batchNumber}</small><small>Expiry ${fmtDate(E.dateAt(c.expiryDay))} · ${c.cartons} cartons · ${c.packsPerCarton} packs/carton</small><em class="${c.verified?'profile-tag':'profile-tag unknown'}">${c.verified?c.profile+' · '+c.min+'–'+c.max+'°C':'Profile unverified'}</em></span></label>`).join('')}
 </section>
 <section class="panel plan-summary"><div class="eyebrow">Consolidated plan</div><h2>${v.name}</h2><p class="sub">${plan.items.length} of ${items.length} selected batches included · ${v.days} days transit</p>
 <div class="plan-value"><span>Projected net benefit</span><strong>${money(plan.net)}</strong></div>
 <div class="listrow"><span>Gross recovery</span><b>${money(plan.gross)}</b></div><div class="listrow"><span>Shared trip cost</span><b>${money(plan.fixed)}</b></div><div class="listrow"><span>Handling</span><b>${money(plan.handling)}</b></div>
 <div class="listrow"><span>Separate trips for these batches</span><b>${money(plan.separate)}</b></div><div class="listrow"><span>Transport cost reduction</span><b>${money(plan.savings)}</b></div>
 <div class="compartments">${v.compartments.map(c=>{let used=plan.assignments.filter(a=>a.compartment===c.id).reduce((n,a)=>n+E.cargo.find(i=>i.id===a.id).cartons,0);return `<div><div class="barlabel"><span>${c.id} compartment</span><b>${used}/${c.capacity} cartons</b></div><div class="track"><div class="bar" style="width:${c.capacity?Math.min(100,100*used/c.capacity):0}%"></div></div><small>${c.min}–${c.max}°C · ${c.qualified?'Qualified':'Unqualified'}</small></div>`}).join('')}</div>
 </section></div>
 <section class="panel plan-options"><div class="panelhead"><div><h2>Compare vehicle plans</h2><p class="sub">Each plan includes the most valuable feasible subset of your selected batches.</p></div></div>
 ${plans.map(p=>`<button class="option ${v.id===p.vehicle.id?'selected':''}" data-vehicle="${p.vehicle.id}"><span class="optionline"><span>${p.vehicle.name}</span><b>${money(p.net)}</b></span><small>${p.items.length} batches · ${money(p.cost)} total cost ${p===plans[0]&&p.net>0?'· Highest net benefit':''}</small></button>`).join('')}
 <button class="textbtn" data-act="plan-auto">Use highest net benefit</button></section>
 <section class="panel plan-options"><h2>Why each batch fits</h2>
 ${items.map(c=>`<div class="listrow"><div><b>${c.name} · ${c.batchNumber}</b><p class="sub">${included.has(c.id)?'Assigned to '+assign.get(c.id).compartment+' compartment':esc(reason(c))}</p></div><span class="status ${included.has(c.id)?'good':'high'}"><i></i>${included.has(c.id)?'Included':'Excluded'}</span></div>`).join('')||'<p class="empty">Select a batch to evaluate a plan.</p>'}
 <details class="planner-settings" ${plannerDetails?'open':''}><summary>Adjust vehicle assumptions</summary><p class="sub">Changes apply to this demo session.</p>
 <div class="formgrid"><label class="formlabel">Vehicle<select class="field" id="vehicle-edit">${vehicles.map(x=>`<option value="${x.id}" ${x.id===v.id?'selected':''}>${x.name}</option>`).join('')}</select></label>
 <label class="formlabel">Fixed trip cost (₹)<input class="field vehicle-field" type="number" min="0" step="100" data-vkey="fixed" value="${v.fixed}"></label>
 <label class="formlabel">Transit days<input class="field vehicle-field" type="number" min="1" max="90" step="1" data-vkey="days" value="${v.days}"></label>
 ${v.compartments.map(c=>`<label class="formlabel">${c.id} capacity (cartons)<input class="field vehicle-field" type="number" min="0" max="10000" step="1" data-cap="${c.id}" value="${c.capacity}"></label>`).join('')}
 <label class="formlabel">Availability<select class="field vehicle-field" data-vkey="available"><option value="true" ${v.available!==false?'selected':''}>Available</option><option value="false" ${v.available===false?'selected':''}>Unavailable</option></select></label></div>
 <button class="btn" data-act="plan-reset">Reset vehicle assumptions</button></details></section>
 <section class="panel plan-guide"><div class="eyebrow">How suitability is determined</div><h2>Read the product profile first</h2>
 <p>Each product and batch needs verified storage limits, handling and segregation requirements. A vehicle compartment must be qualified for those requirements, have space and arrive before the medicine expires, allowing time for customers to use it. Missing or incompatible profiles block inclusion.</p>
 <p>Several batches can share a trip when each fits a qualified compartment. This example uses separate room-condition and chilled compartments. The shared trip cost is counted once, with handling added per carton. The planner tracks each batch separately and allocates shared demand for the same SKU in earliest-expiry order. Select batch A-102 to compare it with A-101. Each batch has its own expiry date.</p>
 <p class="sub">All profiles, vehicle capabilities and costs are fictional. Verify manufacturer instructions and applicable requirements with a qualified distribution team before real use. Reference context <a href="https://www.who.int/publications/m/item/trs-1025-annex-7/" target="_blank" rel="noopener">WHO good storage and distribution practices</a>.</p></section>`;
}
function draftPage(){return head('Decision drafts','Review locally saved proposals. No stock is moved or returned.','Decision workspace')+`<section class="panel"><div class="panelhead"><h2>Saved proposals</h2><span class="sub">${drafts.length} drafts</span></div>${drafts.map((d,i)=>`<div class="listrow"><div><h3>${esc(d.batch)} · ${esc(d.label)}</h3><p class="sub">${num(d.qty)} packs · ${money(d.net)} projected net · ${esc(d.status)}</p>${d.reason?`<p class="sub">${esc(d.reason)}</p>`:''}</div><button class="btn" data-draft="${i}">Review</button></div>`).join('')||'<div class="empty">No drafts yet. Explore a batch and save a proposal.</div>'}</section>`}
function reports(){return head('Reports','Export a reproducible view of the synthetic expiry register.','Workspace reports')+filters()+metrics(filtered())+`<section class="panel"><h2>Expiry exposure report</h2><p class="sub">CSV includes batch, warehouse, eligible packs, projected sold and unsold, acquisition cost and exposure. Filters above apply.</p><div class="drawerfoot"><button class="btn primary" data-act="export">${icon('download',16)} Download report</button></div></section>`}
function settings(){return head('Demo settings','Manage this browser’s local demo state.','System')+`<section class="panel"><h2>Workspace configuration</h2><div class="listrow"><span>Workspace</span><b>Shree Pharma Distributors</b></div><div class="listrow"><span>Data source</span><b>Synthetic fixture</b></div><div class="listrow"><span>Storage</span><b>This browser only</b></div><div class="listrow"><span>Demo as-of date</span><b>${fmtDate(E.AS_OF)}</b></div><div class="drawerfoot"><button class="btn" data-act="reset">Reset local drafts</button></div></section>`}
const tourSteps=['The pitch','Supply chain','The distributor','The problem','The challenges','The approach','The outcome'];
let tourStep=0;
function tourArt(step){
 if(step===0)return pitchArt();
 step-=1;
 if(step<2)return foundationArt(step);
 step-=2;
 const b=E.risk(E.batches[0]),o=E.best(b);
 const svgStart='<svg class="tour-diagram" viewBox="0 0 440 258" role="img" aria-label="Illustration of the expiry decision scenario" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="tourdots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#84a58e" opacity=".45"/></pattern><pattern id="tourhatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill="#e8b678"/><path d="M0 0v7" stroke="#d39852" stroke-width="2"/></pattern></defs><rect width="440" height="258" fill="url(#tourdots)"/>';
 function wh(x,y,fill){return `<g transform="translate(${x} ${y})" stroke="#39725b" stroke-width="1.7" stroke-linejoin="round"><path d="M0 29 43 4l43 25v55H0z" fill="${fill}"/><path d="m-5 30 48-29 48 29M12 84V37h62v47" fill="#f8fbef"/><path d="M18 45h50m-50 8h50m-50 8h50m-50 8h50m-50 8h50" stroke="#8cb19a"/><path d="M35 84V65h17v19" fill="#a3cbb0"/></g>`}
 function label(x,y,t,sz=12,fill='#315744',weight=650){return `<text x="${x}" y="${y}" fill="${fill}" font-size="${sz}" font-weight="${weight}" font-family="Segoe UI,Arial,sans-serif">${esc(t)}</text>`}
 let art='';
 if(step===0){
 art=wh(29,65,'#c0dfc7')+wh(319,65,'#d7ead4')+
 `<g fill="#d5e7cd" stroke="#64876a" stroke-width="1.2"><rect x="33" y="42" width="19" height="17" rx="2"/><rect x="54" y="42" width="19" height="17" rx="2"/><rect x="75" y="42" width="19" height="17" rx="2"/><rect x="44" y="23" width="19" height="17" rx="2"/><rect x="65" y="23" width="19" height="17" rx="2"/></g>
 <path d="M124 118c31-43 61-49 88-40 33 12 55 33 94 25" fill="none" stroke="#b27a43" stroke-width="2" stroke-dasharray="5 5"/><path d="m299 98 8 5-6 7" fill="none" stroke="#b27a43" stroke-width="2"/>
 <circle cx="218" cy="65" r="25" fill="#f9e4c6" stroke="#c38b50" stroke-width="1.5"/><path d="M218 50v16l9 5" fill="none" stroke="#945b28" stroke-width="2.2" stroke-linecap="round"/>`+
 label(28,174,'Bengaluru',15)+label(319,174,'Mysuru',15)+label(28,193,'Surplus stock',12,'#607565')+label(319,193,'Higher demand',12,'#607565')+
 `<rect x="28" y="213" width="384" height="27" rx="6" fill="#f5f4df" stroke="#d9cfaa"/>`+label(40,231,'30 selling days remaining',12,'#875a2f');
 }else if(step===1){
 art= [0,1,2].map((i)=>{let x=16+i*142;return `<g transform="translate(${x} 31)"><rect width="125" height="190" rx="12" fill="#f9fbef" stroke="#b7d0b9"/><circle cx="62" cy="56" r="31" fill="${i===1?'#f6dfb8':'#d3e8d2'}" stroke="#9abb9d"/>${i===0?'<path d="M43 60h38m-32-12h26m-26 24h26" stroke="#38745b" stroke-width="3" stroke-linecap="round"/>':i===1?'<path d="M62 36v22l12 8" stroke="#98622d" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="m43 65 12-12 10 7 17-22" stroke="#38745b" stroke-width="3" fill="none" stroke-linecap="round"/>'}</g>`+label(x+10,145,['Stock data','Time limits','Demand'][i],13)+label(x+10,166,['By batch','Shelf life','By location'][i],11,'#647765');}).join('');
 }else if(step===2){
 art=wh(25,52,'#c2dfc5')+wh(325,52,'#d2e8d0')+
 `<path d="M117 103h194" stroke="#4d9273" stroke-width="2" stroke-dasharray="5 4"/><path d="m302 97 9 6-9 6" fill="none" stroke="#4d9273" stroke-width="2"/>
 <rect x="176" y="75" width="57" height="31" rx="5" fill="#5b9677" stroke="#39725b"/><path d="M233 83h17l10 13v10h-27z" fill="#b4d6b7" stroke="#39725b"/><circle cx="190" cy="109" r="5" fill="#f8f9e9" stroke="#39725b"/><circle cx="246" cy="109" r="5" fill="#f8f9e9" stroke="#39725b"/>`+
 label(23,161,'Source',14)+label(325,161,'Destination',14)+label(159,142,'500 packs',14)+label(150,161,'2 days transit',11,'#647765')+
 `<rect x="24" y="195" width="392" height="36" rx="8" fill="#f8fbef" stroke="#b7d0b9"/>`+label(37,218,'Check demand + capacity + cost before moving',12);
 }else{
 let vals=[b.exposure,b.exposure-o.gross,o.cost,o.net], max=b.exposure;
 art=label(22,27,'Projected value comparison',13)+
 [0,1,2,3].map(i=>{let y=45+i*48;return label(22,y+11,['Baseline exposure','Remaining exposure','Transfer cost','Net benefit'][i],11)+
 `<rect x="22" y="${y+18}" width="294" height="12" rx="4" fill="#d7e7d1"/><rect x="22" y="${y+18}" width="${Math.max(2,294*vals[i]/max)}" height="12" rx="4" fill="${['#d89b55','#b98954','#c5a678','#398565'][i]}"/>`+
 label(324,y+28,money(vals[i]),12,'#315744',720)}).join('');
 }
 return svgStart+art+'</svg>';
}
function tourLessons(step){
 if(step===0)return pitchLessons();
 step-=1;
 if(step<2)return foundationLessons(step);
 step-=2;
 const lessons=[
 [
 ['01','Who is this for?',[
 'A pharmaceutical distributor buys medicines from approved suppliers, stores them in warehouses and supplies pharmacies or hospitals. One distributor may operate several warehouses. Each warehouse serves a different set of customers, so demand can vary considerably from one city to another.',
 'NextGen is a decision-support demo for the distributor’s inventory team. It helps the team notice stock that may go unsold before it can be supplied to customers, and compare ways to reduce the potential loss.'
 ],'Example · Shree Pharma Distributors','Imagine a distributor with warehouses in Bengaluru and Mysuru. Bengaluru has a large delivery of Paracetamol 500 mg. Mysuru has less stock and receives more orders for the same product. Moving some eligible packs could help, provided they arrive in time and can be sold there.'],
 ['02','What does a batch mean?',[
 'A batch is an identifiable group of packs produced together and tracked with a batch number. Two batches of the same medicine can have different expiry dates. A product name alone is therefore insufficient for deciding which stock is at risk.',
 'A pack is the unit used in this demo’s calculations. In a real distributor’s system, a pack, strip and carton may mean different quantities. Those units must be converted consistently before comparing stock and demand.'
 ],'Example · One product, two batches','A warehouse could hold 1,000 packs of batch PCM-042 expiring on 7 August 2026 and 400 packs of a different batch, PCM-043, expiring on 20 August 2026. Packs within PCM-042 normally share its assigned expiry date. The earlier batch may need attention first. These are fictional batch records.'],
 ['03','How does stock become a potential loss?',[
 'Expiry is the date printed for the product’s shelf life. Customers may require some shelf life to remain when they receive it. The distributor may therefore need to sell it well before the printed expiry date. Here, the 30-day window already represents the days available for selling.',
 'Demand means the number of packs customers are expected to buy. A forecast is an estimate of future demand, based on assumptions or past observations. It is uncertain. This demo uses a simple daily rate, so the arithmetic remains visible.'
 ],'Worked example · From packs to rupees','Bengaluru has 1,000 eligible packs. At 10 packs per day for 30 days, expected sales are 10 × 30 = 300 packs. That leaves 1,000 − 300 = 700 packs. At an acquisition cost of ₹25 per pack, projected exposure is 700 × ₹25 = ₹17,500. Exposure is the value at risk before any corrective action. A write-off means recording the value of stock that has become unusable or unrecoverable as a loss in the accounts. For example, if all 700 packs expire with no recovery, the distributor may record a ₹17,500 inventory loss. The accounting treatment depends on the actual carrying value and applicable policy.']
 ],
 [
 ['01','Is the stock eligible to move?',[
 'Physical stock is everything counted at a location. Eligible stock is the portion that can be supplied under the applicable conditions. Damaged, quarantined or expired packs must be excluded. Reserved packs may already be committed to customer orders and cannot simply be reassigned.',
 'Shelf life is the time a product remains within its labelled usable period. Storage requirements also matter. Some products need controlled temperatures during storage and transport. A route without the required conditions is unsuitable even when its quoted cost is low.'
 ],'Example · A cheap route can be unusable','Suppose a shipment costs ₹600 but cannot maintain the required storage conditions. The team should rule it out. Likewise, a shipment arriving after the time when customers need the medicine cannot recover the stock. The demo lets you change transit and compatibility assumptions in the comparison panel.'],
 ['02','Will the destination actually need it?',[
 'Destination demand is the expected number of packs customers may buy at the receiving warehouse. Existing stock and incoming deliveries can already cover some of that demand. Counting all future sales as extra demand would exaggerate the benefit of a transfer.',
 'Capacity is how much a shipment can carry. Transit time is the time between dispatch and arrival. The selling window gets shorter while the stock travels. A practical decision checks all three before recommending a quantity.'
 ],'Worked example · Demand after arrival','Mysuru is assumed to sell 25 packs per day. With 30 selling days and 2 days in transit, the simplified remaining demand is 25 × 28 = 700 packs. Reserving 100 packs for existing stock leaves room for up to 600 additional packs in this demo. A proposed 500-pack transfer fits that estimate and the scheduled shipment’s 600-pack capacity. Real planning would also model daily arrivals and competing batches.'],
 ['03','What do transport and return terms change?',[
 'A scheduled shipment is a trip already planned. Adding stock may incur only extra loading, packaging and freight costs if space is available. Third-party logistics means paying an outside carrier. Dedicated transport means arranging a trip for the transfer itself.',
 'A supplier return sends eligible stock back to the supplier under agreed terms. The supplier may accept only certain batches, impose a deadline or issue a partial credit. A credit is an amount the supplier agrees to reimburse or offset against an invoice. Return fees and freight reduce its value.'
 ],'Example · Compare like for like','For 500 packs valued at ₹25 each, full recovery is ₹12,500. A scheduled shipment costing ₹600 leaves ₹11,900 in projected net benefit. A supplier return with full credit and ₹1,000 in costs leaves ₹11,500. If the supplier offers only 50% credit, gross credit falls to ₹6,250 and net benefit to ₹5,250. Eligibility and actual acceptance still need verification.']
 ],
 [
 ['01','Start with the no-action baseline',[
 'A baseline is the reference case used for comparison. Here it means leaving the stock where it is and estimating how much will remain unsold before expiry. Using the same baseline for every option makes the comparison easier to understand.',
 'The demo estimates sales with a daily demand rate. A production forecast could use historical orders, seasonality and stock availability. Sales recorded during a stockout may understate demand because customers could not buy the product. Such uncertainty should be visible.'
 ],'Worked example · Baseline','Without a transfer, 300 of the 1,000 packs are expected to sell locally. The other 700 packs carry ₹17,500 of projected exposure. That figure is a forecast for this scenario, and the eventual write-off may differ.'],
 ['02','Check feasibility before ranking',[
 'Feasible means an option can meet the relevant constraints. NextGen checks the proposed quantity against source surplus, destination demand, transit time, capacity and storage compatibility. For returns, it checks the return window and credit assumptions.',
 'First expiry, first out (FEFO) means selecting the eligible batch with the earliest expiry first. When several batches share demand, a full planner must allocate that demand only once. This demo uses independent batch scenarios, so it does not reserve shared demand or shipment capacity across drafts.'
 ],'Example · When to reject an option','If only 200 shipment spaces remain, a 500-pack transfer is ineligible. You can test a smaller quantity in the comparison panel. If the arrival is too late or the storage conditions are incompatible, the option is ineligible even when the estimated financial benefit looks attractive.'],
 ['03','Compare recovery and costs',[
 'Gross recovery is the acquisition value of stock expected to avoid expiry, or the expected supplier credit for a return. Incremental cost is the additional expense caused by the action, such as freight, handling or return fees. Net potential benefit is gross recovery minus those costs.',
 'The team can adjust quantities, costs and assumptions in the comparison panel. A draft records a proposal for human review in this browser. Approval in the demo does not dispatch stock, place an order or contact a supplier.',
 'The decision panel also compares financial benefit, expiry reduction, speed, service impact and evidence quality. Choose a Finance, Operations, Inventory or Balanced perspective, or adjust the weights. A weight controls how much a dimension contributes to the combined score. The panel shows individual scores so the ranking can be inspected.'
 ],'Example · Select the best feasible option','The scheduled shipment projects ₹12,500 − ₹600 = ₹11,900. Third-party transport at ₹1,800 gives ₹10,700, while dedicated transport at ₹5,300 gives ₹7,200. A full-credit return costing ₹1,000 gives ₹11,500. Under these assumptions, the scheduled shipment ranks first. If all feasible options cost more than they recover, keeping the stock in place may be preferable.']
 ],
 [
 ['01','Understand the projected savings',[
 'A write-off is an accounting loss when stock value cannot be recovered. Avoided write-off is the value of stock that would otherwise be expected to expire unsold but is projected to sell after an intervention. The calculation uses acquisition cost in this demo. It does not include sales margin or claim that money has already been saved.',
 'Net potential benefit deducts the additional costs of the chosen action. These costs must be counted once. Comparing alternatives also requires the same time window and consistent valuation assumptions.'
 ],'Worked example · The ₹11,900 calculation','If all 500 transferred packs sell, the avoided write-off is 500 × ₹25 = ₹12,500. Subtract the ₹600 scheduled-shipment cost to get ₹11,900 in projected net benefit. The ₹600 is an assumed incremental cost, and actual costs could differ.'],
 ['02','What risk remains?',[
 'Residual exposure is the value still projected to go unsold after the action. A transfer does not automatically eliminate all risk. If the destination cannot sell the transferred packs, some exposure may simply move to another warehouse.',
 'The remaining stock exposure and the action’s cost are separate figures. Keeping them separate helps the team see both the operational risk and the financial trade-off.'
 ],'Worked example · Remaining exposure','After moving 500 packs, Bengaluru has 500 left. With 300 expected local sales, 200 packs remain unsold. At ₹25 per pack, that is ₹5,000 of remaining stock exposure, assuming the transferred 500 packs sell in Mysuru. Including the ₹600 action cost gives ₹5,600 in remaining economic burden.'],
 ['03','How should a distributor use the result?',[
 'The comparison is a decision aid. A manager should verify the stock record, destination orders, shipment space, storage conditions and supplier terms before approving a real action. The demo stores review drafts locally and never changes an ERP or warehouse system.',
 'To measure actual savings, compare later sales, expiry write-offs, freight invoices and confirmed supplier credits against a suitable baseline. Changes in demand or other interventions can affect the result. A pilot needs agreed measurement periods and comparable cohorts before attributing savings to NextGen.'
 ],'Example · Projection versus actual outcome','If only 400 of the 500 transferred packs sell, gross recovery would be 400 × ₹25 = ₹10,000. With the same ₹600 cost, net potential benefit would be ₹9,400. The remaining 100 transferred packs would still be at risk. This sensitivity is why the demo calls its figures projections.']
 ]
 ];
 const terms=[
 [['Distributor','A business that supplies medicines to pharmacies, hospitals or other authorized buyers.'],['SKU','A stock-keeping unit identifies a particular product and pack configuration.'],['Batch','A traceable group of packs with a batch number and expiry information.'],['Exposure','The estimated acquisition value of stock at risk before intervention.'],['Write-off','Removing unrecoverable inventory value from the accounts and recognising the loss. A projected write-off is an estimate.']],
 [['Eligible stock','Stock that meets the applicable sale, reservation and storage rules.'],['Transit','Time spent moving stock between locations.'],['Shipment capacity','The remaining space available for additional packs.'],['Supplier credit','The value a supplier agrees to credit for an accepted return.']],
 [['Baseline','The projected result if no corrective action is taken.'],['FEFO','First expiry, first out: prioritize eligible stock with the earliest expiry.'],['Feasibility','Whether an option meets the required constraints.'],['Incremental cost','The extra expense caused by the proposed action.']],
 [['Gross recovery','Value recovered before deducting additional action costs.'],['Net benefit','Gross recovery minus incremental costs.'],['Residual exposure','Projected stock value still at risk after the action.'],['Realized savings','Measured results after execution and verification, using an agreed baseline.']]
 ][step];
 return `<div class="lesson-layout"><div class="lesson-reading"><div class="eyebrow">Chapter explained</div><h2>Understanding the decision</h2>
 ${lessons[step].map(([n,title,paras,label,example])=>`<article class="lesson"><div class="lesson-title"><span class="note-number">${n}</span><h3>${title}</h3></div>${paras.map(p=>`<p>${p}</p>`).join('')}<aside class="worked-example"><b>${label}</b><p>${example}</p></aside></article>`).join('')}</div>
 <aside class="lesson-glossary"><div class="eyebrow">Plain-language glossary</div><h2>Terms in this chapter</h2><dl>${terms.map(([term,definition])=>`<div><dt>${term}</dt><dd>${definition}</dd></div>`).join('')}</dl></aside></div>`;
}

function foundationArt(step){
 const stroke='#39725b';
 function factory(x,y){return `<g transform="translate(${x} ${y})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"><path d="M4 63V29l20-12v12l20-12v12l20-12v46z" fill="#b8d8bd"/><path d="M50 20 53 2h10l3 61H52" fill="#d9e9cf"/><path d="M12 39h11v10H12zm17 0h11v10H29zm17 0h10v10H46z" fill="#f8fae9"/><path d="M4 63h66" fill="none"/></g>`}
 function warehouseArt(x,y){return `<g transform="translate(${x} ${y})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"><path d="m1 24 33-22 33 22v40H1z" fill="#b8d8bd"/><path d="m-3 25 37-25 37 25M12 64V29h44v35" fill="#eff6e4"/><path d="M18 36h32m-32 7h32m-32 7h32m-32 7h32" stroke="#82a58a"/><path d="M28 64V48h13v16" fill="#9bc5a3"/></g>`}
 function pharmacy(x,y){return `<g transform="translate(${x} ${y})" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"><path d="M3 18h64v46H3z" fill="#e7f2dd"/><path d="M0 18h70l-5 12H5z" fill="#a8cfae"/><path d="M10 35h22v18H10zm30 29V35h19v29" fill="#f8fae9"/><path d="M29 0h12v5h6v9h-6v5H29v-5h-6V5h6z" fill="#5d9876"/></g>`}
 const text=(x,y,t,size=12,anchor='start')=>`<text x="${x}" y="${y}" font-family="Segoe UI,Arial,sans-serif" font-size="${size}" font-weight="650" text-anchor="${anchor}" fill="#315744">${esc(t)}</text>`;
 const arrow=(x,y,w)=>`<path d="M${x} ${y}h${w}" stroke="#62977a" stroke-width="2" stroke-dasharray="4 4"/><path d="m${x+w-6} ${y-5} 6 5-6 5" stroke="#62977a" stroke-width="2" fill="none"/>`;
 let art=step===0?
 factory(15,71)+warehouseArt(184,70)+pharmacy(352,70)+arrow(91,103,78)+arrow(259,103,78)+
 text(48,160,'Manufacturer',13,'middle')+text(218,160,'Distributor',13,'middle')+text(387,160,'Pharmacy',13,'middle')+
 text(48,180,'Makes medicine',10,'middle')+text(218,180,'Stores & supplies',10,'middle')+text(387,180,'Dispenses',10,'middle')+
 `<rect x="18" y="211" width="404" height="31" rx="7" fill="#f4f6e5" stroke="#b7d0b9"/>`+text(220,231,'Supply chain · from factory to patient',12,'middle'):
 warehouseArt(25,63)+warehouseArt(338,63)+arrow(109,100,211)+
 `<g fill="#f6e7c8" stroke="#a87f47"><rect x="32" y="38" width="20" height="18" rx="2"/><rect x="54" y="38" width="20" height="18" rx="2"/><rect x="43" y="18" width="20" height="18" rx="2"/></g>
 <g fill="#d0e6c9" stroke="#659575"><rect x="350" y="41" width="18" height="15" rx="2"/></g>
 <rect x="169" y="65" width="57" height="27" rx="4" fill="#83ad90" stroke="#39725b"/><path d="M226 73h15l12 10v9h-27z" fill="#b4d6b7" stroke="#39725b"/><circle cx="181" cy="94" r="5" fill="#f8f9e9" stroke="#39725b"/><circle cx="240" cy="94" r="5" fill="#f8f9e9" stroke="#39725b"/>`+
 text(60,157,'Bengaluru',14,'middle')+text(372,157,'Mysuru',14,'middle')+text(60,177,'More stock',11,'middle')+text(372,177,'More demand',11,'middle')+
 `<rect x="18" y="211" width="404" height="31" rx="7" fill="#f4f6e5" stroke="#b7d0b9"/>`+text(220,231,'Same distributor · two warehouses',12,'middle');
 return `<svg class="tour-diagram" viewBox="0 0 440 258" role="img" aria-label="${step===0?'Manufacturer supplies distributor, which supplies pharmacy':'Distributor warehouses in Bengaluru and Mysuru'}"><defs><pattern id="foundationdots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#84a58e" opacity=".45"/></pattern></defs><rect width="440" height="258" fill="url(#foundationdots)"/>${art}</svg>`;
}
function foundationLessons(step){
 const chapters=[
 [
 ['01','The manufacturer makes the medicine','A manufacturer produces medicines in a manufacturing facility. It manages the production process, quality checks, packaging and batch identification. A manufacturer may supply an authorized distributor or another approved channel.','Example','A fictional company, Aster Remedies, manufactures and packs Paracetamol 500 mg. Each production batch has its own identifying number and expiry information. The company supplies approved buyers under the relevant terms.'],
 ['02','The distributor manages supply across locations','A distributor buys stock from manufacturers or other authorized suppliers and supplies pharmacies, hospitals or other authorized buyers. It may run several warehouses, track batches and manage deliveries. Its inventory team decides where eligible stock should be held.','Example','Shree Pharma Distributors buys 1,000 packs from Aster Remedies and receives them in Bengaluru. It also operates a warehouse in Mysuru, where its pharmacy customers place orders.'],
 ['03','The pharmacy supplies patients','A pharmacy receives medicines from an authorized supply channel and dispenses them to patients under applicable rules. The pharmacy is the distributor’s customer in this example. The patient is the final user of the medicine.','Example','A pharmacy in Mysuru orders 40 packs from Shree Pharma. The distributor supplies the pharmacy from its warehouse. The pharmacy handles dispensing to patients. NextGen focuses on the distributor’s warehouse decisions.']
 ],
 [
 ['01','One distributor can have several warehouses','A warehouse is a location where stock is received, stored and dispatched. The distributor may have more than one warehouse serving different areas. Stock can be plentiful in one place and scarce in another even when the total network stock looks adequate.','Example','Shree Pharma has 1,000 packs of Paracetamol 500 mg in Bengaluru. Mysuru has 100 packs of the same product and expects demand of 25 packs per day. The two locations face different inventory conditions.'],
 ['02','A transfer moves stock within the network','An inter-warehouse transfer moves eligible stock from one location to another under the distributor’s control. It requires a suitable route, available capacity and enough time for the destination to supply customers. The stock must remain traceable by batch.','Example','A scheduled vehicle can carry 500 packs from Bengaluru to Mysuru in 2 days. The demo checks the destination’s expected demand and existing stock before estimating whether those packs can sell in time.'],
 ['03','Where NextGen fits','NextGen helps the distributor compare options using stock, time, demand and cost assumptions. The team can review a proposed transfer or supplier return in the demo. The existing operational system remains responsible for real transactions.','Example','If moving 500 packs could avoid ₹12,500 of projected write-off and costs ₹600, the projected net benefit is ₹11,900. A manager would verify the assumptions before acting.']
 ]
 ][step];
 const terms=step===0?[['Manufacturer','The company that produces and packages the medicine.'],['Distributor','An authorized business that supplies stock to pharmacies or other buyers.'],['Pharmacy','A place or business that dispenses medicines to patients under applicable rules.'],['Patient','The person receiving or using the medicine.']]:[['Warehouse','A location used to receive, store and dispatch stock.'],['Inter-warehouse transfer','Movement of stock between locations in the distributor’s network.'],['Supplier','The upstream business providing stock to the distributor. It may be a manufacturer or another authorized supplier.'],['Dispatch','The act of sending stock out from a location.']];
 return `<div class="lesson-layout"><div class="lesson-reading"><div class="eyebrow">Chapter explained</div><h2>Follow the supply chain</h2>
 ${chapters.map(([n,title,p,label,example])=>`<article class="lesson"><div class="lesson-title"><span class="note-number">${n}</span><h3>${title}</h3></div><p>${p}</p><aside class="worked-example"><b>${label}</b><p>${example}</p></aside></article>`).join('')}</div>
 <aside class="lesson-glossary"><div class="eyebrow">Plain-language glossary</div><h2>Terms in this chapter</h2><dl>${terms.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></aside></div>`;
}
const pitchContent={
 title:'Protect medicine stock before it expires.',
 desc:'NextGen helps pharmaceutical distributors reduce losses from medicines that may expire before they can be sold. It analyses inventory by product, batch and warehouse, using expiry dates, available stock and expected demand to identify potential losses early. It compares transfers to warehouses with higher demand, shared shipments for eligible batches and supplier returns. Each option is assessed against transport costs, storage requirements, remaining shelf life and supplier terms. For example, if 700 packs worth ₹17,500 may remain unsold, moving 500 eligible packs for ₹600 could avoid ₹12,500 in inventory losses, giving a projected net benefit of ₹11,900. The goal is to protect working capital, reduce wastage and help distributors make informed decisions.',
 art:'From risk to a decision',caption:'Illustrative example · projected benefit, not realised savings'
};
function pitchArt(){
 const labels=[['1,000','packs in stock'],['700','at risk'],['500','packs moved'],['₹11,900','net benefit']];
 return `<svg class="tour-diagram" viewBox="0 0 440 258" role="img" aria-label="Illustrative flow from 1,000 packs in stock to 700 at risk, 500 transferred and ₹11,900 projected net benefit">
 <defs><pattern id="pitchdots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#84a58e" opacity=".45"/></pattern></defs><rect width="440" height="258" fill="url(#pitchdots)"/>
 ${labels.map(([v,l],i)=>{let x=10+(i%2)*217,y=15+Math.floor(i/2)*119;return `<g><rect x="${x}" y="${y}" width="202" height="100" rx="12" fill="${['#f6faed','#f8e4c5','#e5f1d9','#c6e4ce'][i]}" stroke="#b3cbb2"/><text x="${x+15}" y="${y+42}" font-family="Georgia,serif" font-size="29" fill="#254c38">${v}</text><text x="${x+15}" y="${y+67}" font-family="Segoe UI,Arial,sans-serif" font-size="13" fill="#4b6653">${l}</text></g>`}).join('')}
 <path d="M212 65h15m-5-5 5 5-5 5M328 115v12m-5-5 5 5 5-5M212 184h15m-5-5 5 5-5 5" fill="none" stroke="#55866a" stroke-width="2"/></svg>`;
}
function pitchLessons(){
 return `<div class="lesson-layout"><div class="lesson-reading"><div class="eyebrow">How the estimate works</div><h2>Where does expected demand come from?</h2>
 <article class="lesson"><div class="lesson-title"><span class="note-number">01</span><h3>Start with customer orders</h3></div><p>The distributor’s order or billing records can show which product customers ordered, how many packs they requested and which warehouse served them. Analyse each product and warehouse separately. Orders can reveal demand that sales alone miss when stock was unavailable.</p>
 <aside class="worked-example"><b>Example · Bengaluru</b><p>If customers ordered 300 packs of Paracetamol 500 mg over 30 days, the simple average is 300 ÷ 30 = 10 packs per day. If demand stays similar, the next 30 days could bring about 300 packs of orders.</p></aside></article>
 <article class="lesson"><div class="lesson-title"><span class="note-number">02</span><h3>Allocate demand to batches</h3></div><p>A forecast estimates demand for a product at a warehouse. Eligible batches then share that demand, usually prioritising the earliest expiry under first expiry, first out (FEFO). Existing stock, incoming deliveries and customer shelf-life requirements also matter.</p>
 <aside class="worked-example"><b>Example · Two batches</b><p>With 300 packs of expected demand, an earlier batch of 200 packs could supply 200 and a later batch could supply 100. Counting 300 against each batch would overstate demand.</p></aside></article>
 <article class="lesson"><div class="lesson-title"><span class="note-number">03</span><h3>Check the assumptions</h3></div><p>Demand can change with recent trends, seasonality and confirmed orders. Compare forecasts with actual orders over time and account for stockouts. The current demo uses synthetic daily rates so visitors can inspect the calculations.</p></article></div>
 <aside class="lesson-glossary"><div class="eyebrow">Pitch essentials</div><h2>Key terms</h2><dl><div><dt>Working capital</dt><dd>Money tied up in the distributor’s day-to-day operations, including inventory.</dd></div><div><dt>Write-off</dt><dd>An inventory loss recorded when stock value cannot be recovered.</dd></div><div><dt>Expected demand</dt><dd>An estimate of future customer orders for a product at a location.</dd></div><div><dt>Net benefit</dt><dd>Projected avoided loss or recovery less the additional cost of the action.</dd></div></dl></aside></div>`;
}
const foundationContent=[
 {eyebrow:'01 / Supply chain',title:'Who makes the medicine, and who supplies it?',desc:'A manufacturer makes and packages a medicine. A distributor buys eligible stock and supplies pharmacies or hospitals. Follow the journey to see where NextGen helps.',art:'From manufacturer to pharmacy',caption:'Simplified supply chain · authorized channels may vary'},
 {eyebrow:'02 / The distributor',title:'The distributor connects supply to local demand.',desc:'A distributor may store the same medicine in several warehouses. One location can have surplus stock while another receives more orders. NextGen helps compare the options for moving that stock.',art:'Two warehouses, one distributor',caption:'Synthetic example · Bengaluru and Mysuru'}
];

function tour(){
 const b=E.risk(E.batches[0]),o=E.best(E.batches[0]);
 const content=[pitchContent,...foundationContent,
 {eyebrow:'03 / The problem',title:'Medicine can expire while another warehouse needs it.',desc:'A distributor may hold more of a medicine than one location can sell before it expires, allowing time for customers to use it. Meanwhile, another location may have demand for the same product.',art:'The inventory mismatch',caption:'A network view of the same product · synthetic example',points:[['01','Stock sits in one place','Bengaluru holds 1,000 packs of Paracetamol 500 mg.'],['02','Time limits sales','At 10 packs a day over 30 days, only 300 are likely to sell.'],['03','Value is exposed','The remaining 700 packs represent '+money(b.exposure)+' at acquisition cost.']]},
 {eyebrow:'04 / The challenges',title:'An expiry alert alone cannot tell you what to do.',desc:'A transfer can reduce waste only when the destination can sell the stock in time. The route, cost and supplier terms can change the answer.',art:'Three constraints to consider',caption:'Each decision needs evidence from multiple sources',points:[['01','Batch and shelf life','Check usable packs, expiry and how much time customers need to use the medicine.'],['02','Demand and capacity','Account for stock already at the destination and available shipment space.'],['03','Costs and returns','Compare freight and handling against supplier credit and return deadlines.']]},
 {eyebrow:'05 / The approach',title:'Compare feasible options before moving stock.',desc:'NextGen estimates the no-action outcome, then compares a scheduled shipment, third-party transport, dedicated transport and supplier return against the same baseline.',art:'A possible transfer',caption:'Illustrative route · subject to capacity and shelf-life checks',points:[['01','Estimate the baseline',num(b.unsold)+' packs may remain unsold, worth '+money(b.exposure)+'.'],['02','Check the destination','In this example, Mysuru can absorb 500 packs within the selling window.'],['03','Compare net benefit','The scheduled shipment has the highest projected net benefit under the demo assumptions.']]},
 {eyebrow:'06 / The outcome',title:'A clearer decision, with savings you can inspect.',desc:'Moving 500 packs on an available scheduled shipment could avoid '+money(o.gross)+' of expiry write-off. After '+money(o.cost)+' in incremental costs, the projected net benefit is '+money(o.net)+'.',art:'Where the value comes from',caption:'Projected amounts in INR · no realized savings claimed',points:[['01','Gross avoided write-off',num(o.recovered)+' recovered packs × '+money(b.cost)+' = '+money(o.gross)+'.'],['02','Net potential benefit',money(o.gross)+' less '+money(o.cost)+' transport cost = '+money(o.net)+'.'],['03','Remaining exposure',money(b.exposure-o.gross)+' of stock exposure remains if all 500 transferred packs sell.']]}
 ][tourStep];
 return `<section class="tour"><div class="tour-top"><div><div class="eyebrow">NextGen / Product tour</div><span class="tour-count">Chapter 0${tourStep+1} of 0${tourSteps.length}</span></div><button class="textbtn" data-act="tour-exit">Explore workspace ${icon('arrow',15)}</button></div>
 <nav class="tour-steps" aria-label="Tour chapters">${tourSteps.map((s,i)=>`<button class="${i===tourStep?'active':i<tourStep?'done':''}" data-step="${i}" ${i===tourStep?'aria-current="step"':''}><span>0${i+1}</span>${s}</button>`).join('')}</nav>
 <div class="tour-hero"><div class="tour-copy"><div class="eyebrow">0${tourStep+1} / ${tourSteps[tourStep]}</div><h1>${content.title}</h1><p>${content.desc}</p></div>
 <figure class="tour-figure"><div class="figure-label"><span class="brief-dot"></span> ${content.art}</div>${tourArt(tourStep)}<figcaption>${content.caption}</figcaption></figure></div>
 ${tourLessons(tourStep)}
 <div class="tour-footer"><button class="btn" data-act="tour-back" ${tourStep===0?'disabled':''}>Back</button><span>Interactive tour · Synthetic distributor data</span><button class="btn primary" data-act="${tourStep===tourSteps.length-1?'tour-exit':'tour-next'}">${tourStep===tourSteps.length-1?'Open expiry dashboard':'Next chapter'} ${icon('arrow',16)}</button></div></section>`;
}
function tourExit(){try{sessionStorage.setItem('pharmaiq-tour-seen','1')}catch{}go('Expiry intelligence')}

function interviewPage(){
 const topics=['All topics',...interviewSections.map(([title])=>title)];
 const total=interviewSections.reduce((n,[,items])=>n+items.length,0);
 let number=0;
 return `<section class="interview-guide">
 <div class="interview-intro"><div class="eyebrow">NextGen / Interview preparation</div><h1>Interview questions and answers</h1><p>Practice explaining your work, inventory decisions and the technology in simple words. Each question includes a suggested answer you can adapt to your own experience.</p><span class="interview-count">${total} questions · ${interviewSections.length} sections</span><a class="pdf-download" href="./output/pdf/nextgen-interview-guide.pdf" download>Download PDF guide ↓</a></div>
 <section class="interview-pitch"><div class="eyebrow">Opening pitch</div><h2>NextGen in four paragraphs</h2>${interviewPitch.map(p=>`<p>${esc(p)}</p>`).join('')}</section>
 <div class="interview-tools"><label for="interview-search">Search questions and answers</label><input class="field" id="interview-search" type="search" placeholder="Try batch, demand or AI" value="${esc(interviewSearch)}"></div>
 <div class="topic-filters" aria-label="Interview topics">${topics.map(t=>`<button class="topic-chip ${t===interviewCategory?'chosen':''}" data-topic="${esc(t)}" aria-pressed="${t===interviewCategory}">${esc(t)}</button>`).join('')}</div>
 <div class="interview-list">${interviewSections.map(([title,items],sectionIndex)=>`<section class="interview-section"><h2><span>${sectionIndex+1}.</span> ${esc(title)}</h2>${items.map(([q,a,example])=>{
 const n=++number;
 return `<details class="interview-item" data-interview-topic="${esc(title)}" data-interview-text="${esc((q+' '+a+' '+example).toLowerCase())}" open><summary><span class="question-number">${n}.</span><span><strong>${esc(q)}</strong></span><span class="question-toggle" aria-hidden="true"></span></summary><div class="answer"><span>Suggested answer</span><p>${esc(a)}</p><div class="interview-example"><b>Illustrative example</b><p>${esc(example)}</p></div></div></details>`;
 }).join('')}</section>`).join('')}</div>
 <p id="interview-empty" class="interview-empty" hidden>No matching questions. Try another search or topic.</p>
 <p class="interview-foot">Synthetic demo · Adapt personal contributions and results to what you can verify.</p></section>`;
}
function filterInterview(){
 let count=0;
 document.querySelectorAll('.interview-item').forEach(el=>{
  const match=(interviewCategory==='All topics'||el.dataset.interviewTopic===interviewCategory)&&el.dataset.interviewText.includes(interviewSearch.trim().toLowerCase());
  el.hidden=!match;if(match)count++;
 });
 document.querySelectorAll('.interview-section').forEach(section=>{
  section.hidden=![...section.querySelectorAll('.interview-item')].some(item=>!item.hidden);
 });
 const empty=document.getElementById('interview-empty');if(empty)empty.hidden=count>0;
}
function render(){let body=current==='Product tour'?tour():current==='Interview guide'?interviewPage():current==='Expiry intelligence'?dashboard():current==='Inventory'?inventory():current==='Warehouses'?warehouses():current==='Shipment planner'?shipmentPlanner():current==='Decision drafts'?draftPage():current==='Reports'?reports():settings();document.getElementById('app').innerHTML=`<div class="layout">${sidebar()}<main class="main">${topbar()}<div class="content">${body}</div></main></div>`;if(current==='Interview guide')filterInterview()}
function openBatch(id){drawer={type:'batch',id};let b=E.batches.find(x=>x.id===id);if(!b)return close();selected=E.best(b).id;changes={};optionChanges={};priority='Balanced';weights={...E.priorityPresets.Balanced};weightsOpen=false;showDrawer()}
function close(){drawer=null;document.getElementById('overlay').innerHTML='';document.body.style.overflow=''}
function wrap(html,kind='drawer'){document.getElementById('overlay').innerHTML=`<div class="overlay"><section class="${kind}" role="dialog" aria-modal="true" aria-label="${kind==='drawer'?'Decision details':'Workspace dialog'}">${html}</section></div>`;document.body.style.overflow='hidden'}
function closeButton(){return `<button class="iconbtn" data-act="close" aria-label="Close dialog">${icon('close',17)}</button>`}
function cell(v,l){return `<div class="detailcell"><b>${v}</b><small>${l}</small></div>`}
const dimensions=[
 ['financial','Financial benefit','Net benefit relative to baseline exposure.'],
 ['expiry','Expiry reduction','Share of at-risk packs recovered.'],
 ['time','Speed','Shorter transit scores higher relative to the selling window.'],
 ['service','Service impact','Extra destination demand served; returns and no action are neutral.'],
 ['evidence','Evidence quality','An editable assumption about the reliability of the inputs.']
];
function decisionMatrix(b){
 const ranked=E.multiRank(b,optionChanges,weights),winner=ranked.find(r=>r.recommendable),active=ranked.find(r=>r.id===selected);
 const weightSum=Object.values(weights).reduce((a,n)=>a+n,0);
 return `<section class="panel decision-matrix"><div class="panelhead"><div><div class="eyebrow">Multi-objective comparison</div><h3>Balance your priorities</h3></div></div>
 <label class="formlabel">Decision perspective<select class="field" id="priority-preset">${[...Object.keys(E.priorityPresets),'Custom'].map(k=>`<option ${priority===k?'selected':''}>${k}</option>`).join('')}</select></label>
 <details id="priority-details" ${weightsOpen?'open':''}><summary>Adjust priority weights</summary><div class="weight-list">${dimensions.map(([k,label,desc])=>`<label class="weight-row"><span><b>${label}</b><output id="weight-${k}">${weights[k]}</output></span><input type="range" min="0" max="100" step="5" value="${weights[k]}" data-weight="${k}"><small>${desc}</small></label>`).join('')}</div></details>
 <p class="sub matrix-help">Options must pass feasibility checks and have positive net benefit to be recommended. Scores use your relative weights on a 0–100 scale.</p>
 <div class="rank-list">${ranked.map((r,i)=>`<button class="rank-option ${selected===r.id?'selected':''}" data-opt="${r.id}"><span class="rank-line"><b>${esc(r.label)}</b><strong>${r.eligible&&weightSum>0?Math.round(r.score)+'/100':'—'}</strong></span>
 <span class="rank-meta">${winner?.id===r.id?'Recommended · ':''}${r.rankingReason?esc(r.rankingReason):money(r.net)+' net · '+(r.id==='none'?'baseline':r.transit+' days transit')}</span>
 <span class="rank-track"><i style="width:${r.eligible?r.score:0}%"></i></span></button>`).join('')}</div>
 ${active?.eligible&&weightSum>0?`<div class="score-breakdown"><h3>Selected option scores</h3>${dimensions.map(([k,label])=>`<div class="score-row"><span>${label}</span><div class="score-track"><i style="width:${active.scores[k]}%"></i></div><b>${Math.round(active.scores[k])}</b></div>`).join('')}</div>`:''}
 <p class="sub matrix-help">Evidence scores are synthetic assumptions. No action has neutral speed and service scores. The ranking is guidance for review.</p></section>`;
}
function showDrawer(){let prior=document.querySelector?.('.drawer'),scroll=prior?.scrollTop||0,details=document.getElementById('priority-details');if(details)weightsOpen=details.open;let b=E.batches.find(x=>x.id===drawer.id),r=E.risk(b),opts=E.options(b),o=opts.find(x=>x.id===selected),v=E.evaluate(b,o,changes);
let field=(key,label,val,min=0,step=1)=>`<label class="formlabel">${label}<input class="field whatif" type="number" data-key="${key}" min="${min}" step="${step}" value="${esc(val)}"></label>`;
wrap(`<div class="drawerhead"><div><div class="eyebrow">Batch decision · ${b.id}</div><h2>${esc(b.name)}</h2><p class="sub">${b.warehouse} · Batch ${b.batchNumber} · Expiry ${fmtDate(b.expiryDate)} · ${b.days} selling days · ${money(b.cost)} / pack</p></div>${closeButton()}</div>
<div class="detailgrid">${cell(num(r.sold),'Projected sold')}${cell(num(r.unsold),'Projected unsold')}${cell(money(r.exposure),'Gross exposure')}</div>
<p class="sub">Baseline uses ${b.daily} packs/day for ${b.days} days, with no competing batches or incoming receipts. Synthetic, independent scenario.</p>
${decisionMatrix(b)}
<section class="panel"><h3>What-if assumptions</h3>${selected==='none'?'<p class="sub">No intervention costs or recovery.</p>':`<div class="formgrid">
${field('evidence','Evidence quality (0–100)',v.evidence??({scheduled:80,third:70,dedicated:85,return:75})[selected],0,1)}${field('qty','Proposed packs',v.qty)}${field('cost','Incremental cost (₹)',v.cost,0,0.01)}${field('transit','Transit days',v.transit)}${field('capacity','Capacity (packs)',v.capacity)}
${selected==='return'?field('credit','Credit (% of cost)',v.credit,0,0.1):field('daily','Destination packs/day',v.daily,0,0.1)+field('existing','Destination stock (packs)',v.existing)}
</div><div class="formgrid" style="margin-top:10px">${selected==='return'?`<label class="formlabel">Return window<select class="field whatif" data-key="open"><option value="true" ${v.open?'selected':''}>Open</option><option value="false" ${!v.open?'selected':''}>Closed</option></select></label>`:`<label class="formlabel">Storage compatibility<select class="field whatif" data-key="compatible"><option value="true" ${v.compatible!==false?'selected':''}>Compatible</option><option value="false" ${v.compatible===false?'selected':''}>Incompatible</option></select></label>`}</div>`}</section>
<section class="panel"><h3>Projected outcome</h3>${v.eligible?`<div class="listrow"><span>Recoverable packs</span><b>${num(v.recovered)}</b></div><div class="listrow"><span>Gross recovery</span><b>${money(v.gross)}</b></div><div class="listrow"><span>Incremental costs</span><b>${money(v.cost)}</b></div><div class="listrow"><span>Net potential benefit</span><b>${money(v.net)}</b></div><div class="listrow"><span>Remaining stock exposure</span><b>${money(v.residual)}</b></div>`:`<div class="notice">Ineligible · ${esc(v.reason)}</div>`}
${v.eligible&&v.net<0?'<div class="notice">Costs exceed projected recovery. No action is preferable.</div>':''}</section>
<div class="notice">Independent simulation only. Capacity and demand are not reserved across proposals. No transfer or return is executed.</div>
<div class="drawerfoot"><button class="btn" data-act="close">Close</button><button class="btn primary" data-act="save" ${!v.eligible||v.net<=0||selected==='none'?'disabled':''}>Save draft</button></div>`);
let next=document.querySelector?.('.drawer');if(next)next.scrollTop=scroll;
}
function searchModal(){drawer={type:'search'};wrap(`<div class="drawerhead"><div><div class="eyebrow">Workspace search</div><h2>Find a batch</h2></div>${closeButton()}</div><input class="field" id="searchinput" placeholder="Product, batch or warehouse" style="width:100%" autocomplete="off"><div id="searchresults"></div>`,'modal');document.getElementById('searchinput').focus();searchResults('')}
function searchResults(q){let list=E.batches.filter(b=>[b.name,b.id,b.warehouse,b.sku].join(' ').toLowerCase().includes(q.toLowerCase()));document.getElementById('searchresults').innerHTML=list.map(b=>`<button class="option" data-batch="${b.id}"><span class="optionline"><span>${esc(b.name)}</span>${icon('chevron',15)}</span><small>${b.id} · ${b.warehouse}</small></button>`).join('')||'<div class="empty">No matching batches.</div>'}
function saveDraft(){let b=E.batches.find(x=>x.id===drawer.id),v=E.evaluate(b,E.options(b).find(o=>o.id===selected),changes);if(!v.eligible||v.net<=0||selected==='none')return;drafts.unshift({batch:b.id,label:v.label,option:selected,qty:v.qty,net:v.net,changes:{...changes},priority,weights:{...weights},status:'Pending review',created:new Date().toISOString()});persist();close();render();toast('Draft saved in this browser.')}
function reviewDraft(i){let d=drafts[i];if(!d)return;drawer={type:'review',index:i};wrap(`<div class="drawerhead"><div><div class="eyebrow">Local draft review</div><h2>${esc(d.batch)}</h2><p class="sub">${esc(d.label)} · ${num(d.qty)} packs</p></div>${closeButton()}</div><div class="detailgrid">${cell(money(d.net),'Projected net')}${cell(esc(d.status),'Review status')}</div><label class="formlabel">Review reason<input class="field" id="reason" placeholder="Add a reason" value="${esc(d.reason||'')}"></label><div class="notice">Review changes local demo status only. No stock movement occurs.</div><div class="drawerfoot"><button class="btn" data-act="reject">Reject</button><button class="btn primary" data-act="approve">Approve draft</button></div>`,'modal');}
function exportCSV(){let rows=filtered();let csv=[['Batch','SKU','Product','Warehouse','Days','Packs','Projected sold','Projected unsold','Cost INR per pack','Exposure INR','As of'],...rows.map(b=>[b.id,b.sku,b.name,b.warehouse,b.days,b.packs,b.sold,b.unsold,b.cost,b.exposure,E.AS_OF])].map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');let url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='nextgen-expiry.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Filtered CSV exported.')}
function confirmModal(title,text,act){drawer={type:'confirm'};wrap(`<div class="drawerhead"><h2>${title}</h2>${closeButton()}</div><p class="sub">${text}</p><div class="drawerfoot"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="${act}">Confirm</button></div>`,'modal')}
document.addEventListener('click',e=>{
let el=e.target.closest('button');if(!el){if(e.target.classList.contains('overlay'))close();return}
let d=el.dataset;
if(d.go)return go(d.go);
if(d.topic){interviewCategory=d.topic;document.querySelectorAll('[data-topic]').forEach(b=>{let active=b.dataset.topic===d.topic;b.classList.toggle('chosen',active);b.setAttribute('aria-pressed',String(active))});filterInterview();return}
if(d.vehicle){vehicleChoice=d.vehicle;render();return}
if(d.step!==undefined){tourStep=Number(d.step);render();window.scrollTo(0,0);return}
if(d.batch)return openBatch(d.batch);
if(d.warehouse){go('Inventory');warehouse=d.warehouse;render();return}
if(d.opt){selected=d.opt;changes=optionChanges[selected]||{};showDrawer();return}
if(d.draft!==undefined)return reviewDraft(Number(d.draft));
switch(d.act){
case 'plan-auto':vehicleChoice='Auto';render();break;
case 'plan-reset':vehicleEdits={};vehicleChoice='Auto';plannerDetails=true;render();toast('Vehicle assumptions reset.');break;
case 'tour-next':tourStep=Math.min(tourSteps.length-1,tourStep+1);render();window.scrollTo(0,0);break;
case 'tour-back':tourStep=Math.max(0,tourStep-1);render();window.scrollTo(0,0);break;
case 'tour-exit':tourExit();break;
case 'menu':menu=!menu;render();break;
case 'close':close();break;
case 'search':searchModal();break;
case 'clearsearch':search='';render();break;
case 'export':exportCSV();break;
case 'save':saveDraft();break;
case 'reset':confirmModal('Reset local drafts?','This removes all saved proposals from this browser.','doreset');break;
case 'doreset':drafts=[];persist();close();render();toast('Local drafts cleared.');break;
case 'approve':case 'reject':{let reason=document.getElementById('reason').value.trim();if(!reason){toast('Enter a review reason first.');break}let dft=drafts[drawer.index];dft.status=d.act==='approve'?'Approved draft':'Rejected';dft.reason=reason;persist();close();render();toast('Review recorded locally.');break}
}
});
document.addEventListener('change',e=>{let t=e.target;if(t.dataset.cargo){if(t.checked)cargoSelected.add(t.dataset.cargo);else cargoSelected.delete(t.dataset.cargo);render();return}
if(t.id==='vehicle-edit'){vehicleChoice=t.value;plannerDetails=true;render();return}
if(t.classList.contains('vehicle-field')){let details=document.querySelector('.planner-settings');plannerDetails=!!details?.open;
let id=document.getElementById('vehicle-edit').value,ed={...(vehicleEdits[id]||{})};
if(t.dataset.cap){let n=Number(t.value);if(!Number.isInteger(n)||n<0||n>10000){toast('Enter a valid carton capacity.');render();return}ed.capacities={...ed.capacities,[t.dataset.cap]:n}}
else if(t.dataset.vkey==='available')ed.available=t.value==='true';
else{let n=Number(t.value),k=t.dataset.vkey;if(t.value===''||!Number.isFinite(n)||n<0||(k==='days'&&(!Number.isInteger(n)||n<1||n>90))){toast('Enter a valid vehicle value.');render();return}ed[k]=n}
vehicleEdits[id]=ed;render();return}
if(t.id==='priority-preset'){priority=t.value;if(priority!=='Custom')weights={...E.priorityPresets[priority]};showDrawer()}else if(t.dataset.weight){weights={...weights,[t.dataset.weight]:Number(t.value)};priority='Custom';weightsOpen=true;showDrawer()}else if(t.id==='warehouse'){warehouse=t.value;render()}else if(t.id==='horizon'){horizon=Number(t.value);render()}else if(t.id==='sort'){sort=t.value;render()}else if(t.classList.contains('whatif')){let k=t.dataset.key;changes={...changes,[k]:t.type==='number'?(t.value===''?NaN:Number(t.value)):t.value==='true'};optionChanges[selected]=changes;showDrawer()}});
document.addEventListener('input',e=>{if(e.target.id==='interview-search'){interviewSearch=e.target.value;filterInterview()}if(e.target.id==='searchinput')searchResults(e.target.value);if(e.target.dataset.weight){let out=document.getElementById('weight-'+e.target.dataset.weight);if(out)out.textContent=e.target.value}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(menu){menu=false;render()}}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchModal()}});
render();
