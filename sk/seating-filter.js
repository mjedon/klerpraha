(() => {
  "use strict";
  const catalog = window.KlerSeating;
  const order = new Intl.Collator("sk", {numeric:true});
  const priceKeys = ["min","max"];
  const format = n => Number(n).toLocaleString("sk-SK");
  const validPrice = n => /^\d+(?:\.\d+)?$/.test(n) && Number.isFinite(+n);
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
  const down = icon('<path d="m4 8 8 8 8-8"/>');
  const cross = icon('<path d="M5 5l14 14m0-14L5 19"/>');
  const search = icon('<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/>');
  const sliders = icon('<path d="M2 7h4m5 0h11M2 17h11m5 0h4"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>');

  // Use one index for dropdown choices, result previews and the listing itself.
  function createIndex(category, products, params = new URLSearchParams(), goods = null) {
    // The curated landing page is unchanged. For explicit filters, also consider
    // real variants of those products and sets classified under corner sofas.
    const optionsByKey = goods && catalog.categoryOptions?.[category];
    const standard = new Set(products);
    const candidates = new Set(products);
    if (optionsByKey) {
      for (const p of goods) {
        if (p.seating && p.categories.includes(category)) candidates.add(p);
        if (category==="sedacky" && ["zidle-kler-dolce-k326","zidle-kler-marcato-k325","zidle-kler-festivo-k324"].includes(p.slug)) candidates.add(p);
        if (category==="sedaci-soupravy" && p.seating && p.category==="rohove-sedacky" &&
            optionsByKey.collection.includes(p.original.facets.Kollektion) && /^Ecksofa (und|\+|,)/.test(p.original.facets.Zusammenstellung||"")) candidates.add(p);
      }
    }
    const expanded = params.get("varianten")==="alle";
    const groups = catalog.facetsFor(category).map(({key,label,values}) => {
      // Preserve exact matches on bookmarked links from the former single-select form.
      const legacy = {color:"Farbe", material:"Material"}[key];
      const requested = params.getAll(key);
      const byProduct = new Map([...candidates].map(p => {
        const options = values(p.original);
        if (legacy && options.length>1 && requested.includes(p.original.facets[legacy])) options.push(p.original.facets[legacy]);
        return [p,options];
      }));
      const available = new Set([...byProduct.values()].flat());
      const primary = new Set(products.flatMap(p=>byProduct.get(p)));
      const display = new Set(optionsByKey?.[key] || primary);
      if (expanded) for (const value of primary) display.add(value);
      for (const value of requested) if (available.has(value)) display.add(value);
      const options = [...display].sort((a,b)=>order.compare(window.KlerSK.value(a),window.KlerSK.value(b)));
      return {key,label:window.KlerSK.label(label),byProduct,options,available,primary};
    }).filter(g => g.options.length);
    const keys = [...groups.map(g => g.key), ...priceKeys];
    function read(params) {
      const query = new URLSearchParams();
      for (const {key,options} of groups) {
        const requested = params.getAll(key);
        for (const option of options) {
          if (requested.includes(option)) query.append(key,option);
        }
      }
      for (const key of priceKeys) if (validPrice(params.get(key))) query.set(key,params.get(key));
      if (query.has("max") && +query.get("min") > +query.get("max")) {
        const lower = query.get("max");
        query.set("max",query.get("min"));
        query.set("min",lower);
      }
      return query;
    }
    function select(query) {
      const extra = [];
      const active = groups.filter(g => query.has(g.key)).map(({key,byProduct,primary}) => {
        const chosen = new Set(query.getAll(key));
        const other = new Set([...chosen].filter(value=>!primary.has(value)));
        if (other.size) extra.push(p => byProduct.get(p).some(value=>other.has(value)));
        return p => byProduct.get(p).some(value => chosen.has(value));
      });
      const min = +query.get("min"), max = query.has("max") ? +query.get("max") : Infinity;
      const matches = p => p.price >= min && p.price <= max && active.every(test => test(p));
      const selected = products.filter(matches);
      if (!active.length || (selected.length && !extra.length)) return selected;
      const more = [...candidates].filter(p=>!standard.has(p) && matches(p) &&
        (!selected.length || extra.some(test=>test(p))));
      return selected.concat(more);
    }
    return {groups, keys, read, select};
  }

  function buildFilters({category,products,params,e,searchKey,goods}) {
    const index = createIndex(category,products,params,goods);
    let applied = new URLSearchParams();
    const groups = [...index.groups,{key:"price",label:"Cena"}];
    const dropdown = ({key,label,options,available}) => {
      const body = options ? `
        <label class="sf-search">${search}<input type="search" aria-label="Vyhľadať vo filtri ${label}" placeholder="Hľadať" autocomplete="off"></label>
        <div class="sf-choices">
          ${options.map(value => `<label class="sf-choice"><input type="checkbox" name="${key}" value="${e(value)}" ${available.has(value)?"":"disabled"}><span>${e(window.KlerSK.value(value))}${available.has(value)?"":"<small>Bez zodpovedajúceho variantu</small>"}</span></label>`).join("")}
          <p hidden>Žiadne výsledky</p>
        </div>` : `
        <div class="sf-price">${priceKeys.map((key,i) => {
          const label = i ? "Do" : "Od";
          return `<label><input type="number" step="any" min="0" inputmode="numeric" name="${key}" placeholder="${label}" aria-label="Cena ${label.toLowerCase()} (CZK)">CZK</label>`;
        }).join("")}</div>
        <p hidden role="alert" class="sf-error">Skontrolujte cenové rozpätie.</p>`;
      return `<div class="sf-group" data-group="${key}">
        <button type="button" class="sf-trigger" aria-expanded="false" aria-controls="sf-${key}">${label}<span></span>${down}</button>
        <div id="sf-${key}" class="sf-menu" role="group" aria-label="${label}" hidden>
          ${body}
          <div class="sf-actions"><button type="button" data-apply class="sf-primary">Použiť</button><button type="button" data-clear>Zrušiť filtre</button></div>
        </div>
      </div>`;
    };
    const html = `<section class="sf" aria-label="Filtrovanie a zoradenie produktov">
      <div class="sf-row">
        <button type="button" class="sf-open" aria-haspopup="dialog">${sliders}Filtrovať<span></span></button>
        <label class="sf-sort"><span>Zoradiť podľa</span>${down}
          <select id="ks-sort" aria-label="Zoradiť podľa">
            <option value="source">Predvolené</option><option value="title">Názov A–Z</option><option value="-title">Názov Z–A</option>
            <option value="price">Od najlacnejších</option><option value="-price">Od najdrahších</option>
          </select>
        </label>
        <div class="sf-desktop"><div class="sf-groups">${groups.map(dropdown).join("")}</div></div>
      </div>
      <dialog class="sf-dialog" aria-labelledby="sf-title">
        <header><h2 id="sf-title">Filtrovať</h2><button type="button" data-close aria-label="Zatvoriť filtre">${cross}</button></header>
        <div class="sf-content"></div>
        <footer><button type="button" data-results class="sf-primary">Zobraziť výsledky</button><button type="button" data-clear-all>Zrušiť všetky filtre</button></footer>
      </dialog>
      <div class="sf-active" hidden></div>
      <div class="ks-settings sf-settings">
        <span data-ks-results aria-live="polite"></span>
        <div class="sf-sizes" role="group" aria-label="Počet produktov na stránku">Zobraziť
          <input type="hidden" data-ks-page-size value="24">
          ${[24,48,72].map(size=>`<button type="button" data-size="${size}">${size}</button>`).join("")}
        </div>
        <div class="sf-layout" role="group" aria-label="Stĺpce v katalógu">
          ${[2,3,4].map(n=>`<button type="button" data-columns="${n}" aria-pressed="${n===3}" aria-label="${n} stĺpce"><span style="--cells:${n}">${"<i></i>".repeat(2*n)}</span></button>`).join("")}
        </div>
        <div data-ks-jump hidden>
          <button type="button" data-step-page="-1" aria-label="Predchádzajúca stránka">${down}<span>Späť</span></button>
          <input type="text" inputmode="numeric" autocomplete="off" aria-label="Strana" data-ks-page>
          <span data-total></span>
          <button type="button" data-step-page="1" aria-label="Ďalšia stránka"><span>Ďalej</span>${down}</button>
        </div>
      </div>
    </section>`;

    function serialize(params) {
      for (const key of index.keys) params.delete(key);
      for (const [key,value] of applied) params.append(key,value);
    }

    function mount(holder, {apply,go,resize,signal}) {
      const root = holder.querySelector(".sf");
      const currentCategory = holder.querySelector(".sf-categories [aria-current]");
      if (currentCategory) {
        const nav = currentCategory.parentElement;
        if (nav.scrollWidth>nav.clientWidth) nav.scrollLeft = currentCategory.offsetLeft - (nav.clientWidth-currentCategory.offsetWidth)/2;
      }
      const find = (selector,within=root) => within.querySelector(selector);
      const all = (selector,within=root) => [...within.querySelectorAll(selector)];
      const controls = find(".sf-groups"), dialog = find("dialog"), chips = find(".sf-active");
      const mobile = matchMedia("(max-width: 1023px)");
      const page = find("[data-ks-page]"), sort = find("#ks-sort");
      const boxes = all(".sf-choice input"), prices = all(".sf-price input");
      const error = find(".sf-error"), results = find("[data-results]");
      let opened, currentPage;

      // Form edits are drafts. Closing a menu without applying restores the committed state.
      function draft() {
        const values = new URLSearchParams();
        for (const input of boxes) if (input.checked) values.append(input.name,input.value);
        for (const input of prices) if (input.value) values.set(input.name,input.value);
        return values;
      }
      function counts(query) {
        for (const group of all(".sf-group")) {
          const key = group.dataset.group;
          const n = key === "price" ? Number(query.has("min") || query.has("max")) : query.getAll(key).length;
          find(".sf-trigger span",group).textContent = n ? String(n) : "";
          group.classList.toggle("sf-selected", n>0);
        }
      }
      function preview() {
        const bad = prices.some(input=>!input.validity.valid) ||
          (prices.every(input=>input.value!=="") && +prices[0].value > +prices[1].value);
        error.hidden = !bad;
        const query = draft();
        counts(query);
        for (const group of all(".sf-group")) {
          const key = group.dataset.group;
          const changed = key==="price" ? priceKeys.some(k=>query.get(k)!==applied.get(k)) :
            JSON.stringify(query.getAll(key))!==JSON.stringify(applied.getAll(key));
          find("[data-apply]",group).disabled = (key==="price" && bad) || (!dialog.open && !changed);
        }
        results.disabled = bad;
        if (dialog.open) {
          results.textContent = "Zobraziť výsledky ("+format(index.select(query).length)+")";
        }
      }
      function searchOptions(input) {
        const menu = input.closest(".sf-menu"), term = searchKey(input.value.trim());
        const choices = all(".sf-choice",menu);
        for (const row of choices) row.hidden = !searchKey(window.KlerSK.value(find("input",row).value)).includes(term);
        find(".sf-choices p",menu).hidden = choices.some(row=>!row.hidden);
        find(".sf-choices",menu).scrollTop = 0;
      }
      function setForm(query) {
        for (const input of boxes) input.checked = query.getAll(input.name).includes(input.value);
        for (const input of prices) input.value = query.get(input.name) || "";
        for (const input of all('input[type="search"]')) {
          input.value = "";
          searchOptions(input);
        }
        counts(query);
        preview();
      }
      function collapse(focus=false) {
        if (!opened) return;
        const trigger = find(".sf-trigger",opened);
        trigger.setAttribute("aria-expanded","false");
        find(".sf-menu",opened).hidden = true;
        opened = null;
        if (!dialog.open) setForm(applied);
        if (focus) trigger.focus({preventScroll:true});
      }
      function toggle(group) {
        if (dialog.open && opened?.dataset.group==="price" && !error.hidden) {
          (prices.find(input=>!input.validity.valid) || prices[1]).focus();
          error.scrollIntoView({block:"nearest"});
          return;
        }
        const wasOpen = opened === group;
        collapse();
        if (wasOpen) return;
        opened = group;
        const trigger = find(".sf-trigger",group), menu = find(".sf-menu",group);
        trigger.setAttribute("aria-expanded","true");
        menu.hidden = false;
        if (dialog.open) {
          trigger.scrollIntoView({block:"nearest"});
        } else {
          menu.style.left = "0px";
          const offset = Math.min(0,root.getBoundingClientRect().right - menu.getBoundingClientRect().right);
          menu.style.left = offset+"px";
          menu.scrollIntoView({block:"nearest"});
        }
      }
      function closeDialog() {
        collapse();
        if (dialog.open) dialog.close();
        find(".sf-desktop").append(controls);
        for (const button of all("[data-apply]")) button.textContent = "Použiť";
        setForm(applied);
      }
      function commit(query) {
        applied = query;
        if (dialog.open) closeDialog();
        else if (opened) collapse(true);
        else setForm(applied);
        apply();
      }
      function reset(group) {
        for (const input of all("input",group)) {
          if (input.type==="checkbox") input.checked=false;
          else input.value="";
          if (input.type==="search") searchOptions(input);
        }
        preview();
      }
      root.addEventListener("input",event=>{
        if (event.target.type==="search") searchOptions(event.target);
        else if (controls.contains(event.target)) preview();
      });
      root.addEventListener("click",event=>{
        const button = event.target.closest("button");
        if (event.target===dialog && event.clientX < dialog.getBoundingClientRect().left) closeDialog();
        if (!button) return;
        const group = button.closest(".sf-group");
        if (button.matches(".sf-open")) {
          collapse();
          find(".sf-content").append(controls);
          for (const btn of all("[data-apply]")) btn.textContent = "Uložiť";
          dialog.showModal();
          find(".sf-content").scrollTop = 0;
          setForm(applied);
        } else if (button.matches("[data-close]")) closeDialog();
        else if (button.matches(".sf-trigger")) toggle(group);
        else if (button.matches("[data-apply]")) {
          if (dialog.open) collapse(true);
          else commit(draft());
        } else if (button.matches("[data-results]")) commit(draft());
        else if (button.matches("[data-clear]")) reset(group);
        else if (button.matches("[data-clear-all]")) setForm(new URLSearchParams());
        else if (button.matches("[data-reset]")) commit(new URLSearchParams());
        else if (button.matches("[data-remove]")) {
          const {remove,value} = button.dataset;
          const next = new URLSearchParams(applied);
          if (remove==="price") priceKeys.forEach(k=>next.delete(k));
          else next.delete(remove,value);
          commit(next);
        } else if (button.matches("[data-columns]")) {
          const count = button.dataset.columns;
          holder.querySelector(".ks-grid").style.setProperty("--columns",count);
          for (const item of all("[data-columns]")) item.setAttribute("aria-pressed",String(item===button));
        } else if (button.matches("[data-size]")) resize(button.dataset.size);
        else if (button.matches("[data-step-page]")) go(currentPage + Number(button.dataset.stepPage));
      });
      dialog.addEventListener("cancel",event=>{event.preventDefault();closeDialog();});
      controls.addEventListener("keydown",event=>{
        if (event.key==="Escape" && opened) {
          event.preventDefault();
          if (dialog.open && !error.hidden) closeDialog();
          else collapse(true);
        } else if (event.key==="Enter" && event.target.matches("input") && opened) {
          event.preventDefault();
          find("[data-apply]",opened).click();
        }
      });
      function outside(event) {
        if (!dialog.open && opened && !opened.contains(event.target)) collapse();
      }
      document.addEventListener("pointerdown",outside,{signal});
      document.addEventListener("focusin",outside,{signal});
      mobile.addEventListener("change",()=>{if (dialog.open) closeDialog(); else collapse();},{signal});
      page.addEventListener("keydown",event=>{
        if (event.key==="Enter") {event.preventDefault();page.blur();}
        if (event.key==="Escape") {page.value=currentPage;page.blur();}
      });
      page.addEventListener("change",()=>go(/^\d+$/.test(page.value.trim())?Number(page.value):currentPage));

      function refresh({number,total,size,count}) {
        currentPage = number;
        page.value = number;
        find("[data-total]").textContent = "z "+total;
        find('[data-step-page="-1"]').disabled = number<=1;
        find('[data-step-page="1"]').disabled = number>=total;
        for (const b of all("[data-size]")) b.setAttribute("aria-pressed",String(+b.dataset.size===size));
        find(".sf-sort span").textContent = sort.value==="source" ? "Zoradiť podľa" : sort.selectedOptions[0].textContent;
        const titleCount = holder.querySelector("[data-sf-count]");
        if (titleCount) titleCount.textContent = "("+format(count)+")";
        counts(applied);
        const tags = [];
        for (const [key,value] of applied) {
          if (priceKeys.includes(key)) continue;
          tags.push(`<button type="button" data-remove="${key}" data-value="${e(value)}" aria-label="${e(window.KlerSK.value(value))} – odstrániť">${e(window.KlerSK.value(value))}${cross}</button>`);
        }
        const price = priceKeys.filter(k=>applied.has(k)).map(k=>(k==="min"?"Od ":"Do ")+format(applied.get(k))+" CZK").join(" · ");
        if (price) tags.push(`<button type="button" data-remove="price" aria-label="Odstrániť cenový filter">${price}${cross}</button>`);
        find(".sf-open span").textContent = tags.length ? " ("+tags.length+")" : "";
        chips.hidden = !tags.length;
        chips.innerHTML = tags.length ? tags.join("")+'<button type="button" data-reset>Zrušiť všetky filtre</button>' : "";
      }
      function restore(params) {
        applied = index.read(params);
        closeDialog();
      }
      return {restore,refresh};
    }
    return {html,mount,serialize,select:()=>index.select(applied)};
  }
  Object.assign(catalog,{buildFilters,createIndex});
})();
