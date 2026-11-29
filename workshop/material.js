(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {examples, build} = window.MaterialVorlagen;
  const blank = {title:'Eigenes Material', stage:'', observation:'', goal:'', resources:''};
  const formats = {
    karte: ['Förderkarte', 'Das Kind arbeitet selbstständig. Formuliere direkt für das Kind und trenne die aufdeckbare Hilfe vom Auftrag.'],
    tafel: ['Mündlicher Tafelimpuls', 'Plane ein Unterrichtsgespräch: Was steht an der Tafel, was zeigen die Kinder, was fragt die Lehrkraft als Nächstes?'],
    paeckchen: ['Aufgabenpäckchen', 'Die Kinder vergleichen verwandte Aufgaben. Variiere gezielt eine Größe und frage, was gleich bleibt oder sich verändert.'],
    diagnose: ['Kurzer Diagnosebogen', 'Ein Kind bearbeitet eine Aufgabe. Die Lehrkraft wählt erst nach der tatsächlichen Antwort eine passende Nachfrage.'],
    eigen: ['Eigenes Format', 'Beschreiben Sie Ihr Format. Sie können im Editor selbst beginnen oder einen KI-Entwurf anfordern.'],
    vorschlag: ['Formatvorschlag', 'Die KI soll ein zur Lerngruppe passendes Format begründet vorschlagen und darin ein Übungsset entwerfen.']
  };
  const formatTips = {
    karte:'Für Einzelarbeit: Das Kind bearbeitet die Karte und deckt die Hilfe bei Bedarf auf.',
    tafel:'Für die gemeinsame Arbeit: ein sichtbarer Tafelauftrag und Gesprächsimpulse für die Lehrkraft.',
    paeckchen:'Zum entdeckenden Üben: Die Kinder vergleichen Aufgaben und beschreiben, was sich verändert.',
    diagnose:'Wenn der Denkweg noch offen ist: eine Aufgabe fürs Kind und ein getrennter Gesprächsleitfaden. Wählen Sie später nur die Nachfrage, die zur Antwort passt.',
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
    // Thema wechseln, ohne den gewählten Arbeitsauftrag (z. B. Diagnose) zu verlieren.
    mode=nextMode || plan?.mode || mode;
    const draft=drafts.get(currentId());
    const isDiagnosis=mode==='diagnose';
    const base=Object.hasOwn(examples,key) ? (isDiagnosis ? window.DiagnoseVorlagen.build(key) : build(key,mode)) : null;
    for(const f of planFields)$(f).value=plan?.[f] ?? item[f] ?? '';
    $('student').value=draft?.student ?? base?.student ?? '';
    $('teacher').value=draft?.teacher ?? base?.teacher ?? '';
    $('decision').value=draft?.decision ?? '';
    $('prompt').value=draft?.prompt ?? '';
    previousSpec=draft?.previousSpec ?? null;
    $('topic').value=key; $('format').value=mode; $('customFormatBox').hidden=mode!=='eigen';
    $('formatHint').textContent=formatTips[mode];
    $('practiceTask').hidden=isDiagnosis; $('diagnosisTask').hidden=!isDiagnosis;
    $('productHeading').textContent=isDiagnosis ? '2. Den Diagnosebogen im Gespräch erproben' : '2. Das Übungsset erproben und überarbeiten';
    $('student').placeholder=isDiagnosis ? 'Eine Aufgabe mit Platz für den Denkweg. Noch keine Musterantworten oder Hinweise.' : 'Einstiegsaufgabe, zwei passende Übungen, ein abdeckbarer Hinweis und eine neue Aufgabe ohne Hilfe';
    $('teacher').placeholder=isDiagnosis ? 'Ziel und Lösung. Zwei mögliche Kinderantworten: Was beobachten Sie? Welche Nachfrage passt? Was bleibt offen?' : 'Lösungen, Beobachtungshinweis und mögliche Anschlussfrage';
    $('summary').textContent=[item.stage,item.observation].filter(Boolean).join(' · ') || 'Nennen Sie unten einen Förderbedarf oder ein Ziel. Ein Satz ohne Schülerdaten genügt.';
    $('observationBlock').hidden=!!examples[key];
    $('draftHint').textContent=isDiagnosis
      ? (base ? 'Der Standardbogen ist fertig. Geben Sie zunächst nur den Schülerteil aus. Öffnen Sie den Lehrkraftteil erst für das Gespräch: Die Kinderantworten sind Beispiele, keine Schubladen.'
              : 'Für Ihren eigenen Fall: Schreiben Sie hier eine einzelne Aufgabe für das Kind oder nutzen Sie „Optional: KI-Prompt anzeigen“. Eine fiktive oder anonymisierte Beobachtung genügt. Der KI-Auftrag erstellt aus Ihrem Fall den Schülerteil und eine separate Gesprächshilfe.')
      : base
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
    const diagnosis=mode==='diagnose';
    return [diagnosis ? 'Erstelle einen kurzen Diagnosebogen zu einer mathematischen Basiskompetenz für ein Unterrichtsgespräch. Ziel ist ein Einblick in den Denkweg, keine Bewertung.' : 'Erstelle ein kurzes Übungsset zu einer mathematischen Basiskompetenz für meinen Unterricht.',
      text('stage') && 'Lerngruppe: '+text('stage'),
      text('observation') && 'Ausgangspunkt, keine gesicherte Fehlerursache: '+text('observation'),
      text('goal') ? 'Mein Ziel oder meine Prüffrage: '+text('goal') : 'Schlage ein beobachtbares Lernziel in Alltagssprache vor und kennzeichne es als Vorschlag.',
      diagnosis ? 'Welche mathematische Grundvorstellung soll die Aufgabe prüfen? Beschreibe im Lehrkraftteil in einem Satz die konkrete Idee, die das Kind zeigen könnte. Knüpfe an mein Ziel oder meine Prüffrage an. Bleibt die Idee offen, kennzeichne sie als Vorschlag. Leite aus einer einzelnen Lösung keinen gesicherten Förderbedarf ab.'
                : 'Richte die Übungen und die Transferaufgabe auf dieselbe mathematische Grundvorstellung aus. Beschreibe die Idee im Lehrkraftteil in Alltagssprache und nenne, woran ich sie beim selbstständigen Lösen der neuen Aufgabe erkennen kann. Ein Übungsziel ist keine Diagnose über ein Kind.',
      text('duration') && 'Einsatz im Unterricht: '+text('duration'),
      text('resources') && 'Verfügbares Material: '+text('resources'),format,
      diagnosis ? 'A. Für die Lernenden: Formuliere zum angegebenen Fall eine einzige kindgerechte Einstiegsaufgabe, die den Denkweg sichtbar macht. Lass Platz zum Rechnen, Zeichnen oder Erklären. Keine Lösung, Deutung oder vorweggenommene Hilfe auf dem Schülerblatt.'
                : 'A. Für die Lernenden: Eine kurze Einstiegsaufgabe, an der der Denkweg sichtbar wird. Danach zwei passende Übungsaufgaben zum selben Ziel: In der ersten wird die Idee erarbeitet, in der zweiten gezielt eine Anforderung variiert. Ergänze einen separat abdeckbaren Hinweis und eine neue Transferaufgabe ohne Hilfe. Verwende kindgerechte Arbeitsaufträge; verrate die Lösungen nicht.',
      diagnosis ? 'B. Für die Lehrkraft, getrennt: Nenne Ziel und begründete Lösung. Gib genau zwei plausible, ausdrücklich fiktive Kinderantworten auf diese Aufgabe. Zu jeder: Was ist zu beobachten? Welche Vermutung ist möglich? Welche eine Rückfrage oder Kontrastaufgabe passt? Was an der nächsten Antwort spräche für die Vermutung, was dagegen? Wenn keine Antwort passt, lass die Deutung offen und bitte das Kind, seinen ersten Schritt zu zeigen. Ein optionaler nächster Förderimpuls genügt. Keine feste Diagnose, keine weiteren Verzweigungen.'
                : 'B. Für die Lehrkraft, getrennt: Gib zu jeder Aufgabe die Lösung und eine mögliche Begründung. Erläutere knapp, was sich von der ersten zur zweiten Übung verändert, woran sich Verständnis zeigen könnte und welche Rückfrage bei einer Schwierigkeit passt.',
      'Halte es mit den genannten Mitteln durchführbar. Gib keine minutengenaue Taktung vor.',
      'Erstelle daraus ein fertiges, bearbeitbares Arbeitsblatt. Wenn du hier eine echte Datei erstellen und anhängen kannst, liefere sie als Word-Datei (.docx), alternativ als OpenDocument-Text (.odt). Beginne den Lehrkraftteil auf einer neuen Seite; lass im Schülerteil Platz für Antworten. Ist keine Datei möglich, gib das vollständige Arbeitsblatt direkt hier im Chat aus: zuerst „Für die Lernenden“, danach „Für die Lehrkraft“, jeweils fertig zum Kopieren. Kein Upgrade vorschlagen und keinen Downloadlink erfinden.'].filter(Boolean).join('\n');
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
    const goal = str('goal'), focus = str('focus').slice(0,500).trim();
    const comparable = s => s.toLocaleLowerCase('de').replace(/\s+/g,' ').replace(/[.?!]+$/u,'').trim();
    // Die ausgewählte Frage ist ein Arbeitsschwerpunkt der Lehrkraft, kein Befund.
    const combinedGoal = goal && focus && comparable(goal)!==comparable(focus)
      ? goal+'\nMein Fokus aus Praxis 1: '+focus : (goal || focus);
    const incoming = {title: str('title') || 'Fall aus Praxis 1', observation: str('observation'), stage: str('stage'), sourceGoal: goal, goal: combinedGoal};
    const sameCase = transferred && ['title','observation','stage','sourceGoal'].every(k=> incoming[k] === transferred[k]);
    const same = sameCase && incoming.goal === transferred.goal;
    if (sameCase && !same) {
      if (!window.confirm('Ihr Fokus aus Praxis 1 hat sich geändert. Das bisherige Zielfeld durch das neu übernommene Ziel mit Fokus ersetzen? Ihr Material und Ihre bearbeiteten Prompts bleiben erhalten.')) return;
      if (key==='transfer') $('goal').value=combinedGoal;
      const plan=plans.get('transfer');
      if (plan) plan.goal=combinedGoal;
    } else if (!sameCase && transferred && !window.confirm('Ein anderer Fall soll übernommen werden. Das bisherige Ziel und alle Materialentwürfe zum übernommenen Fall ersetzen?')) return;
    transferred = {...blank, ...incoming};
    if (!$('topic').querySelector('option[value="transfer"]')) $('topic').add(new Option('Übernommener Fall aus Praxis 1','transfer'));
    switchCase('transfer', !sameCase);
    if (sameCase && !same && !$('promptPanel').hidden && $('prompt').value===previousSpec) prompt(false);
    $('takeStatus').textContent = 'Fall übernommen: ' + incoming.title + (same ? '. Ihre bisherigen Änderungen bleiben erhalten.' : focus ? '. Ihr Fokus aus Praxis 1 steht im Zielfeld.' : '. Sie können auch eine Prüffrage ins Zielfeld eintragen.');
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
    const fileFormat=$('saveFormat').value;
    const fileTitle = ['eigen','transfer'].includes(key) ? (mode==='diagnose'?'Diagnosebogen':'Unterrichtsmaterial') : example().title;
    let blob;
    if(fileFormat==='txt'){
      const output = sections.map(([name, value]) => name + '\n' + fileTitle + '\n\n' + value).join('\n\n══════════════════\n\n');
      blob=new Blob(['\ufeff' + output], {type:'text/plain;charset=utf-8'});
    }else{
      try {blob=window.MaterialDatei.build(fileFormat,fileTitle,sections);}
      catch { $('productStatus').textContent='Die bearbeitbare Datei konnte nicht erstellt werden. Wählen Sie „Textdatei“ oder „Drucken / als PDF sichern“.'; return; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const audience={student:'Schuelerblatt',teacher:'Lehrkraft',both:'beide-Teile'};
    a.href = url; a.download = (mode==='diagnose'?'Diagnosebogen':'Unterrichtsmaterial')+'-'+key+'-'+audience[$('scope').value]+'.'+fileFormat;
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
  const initialFormat=window.location && new URLSearchParams(window.location.search).get('format');
  switchCase('buendeln', true, initialFormat==='diagnose' ? 'diagnose' : null);
})();
