(() => {
  "use strict";
  const {offers,selection,copy}=window.KlerSeating;
  const byId=new Map();
  const series=new Map();
  function install({goods,index,pageItems,variations,directories}){
    for(const row of offers){
      let p=index.get(row.slug);
      if(!p){
        p={slug:row.slug,categories:[],room:"obyvaci-pokoj"};
        index.set(p.slug,p);goods.push(p);
      }
      const [,intro,...description]=copy[row.base];
      const categories=[...new Set([...p.categories,"sedacky",row.category])];
      const {media,...product}=row;
      Object.assign(p,product,{
        categories, seating:true, description:intro,
        otherRooms:[...new Set([...(p.otherRooms||[]),"obyvaci-pokoj"])],
        availability:null,minPrice:null,
        features:Object.entries(row.facets).map(([k,v])=>k+": "+v)
      });
      if(!p.story){
        const drawings=media.filter(x=>x[1]==="drawing");
        const photos=media.filter(x=>x[1]!=="drawing");
        const local=photos.filter(x=>!x[0].startsWith('https:'));
        p.furniture={media:[...photos,...drawings],decor:true};
        p.image=photos[0][0];p.roomImage=local[1]?.[0]||"";
        window.KlerFurniture.copy[row.base]=description;
      }
      const family=series.get(row.base)||[];
      family.push(p);
      series.set(row.base,family);byId.set(row.id,p);
    }
    for(const [key,family] of series){
      family.sort((a,b)=>Number(a.url.includes('?'))-Number(b.url.includes('?')));
      variations.set('/cz/p/'+key,family);
      for(const p of family)p.optionCount=family.length;
    }
    for(const [category,ids] of Object.entries(selection)){
      const members=ids.map(id=>byId.get(id));
      for(const p of members)if(!p.categories.includes(category))p.categories.push(category);
      pageItems[category]=members;
      directories[category].products=members;
    }
  }
  function all(category){
    return offers.map(row=>byId.get(row.id)).filter(p=>p.categories.includes(category));
  }
  function viewToggle(category,expanded){
    const count=all(category).length.toLocaleString("sk-SK");
    const link=(active,suffix,label)=>'<a '+(active?'aria-current="page" ':'')+'href="?category='+category+suffix+'">'+label+'</a>';
    return '<nav class="st-views" aria-label="Zobrazenie katalógu">'+
      link(!expanded,"","Výber produktov ("+selection[category].length+")")+
      link(expanded,"&amp;varianten=alle","Všetky varianty ("+count+")")+'</nav>';
  }
  // Opposite orientation must keep the same finish, equipment and module selection.
  function counterpart(p){
    const side=p.facets.Eckausrichtung;
    if(!side)return;
    const group=series.get(p.base), opposite=group.filter(v=>v.facets.Eckausrichtung && v.facets.Eckausrichtung!==side);
    const signature=v=>{
      const query=new URL(v.url).searchParams;
      query.delete("varianta-rohu");query.sort();return query.toString();
    };
    const exact=opposite.find(v=>signature(v)===signature(p));
    if(exact)return exact;
    // The unparameterized XML record is the factory default and may have one mirror.
    const factory=group[0], matches=group.filter(v=>v!==factory&&v.facets.Eckausrichtung&&v.facets.Eckausrichtung!==factory.facets.Eckausrichtung&&
      v.price===factory.price && v.sku.split("_").at(-1)===factory.sku.split("_").at(-1));
    if(matches.length===1 && (p===factory||p===matches[0]))return p===factory?matches[0]:factory;
  }
  function variantMenu(p,e,kz){
    const group=series.get(p.base);
    if(group.length<2)return '';
    const keys=['Farbe','Sitzfarbe','Bezug','Farbcode','Eckausrichtung','Material','Zusammenstellung','Ausführung','Module','Kissenmuster','Maße','Untergestell','Gestellfarbe','Form','Schlaffunktion','Stauraum','Elektrische Relaxfunktion','Manuelle Relaxfunktion','Elektrischer Sitzauszug','Elektrischer Sitzauszug der Chaiselongue','Elektrisch verstellbare Kopfstützen','Manuell verstellbare Kopfstützen','Akkubetrieb','Netzbetrieb','Schublade'];
    const diff=keys.filter(k=>new Set(group.map(v=>v.facets[k]||'')).size>1);
    const label=v=>diff.flatMap(k=>{
      const val=v.facets[k];
      if(!val||val==='Nie')return [];
      if(val==='Áno')return [window.KlerSK.label(k)];
      if(k==='Module')return ['Počet modulov: '+val];
      if(k==='Gestellfarbe')return ['Konštrukcia: '+val];
      if(k==='Kissenmuster')return ['Vankúš: '+val];
      return [val];
    }).join(' · ')||'Základný variant';
    const options=group.map(v=>[v,label(v)]);
    const colors=new Set(group.map(v=>v.facets.Farbe).filter(Boolean));
    const swatches=group.length>10&&colors.size>1?
      '<label class="ks-variant">Filtrovať podľa farby<select data-st-colors><option value="">Všetky farby</option>'+
      [...colors].sort((a,b)=>a.localeCompare(b,"sk")).map(s=>'<option>'+e(s)+'</option>').join('')+'</select></label>':'';
    const dropdown='<label class="ks-variant">Vybrať variant ('+group.length+')<select data-ks-variant>'+
      '<option disabled hidden value="">Vyberte si</option>'+
      options.map(([v,t])=>'<option data-color="'+e(v.facets.Farbe)+'" value="'+e(v.slug)+'" '+(p===v?'selected':'')+'>'+e(t)+' · '+kz(v.price)+(v.unavailable?' · Nedostupné':'')+(options.some(([w,u])=>w!==v&&t===u&&w.price===v.price)?' · '+e(v.sku):'')+'</option>').join('')+'</select></label>';
    return swatches+dropdown;
  }
  function reference(p,e){
    if(!p.referenceSize)return '';
    const title=p.matchingConfig?'Rozmery porovnateľného variantu s rovnakou konfiguráciou':'Rozmery základného variantu';
    return '<section class="st-reference"><h3>'+title+'</h3><p>Rozmery vybraného variantu nie sú k dispozícii. Uvedené hodnoty platia pre produkt č. '+e(p.referenceSku)+'.</p><dl>'+
      Object.entries(p.referenceSize).map(([k,v])=>'<div><dt>'+e(window.KlerSK.label(k))+'</dt><dd>'+e(window.KlerSK.value(v))+'</dd></div>').join("")+'</dl><a class="ks-textlink" href="'+e(p.url)+'" hreflang="cs">Overiť rozmery variantu v KLER (CZ)</a></section>';
  }
  document.addEventListener("change",ev=>{
    if(!ev.target.matches("[data-st-colors]"))return;
    const select=ev.target.closest(".id-summary").querySelector("[data-ks-variant]");
    const color=ev.target.value;
    for(const option of select.options)if(option.value)option.hidden=!!color && option.dataset.color!==color;
    const selected=[...select.options].find(o=>o.defaultSelected);
    select.value=selected&&!selected.hidden?selected.value:"";
  });
  document.addEventListener("error",ev=>{
    const img=ev.target;
    if(!img.matches?.("img[data-st-fallback]"))return;
    const fallback=img.dataset.stFallback;
    ev.stopPropagation();
    delete img.dataset.stFallback;
    if(fallback)img.src=klerAsset(fallback);
  },true);
  Object.assign(window.KlerSeating,{install,all,viewToggle,counterpart,variantMenu,reference});
})();
