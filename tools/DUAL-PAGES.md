# Hotel Orákulum na dvoch adresách

Jediný zdroj hry je `main` v `hotel-orakulum/hotel-orakulum.github.io`. V tejto vetve prípravy sa nič nevydáva. Produkčný postup po zapnutí z každého vydania pripraví jeden balík pre oba weby.

| Adresa | Repozitár a zdroj v Settings → Pages |
| --- | --- |
| https://hotel-orakulum.github.io/ | `hotel-orakulum/hotel-orakulum.github.io`, GitHub Actions, prázdna vlastná doména |
| https://hotel-orakulum.eu/ | `hotel-orakulum/hotel-web`, Deploy from a branch, `main`, `/ (root)`, vlastná doména `hotel-orakulum.eu` |

Pôvodná inštalácia sa aktualizuje z pôvodnej adresy. Obe inštalácie vytvárajú odkazy a obrázky s adresou hotel-orakulum.eu. Ak hráč prejde na druhú adresu, musí si cez Stiahnuť zálohu pokroku a Nahrať zálohu preniesť uloženú hru. Zmeny medzi adresami sa nesynchronizujú.

## Prvé nastavenie

1. Overiť vlastníctvo domény v organizácii `hotel-orakulum` cez Settings → Pages. Overovací TXT záznam ponechať v DNS.
2. V čistom repozitári `hotel-orakulum/hotel-web` stačí vytvoriť README a nastaviť Pages podľa tabuľky. Súbor `CNAME` musí obsahovať presne `hotel-orakulum.eu`. Do tohto repozitára nekopírovať zdrojový kód. Automatizácia nahradí iba súbory uvedené v jej vlastnom zozname `.hotel-files`.
3. Po priradení domény k druhému webu nasmerovať hlavnú doménu na štyri adresy GitHub Pages a `www` cez CNAME na `hotel-orakulum.github.io`. Skontrolovať certifikát a zapnúť Enforce HTTPS. Postup je v [dokumentácii GitHubu](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
4. Vytvoriť fine-grained token pre organizáciu `hotel-orakulum` obmedzený výhradne na `hotel-web` s oprávnením Contents → Read and write. Použiť účet s overeným e-mailom a právom publikovať Pages v tomto repozitári. V prípade potreby schváliť prístup v organizácii. V zdrojovom repozitári pridať token ako tajomstvo `HOTEL_MIRROR_TOKEN` v prostredí `github-pages`, ktoré povoľuje nasadenie iba z `main`. Token nevkladať do kódu ani chatu. Pred vypršaním ho vymeniť.
5. Až pri spustení skontrolovať, že zdrojový repozitár nemá vlastnú doménu ani súbor `CNAME`. Prepnúť jeho Settings → Pages → Source na GitHub Actions. V Settings → Secrets and variables → Actions → Variables nastaviť `HOTEL_DUAL_ENABLED` na `true`. Preniesť otestovanú verziu z prípravnej vetvy vrátane nástrojov a workflow do `main` po kontrole zmien voči aktuálnej hre. Ak je workflow už v `main`, spustiť ho cez Actions → Hotel Orákulum · obe adresy → Run workflow → main.
6. Kontrola vydania čaká na `version.json` s rovnakým commitom a zhodnú verziu `sw.js` na oboch adresách. Presmerovanie pôvodnej adresy sa považuje za chybu. Pri prvej aktualizácii otestovať otvorenie starej inštalácie, voľbu Obnoviť a zachovanie pokroku.

## Overenie bez publikovania

V čistej pracovnej kópii s Node 24 a Python 3.12 použiť dočasné prostredie. Priečinok výstupu nesmie existovať.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
node tools/build-site.mjs "$(mktemp -d)/site" "$(git rev-parse HEAD)"
```

## Ak nastane chyba

Dva weby sa môžu krátko líšiť. Najprv sa overí nový web, potom sa vydá rovnaký balík na pôvodnej adrese. Ak nový web neprejde kontrolou, pôvodný zostane na poslednej verzii. Skontrolovať Actions, platnosť tokenu, DNS, certifikát a vetvu Pages. Po oprave spustiť celý workflow z aktuálneho `main`. Ak treba vrátiť vydanie, použiť nový revert commit v `main`. Premenná `HOTEL_DUAL_ENABLED=false` zastaví ďalšie vydania, na webe ponechá poslednú zverejnenú verziu. Počas vypnutia automatizácie ponechať zdroj Pages nastavený na GitHub Actions.
