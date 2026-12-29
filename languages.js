(() => {
  const links = document.querySelectorAll('a[data-local-language]');
  function update() {
    for (const link of links) {
      const path = link.hreflang === 'sk' ? 'slovensky.html' : './';
      link.href = path + location.search + location.hash;
    }
  }
  update();
  window.addEventListener('popstate', update);
  window.addEventListener('hashchange', update);
  window.addEventListener('pageshow', update);
  for (const link of links) {
    for (const event of ['focus','pointerenter','pointerdown','click','contextmenu']) {
      link.addEventListener(event, update);
    }
  }
})();
