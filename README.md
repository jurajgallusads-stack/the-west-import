# The West – remeselná kalkulačka v hre

Používateľský skript pre Tampermonkey na českých a slovenských svetoch The West. Ikona kalkulačky v rade posilňovačov (vedľa ikony triedy a prémia) otvorí remeselnú kalkulačku priamo v hre. Kalkulačka beží lokálne v prehliadači. Google tabuľku potrebuje iba voliteľná časť **Tím** (spoločné ciele a príspevky).

## Čo kalkulačka vie

- Všetky remeselné recepty z hry (222 výrobkov pre kováča, poľného kuchára, mastičkára a sedlára) s kategóriami a medziproduktmi. Recepty sa pri prvom otvorení prečítajú z údajov, ktoré má hra už načítané, nič sa nesťahuje. Pôvodných 23 výrobkov z tabuľky má kategórie a efekty z tabuľky.
- Výber remesla: predvolene tvoje remeslo, alebo všetky remeslá. Pri výrobku je jeho úroveň receptu.
- Suroviny, ktoré sa nedajú nájsť prácou (napríklad Prázdná nádoba alebo Habanero Chili), sú v tabuľke označené „nedá sa nájsť prácou“ a nerátajú sa do hodín.
- Plán z jedného aj viacerých výrobkov s počtom kusov. Pri spoločnom pláne sa potreby surovín najprv sčítajú a obsah batohu sa odpočíta raz od súčtu, takže sa jedna zásoba nezapočíta dvakrát.
- Pri každej surovine: potrebné, v batohu, chýba, isté kusy za hodinu, hodiny a energia (1 hodina = 12 energie). Vhodná práca s levelom je v bublinke, keď podržíš myš nad názvom suroviny.
- Hotové medziprodukty z batoha sa použijú prednostne (napríklad roztavené olovo): suroviny sa rátajú iba na medziprodukty, ktoré ešte treba vyrobiť. Tabuľka medziproduktov ukazuje potrebné, v batohu a koľko vyrobiť.
- Počíta rovnako ako tabuľka: iba obyčajné 1-hodinové práce, iba isté kusy (pri šanci aspoň 100 %), pod 100 % priemer. Mapa sa neprehľadáva.
- **Dnešné strieborné práce:** kalkulačka si ich prečíta z mapy, ktorú hra už načítala, a ukáže ich pri surovinách. Pozri časť [Strieborné práce](#strieborné-práce-dňa).
- Prepínanie SK / CZ.
- **Tím:** spoločné ciele (napríklad 100 tinktúr), do ktorých každý napíše, koľko čoho dá. Z toho vznikne zoznam a podľa neho poptávky na trh, pre každého hráča zvlášť.

## Inštalácia

1. S nainštalovaným Tampermonkey otvor [inštalačný súbor](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-import.user.js) a potvrď inštaláciu (alebo aktualizáciu na verziu 4.3.2). Pri aktualizácii môže Tampermonkey požiadať o povolenie pripojenia na script.google.com, to je pre časť Tím.
2. Obnov stránku herného sveta. Ak sa ikona neobjaví, skontroluj [povolenie používateľských skriptov v Tampermonkey](https://www.tampermonkey.net/faq.php?locale=en&q=Q209).

## Používanie

1. Klikni na ikonu kalkulačky v rade posilňovačov. Má rovnaký rám a rozostupy ako ikona triedy a prémia. Kalkulačka sa otvorí ako **bežné okno hry**: s rovnakým rámom, titulkom, záložkami **Môj plán** a **Tím**, tlačidlami na zbalenie a zatvorenie, posúvaním a posuvníkom ako ostatné okná The West. Tlačidlá, rozbaľovacie zoznamy, polia, zaškrtávacie políčka a tabuľky majú vzhľad hry. Hore stojí postava s nálezkou a výber výrobku (v záložke Tím stav spojenia). Dlhé rozbaľovacie zoznamy majú vlastný posuvník a nevyjdú mimo herné okno. Tabuľky majú pevnú hlavičku a rolujú sa vo vlastnom posuvníku. Suroviny a medziprodukty majú ikonu v kruhu ako práce na mape. Ďalší klik na ikonu okno zatvorí.
2. Pri prvom použití
3. Vyber remeslo, kategóriu a výrobok (zoradené podľa hodín na 1 kus), zadaj počet a klikni **Pridať**. Takto pridáš aj ďalšie výrobky. Počty v pláne môžeš meniť priamo v tabuľke.
4. Ak kalkulačka hlási nenačítaný batoh, otvor v hre batoh (inventár). Kalkulačka ho potom prečíta sama.

## Tím: spoločné ciele, príspevky a poptávky

Do cieľa sa ráta **iba to, čo niekto výslovne prisľúbi**, nie obsah batohov. Vyžaduje tímový skript verzie 6.

1. Správca tímu raz nastaví tímový skript v Google Apps Script a dostane **tímový kód** (začína `TWTIM:`). Pošle ho hráčom z tímu. Kód nezverejňuj: kto ho má, môže meniť ciele a príspevky.
2. V kalkulačke otvor **Tím**, klikni **Pripojiť tím** a vlož kód (iba raz).
3. **Cieľ:** vyber výrobok a počet a klikni **Pridať cieľ**. Rozpíše sa na suroviny a medziprodukty. Ciele sú pod sebou a šípkou pri názve ich skryješ alebo zobrazíš (kalkulačka si to pamätá).
4. **Stavenisko:** cieľ vyzerá ako stavenisko jarmoku. Na policiach sú spolu suroviny aj medziprodukty (označené ⚒), pri každej položke koľko kusov ostáva a koľko percent je prisľúbených. Horný ukazovateľ je nazbierané, dolný prisľúbené. Police sú cez celú šírku okna a okienok je presne toľko, koľko je položiek.
   - **Zbieram:** klikni na položku a potom na **Zbieram**. Tvoje meno sa ukáže na položke, v jej okienku aj v zozname, takže ju nehľadá niekto ďalší. Počet netreba zadávať. Odhlásiš sa cez **Už nezbieram**.
   - **Dám:** v tom istom okienku zadaj počet a klikni **Dám**. Pole je predvyplnené tým, čo máš voľné v batohu. Prisľúbiť sa dá aj to, čo ešte len nazbieraš.
   - ★ = položka sa dá dnes zbierať na striebornej alebo zlatej práci (klik ukáže miesto na mape). Kompas pri položke otvorí herné hľadanie práce na minimape.
   - Viac, než ostáva, sa prisľúbiť nedá, takže to isté nehľadajú dvaja. Svoj počet môžeš zmeniť alebo zrušiť.
   - Prisľúbené medziprodukty hneď znížia potrebné suroviny. Ak bolo surovín prisľúbených viac, než po prepočte treba, na polici je zelené číslo navyše (napríklad +12). Medziprodukty, ktoré nikto nedá, sa vyrobia zo surovín.
   - V okienku aj v zozname vidno, či hráč už všetko má, alebo koľko z toho nazbieral. Tímu sa posiela iba tento počet, nie batoh.
   - Položky, ktoré hra na trhu nepovolí (napríklad roztavené železo), môže dať iba hráč s remeslom daného výrobku.
5. **Kto čo dá a poptávky:** celý zoznam so stavom. Poptávky „Chci koupit“ sa zadávajú iba na príspevky ostatných hráčov: jeden riadok = jedna poptávka, jedno kliknutie = jedna poptávka. Tvoje vlastné príspevky sú v samostatnej tabuľke bez ceny a bez tlačidla.
   - Kto v cieli zadal prvú poptávku, dáva ho dokopy. Na jeho veci už nikto iný poptávku nezadá. Ak chce poptávky zadávať aj ďalší hráč, kalkulačka sa ho najprv opýta.
   - Cena je najnižšia, akú hra dovolí: predajná cena × počet kusov (obilie $1, teda 100 ks za $100).
   - Predvolene ju môže splniť iba člen mesta. Konkrétnemu hráčovi sa poptávka určiť nedá, jeho meno je v poznámke.
   - Poptávky sa dajú zadať iba vo vlastnom meste (inde hra pýta nuggety). Suma sa zablokuje a poplatok sa nevracia.
   - **Zadať ďalšiu poptávku** berie iba pripravené príspevky. Pri nepripravenom sa kalkulačka najprv opýta.
   - Tú istú poptávku nezadajú dvaja. Po doručení klikni **Prevzaté**. **Skontrolovať trh** ukáže, ktoré z tvojich poptávok na trhu už nie sú.
6. **Môj plán** nepočíta veci v batohu, ktoré patria tímu: čo si prisľúbil a čo si pre tím prevzal. Uvoľnia sa po odovzdaní, zrušení príspevku alebo zmazaní cieľa.

Tímové údaje idú do Google tabuľky (hárky „Tím – ciele“, „Tím – príspevky“ a „Tím – strieborné“): pri otvorení kalkulačky, po kliknutí a najviac raz za 10 minút, keď pribudlo niečo z prisľúbeného. Na herný server ide iba poptávka (1 požiadavka na kliknutie) a Skontrolovať trh (1 požiadavka). Zdieľanie celého batoha z verzií do 3.8 je zrušené a starý zdieľaný batoh sa z tabuľky pri prvom spojení zmaže.

## Strieborné práce dňa

Kalkulačka **neprehľadáva mapu a na herný server kvôli tomu neposiela žiadnu požiadavku**.

- **Odkiaľ ich pozná:** keď si v hre prezeráš mapu, hra sama načíta strieborné a zlaté pracoviská v okolí. Kalkulačka si ich každých 30 sekúnd prečíta z pamäte hry a uloží na dnešný deň pre daný svet. Hra strieborné práce mení každý deň medzi 3:00 a 4:00 (čas Praha). Medzi 3:00 a 4:10 kalkulačka nezbiera a o 4:10 začne nový zoznam; čo hra mala v pamäti ešte spred resetu, sa ignoruje, kým ju hra nenačíta nanovo.
- **Tím (tímový skript od verzie 5):** čo kto videl na mape, pošle sa tímu v tej istej požiadavke do Google, ktorú kalkulačka posiela aj tak (pri otvorení kalkulačky, alebo nové miesta najviac raz za 10 minút). Každý tak vidí strieborné práce, ktoré našiel ktokoľvek z tímu. Staršie dni sa z hárku „Tím – strieborné“ mažú samy. So starším tímovým skriptom kalkulačka ukáže iba vlastné miesta a upozornenie na aktualizáciu (verzia 4 rátala deň od polnoci a vracala aj včerajšie práce).
- **V záložke Tím:** surovina, ktorú sa dá dnes zbierať na striebornej práci, má na polici ★ (pri zlatej práci zlatú). Klik na ňu posunie mapu na najbližšie také miesto, prácu a čas cesty ukáže bublinka aj okienko suroviny.
- **V pláne:** pri surovine, ktorú môžeš dnes zbierať na striebornej práci, je **★** (zlatá ★ pri zlatej práci). Klik na ňu posunie mapu na najbližšie také miesto. Bublinka ukáže prácu a čas cesty.
- **Nálezka:** pri striebornej práci sa ráta tvoja nálezka + 50 % základnej šance práce, pri zlatej + 100 %, takže hodiny a energia vychádzajú nižšie. Zoradenie výrobkov podľa hodín s tým tiež ráta.
- **Zoznam Dnešné strieborné práce** (pod tabuľkami, dá sa zbaliť): práca, druh, ktoré suroviny z plánu dáva, čas cesty z tvojej polohy a odkazy **mapa** (posunie mapu) a **práca** (otvorí okno práce – to je jedna požiadavka, rovnaká ako klik na prácu na mape). Najprv sú práce, ktoré dávajú suroviny z plánu, potom podľa cesty. Postavu kalkulačka nikam neposiela, prácu zadávaš ty.
- Čas cesty počíta hra v prehliadači z tvojej polohy a rýchlosti (aktuálne oblečenie).

## Zvýraznenie vecí na predaj (samostatný skript)

Samostatný skript, nezávislý od kalkulačky: [the-west-predaj.user.js](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-predaj.user.js). Inštaluje sa rovnako cez Tampermonkey. Skript **nič nepredáva a neposiela žiadnu požiadavku**. Iba ukáže, čo môžeš predať, a predávaš ručne obchodníkovi ako vždy.

- Ikona **$** v rade posilňovačov zapína a vypína zvýraznenie. Keď je zapnuté, v batohu majú veci na predaj **svetločervené pozadie**. Na ikone je počet takých predmetov a v bublinke pri myši počet kusov, suma a čo ostalo nezvýraznené.
- Zvýrazňuje sa iba oblečenie a zbrane. **Produkty sa nezvýrazňujú nikdy.**
- Nezvýrazní sa ani:
  - oblečenie na sebe;
  - predmety zo sád, aj vylepšené kusy;
  - **veci potrebné na úlohy** (117 predmetov podľa TW-DB, stav 11. 11. 2026);
  - pomenované a vylepšené predmety;
  - remeselné a nepredajné predmety.
- **Najlepšie kusy:** v každej časti oblečenia ostane bez zvýraznenia kus, ktorý dáva najviac **HP** (zdravie + sila), najlepšiu **jazdu na koni** (jazda + obratnosť) a najvyššiu **rýchlosť**. Porovnáva sa batoh aj to, čo máš na sebe.
- **Šatník:** keď ho v hre raz otvoríš, skript si z odpovede hry zapamätá kusy z tvojich uložených sád a nebude ich zvýrazňovať.
- **Alt + klik** na predmet v batohu prepína „nepredávať“, takže ho skript prestane zvýrazňovať (alebo znova začne).
- Po predaji, nákupe alebo práci sa zvýraznenie samo prepočíta.

## Oplatí sa kúpiť? Energia a motivácia na trhu (samostatný skript)

Samostatný skript: [the-west-trh-oplati.user.js](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-trh-oplati.user.js). Inštaluje sa rovnako cez Tampermonkey. Skript **neposiela žiadnu požiadavku** na herný server.

- Na trhu (Kúpiť) pridá pri predmetoch so **zvýšením energie** alebo **pracovnej motivácie** štítok: zelený **✓ +suma**, keď na 15-sekundových prácach zarobíš viac, než stojí kus, inak červený **✗ −suma**.
- Bublinka pri myši ukáže výpočet: koľko energie predmet dá (percento z tvojej max. energie), najlepšiu prácu, odhad zárobku, cenu za kus a najvyššiu cenu, pri ktorej sa ešte oplatí.
- **Energia:** percento z tvojej max. energie, každá energia je jedna 15 s práca. Počíta sa simuláciou: každá práca zníži motiváciu o 1 % a vždy sa vyberie práca, ktorá práve platí najviac.
- **Pracovná motivácia:** každé 1 % je jedna práca za plnú odmenu namiesto 75 %. Zisk = body motivácie × 0,25 × odmena najlepšej práce. Príklad: tabak +25 % pri práci za 100 $ dá 25 × 25 $ = 625 $, takže sa oplatí kúpiť pod 625 $.
- Ráta iba peniaze, nie skúsenosti, produkty ani strieborné práce. Cena za kus je cena „kúp hneď“ / počet kusov, pri aukcii aktuálna ponuka.
- Zárobky si skript prečíta, keď v hre otvoríš okno **Práce** (alebo keď kalkulačka obnoví nálezku). Dovtedy ukazuje **?**. Pri údajoch starších ako 3 hodiny upozorní, že je dobré okno Práce otvoriť znova.

## Zaťaženie herného servera

- Otvorenie kalkulačky, výber výrobku, zmena počtu a prepočet neposielajú na herný server **žiadnu** požiadavku. Batoh aj recepty sa čítajú z údajov, ktoré už hra má načítané.
- Nálezka a dostupnosť prác sa ukladajú lokálne v Tampermonkey pre každú postavu a svet. Pri nálezke sa zobrazuje dátum posledného obnovenia. Po 7 dňoch je označená ako staršia, ale ďalej sa používa.
- Obnovenie spustí iba tlačidlo **Obnoviť nálezku** a pošle najviac **jednu** požiadavku (okno Práce). Opakované kliknutie počas načítavania ani 5 sekúnd po ňom ďalšiu požiadavku nepošle.
- Ak obnovenie zlyhá, ostávajú posledné úspešne uložené údaje.

## Nálezka a dostupnosť prác

- Dostupnosť sa preberá z hry vrátane pracovných bodov z výbavy. Práca odomknutá pracovnými bodmi pod požadovaným levelom (napríklad Plánovanie rezervácie pre Obradnú palicu) sa počíta a v tabuľke je označená „odomknutá pracovnými bodmi“.
- Slabšia sada neprepíše lepšiu uloženú nálezku: pri dostupnej práci ostane vyššia uložená šanca. Dostupnosť sa vždy berie z posledného obnovenia.
- Kým postava nálezku ešte neobnovila, kalkulačka použije základnú šancu z tabuľky a level postavy a upozorní na to.
- Uloženú nálezku postavy vymažeš v menu Tampermonkey cez **Vymazať uloženú nálezku tejto postavy**.

## Rozdiely oproti tabuľke

Výsledky sú rovnaké ako v hárku Kalkulačka pre tých istých 23 výrobkov, nálezku a inventár, kým v batohu nie sú hotové medziprodukty. Navyše kalkulačka v hre vie spoločný plán viacerých výrobkov s jedným odpočtom batohu a odpočíta aj hotové medziprodukty, čo tabuľka nerobí.

Starší import do Google tabuľky (záložka z bunky A14 v hárku Import z hry) ostáva v tabuľke, tento skript ho už nepoužíva. Časť Tím zapisuje do vlastných hárkov, ktorých názov začína „Tím –“.

## Kde kúpiť do zbierky (samostatný skript)

[the-west-zbierky-obchody.user.js](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-zbierky-obchody.user.js): v **Úspechoch → Predmety → Zbierky** pridá ku každému chýbajúcemu predmetu malé tlačidlo. Ukáže, v ktorom meste a obchode sa dá predmet kúpiť. Inštaluje sa rovnako cez Tampermonkey. Skript **nič nekupuje a postavu nikam neposiela**.

- **$** pri predmete: predáva ho obchod v meste (krajčír, obchod so zmiešaným tovarom alebo puškár). Zelené **$** znamená, že ho už predáva niektoré známe mesto, a bublina ukáže najbližšie. **?** znamená, že sa v obchodoch nepredáva (event, úloha, nález, putovný Obchodník).
- **Klik na $** otvorí okno hry so zoznamom miest, ktoré predmet predávajú, **zoradeným podľa vzdialenosti**. Pri každom meste je obchod s úrovňou, cena, čas cesty a vek údajov. Tlačidlo **Mesto** otvorí okno mesta (odtiaľ sa ide tam), **Na mape** ho ukáže na mape.
- **Kde kúpiť všetko** (nad zoznamom zbierok): mestá zoradené podľa vzdialenosti a pri každom predmety zo zbierok, ktoré tam kúpiš. Takto vybavíš viac nákupov jednou cestou. Klik na predmet ukáže všetky mestá, ktoré ho predávajú.
- **Každé mesto má iný sortiment**, preto skript obchody aktívne prehľadá. Ide od najbližšieho mesta a pýta sa len na obchod, ktorý daný typ predmetu predáva. Posiela **jednu požiadavku naraz, najviac jednu za 2 sekundy**. Výsledky pribúdajú priebežne a hľadanie sa dá kedykoľvek **zastaviť**. Zatvorením okna sa hľadanie zastaví tiež.
- Sortiment obchodov sa ukladá v prehliadači pre každý svet a znova sa načíta až po 3 dňoch alebo po kliknutí na **Prehľadať znova**. Celý svet (všetky obývané, NPC a opustené mestá) je pri jednom type obchodu približne 80 požiadaviek, teda asi 3 minúty. Pri súhrne všetkých troch obchodov je to asi 9 minút, ale iba raz za 3 dni.
- **Cena** je taká, akú ukazuje obchod tebe: v cudzom meste ×4, vo vlastnom meste základná cena.

### Hľadanie ľubovoľného predmetu

Ikona **lupy s $** v rade posilňovačov (vedľa porovnania setov) otvorí hľadanie **akéhokoľvek predmetu z hry**, nielen zo zbierok. Ďalší klik na ikonu okno zatvorí.

- **Filtre:**
  - **Názov** predmetu alebo setu, bez ohľadu na diakritiku;
  - **Typ** (pokrývka hlavy, krk, telo, opasok, nohavice, topánky, zbraň na súboj, zbraň do pevnosti, zviera, produkt);
  - **Bonus:** vlastnosti, schopnosti (napr. Jazda na koni), rýchlosť pohybu, rýchlosť zvieraťa, skúsenosti, šťastie, peniaze, zber produktov, regenerácia, pracovné body;
  - **Mesto:** ukáže iba to, čo predáva vybrané mesto (mestá sú zoradené podľa vzdialenosti);
  - **Max. cena**;
  - **Zbierky (Úspechy):** všetky predmety, **skryť, čo už mám otlačené** v zbierkach, alebo **len to, čo mi chýba do zbierok**. Stav zbierok sa načíta jednou požiadavkou, rovnakou ako pri otvorení Úspechy → Zbierky. Potom sa obnoví najskôr o 30 minút, pri otvorení Zbierok v Úspechoch alebo cez **Obnoviť**. Pri predmetoch je značka **✓ v zbierke** alebo **chýba do zbierky**;
  - zaškrtávacie políčka **len pre moju postavu** (úroveň, trieda, pohlavie) a **len predmety z obchodov v mestách**.
- **Bonus** sa ráta pre tvoju postavu: bonusy rastúce s úrovňou sa prepočítajú na tvoj level a pri schopnosti sa pripočíta aj jej vlastnosť, rovnako ako v hre. Po výbere bonusu sa výsledky zoradia od najvyššieho.
- **Zoradiť** sa dá aj podľa najbližšieho mesta, ceny, úrovne alebo názvu.
- Pri každom predmete je **najbližšie mesto**, ktoré ho predáva, s časom cesty, počtom ďalších miest a cenou. Pri predmetoch, ktoré obchody nepredávajú, je napísané „iba Obchodník / trh“ alebo „nepredáva sa v obchode“. Klik na predmet ukáže všetky mestá, kde sa predáva, a **← späť na hľadanie** ťa vráti k filtrom.
- Hľadanie používa ten istý uložený sortiment obchodov ako zbierky. **Samo neposiela žiadnu požiadavku.** Ak niektoré obchody ešte nepozná, ukáže tlačidlo **Prehľadať N obchodov (~čas)**. Pri vybranom type sa prehľadá iba príslušný obchod, pri vybranom meste iba toto mesto.
- Filtre si skript pamätá.

### Nákupný zoznam pre hráča z iného mesta

Keď v hľadaní vyberieš **Mesto** (napríklad spolu so Zbierkami „len to, čo mi chýba do zbierok“), nad výsledkami sa ukáže **Nákupný zoznam** pre toto mesto:

- **Nákupná cena pre obyvateľa mesta:** súčet základných cien všetkých vyfiltrovaných predmetov (nielen prvých 100 zobrazených). Toľko zaplatí hráč z toho mesta vo svojom obchode.
- **Príplatok pre predajcu:** bez príplatku, +5 % alebo +10 % ako odmena pre toho, kto ti veci kúpi. **Zaplatíš** ukáže sumu aj s príplatkom.
- Pre porovnanie aj suma, ktorú by si zaplatil sám v tom meste (cudzinec ×4), a koľko ušetríš.
- **Kopírovať správu pre hráča:** do schránky skopíruje hotovú správu s odkazmi na predmety (`[item=ID]`), cenou každého kusu s príplatkom a celkovou sumou. Stačí ju vložiť do správy alebo chatu.
- **Kopírovať len ID:** iba ID predmetov oddelené čiarkou.
- Ak prehliadač kopírovanie nedovolí, ukáže sa text v poli na ručné skopírovanie.
- **Požiadavky na trhu…** otvorí zoznam na vystavenie požiadaviek **„Chci koupit“** na trhu v tvojom meste, vždy 1 kus za nákupnú cenu s príplatkom:
  - nastavíš **dobu trvania** (predvolene 7 dní), **platbu** (hotovosť alebo bankový účet), **kto môže predať** (ktokoľvek, aliancia, mesto) a **poznámku** pre predajcu;
  - **jedno kliknutie = jedna požiadavka:** buď **Vystaviť** pri konkrétnom predmete, alebo opakovane **Vystaviť ďalšiu**. Skript nič nevystavuje hromadne ani sám od seba. Medzi požiadavkami je aspoň 1 sekunda;
  - posiela rovnakú požiadavku ako dialóg hry „Koupit předmět?“. Hra zablokuje sumu ponuky a strhne **poplatok trhu, ktorý sa nevracia**. Skript ukáže poplatok každej požiadavky aj súčet;
  - požiadavky sa dajú vystaviť **iba vo vlastnom meste**. Mimo neho hra pýta nuggety, preto sú tlačidlá vypnuté;
  - predmety, na ktoré už na trhu požiadavku máš, sú označené a „Vystaviť ďalšiu“ ich preskočí. Pri otvorení sa to raz overí, rovnakou požiadavkou ako záložka Trh → Chci koupit;
  - keď predajca požiadavku prijme, hra ti predmet pošle automaticky. Zrušiť požiadavku môžeš v hre: Trh → Chci koupit.

## lenk (samostatný skript)

[the-west-lenk.user.js](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-lenk.user.js): keď otvoríš obchodníka, nad hlavou mu vyskočí komiksová bublina so zakaždým inou hláškou, múdrosťou alebo vtipom z Divokého západu. Cez menu Tampermonkey (**lenk → Obrázok obchodníka…**) si môžeš vybrať vlastný obrázok, ktorý prekryje dedka; uloží sa iba v tvojom prehliadači. Iba kreslí v prehliadači, na herný server nič neposiela.

## Porovnanie setov (samostatný skript)

[the-west-porovnanie-setov.user.js](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-porovnanie-setov.user.js): v hre pridá do radu posilňovačov (vedľa remeselnej kalkulačky) ikonu váh, ktorá otvorí porovnanie dvoch oblečení pre zvolený level. Otvára sa ako bežné okno hry (rám, presúvanie, zbalenie, zatvorenie) a má rovnaký vzhľad ako remeselná kalkulačka: herné tlačidlá, tabuľky a zarovnané polia. Bonus na zoradenie sa volí hore v „Zoradiť podľa“ a platí pre A aj B. Inštaluje sa rovnako cez Tampermonkey.

- A aj B sú zobrazené ako panel výbavy v hre: obrázky predmetov v slotoch a žltá značka ▲ s úrovňou vylepšenia. Po prejdení myšou nad predmetom (v paneli aj v rebríčku) sa ukáže herná bublina so všetkými bonusmi. Kliknutím na slot v B skočíš na jeho výber.
- **⭐ Celkovo pre mňa a Verdikt:** nehodnotí sa iba poškodenie zbrane, ale všetky bonusy naraz v piatich oblastiach: 💼 práca (XP, zber produktov, šťastie, peniaze, pracovné body), 🏰 pevnosť (poškodenie, presnosť, životy, uhýbanie a odpor, v útoku aj obrane), 🔨 stavba, 🐎 pohyb a ⚔️ súboj. Nad tabuľkou porovnania je verdikt, či je pre teba lepšie A alebo B a o koľko %, aj po oblastiach. Dôležitosť oblastí (0–10) je hore a predvolí sa podľa triedy postavy (robotník: práca 10, pevnosť 5, stavba 2, pohyb 1, súboj 0). Je to odhad na porovnanie oblečení, nie herná hodnota.
- **Rebríček: moje veci proti A (čo je lepšie nasadiť):** každý kus a set, ktorý máš v inventári, sa so svojím ★ vloží do A a ohodnotí sa celé oblečenie, aj s rozbitím alebo doplnením setu. Keď v „Slot“ zvolíš napríklad zbraň do pevnosti, uvidíš všetky svoje pušky zoradené od najlepšej.
- **A sa dá upraviť:** okrem šatníka v ňom môžeš zvoliť ľubovoľný set (**Načítať celý set…**, aj taký, ktorý nemáš, ale dá sa zohnať) alebo zmeniť ktorýkoľvek kus; **↺** vráti A na zvolené oblečenie zo šatníka.
- **A – moje oblečenie:** práve oblečené veci alebo ktorýkoľvek set zo šatníka, so skutočnou úrovňou vylepšenia každého kusu (dá sa zmeniť a vyskúšať, čo prinesie ďalšie vylepšenie).
- **B – na výber:** všetky predmety hry podľa slotov. **Načítať celý set…** vyplní všetky kusy naraz (sety sú zoradené podľa eventov a rokov), **Zoradiť** ich zoskupí podľa eventov alebo zoradí od najlepšieho podľa XP, rýchlosti, zvieraťa, zberu produktov, šťastia, peňazí či pracovných bodov. **Hľadať** filtruje podľa názvu predmetu alebo setu, **A → B** skopíruje tvoje oblečenie na úpravy a **★ všetko…** nastaví vylepšenie všetkým kusom v B.
- Pri zoradení podľa bonusu (napr. **Najviac zberu produktov**, **Najviac rýchlosti**, **Najviac XP**) sa od najlepšieho zoradia aj **celé sety** v zozname „Načítať celý set…“, s hodnotou bonusu za celý set vrátane set bonusu. V každom slote sú najprv predmety s týmto bonusom od najlepšieho, pod nimi ostatné kusy (tie môžu bonus pridať až cez set). Sety oblečenia, zbraní a zvieraťa z jedného eventu sú v hre samostatné, takže celý outfit načítaš postupne: nové načítanie prepíše iba sloty daného setu.
- **Ponuka: najlepšie výmeny (kusy aj celé sety)** dá do jedného rebríčka jednotlivé kusy aj celé sety (napr. kôň + sedlo, puška + revolver). Set sa skúša vymeniť naraz, takže sa ukáže aj dvojica, ktorá by po jednom kuse vyšla horšie, lebo by rozbila tvoj súčasný set. **Ponuka: celé sety** ukáže v rebríčku len sety.
- **Ponuka: jednotlivé kusy a páry** zobrazí pod B rebríček konkrétnych predmetov a k nim aj páry a malé sety do 3 slotov (kôň + sedlo, puška + nôž) zo všetkých slotov (alebo len z jedného) zoradený podľa bonusu zvoleného v „Zoradiť“. Zobrazujú sa len kusy, ktoré B zlepšia. Pri každom kuse je jeho vlastný bonus a **Zmena v B**: o koľko sa zmení B, keď kus vložíš na jeho miesto, vrátane rozbitia alebo doplnenia setu. Tak hneď vidíš, či sa oplatí napríklad „5 kusov setu + jeden silný doplnok“. Tlačidlo **➜ do B** kus vloží, voľba **Kandidáti** určí, s akým vylepšením sa kusy porovnávajú.
- Pri zoradení podľa bonusu ukazujú aj výbery v B pri každom predmete, o koľko by zlepšil **súčasné** B (`(teraz)` = práve zvolený kus). Kusy, ktoré bonus majú, ale B by zhoršili (napr. rozbijú set), sú v skupine **Má bonus, ale B nezlepší** so zmenou aj vlastným bonusom. Po každej zmene v B sa to prepočíta.
- **⚡ Najlepšia kombinácia z môjho inventára** (v A): to isté, ale len z vecí, ktoré máš v inventári alebo na sebe, s ich skutočným vylepšením ★.
- **B ponúka iba to, čo sa dá teraz v tvojom svete zohnať.** Celý set sa ponúkne, iba ak sa dá zohnať každý jeho kus. Zdroje sa dajú zapnúť a vypnúť políčkami hore:
  - 🎒 **mám**: inventár, veci na sebe a obsah truhlíc v inventári;
  - 🏪 **obchod v meste**: predáva obchodník, úroveň obchodu 1–40;
  - 🛒 **Union Pacific**: priamo v ponuke obchodu alebo u cestujúceho obchodníka;
  - 🎁 **truhly a pytle**: truhly a vianočné pytle, ktoré sa práve predávajú v Union Pacific obchode;
  - 🎀 **darčeky**: truhly 2018–2022 z modrých vianočných darčekov (Honba za dárky, do 7. 1. 2027 12:00). Ich zoznam a šance sú z oznámenia na fóre The West, lebo hra ukáže len časť obsahu;
  - ⚖️ **trh**: práve v ponuke na trhu v tvojom svete, aj v truhliciach, ktoré tam niekto predáva;
  - ⛏ **nálezy z prác** a 🚫 **nedostupné** (staré eventy, súťaže, úlohy) sú na začiatku vypnuté.

  Rovnako sú obmedzené aj výbery v A. Ak v B ostalo uložené niečo, čo sa už nedá zohnať, skript to pri otvorení vyhodí a napíše to.

  V rebríčku je pri každom kuse a sete napísané, odkiaľ je, za koľko a s akou šancou. Po prejdení myšou sa ukážu všetky zdroje každého kusu. Percento je šanca na jedno otvorenie. Keď akcia skončí, jej sety z ponuky zmiznú samy. Tlačidlo **↻ Obnoviť ponuku** načíta obchod aj trh znova.
- Poškodenie sa ráta ako v hre: bonus poškodenia platí iba pre zbraň, na ktorej je, takže zbraň do súboja nepridáva poškodenie v pevnosti. Započítaný je aj bonus triedy v boji o pevnosť (robotník +20 % Mierenie a Uhýbanie, s prémiou charakteru +40 %).
- **Ďalšie merania** v „Zoradiť podľa“ (aj pre ⚡ v A aj B, rátajú sa so schopnosťami tvojej postavy bez oblečenia):
  - **Šťastie + pracovné body**: najviac šťastia zo zostáv, ktoré majú aspoň zadaný počet pracovných bodov (všetky práce); hranica sa zadá hore.
  - **Boj o pevnosť – útok**: priemerný dmg na výstrel útočníka proti súperovi s obranou 100 (zásah podľa Vodcovstva, Mierenia a Skrývania, dmg zo zbrane do pevnosti, bonusu poškodenia a Vodcovstva / životov).
  - **Boj o pevnosť – obrana**: dmg na výstrel obrancu × (1 + odpor / 100); obranca používa Nastražiť pasce.
  - **Stavba mesta**: pracovné body na stavbu = 3 × Stavať + Opravy + Vodcovstvo + pracovné body pre všetky práce (robotník +5 %, s prémiou charakteru +10 %).
  - **Súboj – útok chladnou zbraňou** a **Súboj – útok strelnou zbraňou**: očakávaný dmg za celý súboj (8 kôl), keď útočíš. Šanca na zásah je náhodné číslo do (Mierenie × bonus + 5) proti náhodnému číslu do (Uhýbanie súpera + 5). Bonus rastie až na dvojnásobok Mierenia, keď máš o 0–50 bodov viac Vystupovania, než má súper Taktiky. Dmg za zásah = priemer zbrane do súboja + bonus poškodenia, krát 25–175 % podľa rozdielu Sila úderu (chladná zbraň) alebo Streľba (strelná zbraň) mínus odpor súpera (tabuľka z wiki The West). Súpera (taktika, uhýbanie, odpor) nastavíš hore vedľa „Zoradiť podľa“, kým je zvolený súboj. Presné vzorce súboja InnoGames nezverejnil, preto je to odhad na porovnanie oblečení. Kus bez zbrane sa v rebríčku hodnotí s referenčnou zbraňou (priemerný dmg 3 × level).
  V porovnaní pribudli riadky: životy, dmg na zásah, hodnota útoku a obrany, odpor, stavebné pracovné body a pre súboj útočná hodnota, šanca na zásah a dmg za súboj chladnou aj strelnou zbraňou.
- **⚡ Nájdi najlepšiu kombináciu** (v B, bonus sa volí v „Zoradiť podľa“): prepočíta naraz všetky predmety aj všetky sety vrátane čiastočných setov (2, 3, … kusov) a rozdelí 10 slotov medzi sety a samostatné kusy tak, aby bol zvolený bonus čo najvyšší. Nejde po krokoch, ale hľadá najlepšie rozdelenie zo všetkých možností (pri celkovej rýchlosti pohybu, ktorá je súčinom, sa to dopočíta opakovaným prepočtom). Vynecháva kusy pre iný level, triedu alebo pohlavie.
- **Celková rýchlosť pohybu** (riadok aj zoradenie „Najrýchlejší pohyb po mape“): počíta sa ako vo hre, (100 % + zviera + 1 % za každý bod jazdy na koni) × (100 % + rýchlosť z predmetov). Body jazdy aj obratnosti z oblečenia sa započítajú. Prémia a dočasné bonusy nie sú zahrnuté (násobia obe strany rovnako).
- Výsledná tabuľka ukáže A, B a rozdiel pre rýchlosť zvieraťa, rýchlosť z predmetov, XP, zber produktov, šťastie, peniaze, regeneráciu a pracovné body, pod ňou aktívne sety s počtom kusov.
- Počíta sa vlastnou kalkulačkou hry: bonusy na level, vylepšenia ★1–★5 (rýchlosť zvieraťa sa pri vylepšení mení inak ako ostatné bonusy) a set bonusy podľa počtu kusov.
- Na herný server posiela iba požiadavky na čítanie: pri otvorení okna zoznam setov v šatníku, najviac raz za 3 hodiny ponuku Union Pacific obchodu (1 požiadavka) a najviac raz za hodinu ponuku trhu (10 požiadaviek po pol sekunde). Nič neoblieka ani nekupuje.

## Porovnanie posilňovačov (samostatný skript)

[the-west-posilnovace.user.js](https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-posilnovace.user.js): do radu posilňovačov (za porovnanie setov) pridá ikonu fľaše s bleskom. Tá otvorí okno hry, ktoré porovná **všetky posilňovače v hre** (jedlo, nápoje, tinktúry, výrobky remesiel, eventové a kúpené veci) podľa jedného zvoleného účinku. Inštaluje sa rovnako cez Tampermonkey.

- **Účinok** sa volí hore: okamžité (energia, zdravie, pracovná motivácia, motivácia na duely), dočasné bonusy (XP, zber produktov, šťastie, peniaze, pracovné body, rýchlosť, regenerácia), schopnosti a vlastnosti (napr. Charizma, Obchodovanie), boj (pevnosť, duel). Zoznam účinkov skript poskladá sám z textov predmetov, pri každom je počet posilňovačov.
- **Pre mňa:** energia a zdravie prepočítané na tvoju postavu (percento z tvojej max. energie / zdravia, nad maximum sa nedoplní). Dočasné bonusy = hodnota × trvanie v hodinách (napr. +20 % XP na 4 h = 80 %·h, +1000 % na 5 min = 83 %·h), pri rýchlosti × počet použití. Takto sa dajú porovnať krátke silné a dlhé slabšie bonusy.
- **$ z účinku** (energia, motivácia, zdravie): koľko zarobíš na 15-sekundových prácach z energie a pracovnej motivácie predmetu, rovnako ako skript „oplatí sa kúpiť“. Hore je aj odhad, koľko $ má pre teba 1 energia.
- **Mám, Obchod, $ za jednotku, Predaj:** počet v batohu, cena u obchodníka v meste, cena za 1 energiu / 100 HP / jednotku účinku a výkupná cena.
- **Výroba remeslom** (ako remeselná kalkulačka): remeslo a úroveň receptu, **hodiny zberu na 1 kus** pri obyčajných 1-hodinových prácach (isté kusy pri šanci aspoň 100 %, pod 100 % priemer), **energia na zber** (12 za hodinu) a **nákup** surovín, ktoré sa nedajú nájsť prácou (za cenu u obchodníka). Zber sa počíta pre zvolenú **dávku** (predvolene 10 ks) a delí sa na 1 kus. Voliteľne sa odpočítajú suroviny a medziprodukty z tvojho batoha.
- **Efektivita:** „Za 1 h zberu“ (koľko účinku získaš za hodinu zberu), pri energii aj **čistá energia** (energia z predmetu − energia na zber) a **návratnosť** (nad 1× dostaneš viac energie, než minieš), pri energii a motivácii aj **$ za hodinu zberu**.
- **Cooldown a nonstop dopĺňanie:** cooldown je v hre **spoločný pre všetky posilňovače** (po použití jedného čakáš na všetky, striedanie nepomôže), jeho dĺžku určuje použitý predmet. Predvolene sa pre všetky posilňovače ráta **spoločný cooldown 9 minút** (⚙, zmeníš hore v poli „Spoločný cooldown“, 0 = vypnúť); zistená, zadaná alebo z hry uvedená dĺžka má prednosť. Stĺpec **Cooldown** ukáže, na ako dlho daný predmet zablokuje používanie, a pod ním „znova o …“, ak je tvoj kus práve v cooldowne. Dĺžku si skript **zistí sám, keď predmet v hre použiješ** (👁, iba pre ten predmet, ktorý si použil), vezme ju z údajov predmetu, ak ju hra pri predmete s cooldownom uvádza (📦), alebo ju **zadáš kliknutím** na hodnotu (✋, v minútach, 0 = bez cooldownu). „áno, ?“ = hra hovorí, že cooldown má, ale dĺžku ešte nepoznáme.
- **Pri energii cooldown vadí iba vtedy, keď energiu minieš skôr, než skončí.** Hore sa volí, ako rýchlo energiu míňaš (**15 s práce = 240 / h**, 1 h práce = 12 / h alebo vlastné číslo). **Vyminieš za** = energia z kusu / rýchlosť míňania, **Čakanie** = cooldown − čas na minutie (počas neho nemôžeš pracovať; ✓ žiadne = akoby cooldown nemal), **Pracuješ** = podiel času, keď pracuješ, **Energia / h nonstop** = energia z kusu / max(cooldown, čas na minutie) a **$ / h nonstop**. Príklad: tinktúra 150 energie s cooldownom 30 min sa minie za 38 min → žiadne čakanie; čaj 30 energie s cooldownom 1 h sa minie za 8 min → 53 min čakania, pracuješ 13 % času. Prirodzená regenerácia energie počas čakania sa neráta. **len nonstop** skryje všetko, pri čom by si čakal; hore pribudli voľby **Najviac energie za hodinu nonstop**, **Najsilnejší bez čakania** a **Najefektívnejšia výroba bez čakania**. Pri ostatných účinkoch je **Nonstop / h** = účinok za hodinu pri používaní hneď po cooldowne. Pri remesle ⏳ znamená recept, ktorý sa dá vyrobiť iba raz za uvedený čas.
- **Ďalšie účinky** predmetu sú v poslednom stĺpci. Kliknutím na názov sa rozbalí výpočet: všetky suroviny, najlepšia práca s levelom, šanca, hodiny alebo nákup, medziprodukty.
- Hore sú **najlepšie voľby**: najsilnejší, najlepší z batoha, najlacnejší účinok v obchode, najefektívnejšia výroba a pri energii najviac $ za hodinu zberu.
- Filtre: 🎒 mám, ⚒ remeslo, 🏪 obchod, 🎉 event, 🏆 ostatné, len výrobky môjho remesla a hľadanie podľa názvu. Každý stĺpec sa dá zoradiť kliknutím.
- **Zárobky z prác** (15 s) si skript uloží, keď v hre otvoríš okno Práce, alebo po kliknutí na **↻ Obnoviť zárobky** (jedna požiadavka). Kým ich nemá, $ nepočíta.
- **Nálezka** (šanca na surovinu pri hodinových prácach) závisí od oblečenia. Obleč si **zberateľský set** a klikni **📏 Zmerať nálezku** (jedna požiadavka): nálezka sa uloží a **uzamkne** 🔒, takže sa nezmení, keď sa prezlečieš napríklad do XP setu. Prepíše ju iba ďalšie meranie alebo otvorenie okna Práce v oblečení s **vyšším zberom produktov**; nové práce (po leveli) sa iba doplnia. Hore vidíš, s akým zberom produktov bola zmeraná a koľko máš na sebe teraz. Kým nie je zmeraná, ráta sa základná šanca a level. Ukladá sa zvlášť od remeselnej kalkulačky (Tampermonkey nedovolí skriptom čítať údaje iného skriptu).
- **Priemer namiesto istých kusov:** predvolene sa ako v kalkulačke rátajú pri šanci nad 100 % iba isté kusy (187 % = 1 ks za hodinu). Po zaškrtnutí sa ráta priemer (187 % = 1,87 ks za hodinu). V rozpise surovín je pri každej práci šanca v %.
- Ceny na trhu sa nesťahujú. Menu Tampermonkey má **diagnostiku** (počty účinkov a nerozpoznané texty), ak by niektorý účinok chýbal.
