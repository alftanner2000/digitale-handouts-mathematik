'use strict';

(function () {
  const formats = {
    quiz: {
      name: 'ein spielbares Quiz mit Rückmeldung',
      task: 'Erstelle drei kurze Quizaufgaben zum selben mathematischen Ziel. Die Antwortmöglichkeiten sollen unterscheidbare Denkwege abbilden. Gib je Antwort eine passende Rückmeldung: bei einem Fehler eine konkrete Rückfrage oder einen Hinweis und einen neuen Versuch, bei einer richtigen Antwort eine kurze Begründung.',
      digital: true
    },
    hilfen: {
      name: 'eine Karte mit gestuften Hilfen',
      task: 'Schreibe eine Ausgangsaufgabe und zwei getrennt aufdeckbare Hinweise. Der erste Hinweis ist eine offene Rückfrage, der zweite schlägt eine Darstellung oder einen Teilschritt vor. Gestalte eine druckbare Faltkarte: Aufgabe vorn, Hilfen einzeln verdeckbar, neue Aufgabe ohne Hilfe.',
      digital: false
    },
    selbst: {
      name: 'einen digitalen Selbsteinschätzungsbogen mit kopierbarem Lernprompt',
      task: 'Formuliere drei konkrete Ich-kann-Aussagen. Biete jeweils „noch unsicher“, „mit Hilfe“ und „selbstständig“ an. Nichts ist vorausgewählt. Gib zu jeder Aussage eine kurze Aufgabe, mit der das Kind seine Einschätzung überprüfen kann. Erzeuge auf Knopfdruck aus den tatsächlich markierten Aussagen und Einschätzungen einen sichtbaren, kopierbaren Lernprompt für einen freigegebenen Chat. Im Chat soll die KI zunächst die Antwort des Kindes abwarten. Keine Benotung.',
      digital: true
    },
    comic: {
      name: 'einen Mathecomic mit Anschlussaufgabe',
      task: 'Entwirf eine druckbare Comicvorlage mit drei Bildern. Beschreibe je Bild knapp das zu Zeichnende und gib die fertigen Sprechblasen in kindgerechter Sprache an. Zeige einen nachvollziehbaren Denkweg; lass im letzten Bild etwas offen, das das Kind selbst erklärt. Ergänze eine neue Aufgabe ohne Comic. Eine bearbeitbare Textvorlage genügt; ein Bildgenerator ist nicht nötig.',
      digital: false
    },
    lernpfad: {
      name: 'einen interaktiven Lernpfad mit verknüpften Darstellungen',
      task: 'Beginne mit einer Entscheidungsaufgabe, bei der das Kind seinen Denkweg erklären kann. Verzweige je nach konkreter Antwort: Bei einer unpassenden Antwort biete eine gezielte Rückfrage, eine veränderbare Darstellung und danach einen erneuten Versuch. Bei einer passenden Antwort frage nach einer Begründung und leite zur neuen Aufgabe. Bei „unsicher“ gib einen niedrigschwelligen Einstieg. Deute keinen Klick als gesicherte Diagnose. Wenn es um Brüche geht, verwende gleich lange Ganze, gleich große Teile innerhalb eines Streifens und beschrifte die Bruchwerte. Schließe mit Transfer ohne Hilfe und einem vom Kinderteil getrennten Lösungsteil ab. Spiele vor der Ausgabe jeden Pfad einschließlich Wiederholen und Neustart durch.',
      digital: true
    },
    stationen: {
      name: 'ein druckfertiges Paket mit drei aufeinander abgestimmten Lernstationen',
      task: 'Alle drei Stationen fördern dieselbe Verstehensgrundlage: erst mit Material handeln, dann eine Darstellung lesen oder zeichnen, schließlich eine Aussage begründen und auf eine neue Aufgabe übertragen. Schreibe je Station einen Kinderauftrag, einen optionalen Hinweis und lasse Platz für die Bearbeitung. Gib der Lehrkraft auf getrennten Seiten die Lösungen, beobachtbare Hinweise und passende Wenn-dann-Rückfragen, ohne einem einzelnen Fehler eine feste Ursache zuzuschreiben. Prüfe Zahlenwerte, Bilder und Lösungen gegeneinander. Kinderseiten müssen auch beim Drucken frei von Lösungen bleiben.',
      digital: false
    },
    diagnosehtml: {
      name: 'einen digitalen Diagnosebogen für ein kurzes mathematisches Gespräch',
      task: 'Erstelle einen vorführbaren Bogen für einen einzigen Fall, kein Quiz. Kinderansicht: Zeige beim Öffnen nur die Aufgabe und eine offene Einladung, den eigenen Weg zu erklären, zu zeichnen oder zu zeigen. Keine Musterantwort und kein Lösungshinweis auf dem Startbild.\nLehrkraftansicht: Erst auf Wunsch einzeln aufdecken. Trenne die beobachtete Lösung von zwei plausiblen Erklärungen. Benenne die mathematische Grundvorstellung, die hier eine Rolle spielen könnte. Wähle eine Vermutung und formuliere dazu eine offene Prüffrage oder kurze Kontrastaufgabe, die den Weg nicht verrät.\nAuswertung: Gib zwei ausdrücklich fiktive Kinderantworten oder Handlungen zur Prüffrage. Woran höre oder sehe ich konkret, was für die Vermutung spricht und was dagegen? Gib für beide je einen passenden nächsten Satz der Lehrkraft. Nenne auch einen Befund, der offen bleibt, mit klärender Nachfrage. Keine automatische Bewertung, keine Diagnose aus einer einzelnen Antwort.',
      digital: true
    },
    eigen: {
      name: 'ein eigenes Unterrichtsformat',
      task: 'Setze meine Formatidee als unmittelbar nutzbares Material um. Formuliere die Aufgabe für das Kind, eine Hilfe bei Bedarf und eine neue Aufgabe zum selbstständigen Ausprobieren. Passe Form, Umfang und Sprache der Idee an.',
      digital: null
    }
  };

  const htmlOutput = 'Liefere eine vollständige, auch am Handy und per Tastatur bedienbare HTML-Einzeldatei mit eingebettetem CSS und JavaScript. Sie soll offline funktionieren, ohne externe Dienste, Anmeldung oder Datenspeicherung. Wenn dein Chat keine Datei bereitstellen kann, gib den vollständigen Code in einem einzigen HTML-Codeblock aus (als .html speicherbar).';
  const printOutput = 'Liefere die fertige Druckvorlage, wenn möglich als bearbeitbare Word- oder ODT-Datei. Wenn keine Datei möglich ist, gib das gesamte Material mit Überschriften direkt im Chat aus, sodass ich es nach Word oder LibreOffice kopieren kann.';
  const clean = value => String(value || '').trim();

  function buildPrompt(options = {}) {
    const key = Object.hasOwn(formats, options.format) ? options.format : 'quiz';
    const format = formats[key], klasse = clean(options.klasse), ziel = clean(options.ziel), idee = clean(options.idee);
    const fall = key === 'diagnosehtml' ? clean(options.fall) : '';
    const defaultPrimary = key === 'hilfen' || key === 'stationen';
    const group = klasse || (fall ? 'die zum Fall passende Lernstufe (nenne deine Annahme)' : ziel ? 'eine zum Lernziel passende Lernstufe (nenne deine Annahme)' : defaultPrimary ? 'Klasse 3' : 'Klasse 6');
    const goal = ziel || (fall ? 'Übernimm das Lernziel aus meiner Vorlage. Fehlt es, schlage ein beobachtbares Lernziel zur mathematischen Grundlage meines Falls vor.'
      : klasse ? 'Schlage eine für diese Lernstufe passende mathematische Basiskompetenz und ein beobachtbares Lernziel vor. Verwende sie für das Material.'
      : key === 'diagnosehtml' ? 'Das Kind zeigt und erklärt, warum sich Bruchteile desselben Ganzen erst als gleich große Teile zusammenzählen lassen.'
      : key === 'lernpfad' ? 'Das Kind erkennt, ob Brüche bei gleich großen Ganzen denselben Anteil bezeichnen, und begründet dies an gleich langen Streifen.'
        : defaultPrimary ? 'Das Kind zeigt beim Subtrahieren mit Zehnerübergang, warum es einen Zehner gegen zehn Einer tauschen darf.'
        : 'Das Kind erklärt an einem Bruchstreifen, warum ½ und 3/6 gleich viel sind.');
    const task = key === 'eigen'
      ? (idee ? 'Meine Formatidee: ' + idee + '. ' : 'Wenn ich noch keine Formatidee genannt habe, frage kurz danach, bevor du das Material erstellst. ') + format.task
      : format.task;
    const sample = !klasse && !ziel && !fall ? ({
      diagnosehtml: 'Musterfall nur für die Lehrkraft: Zur Aufgabe ½ + ⅓ steht als fiktive Schülerlösung 2/5. Nutze als Kontrast ½ + ½ und ½ + ⅓. Wenn du Streifen zeigst, müssen die Ganzen gleich lang sein. Zeige die falsche Lösung nicht als Vorgabe in der Kinderansicht.',
      lernpfad: 'Konkreter Musterfall: Stelle ⅔, 2/6, 4/6 und 5/6 gegenüber und biete auch „Noch keine Idee“ an. Das Kind soll die Anzahl markierter Sechstel verändern können. Transfer: ¾ in Zwölfteln ausdrücken und begründen.',
      stationen: 'Konkreter Musterfall im Zahlenraum bis 100: 52 auf zwei Arten legen; 43 − 18 zeichnen; 64 − 27 mit 64 − 23 vergleichen. Transfer: 71 − 36 ohne Hilfe. Nutze Zehnerstangen und Einerwürfel oder Skizzen.'
    }[key] || '') : '';
    return [
      'Erstelle für ' + group + ' ' + format.name + '.\nLernziel: ' + goal,
      fall ? 'Meine Vorlage (fiktiver oder anonymisierter Fall bzw. Diagnosebogen aus Praxis 2):\n' + fall + '\nBehalte Aufgabe, beobachtete Antwort und passende Rückfragen bei. Ergänze nur, was für das Gespräch fehlt. Korrigiere nicht die zitierte Kinderantwort, sondern prüfe deine eigene mathematische Einordnung.' : '',
      task,
      sample,
      key === 'diagnosehtml' ? 'Gestalte beide Ansichten gut lesbar am Beamer. Beim Wechsel zurück zum Kind sind alle Lehrkrafthinweise wieder verdeckt. Verwende keine Namen oder personenbezogenen Angaben. Prüfe Rechnungen, Darstellungen und die Bedienung beider Ansichten. Gib den fertigen Bogen als diagnosebogen.html aus, nicht als Bauanleitung.'
        : 'Das Kind denkt und handelt zuerst selbst. Hilfe und Lösung kommen erst nach dem eigenen Versuch. Ergänze eine kurze Transferaufgabe ohne Hilfe. Halte Aufgaben für Kinder und Lösungen bzw. Beobachtungshinweise für die Lehrkraft getrennt. Verwende ausschließlich fiktive Beispiele. Kontrolliere alle Rechnungen und die Passung der Darstellungen zum Lernziel.',
      key === 'stationen' ? 'Liefere eine vollständige eigenständige HTML-Druckvorlage mit einer Kinder-Druckansicht und einer getrennten Lehrkraft-Druckansicht, ohne externe Dateien oder Datenspeicherung. Wenn du keine Datei anhängen kannst, gib den vollständigen HTML-Code in einem Codeblock aus. Falls nur Text möglich ist, trenne die Seiten klar zum Kopieren in Word oder LibreOffice.'
        : format.digital === null ? 'Wenn meine Idee digital ist: ' + htmlOutput + '\nWenn sie für Papier gedacht ist: ' + printOutput : format.digital ? htmlOutput : printOutput
    ].filter(Boolean).join('\n\n');
  }

  function initialise(doc) {
    const byId = id => doc.getElementById(id);
    const format = byId('bauFormat'), grade = byId('bauKlasse'), goal = byId('bauZiel'), idea = byId('bauIdee');
    const prompt = byId('bauPrompt'), status = byId('bauStatus'), reset = byId('bauUebernehmen');
    const caseInput = byId('bauFall');
    const inputs = () => ({format: format.value, klasse: grade.value, ziel: goal.value, idee: idea.value, fall: caseInput.value});
    let generated = buildPrompt(inputs());
    prompt.value = generated;
    byId('bauAngaben').hidden = false;
    byId('bauAktionen').hidden = false;

    function update(force = false) {
      byId('bauIdeeFeld').hidden = format.value !== 'eigen';
      byId('bauFallFeld').hidden = format.value !== 'diagnosehtml';
      const next = buildPrompt(inputs());
      if (!force && prompt.value !== generated) {
        reset.hidden = false;
        status.textContent = 'Ihr eigener Prompt bleibt erhalten. Wenn Sie die geänderten Angaben übernehmen möchten, wählen Sie „Prompt aus Angaben neu erstellen“.';
        return;
      }
      generated = next;
      prompt.value = generated;
      reset.hidden = true;
      status.textContent = force ? 'Prompt aus den aktuellen Angaben neu erstellt.' : '';
    }
    format.addEventListener('change', () => update());
    for (const input of [grade, goal, idea, caseInput]) input.addEventListener('input', () => update());
    prompt.addEventListener('input', () => {
      reset.hidden = prompt.value === generated && buildPrompt(inputs()) === generated;
      status.textContent = '';
    });
    reset.addEventListener('click', () => update(true));
    for (const [id, key] of [['bauLernpfad','lernpfad'],['bauStationen','stationen'],['bauDiagnose','diagnosehtml']]) {
      const link=byId(id);
      link.hidden=false;
      link.addEventListener('click', () => { format.value=key; update(); });
    }
    byId('bauKopieren').addEventListener('click', () => window.Workshop.copy(prompt, status));
    const steps = byId('stufenhilfe');
    function openSteps() {
      if (window.location.hash === '#stufenhilfe') steps.open = true;
      if (window.location.hash === '#groessere-produkte') byId('groessere-produkte').open = true;
    }
    doc.querySelector('a[href="#stufenhilfe"]').addEventListener('click', () => { steps.open = true; });
    window.addEventListener('hashchange', openSteps);
    openSteps();
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = {buildPrompt};
  if (typeof document !== 'undefined') initialise(document);
})();
