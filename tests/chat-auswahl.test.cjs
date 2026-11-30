const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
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
  const links = Array.from(markup.matchAll(/<a ([^>]+)>([\s\S]*?)<\/a>/g));
  assert.equal(links.length, sites.size);
  assert.deepEqual(new Set(links.map(m => /href="([^"]+)"/.exec(m[1])[1])), sites);
  for (const [,attributes, label] of links) {
    assert.match(attributes, /target="_blank"/);
    assert.match(attributes, /rel="noopener noreferrer"/);
    assert.match(label, /<span class="chat-icon [^"]+" aria-hidden="true">[^<]+<\/span>\S/);
  }
  assert.match(markup, /<p class="chat-quelle"><a [^>]+notebooklm\.google\.com[\s\S]+?Quelle hinzufügen/);
});
