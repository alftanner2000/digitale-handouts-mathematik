const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync,existsSync} = require('node:fs');
const {resolve,dirname} = require('node:path');
const vm = require('node:vm');
const root=resolve(__dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const landing=read('index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
test('Der gemeinsame Start führt nicht ins Altarchiv; eigene Sitzungsfälle sind zunächst verborgen',()=>{
  const entry=read('workshop/index.html');
  assert.doesNotMatch(entry,/Meine früheren Fälle|href="\.\.\/index\.html#hypothesen"/);
  assert.match(entry,/<details id="sitzung" hidden>/);
  assert.doesNotMatch(read('workshop/ausblick.html'),/href="\.\.\/index\.html#hypothesen"/);
});
test('Bestehende QR-Ziele öffnen genau die jeweilige neue Praxisphase',()=>{
  for(const [hash,dest] of [['','workshop/'],['#hypothesen','workshop/'],['#foerderbaustein','workshop/material.html'],['#bibliothek','workshop/ausblick.html']]){
    let actual;
    vm.runInNewContext(landing,{location:{pathname:'/digitale-handouts-mathematik/',hash,search:'',replace:x=>{actual=x;}}});
    assert.equal(actual,dest);
  }
});
test('Archivdatei und bisherige Stationslinks öffnen weiter die bisherige Maske',()=>{
  for(const [pathname,hash] of [['/index.html','#hypothesen'],['/index.html','#foerderbaustein'],['/index.html','#bibliothek'],['/','#station1'],['/','#station2'],['/','#station3']]){
    vm.runInNewContext(landing,{location:{pathname,hash,search:'',replace:()=>assert.fail('Unerwartete Weiterleitung')}});
  }
});
test('Lokale Workshopziele und referenzierte Dateien existieren; keine externen Scripts',()=>{
  for(const file of ['workshop/index.html','workshop/material.html','workshop/ausblick.html']){
    const body=read(file);assert.doesNotMatch(body,/deep\s*dive\s*ki/i);
    assert.doesNotMatch(body,/<script[^>]+src="https?:/);
    for(const [,target] of body.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)){
      if(/^https?:/.test(target))continue;
      assert.ok(existsSync(resolve(root,dirname(file),decodeURIComponent(target))),file+' → '+target);
    }
    const ids=Array.from(body.matchAll(/\sid="([^"]+)"/g),m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  }
});
