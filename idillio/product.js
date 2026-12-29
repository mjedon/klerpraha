(() => {
  "use strict";
  const {story,gallery,layouts,left,right}=window.KlerIdillio;
  const asset = id => klerAsset("idillio/"+id+".jpg");
  const showroom = "?page=showroom%2Fprodejna-kler-residenza-pruhonice";
  const isFabric = id => ["105-12","104-04","106-15"].includes(id);
  const isPlan = id => ["105-11","104-03","103-03","106-14"].includes(id);
  const isDrawing = id => isPlan(id) || id==="module" || id==="serienblatt";
  const names = {
    "105-01":"Ecksofa mit Chaiselongue links","105r-01":"Ecksofa mit Chaiselongue rechts",
    "105-02":"Linke Ausführung im Wohnraum","105r-02":"Rechte Ausführung im Wohnraum",
    "105-03":"Rückenpolster und Lendenkissen","105r-03":"Rückenpolster und Lendenkissen",
    "105-04":"Seitenansicht der Armlehne","105r-04":"Seitenansicht der Armlehne",
    "105-05":"Polsterung der Armlehne","105r-05":"Polsterung der Armlehne",
    "105-06":"Lederkeder am Bezug","105-07":"Detail des Fußes","105-08":"Stützrolle am Rückenkissen",
    "105-09":"Rückenkissen mit Stützrolle unten","105-10":"Rückenkissen mit Stützrolle oben",
    "module":"Modulübersicht Idillio W202","serienblatt":"Modulübersicht Idillio W202",
    "hero-image":"Idillio im Wohnraum","amaral-56":"Stoffmuster Amaral 56"
  };
  function prepare(goods,index) {
    const source=index.get(left);
    if(!source)return;
    const other={...source,slug:right,url:source.url+"?barva=bila-amaral-56&material=tkanina&nazev-calouneni=amaral&varianta-rohu=pravy"};
    index.set(right,other); goods.push(other);
    const records=window.KlerDetails;
    records[right]={...records[left],sku:"W202_15NL_X90K_15N0_15N0_15NWP_AMARAL_56_2166",specs:{...records[left].specs}};
    for(const [slug,layout] of Object.entries(layouts)){
      const p=index.get(slug),record=records[slug];
      if(!p||!record)continue;
      p.story=story[new URL(p.url).pathname.split("/p/")[1]];
      p.pics=gallery[layout];p.image=asset(p.pics[0]);
      p.diagram=p.pics.find(isPlan);
      p.moduleSheet=p.diagram?"serienblatt":"module";
      const specs=record.specs;
      if(layout==="97")record.sku="W202_15NL_15N0_SZ10_15NWP_SILEA_01_2470";
      if(layout==="100")record.sku="W202_15NL_SZ10_15NWP_SILEA_01_2470";
      if(specs.Farbe==="Weiß")specs.Bezug="Amaral 56";
      if(specs.Farbe==="Grau")specs.Bezug="Silea 01";
      if(specs.Farbe==="Beige")specs.Bezug="Urbino 02";
      if(slug===left||slug===right){
        p.corner=slug===right?"Rechts":"Links";
        Object.assign(specs,{Kategorie:"Ecksofa",Eckausrichtung:p.corner,Module:"5",Keder:"Weißes Leder",Untergestell:"Acrylfüße und schwarz pulverbeschichtete Metallfüße",Lendenkissen:"4",Polsterung:"Schaumstoffe, weiche Fasern und Federn"});
      }
    }
  }
  const chevron = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m8 3 9 9-9 9"/></svg>';
  const magnify = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7M10 6v8M6 10h8"/></svg>';
  const leftPlan = '<svg aria-hidden="true" viewBox="0 0 50 28" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1 1h48v12H13v13H1zM1 13h12V1m12 0v12M37 1v12"/></svg>';
  const goButtons='<button class="id-arrow id-prev" type="button" aria-label="Vorheriges Bild" data-shift="-1">'+chevron+'</button><button class="id-arrow id-next" type="button" aria-label="Nächstes Bild" data-shift="1">'+chevron+'</button>';
  function label(img,n){
    return isPlan(img)?"Maßzeichnung beider Ausrichtungen":isFabric(img)?"Auswahl an Bezugsstoffen und Leder":names[img]||"Idillio W202 · Ansicht "+(n+1);
  }
  function frame(img,n,thumb=false){
    return '<span class="id-frame"><img width="1088" height="'+(isDrawing(img)&&!isPlan(img)?699:img.startsWith('slider-')?523:816)+'" src="'+asset(img)+'" alt="'+(thumb?'':label(img,n))+'" '+(n>1&&thumb?'loading="lazy" ':'')+'decoding="async">'+
      (isFabric(img)?'<span class="id-fabric"><span>Große Auswahl an</span><em>Leder und Stoffen</em><span>im Showroom von<br>KLER RESIDENZA</span></span>':'')+'</span>';
  }
  function picturesFor(p){
    const render=p.album?.frame||frame,caption=p.album?.label||label;
    return '<section class="id-gallery" aria-label="Produktgalerie" tabindex="0"><div class="id-thumbs" aria-label="Vorschaubilder">'+
      p.pics.map((img,i)=>'<button type="button" data-pic="'+i+'" aria-pressed="'+(i===0)+'" aria-label="Bild '+(i+1)+' von '+p.pics.length+' – '+caption(img,i)+'">'+render(img,i,true)+'</button>').join("")+
      '</div><div class="id-stage"><button type="button" class="id-enlarge" aria-label="Produktbild vergrößern" data-enlarge><span data-large>'+render(p.pics[0],0)+'</span><span class="id-zoom-icon">'+magnify+'</span></button>'+(p.pics.length>1?goButtons:'')+'<span class="id-count" aria-live="polite">1 / '+p.pics.length+'</span>'+(p.album?'<div class="fm-caption" data-caption>'+p.album.caption(p.pics[0])+'</div>':'')+'</div></section>';
  }
  function detail(p,helpers){
    const {e,q,kz,buttonFav,variantsMenu,specificationTable,goods,crumb}=helpers;
    const a=p.facets;
    const format=text=>e(text).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
    const heading=crumb(p.title,[q("category",p.slug.startsWith("trimistna")?"pohovky-a-gauce":"rohove-sedacky"),p.slug.startsWith("trimistna")?"Sofas":"Ecksofas"]);
    const pictures=picturesFor(p);
    const orientation=p.corner?'<fieldset class="id-layout"><legend>Chaiselongue</legend><div>'+[[left,"Links"],[right,"Rechts"]].map(([key,v])=>'<a href="'+e(q("product",key))+'" '+(key===p.slug?'aria-current="page"':'')+'>'+v+leftPlan+'</a>').join("")+'</div></fieldset>':variantsMenu(p);
    const fabric='<a class="id-upholstery" href="#material"><span>Bezug <strong>'+e(a.Bezug||a.Material)+' · '+e(a.Farbe)+'</strong></span>'+(a.Bezug==="Amaral 56"?'<img alt="Stoffmuster Amaral 56" src="'+asset("amaral-56")+'">':'')+chevron+'</a>';
    const summary='<section class="ks-summary id-summary"><div class="id-title"><h1>'+e(p.title)+'</h1>'+buttonFav(p)+'</div><small>Artikelnr. '+e(p.sku)+'</small>'+
      '<p class="ks-description">'+e(p.description)+'</p><a class="id-more" href="#beschreibung">Mehr erfahren</a>'+orientation+fabric+
      '<div class="ks-keydata"><span>'+e([a.Länge||a.Breite,a.Tiefe,a.Höhe].filter(Boolean).map(s=>s.replace(/ cm$/,"")).join(" × "))+' cm</span><a class="ks-textlink" href="#produktdetails">Alle Produktdetails</a></div>'+
      '<div class="ks-detail-price ks-price'+(p.previousPrice>p.price?' sale':'')+'">'+kz(p.price)+(p.previousPrice>p.price?' <del>'+kz(p.previousPrice)+'</del>':'')+'</div>'+
      '<div class="ks-actions"><button type="button" class="ks-primary" data-ks-add="'+e(p.slug)+'">In den Warenkorb</button></div>'+
      '<a class="id-showroom" href="'+showroom+'">Showroom finden</a>'+
      '<a class="id-contact" href="?page=kontakt">Beratung und Stoffmuster anfragen</a>'+
      '<a class="id-source" href="'+e(p.url)+'" hreflang="cs">Aktuellen Preis bei KLER prüfen (CZ)</a></section>';
    const subnav='<nav class="id-nav" aria-label="Auf dieser Produktseite"><a href="#kaufen">Kaufen</a><a href="#beschreibung">Produkt entdecken</a><a href="#produktdetails">Produktdetails</a><a href="#zeichnungen">Zeichnungen</a><a href="#material">Materialien</a><a href="#kollektion">Kollektion ansehen</a><a href="#zubehoer">Zubehör</a></nav>';
    const copy='<section class="id-copy" id="beschreibung"><h2>Beschreibung</h2><div id="id-text" class="id-text">'+p.story.paragraphs.map(t=>'<p>'+format(t)+'</p>').join("")+
      '<h3>Besondere Merkmale</h3><ul>'+p.story.highlights.map(t=>'<li>'+format(t)+'</li>').join("")+'</ul><h3>Hinweise</h3>'+p.story.notes.map(t=>'<p>'+format(t)+'</p>').join("")+
      '</div><button class="id-reveal" type="button" aria-expanded="false" aria-controls="id-text">Beschreibung anzeigen</button></section>';
    const accordion=(id,title,content)=>'<details id="'+id+'" class="id-fold"><summary>'+title+chevron+'</summary><div class="id-content">'+content+'</div></details>';
    const drawing=(img,caption)=>'<figure><button class="id-print" type="button" data-art="'+img+'" aria-label="'+caption+' vergrößern"><img src="'+asset(img)+'" alt="'+caption+'" loading="lazy">'+magnify+'</button><figcaption><a href="'+asset(img)+'" download="KLER-Idillio-W202-'+img+'.jpg">'+caption+' herunterladen (JPG)</a></figcaption></figure>';
    const specs=specificationTable(p).replace('id="produktdetails"','id="id-table"');
    const data=accordion("produktdetails","Produktdetails",specs)+
      accordion("zeichnungen","Technische Zeichnungen",'<div class="id-drawings">'+(p.diagram?drawing(p.diagram,'Maßzeichnung für beide Ausrichtungen'):'')+drawing(p.moduleSheet,'Modulübersicht der Serie')+'</div>')+
      accordion("lieferung","Zahlung und Lieferung",'<p>Bei KLER Residenza in Tschechien können Sie per Überweisung, online über PayU oder bei Lieferung bezahlen. Die verfügbaren Zahlungsarten sehen Sie im Bestellvorgang bei KLER.</p><p>Die angegebene Lieferbereitschaft umfasst die Vorbereitung bis zum Versand. Die Transportzeit kommt hinzu. Bitte prüfen Sie vor der Anlieferung die Breite von Türen und Treppenhaus sowie die Abmessungen des Aufzugs.</p><a href="?page=zpusob-platby">Zahlungsarten</a> · <a href="?page=dodacil-huty-a-dodani">Versand und Lieferzeit</a>')+
      accordion("planung","Einrichtungsberatung bei KLER Residenza",'<p>Welche Anordnung passt in Ihren Wohnraum? Bringen Sie einen Grundriss oder die Maße Ihres Zimmers zum Beratungstermin mit. Gemeinsam mit KLER Residenza können Sie die Anordnung der Module, Bezüge und Farben planen. Vereinbaren Sie vorab einen Termin, damit sich die Einrichtungsberater Zeit für Ihren Entwurf nehmen können.</p><a href="?page=navrh-interieru">Zur Einrichtungsplanung</a>')+
      accordion("garantie","Garantie",'<p>KLER Residenza gibt für dieses Möbel in Tschechien eine Garantie von 24 Monaten ab dem Kaufdatum an. Die genauen Bedingungen erhalten Sie beim Kauf.</p><a href="?page=zaruka">Garantiebedingungen ansehen</a>')+
      accordion("hersteller","Sicherheit und Dokumente",'<h3>Hersteller</h3><p>KLER S.A.<br>ul. Piastowska 39b, 46-380 Dobrodzień, Polen</p><a href="'+e(p.url)+'" hreflang="cs">Herstellerangaben und Dokumente bei KLER (CZ)</a>');
    const links=(id,title,list,href,action)=>'<section id="'+id+'" class="id-related"><h2>'+title+'</h2><div class="id-related-grid">'+list.map(x=>'<a href="'+e(q("product",x.slug))+'"><img loading="lazy" src="'+e(klerAsset(x.image))+'" alt=""><strong>'+e(x.title)+'</strong><span>'+e(x.story?[x.facets.Länge||x.facets.Breite,x.facets.Tiefe].join(" × ").replace(" cm × "," × ")+" · "+x.facets.Farbe:x.facets.Farbe||x.facets.Material||"")+'</span></a>').join("")+'</div><a class="id-reveal" href="'+href+'">'+action+'</a></section>';
    const options=goods.filter(x=>x.story&&!x.corner&&x.slug!==p.slug);
    const family=[options.find(x=>layouts[x.slug]==='104'),options.find(x=>layouts[x.slug]==='99'),options.find(x=>layouts[x.slug]==='97'),options.find(x=>layouts[x.slug]==='106'),...options];
    if(!p.corner) family.unshift(goods.find(x=>x.slug===left));
    const extras=["dekoracni-polstare","konferencni-a-odkladaci-stolky","koberce","stojaci-lampy"].map(cat=>goods.find(x=>x.image&&x.image.startsWith('catalog-photos/')&&x.categories.includes(cat))).filter(Boolean);
    const material='<section class="id-material" id="material"><div><h2>Stoffe und Leder</h2><p>'+ (a.Bezug==="Amaral 56"?'Beim weißen Stoff Amaral 56 zeichnet sich der Keder aus Glattleder dezent an den Polsterkanten ab.':a.Bezug==="Silea 01"?'Beim grauen Silea 01 hebt sich die Einfassung aus braunem Leder vom Stoff ab.':'Urbino 02 ist ein heller, beigefarbener Bezugsstoff.')+' Vergleichen Sie die Stoffmuster bei Tageslicht mit Ihrem Boden, Ihren Vorhängen und den übrigen Möbeln.</p><a href="?page=kontakt">Stoffmuster anfragen</a></div><div class="id-swatches">'+frame(p.pics.find(isFabric)||'105-12',0)+'</div></section>';
    const inspiration='<section class="id-editorial" aria-label="Idillio im Wohnraum"><img src="'+asset("hero-image")+'" alt="KLER Idillio im Wohnraum" width="1456" height="660" loading="lazy"><div class="id-interiors">'+["slider-1","slider-2","slider-3"].map((im,i)=>'<button type="button" data-art="'+im+'" aria-label="Raumansicht '+(i+1)+' vergrößern"><img src="'+asset(im)+'" width="1456" height="700" alt="Einrichtungsbeispiel Idillio '+(i+1)+'" loading="lazy"></button>').join("")+'</div></section>';
    return heading+'<div class="id-top" id="kaufen">'+pictures+summary+'</div>'+subnav+'<div class="id-body">'+copy+data+'</div>'+inspiration+material+
      links("kollektion","Die Kollektion Idillio",[...new Set(family.filter(Boolean))].slice(0,4),"?q=Idillio","Alle Idillio-Modelle")+
      links("zubehoer","Passendes Zubehör",extras,"?category=dekorace-a-doplnky","Weiteres Zubehör");
  }
  function mount(el,p){
    const render=p.album?.frame||frame,caption=p.album?.label||label;
    const gallery=el.querySelector(".id-gallery");
    const text=el.querySelector(".id-text"),reveal=el.querySelector(".id-reveal");
    const thumbs=[...el.querySelectorAll("[data-pic]")];
    let position=0,viewer;
    const unavailable=new Set();
    function slideCount(i){
      return (i+1-[...unavailable].filter(j=>j<i).length)+' / '+(p.pics.length-unavailable.size);
    }
    function onMediaError(ev){
      const img=ev.target;
      if(!img.dataset?.stOrigin || img.dataset.stFallback)return;
      const i=p.pics.indexOf(img.dataset.stOrigin);
      if(i<0 || unavailable.has(i))return;
      // The local cover and second view remain available if a supplier image goes offline.
      unavailable.add(i);
      thumbs[i].hidden=true;
      thumbs.forEach((b,j)=>{
        if(!b.hidden)b.setAttribute('aria-label','Bild '+slideCount(j)+' – '+caption(p.pics[j],j));
      });
      if(position===i)change(position+1,viewer);
      else {
        gallery.querySelector('.id-count').textContent=slideCount(position);
        if(viewer)viewer.querySelector('.id-count').textContent=slideCount(position);
      }
    }
    const put=(root,i)=>{
      root.querySelector("[data-large]").innerHTML=render(p.pics[i],i);
      const cap=root.querySelector("[data-caption]");
      if(cap&&p.album)cap.innerHTML=p.album.caption(p.pics[i]);
      root.querySelector(".id-count").textContent=slideCount(i);
    };
    function change(next,box){
      const dir=next<position?-1:1;
      position=(next+p.pics.length)%p.pics.length;
      while(unavailable.has(position))position=(position+dir+p.pics.length)%p.pics.length;
      put(gallery,position);
      if(box){
        const zoom=box.querySelector(".id-zoom");
        zoom.classList.remove("id-magnified");zoom.setAttribute("aria-pressed","false");
        put(box,position);
      }
      thumbs.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===position)));
      const b=thumbs[position],list=b.parentElement;
      if(typeof list.scrollTo==="function")list.scrollTo({top:b.offsetTop+(b.offsetHeight-list.clientHeight)/2,left:b.offsetLeft+(b.offsetWidth-list.clientWidth)/2,behavior:"instant"});
    }
    function controls(root,box){
      if(p.seating&&p.album)root.addEventListener("error",onMediaError,true);
      const step=dir=>change(position+dir,box);
      root.querySelectorAll("[data-shift]").forEach(b=>b.onclick=()=>step(Number(b.dataset.shift)));
      root.addEventListener("keydown",ev=>{
        if(ev.key==="ArrowRight"||ev.key==="ArrowLeft"){ev.preventDefault();step(ev.key==="ArrowRight"?1:-1)}
        if(ev.key==="Home"||ev.key==="End"){ev.preventDefault();change(ev.key==="Home"?0:p.pics.length-1,box)}
      });
      const stage=root.querySelector("[data-large]");
      let touch;
      stage.addEventListener("touchstart",ev=>{touch=ev.touches.length===1?ev.touches[0]:null},{passive:true});
      stage.addEventListener("touchend",ev=>{
        if(!touch || (box && box.querySelector('.id-magnified')))return;
        const dx=ev.changedTouches[0].clientX-touch.clientX,dy=ev.changedTouches[0].clientY-touch.clientY;
        if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){if(ev.cancelable)ev.preventDefault();step(dx<0?1:-1)}
        touch=null;
      },{passive:false});
    }
    function openViewer(single){
      const d=document.createElement("dialog");
      d.className="id-lightbox";
      d.setAttribute("aria-label",single?caption(single,0):"Fotogalerie "+p.title);
      d.innerHTML='<button autofocus class="id-close" aria-label="Schließen" type="button">×</button><button class="id-zoom" type="button" aria-label="Zoom umschalten" aria-pressed="false"><span data-large>'+render(single||p.pics[position],position)+'</span></button>'+(single?'':goButtons+'<span class="id-count" aria-live="polite">'+slideCount(position)+'</span>');
      if(p.album){
        d.classList.add("fm-viewer");
        const cap=document.createElement("div");
        cap.className="fm-caption";cap.dataset.caption="";
        cap.innerHTML=p.album.caption(single||p.pics[position]);d.append(cap);
      }
      d.querySelector(".id-close").onclick=()=>d.close();
      d.addEventListener("close",()=>{if(viewer===d)viewer=null;document.documentElement.classList.remove("id-locked");d.remove()});
      d.addEventListener("click",ev=>{if(ev.target===d)d.close()});
      const zoom=d.querySelector(".id-zoom");
      zoom.onclick=()=>{const enlarged=zoom.classList.toggle("id-magnified");zoom.setAttribute("aria-pressed",String(enlarged));if(enlarged){zoom.scrollTop=(zoom.scrollHeight-zoom.clientHeight)/2;zoom.scrollLeft=(zoom.scrollWidth-zoom.clientWidth)/2}};
      if(!single){viewer=d;controls(d,d);}
      document.body.append(d);
      d.showModal();document.documentElement.classList.add("id-locked");
    }
    controls(gallery);
    thumbs.forEach((b,i)=>b.onclick=()=>change(i));
    gallery.querySelector("[data-enlarge]").onclick=()=>openViewer();
    el.querySelectorAll("[data-art]").forEach(b=>b.onclick=()=>openViewer(b.dataset.art));
    reveal.onclick=()=>{
      const expanded=text.classList.toggle("is-expanded");
      reveal.setAttribute("aria-expanded",String(expanded));
      reveal.textContent=expanded?"Beschreibung ausblenden":"Beschreibung anzeigen";
      if(!expanded)el.querySelector("#beschreibung").scrollIntoView?.({block:"start"});
    };
    if(p.album){
      el.querySelectorAll('a[href="#beschreibung"]').forEach(link=>link.addEventListener("click",()=>{
        if(!text.classList.contains("is-expanded"))reveal.click();
      }));
      if(location.hash==="#beschreibung"&&!text.classList.contains("is-expanded"))reveal.click();
      el.querySelectorAll('a[href="#zeichnungen"]').forEach(link=>link.addEventListener("click",()=>{
        const section=el.querySelector("#zeichnungen");if(section)section.open=true;
      }));
    }
    function openDetails(){
      const details=el.querySelector("#produktdetails");details.open=true;
    }
    el.querySelector('a[href="#produktdetails"]').onclick=openDetails;
    if(["#produktdetails","#zeichnungen","#beschreibung","#material","#kollektion","#zubehoer","#kaufen"].includes(location.hash)){
      const dest=el.querySelector(location.hash);
      if(!dest)return;
      if(dest.tagName==="DETAILS")dest.open=true;
      requestAnimationFrame(()=>dest.scrollIntoView?.({block:"start"}));
    }
  }
  window.KlerShowcase={prepare,detail,mount,picturesFor,chevron,magnify,showroom};
})();

