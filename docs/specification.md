# ParkPoint Špecifikácia

## Úvod

ParkPoint je mobilná a webová aplikácia, ktorá spája ľudí hľadajúcich krátkodobé parkovanie s ľuďmi, ktorí majú vlastné parkovacie miesto a chcú ho ponúknuť na prenájom, keď ho sami nevyužívajú. Jeden účet umožňuje obe strany: ten istý používateľ si môže miesto raz prenajať a inokedy prenajať svoje vlastné. Rezervácie sú okamžité, bez schvaľovania majiteľom, a platba prebieha cez Stripe pred vstupom na miesto.

## Režimy

Používateľ má jeden účet a dva režimy: režim zákazníka a režim majiteľa. Režim zákazníka je predvolený. Medzi režimami sa prepína v profile veľkým viditeľným slide buttonom umiestneným hore.

Režim zákazníka slúži na hľadanie, rezerváciu a platbu parkovania. Po registrácii je okamžite plne funkčný, platobnú kartu si zákazník pridá v profile; bez uloženej karty môže zaplatiť cez Google Pay.

Režim majiteľa slúži na ponúkanie vlastných miest, nastavenie ich podmienok, prijímanie rezervácií a výplaty. Pred prvým zverejnením miesta alebo prijatím platby je potrebná dodatočná registrácia majiteľa (postavenie, obchodné alebo osobné údaje, Stripe Connect, vyhlásenie poskytovateľa miesta). Dá sa preskočiť; nedokončená registrácia blokuje zverejnenie miesta a výplatu, ostatné funkcie zákazníka zostávajú dostupné.

## Navigácia

Spodná lišta má tri záložky v každom režime. Záložka v strede je hlavná a otvorí sa po prihlásení alebo prepnutí režimu.

Režim zákazníka zľava doprava: **Rezervácie, Mapa (hlavná), Profil**.

Režim majiteľa zľava doprava: **Moje miesta, Prehľad (hlavný), Profil**.

Profil je v oboch režimoch ten istý základ. V režime majiteľa sa k nemu pridávajú samostatné položky navyše (Platby a výplaty, Obchodné údaje, Vyhlásenie poskytovateľa miesta, Notifikácie majiteľa, Daňové nastavenia), ktoré sa zobrazujú priamo, bez obalovania pod jednu sekciu.

Predikcia dostupnosti parkovania nie je samostatná záložka. Je to vrstva mapy, ktorá sa zapína a vypína tlačidlom „Predikcia" priamo na mape.

## Zoznam obrazoviek

### 1. Úvodná obrazovka
Po stiahnutí aplikácie sa neotvorí hneď mapa, ale obrazovka s logom a možnosťami „Prihlásiť sa" a „Vytvoriť účet".

### 2. Prihlásenie
Prihlásenie pomocou e-mailu a hesla. Pri chybných údajoch zobraziť hlásenie. Umožniť prechod na registráciu a obnovu hesla. Po úspešnom prihlásení otvoriť hlavnú záložku aktuálneho režimu.

### 3. Registrácia
Vytvorenie účtu: meno, priezvisko, e-mail, heslo a jeho potvrdenie, dátum narodenia. Aplikácia overí vek aspoň 18 rokov. Potvrdenie podmienok používania (vrátane zmluvnej pokuty 10 EUR za prekročenie rezervácie o viac ako 15 minút) a ochrany osobných údajov. Tento súhlas sa dáva raz pri registrácii a pri jednotlivých rezerváciách sa už znova nezaškrtáva. Telefón a platobná metóda nie sú povinné a dajú sa doplniť neskôr. Po odoslaní pošle overovací e-mail a zobrazí obrazovku s informáciou o doručení a tlačidlom „Odoslať znova". Odkaz v e-maile aktivuje účet.

### 4. Zabudnuté heslo
Vyžiadať obnovu cez e-mail. Overiť odkaz alebo kód a nastaviť nové heslo. Zobraziť aj stav neplatného alebo vypršaného odkazu.

### 5. Povolenia aplikácie
Zobraziť stav prístupu k polohe, upozorneniam, kamere a fotografiám. Umožniť otvorenie príslušných nastavení telefónu. Bez povolenej polohy zachovať ručné vyhľadávanie adresy.

### 6. Hlavná mapa (hlavná záložka režimu zákazníka)
Statické rozloženie. Bez hlavičky: mapa vypĺňa celú obrazovku a nad ňou je jedno vyhľadávacie pole adresy, v ktorom je aj tlačidlo filtre. Mapa sa neposúva ručne; výber adresy zameria mapu a odporúčané miesta na ňu, tlačidlo „Moja poloha" ich vráti k aktuálnej polohe zákazníka. Parkovacie miesta pre zvolený termín sú na mape pin. Pin ukazuje presnú polohu miesta: backend vracia uložené súradnice v poli `position`. Presná adresa sa zobrazuje až po zaplatení. Testovacie frontendové dáta používajú rovnaké pevné súradnice ako backend. Na mape nie je žiadny okruh. V spodnej časti mapy je karta odporúčaného najbližšieho miesta; po stranách vykúkajú susedné karty a potiahnutím do strany sa dá prejsť na ďalšie miesto. Na mape sú tlačidlá „Predikcia" (zapne a vypne vrstvu farebných zón podľa dostupnosti) a „Moja poloha". Ťuknutím na vyhľadávacie pole sa otvorí obrazovka hľadania adresy s rovnakým vyhľadávacím poľom a navigáciou: namiesto mapy sú nedávno hľadané adresy, počas písania sa zobrazujú návrhy a tlačidlo filtre sa nezobrazuje. Ak sa adresa nenájde alebo je história prázdna, obrazovka to napíše. Kliknutím na značku alebo kartu sa otvorí karta miesta ako prekrytie zo spodu. Filtre sa otvoria z vyhľadávacieho poľa ako prekrytie zo spodu: termín (dátum, začiatok a koniec), cena za hodinu a typ miesta (vonkajšie alebo kryté). Termín parkovania sa volí vo filtroch. Tlačidlo „Použiť" uloží filtre a výsledky aktualizujú mapu.

### 7. Rezervácie (záložka režimu zákazníka)
Obsahuje tri záložky: Aktuálne (prebiehajúce a budúce rezervácie), História (ukončené, stornované a odstúpené) a Uložené (obľúbené miesta, ktoré si zákazník uložil záložkou v detaile miesta). Pri každej rezervácii miesto, termín, cena a skutočný stav. Pri prebiehajúcej rezervácii aj zostávajúci čas, a tlačidlo „Navigovať". Kód vstupu sa na karte aktuálnej rezervácie zobrazí až vtedy, keď ho server sprístupní (5 minút pred začiatkom, alebo hneď po zaplatení, ak bola rezervácia zaplatená po uplynutí lehoty na bezplatné storno); dovtedy sa na karte nezobrazuje. Kód je aj v detaile rezervácie. Ťuknutie na kartu otvorí detail rezervácie. V detaile ukončenej rezervácie je tlačidlo „Znova rezervovať", ktoré vytvorí novú rezerváciu rovnakého miesta.

### 8. Prehľad (hlavná záložka režimu majiteľa)
Prvá obrazovka po prepnutí do režimu majiteľa. Obsahuje súhrn príjmov (dnes, tento týždeň, tento mesiac) s grafom a časť „Moje miesta dnes“: pre každé miesto kartu s počtom dnešných rezervácií a so zelenou bodkou, ak práve niektorá prebieha. Ťuknutie na kartu otvorí časovú os miesta. Nedokončené úlohy (napríklad „Dokončite registráciu majiteľa", „Dokončite overenie Stripe") a otvorené prípady sa zobrazujú v notifikáciách, nie v Prehľade.

**Časová os miesta.** Hore je sedem dní počnúc dneškom a kalendár s predchádzajúcim, aktuálnym a nasledujúcim mesiacom. Os pre vybraný deň ukazuje otvorené okná, rezervácie odlíšené podľa stavu (ukončená, prebieha, nadchádzajúca) a voľných 10 minút pred rezerváciou a po nej. Rezervácia cez polnoc je viditeľná v oboch dňoch. Ak v daný deň miesto nemá okno ani rezerváciu, obrazovka to napíše. Ťuknutie na rezerváciu otvorí jej detail (časť 9a).

### 9. Moje miesta (záložka režimu majiteľa)
Vlastné ponuky s fotografiou, adresou, cenou a aktuálnym stavom (aktívne, pozastavené, čakajúce na doplnenie). Stav „čakajúce na doplnenie“ má miesto iba dovtedy, kým majiteľ nedokončí dodatočnú registráciu; zákazníkom sa zatiaľ nezobrazuje. Povinné údaje miesta (titulná fotografia, cena a dostupnosť) sa nedajú zmazať, iba zmeniť. Pridávanie, úprava a odstraňovanie inzerátov. Dočasné pozastavenie celej ponuky a blokovanie konkrétnych časov (pozri Upraviť parkovacie miesto). Rezervácie miesta sú na jeho časovej osi, ktorá sa otvára z Prehľadu (časť 8). Pri rozkliknutí konkrétneho miesta sa zobrazia zárobky z tohto miesta. Tlačidlo „Nahlásiť prekročenie času" je v detaile rezervácie po jej skončení (časť 9a). Akcie s miestom (upraviť, pozastaviť, vymazať) sú v menu troch bodiek na karte miesta. Tlačidlo „Pridať miesto" je pripnuté dole.

### 9a. Detail rezervácie (majiteľ)
Otvorí sa z časovej osi miesta ako list zo spodu, nie ako samostatná obrazovka. Stav (prebieha, nadchádzajúca, ukončená) a termín; pri prebiehajúcej zostávajúci čas, pri dnešnej nadchádzajúcej čas do začiatku, pri neskoršej deň a dĺžka, pri ukončenej dĺžka. Vozidlo (model, EČV, farba a fotografia, ak ju zákazník pridal). Zákazník: krstné meno s prvým písmenom priezviska (napríklad „Jana H.“) a telefónne číslo s tlačidlami „Zavolať" a „Poslať SMS"; číslo je dostupné do 30 dní po skončení rezervácie. Zárobok majiteľa z tejto rezervácie. Po skončení rezervácie je v liste tlačidlo „Nahlásiť prekročenie času" (časť 37).

### 10. Profil
Zobraziť meno, profilovú fotografiu, e-mail a telefón (ak je doplnený). Fotografia nie je povinná; bez nej sa zobrazí farebný kruh s iniciálami. Hore veľký viditeľný slide button na prepínanie medzi režimom zákazníka a režimom majiteľa. Spoločné položky profilu (v oboch režimoch): upraviť profil, moje vozidlá, platobné karty, nastavenia a bezpečnosť, zoznam prípadov, notifikácie, pomoc a reklamácia, podmienky používania, ochrana osobných údajov, o aplikácii (verzia aplikácie a kontakt, bez samostatnej obrazovky), odhlásiť sa. Úprava profilu sa otvára tlačidlom „Upraviť profil" pod menom. V režime majiteľa sa k nim pridávajú samostatné položky navyše, priamo viditeľné bez obalovania: platby a výplaty, obchodné údaje, vyhlásenie poskytovateľa miesta (posledná prijatá verzia a dátum), notifikácie majiteľa (nastavenie samostatné od zákazníckych) a daňové nastavenia.

### 11. Karta miesta na mape
Vyskakovacie prekrytie zo spodu na hlavnej mape nad stmavenou mapou. Zatvára sa potiahnutím úchytu nadol alebo ťuknutím na stmavenú plochu. Obsahuje fotografiu, názov, mestskú časť, cenu a vzdialenosť. Pin na mape už zobrazuje presnú polohu; presná adresa sa sprístupní až po zaplatení. Vzdialenosť je vzdušnou čiarou od miesta, kde sa zákazník práve nachádza. Čas chôdze sa nezobrazuje. Tlačidlo „Rezervovať" otvorí výber termínu. Detail miesta sa otvorí potiahnutím karty nahor alebo ťuknutím na jej hornú časť (úchyt a názov); samostatné tlačidlo naň nie je.

### 12. Detailné informácie o mieste
Fotografie, presná poloha na mape, cena, vzdialenosť, typ miesta, spôsob vstupu, výškový limit, kapacita a informácia, v ktorých z najbližších 7 dní je miesto voľné (presné voľné časy sa zobrazia až pri výbere času). Presná adresa a popis miesta sa pred zaplatením nezobrazujú; popis môže prezradiť adresu a pokyny na vstup. Zákazník ich uvidí v detaile rezervácie po zaplatení. Poskytovateľ a jeho postavenie (obchodník alebo súkromná osoba). Tlačidlo „Rezervovať miesto" otvorí výber termínu. Pri ponuke je tlačidlo „Nahlásiť inzerát".

### 13. Rezervovať miesto
Výber dátumu, začiatku a konca parkovania. Čas sa vyberá na časovej osi po 10 minútach, najkratšia rezervácia trvá 30 minút. Termín zostáva podľa filtra, dá sa upraviť. Vybrať vozidlo z vozidiel uložených v profile. Priebežne počítať a zobrazovať konečnú cenu vrátane poplatku ParkPoint; v súhrne sa cena už len rozpíše, nezvýši sa. Cena sa počíta za skutočný čas: rezervácia cez noc, keď sa mení čas, trvá o hodinu dlhšie (október) alebo kratšie (marec), než ukazujú hodiny, a súhrn to pod cenou vysvetlí. Umožniť vybrať iba dostupný termín: v kalendári sú označené dni s voľným časom a na časovej osi sa dá vybrať len voľný čas. Obsadené časy sú na nej zobrazené bez podrobností o cudzích rezerváciách. Dostupnosť sa pred platbou overí znova; ak si termín medzitým rezervoval niekto iný, zákazník vyberie iný čas. Po potvrdení prejsť na súhrn a platbu.

### 14. Súhrn a platba
Zobrazenie miesta, poskytovateľa a jeho postavenia, presnej polohy na mape a presnej adresy po zaplatení, termínu, vozidla s EČV, konečnej ceny s rozpisom poplatkov (cena miesta, poplatok ParkPoint, DPH) a stručných pravidiel: bezplatné storno do 60 minút pred začiatkom, predĺženie v detaile rezervácie, ak je miesto voľné, zmluvná pokuta 10 EUR pri prekročení času o viac ako 15 minút a právo odstúpiť od zmluvy do 14 dní, ktoré po úplnom poskytnutí služby zaniká. Súhlas s podmienkami používania a so zmluvnou pokutou dal zákazník pri registrácii, pri platbe sa nezaškrtáva. Ako sa rieši súhlas so skorším začatím služby, je v otvorených bodoch. Pod cenou je časť „Platba“ s vybraným spôsobom platby. Najprv je vybraná predvolená karta, a ak zákazník nemá uloženú žiadnu, Google Pay. Ťuknutím sa otvorí list „Spôsob platby“ so všetkými uloženými kartami a s Google Pay. Nová karta sa tu nepridáva, iba v profile (Platobné karty). Objednávku zákazník potvrdí tlačidlom „Zaplatiť". Po úspešnom dokončení zobraziť potvrdenie s číslom rezervácie a odoslať ho aj e-mailom. Tlačidlo „Pokračovať" v potvrdení otvorí mapu s rezervovaným miestom. Po neúspešnej platbe obrazovka napíše, že platba neprebehla a nič sa nestiahlo. Zákazník môže tlačidlom „Zmeniť spôsob platby“ otvoriť ten istý list a tlačidlom „Zaplatiť znova“ platbu zopakovať, bez vytvorenia duplicitnej rezervácie.

### 14a. Mapa po zaplatení
Hlavná mapa so zvýrazneným rezervovaným miestom. V spodnej časti karta s presnou adresou, termínom, kódom vstupu (od jeho sprístupnenia) a tlačidlom „Navigovať", ktoré otvorí Google Maps. Ostatné miesta sa nezobrazujú, kým je karta otvorená.

### 15. Detail rezervácie
Otvorí sa zo záložky Rezervácie. Obsahuje fotografiu, presnú adresu, číslo rezervácie, termín, vozidlo, zaplatenú sumu, stav a popis miesta s pokynmi na vstup. Prípadný vstupný kód, ak ho majiteľ zadal, sa zobrazí až 5 minút pred začiatkom rezervácie; ak zákazník zaplatil po uplynutí lehoty na bezplatné storno, zobrazí sa hneď po zaplatení. Zákazník dostane upozornenie, že kód je k dispozícii; text kódu upozornenie neobsahuje. Zobrazený kód sa uloží do pamäte aplikácie. Pri zmene kódu po jeho sprístupnení sa kód aktualizuje a zákazník dostane upozornenie. Tlačidlo „Navigovať na miesto" otvorí Google Maps s presnou polohou miesta; vlastná navigácia v aplikácii nie je. Tlačidlo „Upraviť" najprv overí dostupnosť a prípadnú zmenu ceny. Prístup k dokladu. Možnosť predĺženia rezervácie, ak je termín ešte voľný; pred predĺžením sa zobrazí doplatok a vyžiada sa výslovné potvrdenie. V spodnej časti detailu sú tri samostatné tlačidlá: „Stornovať rezerváciu" (najneskôr 60 minút pred začiatkom rezervácie), „Odstúpiť od zmluvy" (zákonné 14-dňové právo) a „Reklamácia / Nahlásiť problém" (vytvorí prípad).

### 16. Storno rezervácie
Bezplatné storno je možné najneskôr 60 minút pred začiatkom rezervácie. Pred stornom okno s potvrdením: zostávajúci čas na bezplatné storno a výška vrátenej sumy (celá uhradená suma vrátane poplatku ParkPoint do 14 dní). Tlačidlá „Stornovať" a „Ponechať". Aj v každom inom potvrdzovacom okne (napríklad vymazanie miesta, vozidla alebo karty, odstránenie okna dostupnosti) sa druhé tlačidlo volá „Ponechať". Jedinou výnimkou je okno „Nahradiť jednorazové okná?", kde sa volá „Zrušiť", lebo pri nahradení nie je jasné, čo by sa malo ponechať. Po uplynutí lehoty rezervácia pokračuje; samostatné odstúpenie a reklamácia sú dostupné cez samostatné tlačidlá.

### 17. Odstúpenie od zmluvy
Formulár zobrazený v spodnej časti detailu rezervácie, oddelený od storna a reklamácie. Rovnaký formulár je dostupný aj v nastaveniach účtu pre zmluvu o používaní účtu. Umožňuje uviesť alebo potvrdiť meno a priezvisko, identifikovať zmluvu a zadať e-mail na potvrdenie. Tlačidlo „Potvrdiť odstúpenie od zmluvy". Po odoslaní potvrdenie e-mailom.

### 18. Notifikácie
Notifikácie sú zoskupené podľa dňa (dnes, včera, staršie). Prečítané a neprečítané sa rozlišujú. Nadpis aj text sa musia zmestiť do jedného riadku. Kliknutím sa otvorí súvisiaca rezervácia alebo informácia. K dispozícii je tlačidlo „Označiť všetko ako prečítané“.

#### Notifikácie pre zákazníka

| Notifikácia | Obsah | Príklad nadpisu | Príklad textu |
|---|---|---|---|
| Potvrdenie rezervácie a platby | Názov miesta, dátum, čas a zaplatená suma. | „Rezervované za 2,70 €“ | „Parkovisko Štúrova, 08:00 – 11:00.“ |
| Neúspešná platba | Ďalší postup. | „Platba sa nepodarila“ | „Skúste inú platobnú metódu.“ |
| Pripomenutie začiatku parkovania | Čas začiatku a názov miesta. | „Parkovanie začína o 08:00“ | „Parkovisko Štúrova.“ |
| Sprístupnenie vstupného kódu | Kód samotný sa neuvádza. | „Kód vstupu je dostupný“ | „Nájdete ho v detaile rezervácie.“ |
| Upozornenie na koniec rezervácie | Odošle sa 10 minút pred koncom parkovania. | „Rezervácia končí o 10 minút“ | „Parkovisko Štúrova, do 11:00.“ |
| Zmena vstupného kódu | Zmena kódu pri rezervovanom mieste. | „Majiteľ zmenil kód vstupu“ | „Nájdete ho v detaile rezervácie.“ |
| Stornovanie rezervácie | Potvrdenie storna a vrátená suma, ak sa platba vracia. | „Rezervácia bola stornovaná“ | „Štúrova, vrátené 2,70 €.“ |
| Zmena podmienok používania | Upozornenie na aktualizáciu podmienok. | „Nové podmienky“ | „Prečítajte si zmeny.“ |

#### Notifikácie pre majiteľa

| Notifikácia | Obsah | Príklad nadpisu | Príklad textu |
|---|---|---|---|
| Nová zaplatená rezervácia | Názov miesta a čas rezervácie. | „Nová rezervácia“ | „Mlynská, 19:00 – 22:00.“ |
| Zverejnenie ponuky | Miesto je viditeľné pre zákazníkov. | „Ponuka je zverejnená“ | „Garáž Hlavná.“ |
| Stornovanie rezervácie zákazníkom | Stornovaný termín a miesto. | „Rezervácia bola stornovaná“ | „Mlynská, 10. 12. 09:00 – 11:00.“ |
| Nedokončené overenie Stripe | Overenie potrebné na vyplácanie zárobkov. | „Dokončite overenie Stripe“ | „Inak vám nemôžeme vyplácať.“ |
| Nedokončená registrácia majiteľa | Výzva na doplnenie registrácie. | „Dokončite registráciu“ | „Zaberie pár minút.“ |

Upozornenia na zmenu stavu prípadu, otvorený prípad a odoslanú výplatu patria tiež medzi notifikácie, ich texty zatiaľ nie sú určené.

### 19. Upraviť profil
Upraviť meno, priezvisko, e-mail a telefón. Skontrolovať správnosť údajov a uložiť zmeny. Pri zmene kontaktného údaja vyžiadať jeho overenie. Prechod na zmenu profilovej fotografie.

### 20. Zmeniť fotografiu
Prekrytie zo spodu s možnosťami vybrať fotografiu z galérie, odfotiť alebo odstrániť aktuálnu fotografiu. Po odstránení sa namiesto nej zobrazí farebný kruh s iniciálami. Po výbere alebo odfotení náhľad s tlačidlami „Uložiť fotografiu" a „Vybrať inú". Pri odmietnutí prístupu ku kamere či galérii vysvetliť ďalší postup.

### 21. Moje vozidlá
Zobraziť uložené vozidlá a označiť predvolené. Pridať vozidlo. Menu troch bodiek ponúkne úpravu, odstránenie a nastavenie predvoleného vozidla. Zmena vozidla v profile nesmie automaticky prepísať vozidlo v existujúcej rezervácii.

### 22. Pridať alebo upraviť vozidlo
Značka, model, EČV, farba, rok výroby a fotografia. Skontrolovať údaje a uložiť vozidlo pre ďalšie rezervácie.

### 23. Platobné karty
Uložené karty s maskovaným číslom a označením predvolenej karty. Pridanie, odstránenie a zmena predvolenej karty.

### 24. Pridať platobnú kartu
Pridať kartu cez platobnú bránu Stripe a zobraziť výsledok overenia. Údaje o karte spracúva platobný poskytovateľ.

### 25. Nastavenia a bezpečnosť
Otvorenie zmeny hesla, ochrany údajov, povolení aplikácie, podmienok používania a informácií o aplikácii. Funkcia „Odstúpiť od zmluvy" pre zmluvu o používaní účtu. Tlačidlo „Odhlásiť sa" ukončí prihlásenie a otvorí úvodnú obrazovku.

### 26. Zmeniť heslo
Aktuálne heslo, nové heslo a jeho potvrdenie. Overiť správnosť a zhodu údajov. Po úspešnej zmene zobraziť potvrdenie.

### 27. Ochrana osobných údajov
Zobraziť informácie o spracúvaní údajov. Umožniť správu voliteľných súhlasov a odoslanie žiadosti týkajúcej sa osobných údajov alebo zrušenia účtu.

### 28. Podmienky používania
Otvoria sa VOP s dátumom účinnosti a možnosťou ich uloženia. Z rezervácie sprístupniť verziu podmienok platnú pri jej vytvorení.

### 29. O aplikácii ParkPoint
Stručný opis aplikácie, jej verzia, prevádzkovateľ a kontakt na podporu.

### 30. Pomoc a reklamácia
Vybrať rezerváciu, typ problému, doplniť opis a fotografie. Odoslať požiadavku, potvrdiť jej prijatie a zobrazovať stav riešenia. Pri obsadenom alebo neprístupnom mieste ponúknuť rýchly kontakt na podporu. Podanie z detailu rezervácie („Reklamácia / Nahlásiť problém") vytvorí prípad.

### 31. Pridať parkovacie miesto
Fotografie: najviac tri, titulná je povinná, ďalšie môžu ukázať miesto, vjazd alebo dopravné značky. Adresa a presná poloha (dočasná mapa v rámci formulára, pin sa dá potiahnuť), typ miesta (kryté alebo vonkajšie), spôsob vstupu z pevného zoznamu (voľný vstup, vstup na kód, cez vrátnika, závora, kľúč alebo čip, registrácia návštevy), výška vozidla, kapacita, popis, hodinová cena a dostupnosť. Popis má najviac 200 znakov; majiteľ v ňom uvedie pokyny na vstup a výjazd, číslo miesta, orientačné body a prípadné časové alebo technické obmedzenia prístupu. Popis sa zákazníkovi zobrazí až po zaplatení, pretože môže prezradiť presnú adresu alebo pokyny na vstup. Aplikácia navrhne cenu ±20 % oproti mestskému parkovaniu v okolí; majiteľ si cenu môže vždy sám upraviť. Dostupnosť sa nastavuje na samostatnej obrazovke (pozri Dostupnosť miesta), formulár obsahuje len odkaz na ňu. Pri vstupe na kód zadať kód do samostatného neverejného poľa; kód sa zákazníkovi zobrazí v detaile rezervácie až 5 minút pred začiatkom rezervácie (pri zaplatení po uplynutí lehoty na bezplatné storno hneď po zaplatení). Províziu ParkPoint, postavenie poskytovateľa a vyhlásenie poskytovateľa miesta rieši dodatočná registrácia majiteľa; pri pridávaní miesta sa už nezobrazujú ani nepotvrdzujú. Poplatok platobného partnera sa majiteľovi nezobrazuje. Po odoslaní sa ponuka zverejní okamžite, bez schvaľovania.

### 32. Upraviť parkovacie miesto
Načítať existujúce údaje. Meniť sa dajú fotografie, kód vstupu, popis, cena a dostupnosť. Adresa, typ miesta, spôsob vstupu, výška vozidla a kapacita sa po zverejnení meniť nedajú; vo formulári sú zamknuté. Pri uložení skontrolovať kolízie s rezerváciami. Zmeny nesmú automaticky meniť cenu ani podmienky už potvrdených rezervácií. Pri zmene vstupného kódu sa kód aktualizuje v potvrdených rezerváciách miesta a dotknutí zákazníci, ktorým už bol kód sprístupnený, dostanú upozornenie.

### 32a. Dostupnosť miesta
Otvorí sa z formulára Pridať miesto alebo Upraviť miesto. Má dve časti.

**Týždenný rozvrh.** Pre každý deň v týždni prepínač dostupnosti a najviac jedno časové okno (napríklad 17:00 – 22:00). Okno, ktorého koniec je skôr ako začiatok, pokračuje do nasledujúceho dňa. Okno sa upravuje v samostatnom okne „Pravidelné okno“; časy od a do sa vyberajú po 10 minútach a okno trvá najmenej 30 minút. V rozvrhu musí zostať zapnutý aspoň jeden deň; posledný sa nedá vypnúť. Ak majiteľ nechce miesto ponúkať, pozastaví ho. Rozvrh sa uloží tlačidlom „Uložiť rozvrh“. Jednorazové okná sa v rozvrhu nezobrazujú.

**Kalendár.** Mesačný kalendár, v ktorom sú označené dni s dostupným oknom. Po výbere dňa sa pod kalendárom zobrazí okno daného dňa: pravidelné okno s možnosťou „Zablokovať“ (len pre tento deň, rozvrh sa nezmení), zablokované pravidelné okno s možnosťou „Aktivovať“ alebo jednorazové okno s možnosťou „Odstrániť“. Ak je v okne potvrdená rezervácia, zobrazí sa pod ním a okno sa nedá zablokovať. Deň bez okna ponúka tlačidlo „Pridať jednorazové okno“, ktoré otvorí okno „Jednorazové okno“ pre vybraný dátum; aj tu sa časy vyberajú po 10 minútach a okno trvá najmenej 30 minút. Jednorazové okno možno pridať len na dátum bez pravidelného okna; pri zablokovanom pravidelnom okne treba najprv zvoliť „Aktivovať“.

Okno, v ktorom je potvrdená rezervácia, sa nedá zablokovať ani čiastočne. Zablokovaný čas sa zákazníkom nezobrazuje ako dostupný. Blok sa líši od dočasného pozastavenia, ktoré vypne celú ponuku. Zmena rozvrhu ani kalendára nemení potvrdené rezervácie.

### 33. Dodatočná registrácia majiteľa (sprievodca)
Otvorí sa pri prvom prepnutí do režimu majiteľa alebo z notifikácie „Dokončite registráciu majiteľa". Kroky: (1) postavenie, teda súkromná osoba alebo obchodník; (2) údaje podľa postavenia, teda pre obchodníka obchodné meno, IČO, DIČ, IČ DPH ak pridelené a sídlo, pre súkromnú osobu adresa trvalého pobytu; (3) telefón, ak nie je v profile; (4) Stripe Connect s overením totožnosti a platobných údajov (externý flow, dá sa dokončiť neskôr); (5) všeobecné prijatie vyhlásenia poskytovateľa miesta. Počas registrácie sa majiteľovi zobrazí výška provízie ParkPoint. Každý krok sa dá preskočiť a doplniť neskôr v profile. Nedokončená registrácia blokuje zverejnenie miesta a výplatu, ostatné funkcie zákazníka zostávajú dostupné.

### 34. Platby a výplaty
Prístupné z Prehľadu a z Profilu. Stav Stripe Connect (prepojený, nedokončené overenie, pozastavený), zoznam výplat (dátum, suma, stav), zoznam transakcií (jednotlivé rezervácie s províziou a čistou sumou), odkaz na externý dashboard Stripe. Výplata sa zadá do siedmich pracovných dní po skončení parkovania.

### 35. Zoznam prípadov
Prístupný z profilu v oboch režimoch. Filter: otvorené, čaká na odpoveď, uzavreté. Pri každom prípade typ (reklamácia, prekročenie času), rezervácia, druhá strana, dátum založenia a stav.

### 36. Detail prípadu
Rezervácia, ku ktorej sa prípad viaže. Opis a prílohy (fotografie). Stav. Výmena správ medzi stranami v chronologickom poradí s možnosťou pridať správu a fotografiu. Pri nahlásenom prekročení času má zákazník najmenej 14 dní od doručenia rozpisu nároku na vyjadrenie; pokuta sa nestiahne z karty bez jeho osobitnej autorizácie.

### 37. Nahlásiť prekročenie času
Dialóg vyvolaný po skončení rezervácie z jej detailu (časť 9a). Opis situácie, čas zistenia, fotografia vozidla na mieste, prípadne skutočný čas odchodu, ak je známy. Neznámy čas odchodu sa nesmie uvádzať ako preukázaný. Odoslanie založí prípad.

## Spoločné fungovanie aplikácie

- Každá obrazovka musí počítať so stavom načítavania, prázdnym obsahom, chybou a výpadkom internetu.
- Formuláre musia vysvetliť, ktoré údaje chýbajú alebo sú nesprávne.
- Dostupnosť a cena sa znova overia pred dokončením rezervácie. Systém nikdy nepotvrdí viac rezervácií, než je kapacita miesta.
- Medzi dvoma rezerváciami musí zostať 10 voľných minút. Na začiatku a konci okna majiteľa sa táto prestávka nevyžaduje. Voľná medzera kratšia ako 30 minút sa považuje za obsadenú.
- Potvrdená budúca rezervácia, práve prebiehajúce parkovanie, ukončená rezervácia a storno musia mať odlišné stavy a vlastný text.
- Potvrdenia a zmluvné oznámenia sa doručujú e-mailom; upozornenia v aplikácii a push notifikácie sú doplnkové a nenahrádzajú e-mail.
- Vstupné pokyny, kód a kontakty v detaile potvrdenej rezervácie musia byť dostupné a čitateľné aj bez pripojenia; kód od okamihu jeho sprístupnenia.
- Jazyk aplikácie je slovenský, časové pásmo Europe/Bratislava vrátane sezónnej zmeny času.
- Cena sa vždy zobrazuje s DPH, s rozpisom poplatkov pred platbou.
- Pri každej ponuke zákazník pred objednaním vidí, či je poskytovateľ obchodník alebo súkromná osoba.
- Prepínač medzi režimom zákazníka a režimom majiteľa je vždy prístupný v profile hore.

## User flow

### Scenár 1: Zákazník si nájde a rezervuje parkovacie miesto

**Cieľ:** nájsť dostupné parkovanie, zaplatiť rezerváciu a dostať sa na miesto.

**Základný priebeh:** Otvorenie aplikácie, prihlásenie alebo registrácia, režim zákazníka, vyhľadanie miesta, výber ponuky, rezervácia, platba, potvrdenie, detail rezervácie, navigácia, parkovanie.

1. Zákazník sa prihlási alebo si vytvorí účet. Po vytvorení profilu aplikácia požiada o povolenia. Ak nepovolí polohu, môže adresu zadať ručne.
2. Na hlavnej mape zadá lokalitu. Vo filtroch nastaví dátum a čas parkovania a podľa potreby ďalšie filtre. Na mape tlačidlom môže zapnúť vrstvu Predikcia a pozrieť si, v ktorých lokalitách je viac voľných miest.
3. Klikne na značku na mape. Otvorí sa karta s fotografiou, mestskou časťou, cenou a vzdialenosťou od svojej polohy; pin už zobrazuje presnú polohu, presná adresa sa sprístupní po zaplatení. Môže si pozrieť detailné informácie.
4. Klikne na „Rezervovať". Skontroluje termín prevzatý z filtra, prípadne ho upraví. Vyberie uložené vozidlo. Aplikácia overí dostupnosť a vypočíta cenu.
5. Na obrazovke súhrnu skontroluje miesto, termín, EČV, konečnú cenu a pravidlá storna, predĺženia a prekročenia času. Vyberie platobnú metódu a potvrdí objednávku tlačidlom „Zaplatiť".
6. Po úspešnom dokončení sa zobrazí potvrdenie s číslom rezervácie a tlačidlo „Pokračovať" otvorí mapu s rezervovaným miestom a tlačidlom „Navigovať". Rezervácia bude dostupná v záložke Rezervácie a potvrdenie príde e-mailom.
7. V detaile rezervácie si pozrie presnú adresu a popis miesta s pokynmi na vstup. Prípadný vstupný kód sa zobrazí 5 minút pred začiatkom rezervácie a notifikácia ho na to upozorní. Kliknutím na „Navigovať na miesto" otvorí Google Maps s presnou polohou miesta.
8. Počas parkovania vidí v záložke Rezervácie svoju aktuálnu rezerváciu a jej platnosť. Po skončení ju nájde v histórii.

**Alternatívne vetvy:**
- Termín nie je dostupný: zákazník vyberie iný termín alebo miesto.
- Platba zlyhá: môže ju zopakovať bez vytvorenia duplicitnej rezervácie.
- Storno najneskôr 60 minút pred začiatkom rezervácie: otvorí detail, zvolí „Stornovať rezerváciu" a potvrdí. Vráti sa mu celá zaplatená suma.
- Zákazník chce stornovať po uplynutí lehoty na bezplatné storno: v detaile rezervácie zvolí „Odstúpiť od zmluvy" (zákonné 14-dňové právo).
- Miesto je obsadené alebo neprístupné: zákazník otvorí „Reklamácia / Nahlásiť problém" a založí prípad.
- Zákazník zaplatí po uplynutí lehoty na bezplatné storno: bezplatné storno už nie je možné a vstupný kód (ak existuje) sa zobrazí hneď po zaplatení.
- Majiteľ zmení vstupný kód: zákazník, ktorému bol kód už sprístupnený, dostane upozornenie a nový kód vidí v detaile rezervácie.
- Zákazník chce parkovať dlhšie: v detaile rezervácie zvolí predĺženie, ak je termín voľný; skontroluje doplatok a výslovne ho potvrdí.

### Scenár 2: Majiteľ pridá parkovacie miesto a spravuje jeho prenájom

**Cieľ:** ponúknuť vlastné parkovacie miesto, nastaviť jeho podmienky a sledovať rezervácie a zárobky.

**Základný priebeh:** Otvorenie aplikácie, prihlásenie alebo registrácia, režim majiteľa, Moje miesta, pridanie miesta, nastavenie ceny a dostupnosti, zverejnenie ponuky, správa rezervácií.

1. Majiteľ sa prihlási alebo si vytvorí účet. Rovnaký účet môže používať aj ako zákazník.
2. V profile prepne aplikáciu do režimu majiteľa. V spodnej navigácii sa zobrazia záložky Moje miesta, Prehľad a Profil.
3. Ak ešte nedokončil dodatočnú registráciu majiteľa, aplikácia mu krátko vysvetlí, o čo ide, a ponúkne sprievodcu. Počas registrácie uvedie postavenie, prijme vyhlásenie poskytovateľa a dozvie sa výšku provízie. Môže ju preskočiť a dostane sa na Prehľad; notifikácia „Dokončite registráciu majiteľa" mu ju pripomenie.
4. V Moje miesta zvolí „Pridať miesto". Zadá adresu a polohu na dočasnej mape, pridá fotografie, vyberie typ miesta, spôsob vstupu, výšku vozidla a kapacitu. Pri vstupe na kód zadá kód do neverejného poľa. Do popisu napíše pokyny na vstup a výjazd.
5. Vyplní hodinovú cenu. Aplikácia navrhne cenu ±20 % oproti mestskému parkovaniu v okolí; majiteľ si navrhnutú cenu môže upraviť.
6. Otvorí Dostupnosť a v týždennom rozvrhu nastaví, v ktoré dni a časy je miesto voľné; každý deň môže mať jedno časové okno.
7. Odošle ponuku tlačidlom „Pridať miesto". Ponuka sa zverejní okamžite, bez schvaľovania.
8. Keď si niekto miesto rezervuje, majiteľ dostane upozornenie. V Prehľade vidí súhrn príjmov a pri každom mieste počet dnešných rezervácií; na časovej osi miesta si otvorí rezerváciu, v ktorej detaile vidí vozidlo a kontakt na zákazníka.
9. V Moje miesta môže miesto upraviť, dočasne pozastaviť alebo vymazať; v kalendári dostupnosti môže zablokovať konkrétne okno v konkrétny deň alebo pridať jednorazové okno. Rezervácie miesta vidí na jeho časovej osi, ktorú otvorí z Prehľadu.
10. Pre vyplatenie odmeny má pripojený účet cez Stripe Connect s overenou totožnosťou a platobnými údajmi. Výplatu dostane do siedmich pracovných dní po skončení parkovania.

**Alternatívne vetvy:**
- Chýbajú alebo sú nesprávne údaje: formulár označí problém a majiteľ údaje opraví.
- Úprava koliduje s rezerváciou: aplikácia kolíziu skontroluje. Zmena nesmie automaticky meniť cenu ani podmienky už potvrdených rezervácií.
- Zákazník prekročí čas rezervácie o viac ako 15 minút: majiteľ pri príslušnej rezervácii nahlási prekročenie a priloží fotografiu vozidla. Otvorí sa prípad; zákazník má najmenej 14 dní na vyjadrenie a pokuta sa z karty nestiahne bez jeho osobitnej autorizácie.
- Majiteľ zmení vstupný kód: zmenu zadá v úprave miesta a potvrdené rezervácie dostanú nový kód.
- Majiteľ chce jednorazovo vypnúť časť opakovanej dostupnosti (napríklad jeden štvrtok z pravidelnej štvrtkovej dostupnosti): v kalendári dostupnosti vyberie deň a pri okne zvolí „Zablokovať"; týždenný rozvrh zostane nezmenený. Ak je v okne potvrdená rezervácia, voľba „Zablokovať“ sa neponúka.
- Majiteľ chce miesto ponúknuť mimo rozvrhu: v kalendári vyberie deň a pridá jednorazové okno.

## Otvorené body

### Nevyriešené

**2. Výška provízie ParkPoint.** Potrebná pre rozpis ceny zákazníka aj pre prehľad majiteľa pred zverejnením.

**4. Predikcia.** Definícia zón (mestské časti alebo mriežka) a zdroj cien mestského parkovania pre výpočet ±20 %.

**6. Súhlas so skorším začatím služby.** Cieľ je nezaškrtávať súhlasy pri každej rezervácii. Súhlas s podmienkami a so zmluvnou pokutou sa dáva raz pri registrácii. Súhlas so skorším začatím služby a poučenie o strate práva na odstúpenie sa podľa pravidiel na ochranu spotrebiteľa pravdepodobne viažu na každú zmluvu (rezerváciu) a paušálny súhlas pri registrácii nemusí stačiť. Navrhované riešenie: jedna veta nad tlačidlom „Zaplatiť", že ťuknutím zákazník žiada o začatie služby pred uplynutím lehoty na odstúpenie a berie na vedomie stratu tohto práva po úplnom poskytnutí služby. Treba overiť s právnikom.

**7. Telefón zákazníka v detaile rezervácie majiteľa.** Majiteľ vidí skutočné telefónne číslo zákazníka a môže mu zavolať alebo poslať SMS. Treba doriešiť právny základ (GDPR), informovanie zákazníka a či sa číslo zobrazuje aj po skončení rezervácie.

**11. Okná cez polnoc a výnimky.** Či sa okno pokračujúce do ďalšieho dňa môže prekrývať s oknom nasledujúceho dňa a či sa dá pridať jednorazové okno na deň so zablokovaným pravidelným oknom.

**25. Priezvisko zákazníka u majiteľa.** Majiteľ vidí krstné meno a prvé písmeno priezviska. Celé priezvisko server neposiela, lebo z jeho odpovede by sa dalo prečítať. Návrh je, aby posielal `first_name`, `last_initial` a `avatar_color`. Farbu kruhu s iniciálami určí server zo stabilného ID používateľa, nie z mena, preto sa po zmene mena nezmení. Rovnakú farbu pošle aj v údajoch vlastného profilu, aby ju zákazník a majiteľ videli rovnako. Backend s návrhom súhlasí, chýba potvrdenie od Mareka (VOP 19.3).

### Návrhy z prototypu, čakajú na schválenie

Body 13 až 24 vznikli pri stavbe prototypu. Nie sú záväzné, kým ich tím neschváli; do špecifikácie sa preto zatiaľ nezapísali ako pravidlá. Prototyp ich dodržiava, aby bolo vidno, ako by vyzerali. Výnimkou sú body 19 až 21: ich znenie je už v častiach 14, 23 a 24, platí však až po schválení tímom.

**13. Návrh: zmena rozvrhu sa kvôli rezervácii nikdy neodmietne.** Špecifikácia (časť 32) hovorí „pri uložení skontrolovať kolízie s rezerváciami“. Návrh: týždenný rozvrh sa dá vždy zmeniť, potvrdená rezervácia zostáva v platnosti a nové rezervácie v odstránenom okne už nie sú možné. Majiteľ to vidí vo vyskakovacom okne (potvrdzovacom liste) hneď po klepnutí na vypnutie dňa. Dotknuté je aj API (dnes odpovedá chybou 409).

**14. Návrh: pravidelné okno prepíše jednorazové okná.** Ak nové pravidelné okno koliduje s jednorazovými oknami v tom istom dni, jednorazové okná sa nahradia. Majiteľ je vopred upozornený oknom s uvedením dátumov. Dnes špecifikácia hovorí len, že jednorazové okno sa pridáva na deň bez pravidelného okna (časť 32a).

**15. Návrh: správanie týždenného rozvrhu.** Vypnutie dňa okno zmaže, posledný zapnutý deň sa však vypnúť nedá (časť 32a); zapnutie dňa vytvorí predvolené okno 09:00 – 17:00 a hneď otvorí „Pravidelné okno“ na úpravu. Všetky zmeny sú len koncept do tlačidla „Uložiť rozvrh“, ktoré rozvrh uloží a obrazovku zavrie. Koncept sa zobrazuje aj v kalendári, ak sa majiteľ z rozvrhu prepne do kalendára a vráti späť.

**16. Návrh: obrazovky úpravy miesta.** *Stav: rieši sa, pracuje sa na tom.* „Uložiť“ ukladá a zavrie obrazovku bez hlásenia o úspechu (pri chybe zostane a ukáže chybu). Názov miesta sa po zverejnení nemení. Fotografie majú vždy tri miesta, fotografiu možno nahradiť, nie samostatne vymazať (titulná je povinná). Karta miesta v zozname Moje miesta po klepnutí nič neotvára, akcie sú len v menu troch bodiek. To je v rozpore s časťou 9 (po rozkliknutí miesta sa majú zobraziť zárobky z neho); treba rozhodnúť, kde sa tieto zárobky zobrazia. Rezervácie miesta sú na jeho časovej osi (časť 8).

**17. Návrh: cena sa dá napísať.** Majiteľ môže cenu zadať aj číslom (čiarka alebo bodka), tlačidlá − a + menia cenu po 0,10 €. Návrh limitov: najmenej 0,10 € a najviac 20,00 € za hodinu. Špecifikácia (časť 31) hovorí len o odporúčanej cene ±20 %, minimum a maximum treba určiť.

**18. Návrh: značky v zobrazeniach majiteľa.** *Stav: rieši sa, pracuje sa na tom.* V kalendári dostupnosti má deň s potvrdenou rezerváciou priesvitný oranžový kruh.

**19. Návrh: názov „Platobné karty“.** Obrazovka sa volá „Platobné karty“ v profile, v nadpise, v menu aj v potvrdení odstránenia, lebo sa ukladajú len karty. Pridanie karty v prototype pýta číslo, platnosť, CVV a meno na karte, značku určí podľa prvých číslic. Skutočná aplikácia použije Stripe Elements a číslo karty nikdy nespracuje.

**20. Návrh: platba v súhrne.** Súhrn má pod cenou časť „Platba“ s vybraným spôsobom platby a so slovom „Zmeniť“, ktoré otvorí list „Spôsob platby“ s uloženými kartami a s Google Pay. Nová karta sa v liste nepridáva, lebo odchod z rezervácie by stratil vybraný termín. Pravidlá sú v časti 14.

**21. Návrh: Google Pay len pri platbe.** Google Pay nie je uložená platobná karta, ale jedna z možností v liste „Spôsob platby“. Platbu spracuje Stripe, rovnako ako platbu kartou. Google Play Billing sa nepoužije ani v aplikácii z Google Play, lebo parkovanie je fyzická služba. Prototyp zatiaľ ukazuje iba možnosť v liste, bez skutočného okna Google Pay.

**22. Návrh: prihlásenie cez Google.** Prihlasovacia obrazovka má okrem e-mailu a hesla aj tlačidlo „Pokračovať cez Google“. Nový používateľ, ktorý príde cez Google, musí aj tak potvrdiť, že má aspoň 18 rokov, a prijať podmienky.

**23. Návrh: tmavý režim.** Aplikácia by mala tmavý režim. Vzhľad by sa vyberal v nastaveniach na obrazovke „Vzhľad“ s voľbami Svetlý, Tmavý a Predvolený. V prototype sa voľba len zapamätá, tmavý vzhľad ešte neexistuje.

**24. Návrh: zrušenie účtu a odstúpenie v nastaveniach.** „Zrušiť účet“ je priamo v nastaveniach. „Odstúpiť od zmluvy“ sa zobrazuje len 14 dní po registrácii.

### Vyriešené

**1. Vyriešené: čas bezplatného storna.** Bezplatné storno je možné najneskôr do 60 minút pred začiatkom rezervácie. Od okamihu 60 minút pred začiatkom až do začiatku rezervácie storno nie je bezplatné. Vstupný kód sa sprístupňuje 5 minút pred začiatkom alebo ihneď po zaplatení, ak bola rezervácia zaplatená po uplynutí lehoty na bezplatné storno.

**3. Vyriešené: zoznamy na hlavnej mape.** Na mape je karta odporúčaného najbližšieho miesta; tlačidlo „Najlepší pomer ceny a vzdialenosti" nie je.

**5. Vyriešené: vzdialenosť bez polohy.** Ak zákazník nepovolil polohu, na karte miesta je namiesto vzdialenosti iba mestská časť. Karta odporúčaných miest na mape zobrazí text „Bez prístupu k polohe“ a pod ním „Povoľte ho, aby ste videli miesta v okolí.“ Tlačidlo na karte nie je. Ak si zákazník vyhľadá adresu, odporúčané miesta sa zobrazia podľa nej, bez vzdialenosti.

**8. Vyriešené: viacdňový blok.** Blok od dátumu do dátumu sa nepridáva. Kalendár dostupnosti blokuje jednotlivé okná v jednotlivých dňoch.

**9. Vyriešené: dostupnosť nového miesta.** Nové miesto nemá predvolený rozvrh. Bez nastavenej dostupnosti sa nedá zverejniť a po zverejnení sa nedá zmazať celá (časť 32a).

**10. Vyriešené: nedostupné miesto v detaile.** Osobitný text sa nezobrazuje. Zákazník si v detaile preklikne najbližších 7 dní a vidí, kedy je miesto voľné. Presné voľné časy uvidí pri výbere času.

**12. Vyriešené: história hľadania.** Ukladá sa iba v zariadení, najviac 5 posledných adries. Zákazník ju môže celú vymazať a pri odhlásení sa vymaže sama.
