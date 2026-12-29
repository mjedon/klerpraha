(() => {
  'use strict';
  const {sets,additional,fixPhoto}=window.KlerCollections;
  const byPath=new Map(sets.map(c=>[c.path,c]));
  const products=new Map(window.KlerShop.products.map(p=>[p.slug,p]));
  for(const [id,file] of Object.entries(fixPhoto)) if(products.has(id)) products.get(id).image=file;
  const extra=new Map(additional.map(p=>[p.slug,p]));
  const labels={
    de:{
      all:'KLER Kollektionen',view:'Kollektion entdecken',sale:'Zum Ausstellungsverkauf',recommended:'Empfohlene Kollektionen',
      related:'Auch für andere Räume',show:'Produkte ansehen',gallery:'Bildergalerie',image:'Ansicht',zoom:'Bild vergrößern',previous:'Zurück',next:'Weiter',close:'Schließen',
      products:'Produkte der Kollektion',find:'Produkte durchsuchen',type:'Produktart',allTypes:'Alle Produktarten',sort:'Sortieren',order:'Empfohlen',az:'Name A–Z',za:'Name Z–A',low:'Preis aufsteigend',high:'Preis absteigend',reset:'Zurücksetzen',none:'Keine Produkte gefunden.',
      tour:'Film aus Kollektionsfotos',movie:'Kollektionsfilm',original:'Original bei KLER',watch:'Video auf YouTube',film:'Film ansehen',
      showroom:'Besuchen Sie uns in Průhonice',invite:'Entdecken Sie die Kollektion im Showroom KLER Residenza bei Prag. Unser Team berät Sie persönlich bei der Auswahl der Materialien, Farben und Ausführungen.',visit:'Zum Showroom',contact:'Beratung anfragen',
      specifications:'Produktdetails',shop:'Ausführung und aktuellen Preis bei KLER ansehen',more:'Weitere Inspiration',price:'Preis bei KLER',options:'Ausführungen'
    },
    sk:{
      all:'Kolekcie KLER',view:'Pozrieť kolekciu',sale:'Pozrieť výpredaj',recommended:'Odporúčané kolekcie',
      related:'Aj do ďalších miestností',show:'Zobraziť produkty',gallery:'Fotogaléria',image:'Pohľad',zoom:'Zväčšiť fotografiu',previous:'Predchádzajúca',next:'Nasledujúca',close:'Zavrieť',
      products:'Produkty z kolekcie',find:'Hľadať v produktoch',type:'Typ produktu',allTypes:'Všetky typy',sort:'Zoradiť',order:'Odporúčané',az:'Názov A – Z',za:'Názov Z – A',low:'Cena vzostupne',high:'Cena zostupne',reset:'Obnoviť',none:'Nenašli sa žiadne produkty.',
      tour:'Videoprehliadka z fotografií',movie:'Video z kolekcie',original:'Originál na stránke KLER',watch:'Video na YouTube',film:'Pozrieť video',
      showroom:'Navštívte nás v Průhoniciach',invite:'Prezrite si kolekciu v showroome KLER Residenza v Průhoniciach pri Prahe. S výberom materiálov, farieb a vyhotovení vám radi osobne poradíme.',visit:'Navštíviť showroom',contact:'Kontaktovať poradcu',
      specifications:'Podrobnosti o produkte',shop:'Pozrieť si vyhotovenie a aktuálnu cenu na stránke KLER',more:'Ďalšia inšpirácia',price:'Cena v KLER',options:'Vyhotovenia'
    }
  };
  let lang, t, rooms, home, showroom;
  const e=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link=path=>'?page='+encodeURIComponent(path);
  const room=c=>rooms[c.path.split('/')[1]];
  const count=n=>'<span class="cl-qty">('+n+')</span>';
  const outside=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+e(url)+'">'+e(text)+'</a>';
  const country=url=>url.includes('/pl/')?'PL':'CZ';
  const external=(url,text)=>outside(url,text+' ('+country(url)+')');
  function indexCard(c){
    const detail=byPath.get(c.path);
    return '<p class="cl-teaser">'+e(detail?detail[lang].teaser:c.description)+'</p><span class="cl-action">'+(detail?t.view:t.sale)+'</span>';
  }
  function alt(c,i){
    const theme=c[lang].sections[c.features.indexOf(i)]?.title;
    return c.name+' · '+(theme||room(c))+' · '+t.image+' '+(i+1);
  }
  function img(c,i,first=false){
    return '<img src="'+e(klerAsset(c.images[i]))+'" loading="'+(first?'eager':'lazy')+'" decoding="async"'+(first?' fetchpriority="high"':'')+' alt="'+e(alt(c,i))+'">';
  }
  function picture(c,i,first=false){
    return '<button class="cl-photo'+(c.isolated.includes(i)?' cl-object':'')+'" type="button" data-zoom="'+i+'" aria-label="'+e(t.zoom+' · '+alt(c,i))+'">'+img(c,i,first)+'</button>';
  }
  function trail(c){
    return '<nav class="cl-trail"><a href="'+link(home)+'">'+t.all+'</a><a href="'+link(c.path.split('/').slice(0,2).join('/'))+'">'+e(room(c))+'</a><span aria-current="page">'+e(c.name)+'</span></nav>';
  }
  function hero(c){
    const a=c[lang],n=c.header[0];
    const thumbs=c.header.map((i,k)=>'<button type="button" aria-pressed="'+(k===0)+'" data-hero="'+i+'">'+img(c,i)+'</button>').join('');
    return '<section class="cl-hero"><div class="cl-album"><div class="cl-main">'+picture(c,n,true)+'<button class="cl-count" type="button" data-zoom="'+n+'">'+t.gallery+' '+count(c.images.length)+'</button></div>'+
      (c.header.length>1?'<div class="cl-thumbs">'+thumbs+'</div>':'')+'</div><div class="cl-intro"><p class="cl-kicker">'+e(room(c))+'</p><h1>'+e(c.name)+'</h1><p>'+e(a.intro)+'</p>'+
      '<div class="cl-actions"><a class="cl-button" href="#collection-products">'+t.show+' '+count(c.products.length)+'</a>'+
      (c.films.length?'<a href="#collection-film">'+t.film+'</a>':'')+'</div></div></section>';
  }
  function film(c,f,k){
    const title=(f.tour?t.tour:t.movie)+' · '+c.name;
    return '<figure class="cl-film"'+(k===0?' id="collection-film"':'')+'><video controls playsinline preload="none" aria-label="'+e(title)+'" poster="'+e(klerAsset(f.poster))+'" src="'+e(klerAsset(f.src))+'"></video>'+
      '<figcaption><span>'+e(title)+'</span><span>'+external(c.source,t.original)+(c.youtube&&k===0?outside('https://www.youtube.com/watch?v='+c.youtube,t.watch):'')+'</span></figcaption></figure>';
  }
  function stories(c){
    const a=c[lang];
    const body=a.sections.map((s,k)=>'<section class="cl-row">'+picture(c,c.features[k])+'<div><h2>'+e(s.title)+'</h2><p>'+e(s.body)+'</p></div></section>').join('');
    const gallery=c.images.map((_,i)=>i).filter(i=>!c.header.includes(i)&&!c.features.includes(i));
    return (c.films.length?'<div class="cl-films'+(c.films.length>1?' cl-pair':'')+'">'+c.films.map((f,i)=>film(c,f,i)).join('')+'</div>':'')+
      '<div class="cl-stories">'+body+'</div>'+
      (gallery.length?'<section class="cl-gallery"><h2>'+t.gallery+'</h2><div>'+gallery.map(i=>picture(c,i)).join('')+'</div></section>':'');
  }
  function invite(c){
    const others=sets.filter(s=>s.name===c.name&&c.path!==s.path);
    return (others.length?'<nav class="cl-other"><span>'+t.related+'</span>'+others.map(s=>'<a href="'+link(s.path)+'">'+e(s.name+' · '+room(s))+'</a>').join('')+'</nav>':'')+
      '<section class="cl-invite"><h2>'+t.showroom+'</h2><p>'+t.invite+'</p><div class="cl-actions"><a class="cl-button" href="'+link(showroom)+'">'+t.visit+'</a><a href="'+link('kontakt')+'">'+t.contact+'</a></div></section>';
  }
  function amount(p){
    return p.price?new Intl.NumberFormat(lang==='de'?'de-DE':'sk-SK').format(p.price)+' Kč':t.price;
  }
  function item(slug){
    const p=extra.get(slug);
    return p?{...p,...p[lang],supplement:true}:products.get(slug);
  }
  function card(p){
    if(!p.supplement)return window.KlerShop.productCard(p);
    const url='?product='+encodeURIComponent(p.slug);
    return '<article class="ks-card"><div class="ks-card-img"><a href="'+url+'" tabindex="-1" aria-hidden="true"><img src="'+e(klerAsset(p.image))+'" alt="" width="1000" height="750" loading="lazy"></a></div>'+
      '<a class="ks-card-title" href="'+url+'">'+e(p.title)+'</a><p class="ks-card-description">'+e((p.details||[]).slice(0,2).map(d=>d[1]).join(' · '))+'</p><div class="ks-price">'+amount(p)+'</div><small class="ks-low"></small></article>';
  }
  function catalogue(c){
    const items=c.products.map(item);
    const kinds=Array.from(new Set(items.map(p=>p.kind||p.title.split(/ (?:Alf|K[Ll][Ee][Rr]|Sedit|Bontempi)/)[0]))).sort((a,b)=>a.localeCompare(b,lang));
    return '<section id="collection-products" class="cl-products ks"><h2>'+t.products+' '+e(c.name)+' <span aria-live="polite" data-count>'+count(items.length)+'</span></h2>'+
      (items.length>1?'<form class="cl-filters"><input type="search" aria-label="'+t.find+'" placeholder="'+t.find+'">'+
      (kinds.length>1?'<select aria-label="'+t.type+'" name="kind"><option value="">'+t.allTypes+'</option>'+kinds.map(k=>'<option>'+e(k)+'</option>').join('')+'</select>':'')+
      '<select aria-label="'+t.sort+'" name="sort">'+[t.order,t.az,t.za,t.low,t.high].map((s,k)=>'<option value="'+k+'">'+s+'</option>').join('')+'</select><button type="reset">'+t.reset+'</button></form>':'')+
      '<div class="ks-grid">'+items.map(card).join('')+'</div></section>';
  }
  function detail(c){
    return '<article class="cl-wrap">'+trail(c)+hero(c)+stories(c)+invite(c)+catalogue(c)+
      '<nav class="cl-back"><a href="'+link(home)+'">'+t.all+'</a>'+external(c.source,t.original)+'</nav></article>';
  }
  function reverse(slug){
    const entries=sets.filter(c=>c.products.includes(slug));
    return entries.length?'<nav class="cl-return"><a href="'+link(home)+'">'+t.all+'</a>'+entries.map(c=>'<a href="'+link(c.path)+'#collection-products">'+e(c.name+' · '+room(c))+'</a>').join('')+'</nav>':'';
  }
  function more(slug){
    if(!extra.has(slug))return '';
    const p=item(slug),c=sets[p.collection],label=e(p.title);
    return '<article class="cl-wrap cl-supplement">'+reverse(slug)+'<div class="cl-hero"><img class="cl-pack" src="'+e(klerAsset(p.image))+'" alt="'+label+'"><div class="cl-intro"><h1>'+label+'</h1><p>'+e(p.description)+'</p><strong>'+amount(p)+'</strong><div class="cl-actions">'+external(p.url,t.shop)+'<a href="?page=kontakt">'+t.contact+'</a></div></div></div>'+
      '<section class="cl-specs"><h2>'+t.specifications+'</h2><dl>'+(p.details||[]).map(([k,v])=>'<div><dt>'+e(k)+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl></section>'+
      '<a class="cl-featured" href="'+link(c.path)+'">'+img(c,c.header[0])+'<span>'+e(c.name)+' · '+t.view+'</span></a></article>';
  }
  function install(pages,config){
    ({lang,rooms,home,showroom}=config);
    t=labels[lang];
    Object.assign(window.KlerEditions,{reverse,more});
    for(const c of sets){
      pages[c.path]={title:c.name+' · '+room(c),html:()=>detail(c)};
    }
    pages[home].title=t.all;
  }
  function mount(main,path){
    const c=byPath.get(path);
    if(!c)return;
    const root=main.querySelector('.cl-wrap');
    if(!root)return;
    const form=root.querySelector('.cl-filters');
    if(form){
      const normalize=x=>String(x).toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      function draw(){
        const term=normalize(form.querySelector('input').value.trim()),type=form.elements.kind?.value;
        const sort=Number(form.elements.sort.value);
        const result=c.products.map(item).filter(p=>(!type||type===(p.kind||p.title.split(/ (?:Alf|K[Ll][Ee][Rr]|Sedit|Bontempi)/)[0]))&&normalize([p.title,p.kind,p.sku,p.brand,...(p.features||[])].join(' ')).includes(term));
        if(sort===1||sort===2)result.sort((a,b)=>(sort===1?1:-1)*a.title.localeCompare(b.title,lang));
        if(sort===3||sort===4)result.sort((a,b)=>a.price&&b.price?(sort===3?1:-1)*(a.price-b.price):Number(!a.price)-Number(!b.price));
        root.querySelector('.ks-grid').innerHTML=result.length?result.map(card).join(''):'<p>'+t.none+'</p>';
        root.querySelector('[data-count]').innerHTML=count(result.length);
      }
      form.addEventListener('submit',ev=>{ev.preventDefault();draw()});
      form.addEventListener('input',draw);
      form.addEventListener('reset',()=>queueMicrotask(draw));
    }
    const lead=root.querySelector('.cl-main .cl-photo');
    function change(i){
      lead.innerHTML=img(c,i,true);
      lead.dataset.zoom=i;
      lead.setAttribute('aria-label',t.zoom+' · '+alt(c,i));
      root.querySelector('.cl-count').dataset.zoom=i;
      for(const b of root.querySelectorAll('[data-hero]'))b.setAttribute('aria-pressed',String(Number(b.dataset.hero)===i));
    }
    root.addEventListener('click',ev=>{
      const b=ev.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-hero'))change(Number(b.dataset.hero));
      if(b.hasAttribute('data-zoom'))zoom(c,Number(b.dataset.zoom));
    });
    swipe(lead,dir=>{
      const pos=c.header.indexOf(Number(lead.dataset.zoom));
      change(c.header[(pos+dir+c.header.length)%c.header.length]);
      root.querySelector('[data-hero][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
    });
    for(const video of root.querySelectorAll('video'))video.addEventListener('play',()=>{
      for(const other of root.querySelectorAll('video'))if(other!==video)other.pause();
    });
  }
  function swipe(el,move){
    let x,y;
    el.addEventListener('touchstart',ev=>{x=ev.touches[0].clientX;y=ev.touches[0].clientY},{passive:true});
    el.addEventListener('touchend',ev=>{
      const dx=ev.changedTouches[0].clientX-x,dy=ev.changedTouches[0].clientY-y;
      if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))move(dx<0?1:-1);
    },{passive:true});
  }
  function zoom(c,i){
    const d=document.createElement('dialog');
    d.className='cl-dialog';
    d.setAttribute('aria-label',t.gallery+' · '+c.name);
    d.innerHTML='<header><span>'+e(c.name)+'</span><button type="button" autofocus data-close>'+t.close+' ×</button></header><div></div><footer><button type="button" data-prev>'+t.previous+'</button><output aria-live="polite"></output><button type="button" data-next>'+t.next+'</button></footer>';
    function show(direction){
      i=(i+c.images.length+direction)%c.images.length;
      d.querySelector('div').innerHTML=img(c,i,true);
      d.querySelector('output').textContent=(i+1)+' / '+c.images.length;
    }
    d.addEventListener('close',()=>d.remove());
    d.addEventListener('click',ev=>{if(ev.target===d||ev.target.closest('[data-close]'))d.close()});
    d.querySelector('[data-next]').onclick=()=>show(1);
    d.querySelector('[data-prev]').onclick=()=>show(-1);
    d.addEventListener('keydown',ev=>{if(ev.key==='ArrowRight')show(1);if(ev.key==='ArrowLeft')show(-1)});
    swipe(d,show);
    document.body.append(d);
    show(0);
    d.showModal();
  }
  window.KlerEditions={install,mount,indexCard};
})();
