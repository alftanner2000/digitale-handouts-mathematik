'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(path.resolve(__dirname, '..', 'workshop', file), 'utf8');
const topics = ['buendeln', 'zehn', 'brueche', 'gleich'];
const formats = ['karte', 'tafel', 'paeckchen'];
function loadTemplates() {
  const window = {};
  vm.runInNewContext(read('material-vorlagen.js'), {window}, {filename:'material-vorlagen.js'});
  return window.MaterialVorlagen;
}

function selectValues(html,id) {
  const select = new RegExp('<select\\b[^>]*\\bid="' + id + '"[^>]*>([\\s\\S]*?)</select>','i').exec(html);
  assert.ok(select, 'Ohne Öffnen eines Datenlistenfilters bedienbarer Formatwähler fehlt');
  return [...select[1].matchAll(/<option\b[^>]*\bvalue="([^"]+)"/gi)].map(m => m[1]);
}

test('Die Formatwahl ist sichtbar; es gibt kein festes Menü mit minutengenauen Unterrichtszeiten', () => {
  const html = read('material.html');
  const offered = selectValues(html, 'format');
  for (const format of [...formats,'eigen','vorschlag']) assert.ok(offered.includes(format),format);
  assert.doesNotMatch(html, /<option\b[^>]*>\s*(?:ca\.\s*)?\d+\s*Minuten?\s*<\/option>/i);
  assert.ok(html.indexOf('src="material-vorlagen.js"') >= 0 &&
    html.indexOf('src="material-vorlagen.js"') < html.indexOf('src="material.js"'),
    'Die Fallvorlagen müssen im statischen Handout vor dem Editor geladen sein');
});

test('Jeder vorbereitete Förderbedarf hat ein Ziel und drei im Unterricht unterscheidbare Materialien', () => {
  const {examples, build} = loadTemplates();
  for (const topic of topics) {
    assert.ok(examples[topic].goal.trim(), topic + ': beobachtbares Lernziel fehlt');
    const bodies = formats.map(format => {
      const {student,teacher} = build(topic,format);
      assert.ok(student.trim() && teacher.trim(), topic + '/' + format);
      assert.notEqual(teacher,student, 'Schülerauftrag und Lehrkrafthinweis müssen getrennt bleiben');
      for (const output of [student,teacher]) {
        assert.match(output,/Übung\s+1\b/i);
        assert.match(output,/Übung\s+2\b/i);
      }
      assert.match(student,/Hinweis|Hilfe/i);
      assert.match(teacher,/beobacht|achten/i);
      // Andere Überschriften allein sind noch kein anderes Unterrichtsmaterial.
      return student.trim().split(/\r?\n/).slice(1).join(' ').replace(/\s+/g,' ').trim();
    });
    assert.equal(new Set(bodies).size, formats.length, topic + ': identische Arbeitsaufträge');
  }
});

test('Bei den Aufgabenpäckchen decken die Lösungen auch Variationsaufgaben und Transfer ab', () => {
  const {build} = loadTemplates();
  const expected = {
    buendeln:['43-13=30','43-14=29','43-17=26','64-27=37'],
    zehn:['8+5=8+2+3=13','9+5=9+1+4=14','7+6=7+3+3=13'],
    brueche:['4/6','5/6','7/6','3/4'],
    gleich:['7+5=9+3','10+2=12','7+6=8+5']
  };
  for (const [topic,answers] of Object.entries(expected)) {
    const teacher = build(topic,'paeckchen').teacher.normalize('NFKC').replace(/\s+/g,'').replace(/⁄/g,'/').replace(/−/g,'-');
    for (const answer of answers) assert.ok(teacher.includes(answer),topic+': fehlende Lösung '+answer);
  }
});

test('Für eigene Formate und offene KI-Vorschläge wird keine fertige Förderkarte vorgetäuscht', () => {
  const {build} = loadTemplates();
  for (const topic of topics) for (const format of ['eigen','vorschlag']) {
    assert.equal(build(topic,format),null,topic + '/' + format);
  }
});

// Die echten Seitenskripte ausführen. Nur die verwendete Formularoberfläche
// ersetzen; die Elemente müssen mit den IDs im tatsächlichen HTML übereinstimmen.
function mountEditor() {
  const html = read('material.html');
  const nodes = new Map();
  for (const [,id] of html.matchAll(/\bid="([^"]+)"/g)) {
    const handlers = {};
    nodes.set(id,{
      value:'',textContent:'',hidden:false,open:false,checked:false, dataset:{},
      focus(){},
      addEventListener(type,fn){ (handlers[type] ||= []).push(fn); },
      fire(type){ for (const fn of handlers[type] || []) fn({target:this,preventDefault(){}}); }
    });
  }
  for (const [,id,value] of html.matchAll(/<textarea\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/gi)) {
    nodes.get(id).value=value;
  }
  for (const id of ['topic','format','scope']) {
    const select = nodes.get(id);
    select.options = selectValues(html,id).map(value => ({value}));
    select.value = select.options[0].value;
  }
  const el = id => {
    assert.ok(nodes.has(id),'Unbekanntes Element: ' + id);
    return nodes.get(id);
  };
  function printElement() {
    return {textContent:'',children:[],append(...nodes){this.children.push(...nodes);},
      replaceChildren(...nodes){this.children = nodes;}};
  }
  Object.assign(el('paper'),printElement());
  const window = {addEventListener(){}, print(){},confirm:()=>false};
  const context = {window,document:{getElementById:el,createElement:printElement},sessionStorage:{getItem:()=>null}};
  for (const [,src] of html.matchAll(/<script\b[^>]*\bsrc="([\w.-]+)"[^>]*>\s*<\/script>/g)) {
    vm.runInNewContext(read(src),context,{filename:src});
  }
  const change = (id,value) => { el(id).value=value; el(id).fire('change'); };
  return {el,change,workshop:window.Workshop};
}

test('Der erste Hauptbutton zeigt den KI-Prompt; noch kein Schülerblatt wird geöffnet',()=>{
  const html = read('material.html');
  const buttons=[...html.matchAll(/(<button\b[^>]*>)\s*([^<]*)<\/button>/gi)];
  const at=id=>buttons.findIndex(m=>m[1].includes('id="'+id+'"'));
  const first=at('openPrompt'), second=at('openMaterial');
  assert.ok(first>=0 && first<second,'Der KI-Einstieg soll vor der Arbeit ohne Chat stehen.');
  assert.match(buttons[first][1],/class="[^"]*\bprimary\b/);
  assert.match(buttons[first][2],/KI|Prompt/i);
  assert.doesNotMatch(buttons[first][2],/optional/i);
  assert.doesNotMatch(buttons[second][1],/class="[^"]*\bprimary\b/);
  const {el}=mountEditor();
  el('openPrompt').fire('click');
  assert.equal(el('promptPanel').hidden,false);
  assert.equal(el('product').hidden,true);
  assert.ok(el('prompt').value.trim(),'KI-Auftrag sofort nutzbar, ohne zunächst Felder auszufüllen');
  el('fromChat').fire('click');
  assert.equal(el('product').hidden,false);
  assert.equal(el('student').value,'','Ein unverändertes Vorlagenblatt gehört nicht in frische KI-Einfügefelder.');
  assert.equal(el('teacher').value,'');
});

test('Der zweite Button unterscheidet vorbereitete Vorlage, leeren Editor und eigene Fassung',()=>{
  const {el,change}=mountEditor();
  assert.match(el('openMaterial').textContent,/Vorlage|Beispiel/i);
  el('openMaterial').fire('click');
  assert.ok(el('student').value.trim());
  const kept=el('student').value;
  el('openPrompt').fire('click');
  el('fromChat').fire('click');
  assert.equal(el('student').value,kept,'Eine bewusst geöffnete Vorlage darf der Wechsel vom Chat nicht löschen.');
  change('topic','eigen');
  assert.match(el('openMaterial').textContent,/leer|selbst|leere Felder/i);
  el('openMaterial').fire('click');
  assert.equal(el('student').value,''); assert.equal(el('teacher').value,'');
  el('student').value='Für die eigene Klasse: 8 + 7.';
  el('student').fire('input');
  change('topic','buendeln');
  change('topic','eigen');
  assert.doesNotMatch(el('openMaterial').textContent,/leer|vorbereitete Vorlage/i);
  assert.equal(el('student').value,'Für die eigene Klasse: 8 + 7.');
});

test('Die Seite trennt Chat-Datei, eigenes Dokument und freiwilligen Export im Browser',()=>{
  const html=read('material.html');
  const text=html.slice(html.indexOf('<h3>Was hat der Chat geliefert?'),html.indexOf('id="fromChat"')).replace(/<[^>]*>/g,' ');
  assert.match(text,/fertige Datei[\s\S]*direkt[\s\S]*Schritte 2 und 3[\s\S]*nicht/);
  assert.match(text,/Nur Text[\s\S]*eigenes Word- oder LibreOffice-Dokument[\s\S]*Oder[\s\S]*getrennt einfügen/);
  assert.match(html,/id="fromChat"[^>]*>Chattext hier ins Arbeitsblatt einfügen/);
  assert.match(html,/id="scope"><option value="student">Nur Schülerteil/);
  assert.match(html,/id="saveFormat"><option value="docx">Word-Dokument/);
  assert.match(html,/direkt in Ihrem Browser – ohne KI/);
  assert.match(html,/Bilder und Tabellen[^<]*nicht übernommen/);
  const {el}=mountEditor();
  el('openMaterial').fire('click');
  assert.match(el('draftHint').textContent,/vorbereitete Beispielvorlage/);
  el('openPrompt').fire('click');
  el('fromChat').fire('click');
  assert.match(el('draftHint').textContent,/Aufgaben ins Feld „Schülerteil“/);
  assert.match(el('draftHint').textContent,/Lösungen können Sie[^.]*„Lehrkraftteil“/);
});

test('Ein Fachlink erscheint erst auf Wunsch, gehört zum Thema und ersetzt das fertige Arbeitsblatt nicht',()=>{
  const html=read('material.html');
  const field=html.match(/<input\b[^>]*\bid="includeResource"[^>]*>/i);
  assert.ok(field); assert.doesNotMatch(field[0],/\bchecked\b/i);
  const {el,change}=mountEditor(), edit=()=>{el('openPrompt').fire('click');return el('prompt').value;};
  const opt=el('includeResource'), set=on=>{opt.checked=on;opt.fire('change');};
  const urls=text=>[...text.matchAll(/https?:\/\/[^\s<>)]+/g)].map(m=>m[0].replace(/[.,;:]$/,''));
  assert.deepEqual(urls(edit()),[]);
  set(true);
  const withExample=edit(), bundleUrls=urls(withExample);
  assert.ok(bundleUrls.some(u=>u.includes('pikas')), 'PIKAS-Hinweis für den Entbündelungsfall fehlt.');
  assert.match(withExample,/optional|freiwillig|[zZ]um Weiterlesen|[zZ]ur Vertiefung/i);
  assert.match(withExample,/Arbeitsblatt/i);
  set(false);
  assert.deepEqual(urls(edit()),[]);
  for (const topic of ['zehn','brueche','gleich']) {
    change('topic',topic);
    assert.equal(opt.checked,false);
    assert.deepEqual(urls(edit()),[]);
    set(true);
    const links=urls(edit());
    assert.ok(links.includes(el('resourceLink').href),topic+': Prompt verweist nicht auf die zugehörige Fachseite.');
    for(const u of links) assert.ok(!bundleUrls.includes(u),topic+': falsche Entbündelungsquelle.');
  }
  change('topic','eigen');
  el('observation').value='Warum ist −7 − 8 nicht 1?';
  assert.equal(el('resourceOption').hidden,true);
  const own=edit(); assert.ok(own.includes('−7 − 8'));
  for(const u of urls(own)) assert.ok(!bundleUrls.includes(u),'Keine unpassende Quelle zum eigenen Fall.');
});

test('Beim An- und Abwählen der Quelle bleiben eigene Promptänderungen erhalten',()=>{
  const {el}=mountEditor(), prompt=el('prompt');
  el('openPrompt').fire('click');
  const personal='Eigener KI-Auftrag: Bitte ein kurzes Arbeitsblatt für die Lerngruppe.\nMeine eigene Notiz: https://example.org/mein-hinweis';
  prompt.value=personal; prompt.fire('input');
  el('includeResource').checked=true; el('includeResource').fire('change');
  assert.ok(prompt.value.includes(personal));
  assert.match(prompt.value,/https?:\/\/[^\s]*pikas/i,'Auch der bearbeitete Prompt erhält den gewählten Quellenverweis.');
  el('includeResource').checked=false; el('includeResource').fire('change');
  assert.equal(prompt.value.trim(),personal);
});

test('Die freiwillige Schreibhilfe erklärt vier Bausteine und kopiert ausschließlich das unabhängige Muster',()=>{
  const html=read('material.html');
  const help=html.match(/(<details\b[^>]*\bid="promptWerkzeugfrei"[^>]*>)([\s\S]*?)<\/details>/i);
  assert.ok(help,'Schreibhilfe fehlt.');
  assert.doesNotMatch(help[1],/\sopen(?:[\s=>])/i,'Schreibhilfe soll anfangs zugeklappt sein.');
  assert.match(help[2],/<summary\b[^>]*>[^<]*(?:ohne|eigen|selbst|freiwillig)/i);
  const entries=[...help[2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>m[1]);
  assert.equal(entries.length,4,'Genau vier kurze Bausteine.');
  for(const entry of entries) {
    assert.match(entry,/„[^“]+“/,'Ein konkreter Beispielsatz zeigt, wie sich der Baustein formulieren lässt.');
    assert.match(entry,/damit|\bso\b|deshalb|dadurch|denn|weil|um .+ zu/i,'Zum Beispiel gehört der Zweck dieses Bausteins.');
  }
  for(const re of [/Klasse|Lerngruppe|Unterricht|Thema/i,/Thema|Aufgabe|Fall|Beobachtung|Schwierigkeit/i,
                   /Ziel|üben|zeigen|Schwerpunkt|prüfen/i,/Produkt|Format|Material|Ausgabe|Ergebnis|Arbeitsblatt/i]) {
    assert.match(entries.join(' '),re);
  }
  assert.match(help[2],/<textarea\b(?=[^>]*\bid="freiesMuster")(?=[^>]*\breadonly\b)/i);
  assert.match(help[2],/id="copyMuster"/);assert.match(help[2],/id="musterStatus"/);
  const {el,workshop}=mountEditor(), sample=el('freiesMuster');
  assert.ok(sample.value.trim(),'Das Kopierfeld braucht ein ausformuliertes Muster.');
  el('openPrompt').fire('click');
  assert.notEqual(el('prompt').value,sample.value,'Muster und fallspezifischer Prompt sind verschiedene Artefakte.');
  el('prompt').value='Mein eigener, bearbeiteter KI-Prompt für diese Klasse.';
  el('student').value='Meine für morgen bereits angepasste Aufgabe.';
  const fields=['topic','format','goal','observation','stage','duration','resources','student','teacher','prompt'];
  const before=fields.map(id=>el(id).value);
  let copy;
  workshop.copy=(field,status)=>{copy={field,status};};
  el('copyMuster').fire('click');
  assert.equal(copy?.field,sample); assert.equal(copy.status,el('musterStatus'));
  assert.deepEqual(fields.map(id=>el(id).value),before,'Ein Muster zu kopieren darf den aktuellen Arbeitsstand nicht ändern.');
});

test('Die Formatwahl ändert Auftrag und Vorlage. Zeitangaben sind freiwillig und werden frei übernommen', () => {
  const {el,change} = mountEditor();
  el('openPrompt').fire('click');
  const initial = el('prompt').value;
  assert.match(initial,/Förderkarte/u);
  assert.match(initial,/zwei.*Übung/u);
  assert.match(initial,/Transferaufgabe/u);
  assert.doesNotMatch(initial,/Einsatz im Unterricht:/u);
  el('duration').value = 'Für meine Freiarbeit';
  change('format','tafel');
  const prompt = el('prompt').value;
  assert.match(prompt,/Tafel/u);
  assert.doesNotMatch(prompt,/Format: Förderkarte/u);
  assert.match(prompt,/Für meine Freiarbeit/u);
  assert.equal(el('student').value,loadTemplates().build('buendeln','tafel').student);
  change('format','eigen');
  assert.equal(el('customFormatBox').hidden,false);
  assert.equal(el('student').value,'');
  el('customFormat').value = 'Partnerinterview';
  el('openPrompt').fire('click');
  assert.match(el('prompt').value,/Partnerinterview/u);
});

test('Bearbeitete Fassungen, begründete Entscheidung und eigener Prompt bleiben für Fall und Format erhalten', () => {
  const {el,change} = mountEditor();
  const edited = {student:'Meine differenzierte Aufgabe',teacher:'Meine geprüfte Lösung',decision:'Für meine Klasse geeignet, weil …',prompt:'Mein gekürzter Prompt'};
  el('openMaterial').fire('click');
  el('openPrompt').fire('click');
  for(const [field,value] of Object.entries(edited)) el(field).value=value;
  change('format','paeckchen');
  assert.notEqual(el('student').value,edited.student);
  change('topic','brueche');
  change('topic','buendeln');
  assert.equal(el('format').value,'paeckchen');
  change('format','karte');
  for (const [field,value] of Object.entries(edited)) assert.equal(el(field).value,value,field);
  assert.equal(el('product').hidden,false);
});

test('Schülerdruck enthält keine Lehrkraftlösung oder Planungsentscheidung; Lehrkraftdruck enthält beide', () => {
  const {el,change} = mountEditor();
  el('student').value = 'FRAGE_AN_DAS_KIND';
  el('teacher').value = 'GEPRÜFTE_LÖSUNG';
  el('decision').value = 'MEINE_ANPASSUNG';
  function paperText(element) {
    return [element.textContent,...(element.children || []).map(paperText)].join('\n');
  }
  for(const [scope,wanted,notWanted] of [
    ['student',['FRAGE_AN_DAS_KIND'],['GEPRÜFTE_LÖSUNG','MEINE_ANPASSUNG']],
    ['teacher',['GEPRÜFTE_LÖSUNG','MEINE_ANPASSUNG'],['FRAGE_AN_DAS_KIND']],
    ['both',['FRAGE_AN_DAS_KIND','GEPRÜFTE_LÖSUNG','MEINE_ANPASSUNG'],[]]
  ]){
    change('scope',scope);
    el('print').fire('click');
    const text=paperText(el('paper'));
    for (const needle of wanted) assert.ok(text.includes(needle),scope+': fehlt '+needle);
    for (const needle of notWanted) assert.ok(!text.includes(needle),scope+': zeigt '+needle);
  }
});
