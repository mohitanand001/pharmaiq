const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
test('all pages and decision drawer render without a runtime error',()=>{
  const elements={app:{innerHTML:''},overlay:{innerHTML:''},toast:{style:{}}};
  const context=vm.createContext({
    window:{scrollTo(){}},localStorage:{getItem(){return null},setItem(){}},
    document:{querySelectorAll(){return []},getElementById(id){return elements[id]},addEventListener(){},body:{style:{}}},
    setTimeout,clearTimeout,Date,console
  });
  vm.runInContext(fs.readFileSync(require.resolve('../engine.js'),'utf8'),context);
  vm.runInContext(fs.readFileSync(require.resolve('../interview.js'),'utf8'),context);
  vm.runInContext(fs.readFileSync(require.resolve('../app.js'),'utf8'),context);
  for(let i=0;i<7;i++){vm.runInContext('tourStep='+i+";go('Product tour');tourStep="+i+';render()',context);assert.match(elements.app.innerHTML,/tour-diagram/);assert.match(elements.app.innerHTML,new RegExp('Chapter 0'+(i+1)));}
  for(const page of ['Expiry intelligence','Inventory','Warehouses','Shipment planner','Decision drafts','Reports','Settings']){
    vm.runInContext('go('+JSON.stringify(page)+')',context);
    assert.match(elements.app.innerHTML, new RegExp(page==='Inventory'?'Inventory register':page==='Warehouses'?'Warehouse network':page==='Settings'?'Demo settings':page));
  }
  vm.runInContext("current='Interview guide';render()",context);
  assert.equal((elements.app.innerHTML.match(/class="interview-item"/g)||[]).length,46);
  assert.match(elements.app.innerHTML,/Where does AI fit/);
  assert.equal((elements.app.innerHTML.match(/class="interview-example"/g)||[]).length,46);
  vm.runInContext("openBatch('PCM-042')",context);
  assert.match(elements.overlay.innerHTML,/11,900/);
  assert.match(elements.overlay.innerHTML,/Save draft/);
});
