(() => { // runs before the next paint, so nothing flashes unstyled
  const fix = r => { if (r.nodeType !== 1) return; for (const e of [r, ...r.querySelectorAll('[data-css]')]) if (e.dataset.css) { e.style.cssText = e.dataset.css; e.removeAttribute('data-css'); } };
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(fix))).observe(document.documentElement, { childList: true, subtree: true });
})();
