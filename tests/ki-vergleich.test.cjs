const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');

const read = name => readFileSync(resolve(__dirname, '..', 'workshop', name), 'utf8');
const plain = html => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;|&#x0*a0;/gi, ' ')
  .replace(/&minus;|&#8722;|&#x2212;/gi, '−').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => new RegExp('\\b' + name + '=["\']([^"\']+)["\']', 'i').exec(tag)?.[1] || '';
const hasClass = (tag, name) => attr(tag, 'class').split(/\s+/).includes(name);

// A probe may contain a nested, initially closed teacher answer.
function samples(page) {
  const byId = new Map(), stack = [];
  for (const match of page.matchAll(/<\/?details\b[^>]*>/gi)) {
    if (match[0].startsWith('</')) {
      const entry = stack.pop();
      if (entry && entry.id) byId.set(entry.id, page.slice(entry.start, match.index));
    } else {
      stack.push({id:hasClass(match[0], 'probe') ? attr(match[0], 'id') : '', start: match.index + match[0].length});
    }
  }
  return byId;
}
function checkEquation(card) {
  const term = '\\d+(?:\\s*[+−-]\\s*\\d+)*';
  const match = plain(card).match(new RegExp('(' + term + ')\\s*=\\s*(' + term + ')'));
  assert.ok(match, 'Eine lesbare Gleichung pro Karte: ' + plain(card));
  const value = side => {
    const tokens = side.replace(/\s+/g, '').replaceAll('−', '-').match(/[+-]?\d+/g);
    return tokens.reduce((sum, token) => sum + Number(token), 0);
  };
  return value(match[1]) === value(match[2]);
}
test('Die Galerie ist aus dem Bauauftrag verlinkt und bietet den vollständigen kopierbaren Vergleichsprompt', () => {
  const hub = read('ausblick.html'), page = read('ki-vergleich.html'), js = read('ki-vergleich.js');
  assert.match(hub, /href="(?:\.\/)?ki-vergleich\.html(?:#[^"]*)?"/);
  assert.match(page, /<textarea\b[^>]*id="vergleichPrompt"[^>]*>[\s\S]{50,}?<\/textarea>/);
  assert.match(page, /<button\b[^>]*id="vergleichKopieren"[^>]*>[^<]*[Kk]opier/);
  assert.match(page, /<script\b[^>]*src="(?:\.\/)?ki-vergleich\.js"/);
  assert.match(js, /vergleichKopieren/);
  assert.match(js, /vergleichPrompt/);
  assert.doesNotMatch(js, /\b(?:fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|window\.open\s*\(|location\.(?:assign|replace)\s*\()/);
  assert.doesNotMatch(page, /<form\b|<iframe\b|<script[^>]*src="https?:\/\//i);
});
test('Jeder Anbieter-Versuch enthält vier nachgerechnete Sortierkarten, Kinderfrage und getrennte Lehrkrafthinweise', () => {
  const probes = samples(read('ki-vergleich.html'));
  for (const required of ['duck', 'gemini', 'chatgpt', 'perplexity']) assert.ok(probes.has(required), required);
  for (const [name, probe] of probes) {
    const lists = [...probe.matchAll(/(<ol\b[^>]*>)([\s\S]*?)<\/ol>/gi)].filter(m=>hasClass(m[1], 'spielkarten'));
    assert.equal(lists.length, 1, name + ': genau ein Kartenset');
    const cards = [...lists[0][2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>m[1]);
    assert.equal(cards.length, 4, name + ': Kartenanzahl');
    assert.equal(cards.filter(checkEquation).length, 2, name + ': genau zwei wahre und zwei falsche Gleichungen');
    assert.match(plain(probe), /\?/, name + ': Denkfrage für das Kind');
    assert.match(plain(probe), /Lehrkraft|Lehrperson|Lösungsschlüssel|Lehrerteil/i, name + ': eigener Lehrkraftteil');
  }
});
test('Die Duck.ai-Probe unterscheidet die widersprüchliche KI-Aussage zur zweiten Karte von der fachlichen Korrektur', () => {
  const duck = plain(samples(read('ki-vergleich.html')).get('duck'));
  assert.match(duck, /15\s*[−-]\s*6\s*=\s*3\s*\+\s*6/);
  assert.match(duck, /falsch[^.]{0,70}links[^.]{0,25}9[^.]{0,35}rechts[^.]{0,25}9[^.]{0,18}wahr/i);
  assert.match(duck, /korrektur|fachlich[e\w\s-]*[Pp]rüfung|fachlich geprüft|richtigstellung|[Uu]nser[e\w\s-]*[Pp]rüfung/i);
  assert.match(duck, /9\s*=\s*9/);
});
