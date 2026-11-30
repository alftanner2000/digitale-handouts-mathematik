'use strict';
// The published pages are plain HTML and work without scripts or external logos.
// Edit this catalogue, then run: node scripts/sync-chat-angebote.cjs --write
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..','workshop');
const quickChats=[
  ['duck','D','Duck.ai','https://duck.ai/'],['gemini','✦','Gemini','https://gemini.google.com/app'],
  ['copilot','Co','Copilot','https://copilot.microsoft.com/'],['mistral','M','Mistral Vibe (Le Chat)','https://chat.mistral.ai/'],
  ['claude','Cl','Claude','https://claude.ai/'],['chatgpt','G','ChatGPT','https://chatgpt.com/'],
  ['perplexity','P','Perplexity','https://www.perplexity.ai/']
];
const groups=[
  ['Kostenlos ohne Konto starten','Diese Gastangebote lassen sich ohne Anmeldung ausprobieren. Bei Suchchats wie Ecosia und Ask Brave können Webquellen Teil der Antwort sein.',[
    ['Lu','Proton Lumo','https://lumo.proton.me/','https://proton.me/de/support/lumo-getting-started'],
    ['Eu','Euria','https://euria.infomaniak.com/','https://news.infomaniak.com/en/euria-sovereign-ai-assistant/'],
    ['Ec','Ecosia KI-Chat','https://www.ecosia.org/ai-chat','https://de.support.ecosia.org/article/1007-ki-suche'],
    ['Br','Ask Brave','https://brave.ai/','https://brave.com/whats-new/ask-brave/'],
    ['Ap','Apertus (Public AI)','https://publicai.co/chat','https://publicai.co/stories/apertus-1-5']]],
  ['Weitere Chats mit Gratis-Einstieg','Bei diesen Diensten können je nach Region und Funktion ein Konto, eine Altersprüfung oder Nutzungslimits hinzukommen.',[
    ['Q','Qwen Chat','https://chat.qwen.ai/','https://qwen.ai/qwenchat'],
    ['Me','Meta AI','https://www.meta.ai/','https://www.meta.com/help/artificial-intelligence/943942350800511/'],
    ['Gx','Grok','https://grok.com/','https://docs.x.ai/grok/overview']]],
  ['Mehrere Modelle in einem Chat','Poe: begrenzte Gratispunkte mit Konto. OpenRouter: mit Konto ausdrücklich ein kostenloses :free-Modell wählen; andere Modelle können kosten.',[
    ['Po','Poe','https://poe.com/','https://help.poe.com/hc/en-us/articles/19944206309524-Poe-FAQs'],
    ['OR','OpenRouter','https://openrouter.ai/chat','https://openrouter.ai/collections/free-models']]],
  ['Für Lehrkräfte mit Schul- oder Landeszugang','AIS.chat (früher telli): Freischaltung über Land bzw. Schule und VIDIS. fobizz: eingeschränkter Basiszugang mit Konto, erweiterte Nutzung je nach Lizenz.',[
    ['Ai','AIS.chat (telli)','https://app.ais-chat.schule/login','https://ais-chat.schule/'],
    ['fo','fobizz','https://app.fobizz.com/tools','https://fobizz.com/de/faq-haeufig-gestellte-fragen/']]],
  ['Mit Abo oder Modellguthaben','Mammouth AI bündelt mehrere Modelle in einem kostenpflichtigen Abo. HuggingChat bietet offene Modelle; die Nutzung hängt vom Inference-Guthaben des Hugging-Face-Kontos ab. Beides ist für die Fortbildung nicht nötig.',[
    ['Ma','Mammouth AI','https://mammouth.ai/app/a/default','https://mammouth.ai/pricing'],
    ['HF','HuggingChat','https://huggingface.co/chat/','https://huggingface.co/docs/inference-providers/main/pricing']]]
];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const external='target="_blank" rel="noopener noreferrer"';
const quickLinks='<div class="chat-links">'+quickChats.map(([style,icon,name,url])=>'<a href="'+escape(url)+'" '+external+'><span class="chat-icon '+style+'" aria-hidden="true">'+escape(icon)+'</span>'+escape(name)+'</a>').join('\n')+'</div>';
function groupsHTML(){return groups.map(([type,note,sites])=>'<div class="zugangsgruppe"><strong>'+escape(type)+'</strong><p>'+escape(note)+'</p><div class="chat-links">'+sites.map(([icon,name,url])=>'<a href="'+escape(url)+'" '+external+'><span class="chat-icon extra" aria-hidden="true">'+escape(icon)+'</span>'+escape(name)+'</a>').join('\n')+'</div></div>').join('\n');}
const sources='<ul>'+groups.flatMap(([, ,sites])=>sites.map(([,name,,source])=>'<li><a href="'+escape(source)+'" '+external+'>'+escape(name)+': Anbieterinformationen</a></li>')).join('\n')+'</ul>';
function fill(html,tag,markup,count){
  const re=new RegExp('<!-- '+tag+':START -->[\\s\\S]*?<!-- '+tag+':ENDE -->','g');
  if([...html.matchAll(re)].length!==count)throw Error('Unerwartete Anzahl an Abschnitten: '+tag);
  return html.replace(re,()=> '<!-- '+tag+':START -->\n'+markup+'\n<!-- '+tag+':ENDE -->');
}
function sync(write=false){
  let ok=true;
  for(const [file,count] of Object.entries({'index.html':1,'material.html':2,'ausblick.html':1,'ki-vergleich.html':1,'ki-chats.html':1})){
    const p=path.join(root,file),current=fs.readFileSync(p,'utf8'),directory=file==='ki-chats.html';
    const more='<details class="chat-mehr"><summary>Weitere KI-Chats anzeigen</summary>'+groupsHTML()+(directory?'':'<p><a href="ki-chats.html#quellen">Anbieterangaben zu Zugang und Kosten</a></p>')+'</details>';
    const example=file==='ki-vergleich.html'
      ? '<p>Zum Ausprobieren: Laden Sie die <a href="gleichheitszeichen-quelle.txt" download>Quellenkarte zum Gleichheitszeichen (.txt)</a> in Ihr Notebook und nutzen Sie den Vergleichsprompt.</p>'
      : '<p>Beispiel: „Wie erklärt mein Text den Tausch eines Zehners gegen zehn Einer? Zeige die Textstelle und schlage eine passende Übung vor.“</p>';
    const notebook='<details class="chat-quellenwahl"><summary>NotebookLM: Mit eigenem Fachmaterial arbeiten und Belegstellen prüfen</summary><p>Auch andere Chats können mit einem Fachtext arbeiten. In NotebookLM wählen Sie aus, welche Quellen für die Antwort zählen. Ein Klick auf einen Beleg führt zur Stelle im Original.</p>'+example+'<p class="chat-quelle"><a href="https://notebooklm.google.com/" '+external+'><span class="chat-icon notebook" aria-hidden="true">N</span>NotebookLM öffnen</a></p></details>';
    const markup=[quickLinks,more,notebook].join('\n');
    let next=fill(current,'CHATLISTE',markup,count);
    if(directory)next=fill(next,'CHATQUELLEN',sources,1);
    if(current!==next){if(write)fs.writeFileSync(p,next);else ok=false;}
  }
  return ok;
}
if(require.main===module&&!sync(process.argv.includes('--write'))){console.error('Chatliste ist nicht synchron. Mit --write aktualisieren.');process.exitCode=1;}
module.exports={groups,sync};
