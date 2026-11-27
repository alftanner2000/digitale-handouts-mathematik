(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const examples = {
    buendeln: {
      title: 'Zehner und Einer tauschen', stage: 'Klasse 3',
      observation: '52 − 28: Wie kann ich einen Zehner tauschen, ohne den Wert der Zahl zu verändern?',
      goal: 'Das Kind zeigt und erklärt, warum 52 vor und nach dem Tausch gleich viel sind.',
      resources: 'Zehnerstangen und Einerwürfel oder eine eigene Zeichnung.',
      student: 'Erster Versuch\nLege oder zeichne 52. Nimm 28 weg. Zeige deinen Weg: Was bleibt beim Tauschen gleich?\n\nHilfe – erst bei Bedarf aufdecken\nTausche eine Zehnerstange gegen zehn Einer. Wie viele Zehner und Einer hast du jetzt?\n\nNeuer Versuch ohne Hilfe\nRechne 64 − 27. Erkläre, wie du getauscht hast.',
      teacher: '52 − 28 = 24. Vor dem Wegnehmen: 5 Zehner und 2 Einer = 4 Zehner und 12 Einer. Nach dem Wegnehmen bleiben 2 Zehner und 4 Einer.\n64 − 27 = 37. 6 Zehner und 4 Einer = 5 Zehner und 14 Einer.\n\nBeobachten: Erklärt das Kind, warum der Tausch den Wert erhält? Ein richtiges Ergebnis allein zeigt das nicht.\nNachfrage: „Wie kannst du prüfen, dass deine beiden Darstellungen vor dem Wegnehmen gleich viel zeigen?“'
    },
    zehn: {
      title: 'Über die Zehn rechnen', stage: 'Klasse 1/2',
      observation: '8 + 7: Wie hilft die Zehn, wenn ich nicht einzeln weiterzählen möchte?',
      goal: 'Das Kind zerlegt den zweiten Summanden passend, ergänzt bis zehn und erklärt den Rest.',
      resources: 'Zwanzigerfeld und Plättchen oder Punkte auf kariertem Papier.',
      student: 'Erster Versuch\nLege oder zeichne 8 Punkte in einer Zehnerreihe. Es kommen 7 Punkte dazu. Wie kannst du die 7 aufteilen, damit die erste Reihe voll wird?\n\nHilfe – erst bei Bedarf aufdecken\nWie viele Plätze fehlen von 8 bis 10? Nutze zuerst genauso viele deiner 7 Punkte.\n\nNeuer Versuch ohne Hilfe\nRechne 9 + 6 über die Zehn. Zeige oder erkläre, wie du die 6 aufteilst.',
      teacher: '8 + 7 = 8 + 2 + 5 = 15. Die 7 wird in 2 und 5 zerlegt.\n9 + 6 = 9 + 1 + 5 = 15. Die 6 wird in 1 und 5 zerlegt.\n\nBeobachten: Bezieht das Kind seine Zerlegung auf die freien Plätze bis zehn und berücksichtigt es den Rest?\nNachfrage: „Wo findest du in deinem Bild alle sieben neuen Punkte wieder?“'
    },
    brueche: {
      title: 'Bruchteile mit einer gemeinsamen Einheit', stage: 'Klasse 6',
      observation: '½ + ⅓: Welche gleich großen Teile kann ich zählen?',
      goal: 'Das Kind stellt ungleichnamige Brüche als gleich große Teile desselben Ganzen dar und begründet die Summe.',
      resources: 'Gleich lange Papierstreifen oder Kariertes. Ein ganzer Streifen entspricht einem Ganzen.',
      student: 'Erster Versuch\nZeichne drei gleich lange Streifen von je 12 Kästchen. Markiere auf dem ersten eine Hälfte, auf dem zweiten ein Drittel. Trage beide Längen auf dem dritten direkt hintereinander ab. Welcher Bruch ist die Gesamtlänge? Begründe.\n\nHilfe – erst bei Bedarf aufdecken\nFasse immer zwei Kästchen zu einem Teil zusammen. Wie viele solche Teile sind die Hälfte? Wie viele das Drittel?\n\nNeuer Versuch ohne Hilfe\nZeige auf gleich langen Streifen, wie viel ½ + ¼ ist. Erkläre die Einheit, die du gezählt hast.',
      teacher: '½ + ⅓ = 3/6 + 2/6 = 5/6. Bei zwölf Kästchen sind auch 6/12 + 4/12 = 10/12 und andere gleichwertige Schreibweisen richtig.\n½ + ¼ = 2/4 + 1/4 = 3/4.\n\nBeobachten: Bezieht das Kind alle Teile auf ein gleich großes Ganzes? Zeigt es die beiden Anteile in der Summe und erklärt die gemeinsame Teilgröße?\nNachfrage: „Zeig in deinem Ergebnis, wo die Hälfte und wo der zweite Anteil steckt.“'
    },
    gleich: {
      title: 'Zwei Seiten mit gleichem Wert', stage: 'Klasse 2/3',
      observation: '7 + 5 = □ + 4: Was muss auf beiden Seiten übereinstimmen?',
      goal: 'Das Kind bestimmt die fehlende Zahl und begründet, warum beide Seiten denselben Wert haben.',
      resources: 'Tafel oder Papier, optional Plättchen.',
      student: 'Erster Versuch\n7 + 5 = □ + 4. Welche Zahl gehört ins Kästchen? Begründe, indem du die beiden Seiten vergleichst.\n\nHilfe – erst bei Bedarf aufdecken\nLege links 7 und 5 Plättchen, rechts erst 4. Wie viele fehlen rechts, damit es gleich viele sind?\n\nNeuer Versuch ohne Hilfe\n□ + 6 = 8 + 5. Bestimme die Zahl und prüfe beide Seiten.',
      teacher: '7 + 5 = 8 + 4. Beide Seiten haben den Wert 12.\n7 + 6 = 8 + 5. Beide Seiten haben den Wert 13.\n\nBeobachten: Vergleicht das Kind tatsächlich beide Ausdrücke oder schreibt es das erste Rechenergebnis in die Lücke?\nNachfrage: „Lies die fertige Gleichung einmal von rechts nach links. Gilt sie immer noch? Warum?“'
    }
  };
  const own = {title: 'Eigenes Material', stage: '', observation: '', goal: '', resources: '', student: '', teacher: ''};
  const drafts = new Map();
  const fields = ['observation', 'goal', 'stage', 'resources', 'duration', 'format', 'student', 'teacher', 'prompt'];
  let key = 'buendeln', transferred = null, previousSpec = null;
  const example = () => examples[key] || (key === 'transfer' && transferred) || own;
  function readInputs() {
    return Object.fromEntries(fields.map(id => [id, $(id).value]));
  }
  function switchCase(next, reset = false) {
    drafts.set(key, {...readInputs(), previousSpec, showMaterial: !$('product').hidden, showPrompt: !$('promptPanel').hidden});
    key = next;
    const item = example(), draft = reset ? null : drafts.get(key);
    const state = draft || {...item, duration: '8 Minuten', format: 'Förderkarte', prompt: ''};
    for (const f of fields) $(f).value = state[f] || '';
    previousSpec = draft?.previousSpec || null;
    $('summary').textContent = [item.stage, item.observation].filter(Boolean).join(' · ') || 'Beschreiben Sie unten die Schwierigkeit oder Ihr Ziel. Ein Satz genügt – ohne Schülerdaten.';
    $('observationBlock').hidden = !!examples[key];
    $('draftHint').textContent = item.student
      ? 'Hier steht eine vorbereitete Förderkarte als Ausgangspunkt. Passen Sie sie an Ihre Lerngruppe an oder ersetzen Sie den Text durch Ihre geprüfte KI-Fassung.'
      : 'Hier können Sie selbst schreiben oder die getrennten Teile Ihrer KI-Antwort einfügen. Die Felder sind bewusst leer: Für Ihren Fall ist keine vorgefertigte Lösung hinterlegt.';
    $('settings').open = !examples[key];
    $('product').hidden = !draft?.showMaterial;
    $('promptPanel').hidden = !draft?.showPrompt;
    $('teacherDetails').open = false;
    $('topic').value = key;
    for (const f of ['startStatus','promptStatus','productStatus','takeStatus']) $(f).textContent = '';
  }
  function makePrompt() {
    const val = id => $(id).value.trim();
    const format = val('format') || 'Schlage zwei geeignete Formate vor und arbeite eines kurz aus.';
    return ['Erstelle ein sofort nutzbares kurzes Unterrichtsmaterial zur Förderung mathematischer Basiskompetenzen. Nur Text.',
      val('stage') && 'Lerngruppe: ' + val('stage'),
      val('observation') && 'Ausgangspunkt (keine gesicherte Fehlerursache): ' + val('observation'),
      val('goal') ? 'Lernziel: ' + val('goal') : 'Vorgeschalteter Schritt: Schlage aus dem beschriebenen Bedarf ein beobachtbares Lernziel in Alltagssprache als Arbeitshypothese vor. Richte das Material darauf aus und kennzeichne das Ziel als Vorschlag zur Prüfung durch die Lehrkraft.',
      'Rahmen: ' + [val('duration'), val('resources')].filter(Boolean).join('; '),
      'Format oder Arbeitswunsch: ' + format,
      'A. Für die Lernenden: eine konkrete Einstiegsaufgabe, ein getrennt abdeckbarer Hinweis ohne Lösung und eine neue, ähnliche Aufgabe ohne Hilfe. Fordere eine altersgerechte Erklärung oder Darstellung.',
      'B. Für die Lehrkraft getrennt: überprüfbare Lösungen und ein konkreter Beobachtungshinweis zum Lernziel mit kurzer Anschlussfrage. Keine Diagnose aus einer einzelnen Antwort.',
      'Halte den Schülerteil so knapp, dass er in die verfügbare Zeit passt. Verwende nur genanntes Material.'].filter(Boolean).join('\n');
  }
  function reveal(section, heading) {
    $(section).hidden = false;
    $(heading).focus();
  }
  function prompt() {
    if (!$('goal').value.trim() && !$('observation').value.trim()) {
      $('settings').open = true;
      $('startStatus').textContent = 'Nennen Sie eine Schwierigkeit oder ein Lernziel. Die KI kann das Lernziel auch aus Ihrer Beschreibung vorschlagen.';
      ($('observationBlock').hidden ? $('goal') : $('observation')).focus();
      return;
    }
    const generated = makePrompt();
    if (!previousSpec || !$('prompt').value.trim() || previousSpec === $('prompt').value ||
        (generated !== previousSpec && window.confirm('Ihre Unterrichtsangaben haben sich geändert. Soll der angepasste Prompt durch einen neuen Entwurf ersetzt werden?'))) {
      $('prompt').value = generated;
      previousSpec = generated;
    }
    reveal('promptPanel', 'promptHeading');
  }
  function take() {
    let data;
    try {data = JSON.parse(sessionStorage.getItem('mathe-workshop-fall-v1') || 'null');} catch {}
    if (!data || typeof data.observation !== 'string' || !data.observation.trim()) {
      $('takeStatus').textContent = 'In diesem Tab liegt kein Fall aus Praxis 1 vor. Starten Sie direkt mit einem Förderbedarf oder öffnen Sie Praxis 1 im selben Tab.';
      return;
    }
    const str = name => typeof data[name] === 'string' ? data[name].trim() : '';
    const incoming = {title: str('title') || 'Fall aus Praxis 1', observation: str('observation'), stage: str('stage'), goal: str('goal')};
    const same = transferred && Object.keys(incoming).every(k=> incoming[k] === transferred[k]);
    if (!same && (key === 'transfer' || drafts.has('transfer')) && !window.confirm('Der Fall aus Praxis 1 hat sich geändert. Den bisherigen übernommenen Entwurf durch den neuen Fall ersetzen?')) return;
    transferred = {...own, ...incoming};
    if (!$('topic').querySelector('option[value="transfer"]')) $('topic').add(new Option('Übernommener Fall aus Praxis 1','transfer'));
    switchCase('transfer', !same);
    $('takeStatus').textContent = 'Fall übernommen: ' + incoming.title + '. Prüfen oder ergänzen Sie das Lernziel.';
    $('goal').focus();
  }
  function parts() {
    const mode = $('scope').value;
    const arr = [];
    if (mode !== 'teacher') arr.push(['Für die Lernenden', $('student').value.trim()]);
    if (mode !== 'student') arr.push(['Für die Lehrkraft', $('teacher').value.trim()]);
    if (arr.some(x => !x[1])) {
      $('productStatus').textContent = 'Ein ausgewählter Teil ist noch leer. Ergänzen Sie Ihren Text oder wählen Sie nur den ausgefüllten Teil.';
      return [];
    }
    return arr;
  }
  function save() {
    const sections = parts();
    if (!sections.length) return;
    const output = sections.map(([name, value]) => name + '\n' + example().title + '\n\n' + value).join('\n\n══════════════════\n\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + output], {type: 'text/plain;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url; a.download = 'Unterrichtsmaterial-' + $('scope').value + '.txt';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    $('productStatus').textContent = 'Die gewählte Fassung wurde zum Herunterladen bereitgestellt.';
  }
  function fillPaper(sections) {
    const page = $('paper');
    page.replaceChildren();
    for (const [name, value] of sections) {
      const s = document.createElement('section'), h1 = document.createElement('h1'), h2 = document.createElement('h2'), p = document.createElement('p');
      h1.textContent = example().title; h2.textContent = name; p.textContent = value;
      s.append(h1, h2, p); page.append(s);
    }
  }
  $('topic').addEventListener('change', e => switchCase(e.target.value));
  $('openPrompt').addEventListener('click', prompt);
  for (const id of ['openMaterial', 'fromChat']) $(id).addEventListener('click', () => reveal('product','productHeading'));
  $('take').addEventListener('click',take);
  for (const [button, field, status] of [['copyPrompt','prompt','promptStatus'],['copyStudent','student','productStatus'],['copyTeacher','teacher','productStatus']]) {
    $(button).addEventListener('click', () => {
      if (!$(field).value.trim()) { $(status).textContent = 'Bitte zuerst einen Text eingeben.'; return; }
      window.Workshop.copy($(field), $(status));
    });
  }
  $('save').addEventListener('click', save);
  $('print').addEventListener('click', () => {const selected = parts(); if (selected.length) { fillPaper(selected); window.print(); }});
  window.addEventListener('beforeprint',()=> fillPaper(parts()));
  switchCase('buendeln', true);
})();
