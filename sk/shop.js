(() => {
  "use strict";
  const featured = window.KlerShopProducts;
  const rooms = { "obyvaci-pokoj": "Obývačka", jidelna: "Jedáleň", loznice: "Spálňa", "kancelar-a-pracovna": "Kancelária a pracovňa", "zahrada-a-terasa": "Záhrada a terasa", predsin: "Chodba a predsieň" };
  const directories = window.KlerCategoryPages || {};
  function normalizedUrl(url) {
    const value = new URL(url, "https://www.kler.eu");
    value.searchParams.sort();
    return value.href;
  }
  function variantKey(text) {
    let n=2166136261;
    for(const c of text) n=Math.imul(n ^ c.charCodeAt(0),16777619);
    return (n>>>0).toString(36);
  }
  const goods = [...new Map([...featured, ...(window.KlerMoreProducts || [])].map(p => [p.slug, p])).values()];
  const index = new Map(goods.map(p => [p.slug,p]));
  const bySource = new Map(goods.map(p => [normalizedUrl(p.url),p]));
  const pageItems = {};
  for(const [key,section] of Object.entries(directories)){
    const [category,tag] = key.split("/mistnost_");
    const list = [];
    for(const item of section.products || []){
      if(!item.url || !item.title) continue;
      const canonical = normalizedUrl(item.url);
      let product = bySource.get(canonical);
      if(!product){
        const path = new URL(canonical).pathname.split("/p/")[1];
        if(!path)continue;
        const id = index.has(path) || new URL(canonical).search ? path+"~"+variantKey(canonical) : path;
        const image = item.image && !item.image.startsWith("data:") ? item.image : "";
        product={...item, slug:id, image, kind:section.title, brand:"", categories:[category], room:tag||"", features:[]};
        goods.push(product);index.set(id,product);bySource.set(canonical,product);
      }
      if(!product.image && item.image && !item.image.startsWith("data:")) product.image=item.image;
      if(!product.categories.includes(category))product.categories.push(category);
      if(tag){
        product.otherRooms=product.otherRooms || [];
        if(!product.otherRooms.includes(tag))product.otherRooms.push(tag);
        if(!product.room)product.room=tag;
      }
      if(!list.includes(product))list.push(product);
    }
    pageItems[key]=list;
  }
  const hasPrice = value => Number.isFinite(value) && value > 0;
  const roomCategories = {
    "obyvaci-pokoj": ["sedacky","pohovky-a-gauce","rohove-sedacky","kresla","sedaci-soupravy","taburety-a-podnozky","tv-nabytek","tv-stolky"],
    "loznice": ["postele-matrace-a-nocni-stolky","postele","boxspringove-postele","calounene-postele","matrace-a-rosty","nocni-stolky","povleceni"],
    "jidelna": ["stoly","zidle"],
    "kancelar-a-pracovna": ["kancelarsky-nabytek","psaci-stoly"],
    "zahrada-a-terasa": ["zahradni-nabytek","zahradni-pohovky","zahradni-sety","zahradni-zidle-kresla-a-taburety","zahradni-lehatka-a-lenosky","zahradni-stoly-a-stolky","venkovni-koberce-a-rohoze","venkovni-polstare-a-prehozy","venkovni-kvetinace-obaly-a-stojany-na-kvetiny","venkovni-osvetleni-a-lucerny","slunecniky","zahradni-dekorace-a-doplnky"],
    "predsin": ["skrine-a-predsine"]
  };
  const showcase=window.KlerShowcase;
  showcase?.prepare(goods,index);
  const variations = new Map();
  for(const p of goods){
    for(const [room,categories] of Object.entries(roomCategories)){
      if(!p.categories?.some(c=>categories.includes(c)))continue;
      p.otherRooms=p.otherRooms||[];
      if(!p.otherRooms.includes(room))p.otherRooms.push(room);
      if(!p.room)p.room=room;
    }
    const u=new URL(p.url);
    const record=window.KlerDetails?.[p.slug];
    if(record){
      p.title=record.title;
      p.brand=record.brand;
      p.sku=record.sku||p.sku;
      p.facets=record.specs;
      p.description=window.KlerDescriptions?.[u.pathname.split("/p/")[1]] || p.description;
      p.features=Object.entries(p.facets).map(([label,v])=>label+": "+v);
    }else p.facets={};
    const furniture=window.KlerFurniture?.cards[p.slug];
    if(furniture){
      p.furniture=furniture;
      p.image=furniture.media[0][0];
      if(furniture.article)p.sku=furniture.article;
      const scene=furniture.media.find(([,kind])=>kind==="scene");
      if(scene&&!p.roomImage)p.roomImage=scene[0];
    }
    const group=variations.get(u.pathname)||[]; group.push(p);variations.set(u.pathname,group);
  }
  const seatingCatalog=window.KlerSeating;
  seatingCatalog?.install({goods,index,pageItems,variations,directories});
  window.KlerSK.localize(goods,directories);
  const kz = n => hasPrice(n) ? new Intl.NumberFormat("sk-SK", {maximumFractionDigits:0}).format(n) + " Kč" : "Cena v KLER";
  const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const q = (name,val) => "?" + new URLSearchParams({[name]:val});
  const read = (key, fallback) => {try {return JSON.parse(localStorage.getItem("klerde-"+key)) ?? fallback;} catch {return fallback;}};
  const validBag = bag => Object.fromEntries(Object.entries(bag && typeof bag === "object" ? bag : {}).filter(([id,n]) => index.has(id) && !index.get(id).unavailable && hasPrice(index.get(id).price) && Number.isInteger(n) && n > 0 && n < 100));
  let bag = validBag(read("warenkorb", {}));
  let saved = new Set([].concat(read("wunschliste", [])).filter(id => index.has(id)));
  let live;
  function notify(message) {
    if (!live) {
      live = document.createElement("div");
      live.className = "ks-alert";
      live.setAttribute("role", "status");
      document.body.append(live);
    }
    live.textContent = message;
    clearTimeout(notify.timeout);
    notify.timeout = setTimeout(() => {live.textContent = "";}, 2600);
  }
  function save() {
    try {
      localStorage.setItem("klerde-warenkorb", JSON.stringify(bag));
      localStorage.setItem("klerde-wunschliste", JSON.stringify([...saved]));
    } catch {}
    document.querySelectorAll("[data-shop-count=cart],[data-kn-cart-count]").forEach(el => {el.textContent = Object.values(bag).reduce((a,b) => a+b, 0) || "";});
    document.querySelectorAll("[data-shop-count=wishlist]").forEach(el => {el.textContent = saved.size || "";});
    window.dispatchEvent(new CustomEvent("kler:basket", {detail:{count:Object.values(bag).reduce((a,b)=>a+b,0), favorites:saved.size}}));
  }
  const glyph = shape => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shape + '</svg>';
  const heart = glyph('<path d="M12 20.5 3.8 12.7C-1 7.7 5.7.7 12 7c6.3-6.3 13 .7 8.2 5.7Z"/>');
  const prev = glyph('<path d="m15 4-8 8 8 8"/>');
  const next = glyph('<path d="m9 4 8 8-8 8"/>');
  const trash = glyph('<path d="M3.5 6.5h17M9 6.5V4h6v2.5m-10 0 1.2 14h11.6l1.2-14M10 10v7m4-7v7"/>');
  function buttonFav(p) {
    return '<button class="ks-save" type="button" aria-pressed="'+saved.has(p.slug)+'" aria-label="'+e(p.title)+(saved.has(p.slug)?' – odstrániť z obľúbených':' – pridať medzi obľúbené')+'" data-ks-save="'+e(p.slug)+'">'+heart+'</button>';
  }
  function productCard(p, short=false) {
    const href=q("product",p.slug);
    const photo = p.image ? '<div class="ks-card-img"><a href="'+e(href)+'" tabindex="-1" aria-hidden="true"><img src="'+e(klerAsset(p.image))+'" alt="" loading="lazy" decoding="async" width="1088" height="816"></a></div>' : '';
    const hover = p.roomImage ? '<a href="'+e(href)+'" class="ks-card-scene" tabindex="-1" aria-hidden="true"><img src="'+e(klerAsset(p.roomImage))+'" alt="" loading="lazy" decoding="async"></a>' : '';
    return '<article class="ks-card'+(p.image?'':' ks-text-only')+'">'+photo+hover+buttonFav(p)+'<a class="ks-card-title" href="'+e(href)+'">'+e(p.title)+'</a>'+(short?'':'<p class="ks-card-description">'+e(brief(p))+'</p>'+(p.seating&&p.optionCount>1?'<a class="st-option-count" href="'+e(href)+'">'+p.optionCount+window.KlerSK.count(p.optionCount," variant"," varianty"," variantov")+'</a>':''))+(p.seating&&p.unavailable?'<span class="sf-stock">Momentálne nedostupné</span>':'')+'<div class="ks-price'+((hasPrice(p.price)&&hasPrice(p.previousPrice)&&p.previousPrice>p.price)?' sale':'')+'">'+kz(p.price)+((hasPrice(p.price)&&hasPrice(p.previousPrice)&&p.previousPrice>p.price)?' <del>'+kz(p.previousPrice)+'</del>':'')+'</div><small class="ks-low">'+(p.minPrice?'Najnižšia cena za posledných 30 dní: '+kz(p.minPrice):'')+'</small></article>';
  }
  function home(el) {
    el.classList.add("ks");
    el.innerHTML = '<section class="ks-home"><h2>Objavte svoj štýl</h2><div class="ks-home-sub"><a href="?shop=all">Zobraziť viac produktov</a><div class="ks-arrows"><button type="button" aria-label="Predchádzajúce produkty" data-ks-slide="-1">'+prev+'</button><button type="button" aria-label="Ďalšie produkty" data-ks-slide="1">'+next+'</button></div></div><div class="ks-rail" tabindex="0" aria-label="Odporúčané produkty">'+featured.map(p=>productCard(p,true)).join("")+'</div></section>';
    const rail=el.querySelector(".ks-rail");
    const arrows=el.querySelectorAll("[data-ks-slide]");
    function update(){
      arrows[0].disabled=rail.scrollLeft<2;
      arrows[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
    }
    arrows.forEach(btn=>btn.addEventListener("click",()=>{
      const card=rail.firstElementChild;
      const gap=parseFloat(getComputedStyle(rail).columnGap)||0;
      const width=card.getBoundingClientRect().width+gap;
      rail.scrollBy({left:Number(btn.dataset.ksSlide)*width*Math.max(1,Math.floor(rail.clientWidth/width)),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    }));
    rail.addEventListener("scroll",update,{passive:true});
    requestAnimationFrame(update);
    if ("ResizeObserver" in window) new ResizeObserver(update).observe(rail);
  }
  function crumb(label, parent) {
    return '<nav class="ks-crumb" aria-label="Navigačná cesta"><a href="slovensky.html">Domov</a> <span>/</span> '+(parent?'<a href="'+e(parent[0])+'">'+e(parent[1])+'</a> <span>/</span> ':'')+'<span>'+e(label)+'</span></nav>';
  }
  function collectionLink(item){
    return '<a href="'+e(item[0])+'" class="ks-chip">'+e(item[1])+'</a>';
  }
  function variantsMenu(p) {
    if(p.seating)return seatingCatalog.variantMenu(p,e,kz);
    const group=variations.get(new URL(p.url).pathname) || [];
    if(group.length<2)return "";
    const keys=["Farbe","Farbcode","Sitzfarbe","Rahmenfarbe","Plattenfarbe","Bezug","Material","Maße","Liegefläche","Fotoformat","Höhe","Breite","Eckausrichtung","Motiv","Ausführung","Türen","Schubladen","Lichtquellen","Spiegel","Untergestell","Zusammenstellung","Lattenrost enthalten","Matratze enthalten","Bettkasten","Elektrische Relaxfunktion"];
    const different=keys.filter(k=>new Set(group.map(v=>v.facets[k]||"")).size>1);
    const labels=group.map((v,i)=>{
      const fields=different.flatMap(k=>{
        const value=v.facets[k];
        if(!value)return [];
        if(value==="Áno" || value==="Nie")return [window.KlerSK.label(k)+": "+value];
        if(["Höhe","Breite","Spiegel","Farbcode"].includes(k))return [window.KlerSK.label(k)+" "+value];
        if(k==="Lichtquellen")return ["Svetelné zdroje: "+value];
        if(k==="Türen")return ["Počet dverí: "+value];
        if(k==="Schubladen")return ["Počet zásuviek: "+value];
        return [value];
      });
      return "Variant "+(i+1)+(fields.length?" · "+fields.join(" · "):v.furniture?" · "+brief(v):"");
    });
    return '<label class="ks-variant">Vybrať variant<select data-ks-variant>'+group.map((v,i)=>'<option value="'+e(v.slug)+'" '+(p.slug===v.slug?'selected':'')+'>'+e(labels[i])+'</option>').join("")+'</select></label>';
  }
  const measurementKeys = ["Liegefläche","Maße","Fotoformat","Grundfläche","Breite","Höhe","Länge","Tiefe","Durchmesser","Länge ausgezogen","Sitzhöhe","Sitztiefe","Sitztiefe der Chaiselongue","Maximale Sitzhöhe","Bodenfreiheit","Liegefläche (Breite)","Liegefläche (Länge)","Matratzenhöhe","Einzelmaße","Volumen","Gewicht","Einzelgewichte"];
  const finishKeys = ["Material","Farbe","Bezug","Farbcode","Bezugsvariante","Sitzmaterial","Sitzfarbe","Gestellmaterial","Gestellfarbe","Rahmenfarbe","Plattenmaterial","Plattenfarbe","Griffmaterial","Grifffarbe","Front","Frontfarbe","Korpus","Korpusfarbe","Platte","Oberfläche","Holzart","Gewebe","Füllung","Motiv","Technik","Bodenmaterial","Tuchfarbe","Stofffarbe","Schirmfarbe innen","Schirmfarbe außen","Matratzenkern","Matratzenbezug"];
  function brief(p) {
    if(p.seating){
      const a=p.facets;
      const span=a.Maße||[a.Breite||a.Länge,a.Tiefe].filter(Boolean).map(t=>t.replace(/ cm$/,"")).join(" × ");
      const size=span&&!/[a-zA-Z:]/.test(span)?span+" cm":a.Maße;
      return [a.Material,a.Farbe||a.Sitzfarbe,a.Eckausrichtung,a.Zusammenstellung,size].filter(Boolean).join(" · ");
    }
    const a=p.facets;
    const size=a.Liegefläche||a.Fotoformat||a.Maße||(p.story && a.Tiefe && (a.Länge||a.Breite) ? (a.Länge||a.Breite).replace(/ cm$/,"")+" × "+a.Tiefe : "")||
      ["Breite","Höhe","Durchmesser","Länge"].filter(k=>a[k]&&a[k].length<20).slice(0,1).map(k=>(k==="Durchmesser"?"Ø":window.KlerSK.label(k))+" "+a[k])[0];
    const parts=[a.Material||a.Plattenmaterial||a.Bezug||a.Gestellmaterial||a.Gewebe, a.Farbe||a.Sitzfarbe||a.Plattenfarbe||a.Rahmenfarbe, size].filter(Boolean);
    if(p.corner)parts.push(p.corner);
    return parts.length?parts.join(" · "):a.Zusammenstellung||a.Motiv||a.Produkttyp||a.Stauraum||p.description?.split(/(?<=[.!?])\s/)[0]||"";
  }
  function specificationTable(p) {
    const a=p.facets;
    const general=["Ausführung","Eckausrichtung","Zusammenstellung","Funktionen","Ausstattung","Lieferumfang","Lichtquellen","Leuchtmitteltyp","Leuchtmittel enthalten"];
    const rest=Object.keys(a).filter(k=>!measurementKeys.includes(k)&&!finishKeys.includes(k)&&!general.includes(k)&&k!=="Kollektion");
    const groups=[
      ["Rozmery a hmotnosť",measurementKeys],
      ["Materiál a farba",finishKeys],
      ["Vybavenie a funkcie",[...general,...rest]]
    ];
    const blocks=groups.map(([label,keys])=>[label,keys.filter(k=>a[k]).map(k=>[k,a[k]])]).filter(([,rows])=>rows.length);
    const info=[["Marke",p.brand],["Kollektion",a.Kollektion]].filter(([,v])=>v);
    if(blocks.length===0 || Object.keys(a).length<7){
      const combined=blocks.flatMap(([,rows])=>rows);
      blocks.splice(0,blocks.length,["Podrobnosti o produkte",[...info,...combined]]);
    }else{
      const k=blocks.findIndex(([title])=>title.startsWith("Vybavenie"));
      if(k<0) blocks.push(["Informácie o produkte",info]);
      else blocks[k][1].push(...info);
    }
    return '<section id="produktdetails" tabindex="-1" aria-label="Podrobnosti o produkte" class="ks-details-table">'+
      blocks.map(([title,rows])=>'<section><h2>'+e(title)+'</h2><dl>'+rows.map(([key,value])=>'<div><dt>'+e(window.KlerSK.label(key))+'</dt><dd>'+String(value).split(" · ").map(e).join("<br>")+'</dd></div>').join("")+'</dl></section>').join("")+
      '</section>';
  }
  function detail(p) {
    if(p.furniture)return window.KlerFurniturePage(p,{e,q,kz,buttonFav,variantsMenu,specificationTable,goods,index,crumb,brief,hasPrice,catTitle,rooms,group:variations.get(new URL(p.url).pathname)});
    if(p.story) return showcase.detail(p,{e,q,kz,buttonFav,variantsMenu,specificationTable,productCard,goods,index,crumb});

    const sale=hasPrice(p.price)&&hasPrice(p.previousPrice)&&p.previousPrice>p.price;
    const back=p.room?[q("room",p.room),rooms[p.room]]:[q("shop","all"),"Nábytok a dekorácie"];
    const picture=p.image?'<div class="ks-full-photo"><button type="button" class="ks-gallery" aria-label="Zväčšiť obrázok produktu" data-ks-zoom="'+e(p.slug)+'"><img src="'+e(klerAsset(p.image))+'" alt="'+e(p.title)+'" width="1088" height="816"></button>'+
      (p.roomImage?'<div class="ks-thumbs"><button type="button" aria-label="Pohľad na produkt" aria-pressed="true" data-ks-thumb="'+e(klerAsset(p.image))+'"><img alt="" src="'+e(klerAsset(p.image))+'"></button><button type="button" aria-label="Pohľad do interiéru" aria-pressed="false" data-ks-thumb="'+e(klerAsset(p.roomImage))+'"><img alt="" src="'+e(klerAsset(p.roomImage))+'"></button></div>':'')+'</div>':'';
    const summary='<div class="ks-summary">'+(sale?'<span class="ks-discount">Zľava '+Math.round((1-p.price/p.previousPrice)*100)+' %</span>':'')+
      '<h1>'+e(p.title)+'</h1>'+(p.sku?'<small>Číslo produktu: '+e(p.sku)+'</small>':'')+
      '<p class="ks-description" aria-label="Popis produktu">'+e(p.description)+'</p>'+
      variantsMenu(p)+'<div class="ks-keydata"><span>'+e(brief(p))+'</span><a class="ks-textlink" href="#produktdetails">Všetky parametre</a></div>'+
      '<div class="ks-detail-price ks-price'+(sale?' sale':'')+'">'+kz(p.price)+(sale?' <del>'+kz(p.previousPrice)+'</del>':'')+'</div>'+
      (p.minPrice?'<div class="ks-low">Najnižšia cena za posledných 30 dní: '+kz(p.minPrice)+'</div>':'')+
      '<div class="ks-avail">'+(p.unavailable?'Tento variant je dočasne nedostupný.':p.availability?'Dodacia lehota podľa katalógu je do '+e(p.availability)+' pracovných dní.':'')+'</div>'+
      '<div class="ks-actions">'+(!p.unavailable&&hasPrice(p.price)?'<button type="button" class="ks-primary" data-ks-add="'+e(p.slug)+'">Pridať do košíka</button>':'')+buttonFav(p)+'</div>'+
      '<a class="ks-to-shop" href="'+e(p.url)+'" hreflang="cs">'+(picture?'Variant a aktuálna cena':'Fotografie, varianty a aktuálna cena')+' v KLER (CZ)</a><a class="ks-to-shop" href="?page=kontakt">Požiadať o radu</a></div>';
    return crumb(p.title,back)+'<div class="ks-detail'+(picture?'':' ks-without-photo')+'">'+picture+summary+specificationTable(p)+'</div>';
  }
  function empty(label,link,linkText) {
    return '<div class="ks-empty"><p>'+e(label)+'</p><a class="ks-primary" href="'+e(link)+'">'+e(linkText)+'</a></div>';
  }
  function cart(){
    const items=Object.entries(bag).filter(([id])=>index.has(id));
    if(!items.length) return crumb("Košík")+'<h1>Košík</h1>'+empty("Váš košík je prázdny.","?shop=all","Objaviť produkty");
    return crumb("Košík")+'<h1>Košík</h1><div class="ks-bag">'+items.map(([id,n])=>{
      const p=index.get(id);
      return '<div class="ks-bag-line"><a href="'+e(q("product",id))+'">'+(p.image?'<img alt="" src="'+e(klerAsset(p.image))+'">':'Zobraziť produkt')+'</a><div><h2><a href="'+e(q("product",id))+'">'+e(p.title)+'</a></h2>'+(p.corner?'<p>Leňoška '+e(p.corner.toLowerCase())+' · Amaral 56</p>':p.furniture?'<p>'+e([brief(p),p.facets.Eckausrichtung,p.facets.Ausführung].filter(Boolean).join(' · '))+'</p>':'')+'<span>'+kz(p.price)+' / ks</span><div class="ks-step"><button data-ks-step="-1" data-id="'+e(id)+'" aria-label="Znížiť množstvo"'+(n<=1?' disabled':'')+'>−</button><span aria-label="Množstvo">'+n+'</span><button data-ks-step="1" data-id="'+e(id)+'" aria-label="Zvýšiť množstvo"'+(n>=99?' disabled':'')+'>+</button></div><a class="ks-to-shop" href="'+e(p.url)+'" hreflang="cs">Objednať v KLER (CZ)</a></div><strong>'+kz(p.price*n)+'</strong><button class="ks-remove" data-ks-remove="'+e(id)+'" aria-label="'+e(p.title)+' – odstrániť z košíka">'+trash+'</button></div>';
    }).join("")+'</div><div class="ks-total"><span>Medzisúčet</span><strong>'+kz(items.reduce((sum,[id,n])=>sum+index.get(id).price*n,0))+'</strong></div><p class="ks-order-note">Váš výber je uložený v tomto zariadení. Na stránke produktu v českom e-shope KLER si vyberiete variant a dokončíte objednávku.</p>';
  }
  function catTitle(slug){
    const fromNav=[...document.querySelectorAll('a[href*="category="]')].find(a=>{try{return new URL(a.href).searchParams.get("category")===slug;}catch{return false;}});
    return window.KlerCategoryPages?.[slug]?.title || fromNav?.textContent.trim() || "Nábytok a dekorácie";
  }
  const searchKey = str => str.toLocaleLowerCase("sk").replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  function relatedLinks(category,room){
    const groupSelector=room?"#kn-rooms .kn-group":"#kn-furniture .kn-group";
    const groups=[...document.querySelectorAll(groupSelector)];
    function paramsOf(link){return new URL(link.href,location.href).searchParams;}
    const g=groups.find(group=>{
      const links=[...group.querySelectorAll("a[href]")];
      return room?links.some(a=>paramsOf(a).get("room")===room&&!paramsOf(a).has("category")):category&&links.some(a=>paramsOf(a).get("category")===category);
    });
    if(!g)return Object.entries(rooms).map(([id,name])=>[q("room",id),name]);
    return [...g.querySelectorAll("a[href]")].slice(1).map(a=>[a.getAttribute("href"),a.textContent.trim()]);
  }
  function filterPanel(products){
    const choices={brand:"Výrobca",color:"Farba",material:"Materiál"};
    const prop=(p,k)=>k==="brand"?p.brand:k==="color"?p.facets.Farbe:p.facets.Material;
    const select=(key,label)=>{
      const options=[...new Set(products.map(p=>prop(p,key)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"sk"));
      return options.length?'<label>'+label+'<select data-filter-key="'+key+'"><option value="">Všetky</option>'+options.map(v=>'<option>'+e(v)+'</option>').join("")+'</select></label>':"";
    };
    return '<details class="ks-filters"><summary>Filtrovať</summary><div class="ks-filter-fields">'+Object.entries(choices).map(([k,v])=>select(k,v)).join("")+'<label>Cena od (Kč)<input type="number" min="0" inputmode="numeric" data-filter-key="min"></label><label>Cena do (Kč)<input type="number" min="0" inputmode="numeric" data-filter-key="max"></label><button type="button" class="ks-reset" data-filter-reset>Zrušiť filtre</button></div></details>';
  }
  function list(holder,params){
    const category=params.get("category"),room=params.get("room")?.split("/")[0],search=params.get("q"),wishlist=params.has("wishlist");
    const seating=!wishlist && ["sedacky","pohovky-a-gauce","rohove-sedacky","kresla","sedaci-soupravy","taburety-a-podnozky"].includes(category);
    const jump=seating?'<label hidden data-ks-jump>Strana <select data-ks-page></select></label>':"";
    const page=directories[category];
    const exactKey = category && room && directories[category+"/mistnost_"+room] ? category+"/mistnost_"+room : category;
    let products=exactKey && pageItems[exactKey]?.length ? [...pageItems[exactKey]] : [...goods];
    const expanded=seating && params.get("varianten")==="alle";
    if(expanded && seatingCatalog)products=seatingCatalog.all(category);
    if(room && !exactKey?.includes("/mistnost_"))products=products.filter(p=>p.room===room || p.otherRooms?.includes(room));
    if(category && !pageItems[exactKey]?.length)products=products.filter(p=>p.categories?.includes(category));
    if(search!==null){
      const tokens=searchKey(search.trim()).split(/\s+/).filter(Boolean);
      products=products.filter(p=>{const words=searchKey([p.title,p.kind,p.original.title,p.original.kind,p.brand,p.sku,rooms[p.room],...(p.features||[]),p.description||"",...(p.categories||[]).map(c=>directories[c]?.title||""),...(/pohovka|sedačka|sedacia súprava/i.test(p.title) ? ["sofa gauč sedačka pohovka sedacia súprava sedací nábytok"] : [])].join(" "));return tokens.every(t=>words.includes(t));});
    }
    if(wishlist)products=products.filter(p=>saved.has(p.slug));
    const title=wishlist?"Obľúbené":search!==null?"Výsledky vyhľadávania":category?catTitle(category):rooms[room]||"Nábytok a dekorácie";
    const source=directories[exactKey]?.url || page?.url || (category?"https://www.kler.eu/cz/c/"+encodeURIComponent(category):room?"https://www.kler.eu/cz/mistnosti/"+encodeURIComponent(room):"https://www.kler.eu/cz/c");
    const filters = seating && products.length && seatingCatalog?.buildFilters
      ? seatingCatalog.buildFilters({category,products,params,e,searchKey,goods:room||search!==null?null:goods}) : null;
    const heading = '<h1>'+e(title)+(search?' pre „'+e(search)+'“':'');
    const viewLinks = seating && seatingCatalog && !search ? seatingCatalog.viewToggle(category,expanded) : "";
    const related = wishlist ? [] : relatedLinks(category,room);
    const top = filters
      ? '<div class="sf-heading">'+heading+' <span data-sf-count>('+products.length+')</span></h1>'+viewLinks+'</div>'+
        '<nav class="sf-categories" aria-label="Súvisiace kategórie">'+related.map(([link,name])=>{
          const slug = new URL(link,location.href).searchParams.get("category");
          const count = seatingCatalog.selection[slug]?.length;
          return '<a href="'+e(link)+'"'+(category===slug?' aria-current="page"':'')+'>'+e(name)+(count?' <span>('+count+')</span>':'')+'</a>';
        }).join("")+'</nav>'
      : heading+'</h1>'+(wishlist?'':'<nav class="ks-chips" aria-label="Súvisiace kategórie">'+related.map(collectionLink).join("")+'</nav>')+viewLinks;
    const settings = filters ? filters.html : (wishlist?'':filterPanel(products))+'<div class="ks-settings'+(seating?' ks-seating-settings':'')+'"><span data-ks-results aria-live="polite">'+products.length+' '+window.KlerSK.products(products.length)+'</span><label>Zoradiť <select id="ks-sort"><option value="source">Odporúčané</option><option value="price">Od najlacnejších</option><option value="-price">Od najdrahších</option><option value="title">Názov A–Z</option><option value="-title">Názov Z–A</option></select></label><label>'+(seating?'Na stránku':'Zobraziť')+' <select data-ks-page-size><option>24</option><option>48</option><option>72</option></select></label>'+jump+'</div>';
    holder.innerHTML = crumb(title)+(search!==null?'<form class="ks-search" action="" method="get" role="search"><input aria-label="Hľadaný výraz" type="search" name="q" value="'+e(search)+'" placeholder="Hľadať produkty"><button class="ks-primary">Hľadať</button></form>':'')+top+
    (products.length?settings+'<div class="ks-grid"></div><nav class="ks-pager'+(seating?' ks-seating-pager':'')+'" aria-label="Stránky katalógu"></nav>':'')+
    (!products.length?(wishlist?empty("Zatiaľ nemáte žiadne obľúbené produkty. Pridajte si ich kliknutím na srdiečko pri produkte.","?shop=all","Objaviť produkty"):search!==null?empty("Pre tento výraz sme nenašli žiadne produkty.","?shop=all","Zobraziť všetky produkty"):empty("Celú ponuku tejto kategórie nájdete v KLER.",source,"Zobraziť kategóriu v KLER (CZ)")):'')+
    (products.length&&!wishlist&&search===null?'<div class="ks-end"><a class="ks-textlink" href="'+e(source)+'" hreflang="cs">Zobraziť celú ponuku KLER (CZ)</a></div>':'');
    const sorter=holder.querySelector("#ks-sort");
    if(!sorter)return;
    const grid=holder.querySelector(".ks-grid");
    const pager=holder.querySelector(".ks-pager");
    let sorted=products.slice();
    let pageNumber=1;
    const pageSize=holder.querySelector("[data-ks-page-size]");
    const resultLabel=holder.querySelector("[data-ks-results]");
    const filterFields=[...holder.querySelectorAll("[data-filter-key]")];
    const pageSelect=holder.querySelector("[data-ks-page]");
    let totalPages;
    const toolbar = filters?.mount(holder,{
      apply:()=>applyFilters(1,true),
      go:n=>{pageNumber=n;draw(true);},
      resize:value=>{pageSize.value=value;pageNumber=1;draw(true);},
      signal:active.listeners.signal
    });
    function pageParams(n){
      const state=new URLSearchParams(params);
      const put=(key,v)=>v?state.set(key,v):state.delete(key);
      put("seite",n>1?n:null);
      put("anzahl",pageSize.value!=="24"?pageSize.value:null);
      put("sort",sorter.value!=="source"?sorter.value:null);
      filters?.serialize(state);
      for(const field of filterFields)put(field.dataset.filterKey,field.value);
      return state;
    }
    function pageLinks(){
      if(totalPages<2)return "";
      const link=(n,label,rel="")=>{
        const text=label||String(n);
        if(n===pageNumber)return '<span aria-current="page" aria-label="Strana '+n+'">'+n+'</span>';
        if(n<1||n>totalPages)return '<span aria-disabled="true">'+text+'</span>';
        return '<a data-ks-go="'+n+'" href="?'+e(pageParams(n))+'" '+(rel?'rel="'+rel+'"':'aria-label="Strana '+n+'"')+'>'+text+'</a>';
      };
      const numbers=[];
      for(let n=1;n<=totalPages;n++){
        if(n===1 || n===totalPages || Math.abs(n-pageNumber)<=1 || totalPages<=5){
          numbers.push(link(n));
        }else if(n===2 || n===pageNumber+2){
          numbers.push('<span aria-hidden="true">…</span>');
        }
      }
      return link(pageNumber-1,"Späť","prev")+'<div>'+numbers.join("")+'</div>'+link(pageNumber+1,"Ďalej","next");
    }
    function draw(push=false){
      const size=Number(pageSize?.value)||24;
      totalPages=Math.ceil(sorted.length/size);
      pageNumber=Math.max(1,Math.min(pageNumber,totalPages));
      const start=(pageNumber-1)*size;
      resultLabel.textContent=sorted.length+" "+window.KlerSK.products(sorted.length);
      grid.innerHTML=sorted.length?sorted.slice(start,start+size).map(p=>productCard(p)).join(""):'<p>Vybraným filtrom nezodpovedajú žiadne produkty.</p>';
      if(seating){
        if(totalPages>1)resultLabel.textContent=(start+1)+"–"+Math.min(start+size,sorted.length)+" z "+sorted.length+" produktov";
        holder.querySelector("[data-ks-jump]").hidden=totalPages<2;
        if(toolbar)toolbar.refresh({number:pageNumber,total:totalPages,size,count:sorted.length});
        else pageSelect.innerHTML=Array.from({length:totalPages},(_,i)=>'<option>'+(i+1)+'</option>').join("");
        pageSelect.value=String(pageNumber);
        pager.innerHTML=pageLinks();
        const state=pageParams(pageNumber);
        active.params=state;
        if(window.history && location.search!=="?"+state){
          window.history[push?"pushState":"replaceState"](window.history.state,"","?"+state+location.hash);
        }
      }else if(pager)pager.innerHTML=totalPages<2?"":'<button type="button" data-page-step="-1" '+(pageNumber===1?'disabled':'')+'>Späť</button><span>Strana '+pageNumber+' z '+totalPages+'</span><button type="button" data-page-step="1" '+(pageNumber===totalPages?'disabled':'')+'>Ďalej</button>';
    }
    function applyFilters(requested=1,push=false){
      const f=Object.fromEntries(filterFields.map(el=>[el.dataset.filterKey,el.value.trim()]));
      sorted=filters?filters.select():products.filter(p=>(!f.brand || p.brand===f.brand) && (!f.color || p.facets.Farbe===f.color) && (!f.material || p.facets.Material===f.material) && (!f.min || hasPrice(p.price)&&p.price>=Number(f.min)) && (!f.max || hasPrice(p.price)&&p.price<=Number(f.max)));
      if(sorter.value==="price")sorted.sort((a,b)=>(hasPrice(a.price)?a.price:Infinity)-(hasPrice(b.price)?b.price:Infinity));
      if(sorter.value==="-price")sorted.sort((a,b)=>(hasPrice(b.price)?b.price:-Infinity)-(hasPrice(a.price)?a.price:-Infinity));
      if(sorter.value==="title")sorted.sort((a,b)=>a.title.localeCompare(b.title,"sk"));
      if(sorter.value==="-title")sorted.sort((a,b)=>b.title.localeCompare(a.title,"sk"));
      pageNumber=requested;draw(push);
    }
    sorter.addEventListener("change",()=>applyFilters(1,!!toolbar));
    filterFields.forEach(el=>el.addEventListener("change",()=>{
      if(seating&&el.type==="number"&&Number(el.value)<0)el.value="";
      applyFilters();
    }));
    holder.querySelector("[data-filter-reset]")?.addEventListener("click",()=>{filterFields.forEach(el=>{el.value="";});applyFilters();});
    pageSize?.addEventListener("change",()=>{pageNumber=1;draw();});
    if(seating){
      // A pasted URL, reload and browser Back all restore the same product slice.
      function restore(state){
        pageSize.value=["48","72"].includes(state.get("anzahl"))?state.get("anzahl"):"24";
        sorter.value=["price","-price","title","-title"].includes(state.get("sort"))?state.get("sort"):"source";
        for(const field of filterFields){
          const value=state.get(field.dataset.filterKey)||"";
          field.value=field.type==="number" && !/^\d+(?:\.\d+)?$/.test(value)?"":value;
          // A removed filter option leaves selectedIndex at -1. Select “Alle” instead.
          if(field.selectedIndex===-1)field.value="";
        }
        if(toolbar)toolbar.restore(state);
        else holder.querySelector(".ks-filters").open=filterFields.some(el=>el.value);
        const requested=Number(state.get("seite"));
        applyFilters(Number.isSafeInteger(requested)&&requested>0?requested:1);
      }
      if(!list.onPopState){
        list.onPopState=()=>active?.restorePage?.(new URLSearchParams(location.search));
        window.addEventListener("popstate",list.onPopState);
      }
      active.restorePage=restore;
      if(!toolbar)pageSelect.addEventListener("change",()=>{pageNumber=Number(pageSelect.value);draw(true);});
      pager.addEventListener("click",event=>{
        const link=event.target.closest("a[data-ks-go]");
        if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
        event.preventDefault();
        pageNumber=Number(link.dataset.ksGo);
        draw(true);
        holder.querySelector(".ks-settings").scrollIntoView({block:"start"});
        (toolbar?pageSelect:sorter).focus({preventScroll:true});
      });
      restore(params);
      return;
    }
    pager?.addEventListener("click",event=>{
      const step=Number(event.target.closest("button")?.dataset.pageStep);
      if(!step)return;
      pageNumber=Math.max(1,Math.min(totalPages,pageNumber+step));
      draw();holder.querySelector(".ks-settings").scrollIntoView({block:"start"});sorter.focus({preventScroll:true});
    });
    draw();
  }
  let active=null;
  function render(el,params=new URLSearchParams(location.search)){
    active?.listeners?.abort();
    active={el,params,listeners:new AbortController()};
    el.classList.add("ks","ks-route");
    const slug=params.get("product");
    el.classList.toggle("st-seating",!!index.get(slug)?.seating);
    el.classList.toggle("ks-rich-product",!!(index.get(slug)?.story||index.get(slug)?.furniture));
    if(slug)el.innerHTML=index.has(slug)?detail(index.get(slug))+(window.KlerEditions?.reverse?.(slug)||""):window.KlerEditions?.more?.(slug)||empty("Tento produkt sme v katalógu nenašli.","?shop=all","Prejsť na ponuku");
    else if(params.has("cart"))el.innerHTML=cart();
    else list(el,params);
    if(index.get(slug)?.story||index.get(slug)?.furniture) showcase.mount(el,index.get(slug));
    const heading=el.querySelector("h1");
    if(heading)document.title=heading.textContent+" | KLER";
  }
  function showPhoto(p,src){
    const d=document.createElement("dialog");
    d.className="ks-lightbox";
    d.setAttribute("aria-label",p.title);
    d.innerHTML='<button autofocus aria-label="Zatvoriť obrázok">×</button><img src="'+e(klerAsset(src || p.image))+'" alt="'+e(p.title)+'">';
    d.addEventListener("close",()=>d.remove());
    d.addEventListener("click",event=>{if(event.target===d||event.target.closest("button"))d.close();});
    document.body.append(d);
    d.showModal();
  }
  document.addEventListener("error",event=>{
    const img=event.target;
    if(!(img instanceof HTMLImageElement))return;
    if(img.closest(".ks-card-scene")){img.closest(".ks-card-scene").remove();return;}
    const productImage=img.closest(".ks-card-img");
    if(productImage){
      productImage.closest(".ks-card")?.classList.add("ks-text-only");
      productImage.remove();
      return;
    }
    const gallery=img.closest(".ks-gallery");
    const product=gallery && index.get(gallery.dataset.ksZoom);
    if(product){
      const link=document.createElement("a");
      link.className="ks-textlink";
      link.href=product.url;
      link.hreflang="cs";
      link.textContent="Zobraziť fotografiu v KLER (CZ)";
      gallery.replaceWith(link);
    }
  },true);
  document.addEventListener("change",event=>{
    if(event.target.matches("[data-ks-variant]") && index.has(event.target.value)) location.assign(q("product",event.target.value));
  });
  document.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(!button)return;
    const slug=button.dataset.ksSave;
    if(index.has(slug)){
      if(saved.has(slug))saved.delete(slug);else saved.add(slug);
      save();
      if(active?.params.has("wishlist"))render(active.el,active.params);
      else document.querySelectorAll("[data-ks-save]").forEach(b=>{if(b.dataset.ksSave===slug){b.setAttribute("aria-pressed",String(saved.has(slug)));b.setAttribute("aria-label",index.get(slug).title+(saved.has(slug)?" – odstrániť z obľúbených":" – pridať medzi obľúbené"));}});
      notify(saved.has(slug)?"Pridané medzi obľúbené.":"Odstránené z obľúbených.");
      return;
    }
    if(button.dataset.ksThumb){
      const area=button.closest(".ks-full-photo");
      area.querySelector(".ks-gallery img").src=button.dataset.ksThumb;
      area.querySelectorAll("[data-ks-thumb]").forEach(b=>b.setAttribute("aria-pressed",b===button));
      return;
    }
    if(index.has(button.dataset.ksZoom)){showPhoto(index.get(button.dataset.ksZoom),button.querySelector("img").getAttribute("src"));return;}
    if(index.has(button.dataset.ksAdd)){
      const id=button.dataset.ksAdd;
      if(index.get(id).unavailable || !hasPrice(index.get(id).price))return;
      if((bag[id]||0)>=99){notify("Maximálne množstvo je 99 kusov.");return;}
      bag[id]=(bag[id]||0)+1;
      save();
      const actions=button.closest(".ks-actions");
      if(actions&&!actions.parentElement.querySelector(".ks-cart-link"))actions.insertAdjacentHTML("afterend",'<a class="ks-to-shop ks-cart-link" href="?cart=1">Zobraziť košík</a>');
      notify("Pridané do košíka.");
      return;
    }
    if(button.dataset.ksStep&&bag[button.dataset.id])bag[button.dataset.id]=Math.max(1,Math.min(99,bag[button.dataset.id]+Number(button.dataset.ksStep)));
    else if(bag[button.dataset.ksRemove])delete bag[button.dataset.ksRemove];else return;
    save();
    if(active)render(active.el,active.params);
  });
  window.addEventListener("storage",event=>{
    if(event.key==="klerde-warenkorb")bag=validBag(read("warenkorb",{}));
    if(event.key==="klerde-wunschliste")saved=new Set([].concat(read("wunschliste",[])).filter(id=>index.has(id)));
    if(active)render(active.el,active.params);
  });
  window.KlerShop={productCard,home,render,counts:()=>({cart:Object.values(bag).reduce((a,b)=>a+b,0),wishlist:saved.size}),products:goods};
  save();
})();
