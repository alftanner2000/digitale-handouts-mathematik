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
  vm.runInNewContext(read('material-vorlagen.js'),context,{filename:'material-vorlagen.js'});
  vm.runInNewContext(read('material.js'),context,{filename:'material.js'});
  const change = (id,value) => { el(id).value=value; el(id).fire('change'); };
  return {el,change};
}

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
