import { readFile, writeFile } from 'node:fs/promises';

// Static home only. Keep Next's inline flight data, metadata and other pages intact.
const file = new URL('../out/index.html', import.meta.url);
const html = await readFile(file, 'utf8');
const scripts = [];
const page = html.replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g, (tag) => {
  if (!tag.includes('/_next/static/chunks/') || !tag.includes(' async=')) return tag;
  scripts.push(tag);
  return '';
});
if (!scripts.some((tag) => tag.includes('id="_R_"')) || !page.includes('</body>')) {
  console.warn('Formato da exportação alterado. Mantido o carregamento padrão do Next.');
} else {
  const bootstrap = `<template id="page-runtime">${scripts.join('')}</template>
<script>
(() => {
  const template = document.getElementById('page-runtime');
  function start() {
    if (!template.isConnected) return;
    template.remove();
    for (const original of template.content.querySelectorAll('script')) {
      const script = document.createElement('script');
      for (const attr of original.attributes) script.setAttribute(attr.name, attr.value);
      document.head.append(script);
    }
  }
  // Preserve an early conversion click until the React handler is attached.
  let pending;
  function capture(event) {
    const button = event.target.closest?.('[data-project-cta]');
    if (!button) return;
    event.stopPropagation();
    pending = button;
    start();
  }
  document.addEventListener('click', capture, true);
  window.addEventListener('project-ready', () => {
    document.removeEventListener('click', capture, true);
    pending?.click();
  }, { once: true });
  requestAnimationFrame(() => requestAnimationFrame(start));
  setTimeout(start, 250);
})();
</script>`;
  await writeFile(
    file,
    page.replace('</body>', () => bootstrap + '</body>'),
  );
}
