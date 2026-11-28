/* Vier Unterrichtsbeispiele. Aufgaben und ihre Lösungen gehören zum selben Datensatz. */
(() => {
  'use strict';
  const topics = {
    buendeln: {
      title: 'Zehner und Einer tauschen', stage: 'Klasse 3',
      observation: '52 − 28: Wie kann ich einen Zehner tauschen, ohne den Wert der Zahl zu verändern?',
      goal: 'Das Kind zeigt und erklärt, warum beim Tausch eines Zehners in zehn Einer der Wert der Zahl gleich bleibt.',
      resources: 'Zehnerstangen und Einerwürfel oder Papier zum Zeichnen.',
      karte: [
        'Lege oder zeichne 52 als Zehner und Einer. Nimm 28 weg. Was machst du, wenn du acht Einer wegnehmen willst?',
        'Zeichne 43 vor und nach einem Tausch. Rechne damit 43 − 17. Was ist nach dem Tausch anders, was gleich?',
        'Vergleiche 43 − 13 und 43 − 17. Bei welcher Aufgabe reichen die drei Einer? Zeige, warum.',
        'Rechne 64 − 27. Zeige den Wert der 64 vor und nach deinem Tausch.'
      ],
      tafel: [
        'An der Tafel: fünf Zehnerstriche und zwei Einerpunkte. „Wie können wir davon 28 wegnehmen?“ Zeige deinen ersten Schritt und erkläre ihn.',
        'An der Tafel stehen 4 Zehner und 3 Einer. Beschreibe einen Tausch so genau, dass jemand ihn zeichnen kann. Wie viel bleibt, wenn wir 17 wegnehmen?',
        'Stimme ab: „Auch bei 43 − 13 muss ich einen Zehner tauschen.“ Begründe und vergleiche mit 43 − 17.',
        'Für dich allein: 64 − 27. Notiere eine Tauschdarstellung und dein Ergebnis.'
      ],
      paeckchen: [
        '52 − 28: Notiere oder zeichne, wie du anfängst.',
        '43 − 17: Schreibe 43 auf zwei Arten als Zehner und Einer. Nutze eine davon für die Rechnung.',
        'Vergleiche im Päckchen: 43 − 13, 43 − 14, 43 − 17. Ab welcher Aufgabe musst du beim Wegnehmen aus der üblichen Zehner-Einer-Darstellung tauschen? Warum?',
        '64 − 27: Rechne und begründe deinen Tausch mit Zehnern und Einern.'
      ],
      help: 'Tausche eine Zehnerstange gegen zehn Einer. Zähle nach: Ist der Wert noch derselbe?',
      answers: [
        '52 = 5 Z + 2 E = 4 Z + 12 E. Nach dem Wegnehmen von 2 Z und 8 E bleiben 2 Z und 4 E, also 24.',
        '43 = 4 Z + 3 E = 3 Z + 13 E. 43 − 17 = 26. Nur die Darstellung, nicht der Wert, hat sich geändert.',
        '43 − 13 = 30: Drei Einer reichen. Bei 43 − 17 = 26 reichen sie nicht.',
        '64 = 6 Z + 4 E = 5 Z + 14 E; 64 − 27 = 37.'
      ],
      extra: 'Im Päckchen kommt 43 − 14 = 29 hinzu. Schon bei vier wegzunehmenden Einern reichen die drei Einer nicht.',
      look: 'Begründet das Kind, dass ein Zehner und zehn Einer gleich viel sind? Das richtige Ergebnis allein belegt das noch nicht.',
      ask: 'Wie kannst du prüfen, dass vor und nach dem Tauschen noch gleich viel daliegt?'
    },
    zehn: {
      title: 'Über die Zehn rechnen', stage: 'Klasse 1/2',
      observation: '8 + 7: Wie hilft die Zehn, wenn ich nicht einzeln weiterzählen möchte?',
      goal: 'Das Kind zerlegt den zweiten Summanden passend, ergänzt bis zehn und erklärt, wo der Rest bleibt.',
      resources: 'Zwanzigerfeld und Plättchen oder zwei gezeichnete Reihen mit je zehn Plätzen.',
      karte: [
        'Lege 8 Punkte. Lege 7 dazu. Wie findest du die Summe? Zeige deinen Weg.',
        'Lege 8 + 5 in zwei Zehnerreihen. Fülle zuerst die obere Reihe. Wie teilst du die 5 auf?',
        'Lege jetzt 9 + 5. Wie musst du dieselben fünf Punkte diesmal aufteilen? Vergleiche mit 8 + 5.',
        'Rechne 7 + 6. Zeichne oder erkläre, wie du über die Zehn kommst.'
      ],
      tafel: [
        'An der Tafel sind 8 Plätze einer Zehnerreihe besetzt. 7 Punkte kommen dazu. Zeige, wohin du sie setzen würdest.',
        'An der Tafel steht 8 + 5. Nenne der zeichnenden Person zuerst die Zahl der Punkte für die obere Reihe und dann die Zahl für die nächste Reihe. Was kommt heraus?',
        'Ein Platz mehr ist schon besetzt: 9 + 5. Was änderst du an deiner Anweisung? Warum?',
        'Für dich allein: Löse 7 + 6. Sage oder schreibe dazu, wie du die 6 zerlegst.'
      ],
      paeckchen: [
        '8 + 7: Rechne und zeige, ob du die Zehn auf deinem Weg nutzt.',
        '8 + 5: Schreibe die Rechnung in zwei Schritten. Ergänze zuerst auf zehn, addiere dann den Rest.',
        'Rechne 7 + 5, 8 + 5 und 9 + 5 über die Zehn. Was passiert mit den beiden Teilen der 5?',
        '7 + 6: Zeige die passende Zerlegung, ohne im Päckchen nachzusehen.'
      ],
      help: 'Wie viele Plätze sind bis zur Zehn frei? Nimm genau so viele von den neuen Punkten. Wie viele neue Punkte bleiben übrig?',
      answers: [
        '8 + 7 = 15. Beispiel: 8 + 2 + 5. Andere passende Wege beim Einstieg ebenfalls anhören.',
        '8 + 5 = 8 + 2 + 3 = 13. Zwei Punkte füllen die erste Reihe, drei bleiben für die zweite.',
        '9 + 5 = 9 + 1 + 4 = 14. Jetzt braucht es nur noch einen Punkt bis zehn, vier bleiben übrig.',
        '7 + 6 = 7 + 3 + 3 = 13.'
      ],
      extra: '7 + 5 = 7 + 3 + 2 = 12. Die Zerlegungen der 5 sind 3 + 2, 2 + 3 und 1 + 4: ein Punkt weniger bis zehn, ein Punkt mehr danach.',
      look: 'Passt das Kind die Zerlegung an die freien Plätze an und verwendet es alle neuen Punkte genau einmal?',
      ask: 'Wo findest du die fünf neuen Punkte in deinen beiden Rechenschritten wieder?'
    },
    brueche: {
      title: 'Bruchteile mit einer gemeinsamen Einheit', stage: 'Klasse 6',
      observation: '½ + ⅓: Welche gleich großen Teile kann ich zählen?',
      goal: 'Das Kind stellt Anteile desselben Ganzen in einer gemeinsamen Einheit dar und begründet die Summe.',
      resources: 'Papierstreifen gleicher Länge oder kariertes Papier. Für die ersten Aufgaben sind 12 Kästchen pro Ganzem praktisch.',
      karte: [
        'Wie viel ist ½ + ⅓? Zeige deine Idee an gleich langen Streifen. Markiere auf einem Ergebnisstreifen beide Anteile hintereinander.',
        'Markiere ½ auf einem Streifen von 12 Kästchen. Teile ihn dann in sechs gleiche Abschnitte. Wie viele davon sind markiert? Warum ist die markierte Länge gleich geblieben?',
        'Markiere auf einem gleich langen Streifen ⅓. Wie viele Sechstel sind das? Nutze beide Zeichnungen und begründe, warum ½ + ⅓ nicht ⅖ ist.',
        'Zeige an gleich langen Streifen, wie viel ½ + ¼ ist. Begründe deine Wahl der gemeinsamen Einheit.'
      ],
      tafel: [
        'Die Tafel zeigt zwei gleich lange Streifen mit ½ und ⅓. Wie können wir die farbigen Längen zusammenzählen? Beschreibe eine mögliche Einteilung.',
        'Jemand hat eine Hälfte markiert. Sage, wo die Trennstriche für sechs gleich große Abschnitte liegen müssen. Wie viele davon füllen die Hälfte?',
        'Eine Person sagt: „Eine Hälfte und ein Drittel sind zwei Stücke, also zwei Fünftel.“ Antworte mithilfe der beiden Streifen: Was müsste beim Zählen gleich groß sein?',
        'Für dich allein: Skizziere und begründe ½ + ¼, ohne dich auf die Tafelzeichnung zu stützen.'
      ],
      paeckchen: [
        '½ + ⅓: Notiere eine Vermutung und begründe sie mit einer Skizze.',
        'Schreibe ½ und ⅓ als Sechstel. Zeichne dazu zwei gleich lange Streifen mit je sechs gleich großen Teilen.',
        'Rechne ½ + ⅙, ½ + ⅓ und ½ + ⅔ in Sechsteln. Um wie viele Sechstel wächst jeweils die Summe? Nutze beim letzten Beispiel bei Bedarf einen zweiten ganzen Streifen.',
        'Löse ½ + ¼. Wähle selbst eine gemeinsame Einheit und begründe dein Ergebnis.'
      ],
      help: 'Beide Streifen stehen für das gleiche Ganze. Probiere an einer Hälfte eine feinere Einteilung: Wird die markierte Länge dadurch kürzer?',
      answers: [
        '½ + ⅓ = ⅚. Auf gleich langen Streifen entsprechen die Anteile drei und zwei Sechsteln. Bei zwölf Kästchen sind es sechs und vier von zwölf.',
        '½ = 3/6. Die Hälfte bleibt gleich lang, auch wenn sie aus drei kleineren Abschnitten besteht.',
        '⅓ = 2/6. Drei Sechstel plus zwei Sechstel ergeben fünf Sechstel. Hälften und Drittel sind keine gleich großen Stücke, das Ergebnis sind keine zwei Fünftel.',
        '½ + ¼ = 2/4 + ¼ = ¾. Andere wertgleiche Ergebnisse und passende gemeinsame Einheiten zulassen.'
      ],
      packetFirst: '½ = 3/6 und ⅓ = 2/6. Die markierten Längen bleiben gleich: Die Hälfte füllt drei der sechs Abschnitte, das Drittel zwei.',
      extra: 'Die Summen sind 4/6, 5/6 und 7/6. Weil der zweite Summand zuerst um ein Sechstel, dann um zwei Sechstel wächst, wächst die Summe entsprechend.',
      look: 'Erklärt das Kind bei gleich großem Ganzen sowohl die gemeinsame Teilgröße als auch die unveränderte markierte Länge? Eine korrekt beschriftete Skizze allein lässt die Begründung offen.',
      ask: 'Zeig in deinem Ergebnis den ersten Anteil und den zweiten. Woran siehst du, dass du dieselbe Art von Teilen zählst?'
    },
    gleich: {
      title: 'Zwei Seiten mit gleichem Wert', stage: 'Klasse 2/3',
      observation: '7 + 5 = □ + 4: Was muss auf beiden Seiten übereinstimmen?',
      goal: 'Das Kind bestimmt die fehlende Zahl und begründet, warum beide Seiten des Gleichheitszeichens denselben Wert haben.',
      resources: 'Tafel oder Papier, optional Plättchen.',
      karte: [
        '7 + 5 = □ + 4. Welche Zahl gehört ins Kästchen? Zeige, warum sie passt.',
        '7 + 5 = □ + 3. Fülle die Lücke. Prüfe den Wert links und rechts.',
        'Jetzt steht die Lücke links: □ + 3 = 7 + 5. Noch einmal dieselbe Zahl oder eine andere? Begründe.',
        'Löse □ + 6 = 8 + 5. Prüfe beide Seiten der fertigen Gleichung.'
      ],
      tafel: [
        'An der Tafel steht 7 + 5 = □ + 4. Erkläre deine Wahl für das Kästchen so, dass die Klasse sie prüfen kann.',
        'Rechts werden aus + 4 nun + 3: 7 + 5 = □ + 3. Was muss sich im Kästchen ändern, damit die Gleichung stimmt?',
        'Tauscht die ganzen Seiten an der Tafel: □ + 3 = 7 + 5. Stimmt dieselbe Zahl im Kästchen noch? Überzeuge die Gruppe.',
        'Für dich allein: □ + 6 = 8 + 5. Finde die Zahl und notiere den Wert beider Seiten.'
      ],
      paeckchen: [
        '7 + 5 = □ + 4. Trage die fehlende Zahl ein und prüfe sie.',
        'Fülle das Päckchen: 7 + 5 = □ + 4; 7 + 5 = □ + 3; 7 + 5 = □ + 2. Was bleibt gleich? Was ändert sich?',
        'Drehe die mittlere Gleichung um: □ + 3 = 7 + 5. Begründe, warum sich die Zahl im Kästchen nicht ändern muss.',
        '□ + 6 = 8 + 5. Bestimme die fehlende Zahl ohne Rückgriff auf das Päckchen und begründe sie.'
      ],
      help: 'Stell dir zwei Teller vor. Auf beiden soll gleich viel liegen. Wie viel liegt auf der vollständigen Seite? Was fehlt auf der anderen?',
      answers: [
        '7 + 5 = 8 + 4. Die gesuchte Zahl ist 8, der Wert auf beiden Seiten ist 12.',
        '7 + 5 = 9 + 3. Der zweite Summand rechts wird um eins kleiner. Der erste muss um eins größer werden, damit die Summe 12 bleibt.',
        '9 + 3 = 7 + 5. Das Vertauschen der ganzen Seiten ändert deren Werte nicht. Im Kästchen bleibt die 9.',
        '7 + 6 = 8 + 5. Im Kästchen steht 7, beide Seiten haben den Wert 13.'
      ],
      extra: 'Im Päckchen sind die fehlenden Zahlen 8, 9 und 10. Zuletzt gilt 10 + 2 = 12.',
      look: 'Vergleicht das Kind beide Ausdrücke oder setzt es den Wert der einen Seite ungeprüft ins Kästchen?',
      ask: 'Was kommt auf jeder Seite heraus, wenn du deine Zahl einsetzt?'
    }
  };
  const layouts = {
    karte: ['Förderkarte', 'Erkläre deinen ersten Versuch. Decke den Hinweis zunächst ab.', 'Einstieg', 'Übung 1', 'Übung 2 · Vergleichen', 'Ohne Hilfe weiter'],
    tafel: ['Mündlicher Tafelimpuls', 'Lies zunächst nur den ersten Auftrag. Die weiteren Fragen kommen nacheinander ins Gespräch.', 'Frage an die Klasse', 'Übung 1 · Gemeinsam zeigen', 'Übung 2 · Begründen', 'Zum Schluss allein'],
    paeckchen: ['Aufgabenpäckchen', 'Rechne und vergleiche. Markiere, was von einer Aufgabe zur nächsten gleich bleibt oder sich ändert.', 'Einstieg', 'Übung 1', 'Übung 2 · Muster untersuchen', 'Neue Aufgabe ohne Hilfe']
  };
  const examples = Object.fromEntries(Object.entries(topics).map(([key,t]) => [key,{
    title:t.title,stage:t.stage,observation:t.observation,goal:t.goal,resources:t.resources
  }]));
  function build(topicKey,formatKey) {
    if(!Object.hasOwn(topics,topicKey) || !Object.hasOwn(layouts,formatKey)) return null;
    const t=topics[topicKey], [name,opening,...labels]=layouts[formatKey], tasks=t[formatKey];
    const student = [name+' · '+t.title, opening, ...tasks.map((task,i)=>labels[i]+'\n'+task),
      'Hinweis zum Abdecken · nur bei Bedarf\n'+t.help].join('\n\n');
    const teacher = [name+' · '+t.title, 'Lösungen und mögliche Begründungen',
      ...t.answers.map((answer,i)=>{
        if(formatKey==='paeckchen') {
          if(i===1 && t.packetFirst) answer=t.packetFirst;
          if(i===(topicKey==='gleich'?1:2)) answer+=' '+t.extra;
        }
        return labels[i]+': '+answer;
      }),
      'Darauf achten: '+t.look, 'Mögliche Rückfrage: „'+t.ask+'“'].join('\n\n');
    return {student,teacher};
  }
  window.MaterialVorlagen = {examples,build};
})();
