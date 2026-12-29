# KLER Praha • pravidla pro práci na webu

Platí pro celý repozitář `mjedon/klerpraha`. Codex a Claude Code se při úpravách střídají. Společným výchozím bodem je poslední commit na GitHubu ve větvi `staging`.

## Než začneš

1. Přečti [historii změn](CHANGELOG.md). Ověř repozitář, aktuální větev, stav pracovních souborů a poslední commit na `origin/staging`.
2. Pokud máš rozpracované cizí změny nebo nesouhlasí historie, zachovej je a popiš rozdíl. Nic automaticky nemaž, neodkládej ani nepřepisuj.
3. Pro čistou místní kopii použij `git fetch origin`, `git switch staging` a `git pull --ff-only origin staging`. V oddělené pracovní větvi ověř, že vychází z aktuálního `origin/staging`. Přes GitHub API si ulož SHA výchozího commitu.
4. Upravuj pouze soubory potřebné pro zadaný úkol. Soubory ve webovém kořeni mohou být veřejně dostupné. Nikdy nezapisuj tokeny, hesla, adresy webhooků, osobní údaje zákazníků ani místní konfiguraci.

## Struktura webu

- Německá verze začíná v `templates/index.html`, slovenská v `templates/slovensky.html`. Adresy `/de/` a `/sk/` obsluhuje `catalog-page.php` přes `.htaccess`. Kořen webu přesměruje na český web KLER. Staré odkazy do katalogu zachovávají parametry. Přepínač v `languages.js` zachovává parametry stránky.
- Katalog, oblíbené a košík obsluhují `shop.js` a `sk/shop.js`. Zachovej identifikátory produktů, obě jazykové verze, odkazy a kompatibilitu uložených položek.
- Fotografie načítá `catalog-image.php` podle indexů v `assets-bundles/`. Pro výměnu jedné fotografie lze vložit skutečný soubor na původní relativní cestu. Neměň obsah archivů bez odpovídající obnovy indexů.
- VEDOS nasazuje kořen větve přímo do webového adresáře. V repozitáři není povinný sestavovací krok. Změny pravidel hostingu a publikování vyžadují zvláštní zadání.

## Ověření a předání práce

1. Zkontroluj rozdíly a spusť `git diff --check`. Změněný JavaScript zkontroluj pomocí `node --check soubor.js`, PHP pomocí `php -l soubor.php`, pokud máš nástroje k dispozici.
2. U funkčních změn ověř dotčené stránky v obou jazycích na počítači i mobilu. Podle zásahu vyzkoušej hledání, filtry, stránkování, galerii, oblíbené a košík. Testovací položky po sobě odeber. Neodesílej objednávky ani formuláře zákazníků.
3. Zapiš podstatnou změnu do části „Připraveno k vydání“ v [CHANGELOG.md](CHANGELOG.md). Neoznačuj ji za vydanou na produkci před skutečným nasazením.
4. Před publikováním znovu porovnej výchozí SHA s aktuálním `origin/staging`. Pokud mezitím přibyla práce, zkontroluj rozdíly, bezpečně začleň změny a testy zopakuj. Při nejasném konfliktu zastav a vyžádej rozhodnutí. Nikdy nepoužívej force push.
5. Odesílej pouze schválené změny do `staging` nebo vytvoř pull request s cílem `staging`. Přes API vyžaduj shodu původního SHA. Změna ve větvi `staging` spouští automatické nasazení na [testovací web](https://test.kler-praha.cz/).
6. Ověř výsledek na běžné adrese i po přímém otevření změněné stránky. Při podezření na starou mezipaměť porovnej odpověď s adresou doplněnou o parametr `v` s krátkým SHA. Předej stručný souhrn, SHA, odkaz na náhled, výsledky testů a zbývající omezení.

## Vydání na ostrý web

- Do `main` nikdy přímo nezapisuj. Neprováděj merge do `main`, neschvaluj vlastní vydání, nezapínej automatické sloučení a neobcházej pravidla GitHubu. Nepřepínej prostředí ani nespouštěj produkční nasazení v administraci VEDOS.
- Na žádost vlastníka připrav pull request z `staging` do `main`. Uveď přesný poslední commit, rozsah změn, ověřené stránky a případná rizika.
- Vlastník `mjedon` osobně zkontroluje náhled a rozdíly a rozhodne o sloučení na GitHubu. Pokud se změní poslední commit, vyžádej si novou kontrolu. Souhlas s úpravou testovacího webu není souhlas s vydáním.
- Po vydání ověř [ostrou doménu](https://kler-praha.cz/) i [variantu www](https://www.kler-praha.cz/) a teprve poté zaznamenej vydání.
