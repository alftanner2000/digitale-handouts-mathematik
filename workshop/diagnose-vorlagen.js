/* Je Lernziel eine Aufgabe für das Kind und eine unabhängige Gesprächshilfe für die Lehrkraft. */
(() => {
  'use strict';
  const cases = {
    buendeln: {
      title: 'Zehner und Einer beim Wegnehmen',
      task: 'Rechne 52 − 28. Zeige mit Zehnerstrichen und Einerpunkten oder erkläre in deinen Worten, wie du vorgehst.',
      goal: 'Zeigt oder erklärt das Kind, wie ein Zehner gegen zehn Einer getauscht werden kann, ohne dass sich der Wert ändert?',
      solution: '52 = 5 Zehner + 2 Einer = 4 Zehner + 12 Einer. Nach dem Wegnehmen bleiben 2 Zehner und 4 Einer, also 24. Andere richtige Wege sind möglich.',
      paths: [
        ['„36. Bei den Einern rechne ich 8 minus 2, bei den Zehnern 5 minus 2.“',
          'Das Kind dreht bei den Einern die Richtung um. Ob es den Tausch versteht, bleibt offen.',
          '„Zeige 52 − 22 und 52 − 28 mit Strichen und Punkten. Was kannst du jeweils bei den Einern wegnehmen?“',
          '52 − 22 = 30. Rechnet das Kind bei 52 − 28 erneut 8 − 2, stützt das die Vermutung. Tauscht es wertgleich und erhält 24, spricht das gegen eine generelle Tauschschwierigkeit.'],
        ['„24. Ich mache aus einem Zehner zehn Einer, dann kann ich acht wegnehmen.“',
          'Das Kind benennt den Tausch. Prüfen lässt sich, ob es auch den erhaltenen Wert erklärt.',
          '„Jemand zeichnet 5 Zehner und 12 Einer. Ist das noch die 52? Begründe.“',
          '„Das sind 62; ein Zehner muss weg“ stützt das Tauschverständnis. Akzeptiert das Kind auch 5 Zehner und 12 Einer als 52, bleibt der Werterhalt fraglich.']
      ],
      next: 'Bleibt der Wert beim Tauschen unklar, eine Zehnerstange mit zehn Einern auslegen und beide Darstellungen vergleichen.'
    },
    zehn: {
      title: 'Über die Zehn addieren',
      task: 'Wie viel ist 8 + 7? Zeige oder erzähle, wie du auf dein Ergebnis kommst. Du kannst Punkte zeichnen.',
      goal: 'Kann das Kind den zweiten Summanden passend zerlegen und beim Rechnen über die Zehn alle sieben Punkte berücksichtigen?',
      solution: '8 + 7 = 15. Ein möglicher Weg ist 8 + 2 + 5; andere Wege sind ebenfalls richtig.',
      paths: [
        ['„15. Ich zähle von der 8 weiter: 9, 10, 11, 12, 13, 14, 15.“',
          'Das Weiterzählen gelingt. Daraus folgt nicht, dass dem Kind eine Zerlegung fehlt.',
          '„Lege 8 Punkte in eine Zehnerreihe. Wo würdest du die 7 neuen Punkte hinlegen, damit man 15 ohne Nachzählen sieht?“',
          'Erklärt es die Aufteilung in zwei Punkte oben und fünf unten, kann es mehr als weiterzählen. Zählt es erneut einzeln, bleibt offen, ob es die Zerlegung kennt.'],
        ['„17. Ich mache erst 8 plus 2, dann 10 plus 7.“',
          'Im genannten Rechenweg werden die ersten zwei neuen Punkte nochmals berücksichtigt.',
          '„Bei 9 + 7 nimmst du einen von den sieben Punkten bis zur Zehn. Zeige: Welche von den sieben kommen jetzt noch dazu?“',
          'Nimmt es nach der 10 wieder alle sieben, stützt das die Vermutung des Doppelzählens. Zeigt es die übrigen sechs (9 + 1 + 6 = 16), spricht das hier dagegen.']
      ],
      next: 'Wenn Punkte doppelt gezählt werden, dieselben sieben andersfarbigen Plättchen auf zwei Reihen verteilen, ohne neue hinzuzunehmen.'
    },
    brueche: {
      title: 'Bruchteile desselben Ganzen addieren',
      task: 'Wie viel ist ½ + ⅓? Schreibe dein Ergebnis auf. Begründe es mit einer Zeichnung oder in eigenen Worten. Wenn du Streifen zeichnest, nimm für jedes Ganze dieselbe Länge.',
      goal: 'Kann das Kind gleich große Teilstücke als gemeinsame Einheit nutzen und die Summe am selben Ganzen deuten?',
      solution: '½ = 3/6 und ⅓ = 2/6. Zusammen sind das 5/6. Beim feineren Unterteilen bleiben die markierten Längen erhalten.',
      paths: [
        ['„2/5. Ich habe oben 1 und 1 zusammengezählt und unten 2 und 3.“',
          'Das Kind addiert die Nenner. Noch ist nicht klar, wie es die Größe der Stücke deutet.',
          '„Vergleiche ½ + ½ mit ½ + ⅓ an gleich langen Streifen. Welche Summe füllt genau einen Streifen? Zeig, warum.“',
          'Behandelt es Hälfte und Drittel als austauschbare Stücke, stützt das die Vermutung. Zeigt es, warum nur zwei Hälften das Ganze füllen, unterscheidet es die Teilgrößen – auch ohne 5/6 zu nennen.'],
        ['„5/6. Ich habe die Brüche auf Sechstel erweitert.“',
          'Die Rechnung stimmt. Das Wort „erweitert“ allein zeigt noch nicht, ob die Wertgleichheit verstanden ist.',
          '„Markiere eine Hälfte eines Streifens. Wo siehst du am selben Streifen drei Sechstel, ohne mehr auszumalen?“',
          'Zeigt es, dass drei von sechs gleich großen Teilen genau die markierte Hälfte füllen, stützt das die Wertgleichheit als Vorstellung. Wiederholt es nur die Rechenregel, bleibt dieses Verständnis offen.']
      ],
      next: 'Wenn der Teilebezug unklar bleibt, eine markierte Hälfte weiter unterteilen lassen: Was ändert sich an den Stücken, was bleibt an der Länge gleich?'
    },
    gleich: {
      title: 'Was bedeutet das Gleichheitszeichen?',
      task: '7 + 5 = □ + 4. Welche Zahl gehört ins Kästchen? Setze sie ein und zeige oder erkläre, warum sie passt.',
      goal: 'Vergleicht das Kind beide Seiten der Gleichung oder notiert es nur das Ergebnis der linken Seite?',
      solution: '8 gehört ins Kästchen: 7 + 5 = 12 und 8 + 4 = 12. Beide Seiten haben denselben Wert.',
      paths: [
        ['„12, denn 7 plus 5 ist 12.“',
          'Das Kind nennt den linken Wert. Ob es die vier rechts mitbedacht hat, wissen wir noch nicht.',
          '„Setze deine 12 ein. Was ergibt die linke Seite, was ergibt die rechte? Was fällt dir auf?“',
          'Hält es 12 trotz der verschiedenen Werte (links 12, rechts 16) für passend, stützt das die Vermutung. Ersetzt es die 12 durch 8 und begründet den Ausgleich, spricht das dagegen.'],
        ['„8, weil 8 und 4 zusammen genauso viel sind wie 7 und 5.“',
          'Das Kind vergleicht die beiden Summen. Prüfen lässt sich, ob das auch bei vertauschten Seiten gelingt.',
          '„Nun steht da □ + 4 = 7 + 5. Kann dieselbe Zahl ins Kästchen? Erkläre, ohne alles neu zu rechnen.“',
          'Bleibt es bei 8, weil nur die Seiten getauscht wurden, stützt das die Deutung. Nennt es nur die gemerkte 8, bleibt offen, ob es die Gleichwertigkeit meint.']
      ],
      next: 'Bei Unsicherheit beide Seiten mit Plättchen auf zwei Tellern legen und so ergänzen, dass auf beiden gleich viele liegen.'
    }
  };
  const line = '____________________________________________';
  function build(topic) {
    if (!Object.hasOwn(cases, topic)) return null;
    const c = cases[topic];
    const student = [
      'Diagnoseblatt · '+c.title, c.task,
      'Mein Ergebnis und mein Weg:\n\n'+line+'\n\n'+line+'\n\n'+line,
      'Platz für die Frage im Gespräch und meine zweite Idee:\n\n'+line+'\n\n'+line
    ].join('\n\n');
    const teacher = [
      'Gesprächshilfe · '+c.title,
      'Beobachtungsziel: '+c.goal,
      'Lösung zum Einstieg: '+c.solution,
      'Erst selbstständig lösen und erklären lassen. Die beiden Kinderantworten sind Beispiele, keine Diagnosen. Wählen Sie höchstens eine passende Anschlussfrage und stellen Sie sie mündlich.',
      ...c.paths.map(([answer, clue, question, expected],i)=>[
        'Mögliche Kinderantwort '+(i+1)+': '+answer,
        'Beobachtung: '+clue, 'Anschlussfrage: '+question, 'Worauf achten? '+expected
      ].join('\n')),
      'Passt keine Antwort? Fragen Sie offen: „Zeig mir, wie du angefangen hast.“ Notieren Sie die tatsächliche Erklärung, statt sie einer der beiden Antworten zuzuordnen.',
      'Möglicher Förderimpuls: '+c.next
    ].join('\n\n');
    return {student, teacher};
  }
  if (typeof window !== 'undefined') window.DiagnoseVorlagen = {build};
  // Die eigenständig nutzbare HTML-Vorführfassung entsteht aus denselben vier Fällen.
  if (typeof module !== 'undefined' && module.exports) module.exports = cases;
})();
