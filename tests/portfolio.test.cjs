const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const content = JSON.parse(fs.readFileSync('content.json','utf8'));
const script = fs.readFileSync('app.js','utf8');
function createApp() {
  const elements = new Map();
  function element(key) {
    if (!elements.has(key)) elements.set(key, {
      innerHTML:'', textContent:'', dataset:{}, attributes:{}, listeners:{},
      classList:{toggle(){},remove(){}},
      addEventListener(type, fn){this.listeners[type]=fn;},
      setAttribute(name,value){this.attributes[name]=value;},
      showModal(){this.open=true;}, close(){this.open=false;}
    });
    return elements.get(key);
  }
  const filters = ['All','Dashboard','Web app'].map(filter => {
    const e=element('filter:'+filter); e.dataset.filter=filter; return e;
  });
  const document={body:{dataset:{}},querySelector:element,querySelectorAll:()=>filters};
  const context=vm.createContext({document,URL,Date,fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve(structuredClone(content))}),navigator:{clipboard:{writeText:()=>Promise.resolve()}}});
  vm.runInContext(script,context);
  return {element,filters,context};
}
test('content has unique projects and safe public links',()=>{
  assert.equal(new Set(content.projects.map(p=>p.id)).size,content.projects.length);
  for(const p of content.projects) for(const url of [p.live,p.repo].filter(Boolean)) assert.equal(new URL(url).protocol,'https:');
});
test('renders projects, filters and opens a value-focused project dialog',async()=>{
  const {element,filters,context}=createApp();
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(element('#project-grid').innerHTML,/IPO Deals/);
  assert.doesNotMatch(element('#project-grid').innerHTML,/Filewise/);
  assert.doesNotMatch(element('#project-grid').innerHTML,/Live demo/);
  filters[1].listeners.click();
  assert.match(element('#project-grid').innerHTML,/IPO Deals/);
  assert.doesNotMatch(element('#project-grid').innerHTML,/Filewise/);
  vm.runInContext("openProject('splity')",context);
  assert.equal(element('#project-dialog').open,true);
  assert.match(element('#dialog-content').innerHTML,/Why it matters/);
  assert.match(element('#dialog-content').innerHTML,/splitypay/);
  element('.dialog-close').listeners.click();
  assert.equal(element('#project-dialog').open,false);
});
