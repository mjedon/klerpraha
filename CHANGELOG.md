# Historie změn KLER Praha

Vývoj probíhá ve větvi [staging](https://github.com/mjedon/klerpraha/tree/staging). Produkční větev je [main](https://github.com/mjedon/klerpraha/tree/main). Záznamy níže popisují prostředí, ve kterém byla změna ověřena.

## Připraveno k vydání

### Adresy jazykových verzí

- Domovská stránka / přesměruje na https://kler.eu/cz/. Německý katalog je na /de/ a slovenský na /sk/. Přepínač zachová zobrazený produkt, parametry i kotvu.
- Původní odkazy na katalog včetně /slovensky a /index.html přejdou na odpovídající jazykovou adresu. Odkazy v obou PDF používají nové cesty přímo.
- Statické soubory i stahování katalogů využívají společné cesty z kořene webu.

### Mezipaměť a automatické verzování souborů

- Apache předává obě jazykové stránky skriptu catalog-page.php. Verze místních souborů vychází z adresáře nasazení a metadat souborů. Při výměně katalogů se odkazy změní bez ručního přepisování HTML. Stejnou verzi používají dynamické galerie a písma.
- Produkční HTML má platnost 5 minut, PDF, JS a CSS 1 hodinu, fotografie, videa a písma 30 dní. Testovací HTML, JS a CSS vyžadují ověření při dalším použití. Šablony jsou v templates/. Odkazy na PDF používají catalog-download.php, protože VEDOS nastavuje statickým PDF platnost 30 dní. Původní přímé adresy PDF mohou zůstat v mezipaměti.

## Vydáno na ostrý web

### Odkazy v PDF katalozích • [PR 2](https://github.com/mjedon/klerpraha/pull/2)

- V obou katalozích vede všech 32 odkazů na katalog, místnosti, produkty a showroom na https://kler-praha.cz v příslušném jazyce. Vzhled všech 12 stran zůstal stejný.

### 0.0.2 • 29. 12. 2026

- [Vydání katalogu](https://github.com/mjedon/klerpraha/pull/1) ověřeno na kler-praha.cz i www.kler-praha.cz v obou jazycích.

### Dokumentace • 29. 12. 2026

- Přidána společná pravidla pro Codex a Claude Code v [AGENTS.md](AGENTS.md), pokyny pro Claude Code v [CLAUDE.md](CLAUDE.md) a tato historie změn.
- Popsáno předání práce přes `staging` a osobní kontrola vlastníka před vydáním na `main`. Úprava dokumentace nemění chování webu.

### 0.0.2 • testovací web • 29. 12. 2026

- [10ddb53](https://github.com/mjedon/klerpraha/commit/10ddb531f5af03a8a3fd4dd0cc75a0e5d5dbf54e) – přenesena německá a slovenská verze katalogu KLER včetně 2 293 produktů, 46 kolekcí, fotografií, videí a PDF.
- Zachováno vyhledávání, filtry, stránkování, galerie a ukládání oblíbených položek a košíku v prohlížeči. Dokončení objednávky probíhá na KLER.eu.
- [d1fa0bd](https://github.com/mjedon/klerpraha/commit/d1fa0bdbaa65828e621084da2f874c8f83c230d0) – upraveny odkazy na německé kolekce a pravidla mezipaměti pro HTML, CSS a JavaScript na testovací doméně.
- Ověřeny [německá verze](https://test.kler-praha.cz/), [slovenská verze](https://test.kler-praha.cz/slovensky), [kolekce](https://test.kler-praha.cz/?page=inspirace/doporucene-kolekce) a [sedačky](https://test.kler-praha.cz/?category=sedacky). Při kontrole zůstala na produkci verze 0.0.1.

### 0.0.1 • 29. 12. 2026

- [a2abb22](https://github.com/mjedon/klerpraha/commit/a2abb22d5b673affc04be5e09aca049005b3df9e) – první testovací stránka KLER PRAHA na ostré doméně.
- Následný test oddělení prostředí potvrdil, že se dočasný ověřovací soubor objevil pouze na testovací doméně. Po ověření byl z větve `staging` odstraněn.
