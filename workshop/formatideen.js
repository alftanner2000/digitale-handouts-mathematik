'use strict';
for (const format of [...window.HANDOUT_FORMATS, ...window.HANDOUT_EXTRAS]) {
  const entry = document.createElement('details');
  const add = (tag, text) => {
    const node = document.createElement(tag); node.textContent = text; entry.append(node); return node;
  };
  add('summary', format.title);
  add('p', format.purpose);
  const field = add('textarea', format.prompt);
  field.rows = 7; field.setAttribute('aria-label', 'Prompt bearbeiten: ' + format.title);
  const button = add('button', 'Prompt kopieren');
  button.type = 'button'; button.className = 'secondary';
  const status = add('p', ''); status.setAttribute('role', 'status');
  button.addEventListener('click', () => window.Workshop.copy(field, status));
  document.getElementById('formate').append(entry);
}
