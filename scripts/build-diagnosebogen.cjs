'use strict';
const {readFileSync,writeFileSync}=require('node:fs');
const path=require('node:path');
const data=require('../workshop/diagnose-vorlagen.js');
const root=path.resolve(__dirname,'..');
const cases=[
  ['brueche','Brüche','Klasse 6/7','½ + ⅓','Wie viel ist ½ + ⅓? '],
  ['buendeln','Zehner und Einer','Klasse 3','52 − 28','Rechne 52 − 28. '],
  ['zehn','Über die Zehn','Klasse 1/2','8 + 7','Wie viel ist 8 + 7? '],
  ['gleich','Gleichheitszeichen','Klasse 3/4','7 + 5 = □ + 4','7 + 5 = □ + 4. ']
];
const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function renderCase([id,title,grade,term,prefix]){
  const c=data[id];
  if(!c.task.startsWith(prefix))throw Error('Auftrag geändert: '+id);
  const instruction=c.task.slice(prefix.length);
  const examples=c.paths.map(([answer,clue,question,signal],i)=>
    `<details class="branch"><summary>Fiktive Kinderantwort ${i+1} zeigen</summary>
    <div class="detail-body"><blockquote>${esc(answer)}</blockquote><p><strong>Was ist zu beobachten?</strong> ${esc(clue)}</p>
    <details><summary>Passende Rückfrage zeigen</summary><div class="detail-body"><p class="question">${esc(question)}</p><p><strong>Worauf achten?</strong> ${esc(signal)}</p></div></details></div></details>`
  ).join('\n');
  return `<section class="case" id="${id}" aria-labelledby="title-${id}">
  <div class="task">
    <p class="eyebrow">${esc(grade)} · ${esc(title)}</p>
    <h2 class="term" id="title-${id}" tabindex="-1">${esc(term)}</h2>
    <p class="instruction">${esc(instruction)}</p>
    <details class="work"><summary>Eigenen Weg notieren oder zeichnen</summary>
      <div class="detail-body"><label for="work-${id}">Mein Rechenweg</label><textarea rows="3" id="work-${id}" autocomplete="off" placeholder="Ich habe …"></textarea>
      <div class="drawing" hidden><p>Zeichenfläche für Stift, Finger oder Maus</p><svg class="pad" aria-label="Freiwillige Skizze; alternativ den Rechenweg im Textfeld beschreiben" viewBox="0 0 640 160" preserveAspectRatio="none"></svg><button type="button" class="undo" disabled>Letzten Strich zurücknehmen</button></div></div>
    </details>
  </div>
  <details class="guide"><summary>Gesprächshilfe für die Lehrkraft öffnen</summary>
    <div class="detail-body"><p class="eyebrow">Beobachtungsfrage</p><p class="goal">${esc(c.goal)}</p>
    <p>Erst zuhören. Öffnen Sie dann die fiktive Antwort, die zum gehörten Rechenweg passt.</p>
    ${examples}
    <p><strong>Keine Antwort passt?</strong> „Zeig mir, wie du angefangen hast.“ Eine einzelne Antwort ist noch keine Diagnose.</p>
    <details><summary>Lösung und möglichen Förderimpuls zeigen</summary><div class="detail-body"><p><strong>Lösung:</strong> ${esc(c.solution)}</p><p><strong>Möglicher nächster Schritt:</strong> ${esc(c.next)}</p></div></details>
    </div>
  </details>
  <div class="print-lines" aria-hidden="true">Mein Rechenweg:</div>
</section>`;
}
const template=readFileSync(path.join(__dirname,'diagnosebogen.template.html'),'utf8');
const html=template.replace('<!-- CASE-LINKS -->',cases.map(([id,title,,term])=>`<a href="#${id}">${esc(title)}: ${esc(term)}</a>`).join('\n')).replace('<!-- CASES -->',cases.map(renderCase).join('\n'));
const output=path.join(root,'workshop','diagnosebogen.html');
if(process.argv.includes('--check')){if(readFileSync(output,'utf8')!==html)throw Error('HTML bitte mit node scripts/build-diagnosebogen.cjs aktualisieren.');}
else writeFileSync(output,html,'utf8');
