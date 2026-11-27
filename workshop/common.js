'use strict';
window.Workshop = {
  async copy(field, statusNode) {
    if (!field || !statusNode) return false;
    if (!field.value.trim()) { statusNode.textContent = 'Das Textfeld ist noch leer.'; return false; }
    try {
      await navigator.clipboard.writeText(field.value);
      statusNode.textContent = 'In die Zwischenablage kopiert.';
      return true;
    } catch {
      field.focus();
      field.select();
      try {
        if (document.execCommand('copy')) {
          statusNode.textContent = 'In die Zwischenablage kopiert.';
          return true;
        }
      } catch { /* Text remains selected for manual copy. */ }
      statusNode.textContent = 'Der Text ist markiert. Bitte über das Auswahlmenü oder mit Strg+C / ⌘C kopieren.';
      return false;
    }
  }
};
