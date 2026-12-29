(() => {
  "use strict";
  const {picturesFor,chevron,magnify,showroom}=window.KlerShowcase;
  const filtered=arr=>[...new Set(arr.filter(Boolean))];
  const join=arr=>filtered(arr).join(" · ");
  const bare=s=>s?.replace(/\s*cm$/i,"");
  function axes(a){
    if(a.Durchmesser && !a.Breite && a.Länge)return ['Länge','Durchmesser','Höhe'];
    if(a.Durchmesser && !a.Breite && !a.Länge)return ["Durchmesser","Höhe"];
    if(a.Tiefe)return [a.Breite?"Breite":"Länge","Tiefe","Höhe"];
    return ["Länge","Breite","Höhe"];
  }
  function dimensions(a){
    const labels=axes(a).filter(k=>a[k]);
    if(a.Kategorie&&labels.some(k=>a[k].includes(':')||a[k].includes(' · ')||a[k].includes('podľa výkresu série')))return 'Rozmery jednotlivých dielov nájdete v parametroch';
    if(labels.length<2)return a.Maße||a.Liegefläche||a["Erhältliche Größen"]||a.Einzelmaße||"";
    return labels.map(k=>({Durchmesser:'Ø',Breite:'Š',Höhe:'V',Tiefe:'H',Länge:'D'})[k]+' '+bare(a[k])).join(" × ")+" cm";
  }
  // An envelope represents only the space needed, never the shape or engineering of the product.
  function sizeSheet(p,e){
    const a={...p.facets};
    if(a.Form==='Kruh'&&!a.Durchmesser&&/^(55 × 46|70 × 38) cm$/.test(a.Maße||a['Erhältliche Größen'])){
      const [diameter,height]=bare(a.Maße||a['Erhältliche Größen']).split(' × ');
      a.Durchmesser=diameter+' cm';a.Höhe=height+' cm';
    }
    const keys=axes(a);
    const values=keys.map(k=>a[k]);
    if(values.some(t=>!t||!/^\d[\d,\s()\-–/]*cm$/i.test(t)))return;
    if(a.Durchmesser?.includes('/'))return;
    const max=t=>Math.max(...bare(t).split(/[\s()\-–/]+/).map(x=>Number(x.replace(',','.'))));
    const round=keys[0]==='Durchmesser';
    const nums=values.map(max);
    if(!nums.every(n=>n>0&&n<1000))return;
    const w=nums[0],h=nums.at(-1),depth=round?w:nums[1],s=Math.min(325/w,310/Math.max(h,depth));
    const W=w*s,H=h*s,D=depth*s;
    const text=(x,y,label,size=22,style='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+style+'>'+e(label)+'</text>';
    const path=d=>'<path d="'+d+'" stroke="#745d3c" stroke-width="1.5" fill="none"/>';
    const panel=(cx,height,label,vertical,top)=>{
      const x=cx-W/2,y=393-height/2;
      const shape=round&&top?'<circle cx="'+cx+'" cy="393" r="'+(W/2)+'"':'<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+height+'"';
      return text(cx,190,label,21,'letter-spacing="2"')+shape+' stroke="#20201f" stroke-width="2" fill="#f3f1ec"/>'+
        path('M'+x+' '+(y+height+6)+'v47m0-14h'+W+'m0-33v47')+
        text(cx,y+height+70,(round?'Ø ':'')+values[0],23)+
        ((!top||!round)?path('M'+(x+W+6)+' '+y+'h36m-12 0v'+height+'m-24 0h36')+text(0,0,vertical,22,'transform="translate('+(x+W+60)+' 393) rotate(-90)"'):'');
    };
    const variable=values.some(v=>/[\/–(]/.test(v));
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><rect width="1200" height="900" fill="white"/><g text-anchor="middle" font-family="Arial, Helvetica, sans-serif" fill="#1d1d1b">'+
      text(600,60,p.title,Math.min(31,Math.floor(1860/p.title.length)),'font-weight="600"')+
      text(600,104,'ROZMERY V CM',18,'letter-spacing="4" fill="#745d3c"')+
      panel(290,H,'POHĽAD SPREDU',values.at(-1),false)+panel(858,D,'POHĽAD ZHORA',values[1],true)+
      path('M80 690H1120')+text(600,749,keys.map((k,i)=>window.KlerSK.label(k)+' '+values[i]).join('   ·   '),22)+
      text(600,807,variable?'Vonkajšie rozmery pri najväčšom uvedenom nastavení.':'Nákres znázorňuje vonkajšie rozmery nábytku.',21)+
      text(600,844,'Orientačný nákres. Počítajte aj s priestorom na pohodlné používanie.',19,'fill="#595959"')+'</g></svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  const finishes=["Material","Bezug","Bezugsvariante","Farbe","Farbcode","Gewebe","Füllung","Gestellmaterial","Gestellfarbe","Untergestell","Sitzmaterial","Sitzfarbe","Plattenmaterial","Platte","Plattenfarbe","Korpus","Korpusfarbe","Front","Frontfarbe","Griffmaterial","Grifffarbe","Holzart","Oberfläche","Matratzenbezug","Matratzenkern","Stofffarbe","Tuchfarbe"];
  function album(p,items,{e,index,q}){
    const views=Object.fromEntries(items.map(([src,kind,slug])=>{
      const item=index.get(slug);
      const name={main:p.title,example:'Ukážka zariadenia · vyhotovenie sa môže líšiť',detail:'Ďalší pohľad · '+p.title,scene:'Ukážka zariadenia · '+p.facets.Kollektion,collection:'Kolekcia '+p.facets.Kollektion+' · Ukážka zariadenia',drawing:'Technický výkres · '+p.facets.Kollektion,space:'Potrebný priestor · Schéma vonkajších rozmerov',family:'Z kolekcie · '+item?.title,variant:'Ďalší variant · '+join([item?.facets.Farbe||item?.facets.Sitzfarbe,item?.facets.Eckausrichtung,item?.facets.Maße||item?.facets.Liegefläche,item?.facets.Ausführung,item?.facets.Türen&&item.facets.Türen+' dvere'])}[kind];
      const caption=kind==='main'?'':e(name.replace(/ · $/,''));
      const href=item?'<a href="'+e(q('product',slug))+'">'+(kind==="variant"?"Zobraziť variant":"Zobraziť produkt")+'</a>':'';
      return [src,{name,caption:caption+href,kind}];
    }));
    p.pics=Object.keys(views);
    p.album={
      label:src=>e(views[src].name),
      caption:src=>views[src].caption,
      frame:(src,n,thumb=false)=>'<span class="id-frame fm-frame"><img src="'+e(klerAsset(src))+'" '+(p.seating&&src.startsWith('https:')?'data-st-origin="'+e(src)+'" data-st-fallback="'+e(src.replace('/api/images/gallery_1088_816/thumbnails/','/media/cache/resolve/gallery_xml/'))+'" referrerpolicy="no-referrer" ':'')+'width="1088" height="816" alt="'+(thumb?'':e(views[src].name))+'" decoding="async" '+(thumb&&n>2?'loading="lazy"':'')+'></span>'
    };
  }
  function features(a,e){
    const keys=["Zusammenstellung","Ausführung","Eckausrichtung","Funktionen","Sitztiefe","Sitzhöhe","Sitztiefe der Chaiselongue","Schlaffunktion","Liegefläche","Lattenrost enthalten","Matratze enthalten","Bettkasten","Typ","Härtegrad","Matratzenkern","Abnehmbarer Bezug","Ausstattung","Türen","Schubladen","Einlegeböden","Spiegel","Öffnungsmechanismus","Plattenform","Ausziehbar","Auszug","Länge ausgezogen","Untergestell","Gestellmaterial","Holzart","Oberfläche","Bezug","Farbe","Material","Front","Korpus","Plattenfarbe","Gewicht"];
    const list=keys.filter(k=>a[k]).slice(0,6);
    return list.length?'<h3>Hlavné vlastnosti</h3><ul>'+list.map(k=>'<li><strong>'+e(window.KlerSK.label(k))+'</strong> '+e(a[k])+'</li>').join("")+'</ul>':'';
  }
  function variantPicker(p,h){
    const {e,q,variantsMenu,group}=h;
    const selected=p.facets.Eckausrichtung;
    const options=group.filter(x=>x.facets.Eckausrichtung);
    const matching=options.filter(x=>['Farbe','Bezug','Material','Zusammenstellung','Farbcode'].every(k=>x.facets[k]===p.facets[k]));
    const other=p.seating?window.KlerSeating.counterpart(p):matching.find(x=>x.facets.Eckausrichtung!==selected);
    const switcher=other&&selected?'<fieldset class="id-layout"><legend>Orientácia rohu</legend><div>'+[p,other].sort((a,b)=>a.facets.Eckausrichtung.localeCompare(b.facets.Eckausrichtung)).map(x=>'<a href="'+e(q("product",x.slug))+'" '+(x===p?'aria-current="page"':'')+'>'+e(x.facets.Eckausrichtung)+'<svg aria-hidden="true" viewBox="0 0 50 28" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1 1h48v12H13v13H1zM1 13h12V1m12 0v12M37 1v12"/></svg></a>').join("")+'</div></fieldset>':'';
    const menu=group.length===2&&switcher?'':variantsMenu(p);
    const side=p.furniture.sides&&!switcher?'<p class="fm-side">Orientácia rohu'+(selected?' · <strong>'+e(selected)+'</strong>':'')+'<br><a hreflang="cs" href="'+e(p.url)+'">Vybrať ľavý alebo pravý variant v KLER (CZ)</a></p>':'';
    return switcher+menu+side;
  }
  window.KlerFurniturePage=(p,h)=>{
    const {e,q,buttonFav,kz,specificationTable,crumb,goods,hasPrice,catTitle,rooms}=h;
    const a=p.facets,card=p.furniture;
    const path=new URL(p.url).pathname.split('/p/')[1],story=window.KlerFurniture.copy[path];
    const cat=[...p.categories].reverse().find(k=>window.KlerCategoryPages[k]&&!['sedacky','skrine-a-ulozne-prostory','stoly-stolky-a-zidle','postele-matrace-a-nocni-stolky','skrine-a-predsine','zahradni-nabytek','kancelarsky-nabytek'].includes(k))||p.categories[0];
    const heading=crumb(p.title,cat?[q('category',cat),catTitle(cat)]:[q('room',p.room),rooms[p.room]]);
    const media=card.media.slice(),diagram=p.seating && card.media.some(x=>x[1]==='drawing')?null:sizeSheet(p,e);
    if(diagram)media.push([diagram,'space']);
    album(p,media,h);
    const drawings=media.filter(x=>x[1]==='drawing'||x[1]==='space');
    const material=finishes.filter(k=>a[k]);
    const lead=join([a.Bezugsvariante||a.Bezug||a.Material||a.Plattenmaterial||a.Stofffarbe||a.Typ,a.Farbe||a.Sitzfarbe||a.Plattenfarbe||a.Frontfarbe,a.Farbcode&&(!p.seating||!a.Bezugsvariante)&&!a.Farbcode.includes(a.Bezug||'∅')?a.Farbcode:'']);
    const sale=hasPrice(p.price)&&hasPrice(p.previousPrice)&&p.previousPrice>p.price;
    const family=goods.filter(x=>x.furniture&&x.brand===p.brand&&x.facets.Kollektion===a.Kollektion&&x.slug!==p.slug);
    const same=x=>new URL(x.url).pathname===new URL(p.url).pathname;
    const models=[...new Map(family.filter(x=>!same(x)).map(x=>[new URL(x.url).pathname,x])).values()];
    const more=(models.length?models:family).slice(0,4);
    const head='<div class="id-title"><h1>'+e(p.title)+'</h1>'+buttonFav(p)+'</div>'+(p.sku?'<small>Číslo produktu '+e(p.sku)+'</small>':'');
    const sample=material.length&&lead?'<a href="#material" class="id-upholstery"><span>'+(a.Bezug?'Poťah':'Materiál a farba')+'<strong>'+e(lead)+'</strong></span>'+chevron+'</a>':'';
    const size=dimensions(a);
    const keydata='<div class="ks-keydata">'+(size?'<span>'+e(size)+'</span>':'')+'<a class="ks-textlink" href="#produktdetails">Všetky parametre</a></div>';
    const pricing='<div class="ks-detail-price ks-price'+(sale?' sale':'')+'">'+kz(p.price)+(sale?' <del>'+kz(p.previousPrice)+'</del>':'')+'</div>'+
      (p.minPrice?'<div class="ks-low">Najnižšia cena za posledných 30 dní: '+kz(p.minPrice)+'</div>':'')+
      (p.unavailable?'<p>Dočasne nedostupné.</p>':p.availability?'<p class="fm-time">Dodacia lehota podľa katalógu je do '+e(p.availability)+' pracovných dní</p>':'');
    const buy=(p.unavailable||!hasPrice(p.price)?'':'<div class="ks-actions"><button type="button" class="ks-primary" data-ks-add="'+e(p.slug)+'">Pridať do košíka</button></div>')+
      '<a class="id-showroom" href="'+showroom+'">Nájsť showroom</a><a class="id-contact" href="?page=kontakt">Požiadať o radu</a>'+
      '<a class="id-source" href="'+e(p.url)+'" hreflang="cs">Overiť variant a aktuálnu cenu v KLER (CZ)</a>';
    const intro=p.description?.split(/(?<=[.!?])\s/)[0]||'';
    const summary='<section class="ks-summary id-summary">'+head+'<p class="ks-description">'+e(intro)+'</p><a class="id-more" href="#beschreibung">Zistiť viac</a>'+variantPicker(p,h)+sample+keydata+pricing+buy+'</section>';
    const nav=[['kaufen','Kúpiť'],['beschreibung','Spoznať produkt'],['produktdetails','Podrobnosti o produkte'],drawings.length&&['zeichnungen',drawings.some(x=>x[1]==='drawing')?'Výkresy':'Rozmery'],material.length&&['material','Materiály'],more.length&&['kollektion',models.length?'Zobraziť kolekciu':'Varianty']];
    const subnav='<nav class="id-nav" aria-label="Na tejto stránke produktu">'+nav.filter(Boolean).map(([id,t])=>'<a href="#'+id+'">'+t+'</a>').join("")+'</nav>';
    const notes=filtered([card.decor&&'Vyobrazené dekorácie nie sú zahrnuté v cene.',media.some(x=>['collection','variant','family'].includes(x[1]))&&'Galéria obsahuje aj ukážky z kolekcie. Údaje o vybranom variante nájdete v parametroch produktu.',card.large&&'Tento produkt si vyžaduje špeciálnu dopravu. Vopred si s KLER overte možnosti príjazdu a rozmery dverí a výťahov.']);
    const copy='<section class="id-copy" id="beschreibung"><h2>Popis</h2><div id="id-text" class="id-text">'+filtered([p.description,...story]).map(t=>'<p>'+e(t)+'</p>').join('')+features(a,e)+(notes.length?'<h3>Poznámky</h3>'+notes.map(t=>'<p>'+e(t)+'</p>').join(''):'')+'</div><button class="id-reveal" type="button" aria-expanded="false" aria-controls="id-text">Zobraziť popis</button></section>';
    const accordion=(id,title,content)=>'<details id="'+id+'" class="id-fold"><summary>'+title+chevron+'</summary><div class="id-content">'+content+'</div></details>';
    const drawing=([src,kind])=>{
      const sheet=kind==='space',title=sheet?'Schéma vonkajších rozmerov':'Technický výkres série',ext=sheet?'svg':src.endsWith('.webp')?'webp':'jpg';
      return '<figure><button class="id-print" type="button" data-art="'+e(src)+'" aria-label="'+title+' – zväčšiť"><img src="'+e(klerAsset(src))+'" alt="'+title+'" loading="lazy">'+magnify+'</button><figcaption><a href="'+e(klerAsset(src))+'" download="'+e(p.slug)+'-'+kind+'.'+ext+'">'+title+' – stiahnuť ('+ext.toUpperCase()+')</a></figcaption></figure>';
    };
    const folds=accordion("produktdetails","Podrobnosti o produkte",specificationTable(p).replace('id="produktdetails"','id="id-table"')+(p.seating?window.KlerSeating.reference(p,e):''))+
      (drawings.length?accordion('zeichnungen',drawings.some(x=>x[1]==='drawing')?'Technické výkresy':'Rozmery a potrebný priestor','<div class="id-drawings">'+drawings.map(drawing).join('')+'</div>'):'')+
      accordion("lieferung","Platba a doručenie",'<p>Objednávku dokončíte v českom e-shope KLER Residenza. Nájdete tam aktuálnu cenu, spôsoby platby a možnosti doručenia na vašu adresu.</p><p>Lehota prípravy na odoslanie nezahŕňa čas potrebný na prepravu.</p><a href="?page=zpusob-platby">Spôsoby platby</a> · <a href="?page=dodacil-huty-a-dodani">Doprava a dodacia lehota</a>')+
      accordion("planung","Poradenstvo pri zariaďovaní v KLER Residenza",'<p>Prineste si rozmery miestnosti, nákres polohy dverí a okien a podľa možnosti aj fotografiu. V showroome môžete svoj výber zladiť s povrchmi a farbami svojho interiéru.</p><a href="?page=navrh-interieru">Dohodnúť si konzultáciu</a>')+
      accordion("garantie","Záruka",'<p>Záručné podmienky pre vybraný variant dostanete pri nákupe v KLER Residenza. Uschovajte si doklad o kúpe aj dokumentáciu k produktu.</p><a href="?page=zaruka">Zobraziť záručné podmienky</a>')+
      accordion("hersteller","Bezpečnosť a dokumenty",'<h3>'+e(p.brand)+'</h3><p>'+e(p.title)+(p.sku?'<br>Číslo produktu '+e(p.sku):'')+'</p><a href="'+e(p.url)+'" hreflang="cs">Údaje o výrobcovi a dokumentácia v KLER (CZ)</a>');
    const scene=media.find(x=>x[1]==='scene')||media.find(x=>x[1]==='detail')||media.find(x=>x[1]==='example')||media[0];
    const materials=material.length?'<section class="id-material" id="material"><div><h2>Materiály a farby</h2><dl>'+material.map(k=>'<div><dt>'+e(window.KlerSK.label(k))+'</dt><dd>'+e(a[k])+'</dd></div>').join("")+'</dl><a href="?page=kontakt">Poradiť sa o materiáloch</a></div><figure><button type="button" data-art="'+e(scene[0])+'" aria-label="Zväčšiť obrázok">'+p.album.frame(scene[0],4,true)+'</button><figcaption>'+e(scene[1]==='example'?'Ukážka zariadenia · vyhotovenie sa môže líšiť':p.title)+'</figcaption></figure></section>':'';
    const related=more.length?'<section class="id-related" id="kollektion"><h2>'+e(models.length?'Kolekcia '+a.Kollektion:'Ďalšie varianty')+'</h2><div class="id-related-grid">'+more.map(x=>'<a href="'+e(q('product',x.slug))+'"><img loading="lazy" src="'+e(klerAsset(x.image))+'" alt=""><strong>'+e(x.title)+'</strong><span>'+e(join([x.facets.Farbe||x.facets.Sitzfarbe,x.facets.Eckausrichtung,dimensions(x.facets)]))+'</span></a>').join("")+'</div><a class="id-reveal" href="'+e(q("q",a.Kollektion))+'">Zobraziť všetky modely</a></section>':'';
    return '<div class="fm-page">'+heading+'<div class="id-top" id="kaufen">'+picturesFor(p)+summary+'</div>'+subnav+'<div class="id-body">'+copy+folds+'</div>'+materials+related+'</div>';
  };
})();
