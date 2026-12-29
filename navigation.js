(() => {
  const header = document.querySelector('.kn-header');
  if (!header) return;
  const triggers = Array.from(header.querySelectorAll('[data-kn-open]'));
  const desktop = window.matchMedia('(min-width: 1200px)');
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let opened;
  let hoverOpened = false;
  function closePanel(restore = false) {
    if (!opened) return;
    const trigger = opened;
    opened = null;
    hoverOpened = false;
    document.getElementById(trigger.getAttribute('aria-controls')).hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore) trigger.focus();
  }
  function openPanel(trigger, viaHover = false) {
    if (opened === trigger) return;
    closePanel();
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!panel) return;
    opened = trigger;
    hoverOpened = viaHover;
    trigger.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
  }
  for (const trigger of triggers) {
    trigger.addEventListener('click', () => {
      if (trigger === opened && !hoverOpened) closePanel();
      else {
        openPanel(trigger);
        hoverOpened = false;
      }
    });
    trigger.addEventListener('pointerenter', () => {
      if (desktop.matches && hover.matches && trigger.dataset.knOpen !== 'mobile') openPanel(trigger, true);
    });
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      openPanel(trigger);
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      panel.querySelector('a,button,summary')?.focus();
    });
  }
  header.querySelectorAll('.kn-main-nav>a,.kn-tools>a').forEach(link => link.addEventListener('pointerenter', () => {
    if (desktop.matches && hover.matches) closePanel();
  }));
  header.addEventListener('pointerleave', () => {
    if (desktop.matches && hover.matches && opened && !document.getElementById(opened.getAttribute('aria-controls')).contains(document.activeElement)) closePanel();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closePanel();
    else if (event.target.closest('[data-kn-close]')) closePanel(true);
  });
  document.addEventListener('focusin', event => {
    if (opened && !header.contains(event.target)) closePanel();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && opened) {
      event.preventDefault();
      closePanel(true);
    }
  });
  desktop.addEventListener('change', () => closePanel());
  const scrollState = () => header.classList.toggle('kn-scrolled', window.scrollY > 50);
  window.addEventListener('scroll', scrollState, {passive: true});
  scrollState();
  const footerMedia = window.matchMedia('(max-width: 1023px)');
  document.querySelectorAll('.kn-footer-cols>div').forEach((group, index) => {
    const title = group.querySelector('h2');
    const links = Array.from(group.querySelectorAll('a'));
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = title.textContent;
    const items = document.createElement('div');
    items.id = 'kn-footer-list-' + index;
    control.setAttribute('aria-controls', items.id);
    title.replaceChildren(control);
    items.append(...links);
    group.append(items);
    function state() {
      const open = !footerMedia.matches;
      items.classList.toggle('kn-footer-shut', !open);
      control.setAttribute('aria-expanded', String(open));
      control.disabled = open;
    }
    control.addEventListener('click', () => {
      const open = items.classList.contains('kn-footer-shut');
      items.classList.toggle('kn-footer-shut', !open);
      control.setAttribute('aria-expanded', String(open));
    });
    footerMedia.addEventListener('change', state);
    state();
  });
})();

(() => {
  const box = document.querySelector('.kn-minicart');
  if (!box) return;
  const heading = box.querySelector('.kn-cart-heading');
  const note = box.querySelector('.kn-cart-note');
  const link = box.querySelector('.kn-cart-link');
  function showCount(count) {
    heading.textContent = count ? 'Ihr Warenkorb' : 'Ihr Warenkorb ist leer';
    note.textContent = count ? count + ' Artikel im Warenkorb.' : 'Suchen Sie nach Ideen? Entdecken Sie unsere Auswahl.';
    link.textContent = count ? 'Warenkorb ansehen' : 'Angebote entdecken';
    link.href = count ? '?cart=1' : '?page=akce';
  }
  window.addEventListener('kler:basket', event => showCount(event.detail.count));
  showCount(Number(document.querySelector('[data-kn-cart-count]')?.textContent) || 0);
})();
