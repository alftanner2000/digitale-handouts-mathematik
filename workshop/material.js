(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {examples, build} = window.MaterialVorlagen;
  const blank = {title:'Eigenes Material', stage:'', observation:'', goal:'', resources:''};
  const formats = {
    karte: ['Förderkarte', 'Das Kind arbeitet selbstständig. Formuliere direkt für das Kind und trenne die aufdeckbare Hilfe vom Auftrag.'],
    tafel: ['Mündlicher Tafelimpuls', 'Plane ein Unterrichtsgespräch: Was steht an der Tafel, was zeigen die Kinder, was fragt die Lehrkraft als Nächstes?'],
    paeckchen: ['Aufgabenpäckchen', 'Die Kinder vergleichen verwandte Aufgaben. Variiere gezielt eine Größe und frage, was gleich bleibt oder sich verändert.'],
    eigen: ['Eigenes Format', 'Beschreiben Sie Ihr Format. Sie können im Editor selbst beginnen oder einen KI-Entwurf anfordern.'],
    vorschlag: ['Formatvorschlag', 'Die KI soll ein zur Lerngruppe passendes Format begründet vorschlagen und darin ein Übungsset entwerfen.']
  };
  const formatTips = {
    karte:'Für Einzelarbeit: Das Kind bearbeitet die Karte und deckt die Hilfe bei Bedarf auf.',
    tafel:'Für die gemeinsame Arbeit: ein sichtbarer Tafelauftrag und Gesprächsimpulse für die Lehrkraft.',
    paeckchen:'Zum entdeckenden Üben: Die Kinder vergleichen Aufgaben und beschreiben, was sich verändert.',
    eigen:formats.eigen[1], vorschlag:formats.vorschlag[1]
  };
  const plans=new Map(), drafts=new Map(), planFields=['observation','goal','stage','resources','duration','customFormat'];
  let key=null, mode='karte', transferred=null, previousSpec=null;
  const example=()=>examples[key] || (key==='transfer' && transferred) || blank;
  const currentId=()=>key+':'+mode;
  const text=id=>$(id).value.trim();
  function remember() {
    if(key===null)return;
    plans.set(key,{...Object.fromEntries(planFields.map(f=>[f,$(f).value])),mode});
    drafts.set(currentId(),{student:$('student').value,teacher:$('teacher').value,decision:$('decision').value,
      prompt:$('prompt').value,previousSpec,showMaterial:!$('product').hidden,showPrompt:!$('promptPanel').hidden});
  }
  function switchCase(next, reset=false, nextMode=null) {
    const stay=next===key && nextMode!==null, keepProduct=stay && !$('product').hidden, keepPrompt=stay && !$('promptPanel').hidden;
    remember();
    if(reset){plans.delete(next);for(const f of Object.keys(formats))drafts.delete(next+':'+f);}
    key=next;
    const item=example(), plan=plans.get(key);
    mode=nextMode || plan?.mode || 'karte';
    const draft=drafts.get(currentId());
    const base=Object.hasOwn(examples,key) ? build(key,mode) : null;
    for(const f of planFields)$(f).value=plan?.[f] ?? item[f] ?? '';
    $('student').value=draft?.student ?? base?.student ?? '';
    $('teacher').value=draft?.teacher ?? base?.teacher ?? '';
    $('decision').value=draft?.decision ?? '';
    $('prompt').value=draft?.prompt ?? '';
    previousSpec=draft?.previousSpec ?? null;
    $('topic').value=key; $('format').value=mode; $('customFormatBox').hidden=mode!=='eigen';
    $('formatHint').textContent=formatTips[mode];
    $('summary').textContent=[item.stage,item.observation].filter(Boolean).join(' · ') || 'Nennen Sie unten einen Förderbedarf oder ein Ziel. Ein Satz ohne Schülerdaten genügt.';
    $('observationBlock').hidden=!!examples[key];
    $('draftHint').textContent=base
      ? 'Hier steht ein vorbereiteter Entwurf für das gewählte Format. Bearbeiten Sie den Schülerteil direkt im Feld oder setzen Sie hier den Schülerteil Ihrer KI-Antwort ein. Die Lehrkraftlösung finden Sie darunter.'
      : 'Für diese Auswahl ist kein Übungsset vorgegeben. Schreiben Sie im ersten Feld Ihren Schülerteil oder fügen Sie ihn aus dem KI-Chat ein. In das aufklappbare Feld darunter kommen nur die geprüften Lösungen und Ihre Beobachtungshinweise.';
    if(!stay) $('settings').open=!examples[key];
    $('product').hidden=!(draft?.showMaterial || keepProduct);
    $('promptPanel').hidden=!draft?.showPrompt;
    $('teacherDetails').open=false;
    for(const f of ['startStatus','promptStatus','productStatus','takeStatus'])$(f).textContent='';
    if(keepPrompt && ($('goal').value.trim() || $('observation').value.trim())) prompt(false);
  }
  function makePrompt() {
    let format=mode==='eigen' ? 'Gewünschtes eigenes Format: '+(text('customFormat') || 'noch offen; schlage ein geeignetes Format mit kurzer Begründung vor.')
      : mode==='vorschlag' ? formats.vorschlag[1] : 'Format: '+formats[mode][0]+'. '+formats[mode][1];
    return ['Entwirf ein kurzes Übungsset zu einer mathematischen Basiskompetenz für meinen Unterricht. Nur Text.',
      text('stage') && 'Lerngruppe: '+text('stage'),
      text('observation') && 'Ausgangspunkt, keine gesicherte Fehlerursache: '+text('observation'),
      text('goal') ? 'Lernziel: '+text('goal') : 'Schlage ein beobachtbares Lernziel in Alltagssprache vor und kennzeichne es als Vorschlag.',
      text('duration') && 'Einsatz im Unterricht: '+text('duration'),
      text('resources') && 'Verfügbares Material: '+text('resources'),format,
      'A. Für die Lernenden: Eine kurze Einstiegsaufgabe, an der der Denkweg sichtbar wird. Danach zwei passende Übungsaufgaben zum selben Ziel: In der ersten wird die Idee erarbeitet, in der zweiten gezielt eine Anforderung variiert. Ergänze einen separat abdeckbaren Hinweis und eine neue Transferaufgabe ohne Hilfe. Verwende kindgerechte Arbeitsaufträge; verrate die Lösungen nicht.',
      'B. Für die Lehrkraft, getrennt: Gib zu jeder Aufgabe die Lösung und eine mögliche Begründung. Erläutere knapp, was sich von der ersten zur zweiten Übung verändert, woran sich Verständnis zeigen könnte und welche Rückfrage bei einer Schwierigkeit passt.',
      'Halte es mit den genannten Mitteln durchführbar. Gib keine minutengenaue Taktung vor.'].filter(Boolean).join('\n');
  }
  function reveal(section, heading) {
    $(section).hidden = false;
    $(heading).focus();
  }
  function prompt(focus=true) {
    if (!$('goal').value.trim() && !$('observation').value.trim()) {
      $('settings').open = true;
      $('startStatus').textContent = 'Nennen Sie eine Schwierigkeit oder ein Lernziel. Die KI kann das Lernziel auch aus Ihrer Beschreibung vorschlagen.';
      ($('observationBlock').hidden ? $('goal') : $('observation')).focus();
      return;
    }
    const generated = makePrompt();
    if (!previousSpec || !$('prompt').value.trim() || previousSpec === $('prompt').value ||
        (focus && generated !== previousSpec && window.confirm('Ihre Unterrichtsangaben haben sich geändert. Soll Ihr bearbeiteter Prompt für dieses Format durch einen neuen Entwurf ersetzt werden?'))) {
      $('prompt').value = generated;
      previousSpec = generated;
    }
    $('promptPanel').hidden=false;
    if(focus) $('promptHeading').focus();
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
    if (!same && transferred && !window.confirm('Der Fall aus Praxis 1 hat sich geändert. Die bisherigen Entwürfe zum übernommenen Fall durch den neuen Fall ersetzen?')) return;
    transferred = {...blank, ...incoming};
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
    if (mode !== 'student' && text('decision')) arr[arr.length-1][1]+='\n\nMeine Entscheidung für die Lerngruppe\n'+text('decision');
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
  $('format').addEventListener('change',e=>switchCase(key,false,e.target.value));
  $('openPrompt').addEventListener('click', () => prompt());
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
