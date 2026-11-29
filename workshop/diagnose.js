/* Gebaut für statische Seiten: keine KI-Anfrage, kein Konto, kein Import alter Falldaten. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const cases = {
    brueche: {title: 'Bruchaddition', stage: 'Klasse 6', observation: '½ + ⅓ = ⅖', goal: 'Ungleichnamige Brüche addieren und erklären, warum man die Anteile zum Zusammenzählen in gleich große Teile desselben Ganzen umbenennen kann.'},
    zehner: {title: 'Zehnerübergang', stage: 'Klasse 1/2', observation: '8 + 5 = 12', goal: '8 + 5 über die Zehn berechnen und die Zerlegung der 5 am Rechenweg zeigen.'},
    buendeln: {title: 'Entbündeln', stage: 'Klasse 3', observation: '52 − 28 = 36', goal: 'Beim Subtrahieren einen Zehner in zehn Einer tauschen und erklären, warum der Wert dabei gleich bleibt.'},
    gleich: {title: 'Gleichheitszeichen', stage: 'Klasse 3/4', observation: '8 + 4 = □ + 5. Im Kästchen steht 12.', goal: 'Die fehlende Zahl finden und begründen, warum beide Seiten des Gleichheitszeichens gleich viel wert sind.'},
    gruppen: {title: 'Malaufgaben', stage: 'Klasse 3/4', observation: '4 Tüten mit je 6 Murmeln. Das Kind schreibt: 4 + 6 = 10 Murmeln.', goal: 'Gleich große Gruppen als Malaufgabe darstellen und Anzahl der Gruppen und Anzahl je Gruppe unterscheiden.'},
    dezimal: {title: 'Dezimalzahlen', stage: 'Klasse 5/6', observation: 'Auf die Frage „Welche Zahl ist größer: 0,7 oder 0,65?“ kreuzt das Kind 0,65 an.', goal: 'Dezimalzahlen vergleichen und begründen, wie sich Zehntel und Hundertstel auf dieselbe Einheit beziehen.'}
  };
  // Ein alltagssprachlicher Einstieg für das Diagnosegespräch. Das ausführliche
  // Lernziel im Fall bleibt für die freiwillige Übernahme in Praxis 2 erhalten.
  const entryGoals = {
    brueche: 'Die beiden Brüche richtig addieren.',
    zehner: '8 + 5 richtig ausrechnen.',
    buendeln: '52 − 28 richtig ausrechnen.',
    gleich: 'Die passende Zahl für das Kästchen finden.',
    gruppen: 'Herausfinden, wie viele Murmeln es insgesamt sind.',
    dezimal: 'Entscheiden, welche der beiden Dezimalzahlen größer ist.'
  };
  const SAVED = 'mathe-workshop-diagnose-entwuerfe-v1';
  const TRANSFER = 'mathe-workshop-fall-v1';
  const store = {
    read(key) { try { return JSON.parse(sessionStorage.getItem(key)); } catch (_) { return null; } },
    write(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* Die Arbeit bleibt auch ohne Speicher in dieser Seite möglich. */ } }
  };
  const saved = store.read(SAVED);
  const ownCases = new Map(), prompts = new Map();
  const plain = (obj, key, max) => typeof obj?.[key] === 'string' ? obj[key].slice(0, max) : '';
  if (saved && typeof saved === 'object') {
    for (const item of Array.isArray(saved.ownCases) ? saved.ownCases : []) {
      if (!item || !/^eigen-[a-z0-9-]+$/.test(item.id) || !plain(item, 'observation', 4000).trim()) continue;
      ownCases.set(item.id, {title: 'Eigenes Beispiel', stage: plain(item, 'stage', 80), goal: plain(item, 'goal', 800), observation: plain(item, 'observation', 4000)});
    }
    for (const entry of Array.isArray(saved.prompts) ? saved.prompts : []) {
      if (Array.isArray(entry) && typeof entry[1] === 'string' && (Object.hasOwn(cases, entry[0]) || ownCases.has(entry[0]))) prompts.set(entry[0], entry[1]);
    }
  }
  const form = {observation: byId('eigen-beobachtung'), stage: byId('eigen-stufe'), goal: byId('eigen-ziel')};
  for (const [key, el] of Object.entries(form)) el.value = plain(saved?.draft, key, el.maxLength);
  let active = 'brueche';
  const getCase = id => Object.hasOwn(cases, id) ? cases[id] : ownCases.get(id);
  function save() {
    store.write(SAVED, {
      ownCases: Array.from(ownCases, ([id, record]) => ({id, ...record})),
      prompts: Array.from(prompts),
      draft: Object.fromEntries(Object.entries(form).map(([key, el]) => [key, el.value]))
    });
  }
  function buildPrompt(id) {
    const c = getCase(id), own = ownCases.has(id);
    const goal = own ? c.goal : entryGoals[id];
    return [
      'Ich bereite als Lehrkraft ein kurzes mathematisches Diagnosegespräch vor.',
      (own ? 'Mein anonymisiertes oder fiktives Beispiel: ' : 'Vorgegebener fiktiver Fall: ') + (c.stage ? c.stage + '. ' : '') + c.observation,
      goal ? 'Vorläufiges Lernziel: ' + goal : 'Ein Lernziel ist noch offen. Schlage genau ein zur Aufgabe passendes, beobachtbares Lernziel vor. Kennzeichne es als Vorschlag.',
      ...(goal ? ['Ist das Ziel schon konkret, behalte es bei. Ist es noch allgemein, ergänze einen Vorschlag: Was könnte das Kind tun, zeigen oder erklären, woran ich seinen Denkweg erkenne?'] : []),
      '',
      '1. Beschreibe knapp, was tatsächlich vorliegt. Formuliere getrennt eine überprüfbare Vermutung zum Denkweg und eine plausible andere Erklärung. Keine gesicherte Diagnose aus nur einer Lösung.',
      '2. Wähle eine der Vermutungen. Schlage genau eine offene Prüffrage oder kurze Kontrastaufgabe dazu vor, ohne den Lösungsweg zu verraten. Mach sie im Unterricht direkt einsetzbar.',
      '3. Liefere zur gewählten Aufgabe eine kurze Auswertungshilfe. Formuliere zwei unterschiedliche, ausdrücklich fiktive Kinderantworten oder Handlungen. Was kann ich an den genauen Worten, im Bild, am Material oder im Rechenweg beobachten? Was spricht in einem Fall für, im anderen gegen die Vermutung? Nenne für beide je einen passenden nächsten Satz der Lehrkraft in wörtlicher Rede.',
      '4. Nenne einen Befund, der mehrdeutig bleibt, und eine kurze klärende Nachfrage. Ordne die Hinweise genau der gewählten Methode zu. Erfinde keine tatsächlichen Reaktionen des Kindes.',
      'Antworte knapp, für eine Lehrkraft im Unterricht lesbar. Falls Aufgabe oder beobachtete Lösung fehlen, frage danach, statt sie zu erfinden.'
    ].join('\n');
  }
  function showCase(id, focus = true) {
    const c = getCase(id);
    if (!c) return;
    active = id;
    const own = ownCases.has(id);
    byId('fallart').textContent = [own ? 'Eigene Fallbeschreibung' : 'Fiktive Schülerlösung', c.stage].filter(Boolean).join(' · ');
    byId('falltitel').textContent = id === 'brueche' ? 'Unser gemeinsames Beispiel' : c.title;
    byId('beobachtung').textContent = c.observation;
    byId('beobachtung').classList.toggle('case-math', c.observation.length <= 36);
    byId('prompt-bereich').hidden = true;
    byId('zeige-prompt').setAttribute('aria-expanded', 'false');
    byId('kopierstatus').textContent = '';
    byId('ohne-ki').hidden = id !== 'brueche';
    if (!own) byId('fall-auswahl').value = id;
    store.write(TRANSFER, c); // Phase 2 übernimmt erst bei dort ausdrücklich gewähltem Import.
    if (focus) {
      byId('beispielauswahl').open = false;
      byId('eigener-fall').open = false;
      byId('sitzung').open = false;
      byId('falltitel').focus();
    }
  }
  function refreshOwnList() {
    const list = byId('eigene-liste');
    list.replaceChildren();
    for (const [id, c] of ownCases) {
      const li = document.createElement('li'), btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary';
      btn.textContent = [c.stage, c.observation].filter(Boolean).join(' · ');
      btn.addEventListener('click', () => showCase(id));
      li.append(btn);
      list.append(li);
    }
    byId('sitzung').hidden = ownCases.size === 0;
  }
  byId('zeige-prompt').addEventListener('click', () => {
    const section = byId('prompt-bereich');
    section.hidden = !section.hidden;
    byId('zeige-prompt').setAttribute('aria-expanded', String(!section.hidden));
    if (!section.hidden) {
      byId('prompt').value = prompts.has(active) ? prompts.get(active) : buildPrompt(active);
      byId('prompt-titel').focus();
    }
  });
  byId('prompt').addEventListener('input', e => { prompts.set(active, e.target.value); save(); });
  byId('kopieren').addEventListener('click', () => window.Workshop.copy(byId('prompt'), byId('kopierstatus')));
  byId('beispiel-oeffnen').addEventListener('click', () => showCase(byId('fall-auswahl').value));
  Object.values(form).forEach(el => el.addEventListener('input', save));
  byId('fall-formular').addEventListener('submit', e => {
    e.preventDefault();
    const c = {title: 'Eigenes Beispiel', ...Object.fromEntries(Object.entries(form).map(([key, el]) => [key, el.value.trim()]))};
    if (!c.observation) {
      byId('eigen-status').textContent = 'Für einen eigenen Fall brauchen Sie die Aufgabe und die notierte Lösung. Oder öffnen Sie ein vorbereitetes Beispiel.';
      form.observation.focus();
      return;
    }
    const id = 'eigen-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    ownCases.set(id, c);
    // Ein eingereichter Fall wird unter „Meine Beispiele in diesem Tab“ aufbewahrt;
    // das nächste Beispiel überschreibt weder diesen Fall noch dessen Prompt.
    Object.values(form).forEach(el => { el.value = ''; });
    byId('eigen-status').textContent = '';
    save(); refreshOwnList(); showCase(id);
  });
  refreshOwnList();
  showCase('brueche', false);
})();
