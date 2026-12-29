// The first deferred script shares the release version with both catalogues.
const klerAsset = (() => {
  const version = new URL(document.currentScript.src).searchParams.get('v');
  return path => {
    if (!version || !path || !/^[a-z0-9_/-]+[.](?:avif|webp|jpe?g|png|svg|mp4|webm)$/i.test(path) || path.startsWith('//')) return path;
    return (path.startsWith('/') ? path : '/' + path) + '?v=' + encodeURIComponent(version);
  };
})();

(() => {
  const links = document.querySelectorAll('a[data-local-language]');
  function update() {
    for (const link of links) {
      const path = link.hreflang === 'sk' ? '/sk/' : '/de/';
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
