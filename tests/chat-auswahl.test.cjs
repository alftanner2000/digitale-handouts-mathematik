const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {groups,sync} = require('../scripts/sync-chat-angebote.cjs');
const read = file => readFileSync(join(__dirname, '..', 'workshop', file), 'utf8');
const commonChats = [
  'https://duck.ai/', 'https://gemini.google.com/app', 'https://copilot.microsoft.com/',
  'https://chat.mistral.ai/', 'https://claude.ai/', 'https://chatgpt.com/',
  'https://www.perplexity.ai/'
];
const notebook = 'https://notebooklm.google.com/';
const extraChats = groups.flatMap(g => g[2].map(s => s[2]));
const allChats = new Set([...commonChats, ...extraChats, notebook]);
const positions = [['index.html', 'kopieren'], ['material.html', 'copyPrompt'],
  ['material.html', 'copyMuster'], ['ausblick.html', 'bauKopieren'], ['ki-vergleich.html', 'vergleichKopieren']];
function pickerAfter(html, id) {
  const pos = html.indexOf('id="' + id + '"');
  assert.notEqual(pos, -1, id);
  const rest = html.slice(pos);
  const picker = rest.match(/<nav class="chat-auswahl"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(picker && picker.index < 600, 'Anbieterauswahl unmittelbar bei ' + id);
  return picker[1].replace(/\s+/g, ' ').trim();
}
test('Alle vier Prompt-Kopierstellen bieten sofort dieselben externen Direktlinks, auch ohne JavaScript', () => {
  const pickers = positions.slice(0,4).map(([file,id]) => pickerAfter(read(file), id));
  assert.equal(new Set(pickers).size, 1, 'Keine abweichenden Anbieterlisten oder Hinweise');
  const markup = pickers[0];
  assert.doesNotMatch(markup, /<script|<img|<iframe|<form|onclick|<button/i);
  assert.match(markup, /freigegebenen Dienst/);
  assert.match(markup, /nichts automatisch mitgeschickt/);
  const comparisonPicker = pickerAfter(read('ki-vergleich.html'), 'vergleichKopieren');
  for(const html of [markup,comparisonPicker]){
    const urls=[...html.matchAll(/<a href="(https:[^"]+)"/g)].map(m=>m[1]).filter(url=>allChats.has(url));
    assert.equal(urls.length,allChats.size);assert.deepEqual(new Set(urls),allChats);
  }
  const links = Array.from(markup.matchAll(/<a (href="https:[^>]+)>([\s\S]*?)<\/a>/g));
  for (const [,attributes, label] of links) {
    assert.match(attributes, /target="_blank"/);
    assert.match(attributes, /rel="noopener noreferrer"/);
    if(allChats.has(attributes.match(/href="([^"]+)"/)[1]))
      assert.match(label, /<span class="chat-icon [^"]+" aria-hidden="true">[^<]+<\/span>\S/);
  }
});
// Read the actual ancestors of each link, so an accidentally exposed link or a nested
// NotebookLM option cannot pass just because its text occurs near the right summary.
function disclosureLayout(html) {
  const stack = [], details = [], links = [];
  for(const m of html.matchAll(/<details\b[^>]*>|<\/details>|<summary\b[^>]*>[\s\S]*?<\/summary>|<a\b[^>]*>/gi)){
    const tag = m[0];
    if(tag.startsWith('<details')){
      const item = {classes:(tag.match(/\bclass="([^"]*)"/)?.[1] || '').split(/\s+/),
        open:/\sopen(?=\s|=|>)/i.test(tag), index:m.index, parents:[...stack], summary:''};
      details.push(item);stack.push(item);
    }else if(tag === '</details>'){
      stack.pop();
    }else if(tag.startsWith('<summary') && stack.length){
      stack.at(-1).summary = tag.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
    }else if(tag.startsWith('<a ')){
      links.push({url:tag.match(/\bhref="([^"]+)"/)?.[1], index:m.index, parents:[...stack]});
    }
  }
  return {details,links};
}
test('Übersicht und alle fünf Kopierstellen: sieben Direktlinks, 14 weitere im Foldout, NotebookLM separat', () => {
  const pages = [['Chat-Übersicht',read('ki-chats.html')], ...positions.map(([file,id])=>[file+'#'+id,pickerAfter(read(file),id)])];
  for(const [name,html] of pages){
    const {details,links} = disclosureLayout(html);
    function single(className,summary){
      const matches=details.filter(item=>item.classes.includes(className));
      assert.equal(matches.length,1,name+': genau ein '+className);
      const [item]=matches;
      assert.equal(item.open,false,name+': standardmäßig geschlossen');
      assert.equal(item.parents.length,0,name+': auf derselben Ebene, nicht verschachtelt');
      assert.ok(item.summary.includes(summary),name+': aussagekräftige Beschriftung');
      return item;
    }
    const other=single('chat-mehr','Weitere KI-Chats anzeigen');
    const source=single('chat-quellenwahl','NotebookLM: Mit eigenem Fachmaterial arbeiten und Belegstellen prüfen');
    assert.ok(other.index<source.index,name+': Werkzeug zum Fachtext folgt auf die übrigen Chats');
    for(const url of allChats){
      const found=links.filter(link=>link.url===url);
      assert.equal(found.length,1,name+': genau ein direkter Zugang zu '+url);
      const [link]=found;
      if(commonChats.includes(url)){
        assert.equal(link.parents.length,0,name+': bekannter Chat ohne Aufklappen erreichbar');
        assert.ok(link.index<other.index,name+': Direktlinks zuerst');
      }else{
        const owner=url===notebook?source:other;
        assert.ok(link.parents.includes(owner),name+': '+url+' im zugehörigen Aufklappbereich');
      }
    }
  }
});
test('Die Zusatzangebote aller Phasen sind synchron, lokal verlinkt und klar nach Zugang getrennt', () => {
  assert.ok(sync(false));
  const directory=read('ki-chats.html');
  const extras=new Set(groups.flatMap(g=>g[2].map(s=>s[2])));
  assert.equal(extras.size,14);
  assert.match(directory,/kostenpflichtigen Abo/);
  for(const [,note,sites] of groups){
    assert.ok(note);
    for(const [,name,url,source] of sites){
      assert.ok(directory.includes('href="'+url+'"'),name);
      assert.ok(directory.includes('href="'+source+'"'),name+': Quellenbeleg');
    }
  }
  assert.ok(groups.find(g=>g[0].includes('Abo'))[2].some(s=>s[1]==='Mammouth AI'));
  assert.ok(!groups.find(g=>g[0].includes('ohne Konto'))[2].some(s=>s[1]==='Mammouth AI'));
});
