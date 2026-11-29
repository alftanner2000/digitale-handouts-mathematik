'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(resolve(__dirname,'..','workshop',file),'utf8');
const html = read('index.html');

// Den tatsächlich angezeigten Prompt über dieselben Bedienelemente erzeugen wie im Workshop.
function workshop() {
  const nodes = new Map();
  function element() {
    const listeners = new Map();
    return {
      value:'', textContent:'', maxLength:4000, classList:{toggle(){}},
      setAttribute(){}, focus(){}, append(){}, replaceChildren(){},
      addEventListener(event,fn){listeners.set(event,fn);},
      fire(event){listeners.get(event)({target:this,preventDefault(){}});}
    };
  }
  for(const [,id] of html.matchAll(/\bid="([^"]+)"/g)) nodes.set(id,element());
  const get=id=>{assert.ok(nodes.has(id),'Kein Feld mit ID '+id); return nodes.get(id);};
  const context = {
    window:{}, document:{getElementById:get,createElement:element},
    sessionStorage:{getItem(){return null;},setItem(){}}
  };
  for (const [,src] of html.matchAll(/<script\b[^>]*\bsrc="([\w.-]+)"[^>]*>\s*<\/script>/g)) {
    vm.runInNewContext(read(src),context,{filename:src});
  }
  return {
    prompt(){get('zeige-prompt').fire('click'); return get('prompt').value;},
    own(observation,stage,goal){
      get('eigen-beobachtung').value=observation;
      get('eigen-stufe').value=stage;
      get('eigen-ziel').value=goal;
      get('fall-formular').fire('submit');
    }
  };
}

test('Praxis 1 startet mit dem gemeinsamen Bruchfall und einem beobachtbaren Diagnoseauftrag',()=>{
  const prompt=workshop().prompt();
  assert.match(prompt,/Klasse 6/);
  assert.match(prompt,/½ \+ ⅓ = ⅖/);
  assert.match(prompt,/Brüche richtig addieren/i);
  assert.match(prompt,/Prüffrage|Kontrastaufgabe/i);
  assert.match(prompt,/Vermutung|Hypothese/i);
  assert.match(prompt,/beobacht/i);
});

test('Auch ohne Klasse und ohne eigenes Lernziel ist der Prompt direkt für den neuen Fall verwendbar',()=>{
  const w=workshop(), observation='Beim Zählen nach 99 nennt das Kind die Zahl 90.';
  w.own(observation,'',' ');
  const prompt=w.prompt();
  assert.ok(prompt.includes(observation));
  assert.doesNotMatch(prompt,/½ \+ ⅓|Klasse 6|\[[^\]]+\]|undefined|null/);
  assert.match(prompt,/beobachtbar/i);
  assert.match(prompt,/Vorschlag|schlage.{1,120}vor|vorschlagen/is);
  assert.match(prompt,/Lernziel/i);
});

test('Eigene Ziele bleiben wörtlich erhalten; ein grobes Ziel darf die KI präzisieren',()=>{
  const observation='31 − 8 = 33', stage='Klasse 2';
  for(const goal of ['Die Aufgabe richtig ausrechnen.','Am Rechenstrich erklären, wie acht in einen und sieben Schritte zerlegt wird.']){
    const w=workshop();
    w.own(observation,stage,goal);
    const prompt=w.prompt();
    assert.ok(prompt.includes(observation)); assert.ok(prompt.includes(stage)); assert.ok(prompt.includes(goal));
    assert.doesNotMatch(prompt,/Bruchaddition|½ \+ ⅓/);
    if(goal.includes('richtig ausrechnen')) {
      assert.match(prompt,/allgemein|grob|unpräzise|präzisieren|genauer|schärf|konkretisier/i,
        'Bei groben Zielen fehlt der Auftrag zur Konkretisierung.');
      assert.match(prompt,/beobachtbar|was könnte das Kind [^\n?]{0,85}(?:zeigen|erklären)/i);
    }
  }
});

test('Eine kurze Prompt-Checkliste nennt die eigenen Angaben und den gewünschten KI-Auftrag',()=>{
  const entry=html.match(/<details\b[^>]*\bid="prompt-checkliste"[^>]*>([\s\S]*?)<\/details>/i);
  assert.ok(entry,'Aufklappbare Mini-Checkliste fehlt.'); assert.match(entry[1],/<summary\b/i);
  for(const part of [/Klasse|Stufe|Lerngruppe/i,/Aufgabe/i,/Beobachtung|beobachtete|notiert/i,/Lernziel|Was soll das Kind/i,/Auftrag|Prüffrage|Kontrastaufgabe/i]) {
    assert.match(entry[1],part);
  }
});
