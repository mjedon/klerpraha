(() => {
  const params = new URLSearchParams(location.search);
  const home = document.querySelector('#kler-home');
  const view = document.querySelector('#view-root');
  const shop = window.KlerShop;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const shopRequest = ['q','shop','category','room','product','wishlist','cart'].some(key => params.has(key));
  const page = params.get('page');
  if (page || shopRequest) {
    home.hidden = true;
    if (page) {
      // The editorial module renders into #main-content before this script runs.
      if (window.KlerInfoPaths && !window.KlerInfoPaths.includes(page)) {
        const heading = document.createElement('h1');
        heading.textContent = 'Seite nicht gefunden';
        const link = document.createElement('a');
        link.href = '/de/';
        link.textContent = 'Zur Startseite';
        view.replaceChildren(heading, link);
        view.classList.add('not-found');
      }
    } else {
      shop.render(view, params);
    }
    const heading = view.querySelector('h1');
    if (heading) document.title = heading.textContent.trim() + ' | KLER';
  } else {
    shop.home(document.querySelector('#home-products'));
    const rail = document.querySelector('#room-rail');
    const arrows = Array.from(document.querySelectorAll('.rail-arrows button'));
    const syncArrows = () => {
      arrows[0].disabled = rail.scrollLeft <= 2;
      arrows[1].disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
    };
    rail.addEventListener('scroll',syncArrows,{passive:true});
    window.addEventListener('resize',syncArrows,{passive:true});
    arrows.forEach(button => button.addEventListener('click',() => {
      const first = rail.querySelector('a');
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      rail.scrollBy({left:Number(button.dataset.step) * (first.getBoundingClientRect().width + gap),behavior:reduced.matches?'auto':'smooth'});
    }));
    syncArrows();
    const inView = new Set();
    function syncVideo(video) {
      if (!reduced.matches && inView.has(video) && !document.hidden && !video.closest('[hidden]')) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
    const videos = Array.from(home.querySelectorAll('video[data-play]'));
    const portrait = window.matchMedia('(max-width: 650px)');
    for (const video of videos) {
      if (!video.dataset.mobilePoster) continue;
      const desktopPoster = video.getAttribute('poster');
      const setPoster = () => { video.poster = portrait.matches ? video.dataset.mobilePoster : desktopPoster; };
      setPoster();
      portrait.addEventListener('change',setPoster);
    }
    const visibleVideos = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) inView.add(entry.target); else inView.delete(entry.target);
        syncVideo(entry.target);
      });
    },{threshold:.1});
    videos.forEach(video => visibleVideos.observe(video));
    document.addEventListener('visibilitychange',() => videos.forEach(syncVideo));
    reduced.addEventListener('change',() => videos.forEach(syncVideo));
    home.querySelectorAll('[data-carousel]').forEach(carousel => {
      const items=Array.from(carousel.querySelectorAll('.campaign-slide'));
      const buttons=Array.from(carousel.querySelectorAll('.slide-bars button'));
      let current=0, timer=null, isVisible=false, isFocused=false, manual=false;
      function next(index) {
        current=(index+items.length)%items.length;
        items.forEach((item,i) => {
          item.hidden=i!==current;
          const state=i===current;
          state?buttons[i].setAttribute('aria-current','true'):buttons[i].removeAttribute('aria-current');
          const video=item.querySelector('video');
          if (video) syncVideo(video);
        });
      }
      function schedule() {
        clearInterval(timer);
        if (!reduced.matches && isVisible && !document.hidden && !isFocused && !manual) {
          timer=setInterval(()=>next(current+1),6500);
        }
      }
      function choose(index){manual=true;next(index);schedule();}
      buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
      let touchStart=0;
      carousel.addEventListener('touchstart',event=>{touchStart=event.changedTouches[0].clientX;},{passive:true});
      carousel.addEventListener('touchend',event=>{
        const moved=event.changedTouches[0].clientX-touchStart;
        if(Math.abs(moved)>65) choose(current+(moved<0?1:-1));
      },{passive:true});
      carousel.addEventListener('focusin',()=>{isFocused=true;schedule();});
      carousel.addEventListener('focusout',event=>{isFocused=carousel.contains(event.relatedTarget);schedule();});
      document.addEventListener('visibilitychange',schedule);
      reduced.addEventListener('change',schedule);
      new IntersectionObserver(entries=>{isVisible=entries[0].isIntersecting;schedule();},{threshold:.2}).observe(carousel);
    });
  }
  const support=document.querySelector('.support'), toggle=support.querySelector('.support-toggle'), close=support.querySelector('.support-close'), card=support.querySelector('.support-card');
  function setSupport(open) {
    card.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(open) close.focus(); else toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click',()=>setSupport(card.hidden));
  close.addEventListener('click',()=>setSupport(false));
  support.addEventListener('keydown',event=>{if(event.key==='Escape'&&!card.hidden)setSupport(false);});
})();
