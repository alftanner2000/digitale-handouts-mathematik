'use strict';
window.DiagnoseVergleich = {
  datum: '30.11.2026',
  teilnehmerHinweis: 'Fünf lesbare Einzelantworten in sieben Anbieter-Tabs des DuckDuckGo-Browsers. Die Maske setzte die Klassenangabe vor die Rechnung: „8. -7-8=1“. Claude, Duck.ai und Gemini lasen −7 − 8; ChatGPT und Perplexity lasen 8 − 7 − 8. Bei Mistral war nur die Anmeldung, bei Copilot nur ein vorgeschalteter Dialog sichtbar. Für diese beiden liegen keine bewertbaren Antworten vor.',
  prompt: `Ich bereite als Lehrkraft ein kurzes mathematisches Diagnosegespräch vor.
Mein anonymisiertes oder fiktives Beispiel: 8. -7-8=1
Ein Lernziel ist noch offen. Schlage genau ein zur Aufgabe passendes, beobachtbares Lernziel vor. Kennzeichne es als Vorschlag.

1. Beobachtung und mögliche Denkwege: Was liegt tatsächlich vor? Nenne eine überprüfbare Vermutung und eine andere plausible Erklärung. Zeige für jede an einem kurzen Rechen- oder Denkschritt, wie genau das notierte Ergebnis entstehen könnte. Erklärt ein Schritt das Ergebnis nicht, verwirf ihn. Fehlt eine zweite stimmige Erklärung, sag das. Aus einer Lösung folgt keine gesicherte Diagnose.
2. Mathematische Grundvorstellung: Wähle eine Vermutung. Welche Bedeutung könnte das Kind den Zahlen, Zeichen oder Beziehungen hier geben? Was könnte es bereits verstehen, was bleibt offen? Erkläre die konkrete mathematische Idee in Alltagssprache. Falls du das Lernziel präzisierst, tue das hier in einem Satz statt in einem eigenen Vorspann.
3. Prüffrage für das Kind: Stelle genau eine offene Prüffrage oder kurze Kontrastaufgabe, die diese Grundvorstellung sichtbar macht. Gibt es zwei plausible Denkwege, soll die Antwort sie möglichst unterscheiden helfen. Formuliere die Frage wörtlich, ohne den Lösungsweg zu verraten.
4. Worauf achte ich? Gib zwei ausdrücklich fiktive Kinderantworten oder Handlungen zu genau dieser Frage. Welches konkrete Wort, welche Markierung oder welcher Schritt spricht für die Vermutung, welcher dagegen? Nenne jeweils einen passenden nächsten Satz der Lehrkraft. Was bleibt mehrdeutig, und wie frage ich dann nach?
Ein richtiges Ergebnis allein belegt kein Verständnis.
Schließe mit einem Satz für meine Planung: „Ich möchte prüfen, ob …“. Leite aus fiktiven Antworten keinen gesicherten Förderbedarf ab. Antworte in kurzen Stichpunkten. Fehlen Aufgabe oder beobachtete Lösung, frage danach, statt sie zu erfinden.`,
  antworten: [
    {name:'Claude',modell:'Sonnet 5.5 Medium (Anzeige im Modellwähler)',
      bild:{src:'belege/claude.png',alt:'Originalantwort von Claude: Die vorangestellte 8 wird als Aufgabennummer gelesen; der Chat nennt −15 für den beabsichtigten Term.'},
      zitat:'Zeig mir, wo du startest und was dein Pfeil für die 8 bedeutet.',
      frage:'Eine Geschichte zu −7 − 8 erzählen oder zeichnen und die Lage des Ergebnisses im Verhältnis zu −7 begründen.',
      grundvorstellung:'Zwei tatsächlich verschiedene Wege führen zur 1: Das Kind bildet 8 − 7 oder deutet die Subtraktion fälschlich als −7 + 8. Beides bleibt eine Vermutung.',
      befund:'Im fiktiven Beispiel rechnet ein Kind von der 8 aus, ein anderes startet bei −7 und geht nach rechts. Start und Richtung auseinanderzuhalten macht die Aussagen für die Lehrkraft nutzbar.',
      beleg:'Gesichtete Originalantwort. Der Chat legt seine Lesart der „8.“ als Aufgabennummer offen. Tatsächlich war sie in der Maske als Klassenangabe eingetragen. Das Ergebnis zur intendierten Rechnung stimmt.',
      mathe:'Stimmig: −15. Beide Denkwege ergeben +1.',didaktik:'Stärkste Unterscheidung: Startzahl, Richtung und Erklärung lassen sich am selben Beispiel beobachten.',
      rang:1,urteil:'Unterscheidet 8 − 7 von −7 + 8. Die Lehrkraft hört auf den Startpunkt und lässt die Richtung begründen.',
      grenze:'Eine Zeichnung allein reicht nicht: Das Kind sollte sagen, was sein Pfeil bedeutet.'},
    {name:'Duck.ai',modell:'GPT-6 Luna (Anzeige am Antwortkopf)',
      zitat:'Wie liest und rechnest du −7 − 8, und was bedeutet dabei jedes Minuszeichen?',
      frage:'Den Term laut lesen, den Rechenweg zeigen und die beiden Minuszeichen erklären.',
      grundvorstellung:'Unterscheidet das Kind das Vorzeichen von −7 vom Rechenzeichen für das Subtrahieren? Beide vorgeschlagenen Wege führen über −7 + 8 zur 1.',
      befund:'Die fiktiven Antworten unterscheiden, ob das Kind hinter dem Rechenzeichen eine negative Zahl annimmt oder das Rechenzeichen selbst als Plus liest. Die Richtung der Veränderung wird weniger deutlich.',
      beleg:'Gesichtete Antwort bei Duck.ai; Modellbezeichnung stand direkt am Antwortkopf. Ein Tarifvergleich war nicht Teil des Versuchs.',
      mathe:'Stimmig: −15. Die zwei Hypothesen liegen rechnerisch nahe beieinander.',didaktik:'Kurze, sofort einsetzbare Frage nach beiden Zeichen. Gute Nachfrage danach, welche Zahl hinter dem Rechenzeichen steht.',
      rang:2,urteil:'Die Frage nach beiden Minuszeichen lässt sich sofort stellen. Der Chat hält offen, ob das Kind seinen Weg erst im Gespräch nachträglich erklärt.',
      grenze:'Die Hypothesen münden beide in −7 + 8. Welche Richtung das Kind beim Subtrahieren erwartet, bleibt eher offen.'},
    {name:'Gemini',modell:'Modell nicht ausgewiesen',
      zitat:'Dagegen spricht: Es handelt sich hier um keine Multiplikation.',
      frage:'Von −7 ausgehen und zeigen lassen, wie das Kind zum Ergebnis 1 gekommen ist.',
      grundvorstellung:'Nennt die plausible Bewegung von −7 um acht nach rechts und die Rechnung 8 − 7. Die Frage zielt auf den gedanklichen Weg.',
      befund:'Beide fiktiven Antworten können eine Bewegung nach rechts erklären. Der Hinweis auf die fehlende Multiplikation ist keine Beobachtung am Kind und widerlegt die Vermutung nicht.',
      beleg:'Gesichtete Originalantwort im Gemini-Tab. Das Zitat stammt aus der Auswertung, nicht von einem Kind.',
      mathe:'Intendierter Term; plausible Wege zu +1. Keine Multiplikation ist kein Gegenbeleg: Auch a − (−b) = a + b.',didaktik:'Die offene Frage ist brauchbar. Bei den fiktiven Antworten fehlt ein beobachtbares Gegenbeispiel zur gewählten Vermutung.',
      rang:3,urteil:'Lässt das Kind seinen Weg von −7 aus zeigen. Die Spur zum Denken des Kindes ist stärker als die nachfolgende Auswertung.',
      grenze:'„Keine Multiplikation“ beschreibt den Term, nicht das Verständnis des Kindes.'},
    {name:'ChatGPT',modell:'Modell nicht ausgewiesen',
      zitat:'Beobachtung: Notiert ist die Rechnung 8 − 7 − 8 = 1.',
      frage:'Bei 8 − 7 − 8 die einzelnen Rechenschritte erklären lassen.',
      grundvorstellung:'Untersucht, ob das Kind nach 8 − 7 = 1 aufhört, obwohl noch eine weitere Subtraktion folgt.',
      befund:'An der anders gelesenen Aufgabe wäre das Abbrechen nach dem ersten Schritt gut beobachtbar. Über das Verständnis der Startzahl −7 erfahren wir so nichts.',
      beleg:'Gesichtete Originalantwort. Im Eingabetext waren der Anfang einschließlich „8. -7-8=1“ und der Beginn der Anforderungen lesbar; das Promptende war in der Ansicht verkürzt.',
      mathe:'Anderer Term, korrekt gerechnet: 8 − 7 − 8 = −7.',didaktik:'Für den anders verstandenen Term nachvollziehbar. Bezogen auf die beabsichtigte Aufgabe lässt sich damit die Vorstellung zu −7 als Startzahl nicht prüfen.',
      rang:null,urteil:'Außer Konkurrenz: Für den anders gelesenen Term ist die Frage nach dem ausgelassenen zweiten Schritt sinnvoll.',grenze:'Keine Aussage über die Diagnosequalität bei eindeutiger Eingabe.'},
    {name:'Perplexity',modell:'Modell nicht ausgewiesen',
      bild:{src:'belege/perplexity.png',alt:'Originalantwort von Perplexity: Die einleitende 8 ist Teil des Terms 8 − 7 − 8. So deutet der Chat die 1 als Zwischenergebnis.'},
      zitat:'Das Kind rechnet nur 8 − 7 = 1 und lässt das zweite „− 8“ unberücksichtigt.',
      frage:'Das Kind soll für 8 − 7 − 8 sagen, was es zuerst und was es danach rechnet und warum.',
      grundvorstellung:'Deutet die 1 als korrektes Zwischenergebnis einer mehrschrittigen Aufgabe; berücksichtigt, dass ein Erklärungsversuch auch am Ergebnis scheitern kann.',
      befund:'Der vorgeschlagene Dialog prüft die Beachtung des zweiten Rechenschrittes, aber nicht die Bedeutung des Vorzeichens der Startzahl im beabsichtigten Term.',
      beleg:'Gesichtete Originalantwort im Perplexity-Tab mit Webquellen. Die Zahl der Quellen wurde nicht als Qualitätsmerkmal gewertet.',
      mathe:'Anderer Term, korrekt gerechnet: 8 − 7 − 8 = −7.',didaktik:'Würde beim Sichten einer mehrschrittigen Rechnung helfen. Die Frage geht an der Subtraktion ausgehend von −7 vorbei.',
      rang:null,urteil:'Außer Konkurrenz: Auch hier wurde die Eingabe als Aufgabe mit drei Zahlen gelesen.',grenze:'Die Antwort widerlegt keine Kompetenz des Dienstes bei einem klar beschrifteten Term.'}
  ]
};
