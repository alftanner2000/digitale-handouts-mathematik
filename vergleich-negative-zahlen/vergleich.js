'use strict';
(() => {
  const d = document, data = window.DiagnoseVergleich || {};
  const list = (Array.isArray(data.antworten) ? data.antworten : []).filter(a=>a && a.name);
  const text = v => typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '';
  const el = (tag, cls, value) => {
    const node=d.createElement(tag); if (cls) node.className=cls; if (text(value)) node.textContent=text(value); return node;
  };
  const by = id => d.getElementById(id);
  const show = (node,value) => {if(node && text(value)){node.textContent=text(value);node.hidden=false;}};
  const put = (parent,tag,cls,value) => {if(text(value))parent.append(el(tag,cls,value));};
  const imagePath = v => {
    const src=text(typeof v==='object' && v ? v.src : v);
    return /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_ÄÖÜäöüß .\/-]+\.(?:png|webp|jpe?g)$/i.test(src)?src:'';
  };
  const hasEvidence = a => !!(text(a.zitat)||text(a.beleg)||imagePath(a.bild));
  const rank = v => {
    const match=/^(?:Platz\s+|Stufe\s+)?([1-9]\d*)(?:\.|\.\s*Platz)?$/i.exec(text(v));
    return match ? Number(match[1]) : null;
  };
  function respondent(a){return [text(a.name),text(a.modell)].filter(Boolean).join(' · ');}
  function dateDE(v){
    const s=text(v),m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    return m ? m[3]+'.'+m[2]+'.'+m[1] : s;
  }
  for(const node of d.querySelectorAll('[data-datum]'))if(text(data.datum))show(node,'Stand: '+dateDE(data.datum));
  for(const node of d.querySelectorAll('[data-hinweis]'))show(node,data.teilnehmerHinweis);
  for(const button of d.querySelectorAll('.drucken')){button.hidden=false;button.addEventListener('click',()=>window.print());}
  function addImage(container,a){
    const src=imagePath(a.bild); if(!src)return;
    const figure=el('figure'), image=el('img');
    image.alt=text(a.bild?.alt)||'Originalausschnitt der Antwort von '+respondent(a);
    image.loading='lazy'; image.src=src; figure.append(image);container.append(figure);
  }
  function addCard(a,i){
    const card=el('article','karte');
    card.id='antwort-'+(i+1);
    card.append(el('h3','',a.name));
    put(card,'p','quelle',a.modell);
    if(text(a.zitat)){
      card.append(el('p','typ','Wörtlicher Ausschnitt'),el('blockquote','quote',a.zitat));
    }
    if(text(a.frage))card.append(el('p','typ','Prüffrage · inhaltlich zusammengefasst'),el('p','notiz',a.frage));
    const rows=[['Vermutete Grundlage',a.grundvorstellung],['Auswertung der Kinderantwort',a.befund],['Nachweis',a.beleg]];
    if(rows.some(([,v])=>text(v))||imagePath(a.bild)){
      const details=el('details'),dl=el('dl');
      details.append(el('summary','','Einordnung und Beleg ansehen'));
      for(const [label,v] of rows)if(text(v))dl.append(el('dt','',label),el('dd','notiz',v));
      details.append(dl);addImage(details,a);card.append(details);
    }
    return card;
  }
  if(d.body.dataset.seite==='antworten'){
    if(text(data.prompt)){by('prompt-block').hidden=false;by('prompt').textContent=text(data.prompt);}
    const originals=list.map((a,i)=>({a,i})).filter(({a})=>hasEvidence(a));
    if(originals.length){by('leer').hidden=true;for(const {a,i} of originals)by('antworten').append(addCard(a,i));}
    return;
  }
  const rated=list.map((a,i)=>({a,i})).filter(({a})=>hasEvidence(a)&&(text(a.mathe)||text(a.didaktik)));
  if(rated.length){
    by('leer').hidden=true;
    const table=el('table','tabelle'),thead=el('thead'),titles=el('tr'),tbody=el('tbody');
    for(const label of ['Antwort','Mathematische Richtigkeit','Nutzen fürs Diagnosegespräch']){
      const h=el('th','',label);h.scope='col';titles.append(h);
    }
    thead.append(titles);table.append(thead,tbody);
    for(const {a,i} of rated){
      const row=el('tr'),header=el('th'),link=el('a','',respondent(a));header.scope='row';link.href='index.html#antwort-'+(i+1);header.append(link);row.append(header);
      for(const [label,v] of [['Mathematik',a.mathe],['Didaktik',a.didaktik]]){
        const cell=el('td','notiz',text(v)||'Nicht beurteilt.');cell.dataset.titel=label;row.append(cell);
      }
      tbody.append(row);
    }
    by('bewertung').append(table);
  }
  const ranked=rated.filter(({a})=>rank(a.rang)!==null).sort((a,b)=>rank(a.a.rang)-rank(b.a.rang));
  if(ranked.length<2){
    by('ranking').append(el('p','leer','Keine Rangfolge: Für einen Vergleich fehlen mindestens zwei belegte und entsprechend bewertete Antworten.'));
    return;
  }
  const places=el('ol','plaetze');
  for(const {a} of ranked){
    const item=el('li'),content=el('div');item.value=rank(a.rang);
    item.append(el('strong','platz','Platz '+rank(a.rang)),content);content.append(el('b','',respondent(a)));
    put(content,'p','notiz',a.urteil);
    if(text(a.grenze)){const p=el('p','grenze');p.append(el('b','','Grenze: '),d.createTextNode(text(a.grenze)));content.append(p);}
    places.append(item);
  }
  by('ranking').append(places);
})();
