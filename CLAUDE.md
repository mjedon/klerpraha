# KLER Praha • Claude Code

@AGENTS.md

Společná pravidla jsou v [AGENTS.md](AGENTS.md). Pokud je prostředí nenačetlo automaticky, otevři je před první úpravou. Pro předání práce s Codexem používej [CHANGELOG.md](CHANGELOG.md) a historii GitHubu.

## Každá nová relace

- Ověř, že pracuješ s `mjedon/klerpraha`. Začni od aktuálního `origin/staging`. Výchozí větev repozitáře `main` slouží ostrému webu.
- V cloudu pracuj ve větvi dané relace. Před vytvořením pull requestu výslovně zkontroluj cílovou větev `staging`. Samotný push do pracovní větve neznamená, že je změna na testovacím webu.
- Při místní práci na `staging` po kontrole změn a testech odešli jen zamýšlený commit příkazem `git push origin staging`. Pokud byl push odmítnut, nejprve porovnej historii. Nepoužívej `--force` ani `--force-with-lease`.
- Nikdy neslučuj do `main`, nepovoluj automatické sloučení ani neměň ochranu větve. Vydání potvrzuje osobně vlastník na GitHubu.
- Na konci uveď větev, SHA nebo odkaz na pull request, ověřené chování a co ještě čeká na ověření. Rozlišuj stav „čeká na sloučení“ a „ověřeno na test.kler-praha.cz“.
