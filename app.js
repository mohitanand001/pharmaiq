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
const pages=[['Intelligence',[['Expiry intelligence','focus'],['Inventory','box'],['Warehouses','warehouse']]],['Workspace',[['Decision drafts','file'],['Reports','chart']]],['System',[['Settings','settings']]]];
let current='Expiry intelligence',warehouse='All warehouses',horizon=90,search='',sort='Exposure',menu=false,drawer=null,selected='scheduled',changes={},drafts=[];
try{drafts=JSON.parse(localStorage.getItem('pharmaiq-drafts-v1'))||[]}catch{}
function persist(){try{localStorage.setItem('pharmaiq-drafts-v1',JSON.stringify(drafts))}catch{toast('Browser storage unavailable. Drafts last for this session.')}}
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',2800)}
function filtered(){return E.batches.filter(b=>(warehouse==='All warehouses'||b.warehouse===warehouse)&&b.days<=horizon&&(!search||[b.name,b.id,b.sku,b.warehouse].join(' ').toLowerCase().includes(search.toLowerCase()))).map(E.risk).sort((a,b)=>sort==='Urgency'?a.days-b.days:b.exposure-a.exposure)}
function go(p){current=p;warehouse='All warehouses';horizon=90;search='';sort='Exposure';menu=false;close();render();window.scrollTo(0,0)}
function sidebar(){return `<aside class="sidebar ${menu?'open':''}"><div class="brand"><div class="brandmark">${icon('logo',28)}</div><div><div class="brandname">Pharma<span>IQ</span></div><div class="brandsub">Intelligence suite</div></div><button class="closemenu push" data-act="menu" aria-label="Close navigation">${icon('close')}</button></div>
 ${pages.map(([label,items])=>`<div class="navlabel">${label}</div>${items.map(([p,i])=>`<button class="navitem ${p===current?'active':''}" data-go="${p}" ${p===current?'aria-current="page"':''}>${icon(i,19)}${p}${p==='Decision drafts'&&drafts.length?`<span class="navcount">${drafts.length}</span>`:''}</button>`).join('')}`).join('')}
 <div class="sidefoot"><div class="workspace"><div class="workspace-icon">${icon('warehouse')}</div><div><b>Shree Pharma</b><small>Demo distributor</small></div></div></div></aside>`}
function topbar(){return `<header class="topbar"><button class="iconbtn mobilemenu" data-act="menu" aria-label="Open navigation">${icon('menu')}</button><div class="breadcrumb"><span class="parent">Workspace</span><span class="parent">${icon('chevron',13)}</span><b>${current}</b></div><div class="actions"><span class="demo"><i></i> Synthetic demo</span><button class="iconbtn" data-act="search" aria-label="Search batches">${icon('search',17)}</button><span class="avatar" title="Demo operator">SP</span></div></header>`}
function head(title,subtitle,tag='Inventory intelligence'){return `<div class="heading"><div><div class="eyebrow">${tag}</div><h1>${title}</h1><p class="sub">${subtitle}</p></div><div class="date">${icon('calendar',16)} As of ${fmtDate(E.AS_OF)}</div></div>`}
function filters(showHorizon=true){return `<div class="filters"><span class="filterlabel">${icon('filter',15)} Filters</span><select class="field" id="warehouse" aria-label="Warehouse">${['All warehouses',...E.warehouses].map(w=>`<option ${w===warehouse?'selected':''}>${w}</option>`).join('')}</select>${showHorizon?`<select class="field" id="horizon" aria-label="Expiry horizon">${[30,60,90].map(n=>`<option value="${n}" ${n===horizon?'selected':''}>Next ${n} days</option>`).join('')}</select>`:''}${search?`<button class="btn" data-act="clearsearch">Search: ${esc(search)} ${icon('close',14)}</button>`:''}<button class="btn push" data-act="export">${icon('download',16)} Export CSV</button></div>`}
function metric(label,value,note,i,style,index){return `<article class="metric"><div class="metric-top"><span class="metric-icon ${style}">${icon(i,18)}</span><span class="metric-index">0${index}</span></div><div class="metric-value">${value}</div><div class="metric-label">${label}</div><div class="metric-note">${note}</div></article>`}
function metrics(rows){let sum=k=>rows.reduce((a,r)=>a+r[k],0);return `<div class="metrics">${metric('Projected exposure',money(sum('exposure')),'Unsold packs × cost','coin','warm',1)}${metric('Near-expiry stock',money(sum('stockValue')),'Acquisition value','layers','',2)}${metric('At-risk batches',num(rows.filter(r=>r.unsold>0).length),'Batch–warehouse records','focus','red',3)}${metric('Potential unsold',num(sum('unsold')),'Packs at last sale date','box','',4)}</div>`}
function chart(rows){let groups=E.warehouses.map(w=>({w,v:rows.filter(r=>r.warehouse===w).reduce((a,r)=>a+r.exposure,0)})).filter(r=>r.v>0).sort((a,b)=>b.v-a.v);let max=groups[0]?.v||1;return `<section class="panel"><div class="panelhead"><div><h2>Exposure by warehouse</h2><p class="sub">Projected unsold value at acquisition cost</p></div><span class="metric-icon">${icon('chart',18)}</span></div><div class="chartrows">${groups.map(g=>`<div class="chartrow"><div class="barlabel"><span>${g.w}</span><b>${money(g.v)}</b></div><div class="track"><div class="bar" style="width:${g.v/max*100}%"></div></div></div>`).join('')||'<div class="empty">No exposure in this view.</div>'}</div><div class="chartfoot">${icon('info',14)} Estimates before mitigation · INR</div></section>`}
function spotlight(rows){let b=rows.find(r=>r.id==='PCM-042')||rows[0];if(!b)return `<section class="panel spotlight"><div class="empty">No batch to review in this view.</div></section>`;let o=E.best(b);return `<section class="panel spotlight"><div class="spot-label">${icon('spark',15)} Decision spotlight</div><h2>${esc(b.name)}</h2><p class="spot-meta">${b.id} · ${num(b.unsold)} packs projected unsold</p><div class="route"><span class="route-stop">${icon('warehouse',14)} ${b.warehouse}</span>${o.id!=='none'?`<span class="route-line"></span>${icon('arrow',14)}<span class="route-stop">${esc(o.destination)}</span>`:''}</div><div class="benefit">${money(o.net)}</div><div class="benefit-note">Best projected net benefit · ${esc(o.label)}</div><button class="btn primary" data-batch="${b.id}">Explore decision ${icon('arrow',16)}</button></section>`}
function table(rows){return `<div class="tablewrap"><table><thead><tr><th>Product / batch</th><th>Warehouse</th><th>Days left</th><th>Eligible packs</th><th>Unsold packs</th><th>Exposure</th><th></th></tr></thead><tbody>${rows.map(b=>`<tr><td><div class="prod"><span class="prod-icon">${icon('pill',17)}</span><div><b>${esc(b.name)}</b><small>${b.id} · ${b.sku}</small></div></div></td><td>${b.warehouse}</td><td><span class="status ${b.days<=15?'high':''}"><i></i>${b.days} days</span></td><td>${num(b.packs)}</td><td>${num(b.unsold)}</td><td><b>${money(b.exposure)}</b></td><td><button class="textbtn" data-batch="${b.id}" aria-label="Review ${b.id}">Review ${icon('chevron',14)}</button></td></tr>`).join('')||'<tr><td colspan="7" class="empty">No matching batches. Try a wider horizon or another warehouse.</td></tr>'}</tbody></table></div>`}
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
function draftPage(){return head('Decision drafts','Review locally saved proposals. No stock is moved or returned.','Decision workspace')+`<section class="panel"><div class="panelhead"><h2>Saved proposals</h2><span class="sub">${drafts.length} drafts</span></div>${drafts.map((d,i)=>`<div class="listrow"><div><h3>${esc(d.batch)} · ${esc(d.label)}</h3><p class="sub">${num(d.qty)} packs · ${money(d.net)} projected net · ${esc(d.status)}</p>${d.reason?`<p class="sub">${esc(d.reason)}</p>`:''}</div><button class="btn" data-draft="${i}">Review</button></div>`).join('')||'<div class="empty">No drafts yet. Explore a batch and save a proposal.</div>'}</section>`}
function reports(){return head('Reports','Export a reproducible view of the synthetic expiry register.','Workspace reports')+filters()+metrics(filtered())+`<section class="panel"><h2>Expiry exposure report</h2><p class="sub">CSV includes batch, warehouse, eligible packs, projected sold and unsold, acquisition cost and exposure. Filters above apply.</p><div class="drawerfoot"><button class="btn primary" data-act="export">${icon('download',16)} Download report</button></div></section>`}
function settings(){return head('Demo settings','Manage this browser’s local demo state.','System')+`<section class="panel"><h2>Workspace configuration</h2><div class="listrow"><span>Workspace</span><b>Shree Pharma Distributors</b></div><div class="listrow"><span>Data source</span><b>Synthetic fixture</b></div><div class="listrow"><span>Storage</span><b>This browser only</b></div><div class="listrow"><span>Demo as-of date</span><b>${fmtDate(E.AS_OF)}</b></div><div class="drawerfoot"><button class="btn" data-act="reset">Reset local drafts</button></div></section>`}
function render(){let body=current==='Expiry intelligence'?dashboard():current==='Inventory'?inventory():current==='Warehouses'?warehouses():current==='Decision drafts'?draftPage():current==='Reports'?reports():settings();document.getElementById('app').innerHTML=`<div class="layout">${sidebar()}<main class="main">${topbar()}<div class="content">${body}</div></main></div>`}
function openBatch(id){drawer={type:'batch',id};let b=E.batches.find(x=>x.id===id);if(!b)return close();selected=E.best(b).id;changes={};showDrawer()}
function close(){drawer=null;document.getElementById('overlay').innerHTML='';document.body.style.overflow=''}
function wrap(html,kind='drawer'){document.getElementById('overlay').innerHTML=`<div class="overlay"><section class="${kind}" role="dialog" aria-modal="true" aria-label="${kind==='drawer'?'Decision details':'Workspace dialog'}">${html}</section></div>`;document.body.style.overflow='hidden'}
function closeButton(){return `<button class="iconbtn" data-act="close" aria-label="Close dialog">${icon('close',17)}</button>`}
function cell(v,l){return `<div class="detailcell"><b>${v}</b><small>${l}</small></div>`}
function showDrawer(){let b=E.batches.find(x=>x.id===drawer.id),r=E.risk(b),opts=E.options(b),o=opts.find(x=>x.id===selected),v=E.evaluate(b,o,changes);
let field=(key,label,val,min=0,step=1)=>`<label class="formlabel">${label}<input class="field whatif" type="number" data-key="${key}" min="${min}" step="${step}" value="${esc(val)}"></label>`;
wrap(`<div class="drawerhead"><div><div class="eyebrow">Batch decision · ${b.id}</div><h2>${esc(b.name)}</h2><p class="sub">${b.warehouse} · ${b.days} selling days · ${money(b.cost)} / pack</p></div>${closeButton()}</div>
<div class="detailgrid">${cell(num(r.sold),'Projected sold')}${cell(num(r.unsold),'Projected unsold')}${cell(money(r.exposure),'Gross exposure')}</div>
<p class="sub">Baseline uses ${b.daily} packs/day for ${b.days} days, with no competing batches or incoming receipts. Synthetic, independent scenario.</p>
<section class="panel"><h3>Compare alternatives</h3><p class="sub">Select an option to inspect its assumptions.</p>
${opts.map(opt=>{let e=E.evaluate(b,opt);return `<button class="option ${selected===opt.id?'selected':''}" data-opt="${opt.id}"><span class="optionline"><span>${esc(opt.label)}</span><span>${e.eligible?money(e.net):'Ineligible'}</span></span><small>${e.eligible?(opt.destination||'Baseline exposure'):esc(e.reason)}</small></button>`}).join('')}</section>
<section class="panel"><h3>What-if assumptions</h3>${selected==='none'?'<p class="sub">No intervention costs or recovery.</p>':`<div class="formgrid">
${field('qty','Proposed packs',v.qty)}${field('cost','Incremental cost (₹)',v.cost,0,0.01)}${field('transit','Transit days',v.transit)}${field('capacity','Capacity (packs)',v.capacity)}
${selected==='return'?field('credit','Credit (% of cost)',v.credit,0,0.1):field('daily','Destination packs/day',v.daily,0,0.1)+field('existing','Destination stock (packs)',v.existing)}
</div><div class="formgrid" style="margin-top:10px">${selected==='return'?`<label class="formlabel">Return window<select class="field whatif" data-key="open"><option value="true" ${v.open?'selected':''}>Open</option><option value="false" ${!v.open?'selected':''}>Closed</option></select></label>`:`<label class="formlabel">Storage compatibility<select class="field whatif" data-key="compatible"><option value="true" ${v.compatible!==false?'selected':''}>Compatible</option><option value="false" ${v.compatible===false?'selected':''}>Incompatible</option></select></label>`}</div>`}</section>
<section class="panel"><h3>Projected outcome</h3>${v.eligible?`<div class="listrow"><span>Recoverable packs</span><b>${num(v.recovered)}</b></div><div class="listrow"><span>Gross recovery</span><b>${money(v.gross)}</b></div><div class="listrow"><span>Incremental costs</span><b>${money(v.cost)}</b></div><div class="listrow"><span>Net potential benefit</span><b>${money(v.net)}</b></div><div class="listrow"><span>Remaining stock exposure</span><b>${money(v.residual)}</b></div>`:`<div class="notice">Ineligible · ${esc(v.reason)}</div>`}
${v.eligible&&v.net<0?'<div class="notice">Costs exceed projected recovery. No action is preferable.</div>':''}</section>
<div class="notice">Independent simulation only. Capacity and demand are not reserved across proposals. No transfer or return is executed.</div>
<div class="drawerfoot"><button class="btn" data-act="close">Close</button><button class="btn primary" data-act="save" ${!v.eligible||v.net<=0||selected==='none'?'disabled':''}>Save draft</button></div>`);
}
function searchModal(){drawer={type:'search'};wrap(`<div class="drawerhead"><div><div class="eyebrow">Workspace search</div><h2>Find a batch</h2></div>${closeButton()}</div><input class="field" id="searchinput" placeholder="Product, batch or warehouse" style="width:100%" autocomplete="off"><div id="searchresults"></div>`,'modal');document.getElementById('searchinput').focus();searchResults('')}
function searchResults(q){let list=E.batches.filter(b=>[b.name,b.id,b.warehouse,b.sku].join(' ').toLowerCase().includes(q.toLowerCase()));document.getElementById('searchresults').innerHTML=list.map(b=>`<button class="option" data-batch="${b.id}"><span class="optionline"><span>${esc(b.name)}</span>${icon('chevron',15)}</span><small>${b.id} · ${b.warehouse}</small></button>`).join('')||'<div class="empty">No matching batches.</div>'}
function saveDraft(){let b=E.batches.find(x=>x.id===drawer.id),v=E.evaluate(b,E.options(b).find(o=>o.id===selected),changes);if(!v.eligible||v.net<=0||selected==='none')return;drafts.unshift({batch:b.id,label:v.label,option:selected,qty:v.qty,net:v.net,changes:{...changes},status:'Pending review',created:new Date().toISOString()});persist();close();render();toast('Draft saved in this browser.')}
function reviewDraft(i){let d=drafts[i];if(!d)return;drawer={type:'review',index:i};wrap(`<div class="drawerhead"><div><div class="eyebrow">Local draft review</div><h2>${esc(d.batch)}</h2><p class="sub">${esc(d.label)} · ${num(d.qty)} packs</p></div>${closeButton()}</div><div class="detailgrid">${cell(money(d.net),'Projected net')}${cell(esc(d.status),'Review status')}</div><label class="formlabel">Review reason<input class="field" id="reason" placeholder="Add a reason" value="${esc(d.reason||'')}"></label><div class="notice">Review changes local demo status only. No stock movement occurs.</div><div class="drawerfoot"><button class="btn" data-act="reject">Reject</button><button class="btn primary" data-act="approve">Approve draft</button></div>`,'modal');}
function exportCSV(){let rows=filtered();let csv=[['Batch','SKU','Product','Warehouse','Days','Packs','Projected sold','Projected unsold','Cost INR per pack','Exposure INR','As of'],...rows.map(b=>[b.id,b.sku,b.name,b.warehouse,b.days,b.packs,b.sold,b.unsold,b.cost,b.exposure,E.AS_OF])].map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');let url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='pharmaiq-expiry.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Filtered CSV exported.')}
function confirmModal(title,text,act){drawer={type:'confirm'};wrap(`<div class="drawerhead"><h2>${title}</h2>${closeButton()}</div><p class="sub">${text}</p><div class="drawerfoot"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="${act}">Confirm</button></div>`,'modal')}
document.addEventListener('click',e=>{
let el=e.target.closest('button');if(!el){if(e.target.classList.contains('overlay'))close();return}
let d=el.dataset;
if(d.go)return go(d.go);
if(d.batch)return openBatch(d.batch);
if(d.warehouse){go('Inventory');warehouse=d.warehouse;render();return}
if(d.opt){selected=d.opt;changes={};showDrawer();return}
if(d.draft!==undefined)return reviewDraft(Number(d.draft));
switch(d.act){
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
document.addEventListener('change',e=>{let t=e.target;if(t.id==='warehouse'){warehouse=t.value;render()}else if(t.id==='horizon'){horizon=Number(t.value);render()}else if(t.id==='sort'){sort=t.value;render()}else if(t.classList.contains('whatif')){let k=t.dataset.key;changes[k]=t.type==='number'?(t.value===''?NaN:Number(t.value)):t.value==='true';showDrawer()}});
document.addEventListener('input',e=>{if(e.target.id==='searchinput')searchResults(e.target.value)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(menu){menu=false;render()}}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchModal()}});
render();
