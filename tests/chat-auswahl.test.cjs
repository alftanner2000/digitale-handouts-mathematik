const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {groups,sync} = require('../scripts/sync-chat-angebote.cjs');
const read = file => readFileSync(join(__dirname, '..', 'workshop', file), 'utf8');
const sites = new Set([
  'https://duck.ai/', 'https://gemini.google.com/app', 'https://copilot.microsoft.com/',
  'https://chat.mistral.ai/', 'https://claude.ai/', 'https://chatgpt.com/',
  'https://www.perplexity.ai/', 'https://notebooklm.google.com/'
]);
function pickerAfter(html, id) {
  const pos = html.indexOf('id="' + id + '"');
  assert.notEqual(pos, -1, id);
  const rest = html.slice(pos);
  const picker = rest.match(/<nav class="chat-auswahl"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(picker && picker.index < 600, 'Anbieterauswahl unmittelbar bei ' + id);
  return picker[1].replace(/\s+/g, ' ').trim();
}
test('Alle vier Prompt-Kopierstellen bieten sofort dieselben externen Direktlinks, auch ohne JavaScript', () => {
  const pickers = [['index.html', 'kopieren'], ['material.html', 'copyPrompt'],
    ['material.html', 'copyMuster'], ['ausblick.html', 'bauKopieren']].map(([file,id]) => pickerAfter(read(file), id));
  assert.equal(new Set(pickers).size, 1, 'Keine abweichenden Anbieterlisten oder Hinweise');
  const markup = pickers[0];
  assert.doesNotMatch(markup, /<script|<img|<iframe|<form|onclick|<button/i);
  assert.match(markup, /freigegebenen Dienst/);
  assert.match(markup, /nichts automatisch mitgeschickt/);
  assert.match(markup, /<details class="chat-mehr"><summary>Weitere KI-Chats/);
  const comparisonPicker = pickerAfter(read('ki-vergleich.html'), 'vergleichKopieren');
  const allSites = new Set([...sites, ...groups.flatMap(g=>g[2].map(s=>s[2]))]);
  for(const html of [markup,comparisonPicker]){
    const urls=[...html.matchAll(/<a href="(https:[^"]+)"/g)].map(m=>m[1]);
    assert.equal(urls.length,allSites.size);assert.deepEqual(new Set(urls),allSites);
  }
  const links = Array.from(markup.matchAll(/<a (href="https:[^>]+)>([\s\S]*?)<\/a>/g));
  for (const [,attributes, label] of links) {
    assert.match(attributes, /target="_blank"/);
    assert.match(attributes, /rel="noopener noreferrer"/);
    assert.match(label, /<span class="chat-icon [^"]+" aria-hidden="true">[^<]+<\/span>\S/);
  }
  assert.match(markup, /<p class="chat-quelle"><a [^>]+notebooklm\.google\.com[\s\S]+?Quelle hinzufügen/);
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
