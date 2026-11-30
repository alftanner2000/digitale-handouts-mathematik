'use strict';

(function () {
  const button = document.getElementById('vergleichKopieren');
  const field = document.getElementById('vergleichPrompt');
  const status = document.getElementById('kopierStand');
  button.hidden = false;
  button.addEventListener('click', () => window.Workshop.copy(field, status));
  const printArea = document.getElementById('kartendruck');
  const sets = [...document.querySelectorAll('details.probe')];
  for (const set of sets) {
    const printButton = document.createElement('button');
    printButton.type = 'button';
    printButton.className = 'secondary';
    printButton.textContent = 'Kinderkarten drucken / als PDF sichern';
    set.append(printButton);
    printButton.addEventListener('click', () => {
      const title = document.createElement('h1');
      const instruction = document.createElement('p');
      title.textContent = 'Sortierspiel: Stimmt das Gleichheitszeichen?';
      instruction.textContent = 'Schneide die vier Karten aus. Sortiere sie: wahr oder falsch? Wähle eine Karte und erkläre mit Worten oder einem Bild, wie du entschieden hast.';
      printArea.replaceChildren(title, instruction, set.querySelector('.spielkarten').cloneNode(true));
      document.body.classList.add('nur-karten');
      try { window.print(); } catch { document.body.classList.remove('nur-karten'); }
    });
  }
  window.addEventListener('afterprint', () => document.body.classList.remove('nur-karten'));
  function showLinkedSet() {
    const target = sets.find(set => '#' + set.id === window.location.hash);
    if (target) target.open = true;
  }
  showLinkedSet();
  window.addEventListener('hashchange', showLinkedSet);
})();
