'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {buildPrompt} = require('../workshop/ausblick.js');

test('Der Diagnose-Prompt bestellt eine vorführbare HTML-Datei mit vollständigem Code als Ausweichweg', () => {
  const prompt = buildPrompt({format:'diagnosehtml'});
  assert.match(prompt, /Diagnosebogen/i);
  assert.match(prompt, /vollständig\w*[^.\n]{0,100}HTML/i);
  assert.match(prompt, /offline/i);
  assert.match(prompt, /Codeblock/i);
  assert.match(prompt, /Kind|Lernende/i);
  assert.match(prompt, /Lehrkraft/i);
  assert.match(prompt, /aufdeck|zunächst (geschlossen|verborgen)|ausklapp|einblend|verdeckt|einklapp|zuklapp|aufklapp|ausblend/i);
  assert.match(prompt, /Rückfrage|Kontrastaufgabe|Anschlussfrage/i);
  assert.match(prompt, /mehrdeutig|offenbleib|offen bleibt|offenlassen|offen lassen|offen halten|bleibt offen|keine.{0,30}(?:passt|zuordnen)|keiner.{0,30}(?:passt|zuordnen)/i);
  assert.doesNotMatch(prompt, /\bundefined\b|\[object Object\]/);
});

test('Eigener Fall und eigenes Lernziel bleiben erhalten; ein fremder Musterfall wird nicht mitbestellt', () => {
  const fall='Ein Kind notiert 14 − 9 = 7 und sagt, es habe von der 9 weitergezählt.';
  const ziel='Den Abstand zwischen 9 und 14 am eigenen Rechenweg begründen.';
  const prompt=buildPrompt({format:'diagnosehtml',klasse:'Klasse 2',ziel,fall});
  for (const piece of ['Klasse 2',ziel,fall]) assert.ok(prompt.includes(piece),piece);
  assert.doesNotMatch(prompt, /(?:½|1\/2)\s*\+\s*(?:⅓|1\/3)|52\s*[−-]\s*28/);
  const ohneZiel=buildPrompt({format:'diagnosehtml',fall});
  assert.ok(ohneZiel.includes(fall),'Ein beobachteter Fall reicht auch ohne ausgefeiltes Lernziel');
  assert.doesNotMatch(ohneZiel,/Bruchstreifen|½|52\s*[−-]\s*28/,'Kein fremdes Standardlernziel in den eigenen Fall mischen');
});
