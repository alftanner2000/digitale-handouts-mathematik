'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const read = name => readFileSync(join(__dirname, '..', 'workshop', name), 'utf8');

// Die Startaufgaben und ihre Ergebnisse müssen zu den bereits erprobbaren
// Diagnosevorlagen passen – ein Lösungsweg darf variieren.
const cases = {
  brueche: [/(?:½|1\/2)\s*\+\s*(?:⅓|1\/3)/, /(?:5\s*\/\s*6|⅚|fünf Sechstel)/i],
  buendeln: [/52\s*[−–-]\s*28/, /\b24\b/],
  zehn: [/8\s*\+\s*7/, /\b15\b/],
  gleich: [/7\s*\+\s*5\s*=\s*□\s*\+\s*4/, /\b8\b/],
};

test('Jeder Direktlink führt zum richtigen Kinderauftrag; Ergebnis und Gesprächshilfen bleiben zunächst verdeckt', () => {
  const html = read('diagnosebogen.html');
  for (const [id, [task, result]] of Object.entries(cases)) {
    const body = html.match(new RegExp('<(section|article)\\b[^>]*\\bid=["\']' + id + '["\'][^>]*>([\\s\\S]*?)<\\/\\1>', 'i'))?.[2];
    assert.ok(body, 'Fall fehlt: #' + id);
    const guide = [...body.matchAll(/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/gi)]
      .find(match => /Gesprächshilfe|Lehrkraft/.test(match[1]));
    assert.ok(guide, id + ': erkennbar beschriftete Gesprächshilfe muss sich aufdecken lassen');
    const student = body.slice(0, guide.index).replace(/<[^>]+>/g, ' ');
    assert.match(student, task, id + ': Aufgabe fehlt');
    assert.doesNotMatch(student, result, id + ': Lösung bereits in der Einstiegssicht');
    assert.doesNotMatch(body, /<details\b[^>]*\sopen\b/i, id + ': Eine Hilfe ist beim Öffnen schon sichtbar');
    const hints = body.slice(guide.index);
    assert.match(hints, result, id + ': korrektes Ergebnis fehlt in den Hilfen');
    assert.ok((hints.match(/<summary\b[^>]*>[^<]*Kinderantwort/gi)||[]).length >= 2, id + ': zwei getrennt aufdeckbare Kinderantworten erwartet');
  }
});

test('Die einzelne gespeicherte HTML-Datei braucht keine weiteren Dateien, meldet keine Antworten und speichert sie nicht', () => {
  const html = read('diagnosebogen.html');
  assert.doesNotMatch(html, /<(?:script|img|iframe|audio|video|source)\b[^>]*\bsrc\s*=\s*["'](?!data:)/i);
  assert.doesNotMatch(html, /<link\b[^>]*\brel\s*=\s*["'](?:stylesheet|preload|modulepreload)/i);
  assert.doesNotMatch(html, /@import\s|url\(\s*["']?(?!data:|#)[\w/.]/i);
  assert.doesNotMatch(html, /\b(?:fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB)\b/);
});

test('Praxis 2 zeigt den Bogen bei den Materialbeispielen und lässt den Einstieg auf den Arbeitsauftrag konzentriert', () => {
  const page = read('material.html');
  const intro = page.match(/<section\b[^>]*class="intro"[^>]*>([\s\S]*?)<\/section>/i)?.[1];
  assert.ok(intro); assert.doesNotMatch(intro,/href=["'](?:\.\/)?diagnosebogen\.html/i);
  const examples = page.match(/<section\b[^>]*id="materialbeispiele"[^>]*>([\s\S]*?)<\/section>/i)?.[1];
  assert.ok(examples); assert.match(examples,/id="openMaterial"/,'Diagnosebogen und Beispielvorlage sollen beieinander stehen');
  const links = [...examples.matchAll(/<a\b[^>]*\bhref=["'](?:\.\/)?diagnosebogen\.html(?:#[^"']*)?["'][^>]*>/gi)].map(m => m[0]);
  assert.ok(links.some(link => /diagnosebogen\.html#brueche["']/.test(link) && !/\sdownload\b/i.test(link)), 'Vorführlink zum Bruchfall fehlt');
  assert.ok(links.some(link => /\sdownload\b/i.test(link)), 'HTML-Download fehlt');
});

test('Praxis 3 nennt den fertigen Diagnosebogen direkt unter den vorbereiteten Beispielen', () => {
  const start = read('ausblick.html').split(/<h2\b[^>]*id="beispiele"[^>]*>[\s\S]*?<\/h2>/i)[1];
  assert.ok(start);
  // Ein späteres Vorkommen allein im geschlossenen Pro-Prompt-Bereich reicht nicht.
  const firstList = start.split(/<details\b|<\/section>/i)[0].match(/<ul\b(?![^>]*\bhidden\b)[^>]*>([\s\S]*?)<\/ul>/i)?.[1];
  assert.ok(firstList); assert.match(firstList,/href=["'](?:\.\/)?diagnosebogen\.html#brueche["']/i);
});
