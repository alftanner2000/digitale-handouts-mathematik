'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(resolve(__dirname,'..','workshop',file),'utf8');
const html = read('index.html');

// Den tatsächlich angezeigten Prompt über dieselben Bedienelemente erzeugen wie im Workshop.
function workshop(storage = new Map()) {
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
    sessionStorage:{
      getItem(key){return storage.has(key) ? storage.get(key) : null;},
      setItem(key,value){storage.set(key,String(value));}
    }
  };
  for (const [,src] of html.matchAll(/<script\b[^>]*\bsrc="([\w.-]+)"[^>]*>\s*<\/script>/g)) {
    vm.runInNewContext(read(src),context,{filename:src});
  }
  return {
    prompt(){get('zeige-prompt').fire('click'); return get('prompt').value;},
    select(id){get('fall-auswahl').value=id; get('beispiel-oeffnen').fire('click');},
    hidden(id){return get(id).hidden;},
    focus(text){if(text!==undefined){get('prueffokus').value=text; get('prueffokus').fire('input');} return get('prueffokus').value;},
    editPrompt(text){get('prompt').value=text; get('prompt').fire('input');},
    transfer(){return JSON.parse(storage.get('mathe-workshop-fall-v1'));},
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

test('Eigene Fälle: der Diagnoseauftrag fordert eine plausible Rekonstruktion und eine konkrete Grundvorstellung ein',()=>{
  for(const [observation,other] of [
    ['−7 − 8 = 1','Spiegelachse'],
    ['Ein Dreieck soll gespiegelt werden. Das Kind zeichnet eine verschobene Kopie rechts neben die Spiegelachse.','−7 − 8']
  ]) {
    const w=workshop();
    w.own(observation,'','');
    const prompt=w.prompt();
    assert.ok(prompt.includes(observation));
    assert.ok(!prompt.includes(other),'Kein fremdes Musterbeispiel in den eigenen Fall mischen.');
    assert.doesNotMatch(prompt,/½ \+ ⅓|Bruchstreifen/);
    const instructions=prompt.replace(observation,'');
    assert.match(instructions,/Grundvorstellung/);
    assert.match(instructions,/Alltagssprache|einfachen Worten|verständlichen Worten|was.{0,70}(?:verstand|versteh|verstanden|bedeut)/i);
    assert.match(instructions,/beide|für jede|zu jeder|jeweils|jede Vermutung|jeden Denkweg/i);
    assert.match(instructions,/(?:notiert|beobachtet|tatsächlich|angegeben)\w* (?:Lösung|Ergebnis|Antwort|Bearbeitung|Ergebnisses)/i);
    assert.match(instructions,/rechne.{0,35}nach|Rechenschritt|Zwischenschritt|rekonstrui|nachvollzieh|plausibil|(?:entsteh|erklär|führ|erg[ei]b|hervorbring).{0,50}(?:Ergebnis|Lösung)|(?:Ergebnis|Lösung|Antwort).{0,65}(?:entsteh|führ|erg[ei]b|erklär|hervorbring|zustande)/i);
  }
});

test('Prüffrage und Auswertung verlangen unterscheidbare Hinweise statt einer feststehenden Diagnose',()=>{
  const w=workshop();
  w.own('−7 − 8 = 1','Klasse 7','Richtig rechnen.');
  const prompt=w.prompt();
  for(const criterion of [
    /(?:eine|1) (?:\w+ )*(?:Prüffrage|Kontrastaufgabe)/i,
    /unterscheid|auseinanderhalt|auseinanderzuhalten|voneinander trenn|verschiedene.{0,30}(?:Antwort|Reaktion)/i,
    /fiktiv/i, /dafür|stütz|für.{0,25}Vermutung/i, /dagegen|widerspr|gegen.{0,25}Vermutung/i,
    /mehrdeutig|offenbleibt|offen bleibt/i, /Nachfrage|nachfragen|frag.{0,20}nach/i,
    /keine.{0,40}Diagnose|nicht.{0,45}Diagnose/i, /anonymisiert|fiktives Beispiel/i
  ]) assert.match(prompt,criterion);
});

test('Die Auswertung unterscheidet fachliches Prüfen von der Förderung bei bereits bekanntem Bedarf',()=>{
  const section=html.match(/<section\b[^>]*aria-labelledby="auswertung"[^>]*>([\s\S]*?)<\/section>/i);
  assert.ok(section);
  assert.match(section[1],/Diagnosebogen/i);
  assert.match(section[1],/Übungsset/i);
  assert.match(section[1],/offen|unklar|ungeklärt/i);
  assert.match(section[1],/geklärt|bekannt|hinreichend|klar/i);
});

test('Nur ein ausdrücklich eingegebener Prüffokus wird für Praxis 2 bereitgestellt',()=>{
  const storage=new Map(), w=workshop(storage);
  assert.ok(!Object.hasOwn(w.transfer(),'focus'));
  w.prompt();
  w.editPrompt('Meine bearbeitete Promptfassung, keine Beobachtung des Kindes.');
  assert.ok(!Object.hasOwn(w.transfer(),'focus'),'Ein Prompttext ist kein geprüfter Fokus.');
  const focus='Kann das Kind gleich große Teile am selben Ganzen zeigen?';
  w.focus(focus);
  assert.equal(w.transfer().focus,focus);
  w.select('zehner');
  assert.equal(w.focus(),'');
  assert.ok(!Object.hasOwn(w.transfer(),'focus'));
  w.own('−7 − 8 = 1','','');
  assert.equal(w.focus(),'');
  assert.ok(!Object.hasOwn(w.transfer(),'focus'));
  assert.ok(w.prompt().includes('−7 − 8 = 1'),'Die Eingabe eines Fokus ist freiwillig.');
  const reload=workshop(storage);
  assert.equal(reload.focus(),focus);
  assert.equal(reload.transfer().focus,focus);
  reload.focus('');
  assert.ok(!Object.hasOwn(reload.transfer(),'focus'),'Gelöschter Fokus darf nicht weitergetragen werden.');
});

test('Das Zahlenbeispiel ist eine Wahlmöglichkeit und liefert keine Falllösung im kopierten Prompt',()=>{
  const w=workshop();
  assert.ok(w.hidden('ohne-ki-negativ'));
  w.select('negativ');
  assert.ok(w.hidden('ohne-ki'));
  assert.equal(w.hidden('ohne-ki-negativ'),false);
  const p=w.prompt();
  assert.match(p,/−7\s*−\s*8\s*=\s*1/);
  assert.doesNotMatch(p,/½ \+ ⅓|−15|Abstand der Beträge/);
  w.select('brueche');
  assert.ok(w.hidden('ohne-ki-negativ'));
});
