'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');

const dir = resolve(__dirname, '..', 'workshop');
const read = name => readFileSync(resolve(dir, name), 'utf8');
const page = read('ausblick.html');

// Scan only what a first-time visitor can see, including summaries but not
// the instructions hidden inside their closed details elements.
function visibleMarkup(html) {
  const details = [];
  let result = '';
  for (const part of html.split(/(<[^>]*>)/g)) {
    if (/^<details\b/i.test(part)) details.push({open:/\sopen(?:[\s=>])/i.test(part),summary:false});
    if (/^<summary\b/i.test(part) && details.length) details.at(-1).summary = true;
    if (details.every(node => node.open || node.summary)) result += part;
    if (/^<\/summary>/i.test(part) && details.length) details.at(-1).summary = false;
    if (/^<\/details>/i.test(part)) details.pop();
  }
  return result;
}

// Run the delivered page scripts in source order, with only the form and
// clipboard surfaces they actually use. No network or browser dependency.
function mount({denyClipboard=false,legacyCopy=false,hash=''}={}) {
  const nodes = new Map(), copied=[];
  let selected=null;
  for (const [,tag,attrs] of page.matchAll(/<(\w+)\b([^>]*\bid="[^"]+"[^>]*)>/g)) {
    const id = attrs.match(/\bid="([^"]+)"/)[1], handlers = new Map();
    const node = {id,hidden:/\shidden\b/.test(attrs),value:attrs.match(/\bvalue="([^"]*)"/)?.[1]||'',textContent:'',
      addEventListener(evt,fn){(handlers.get(evt) || handlers.set(evt,[]).get(evt)).push(fn);},
      async fire(evt){for(const fn of handlers.get(evt)||[]) await fn({target:this,preventDefault(){}});},
      focus(){}, select(){selected=this;},
      set innerHTML(_){assert.fail('Formulardaten müssen als Text verarbeitet werden.');}
    };
    if (tag==='textarea'||tag==='select') {
      const inside=page.match(new RegExp('<'+tag+'\\b[^>]*\\bid="'+id+'"[^>]*>([\\s\\S]*?)</'+tag+'>','i'))[1];
      if (tag==='textarea') node.value=inside;
      else {
        node.options=[...inside.matchAll(/<option\b([^>]*)>([^<]*)<\/option>/gi)].map(([,a,label])=>({
          value:a.match(/\bvalue="([^"]*)"/)?.[1]||label,selected:/\sselected\b/.test(a)}));
        node.value=(node.options.find(o=>o.selected)||node.options[0]).value;
      }
    }
    nodes.set(id,node);
  }
  const el=id=>{assert.ok(nodes.has(id),'Fehlendes Formularelement: '+id);return nodes.get(id);};
  const navigator={clipboard:{async writeText(text){if(denyClipboard)throw Error('not allowed');copied.push(text);}}};
  let openLink;
  const document={getElementById:el,querySelector(selector){
    assert.equal(selector,'a[href="#stufenhilfe"]');
    assert.ok(page.includes('href="#stufenhilfe"'));
    return {addEventListener(name,fn){assert.equal(name,'click');openLink=fn;}};
  },execCommand(action){assert.equal(action,'copy');if(!legacyCopy)return false;copied.push(selected.value);return true;}};
  const context={document,navigator,location:{hash},addEventListener(){}};
  context.window=context;
  for(const [,src] of page.matchAll(/<script\b[^>]*\bsrc="([\w.-]+)"[^>]*>/g)) {
    vm.runInNewContext(read(src),context,{filename:src});
  }
  const set=async(id,value,evt='input')=>{el(id).value=value;await el(id).fire(evt);};
  return {el,set,copied,selected:()=>selected,clickExample:()=>openLink()};
}

test('Praxis 3 zeigt fertige Formate und den eigenen Prompt schon beim ersten Aufruf',()=>{
  const visible=visibleMarkup(page);
  for(const dest of ['../lernstand-brueche.html#skill-wertgleich','../mathe-varianten.html#quiz','../mathe-varianten.html#comic']) {
    assert.ok(visible.includes('href="'+dest+'"'),'Beispiel braucht einen sichtbaren Direktlink: '+dest);
    const [file,anchor]=dest.split('#');
    assert.ok(read(file).includes('id="'+anchor+'"'),'Beispielziel vorhanden: '+anchor);
  }
  assert.match(visible,/Stufenhilfe|gestufte Hilfe|Hinweis.{0,12}Bedarf/i);
  assert.match(visible,/<textarea\b[^>]*id="bauPrompt"/);
  assert.doesNotMatch(visible.match(/<textarea\b[^>]*id="bauPrompt"[^>]*>/)[0],/\b(?:readonly|hidden|disabled)\b/);
  assert.doesNotMatch(visible,/Sichern Sie es zuerst|eine.{0,28}der folgenden Möglichkeiten/i);
  const {el,clickExample}=mount();
  assert.equal(el('bauAngaben').hidden,false);assert.equal(el('bauAktionen').hidden,false);
  assert.match(el('bauPrompt').value,/\S.{90}/s);
  clickExample();assert.equal(el('stufenhilfe').open,true);
  assert.equal(mount({hash:'#stufenhilfe'}).el('stufenhilfe').open,true);
});

test('Offene Vertiefung führt ohne alte Handout-Navigation zu Werkzeugen, Beispielkarten und Promptformaten',()=>{
  const toolbox=visibleMarkup(page).match(/<([\w-]+)\b[^>]*\bid="toolbox"[^>]*>([\s\S]*?)<\/\1>/i);
  assert.ok(toolbox,'Der Toolbox-Einstieg muss sofort sichtbar sein.');
  assert.doesNotMatch(page+read('../tools.html')+read('formatideen.html'),/href="(?:\.\.\/)?index\.html#(?:hypothesen|bibliothek|foerderbaustein)"/);
  for(const dest of ['../tools.html','../tools.html#eduaide','../tools.html#geogebra','formatideen.html']){
    assert.ok(toolbox[2].includes('href="'+dest+'"'),'Sichtbarer Toolbox-Link fehlt: '+dest);
    const [file,anchor]=dest.split('#');
    const target=read(file);
    if(anchor)assert.ok(target.includes('id="'+anchor+'"'),'Sprungziel fehlt: '+dest);
  }
});

test('Jedes angebotene Format liefert eine eigene Anleitung und behandelt das Lernziel konkret',async()=>{
  const {el,set}=mount();
  const formats={quiz:/Quiz/i,hilfen:/Stufen|Hinweis|gestuft/i,selbst:/Selbst|Ich kann/i,comic:/Comic/i,eigen:/Lerntandem/};
  const goal='Am Punktefeld erklären, warum vier Sechsergruppen 24 ergeben.';
  await set('bauKlasse','Klasse 3b');await set('bauZiel',goal);
  const texts = new Set();
  for(const [format,criterion] of Object.entries(formats)) {
    assert.ok(el('bauFormat').options.some(opt=>opt.value===format),format);
    await set('bauFormat',format,'change');
    assert.equal(el('bauIdeeFeld').hidden,format!=='eigen');
    if(format==='eigen')await set('bauIdee','Lerntandem <em>am Punktefeld</em>');
    const text=el('bauPrompt').value;
    assert.match(text,criterion,format);assert.ok(text.includes('Klasse 3b'));assert.ok(text.includes(goal));
    assert.doesNotMatch(text,/undefined|\[object Object\]/);
    if(format==='eigen')assert.ok(text.includes('Lerntandem <em>am Punktefeld</em>'));
    if(['quiz','selbst','eigen'].includes(format)) {assert.match(text,/HTML/i);assert.match(text,/Chat|Code/i);}
    if(['hilfen','comic','eigen'].includes(format)) {assert.match(text,/Word|ODT/i);assert.match(text,/Chat/i);}
    texts.add(text);
  }
  assert.equal(texts.size,Object.keys(formats).length);
});

test('Die eigene Fassung bleibt bis zum bewussten Neuerstellen erhalten und wird wörtlich kopiert',async()=>{
  const {el,set,copied}=mount();
  const own='Mein Entwurf: 3 < 5. Behalte <em>mein Beispiel</em> als Text bei.\nZweiter Schritt.';
  await set('bauPrompt',own);
  await set('bauZiel','Auf dem Zahlenstrahl ordnen.');
  assert.equal(el('bauPrompt').value,own);
  await el('bauKopieren').fire('click');assert.deepEqual(copied,[own]);
  await el('bauUebernehmen').fire('click');
  assert.notEqual(el('bauPrompt').value,own);assert.match(el('bauPrompt').value,/Zahlenstrahl/);
});

test('Die umfangreicheren Beispiele öffnen offline, bieten den passenden Bau-Prompt und respektieren eigene Entwürfe',async()=>{
  assert.equal(mount({hash:'#groessere-produkte'}).el('groessere-produkte').open,true);
  for(const [id,key,file,example,format] of [
    ['bauLernpfad','lernpfad','bruch-lernpfad.html',/⅔, 2\/6, 4\/6 und 5\/6/,/erneuten Versuch/],
    ['bauStationen','stationen','stellenwert-stationen.html',/64 − 27 mit 64 − 23/,/Kinder-Druckansicht/]
  ]) {
    assert.ok(page.includes('href="'+file+'" download'));
    const product=read(file);
    assert.match(product,/<html\s+lang="de"/);
    assert.doesNotMatch(product,/(?:src|href)="https?:|\bfetch\(|localStorage|<iframe/i);
    const {el,set,copied}=mount();
    assert.equal(el(id).hidden,false);
    await el(id).fire('click');
    assert.equal(el('bauFormat').value,key);
    assert.match(el('bauPrompt').value,example);assert.match(el('bauPrompt').value,format);
    await el('bauKopieren').fire('click');assert.equal(copied[0],el('bauPrompt').value);
    await set('bauZiel','Den Aufbau des Tausenders erklären.');
    assert.doesNotMatch(el('bauPrompt').value,example);
    await set('bauPrompt','Mein eigener Entwurf');
    await el(id).fire('click');assert.equal(el('bauPrompt').value,'Mein eigener Entwurf');assert.equal(el('bauUebernehmen').hidden,false);
  }
});

test('Ohne Clipboard-Berechtigung bleibt der eigene Prompt kopierbar, auch von Hand',async()=>{
  for (const legacyCopy of [true,false]) {
    const {el,set,selected,copied}=mount({denyClipboard:true,legacyCopy});
    const own='Mein druckfertiger Auftrag mit selbst gewählter Hilfe.';
    await set('bauPrompt',own);await el('bauKopieren').fire('click');
    assert.equal(selected(),el('bauPrompt'));
    assert.deepEqual(copied,legacyCopy?[own]:[]);
    assert.match(el('bauStatus').textContent,legacyCopy?/kopiert/i:/markiert|Strg\+C|⌘C/);
  }
});

test('Vom fertigen Diagnosebogen in Praxis 3 führt der Bau-Prompt-Knopf zum passenden bearbeitbaren Auftrag',async()=>{
  assert.ok(page.includes('href="diagnosebogen.html#brueche"'),'Direktlink zur vorführbaren Lernendenansicht fehlt');
  const {el,set,copied}=mount();
  assert.ok(el('bauFormat').options.some(o=>o.value==='diagnosehtml'));
  assert.equal(el('bauDiagnose').hidden,false);
  await el('bauDiagnose').fire('click');
  assert.equal(el('bauFormat').value,'diagnosehtml');
  assert.equal(el('bauFallFeld').hidden,false);
  const fall='Fiktive Lösung: 102 − 3 = 101.';
  await set('bauFall',fall);
  assert.ok(el('bauPrompt').value.includes(fall));
  await el('bauKopieren').fire('click');
  assert.equal(copied[0],el('bauPrompt').value);
  await set('bauFormat','quiz','change');
  assert.equal(el('bauFallFeld').hidden,true);
  assert.ok(!el('bauPrompt').value.includes(fall),'Falltext soll nicht unbeabsichtigt im Quiz landen');
});
