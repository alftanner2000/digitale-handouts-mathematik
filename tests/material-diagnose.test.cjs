'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');
const {inflateRawSync} = require('node:zlib');

const read = file => readFileSync(resolve(__dirname,'..','workshop',file),'utf8');
const topics = ['buendeln','zehn','brueche','gleich'];

// Die tatsächlich im HTML angegebenen lokalen Scripts in ihrer Ladereihenfolge
// ausführen. Für Übernahmefälle enthält der Sitzungsspeicher nur fiktive Angaben.
function editor(transfer=null,search='') {
  const html=read('material.html'), nodes=new Map(), downloads=[], blobs=new Map();
  for(const [,id] of html.matchAll(/\bid="([^"]+)"/g)) {
    const handlers=new Map();
    nodes.set(id,{
      id,value:'',textContent:'',options:[],dataset:{},focus(){},
      addEventListener(type,fn){handlers.set(type,[...(handlers.get(type)||[]),fn]);},
      fire(type){for(const fn of handlers.get(type)||[]) fn({target:this});},
      querySelector(sel){return this.options.find(o=>sel===`option[value="${o.value}"]`) || null;},
      add(option){this.options.push(option);}
    });
  }
  for(const [,id,body] of html.matchAll(/<select\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) {
    const node=nodes.get(id); node.options=[...body.matchAll(/<option\b[^>]*\bvalue="([^"]+)"[^>]*>/g)].map(m=>({value:m[1],selected:/\bselected\b/.test(m[0])}));
    node.value=(node.options.find(o=>o.selected)||node.options[0])?.value || '';
  }
  const el=id=>{ assert.ok(nodes.has(id),'Kein Feld mit ID '+id); return nodes.get(id); };
  const window={addEventListener(){},confirm:()=>false,location:{search}};
  const document={getElementById:el,body:{append(){}},createElement(tag){assert.equal(tag,'a');return {click(){downloads.push({name:this.download,blob:blobs.get(this.href)});},remove(){}};}};
  const context={window,document,Blob,TextEncoder,URLSearchParams,URL:{createObjectURL(blob){const url='blob:local-'+blobs.size;blobs.set(url,blob);return url;},revokeObjectURL(){}},setTimeout(){},Option:class{constructor(label,value){this.label=label;this.value=value;}},sessionStorage:{getItem:key=>key==='mathe-workshop-fall-v1' && transfer ? JSON.stringify(transfer) : null}};
  for(const [,src] of html.matchAll(/<script\b[^>]*\bsrc="([\w.-]+)"[^>]*>\s*<\/script>/g)) vm.runInNewContext(read(src),context,{filename:src});
  const change=(id,value)=>{el(id).value=value;el(id).fire('change');};
  const prompt=()=>{el('openPrompt').fire('click');return el('prompt').value;};
  return {el,change,prompt,bank:window.DiagnoseVorlagen,downloads};
}

test('Jede der vier Vorlagen öffnet ein fallspezifisches Diagnoseblatt samt separatem Lehrkraftteil, ohne KI',()=>{
  const {el,change,bank}=editor();
  assert.ok(el('format').options.some(o=>o.value==='diagnose'));
  const bodies=[];
  for(const key of topics){
    change('topic',key);change('format','diagnose');el('openMaterial').fire('click');
    const sheet=bank.build(key);
    assert.equal(el('student').value,sheet.student); assert.equal(el('teacher').value,sheet.teacher);
    assert.ok(sheet.student.trim() && sheet.teacher.trim()); assert.notEqual(sheet.student,sheet.teacher);
    assert.doesNotMatch(sheet.student,/Musterlösung|mögliche Kinderantwort|spricht für die Vermutung/i);
    assert.match(sheet.student, /_{3,}/,'Auf dem ausgedruckten Bogen fehlt Platz für den Rechenweg');
    assert.match(sheet.teacher,/Beobachtungsziel:/i);
    assert.match(sheet.teacher,/keine Diagnosen/i);
    assert.match(sheet.teacher,/Passt keine Antwort\?/i);
    const branches=sheet.teacher.split(/Mögliche Kinderantwort \d+:/i).slice(1);
    assert.equal(branches.length,2,key+': genau zwei kurze Wege');
    for(const branch of branches){
      assert.match(branch,/Beobachtung: .+/); assert.match(branch,/Anschlussfrage: .+\?/); assert.match(branch,/Worauf achten\? .+/);
    }
    const expected={buendeln:['52 − 28','also 24'],zehn:['8 + 7','8 + 7 = 15'],brueche:['½ + ⅓','5/6'],gleich:['7 + 5 = □ + 4','8 gehört ins Kästchen']};
    assert.ok(sheet.student.includes(expected[key][0]),key+' enthält die passende Aufgabe');
    assert.ok(sheet.teacher.includes(expected[key][1]),key+' enthält die korrekte Lösung');
    assert.ok(!sheet.student.includes(expected[key][1]),key+' nimmt die Lösung nicht vorweg');
    bodies.push(sheet.student.split('\n').slice(1).join(' ').trim());
  }
  assert.equal(new Set(bodies).size,4,'Die Diagnoseaufträge selbst, nicht nur die Überschriften, müssen verschieden sein.');
  for (const key of ['eigen','transfer','unbekannt']) assert.equal(bank.build(key),null);
});

test('Eigener und übernommener Fall verwenden die tatsächliche Beobachtung statt eines Standardfalls',()=>{
  const own='Auf dem Rechenstrich landet das Kind bei 49 statt bei 59.',
    transfer={title:'Fiktiver Fall zur Spiegelung',stage:'Klasse 3',observation:'Das Kind zeichnet die Figur auf derselben Seite der Spiegelachse.',goal:'Abstand und Seite der Bildpunkte an der Achse erklären.'};
  const {el,change,prompt,bank}=editor(transfer);
  for(const kind of ['eigen','transfer']){
    if(kind==='eigen'){change('topic',kind); el('observation').value=own;}
    else {el('take').fire('click'); assert.equal(el('topic').value,'transfer');}
    change('format','diagnose');
    const got=prompt(); assert.ok(got.includes(kind==='eigen'?own:transfer.observation));
    if(kind==='transfer') assert.ok(got.includes(transfer.goal));
    assert.match(got,/diagnose/i); assert.match(got,/(?:zwei|2)[^\n.:;]{0,85}(?:Kinderantwort|Antwort)/i);
    assert.match(got,/Beobacht|Indiz|Hinweis/i); assert.match(got,/Kontrast|Rückfrage|Nachfrage/i);
    assert.match(got,/Hypothese|Vermutung|keine gesicherte|keine Diagnose/i);
    for(const k of topics){const standard=bank.build(k);assert.notEqual(el('student').value,standard.student);assert.notEqual(el('teacher').value,standard.teacher);}
  }
});

test('Alle Praxis-2-Prompts enden mit einem wirklichen Arbeitsblatt als DOCX oder ODT, plus ehrlicher Textalternative',()=>{
  const {el,change,prompt}=editor();
  for(const format of ['karte','tafel','paeckchen','diagnose','eigen','vorschlag']) {
    change('format',format);
    if(format==='eigen') el('customFormat').value='Lerntandem';
    const generated=prompt(), tail=generated.trim().split('\n').slice(-2).join('\n');
    assert.doesNotMatch(generated,/nur Text\s*\./i);
    assert.match(tail,/Arbeitsblatt/i,format);assert.match(tail,/DOCX/i,format);assert.match(tail,/ODT/i,format);
    assert.match(tail,/kopier|kopieren|einfügen/i,format);
    assert.match(tail,/nicht möglich|kein|nicht .*kann|nicht .*unterstütz/i,format);
  }
});

// Die eigentliche Dokument-XML aus einem ZIP-Archiv auslesen. Nur Testcode;
// kann sowohl gespeicherte als auch mit DEFLATE komprimierte Einträge prüfen.
function xmlFromPackage(data,fileName){
  const end=data.lastIndexOf(Buffer.from([0x50,0x4b,5,6])); assert.notEqual(end,-1,'Kein ZIP-Zentralverzeichnis');
  let pos=data.readUInt32LE(end+16);
  while(data.readUInt32LE(pos)===0x02014b50){
    const nameLen=data.readUInt16LE(pos+28), extra=data.readUInt16LE(pos+30), comment=data.readUInt16LE(pos+32), name=data.toString('utf8',pos+46,pos+46+nameLen);
    if(name===fileName){
      const local=data.readUInt32LE(pos+42), start=local+30+data.readUInt16LE(local+26)+data.readUInt16LE(local+28);
      const bytes=data.subarray(start,start+data.readUInt32LE(pos+20));
      const method=data.readUInt16LE(pos+10); assert.ok([0,8].includes(method));
      return (method===8?inflateRawSync(bytes):bytes).toString('utf8');
    }
    pos+=46+nameLen+extra+comment;
  }
  assert.fail('Dokumentbestandteil fehlt: '+fileName);
}

test('Der direkte Word- und ODT-Download enthält nur die gewählte Fassung und die tatsächlich bearbeiteten Aufgaben',async()=>{
  const {el,change,downloads}=editor(null,'?format=diagnose');
  assert.equal(el('format').value,'diagnose');
  el('student').value='Schuelerauftrag: Vergleiche ½ und ¾.';
  el('teacher').value='ZweiterTeil: Antwort mit Rückfrage.';
  el('decision').value='Lehrkraftnotiz: Für Mittwoch.';
  for(const [format,xml] of [['docx','word/document.xml'],['odt','content.xml']]){
    change('saveFormat',format);
    for(const scope of ['student','teacher','both']){
      change('scope',scope);el('save').fire('click');
      const {name,blob}=downloads.pop() || {}; assert.ok(blob,'Datei wurde nicht heruntergeladen');
      assert.ok(name.endsWith('.'+format));
      const document=xmlFromPackage(Buffer.from(await blob.arrayBuffer()),xml);
      assert.equal(document.includes('Schuelerauftrag'),scope!=='teacher',format+'/'+scope);
      assert.equal(document.includes('ZweiterTeil'),scope!=='student',format+'/'+scope);
      assert.equal(document.includes('Lehrkraftnotiz'),scope!=='student',format+'/'+scope);
    }
  }
});
