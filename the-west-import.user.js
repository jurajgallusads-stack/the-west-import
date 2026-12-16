// ==UserScript==
// @name         The West – remeselná kalkulačka
// @namespace    https://github.com/jurajgallusads-stack/the-west-import
// @version      4.3.1
// @description  Remeselná kalkulačka priamo v hre: suroviny, batoh, vhodné práce, hodiny a energia. Dnešné strieborné práce z mapy s navigáciou. Tím: spoločné ciele, kto koľko dá, a poptávky na trh podľa zoznamu.
// @match        https://*.the-west.cz/game.php*
// @match        https://*.the-west.sk/game.php*
// @run-at       document-idle
// @noframes
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @updateURL    https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-import.user.js
// @downloadURL  https://raw.githubusercontent.com/jurajgallusads-stack/the-west-import/main/the-west-import.user.js
// ==/UserScript==

(() => {
  'use strict';

  // Recepty, výrobky, kategórie a práce z remeselnej kalkulačky (svet cz27, 10. 11. 2026).
  // Počty surovín sú rozpísané až po suroviny z prác (vrátane medziproduktov).
  const DATA = {"profs":{"1":["Poľný kuchár","Polní kuchař"],"2":["Mastičkár","Mastičkář"],"3":["Kováč","Kovář"],"4":["Sedlár","Sedlový mistr"]},"cats":[["Zdravie (HP)","Zdraví (HP)"],["Energia","Energie"],["Motivácia","Motivace"],["Rýchlosť","Rychlost"],["Šťastie / nález","Štěstí / nález"],["Práca (body, skúsenosti)","Práce (body, zkušenosti)"],["Duel","Duel"],["Pevnosť","Pevnost"],["Ostatné","Ostatní"]],"items":{"1906000":["Ešte nedokončená guľka","Ještě měkká kulička",3],"706000":["Bobule","Bobule"],"711000":["Drevené dosky","Dřevo"],"1900000":["Bajonet","Bajonet",3],"2444000":["Obradná palica","Ceremoniální hůl"],"1833000":["Trest smrti","Rozsudek smrti"],"1873000":["Zeleninová taštička","Zeleninová taštička",1],"2730000":["Ľanové vlákna","Lněná vlákna",2],"1934000":["Sedlová hruška zdobená drahokamami","Sedlová hruška zdobená drahokamy",4],"761000":["Veľké kladivo","Velké kladivo"],"51586000":["Brnenie pre koňa","Brnění pro koně",4],"747000":["Kladivo","Kladivo"],"2739000":["Zápisník","Zápisník",4],"1858000":["Nôž","Nůž",3],"748000":["Kukurica","Kukuřice"],"1860000":["Doska na krájanie","Prkénko na krájení",4],"767000":["Zvitok drôtu","Role drátu"],"2736000":["Kaktusový džús","Kaktusový džus",1],"54475000":["Zásoby potravín na zimu","Zásoby potravin na zimu",1],"1811000":["Čučoriedky","Borůvka"],"1911000":["Rukoväť","Rukojeť",3],"741000":["Džbán","Džbán"],"1907000":["Nity","Nýty",3],"1888000":["Destilát","Destilát",2],"52869000":["Ovocný džús","Ovocný džus",2],"744000":["Noviny","Noviny"],"1899000":["Roztavené železo","Roztavené železo",3],"1930000":["Ozdoba (sedlár)","Ornament",4],"52965000":["Ľad","Led"],"1810000":["Tekvica","Dýně"],"790000":["Železné tyče","Železné tyče"],"1835000":["Ruža","Růže"],"54379000":["Šnaps","Šnaps",1],"701000":["Zväzok obilia","Obilí"],"51576000":["Koktejl","Koktejl",1],"716000":["Kamene","Kamení"],"742000":["Píla","Pila"],"720000":["Polodrahokamy","Polodrahokamy"],"1896000":["Papier","Papír",2],"746000":["Struky fazule","Fazole"],"1917000":["Kožený remeň","Kožený pás",4],"1862000":["Kukuričná múka","Kukuřičná mouka",1],"712000":["Koža","Kůže"],"708000":["Mačacie zlato","Kočičí zlato"],"1943000":["Varené fazule","Pečené fazole",1],"1915000":["Geóda","Neotevřená drúza",3],"2456000":["Vodka","Vodka"],"2437000":["Pinkertonov emblém","Pinkertonův odznak"],"795000":["Drevený kolík","Dřevěný kolík"],"797000":["Vidly","Vidle"],"1808000":["Zemiak","Brambora"],"1825000":["Indigo","Indigo"],"721000":["Uhlie","Uhlí"],"757000":["Havranie pierko","Havraní pero"],"1708000":["Whiskey","Whiskey"],"1827000":["Olovo","Olovo"],"766000":["Pohár vody","Sklenice vody"],"1947000":["Grafit","Grafit",3],"52934000":["Reportérov denník","Reportérův diář"],"749000":["Laso","Laso"],"765000":["Kosák","Srp"],"1890000":["Čaj","Čaj",2],"1929000":["Konská prikrývka","Sedlová deka",4],"791000":["Pomaranče","Pomeranče"],"1902000":["Oceľ","Ocel",3],"702000":["Tabak","Tabákové listy"],"2732000":["Strašidelná hudba","Strašidelná hudba",2],"724000":["Bizónia koža","Bizoní kožešina"],"1855000":["Drevené uhlie","Dřevěné uhlí",1],"1903000":["Roztavené olovo","Roztavené olovo",3],"2447000":["Zelené papričky","Paprička"],"1809000":["Seno","Seno"],"1891000":["Žuvací tabak","Žvýkací tabák",2],"1950000":["Spracovaná koža","Vydělaná kůže",4],"1832000":["Kovový žetón","Žeton"],"715000":["Balenie súkna","Role sukna"],"1816000":["Krieda","Křída"],"714000":["Bobria koža","Bobří kožešina"],"1889000":["Ohnivá voda","Ohnivá voda",2],"1898000":["Ružová voda","Růžová voda",2],"1859000":["Panvica","Pánvička",3],"1904000":["Nákova","Kovadlina",3],"1861000":["Kresadlo","Pomůcky na podpal",2],"2738000":["Medovina","Medovina",1],"2735000":["Lis na med","Lis na med",3],"1820000":["Hadia koža","Hadí kůže"],"1883000":["Žalúdočné kvapky","Žaludeční kapky",2],"2525000":["Miznúci atrament","Mizící inkoust",2],"1813000":["Orlie pierko","Orlí pero"],"1987000":["Pevná uzda","Pevná uzda",4],"1856000":["Džbán s vodou","Džbán s vodou",1],"1814000":["Lotosový kvet","Lotosový květ"],"2731000":["Liečivá bábka","Léčivá loutka",2],"2733000":["Sklo","Sklo",3],"703000":["Cukor","Cukr"],"1882000":["Kefka na čistenie","Štětka na čištění hlavně",2],"1885000":["Atrament","Inkoust",2],"793000":["Paradajka","Rajče"],"51594000":["Zázračná tinktúra","Zázračná tinktura",2],"1834000":["Kvet mieru","Mírová květina"],"1914000":["Ozdoba (kováč)","Ornament",3],"1927000":["Uzda","Uzda",4],"2436000":["Notový papier","Hudební list"],"2450000":["Nádoba na surové vajcia","Vaječný energetický nápoj"],"51592000":["Objektív","Objektiv",3],"784000":["Klince","Hřebík"],"1941000":["Paradajková kaša","Rajčatová kaše",1],"1857000":["Poľná fľaša","Polní láhev",4],"1895000":["Bylinkový nápoj","Odvar z bylin",2],"745000":["Múka","Mouka"],"2734000":["Lucerna","Lucerna",3],"1942000":["Paradajková omáčka","Rajčatová omáčka",1],"2432000":["Fľaša mlieka","Láhev mléka"],"51588000":["Výbušná pasca","Výbušná past",3],"752000":["Ropa","Ropa"],"54472000":["Atlas zvierat","Atlas zvířat",3],"52971000":["Antilopie parohy","Antilopí parohy"],"704000":["Bavlna","Bavlna"],"1897000":["Súprava na rysovanie","Souprava na rýsování",2],"778000":["Hrniec","Hrnec"],"52975000":["Líščí chvost","Liščí ocas"],"740000":["Kravský roh","Kraví roh"],"737000":["Dynamit","Dynamit"],"1991000":["Moderné brnenie","Moderní brnění",3],"1922000":["Kožený poťah","Kožený potah",4],"725000":["Striebro","Stříbro"],"1880000":["Živica","Pryskyřice",2],"2737000":["Med","Med",1],"2451000":["Odpaľovacie zariadenie","Odpalovací zařízení"],"1791000":["Zlatý prach","Zlatý prach"],"52933000":["Mrkva","Mrkve"],"52967000":["Oheň","Oheň"],"2162000":["Porcia mletej kávy","Porce mleté kávy"],"1916000":["Brúsny kameň","Brusný kámen",3],"1866000":["Cesto","Těsto",1],"2458000":["Záznam","Cestopis"],"2453000":["Biele rukavice","Bílé rukavice"],"51580000":["Vedro s hnojivom","Vědro s hnojivem",1]},"products":[{"id":1900000,"prof":3,"lvl":50,"cats":[7],"eff":"+25-75  poškození v bitvě o pevnost; Počet použití: 1","raw":[[704000,3],[712000,1],[747000,1],[790000,1],[711000,1],[716000,1]],"inter":[[1858000,1],[1899000,1]]},{"id":1916000,"prof":3,"lvl":450,"cats":[6],"eff":"+30-50  poškození v duelu; Počet použití: 2","raw":[[716000,1],[752000,2],[724000,1]],"inter":[]},{"id":2735000,"prof":3,"lvl":550,"cats":[8],"eff":"","raw":[[711000,5],[790000,1],[742000,4],[784000,2],[741000,2],[747000,1]],"inter":[[1911000,2],[1880000,2]]},{"id":54472000,"prof":3,"lvl":875,"cats":[1,4],"eff":"+1000% Vylepšené šance nálezu produktu; Doba: 5 minut ; Zvýšení energie: 65%","raw":[[52934000,2],[52971000,2],[52975000,15],[1825000,2],[1708000,2],[1813000,2]],"inter":[[1885000,2]]},{"id":2734000,"prof":3,"lvl":600,"cats":[0,2,3],"eff":"+300% Rychlost ; Počet použití: 5 ; Zvýšení duelové motivace: 20%; Bonus zdraví: 20%","raw":[[1827000,3],[711000,8],[716000,6],[720000,6],[742000,3],[741000,3],[1791000,2],[784000,1],[790000,2]],"inter":[[2733000,3],[1903000,3],[1855000,6],[1906000,3],[1880000,3],[1914000,2],[1899000,2]]},{"id":51588000,"prof":3,"lvl":700,"cats":[7],"eff":"+40-60  poškození v bitvě o pevnost; +7 Multiplayerová obrana; +7 Multiplayerový útok; Počet použití: 5","raw":[[1832000,5],[2437000,2],[2451000,5],[737000,10],[1820000,1],[742000,2],[741000,2],[744000,5],[766000,1],[716000,1],[761000,1]],"inter":[[2739000,1],[1922000,1],[1880000,1],[1896000,1],[1856000,1],[1915000,1]]},{"id":51592000,"prof":3,"lvl":700,"cats":[7],"eff":"+50-70  poškození v bitvě o pevnost; +7 Multiplayerový útok; Počet použití: 5","raw":[[1827000,1],[711000,5],[716000,2],[720000,2],[742000,2],[741000,2],[784000,6],[747000,2],[721000,1],[790000,1],[2453000,1]],"inter":[[2733000,1],[1903000,1],[1855000,2],[1906000,1],[1880000,2],[1907000,2],[1902000,1],[1899000,1]]},{"id":54379000,"prof":1,"lvl":300,"cats":[0,1,3],"eff":"+75% Rychlost ; Počet použití: 15 ; Zvýšení energie: 35%; Bonus zdraví: 35%","raw":[[701000,6],[1811000,6],[1808000,3],[778000,1],[766000,2],[741000,2]],"inter":[[1856000,2]]},{"id":2738000,"prof":1,"lvl":600,"cats":[4],"eff":"+5 Charisma; +20 Obchodovat; +20% Vyšší šance na štěstí; Doba:  8 hodin","raw":[[711000,10],[790000,2],[742000,8],[784000,4],[741000,5],[747000,2],[1835000,2],[766000,1],[2432000,2],[748000,1],[716000,1]],"inter":[[2737000,2],[2735000,2],[1911000,4],[1880000,4],[1856000,1],[1862000,1]]},{"id":51576000,"prof":1,"lvl":700,"cats":[5],"eff":"+200 Pracovních bodů; +20% zkušeností z prací, duelů a bitev o pevnost; Doba: 4 hodiny","raw":[[2456000,10],[2447000,5],[1834000,4],[2458000,1],[747000,1],[790000,1],[711000,4],[716000,1],[703000,2],[791000,2],[766000,1],[741000,1],[752000,1],[740000,1],[714000,1]],"inter":[[2736000,1],[1858000,1],[1899000,1],[1856000,1],[1888000,1],[1857000,1]]},{"id":51580000,"prof":1,"lvl":700,"cats":[4,5],"eff":"+100 Pracovních bodů; +30% Vylepšené šance nálezu produktu; Doba:  8 hodin","raw":[[711000,10],[1809000,5],[1810000,1],[1808000,1],[745000,2],[766000,2],[741000,2],[716000,3],[793000,2],[746000,2],[748000,1],[797000,1]],"inter":[[1860000,10],[1873000,1],[1866000,2],[1856000,2],[1943000,2],[1942000,2],[1941000,2],[1862000,1]]},{"id":54475000,"prof":1,"lvl":875,"cats":[1,5],"eff":"+1000% zkušeností z prací, duelů a bitev o pevnost; Doba: 5 minut ; Zvýšení energie: 65%","raw":[[52933000,2],[2447000,2],[1810000,2],[52967000,2],[52965000,4],[790000,2],[747000,2]],"inter":[[1859000,2]]},{"id":1883000,"prof":2,"lvl":50,"cats":[0],"eff":"Bonus zdraví: 10%","raw":[[1816000,1],[708000,2],[716000,2],[704000,2]],"inter":[[1861000,2]]},{"id":52869000,"prof":2,"lvl":100,"cats":[1,2],"eff":"Zvýšení energie: 20%; Zvýšení pracovní motivace: 10%","raw":[[766000,3],[1811000,4],[706000,2]],"inter":[]},{"id":1890000,"prof":2,"lvl":250,"cats":[1],"eff":"Zvýšení energie: 20%","raw":[[706000,3],[766000,1],[741000,1]],"inter":[[1856000,1]]},{"id":1891000,"prof":2,"lvl":250,"cats":[2],"eff":"Zvýšení pracovní motivace: 25%","raw":[[702000,1],[711000,2],[742000,1],[741000,1]],"inter":[[1880000,1]]},{"id":1898000,"prof":2,"lvl":450,"cats":[0,1],"eff":"Zvýšení energie: 15%; Bonus zdraví: 25%","raw":[[1835000,2],[1708000,2]],"inter":[]},{"id":2732000,"prof":2,"lvl":600,"cats":[5],"eff":"+20% zkušeností z prací, duelů a bitev o pevnost; +100 Pracovních bodů; Počet použití: 8","raw":[[2436000,4],[1833000,1],[1825000,2],[1708000,2],[744000,10],[766000,4],[741000,2],[2444000,2],[752000,2],[711000,3],[740000,1],[714000,1],[757000,1],[715000,1],[1809000,2],[784000,3]],"inter":[[2525000,2],[1885000,2],[1896000,2],[1856000,2],[1888000,1],[1857000,1],[2730000,1],[1882000,1]]},{"id":51594000,"prof":2,"lvl":700,"cats":[0,1,2],"eff":"Zvýšení energie: 100%; Zvýšení pracovní motivace: 20%; Bonus zdraví: 100%","raw":[[2162000,10],[2450000,2],[2432000,2],[742000,1],[741000,1],[795000,3],[749000,2],[712000,2],[765000,2],[752000,1],[757000,1],[715000,1],[766000,3],[1809000,2],[784000,3],[1814000,1],[1808000,3],[703000,2],[708000,1],[716000,1],[704000,1],[701000,4]],"inter":[[2731000,1],[1880000,1],[1897000,1],[1917000,2],[1950000,2],[2730000,1],[1882000,1],[1895000,1],[1889000,1],[1861000,1]]},{"id":1927000,"prof":4,"lvl":250,"cats":[3],"eff":"+50% Rychlost ; Počet použití: 10","raw":[[749000,2],[767000,1],[711000,1]],"inter":[[1860000,1]]},{"id":1934000,"prof":4,"lvl":450,"cats":[2,3],"eff":"+100% Rychlost ; Počet použití: 25 ; Zvýšení duelové motivace: 30%; Zvýšení pracovní motivace: 30%","raw":[[720000,2],[742000,1],[741000,1]],"inter":[[1880000,1]]},{"id":1987000,"prof":4,"lvl":525,"cats":[3],"eff":"+125% Rychlost ; Počet použití: 10","raw":[[712000,1],[765000,1],[720000,1],[1827000,1],[725000,1]],"inter":[[1917000,1],[1950000,1],[1930000,1]]},{"id":51586000,"prof":4,"lvl":700,"cats":[3],"eff":"+200% Rychlost ; Počet použití: 5","raw":[[790000,6],[711000,6],[784000,3],[747000,4],[721000,4],[708000,2],[716000,5],[704000,2],[724000,3],[714000,3]],"inter":[[1991000,1],[1899000,6],[1907000,1],[1904000,2],[1947000,2],[1902000,2],[1861000,2],[1929000,3],[1858000,3]]}],"jobs":{"8":["Zber obilia","Sklízet obilí",5],"4":["Zber tabaku","Sklízet tabák",3],"6":["Zber cukrovej trstiny","Tlouct cukrovou třtinu",4],"5":["Zber bavlny","Sklízet bavlnu",3],"9":["Zber bobúľ","Sbírat bobule",6],"18":["Hľadanie zlata","Hledat zlato",8],"27":["Rúbať stromy","Kácet stromy",12],"46":["Splavovanie dreva","Plavit dřevo",33],"55":["Klčovanie lesa","Mýtit les",41],"17":["Spracovávanie kože","Vydělávat kůže",9],"31":["Zbúrať priehradu","Strhnout přehradu",13],"39":["Lovenie bobrov","Lovit bobry",30],"36":["Obchodovanie","Obchodovat",21],"25":["Pracovať v kameňolome","Pracovat v kamenolomu",13],"32":["Hľadanie polodrahokamov","Hledání polodrahokamů",17],"40":["Ťažba uhlia","Těžit uhlí",22],"52":["Lov bizónov","Lovit bizony",41],"56":["Dobývanie striebra","Těžit stříbro",42],"50":["Preprava munície","Přepravovat munici",35],"29":["Značkovať dobytok","Značkovat dobytek",12],"38":["Kopať studne","Kopat studnu",25],"24":["Píliť drevo","Řezat dříví",15],"11":["Predaj novín","Prodávat noviny",5],"41":["Tlačiť noviny","Tisknout noviny",20],"13":["Mlieť obilie","Mlít obilí",7],"15":["Zber fazule","Sklízet fazole",7],"23":["Opravovanie plotov","Opravovat ploty",8],"14":["Zber kukurice","Sklízet kukuřici",7],"48":["Odchyt koní","Chytat koně",32],"67":["Hľadanie ropy","Těžit ropu",59],"2":["Plašiť vtáky z poľa","Plašit ptáky z pole",3],"47":["Stavať most","Stavět most",26],"12":["Kosiť pastviny","Kosit pastviny",6],"21":["Pokladanie koľajníc","Pokládat koleje",11],"37":["Stavať telegrafné stĺpy","Stavět telegrafní sloupy",18],"59":["Ochrana osadníckych výprav","Chránit osadníky",45],"84":["Stavať ranč","Stavět ranč",46],"85":["Ťažba železnej rudy","Těžit železnou rudu",40],"91":["Zber pomarančov","Sbírat pomeranče",15],"87":["Zber paradajok","Sbírat rajčata",10],"26":["Upravovať breh","Přímit řeku",21],"92":["Čistenie stajní","Vyčistit stáje",6],"71":["Pracovať ako žoldnier","Pracovat jako žoldák",63],"95":["Zber zemiakov","Vyorávání brambor",28],"96":["Kŕmenie dobytka","Krmení dobytka",36],"97":["Zber tekvíc","Sklízet dýně",39],"98":["Zber čučoriedok","Sbírat borůvky",43],"100":["Zber orlích pier","Sbírat orlí pera",56],"101":["Zber lotosových kvetov","Sbírat lotosové květy",65],"103":["Učenie","Vyučovat",70],"108":["Lov štrkáčov","Lov chřestýšů",80],"115":["Zber indiga","Sbírat indigo",91],"117":["Ťažba olova","Těžba olova",93],"120":["Stavať kasíno","Stavba kasina",95],"121":["Pracovať ako maršál","Pracovat jako maršál",96],"124":["Oslobodzovať otrokov","Osvobození otroků",99],"125":["Vystupovať v šou Buffalo Billa","Vystupovat v show Buffalo Billa",100],"129":["Mlieť kávu","Mlít kávu",2],"133":["Sprevádzať zelenáčov","Provázet Greenhorny",103],"132":["Pracovať ako pianista","Pracovat jako pianista",102],"159":["Pracovať ako Pinkertonov agent","Pracovat jako Pinkertonův agent",129],"143":["Plánovanie rezervácie","Plánovat rezervaci",113],"137":["Zber papriky","Sklízet papričky",107],"136":["Súťažiť v pretláčaní","Soutěžit v páce",106],"156":["Výroba dynamitu","Vyrábět dynamit",126],"148":["Pracovať ako mierový dôstojník","Pracovat jako mírový důstojník",118],"154":["Destilovať alkohol","Destilace alkoholu",124],"157":["Viesť expedíciu","Vést výpravu",127],"163":["Trhanie mrkvy","Trhání mrkve",155],"164":["Pracovať ako novinár","Pracovat jako novinář",157],"195":["Sekanie ľadu","Sekání ledu",219],"197":["Zakladať táborák","Rozdělat táborák",225],"201":["Lov antilop","Lov antilop",233],"205":["Lov líšok","Lov lišek",241]},"raws":{"701000":[[8,300]],"702000":[[4,241]],"703000":[[6,210]],"704000":[[5,330]],"706000":[[9,144]],"708000":[[18,169]],"711000":[[27,121],[46,330],[55,450]],"712000":[[17,210]],"714000":[[31,210],[39,204]],"715000":[[36,156]],"716000":[[25,270]],"720000":[[32,72]],"721000":[[40,162]],"724000":[[52,66]],"725000":[[56,102]],"737000":[[50,150]],"740000":[[29,78]],"741000":[[38,96]],"742000":[[24,61]],"744000":[[11,337],[41,391]],"745000":[[13,210]],"746000":[[15,156]],"747000":[[23,132]],"748000":[[14,150]],"749000":[[48,108]],"752000":[[67,90]],"757000":[[2,360]],"761000":[[47,85]],"765000":[[12,61]],"766000":[[21,391]],"767000":[[37,85]],"778000":[[59,72]],"784000":[[84,210]],"790000":[[85,169]],"791000":[[91,150]],"793000":[[87,252]],"795000":[[26,241]],"797000":[[92,90]],"1708000":[[71,282]],"1791000":[[18,12]],"1808000":[[95,330]],"1809000":[[96,222]],"1810000":[[97,276]],"1811000":[[98,270]],"1813000":[[100,72]],"1814000":[[101,31]],"1816000":[[103,270]],"1820000":[[108,121]],"1825000":[[115,121]],"1827000":[[117,330]],"1832000":[[120,241]],"1833000":[[121,24]],"1834000":[[124,102]],"1835000":[[125,72]],"2162000":[[129,600]],"2432000":[[133,121]],"2436000":[[132,192]],"2437000":[[159,54]],"2444000":[[143,54]],"2447000":[[137,138]],"2450000":[[136,132]],"2451000":[[156,108]],"2453000":[[148,66]],"2456000":[[154,108]],"2458000":[[157,198]],"52933000":[[163,26]],"52934000":[[164,90]],"52965000":[[195,204]],"52967000":[[197,81]],"52971000":[[201,58]],"52975000":[[205,162]]},"recipes":{"1855000":[[711000,1],[716000,1]],"1856000":[[766000,1],[741000,1]],"1857000":[[740000,1],[714000,1]],"1858000":[[747000,1],[1899000,1],[716000,1]],"1859000":[[790000,1],[747000,1]],"1860000":[[711000,1]],"1861000":[[708000,1],[716000,1],[704000,1]],"1862000":[[748000,1],[716000,1]],"1866000":[[745000,1],[1856000,1]],"1873000":[[1810000,1],[1808000,1],[1866000,1]],"1880000":[[742000,1],[741000,1]],"1882000":[[752000,1],[757000,1],[715000,1]],"1883000":[[1816000,1],[1861000,2]],"1885000":[[1825000,1],[1708000,1]],"1888000":[[752000,1],[711000,3],[1857000,1]],"1889000":[[1808000,3],[703000,2],[1861000,1],[701000,4]],"1890000":[[706000,3],[1856000,1]],"1891000":[[702000,1],[711000,2],[1880000,1]],"1895000":[[1814000,1],[766000,1]],"1896000":[[744000,5],[1856000,1]],"1897000":[[795000,3],[749000,2]],"1898000":[[1835000,2],[1708000,2]],"1899000":[[790000,1],[711000,1]],"1900000":[[704000,3],[712000,1],[1858000,1]],"1902000":[[721000,1],[1899000,1]],"1903000":[[1827000,1],[1855000,1]],"1904000":[[1947000,1],[1902000,1],[1861000,1]],"1906000":[[720000,1],[1880000,1]],"1907000":[[784000,3],[747000,1]],"1911000":[[711000,1],[742000,1],[784000,1],[1880000,1]],"1914000":[[1791000,1]],"1915000":[[716000,1],[742000,1],[761000,1]],"1916000":[[716000,1],[752000,2],[724000,1]],"1917000":[[1950000,1],[765000,1]],"1922000":[[1820000,1],[1880000,1]],"1927000":[[749000,2],[767000,1],[1860000,1]],"1929000":[[724000,1],[714000,1],[1858000,1]],"1930000":[[720000,1],[1827000,1],[725000,1]],"1934000":[[720000,2],[1880000,1]],"1941000":[[716000,1],[793000,1]],"1942000":[[1941000,1]],"1943000":[[1942000,1],[746000,1]],"1947000":[[721000,1]],"1950000":[[712000,1]],"1987000":[[1917000,1],[1930000,1]],"1991000":[[1899000,1],[1907000,1],[1904000,2]],"2525000":[[1885000,1],[1896000,1],[2444000,1]],"2730000":[[1882000,1],[766000,2],[1809000,2],[784000,3]],"2731000":[[1880000,1],[1897000,1],[1917000,2],[2730000,1]],"2732000":[[2436000,4],[1833000,1],[2525000,2],[1888000,1],[2730000,1]],"2733000":[[1903000,1],[1906000,1],[720000,1],[1855000,1]],"2734000":[[2733000,3],[1914000,2],[784000,1],[1899000,2]],"2735000":[[711000,3],[790000,1],[1911000,2],[747000,1]],"2736000":[[1858000,1],[703000,2],[791000,2],[1856000,1]],"2737000":[[2735000,1],[1835000,1]],"2738000":[[2737000,2],[1856000,1],[2432000,2],[1862000,1]],"2739000":[[1922000,1],[1896000,1]],"51576000":[[2456000,10],[2447000,5],[1834000,4],[2458000,1],[2736000,1],[1888000,1]],"51580000":[[1860000,10],[1809000,5],[1873000,1],[1943000,2],[1862000,1],[1866000,1],[797000,1]],"51586000":[[1991000,1],[1929000,3]],"51588000":[[1832000,5],[2437000,2],[2451000,5],[737000,10],[2739000,1],[1915000,1]],"51592000":[[2733000,1],[711000,2],[1880000,1],[1907000,2],[1902000,1],[2453000,1]],"51594000":[[2162000,10],[2450000,2],[2432000,2],[2731000,1],[1895000,1],[1889000,1]],"52869000":[[766000,3],[1811000,4],[706000,2]],"54379000":[[701000,6],[1811000,6],[1808000,3],[778000,1],[1856000,2]],"54472000":[[52934000,2],[52971000,2],[52975000,15],[1885000,2],[1813000,2]],"54475000":[[52933000,2],[2447000,2],[1810000,2],[52967000,2],[52965000,4],[1859000,2]]}};

  const ENERGY_PER_HOUR = 12;
  const STALE_DAYS = 7;

  // ---------- Výpočet (rovnaké pravidlá ako hárok Kalkulačka) ----------
  const Calc = (() => {
    const jobLevel = jobId => DATA.jobs[jobId][2];

    // Práca dňa pridá k šanci časť základnej šance práce: strieborná 50 %, zlatá 100 %.
    const FEATURED_BONUS = { s: 0.5, g: 1 };

    // Šanca hráča na produkt pri obyčajnej 1-hodinovej práci (v %).
    // Uložená nálezka: prístup L = nedostupná. Bez uloženej nálezky: základná šanca a level.
    // silver: Map(jobId → 's' | 'g') s dnešnými striebornými a zlatými prácami (voliteľné).
    function rateFor(jobId, itemId, store, level, silver) {
      const base = DATA.raws[itemId].find(([job]) => job === jobId)[1];
      const saved = store?.rates?.[`${jobId}|${itemId}`];
      let rate, access;
      if (saved) [rate, access] = saved;
      else { rate = base; access = level >= jobLevel(jobId) ? 'V' : 'L'; }
      if (access === 'L') rate = 0;
      const featured = rate > 0 ? silver?.get(jobId) || null : null;
      if (featured) rate += (FEATURED_BONUS[featured] || 0) * base;
      return { rate, access, saved: !!saved, featured };
    }

    // Najlepšia práca pre surovinu: najvyššia šanca, pri zhode prvá v poradí.
    function bestJob(itemId, store, level, silver) {
      // Položka, ktorá sa nedá nájsť prácou (kupuje sa alebo padá inak).
      if (!DATA.raws[itemId]?.length) return { jobId: null, rate: 0, access: 'X', saved: false, featured: null };
      let best = null;
      for (const [jobId] of DATA.raws[itemId]) {
        const r = { jobId, ...rateFor(jobId, itemId, store, level, silver) };
        if (!best || r.rate > best.rate) best = r;
      }
      if (best.rate > 0) return best;
      // Nedostupná: ukáž prácu s najnižším levelom.
      const jobId = DATA.raws[itemId].map(([job]) => job)
        .sort((a, b) => jobLevel(a) - jobLevel(b))[0];
      return { jobId, ...rateFor(jobId, itemId, store, level, silver) };
    }

    // Hodiny = počet 1-hodinových prác. Pri šanci aspoň 100 % sa rátajú iba isté kusy.
    function hoursFor(missing, rate) {
      if (!(rate > 0)) return null;
      if (missing <= 0) return 0;
      const sure = Math.floor(rate / 100);
      return sure >= 1 ? Math.ceil(missing / sure) : missing / (rate / 100);
    }

    function product(id) {
      return DATA.products.find(p => p.id === id);
    }

    // Spoločný plán: potreby sa najprv sčítajú, inventár sa odpočíta raz od súčtu.
    // Hotové medziprodukty z batoha sa použijú prednostne; rozpíšu sa iba tie, ktoré treba vyrobiť.
    function explode(entries, bag) {
      const demand = new Map();
      const add = (id, n) => demand.set(id, (demand.get(id) || 0) + n);
      const roots = [];
      for (const { id, qty } of entries) {
        const n = Math.max(0, Math.floor(Number(qty) || 0));
        if (product(id) && DATA.recipes[id] && n) roots.push([id, n]);
      }
      // Hĺbka položky = najdlhšia cesta od výrobku; rodič sa spracuje vždy pred dieťaťom.
      const depth = new Map();
      const visit = (id, d) => {
        if ((depth.get(id) ?? -1) >= d) return;
        depth.set(id, d);
        for (const [child] of DATA.recipes[id] || []) visit(child, d + 1);
      };
      for (const [id] of roots) visit(id, 0);
      for (const [id, n] of roots) for (const [child, q] of DATA.recipes[id]) add(child, q * n);
      const inter = [];
      const order = [...depth.keys()].filter(id => depth.get(id) > 0 && DATA.recipes[id])
        .sort((a, b) => depth.get(a) - depth.get(b));
      for (const id of order) {
        const need = demand.get(id) || 0;
        if (!need) continue;
        const have = bag ? Math.max(0, Number(bag(id)) || 0) : 0;
        const craft = need - Math.min(have, need);
        inter.push({ id, need, have, craft });
        for (const [child, q] of DATA.recipes[id]) add(child, q * craft);
      }
      const rawNeed = new Map([...demand].filter(([id, n]) => !DATA.recipes[id] && n > 0));
      return { rawNeed, inter };
    }

    function plan(entries, store, level, bag, silver) {
      const { rawNeed, inter } = explode(entries, bag);
      let hours = 0;
      let unavailable = 0;
      const raws = [...rawNeed].map(([id, need]) => {
        const have = bag ? Math.max(0, Number(bag(id)) || 0) : 0;
        const missing = Math.max(0, need - have);
        const job = bestJob(id, store, level, silver);
        const h = hoursFor(missing, job.rate);
        if (h === null) {
          if (missing > 0) unavailable++;
        } else {
          hours += h;
        }
        return {
          id, need, have, missing, job,
          chance: Math.floor(job.rate / 100),
          hours: h,
          energy: h === null ? null : h * ENERGY_PER_HOUR
        };
      });
      return { raws, inter, hours, energy: hours * ENERGY_PER_HOUR, unavailable };
    }

    // Hodiny na 1 kus bez inventára (na zoradenie výrobkov, ako hárok Výrobky).
    function perPiece(id, store, level, silver) {
      const result = plan([{ id, qty: 1 }], store, level, null, silver);
      return { hours: result.hours, unavailable: result.unavailable };
    }

    return { rateFor, bestJob, hoursFor, plan, perPiece, product, explode, FEATURED_BONUS };
  })();

  // ---------- Príspevky do cieľov tímu ----------
  // Do cieľa sa ráta iba to, čo niekto výslovne prisľúbil, nie obsah batohov.
  // Stav príspevku: open = prisľúbené, market = poptávka je na trhu, done = odovzdané.
  const Pledge = (() => {
    const ready = p => (p.state === 'open' ? Math.min(p.have, p.qty) : p.qty);
    const sum = (list, item, value) => list.reduce((n, p) => n + (p.item === item ? value(p) : 0), 0);

    // Rozpis cieľa: prisľúbené hotové medziprodukty znížia potrebné suroviny.
    function view(goal, pledges) {
      const list = pledges.filter(p => p.goal === goal.id);
      const qty = item => sum(list, item, p => p.qty);
      const row = (id, need) => {
        const pledged = qty(id);
        return { id, need, pledged, ready: sum(list, id, ready), left: Math.max(0, need - pledged), extra: Math.max(0, pledged - need) };
      };
      if (!Calc.product(goal.item) || !DATA.recipes[goal.item]) {
        const only = row(goal.item, goal.target);
        return { list, raws: [only], inters: [], promised: Math.min(1, only.pledged / only.need), ready: Math.min(1, only.ready / only.need) };
      }
      const entries = [{ id: goal.item, qty: goal.target }];
      const total = [...Calc.explode(entries, null).rawNeed.values()].reduce((a, n) => a + n, 0);
      const covered = value => {
        const count = item => sum(list, item, value);
        const missing = [...Calc.explode(entries, count).rawNeed].reduce((a, [id, need]) => a + Math.max(0, need - count(id)), 0);
        return total ? Math.max(0, 1 - missing / total) : 1;
      };
      const { rawNeed, inter } = Calc.explode(entries, qty);
      const raws = [...rawNeed].map(([id, need]) => row(id, need));
      // Surovina, ktorú medzičasom nahradil medziprodukt: príspevok ostane viditeľný ako navyše.
      for (const id of new Set(list.map(p => p.item))) {
        if (!rawNeed.has(id) && !inter.some(x => x.id === id)) raws.push(row(id, 0));
      }
      return { list, raws, inters: inter.map(x => row(x.id, x.need)), promised: covered(p => p.qty), ready: covered(ready) };
    }

    // Koľko z mojich otvorených príspevkov už mám v batohu. Ten istý kus sa nepočíta dvakrát:
    // najprv sa odloží to, na čo už čaká poptávka, potom staršie príspevky.
    function allocate(mine, bag) {
      const left = new Map();
      const result = new Map();
      const order = mine.filter(p => p.state !== 'done')
        .sort((a, b) => Number(b.state === 'market') - Number(a.state === 'market') || a.ts - b.ts || (a.id < b.id ? -1 : 1));
      for (const p of order) {
        if (!left.has(p.item)) left.set(p.item, Math.max(0, Number(bag(p.item)) || 0));
        const n = Math.min(p.qty, left.get(p.item));
        left.set(p.item, left.get(p.item) - n);
        if (p.state === 'open') result.set(p.id, n);
      }
      return result;
    }

    // Čo v mojom batohu patrí tímu: čo som prisľúbil a ešte neodovzdal, a čo som pre tím prevzal.
    function reserved(pledges, me) {
      const map = new Map();
      for (const p of pledges) {
        const promised = p.player === me && p.state !== 'done';
        const received = p.byId === me && p.player !== me && p.state === 'done';
        const own = p.player === me && p.state === 'done' && !p.byId;
        if (promised || received || own) map.set(p.item, (map.get(p.item) || 0) + p.qty);
      }
      return map;
    }

    // Najnižšia cena, ktorú hra dovolí: predajná cena × počet (v poptávke sa zadáva cena za celý balík).
    const price = (sellPrice, qty) => Math.max(1, (Number(sellPrice) || 0) * qty);

    // Ktoré poptávky z môjho zoznamu na trhu naozaj sú: Map(ID príspevku → ponuka z trhu).
    function matchOffers(pledges, offers) {
      const free = [...offers];
      const found = new Map();
      for (const byName of [true, false]) {
        for (const p of pledges) {
          if (found.has(p.id)) continue;
          const i = free.findIndex(o => Number(o.item_id) === p.item && Number(o.item_count) === p.qty &&
            (!byName || String(o.description || '').includes(p.name)));
          if (i >= 0) found.set(p.id, free.splice(i, 1)[0]);
        }
      }
      return found;
    }

    // Kto dáva cieľ dokopy: hráči, ktorí v ňom už zadali poptávku. Map(ID hráča → meno).
    function collectors(pledges, goal) {
      return new Map(pledges.filter(p => p.goal === goal && p.state !== 'open' && p.byId).map(p => [p.byId, p.by]));
    }

    // Na čo môžem zadať poptávku: iba príspevky ostatných. Vlastné veci nikdy, a ak cieľ dáva dokopy niekto iný,
    // ani jeho veci – tie už má u seba.
    function orderable(pledges, goal, me) {
      const others = collectors(pledges, goal);
      const iCollect = others.has(me.id);
      return pledges.filter(p => p.goal === goal && p.state === 'open' && p.player !== me.id && p.name !== me.name &&
        (iCollect || !others.has(p.player)));
    }

    return { ready, view, allocate, reserved, price, matchOffers, collectors, orderable };
  })();

  // ---------- Všetky recepty z hry (z už načítaných údajov klienta, žiadna požiadavka) ----------
  const CAT_RULES = [/zdrav|regener/i, /energi/i, /motiva/i, /rychlost|rýchlos/i, /štěstí|šťast|nález|nálezu/i,
    /pracovních bod|pracovných bod|zkušeností|skúsenost/i, /v duelu|v dueli/i, /pevnost|multiplayer/i];

  function mergeGameRecipes(game) {
    const IM = game?.ItemManager;
    const JL = game?.JobList;
    if (!IM?.getAll || !JL?.getJobsByItemId || !JL?.getJobById) return 0;
    let all;
    try { all = Object.values(IM.getAll() || {}); } catch { return 0; }
    const recipes = all.filter(i => i && i.type === 'recipe' && i.craftitem && Array.isArray(i.resources) && i.resources.length);
    if (!recipes.length) return 0;
    const prof = Number(game.Character?.professionId) || 0;
    const chosen = new Map();
    for (const r of recipes) {
      const id = Number(r.craftitem);
      const cur = chosen.get(id);
      // Ten istý výrobok vie viac remesiel: prednosť má moje remeslo, potom nižšia úroveň receptu.
      const rank = x => (x.profession_id === prof ? 0 : 1e6) + (Number(x.min_level) || 0);
      if (!cur || rank(r) < rank(cur)) chosen.set(id, r);
    }
    const itemName = id => IM.get(id)?.name || String(id);
    const ensureItem = (id, profId) => {
      if (!DATA.items[id]) DATA.items[id] = profId ? [itemName(id), itemName(id), profId] : [itemName(id), itemName(id)];
      else if (profId && DATA.items[id].length < 3) DATA.items[id][2] = profId;
    };
    for (const [id, r] of chosen) {
      DATA.recipes[id] = r.resources.map(x => [Number(x.item), Number(x.count) || 1]);
      ensureItem(id, Number(r.profession_id));
    }
    // Suroviny: listy stromu receptov. Práce a základná šanca z JobList (šanca 1 h = prop × 600 %).
    for (const resources of Object.values(DATA.recipes)) {
      for (const [id] of resources) {
        ensureItem(id);
        if (DATA.recipes[id] || DATA.raws[id]) continue;
        const jobs = (JL.getJobsByItemId(id) || []).filter(j => j?.yields?.[id]);
        if (!jobs.length) continue;
        DATA.raws[id] = jobs.map(j => [Number(j.id), Math.round(Number(j.yields[id].prop) * 600) || 0]);
        for (const j of jobs) if (!DATA.jobs[j.id]) DATA.jobs[j.id] = [j.name, j.name, Number(j.level) || 0];
      }
    }
    // Výrobky: všetko, čo sa dá vyrobiť. Pôvodných 23 si ponechá kategórie z tabuľky.
    const known = new Map(DATA.products.map(p => [p.id, p]));
    const flat = (id, n, raw, inter) => {
      for (const [child, q] of DATA.recipes[id] || []) {
        if (DATA.recipes[child]) {
          inter.set(child, (inter.get(child) || 0) + q * n);
          flat(child, q * n, raw, inter);
        } else {
          raw.set(child, (raw.get(child) || 0) + q * n);
        }
      }
    };
    DATA.products = [...chosen].map(([id, r]) => {
      const raw = new Map();
      const inter = new Map();
      flat(id, 1, raw, inter);
      const eff = (IM.get(id)?.usebonus || []).map(x => String(x).trim()).join('; ');
      let cats = known.get(id)?.cats;
      if (!cats) {
        cats = CAT_RULES.map((rx, i) => (rx.test(eff) ? i : -1)).filter(i => i >= 0);
        if (!cats.length) cats = [8];
      }
      return { id, prof: Number(r.profession_id), lvl: Number(r.min_level) || 0, cats, eff: known.get(id)?.eff ?? eff, raw: [...raw], inter: [...inter] };
    });
    return DATA.products.length;
  }

  if (typeof unsafeWindow === 'undefined') {
    globalThis.TWCalcTest = { DATA, Calc, Pledge, mergeGameRecipes };
    return;
  }

  // ---------- Herný klient ----------
  const game = unsafeWindow;
  const world = location.hostname;

  const T = {
    sk: {
      title: 'Remeselná kalkulačka', icon: 'Remeselná kalkulačka', close: 'Zavrieť', minimize: 'Minimalizovať', restore: 'Obnoviť okno',
      refresh: 'Obnoviť nálezku', refreshing: 'Načítavam nálezku…',
      rates: 'Nálezka', never: 'zatiaľ neobnovená – používa sa základná šanca a level',
      stale: 'staršia ako 7 dní', kept: n => `pri ${n} prácach ostala nálezka z lepšej sady`,
      refreshed: 'Nálezka a dostupnosť prác sú obnovené.', refreshFail: 'Obnovenie zlyhalo, ostávajú posledné uložené údaje.',
      wait: 'Počkaj, kým sa načíta herný svet.',
      bagMissing: 'Batoh ešte nie je načítaný. Otvor v hre batoh (inventár) a kalkulačka si ho prečíta.',
      category: 'Kategória', all: 'Všetky', lprof: 'Remeslo', allProf: 'Všetky remeslá', noSource: 'nedá sa nájsť prácou (kúpiš alebo získaš inak)', product: 'Výrobok', qty: 'Počet', add: 'Pridať',
      plan: 'Plán', remove: 'Odstrániť', emptyPlan: 'Pridaj výrobok a počet kusov.',
      allPlanProducts: 'Všetky výrobky', noPlanRaws: 'Na tento výrobok netreba zbierať suroviny.',
      hours: 'Hodiny', energy: 'Energia', unavailable: 'Nedostupné suroviny',
      total: 'Spolu', missingLv: n => `chýba ${n}`,
      raw: 'Surovina', need: 'Potrebné', have: 'V batohu', miss: 'Chýba', job: 'Vhodná práca', chance: 'Isté ks / h',
      noJob: 'nedostupná', viaPoints: 'odomknutá pracovnými bodmi', level: 'level',
      inter: 'Medziprodukty', interOne: 'medziprodukt', craft: 'Vyrobiť', interNote: 'Hotové medziprodukty z batoha sa použijú a suroviny sa rátajú iba na tie, ktoré treba vyrobiť.',
      prof: 'Remeslo',
      foot: `1 hodina práce = ${ENERGY_PER_HOUR} energie. Rátajú sa iba obyčajné 1-hodinové práce a isté kusy (pod 100 % priemer).`,
      baseNote: 'odhad zo základnej šance',
      team: 'Tím', teamIntro: 'Prepoj sa s hráčmi z tímu: dáte si spoločný cieľ a každý napíše, koľko čoho dá. Batoh nikto nevidí, zapíše sa iba to, čo sám prisľúbiš.',
      connect: 'Pripojiť tím', teamPrompt: 'Vlož tímový kód (začína TWTIM:). Dostaneš ho od hráča, ktorý tím nastavil.',
      teamBadCode: 'Neplatný tímový kód.', teamConnected: 'Tím je pripojený.',
      sync: 'Obnoviť tím', teamWorking: 'Spájam sa s tímom…',
      toPlan: 'do plánu', toPlanTitle: 'Pridať chýbajúce kusy do plánu', addedToPlan: 'Chýbajúce kusy sú v pláne.',
      teamLoaded: 'Tím je načítaný.',
      teamFail: 'Spojenie s tímom zlyhalo. Skús to znova.', changeCode: 'Zmeniť tímový kód', loaded: 'Načítané',
      goals: 'Spoločné ciele', noGoals: 'Zatiaľ žiadny spoločný cieľ.', item: 'Položka', goalTarget: 'Cieľ', me: 'Ja', sum: 'Spolu',
      addGoal: 'Pridať cieľ', delGoal: 'Zmazať cieľ', goalAdded: 'Cieľ je pridaný.', goalDeleted: 'Cieľ je zmazaný.',
      myPlan: 'Môj plán', pcs: 'ks',
      promisedPct: 'prisľúbené', readyPct: 'nazbierané', siteHead: what => `Dodaj požadované položky a pomôž tímu vyrobiť: ${what}`, siteReady: f => `Nazbierané ${f}`, sitePromised: f => `Prisľúbené ${f}`, siteOrders: n => `Poptávky (${n})`,
      siteTown: 'Ukázať moje mesto na mape (poptávky sa zadávajú tam)', compass: 'Hľadať vhodnú prácu na minimape',
      tileTitle: (name, pledged, need, left) => `${name}: prisľúbené ${pledged} z ${need}, ostáva ${left}`, gathering: names => `Zbiera: ${names}`, gives: names => `Dá: ${names}`, nobodyGathers: 'Zatiaľ ju nikto nezbiera.',
      giveHead: 'Prispieť do cieľa', giveAsk: 'Koľko kusov dáš?', giveLeft: (left, need) => `ostáva ${left} z ${need} ks`, giveDone: 'všetko je prisľúbené', freeBag: n => (n === null ? 'Batoh nie je načítaný.' : `Voľné v tvojom batohu: ${n} ks.`),
      isInter: 'medziprodukt', interHint: 'Hotové medziprodukty znížia potrebné suroviny. Čo nikto nedá, vyrobí sa zo surovín na policiach.', extraTip: n => `navyše ${n}`, giveExtra: n => `všetko je prisľúbené, ${n} ks navyše`,
      hOthers: 'Od ostatných hráčov – poptávky na trh', hMine: 'Moje príspevky', mineNote: 'Na tvoje vlastné veci sa ti poptávka nezadáva.', othersEmpty: 'Od ostatných hráčov zatiaľ nič.', atMine: 'máš u seba',
      collects: 'má u seba, zadáva poptávky', collectorAsk: names => `Poptávky pre tento cieľ už zadáva ${names}. Chceš ich zadávať aj ty?`,
      give: 'Dám', change: 'zmeniť', gatherOn: 'Zbieram', gatherAlso: 'Zbieram tiež', gatherOff: 'Už nezbieram', closeBtn: 'Zavrieť', gatherSaved: what => `Prihlásené: zbieraš ${what}.`, gatherGone: what => `Odhlásené: ${what} už nezbieraš.`,
      mineNow: n => `Ty si prisľúbil ${n} ks`, cancelShort: 'zrušiť', bestJob: (job, h) => `Vhodná práca: ${job}${h ? `, na zvyšok ≈ ${h} h` : ''}`, gatherRow: 'zbiera, počet ešte nezadal',
      goalsNote: 'Klikni na položku: prihlás sa, že ju zbieraš, alebo zapíš, koľko jej dáš. Batohy sa nerátajú.', by: 'zadal',
      vRaw: 'Suroviny a medziprodukty', vList: 'Kto čo dá a poptávky', pledged: 'Prisľúbené',
      cancelMine: 'Zrušiť môj príspevok',
      hasAll: 'má všetko', gathers: (a, b) => `zbiera, má ${a} z ${b}`, onMarket: 'poptávka je na trhu', handed: 'odovzdané', readyState: '✓ pripravené',
      noTrade: 'nedá sa cez trh', noTradeTitle: 'Hra túto položku na trhu nepovolí. Môže ju dať iba ten, kto výrobok sám vyrába.',
      pledgeSaved: n => `Zapísané: dáš ${n} ks.`, pledgeCut: n => `Ostávalo už iba ${n} ks, zapísalo sa ${n}.`, pledgeGone: 'Príspevok je zrušený.',
      whyFull: 'Túto položku medzitým celú prisľúbil niekto iný.', whyGoal: 'Tento cieľ už neexistuje.', whyGone: 'Tento príspevok už neexistuje.', whyQty: 'Hráč medzitým zmenil počet. Pozri nový zoznam.',
      whyState: by => (by ? `Poptávku už zadal ${by}.` : 'Stav sa medzitým zmenil. Pozri nový zoznam.'),
      pledgeUpdate: 'Na príspevky a poptávky treba aktualizovať tímový skript na verziu 6.',
      player: 'Hráč', pItem: 'Položka', pPrice: 'Cena', pState: 'Stav', emptyList: 'Zatiaľ nikto nič neprisľúbil.',
      order: 'Poptávka', orderTitle: 'Zadať na trh poptávku na tento počet za najnižšiu povolenú cenu', orderNext: n => `Zadať ďalšiu poptávku (pripravené ${n})`, orderNone: 'Nič na zadanie',
      orderEarly: (name, a, b) => `${name} má zatiaľ ${a} z ${b} ks. Zadať poptávku na ${b} ks aj tak?`, orderOk: (what, price, fee) => `Poptávka je na trhu: ${what} za $${price} (poplatok $${fee}).`,
      orderFail: msg => `Hra poptávku neprijala: ${msg}`, orderUnknown: 'Hra neodpovedala. Pozri v hre Trh → Chci koupit, či tam poptávka je. Ak nie je, klikni na „vrátiť“.', orderStuck: 'Hra poptávku neprijala a stav sa nepodarilo vrátiť. Klikni pri nej na „vrátiť“.',
      release: 'Uvoľniť', releaseAsk: (name, what) => `Zrušiť príspevok hráča ${name}: ${what}?`, received: 'Prevzaté', receivedTitle: 'Tovar už mám', handedBtn: 'Odovzdal som', back: 'vrátiť', backTitle: 'Vrátiť medzi prisľúbené (poptávku v hre to nezruší)', stateSaved: 'Uložené.',
      days: 'Trvanie', dayN: n => `${n} ${n === 1 ? 'deň' : n < 5 ? 'dni' : 'dní'}`, pay: 'Platba', cash: 'Hotovosť', bank: 'Bankový účet', rights: 'Kto predá', rTown: 'Iba moje mesto', rAlliance: 'Iba aliancia', rAll: 'Ktokoľvek',
      atHome: (town) => `Si vo svojom meste${town}. Suma poptávky sa ti zablokuje, poplatok sa nevracia.`, notHome: 'Poptávky sa dajú zadať iba vo vlastnom meste. Inde hra pýta nuggety, preto ich kalkulačka nezadá.',
      checkMarket: 'Skontrolovať trh', checkFail: 'Trh sa nepodarilo načítať.', checked: 'Trh je skontrolovaný.', offerGone: 'na trhu už nie je – dostal si to?', orderedBy: by => `na trhu, zadal ${by}`,
      sumOrders: (n, price) => `${n} na zadanie, spolu $${price}`, note: (name, what) => `Tím: ${name} – ${what}`, delGoalAsk: (name, n) => `Zmazať cieľ ${name}? Zmaže sa aj zoznam príspevkov (${n}). Poptávky, ktoré sú na trhu, tam ostanú.`,
      reservedNote: what => `V batohu sa neráta, čo patrí tímu: ${what}.`, myGather: h => `moje príspevky ≈ ${h} h`,
      silverTitle: 'Dnešné strieborné práce', silverNone: 'Zatiaľ žiadne. Pozri sa v hre na mapu – kalkulačka si strieborné a zlaté práce prečíta z toho, čo hra načíta, a pošle ich tímu.',
      silverFrom: (mine, team) => `z mojej mapy ${mine} · od tímu ${team}`, silverOld: 'Pre zdieľanie strieborných prác v tíme treba aktualizovať tímový skript na verziu 5.',
      silverJob: 'Práca', silverType: 'Druh', silverGives: 'Suroviny z plánu', silverWay: 'Cesta', silverS: 'strieborná', silverG: 'zlatá',
      silverMap: 'mapa', silverOpen: 'práca', silverMapTitle: 'Posunúť mapu na toto miesto', silverOpenTitle: 'Otvoriť okno práce (ako klik na mape)',
      silverStar: (job, way, gold) => `Dnes ${gold ? 'zlatá' : 'strieborná'}: ${job}, cesta ${way}. Klik = ukázať na mape.`, silverRate: 'práca dňa, nálezka + základná šanca × 50 % (strieborná) alebo × 100 % (zlatá)',
      silverBy: 'našiel', silverShared: 'Strieborné práce sú zdieľané s tímom.', silverNote: 'Nálezka: strieborná = tvoja nálezka + 50 % základnej šance, zlatá + 100 %. Práce sa menia medzi 3:00 a 4:00, nový zoznam sa začne zbierať o 4:10. Mapa a čas cesty sa rátajú v prehliadači, na server nejde nič.'
    },
    cz: {
      title: 'Řemeslná kalkulačka', icon: 'Řemeslná kalkulačka', close: 'Zavřít', minimize: 'Minimalizovat', restore: 'Obnovit okno',
      refresh: 'Obnovit šanci', refreshing: 'Načítám šanci na produkt…',
      rates: 'Šance na produkt', never: 'zatím neobnovená – používá se základní šance a level',
      stale: 'starší než 7 dní', kept: n => `u ${n} prací zůstala šance z lepší sady`,
      refreshed: 'Šance a dostupnost prací jsou obnovené.', refreshFail: 'Obnovení selhalo, zůstávají poslední uložené údaje.',
      wait: 'Počkej, než se načte herní svět.',
      bagMissing: 'Batoh ještě není načtený. Otevři ve hře batoh (inventář) a kalkulačka si ho přečte.',
      category: 'Kategorie', all: 'Všechny', lprof: 'Řemeslo', allProf: 'Všechna řemesla', noSource: 'nedá se najít prací (koupíš nebo získáš jinak)', product: 'Výrobek', qty: 'Počet', add: 'Přidat',
      plan: 'Plán', remove: 'Odebrat', emptyPlan: 'Přidej výrobek a počet kusů.',
      allPlanProducts: 'Všechny výrobky', noPlanRaws: 'Na tento výrobek není potřeba sbírat suroviny.',
      hours: 'Hodiny', energy: 'Energie', unavailable: 'Nedostupné suroviny',
      total: 'Celkem', missingLv: n => `chybí ${n}`,
      raw: 'Surovina', need: 'Potřebné', have: 'V batohu', miss: 'Chybí', job: 'Vhodná práce', chance: 'Jisté ks / h',
      noJob: 'nedostupná', viaPoints: 'odemčená pracovními body', level: 'level',
      inter: 'Meziprodukty', interOne: 'meziprodukt', craft: 'Vyrobit', interNote: 'Hotové meziprodukty z batohu se použijí a suroviny se počítají jen na ty, které je třeba vyrobit.',
      prof: 'Řemeslo',
      foot: `1 hodina práce = ${ENERGY_PER_HOUR} energie. Počítají se jen běžné 1hodinové práce a jisté kusy (pod 100 % průměr).`,
      baseNote: 'odhad ze základní šance',
      team: 'Tým', teamIntro: 'Propoj se s hráči z týmu: dáte si společný cíl a každý napíše, kolik čeho dá. Batoh nikdo nevidí, zapíše se jen to, co sám slíbíš.',
      connect: 'Připojit tým', teamPrompt: 'Vlož týmový kód (začíná TWTIM:). Dostaneš ho od hráče, který tým nastavil.',
      teamBadCode: 'Neplatný týmový kód.', teamConnected: 'Tým je připojený.',
      sync: 'Obnovit tým', teamWorking: 'Spojuji se s týmem…',
      toPlan: 'do plánu', toPlanTitle: 'Přidat chybějící kusy do plánu', addedToPlan: 'Chybějící kusy jsou v plánu.',
      teamLoaded: 'Tým je načtený.',
      teamFail: 'Spojení s týmem selhalo. Zkus to znovu.', changeCode: 'Změnit týmový kód', loaded: 'Načteno',
      goals: 'Společné cíle', noGoals: 'Zatím žádný společný cíl.', item: 'Položka', goalTarget: 'Cíl', me: 'Já', sum: 'Celkem',
      addGoal: 'Přidat cíl', delGoal: 'Smazat cíl', goalAdded: 'Cíl je přidaný.', goalDeleted: 'Cíl je smazaný.',
      myPlan: 'Můj plán', pcs: 'ks',
      promisedPct: 'slíbeno', readyPct: 'nasbíráno', siteHead: what => `Dodej požadované položky a pomoz týmu vyrobit: ${what}`, siteReady: f => `Nasbíráno ${f}`, sitePromised: f => `Slíbeno ${f}`, siteOrders: n => `Poptávky (${n})`,
      siteTown: 'Ukázat moje město na mapě (poptávky se zadávají tam)', compass: 'Hledat vhodnou práci na minimapě',
      tileTitle: (name, pledged, need, left) => `${name}: slíbeno ${pledged} z ${need}, zbývá ${left}`, gathering: names => `Sbírá: ${names}`, gives: names => `Dá: ${names}`, nobodyGathers: 'Zatím ji nikdo nesbírá.',
      giveHead: 'Přispět do cíle', giveAsk: 'Kolik kusů dáš?', giveLeft: (left, need) => `zbývá ${left} z ${need} ks`, giveDone: 'všechno je slíbené', freeBag: n => (n === null ? 'Batoh není načtený.' : `Volné ve tvém batohu: ${n} ks.`),
      isInter: 'meziprodukt', interHint: 'Hotové meziprodukty sníží potřebné suroviny. Co nikdo nedá, vyrobí se ze surovin na policích.', extraTip: n => `navíc ${n}`, giveExtra: n => `všechno je slíbené, ${n} ks navíc`,
      hOthers: 'Od ostatních hráčů – poptávky na trh', hMine: 'Moje příspěvky', mineNote: 'Na tvoje vlastní věci se ti poptávka nezadává.', othersEmpty: 'Od ostatních hráčů zatím nic.', atMine: 'máš u sebe',
      collects: 'má u sebe, zadává poptávky', collectorAsk: names => `Poptávky pro tento cíl už zadává ${names}. Chceš je zadávat i ty?`,
      give: 'Dám', change: 'změnit', gatherOn: 'Sbírám', gatherAlso: 'Sbírám taky', gatherOff: 'Už nesbírám', closeBtn: 'Zavřít', gatherSaved: what => `Přihlášeno: sbíráš ${what}.`, gatherGone: what => `Odhlášeno: ${what} už nesbíráš.`,
      mineNow: n => `Ty jsi slíbil ${n} ks`, cancelShort: 'zrušit', bestJob: (job, h) => `Vhodná práce: ${job}${h ? `, na zbytek ≈ ${h} h` : ''}`, gatherRow: 'sbírá, počet ještě nezadal',
      goalsNote: 'Klikni na položku: přihlas se, že ji sbíráš, nebo zapiš, kolik jí dáš. Batohy se nepočítají.', by: 'zadal',
      vRaw: 'Suroviny a meziprodukty', vList: 'Kdo co dá a poptávky', pledged: 'Slíbeno',
      cancelMine: 'Zrušit můj příspěvek',
      hasAll: 'má všechno', gathers: (a, b) => `sbírá, má ${a} z ${b}`, onMarket: 'poptávka je na trhu', handed: 'odevzdáno', readyState: '✓ připraveno',
      noTrade: 'nejde přes trh', noTradeTitle: 'Hra tuto položku na trhu nepovolí. Může ji dát jen ten, kdo výrobek sám vyrábí.',
      pledgeSaved: n => `Zapsáno: dáš ${n} ks.`, pledgeCut: n => `Zbývalo už jen ${n} ks, zapsalo se ${n}.`, pledgeGone: 'Příspěvek je zrušený.',
      whyFull: 'Tuto položku mezitím celou slíbil někdo jiný.', whyGoal: 'Tento cíl už neexistuje.', whyGone: 'Tento příspěvek už neexistuje.', whyQty: 'Hráč mezitím změnil počet. Podívej se na nový seznam.',
      whyState: by => (by ? `Poptávku už zadal ${by}.` : 'Stav se mezitím změnil. Podívej se na nový seznam.'),
      pledgeUpdate: 'Pro příspěvky a poptávky je třeba aktualizovat týmový skript na verzi 6.',
      player: 'Hráč', pItem: 'Položka', pPrice: 'Cena', pState: 'Stav', emptyList: 'Zatím nikdo nic neslíbil.',
      order: 'Poptávka', orderTitle: 'Zadat na trh poptávku na tento počet za nejnižší povolenou cenu', orderNext: n => `Zadat další poptávku (připraveno ${n})`, orderNone: 'Nic k zadání',
      orderEarly: (name, a, b) => `${name} má zatím ${a} z ${b} ks. Zadat poptávku na ${b} ks i tak?`, orderOk: (what, price, fee) => `Poptávka je na trhu: ${what} za $${price} (poplatek $${fee}).`,
      orderFail: msg => `Hra poptávku nepřijala: ${msg}`, orderUnknown: 'Hra neodpověděla. Podívej se ve hře na Trh → Chci koupit, jestli tam poptávka je. Pokud ne, klikni na „vrátit“.', orderStuck: 'Hra poptávku nepřijala a stav se nepodařilo vrátit. Klikni u ní na „vrátit“.',
      release: 'Uvolnit', releaseAsk: (name, what) => `Zrušit příspěvek hráče ${name}: ${what}?`, received: 'Převzato', receivedTitle: 'Zboží už mám', handedBtn: 'Odevzdal jsem', back: 'vrátit', backTitle: 'Vrátit mezi slíbené (poptávku ve hře to nezruší)', stateSaved: 'Uloženo.',
      days: 'Trvání', dayN: n => `${n} ${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`, pay: 'Platba', cash: 'Hotovost', bank: 'Bankovní konto', rights: 'Kdo prodá', rTown: 'Jen moje město', rAlliance: 'Jen aliance', rAll: 'Kdokoliv',
      atHome: (town) => `Jsi ve svém městě${town}. Částka poptávky se ti zablokuje, poplatek se nevrací.`, notHome: 'Poptávky jdou zadat jen ve vlastním městě. Jinde hra chce nuggety, proto je kalkulačka nezadá.',
      checkMarket: 'Zkontrolovat trh', checkFail: 'Trh se nepodařilo načíst.', checked: 'Trh je zkontrolovaný.', offerGone: 'na trhu už není – dostal jsi to?', orderedBy: by => `na trhu, zadal ${by}`,
      sumOrders: (n, price) => `${n} k zadání, celkem $${price}`, note: (name, what) => `Tým: ${name} – ${what}`, delGoalAsk: (name, n) => `Smazat cíl ${name}? Smaže se i seznam příspěvků (${n}). Poptávky, které jsou na trhu, tam zůstanou.`,
      reservedNote: what => `V batohu se nepočítá, co patří týmu: ${what}.`, myGather: h => `moje příspěvky ≈ ${h} h`,
      silverTitle: 'Dnešní stříbrné práce', silverNone: 'Zatím žádné. Podívej se ve hře na mapu – kalkulačka si stříbrné a zlaté práce přečte z toho, co hra načte, a pošle je týmu.',
      silverFrom: (mine, team) => `z mé mapy ${mine} · od týmu ${team}`, silverOld: 'Pro sdílení stříbrných prací v týmu je třeba aktualizovat týmový skript na verzi 5.',
      silverJob: 'Práce', silverType: 'Druh', silverGives: 'Suroviny z plánu', silverWay: 'Cesta', silverS: 'stříbrná', silverG: 'zlatá',
      silverMap: 'mapa', silverOpen: 'práce', silverMapTitle: 'Posunout mapu na toto místo', silverOpenTitle: 'Otevřít okno práce (jako klik na mapě)',
      silverStar: (job, way, gold) => `Dnes ${gold ? 'zlatá' : 'stříbrná'}: ${job}, cesta ${way}. Klik = ukázat na mapě.`, silverRate: 'práce dne, šance + základní šance × 50 % (stříbrná) nebo × 100 % (zlatá)',
      silverBy: 'našel', silverShared: 'Stříbrné práce jsou sdílené s týmem.', silverNote: 'Šance: stříbrná = tvoje šance + 50 % základní šance, zlatá + 100 %. Práce se mění mezi 3:00 a 4:00, nový seznam se začne sbírat ve 4:10. Mapa a čas cesty se počítají v prohlížeči, na server nejde nic.'
    }
  };

  let lang = GM_getValue('lang', world.endsWith('.sk') ? 'sk' : 'cz');
  const t = key => T[lang][key];
  const nameOf = id => DATA.items[id][lang === 'sk' ? 0 : 1];
  const jobName = id => DATA.jobs[id][lang === 'sk' ? 0 : 1];
  const professionName = id => DATA.profs[Calc.product(id)?.prof ?? DATA.items[id]?.[2]]?.[L()] ?? '';
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const fmt = (n, digits = 0) => Number(n).toLocaleString(lang === 'sk' ? 'sk-SK' : 'cs-CZ', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });
  const fmtHours = h => (Number.isInteger(h) ? fmt(h) : fmt(h, 1));

  function character() {
    const c = game.Character;
    if (!c?.name) return null;
    const id = String(c.playerId ?? c.name);
    return { key: `${world}:${id}`, id, name: c.name, level: Number(c.level) || 0 };
  }

  const storeKey = ch => `rates:${ch.key}`;
  const planKey = ch => `plan:${ch.key}`;
  const loadStore = ch => GM_getValue(storeKey(ch), null);
  const loadPlan = ch => GM_getValue(planKey(ch), []);
  const savePlan = (ch, entries) => GM_setValue(planKey(ch), entries);

  // Batoh čítame iba z údajov, ktoré už hra má načítané (žiadna požiadavka).
  function bagReader() {
    const bag = game.Bag;
    if (!bag?.loaded || typeof bag.getItemCount !== 'function') return null;
    return id => Number(bag.getItemCount(id)) || 0;
  }

  // ---------- Obnovenie nálezky: jedna požiadavka na herný server ----------
  let refreshing = false;
  let cooldownUntil = 0;

  function readGame(request) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 15000);
      const fail = () => { clearTimeout(timer); reject(new Error('no data')); };
      try {
        const call = request(result => {
          clearTimeout(timer);
          if (!result || result.error) fail();
          else resolve(result);
        });
        call?.fail?.(fail);
      } catch (error) {
        clearTimeout(timer);
        reject(error);
      }
    });
  }

  async function refreshRates() {
    if (refreshing || Date.now() < cooldownUntil) return;
    const ch = character();
    const { Ajax, JobList, JobsWindow, west } = game;
    if (!ch || !Ajax?.remoteCallMode || !JobList?.getJobById || !west?.job?.Model) {
      setMessage(t('wait'), true);
      return;
    }
    refreshing = true;
    renderStatus();
    setMessage(t('refreshing'));
    try {
      const work = await readGame(done => Ajax.remoteCallMode('work', 'index', {}, done, JobsWindow));
      const live = work.jobs;
      if (!live || !Object.keys(live).length) throw new Error('no jobs');

      const models = new Map();
      const fresh = {};
      for (const [itemKey, jobs] of Object.entries(DATA.raws)) {
        const itemId = Number(itemKey);
        for (const [jobId] of jobs) {
          if (!models.has(jobId)) {
            let model = null;
            const job = live[jobId] && JobList.getJobById(jobId);
            if (job) {
              model = new west.job.Model(job);
              model.mergeJobObject(live[jobId]);
            }
            models.set(jobId, model);
          }
          const model = models.get(jobId);
          const duration = model?.basis?.long;
          const found = duration?.yields?.find(y => Number(y.itemid) === itemId);
          if (!found) continue;
          const rate = Number(found.prop) + Number(found.probBonus);
          if (!Number.isFinite(rate)) continue;
          let access = 'L';
          if (model.isVisible && duration.energy) access = ch.level >= model.jobObj.level ? 'V' : 'A';
          fresh[`${jobId}|${itemId}`] = [rate, access];
        }
      }
      if (!Object.keys(fresh).length) throw new Error('no rates');

      // Ochrana lepšej sady: slabšia sada neprepíše vyššiu uloženú nálezku pri dostupnej práci.
      const old = loadStore(ch)?.rates || {};
      let kept = 0;
      for (const [key, [rate, access]] of Object.entries(fresh)) {
        const previous = old[key];
        if (access !== 'L' && previous && previous[0] > rate) {
          fresh[key] = [previous[0], access];
          kept++;
        }
      }
      for (const [key, value] of Object.entries(old)) if (!(key in fresh)) fresh[key] = value;
      GM_setValue(storeKey(ch), { ts: Date.now(), level: ch.level, rates: fresh, kept });
      setMessage(t('refreshed'));
    } catch (error) {
      console.warn('TW kalkulačka: obnovenie nálezky', error);
      setMessage(t('refreshFail'), true);
    } finally {
      refreshing = false;
      cooldownUntil = Date.now() + 5000;
      setTimeout(renderStatus, 5100);
      renderAll();
    }
  }

  // ---------- Tím: spoločné ciele a príspevky cez Google tabuľku (nie herný server) ----------
  const teamConfig = () => GM_getValue('team', null);
  const teamCacheKey = `teamdata:${world}`;
  const loadTeam = () => GM_getValue(teamCacheKey, null);
  let teamBusy = false;
  let teamMessage = { text: '', error: false };

  function parseTeamCode(input) {
    const m = String(input || '').match(/TWTIM:([A-Za-z0-9_\-=+/]+)/);
    if (!m) return null;
    let decoded;
    try { decoded = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')); } catch { return null; }
    const [url, token] = decoded.split('|');
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url || '')) return null;
    if (!/^[A-Za-z0-9]{8,64}$/.test(token || '')) return null;
    return { url, token };
  }

  function setTeamMessage(text, error = false) {
    teamMessage = { text, error };
  }

  function connectTeam() {
    const input = window.prompt(t('teamPrompt'));
    if (input === null) return;
    const config = parseTeamCode(input);
    if (!config) {
      setTeamMessage(t('teamBadCode'), true);
    } else {
      GM_setValue('team', config);
      setTeamMessage(t('teamConnected'));
    }
    renderTeam();
  }

  function teamRequest(body) {
    const config = teamConfig();
    return new Promise((resolve, reject) => {
      const failed = () => reject(new Error(t('teamFail')));
      GM_xmlhttpRequest({
        method: 'POST',
        url: config.url,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        anonymous: true,
        data: JSON.stringify({ ...body, token: config.token, world }),
        timeout: 30000,
        onload: response => {
          try {
            const result = JSON.parse(response.responseText);
            if (result.ok) resolve(result);
            else reject(new Error(result.err || t('teamFail')));
          } catch {
            failed();
          }
        },
        onerror: failed,
        ontimeout: failed,
        onabort: failed
      });
    });
  }

  // okText: text po úspechu, alebo funkcia(data) → text či { text, error }. Vráti odpoveď tímu, pri chybe null.
  async function teamCall(body, okText) {
    if (teamBusy || !teamConfig()) return null;
    teamBusy = true;
    setTeamMessage(t('teamWorking'));
    renderTeam();
    // Strieborné práce a nazbierané počty idú v tej istej požiadavke do Google (žiadna ďalšia požiadavka).
    const silverOut = silverPayload();
    const ready = readyPayload();
    if (ready) readySentAt = Date.now();
    let data = null;
    try {
      data = await teamRequest({ ...body, day: silverDay(), ...(silverOut ? { silver: silverOut.payload } : {}), ...(ready ? { ready } : {}) });
      GM_setValue(teamCacheKey, { ts: Date.now(), goals: data.goals || [], claims: data.claims || [], pledges: data.pledges ?? null });
      silverFromTeam(data, silverOut);
      const message = typeof okText === 'function' ? okText(data) : okText;
      setTeamMessage(message.text ?? message, !!message.error);
    } catch (error) {
      data = null;
      setTeamMessage(error.message || t('teamFail'), true);
    } finally {
      teamBusy = false;
      renderTeam();
      renderResults();
    }
    return data;
  }

  // ---------- Príspevky: čo som prisľúbil a koľko z toho už mám ----------
  const cachedPledges = () => loadTeam()?.pledges || [];
  const goalPledges = () => {
    const goals = new Set((loadTeam()?.goals || []).map(g => g.id));
    return cachedPledges().filter(p => goals.has(p.goal));
  };
  let readySentAt = 0;

  // Tímu sa posielajú iba počty pri mojich príspevkoch (najviac toľko, koľko som prisľúbil), nikdy celý batoh.
  function readyPayload() {
    const ch = character();
    const bag = bagReader();
    if (!ch || !bag) return null;
    const mine = goalPledges().filter(p => p.player === ch.id);
    const now = Pledge.allocate(mine, bag);
    const have = mine.filter(p => now.has(p.id) && now.get(p.id) !== p.have).map(p => [p.id, now.get(p.id)]);
    return have.length ? { player: ch.id, have } : null;
  }

  // Čo v mojom batohu patrí tímu (do Môjho plánu sa to neráta).
  const reservedItems = ch => (ch && teamConfig() ? Pledge.reserved(goalPledges(), ch.id) : new Map());

  // Dôvod, prečo tímový skript zmenu neurobil.
  function whyNot(outcome) {
    const why = outcome?.why;
    if (why === 'state') return t('whyState')(outcome.by);
    return t({ full: 'whyFull', goal: 'whyGoal', gone: 'whyGone', qty: 'whyQty' }[why] || 'teamFail');
  }
  const outcomeText = ok => data => (data.outcome?.done ? (typeof ok === 'function' ? ok(data.outcome) : ok) : { text: whyNot(data.outcome), error: true });
  const me = ch => ({ id: ch.id, name: ch.name, level: ch.level });

  function setMyPledge(ch, goal, item, qty, need) {
    const bag = bagReader();
    // Koľko z nového počtu už mám, po odrátaní ostatných mojich príspevkov.
    const mine = goalPledges().filter(p => p.player === ch.id && !(p.goal === goal && p.item === item && p.state === 'open'));
    const have = bag ? Pledge.allocate([...mine, { id: '~', goal, item, qty, state: 'open', ts: Infinity }], bag).get('~') : 0;
    return teamCall({ action: 'pledge', goal, item, qty, need, have, player: me(ch) },
      outcomeText(o => (!o.qty ? t('pledgeGone') : o.cut ? { text: t('pledgeCut')(fmt(o.qty)), error: true } : t('pledgeSaved')(fmt(o.qty)))));
  }
  // „Zbieram“: prihlásenie bez počtu, aby ostatní videli, že položku už niekto hľadá.
  const claimsOf = (goal, item) => (loadTeam()?.claims || []).filter(c => c.goal === goal && (item === undefined || c.item === item));
  const setGathering = (ch, goal, item, on) => teamCall({ action: on ? 'claim' : 'unclaim', goal, item, player: me(ch) },
    t(on ? 'gatherSaved' : 'gatherGone')(nameOf(item).trim()));
  const setPledgeState = (ch, p, to, okText = t('stateSaved')) =>
    teamCall({ action: 'pledge-state', id: p.id, from: p.state, to, qty: p.qty, player: me(ch) }, outcomeText(okText));

  // ---------- Poptávky na trh („Chci koupit“) ----------
  // Jedno kliknutie = jedna poptávka, rovnaká požiadavka ako z herného dialógu „Koupit předmět?“.
  const MARKET_DEFAULT = { days: '7', bidtype: '0', rights: '0' };
  const marketSet = () => ({ ...MARKET_DEFAULT, ...GM_getValue('market', {}) });
  const gameItem = id => game.ItemManager?.get?.(id) || null;
  const tradable = id => gameItem(id)?.auctionable !== false;
  const orderPrice = p => Pledge.price(gameItem(p.item)?.sell_price, p.qty);
  const pledgeText = p => `${nameOf(p.item).trim()} ${fmt(p.qty)} ${t('pcs')}`;
  function atHome() {
    const home = game.Character?.homeTown;
    const pos = game.Character?.position;
    return !!(home?.town_id && pos && Number(pos.x) === Number(home.x) && Number(pos.y) === Number(home.y));
  }
  let ordering = false;
  let ownOffers = null;

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function teamIdle() { while (teamBusy) await sleep(150); }

  // Odpoveď hry: { ok, msg }; ak neprišla, { unknown: true } – vtedy nevieme, či poptávka vznikla.
  function putUp(p, ch) {
    const m = marketSet();
    const offer = {
      town_id: game.Character.homeTown.town_id, item_id: p.item, itemcount: p.qty, auctioncount: 1,
      sellrights: Number(m.rights), auctionlength: Number(m.days),
      description: t('note')(p.name, pledgeText(p)).slice(0, 200), direction: 'BUY', bidtype: Number(m.bidtype), maxprice: orderPrice(p)
    };
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve({ unknown: true }), 20000);
      const done = result => { clearTimeout(timer); resolve(result); };
      try {
        const call = game.Ajax.remoteCall('building_market', 'putup', offer, resp => {
          if (!resp) done({ unknown: true });
          else if (resp.error) done({ ok: false, msg: String(resp.msg || '?') });
          else done({ ok: true, msg: resp.msg || {} });
        });
        call?.fail?.(() => done({ unknown: true }));
      } catch (error) {
        done({ ok: false, msg: error.message });
      }
    });
  }

  // Najprv sa poptávka zapíše v tíme (aby ju nezadal aj niekto iný), potom sa zadá v hre. Ak ju hra odmietne, zápis sa vráti.
  async function placeOrder(p) {
    const ch = character();
    if (ordering || teamBusy || !ch || !ordersOf(p.goal, ch).some(x => x.id === p.id)) return;
    if (!atHome()) { setTeamMessage(t('notHome'), true); renderTeam(); return; }
    const others = Pledge.collectors(cachedPledges(), p.goal);
    if (others.size && !others.has(ch.id) && !window.confirm(t('collectorAsk')([...others.values()].join(', ')))) return;
    const ready = Pledge.ready(p);
    if (ready < p.qty && !window.confirm(t('orderEarly')(p.name, fmt(ready), fmt(p.qty)))) return;
    ordering = true;
    try {
      const reserved = await setPledgeState(ch, p, 'market', t('teamWorking'));
      if (!reserved?.outcome?.done) return;
      const result = await putUp(p, ch);
      await teamIdle();
      if (result.ok) {
        const { money, deposit, costs } = result.msg;
        try {
          if (money !== undefined) game.Character.setMoney?.(money);
          if (deposit !== undefined) game.Character.setDeposit?.(deposit);
        } catch { /* hra si sumy načíta sama */ }
        ownOffers = null;
        setTeamMessage(t('orderOk')(`${p.name}, ${pledgeText(p)}`, fmt(orderPrice(p)), fmt(Number(costs) || 0)));
      } else if (result.unknown) {
        setTeamMessage(t('orderUnknown'), true);
      } else {
        const back = await setPledgeState(ch, { ...p, state: 'market' }, 'open');
        setTeamMessage(back?.outcome?.done ? t('orderFail')(result.msg) : `${t('orderStuck')} (${result.msg})`, true);
      }
    } finally {
      ordering = false;
      renderTeam();
    }
  }

  // Jedna požiadavka na hru (moje poptávky na trhu), iba po kliknutí na Skontrolovať trh.
  async function checkMarket() {
    const town = game.Character?.homeTown?.town_id;
    if (ordering || !town) return;
    ordering = true;
    renderTeam();
    try {
      const result = await readGame(done => game.Ajax.remoteCall('building_market', 'get_own_buy_offers', { town_id: town }, done));
      if (!Array.isArray(result.msg)) throw new Error('no offers');
      ownOffers = result.msg;
      setTeamMessage(t('checked'));
    } catch {
      setTeamMessage(t('checkFail'), true);
    } finally {
      ordering = false;
      renderTeam();
    }
  }

  // ---------- Strieborné a zlaté práce dňa ----------
  // Zdroj 1: pracoviská, ktoré hra už načítala pri prezeraní mapy (GameMap.JobHandler.Featured).
  //          Číta sa iba pamäť klienta, na herný server nejde žiadna požiadavka.
  // Zdroj 2: tím – každý pošle, čo videl, v požiadavke do Google, ktorú kalkulačka posiela aj tak.
  // Hra strieborné práce každý deň medzi 3:00 a 4:00 (Európa/Praha) zmení. „Deň“ strieborných prác preto
  // začína o 4:10: čo sa zozbieralo pred resetom, patrí predchádzajúcemu dňu. Medzi 3:00 a 4:10 sa nezbiera.
  const SILVER_SHIFT = (4 * 60 + 10) * 60000;
  const silverKey = `silver2:${world}`;
  const silverDay = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague' }).format(new Date(Date.now() - SILVER_SHIFT));
  const silverResetWindow = () => {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .format(new Date()).split(':').map(Number);
    const min = h * 60 + m;
    return min >= 3 * 60 && min < 4 * 60 + 10;
  };
  const silverPlace = (id, x, y) => `${id}_${x}_${y}`;
  const SILVER_SHARE_EVERY = 10 * 60000;
  const SILVER_POLL = 30000;
  const SILVER_TEAM_VERSION = 5;

  function loadSilver() {
    const s = GM_getValue(silverKey, null);
    if (s && s.day === silverDay()) return s;
    return { day: silverDay(), own: {}, team: [], sharedHash: '', sharedAt: 0, teamVersion: s?.teamVersion ?? null };
  }
  const saveSilver = s => GM_setValue(silverKey, s);

  // Záznamy, ktoré hra mala v pamäti pred resetom (alebo počas neho), patria predchádzajúcemu dňu:
  // ignorujú sa, kým ich hra pri ďalšom načítaní mapy nenahradí novými.
  const staleFeatured = new WeakSet();
  let featuredDay = silverDay();

  function harvestSilver() {
    const F = game.GameMap?.JobHandler?.Featured;
    if (!F || typeof F !== 'object') return false;
    const today = silverDay();
    const resetting = silverResetWindow();
    if (resetting || today !== featuredDay) {
      for (const tile of Object.values(F)) {
        if (tile && typeof tile === 'object') for (const e of Object.values(tile)) if (e && typeof e === 'object') staleFeatured.add(e);
      }
      featuredDay = today;
    }
    if (resetting) return false;
    const s = loadSilver();
    let changed = false;
    for (const tile of Object.values(F)) {
      if (!tile || typeof tile !== 'object') continue;
      for (const [jid, e] of Object.entries(tile)) {
        if (!e || typeof e !== 'object' || staleFeatured.has(e)) continue;
        const id = Number(jid);
        const x = Number(e.x);
        const y = Number(e.y);
        if (!(id > 0) || !Number.isFinite(x) || !Number.isFinite(y)) continue;
        const type = e.silver ? 's' : 'g';
        const key = silverPlace(id, x, y);
        if (s.own[key]?.[3] !== type) {
          s.own[key] = [id, x, y, type];
          changed = true;
        }
      }
    }
    if (changed) {
      s.ts = Date.now();
      saveSilver(s);
    }
    return changed;
  }

  const silverHash = s => Object.keys(s.own).sort().join(',');

  // Čo poslať tímu: iba keď poznám niečo, čo tím ešte nemá (alebo sa to zmenilo).
  function silverPayload() {
    const ch = character();
    const s = loadSilver();
    const jobs = Object.values(s.own);
    if (!ch || !jobs.length || (s.teamVersion !== null && s.teamVersion < SILVER_TEAM_VERSION)) return null;
    const hash = silverHash(s);
    if (hash === s.sharedHash) return null;
    return { hash, payload: { v: 2, day: s.day, jobs, by: ch.name } };
  }

  // Tímový skript od verzie 5 vracia strieborné práce dňa (deň podľa resetu o 3–4 h).
  // Verzia 4 rátala deň od polnoci a mohla vrátiť včerajšie práce, preto sa jej údaje nepoužijú.
  function silverFromTeam(data, sent) {
    const s = loadSilver();
    s.teamVersion = Number(data.version) || null;
    if (s.teamVersion < SILVER_TEAM_VERSION) s.team = [];
    if (s.teamVersion >= SILVER_TEAM_VERSION && Array.isArray(data.silver)) {
      s.team = data.silver
        .map(r => [Number(r[0]), Number(r[1]), Number(r[2]), r[3] === 'g' ? 'g' : 's', String(r[4] || '')])
        .filter(([id, x, y]) => id > 0 && Number.isFinite(x) && Number.isFinite(y));
      if (sent) {
        s.sharedHash = sent.hash;
        s.sharedAt = Date.now();
      }
    }
    saveSilver(s);
  }

  // Všetky dnešné strieborné a zlaté miesta (moje z mapy + od tímu), každé miesto raz.
  function silverToday() {
    const s = loadSilver();
    const places = new Map();
    for (const [id, x, y, type, by] of s.team) places.set(silverPlace(id, x, y), { id, x, y, type, by, mine: false });
    for (const [id, x, y, type] of Object.values(s.own)) {
      places.set(silverPlace(id, x, y), { id, x, y, type, by: '', mine: true });
    }
    return [...places.values()];
  }

  // jobId → 's' alebo 'g' (zlatá má prednosť) pre výpočet nálezky.
  function silverJobs() {
    const map = new Map();
    for (const p of silverToday()) if (map.get(p.id) !== 'g') map.set(p.id, p.type);
    return map;
  }

  // Čas cesty počíta klient z polohy postavy a jej rýchlosti (žiadna požiadavka).
  function wayTime(x, y) {
    try {
      const pos = game.Character?.position;
      const sec = pos ? game.GameMap?.calcWayTime?.(pos, { x, y }) : null;
      return Number.isFinite(sec) ? Math.round(sec) : null;
    } catch {
      return null;
    }
  }
  const fmtWay = sec => {
    if (sec === null) return '–';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
  };

  // Najbližšie dnešné strieborné miesto pre surovinu (prednostne pre zadanú prácu).
  function nearestSilverFor(itemId, preferJob) {
    const jobs = new Set((DATA.raws[itemId] || []).map(([job]) => job));
    const places = silverToday().filter(p => jobs.has(p.id))
      .map(p => ({ ...p, way: wayTime(p.x, p.y) }))
      .sort((a, b) => Number(b.id === preferJob) - Number(a.id === preferJob) ||
        (a.way ?? Infinity) - (b.way ?? Infinity));
    return places[0] || null;
  }

  // Posun mapy je to isté, ako keď mapu posunieš rukou. Okno práce = jedna požiadavka, ako klik na mape.
  function showOnMap(x, y) {
    try { game.GameMap?.center?.(x, y); } catch { /* mapa nie je dostupná */ }
  }
  function openJobWindow(id, x, y) {
    try {
      if (game.JobWindow?.open) game.JobWindow.open(id, x, y);
      else showOnMap(x, y);
    } catch {
      showOnMap(x, y);
    }
  }

  // Zber z pamäte hry každých 30 s (lokálne). Nové miesta pošle tímu najviac raz za 10 minút,
  // aj keď je kalkulačka zatvorená – iba do Google a iba s tímovým skriptom verzie 5.
  function silverTick() {
    const changed = harvestSilver();
    if (changed && isOpen()) { renderResults(); renderTeam(); }
    const s = loadSilver();
    if (!teamConfig() || teamBusy || ordering) return;
    if ((s.teamVersion || 0) >= SILVER_TEAM_VERSION && silverPayload() && Date.now() - (s.sharedAt || 0) > SILVER_SHARE_EVERY) {
      teamCall({ action: 'team' }, t('silverShared'));
    } else if (Date.now() - readySentAt > SILVER_SHARE_EVERY && readyPayload()) {
      // Nazbieral som niečo z toho, čo som prisľúbil: tím to uvidí (najviac raz za 10 minút).
      teamCall({ action: 'team' }, t('teamLoaded'));
    }
  }

  // Do verzie 3.8 sa dal zdieľať celý batoh. Už sa nepoužíva: ak ho tím ešte má, pri prvom spojení sa z neho zmaže.
  const sharedKey = ch => `shared:${ch.key}`;
  const LOAD_EVERY = 2 * 60000;

  async function syncTeam() {
    const ch = character();
    if (!ch) return;
    const wasShared = GM_getValue(sharedKey(ch), null);
    const data = await teamCall(wasShared ? { action: 'unshare', player: me(ch) } : { action: 'team' }, t('teamLoaded'));
    if (data && wasShared) GM_setValue(sharedKey(ch), null);
  }

  // Pri otvorení kalkulačky: načíta tím, ak je starší ako 2 minúty alebo sa zmenilo, koľko z prisľúbeného mám.
  // Najviac jedna požiadavka do Google, herný server nič.
  function autoTeam() {
    const ch = character();
    if (!ch || !teamConfig() || teamBusy) return;
    const data = loadTeam();
    if (!data || data.pledges === undefined || Date.now() - data.ts > LOAD_EVERY || GM_getValue(sharedKey(ch), null) || readyPayload()) syncTeam();
  }

  // ---------- Rozhranie ----------
  // Ikona TW ostáva v rade posilňovačov. Kalkulačka sa otvára ako bežné okno hry (wman, west.gui),
  // takže má rovnaký rám, titulok, záložky, tlačidlá a posúvanie ako ostatné okná The West.
  // Ikona v rade posilňovačov v grafike hry: rovnaký rámik (bag_item_mini) a rovnaké rozostupy ako bonus triedy a prémium.
  const CALC_ICON = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="43" height="43" viewBox="0 0 43 43">
    <defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d58f"/><stop offset=".55" stop-color="#b98a3e"/><stop offset="1" stop-color="#6e4b1d"/></linearGradient>
    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c4a2f"/><stop offset="1" stop-color="#1f2818"/></linearGradient></defs>
    <rect x="10.5" y="6.5" width="22" height="30" rx="3.5" fill="url(#b)" stroke="#3b250c" stroke-width="1.6"/>
    <rect x="13.5" y="9.5" width="16" height="7" rx="1.2" fill="url(#s)" stroke="#2a1a08" stroke-width=".8"/>
    <text x="28" y="15.4" font-family="Georgia,serif" font-size="5.6" text-anchor="end" fill="#cfe6a3">12</text>
    ${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${13.5 + c * 5.6}" y="${19 + r * 4.3}" width="4.4" height="3.3" rx=".8"
      fill="${r === 3 && c === 2 ? '#8b2a1a' : '#4a3215'}" stroke="#2a1a08" stroke-width=".4"/>`).join('')).join('')}
  </svg>`);
  const host = document.createElement('div');
  host.className = 'twcalc-buff';
  host.style.cssText = 'float:left;width:50px';
  host.innerHTML = `<div id="twc-open" class="bag_item_mini" role="button" tabindex="0" aria-expanded="false" style="cursor:pointer">
    <img src="${CALC_ICON}" alt="" width="43" height="43"></div>`;
  const ui = { getElementById: id => host.querySelector('#twc-' + id) };
  const openButton = host.querySelector('#twc-open');

  // Obsah okna. ID majú predponu twc-, aby sa nebili s prvkami hry.
  const groupframe = inner => `<div class="tw2gui_groupframe twc-gf"><div class="tw2gui_groupframe_background bg0"></div>
    <div class="tw2gui_groupframe_background bg1"></div><div class="tw2gui_groupframe_background bg2"></div>
    <div class="tw2gui_groupframe_background bg3"></div><div class="tw2gui_groupframe_background bg4"></div>
    <div class="tw2gui_groupframe_frame tw2gui_bg_tl"></div><div class="tw2gui_groupframe_frame tw2gui_bg_tr"></div>
    <div class="tw2gui_groupframe_frame tw2gui_bg_bl"></div><div class="tw2gui_groupframe_frame tw2gui_bg_br"></div>
    <div class="tw2gui_groupframe_content_pane">${inner}</div></div>`;
  const root = document.createElement('div');
  root.className = 'twc';
  root.innerHTML = `
    <nav class="tabs" role="tablist">
      <button id="twc-tabplan" type="button" role="tab" data-tab="plan"></button>
      <button id="twc-tabteam" type="button" role="tab" data-tab="team"></button>
    </nav>
    <div id="twc-bagwarn" class="twc-warn" hidden></div>
    <div id="twc-pane-team" hidden><div id="twc-team"></div></div>
    <div id="twc-pane-plan">
      <div class="twc-plan-top">
      ${groupframe(`<div class="row twc-status"><span id="twc-who" class="grow"></span><span class="twc-langs"><button type="button" data-lang="sk">SK</button><button type="button" data-lang="cz">CZ</button></span><button id="twc-refresh" class="btn" type="button"></button></div>`)}
      <div id="twc-message" class="muted" aria-live="polite"></div>
      <div class="row twc-add">
        <label class="twc-plan-field"><span id="twc-lprof"></span><select id="twc-profession"></select></label>
        <label><span id="twc-lcat"></span> <select id="twc-category"></select></label>
      </div>
      <div class="row twc-add">
        <div class="twc-plan-field twc-product-field">
          <span id="twc-lprod">Produkt</span>
          <button id="twc-product-picker" type="button" popovertarget="twc-product-list" aria-labelledby="twc-lprod twc-product-name" disabled>
            <span id="twc-product-name"></span><span aria-hidden="true">▾</span>
          </button>
          <div id="twc-product-list" popover="auto"><select id="twc-product" size="8" aria-labelledby="twc-lprod"></select></div>
        </div>
        <label><span id="twc-lqty" class="twc-hidden-label"></span><input id="twc-qty" type="number" min="1" step="1" value="1"></label>
        <button id="twc-add" class="btn" type="button"></button>
      </div>
      </div>
      <div id="twc-plan"></div>
      <label id="twc-filter-row" class="row twc-add" hidden>
        <span id="twc-filter-label"></span><select id="twc-plan-filter" class="twc-native-select"></select>
      </label>
      <div id="twc-summary" class="sum"></div>
      <div id="twc-results"></div>
    </div>
    <div id="twc-foot" class="muted twc-foot"></div>`;
  const $ = id => root.querySelector('#twc-' + id) || ui.getElementById(id);
  const panelSel = sel => root.querySelectorAll(sel);
  // Ikona suroviny v kruhu (ako ikony prác na mape).
  const ico = id => {
    const image = game.ItemManager?.get?.(id)?.image;
    return image ? `<span class="twc-ico" style="background-image:url('${escapeHtml(image)}')"></span>` : '';
  };

  // Vzhľad hry: obrázky z CDN hry, písmo a farby ako v herných oknách. Platí iba vnútri .twc.
  function installStyle() {
    if (document.getElementById('twc-style')) return;
    const cdn = String(game.Game?.cdnURL || 'https://westcz.innogamescdn.com').replace(/\/$/, '');
    const img = path => `url("${cdn}/images/tw2gui/${path}")`;
    const fair = path => `url("${cdn}/images/window/wof/fair/${path}")`;
    const style = document.createElement('style');
    style.id = 'twc-style';
    style.textContent = `
      .twc { font: 13px Arial, Verdana, sans-serif; color: #000; padding: 2px 6px 10px; text-align: left; line-height: 1.35; }
      .twc [hidden] { display: none !important; }
      .twc .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
      .twc .grow { flex: 1; }
      .twc .muted { color: #5b4a35; font-size: 12px; }
      .twc .error { color: #8b0000; font-weight: bold; }
      .twc .twc-warn { background: rgba(160, 30, 20, .12); border: 1px solid #a0522d; color: #6b1a0a; padding: 6px 10px; margin: 4px 0 8px; border-radius: 3px; }
      .twc .twc-gf { margin: 2px 0 8px; height: auto !important; position: relative; }
      .twc .twc-gf .tw2gui_groupframe_content_pane { position: relative; height: auto !important; padding: 6px 10px; }
      /* Pozadie okna hry je jeden obrázok s pevnou veľkosťou; roztiahne sa na celé okno (bez skladania). */
      .twcalc-win .tw2gui_window_inset { background-size: 100% 100% !important; background-repeat: no-repeat !important; background-position: 0 0 !important; }
      /* Rozloženie v okne: horná časť (postava, výber; pri tíme stav spojenia) stojí, tabuľky sa rolujú samy. */
      .twc.twc-in-window { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; padding: 14px 8px 6px; }
      .twc.twc-in-window > #twc-pane-plan, .twc.twc-in-window > #twc-pane-team { flex: 1; min-height: 0; display: flex; flex-direction: column; }
      .twc.twc-in-window .twc-plan-top, .twc.twc-in-window #twc-plan, .twc.twc-in-window #twc-summary,
      .twc.twc-in-window .twc-foot, .twc.twc-in-window #twc-bagwarn, .twc.twc-in-window #twc-message { flex: none; }
      .twc.twc-in-window #twc-results { flex: 1; min-height: 0; display: flex; flex-direction: column; }
      .twc.twc-in-window #twc-results > .twc-ft-fill { flex: 1; min-height: 150px; }
      .twc.twc-in-window #twc-results > details { flex: none; }
      .twc.twc-in-window #twc-team { flex: 1; min-height: 0; display: flex; flex-direction: column; margin-top: 0; }
      .twc.twc-in-window .twc-team-top, .twc.twc-in-window #twc-team .goaladd { flex: none; }
      .twc.twc-in-window .twc-team-top { border-bottom: 1px solid rgba(110, 80, 40, .35); padding-bottom: 4px; }
      .twc.twc-in-window .twc-team-goals { flex: 1; min-height: 0; position: relative; }
      .twc .twc-goals-inner { padding-right: 6px; }
      .twc .twc-foot { font-size: 11px; margin-top: 6px; }
      .twc .twc-status { min-height: 36px; }
      .twc .twc-add { margin: 6px 2px; }
      .twc .twc-add label { display: inline-flex; align-items: center; gap: 6px; }
      .twc .twc-plan-field { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
      .twc .twc-plan-field > span:first-child { min-width: 52px; }
      .twc .twc-product-field { flex: 0 1 388px; }
      .twc #twc-product-picker, .twc #twc-plan-filter {
        color: #3b2a14; background: #f7efd9; border: 1px solid #8b6b3f; border-radius: 3px; font: inherit; }
      .twc #twc-product-picker { display: flex; justify-content: space-between; align-items: center; gap: 6px;
        flex: 1; min-width: 0; min-height: 24px; padding: 2px 6px; cursor: pointer; text-align: left; }
      .twc #twc-product-picker:disabled { opacity: .55; cursor: default; }
      .twc #twc-product-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .twc #twc-product-list { position: fixed; inset: auto; margin: 0; padding: 0; border: 0; }
      .twc #twc-product { display: block; width: 100%; height: 100%; box-sizing: border-box; font: 13px Arial, sans-serif; }
      .twc #twc-product option { padding: 3px 5px; }
      .twc #twc-plan-filter { max-width: 75%; }
      .twc button.twc-sort { border: 0; background: none; color: inherit; padding: 0; font: inherit; cursor: pointer; }
      .twc .twc-hidden-label { display: none; }
      .twc .twc-goalpick { display: inline-flex; min-width: 0; }
      /* Výber výrobku pre cieľ: herné tlačidlo (ako Obnoviť tím) so šípkou. */
      .twc #twc-goal-picker { cursor: pointer; }
      .twc #twc-goal-picker[hidden] { display: none; }
      .twc .twc-goalpick .tw2gui_combobox { cursor: pointer; }
      .twc #twc-goal-picker .textart_title { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
      .twc #twc-goal-name { display: inline-block; min-width: 150px; max-width: 220px; overflow: hidden; text-overflow: ellipsis; text-align: left; }
      .twc .twc-goal-arrow { font-size: 10px; }
      .twc #twc-goal-list { position: fixed; inset: auto; margin: 0; padding: 0; box-sizing: border-box; overflow-y: auto; overflow-x: hidden;
        overscroll-behavior: contain; background: #f7efd9; border: 1px solid #8b6b3f; border-radius: 3px; box-shadow: 0 3px 8px rgba(0,0,0,.35); }
      .twc .twc-goalopt { display: block; width: 100%; height: 22px; padding: 0 6px; border: 0; background: none; color: #3b2a14;
        font: 13px Arial, sans-serif; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
      .twc .twc-goalopt:hover, .twc .twc-goalopt:focus { background: #e4d3a8; outline: none; }
      .twc .twc-goalopt[aria-selected="true"] { font-weight: bold; background: #ead9ae; }
      .twc #twc-message { margin: 0 4px 4px; }
      .twc .twc-foot { margin: 10px 4px 0; }
      .twc .twc-langs { display: inline-flex; gap: 2px; }
      .twc .twc-langs button { border: 1px solid #8b6b3f; background: rgba(255,255,255,.35); color: #3b2a14; border-radius: 3px; padding: 0 6px; cursor: pointer; font: bold 11px Arial, sans-serif; }
      .twc .twc-langs button[aria-pressed="true"] { background: #5b3a12; color: #f2dfa7; }
      .twc.twc-in-window nav.tabs { display: none; }
      .twc nav.tabs { display: flex; gap: 4px; margin-bottom: 6px; }
      .twc nav.tabs button[aria-selected="true"] { font-weight: bold; }
      /* Tlačidlá ako v hre (tw2gui_button), aj keď sú to <button>. */
      .twc button.tw2gui_button { border: 0; background: none; padding: 0; font: inherit; display: inline-block; vertical-align: middle; }
      .twc button.tw2gui_button:disabled { opacity: .55; filter: grayscale(.5); cursor: default; }
      .twc button.link { border: 0; background: none; padding: 0; color: #5b3a12; text-decoration: underline; cursor: pointer; font: inherit; font-size: 12px; }
      .twc button.link:disabled { opacity: .5; cursor: default; }
      .twc button.x { border: 0; background: none; color: #8b0000; font: bold 16px Arial, sans-serif; cursor: pointer; padding: 0 4px; }
      .twc button.twc-star { border: 0; background: none; padding: 0 0 0 4px; cursor: pointer; font: bold 14px Arial, sans-serif; color: #8a9aa8; text-shadow: 0 0 1px #2a1a08; }
      .twc .twc-star-i { font: bold 13px Arial, sans-serif; color: #8a9aa8; margin-right: 3px; text-shadow: 0 0 1px #2a1a08; }
      .twc button.twc-star.gold, .twc .twc-star-i.gold { color: #d4a017; }
      .twc button.twc-link { border: 0; background: none; padding: 0 3px; cursor: pointer; color: #5b3a12; text-decoration: underline; font: inherit; }
      .twc #twc-silver > p { margin: 4px 2px; }
      /* Výber ako herný combobox; pôvodný <select> ostáva skrytý ako model. */
      .twc select.twc-skinned { display: none; }
      .twc input.twc-skinned-num { width: 52px; border: 0; background: transparent; text-align: right; -moz-appearance: textfield; }
      .twc input.twc-skinned-num::-webkit-inner-spin-button, .twc input.twc-skinned-num::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      .twc input.twc-skinned-check { display: none; }
      .twc div.tw2gui_checkbox.twc-cb { display: inline-block; width: 20px; height: 20px; padding: 0; margin-right: 4px; vertical-align: middle; cursor: pointer; flex: none; }
      .twc .tw2gui_checkbox.twc-disabled { opacity: .5; cursor: default; }
      /* Tabuľky ako herná fancytable: rám, záhlavie a riadky z hry, hlavička a päta stoja, telo sa roluje. */
      .twc .twc-ft { position: relative; height: auto !important; margin: 4px 0 8px; display: flex; flex-direction: column; overflow: hidden; }
      .twc .twc-ft > .trows { position: relative !important; top: auto !important; bottom: auto !important; left: auto !important;
        right: auto !important; height: auto !important; display: flex; flex-direction: column; flex: 1; min-height: 0; }
      .twc .twc-ft > .trows > .thead, .twc .twc-ft > .trows > .tfoot { position: relative !important; height: auto !important;
        flex: none; padding: 0 3px !important; box-sizing: border-box; }
      .twc .twc-ft > .trows > .thead { background: ${img('table/table_thead.jpg?3')} 50% 100% / 100% 100% no-repeat; padding-top: 2px !important; }
      .twc .twc-ft > .trows > .tfoot { border-top: 1px solid #8b6b3f; }
      .twc .twc-ft > .trows > .tbody { position: relative !important; top: auto !important; bottom: auto !important; height: auto !important;
        flex: 1; min-height: 0; padding: 0 3px 6px; box-sizing: border-box; }
      .twc .twc-ft-body { height: 100%; }
      .twc .twc-ft-fill .twc-ft-body .tw2gui_scrollpane { height: 100% !important; }
      .twc table { width: 100%; border-collapse: collapse; font-size: 12px; }
      .twc table.twc-head { table-layout: fixed; }
      .twc table.twc-head.twc-measure { table-layout: auto; width: auto !important; }
      .twc table.twc-head.twc-measure th { white-space: nowrap; }
      .twc table.twc-head th { height: 22px; padding: 2px 8px; text-align: left; font-weight: 700; font-size: 12px; line-height: 12px; vertical-align: middle; color: #000; }
      .twc table.twc-head th.n, .twc table.twc-head td.n { text-align: right; }
      .twc table.twc-center th:not(:first-child), .twc table.twc-center td:not(:first-child) { text-align: center !important; }
      .twc table.twc-center td:first-child { white-space: nowrap; }
      .twc table th:first-child, .twc table td:first-child { padding-left: 12px; }
      .twc table th:last-child, .twc table td:last-child { padding-right: 12px; }
      .twc table.twc-foot-t td { height: 28px; padding: 0 8px; font-weight: bold; }
      .twc table.twc-body > thead > tr, .twc table.twc-body > tfoot > tr { visibility: collapse; }
      .twc .twc-ft-plain table thead th { background: ${img('table/table_thead.jpg?3')} 50% 100% / 100% 100% no-repeat; height: 30px; padding: 0 8px;
        text-align: left; font-weight: 700; white-space: nowrap; color: #000; }
      .twc table tbody tr { background: ${img('table/table_row.png')} 50% 100% / 100% 100% no-repeat; }
      /* Všetky riadky vo všetkých tabuľkách majú rovnakú výšku; pozadie riadku siaha až po okraj tabuľky. */
      .twc table tbody td { padding: 0 8px; height: 34px; box-sizing: border-box; line-height: 14px; vertical-align: middle; }
      .twc input[data-qty] { width: 56px; height: 20px; box-sizing: border-box; padding: 0 4px; text-align: right; font: 12px Arial, sans-serif;
        border: 1px solid #8b6b3f; border-radius: 3px; background: #f7efd9; color: #000; box-shadow: inset 0 1px 2px rgba(0,0,0,.25); }
      .twc .twc-teammsg { margin: 8px 2px 2px; }
      .twc td.job { white-space: nowrap; max-width: 200px; overflow: hidden; text-overflow: ellipsis; }
      .twc td.n, .twc th.n { text-align: right; white-space: nowrap; }
      .twc tr.na td { background: rgba(160, 30, 20, .14); }
      .twc td.miss { color: #8b0000; font-weight: bold; }
      .twc tr.ok td.miss, .twc td.ok { color: #2f6b1f; font-weight: bold; }
      .twc tfoot td { font-weight: bold; border-top: 1px solid #8b6b3f; height: 26px; }
      .twc .job small { display: block; color: #5b4a35; font-size: 10px; line-height: 11px; overflow: hidden; text-overflow: ellipsis; }
      .twc .tag { font-size: 11px; color: #6b5a40; font-style: italic; }
      .twc .badge { display: inline-block; padding: 0 6px; border-radius: 8px; font-size: 11px; background: #8b0000; color: #fff; margin-left: 4px; }
      .twc .twc-ico { display: inline-block; box-sizing: border-box; width: 28px; height: 28px; margin: -3px 7px -3px 0; vertical-align: middle;
        border-radius: 50%; border: 2px solid #c9c0ad; background-color: #5b4126; background-size: 78%; background-position: center; background-repeat: no-repeat;
        box-shadow: 0 0 0 1px #4a3a26, inset 0 0 5px rgba(0, 0, 0, .65); }
      .twcalc-buff #twc-open[aria-expanded="true"] img, .twcalc-buff #twc-open:hover img { filter: brightness(1.15) drop-shadow(0 0 3px rgba(255, 220, 140, .8)); }
      .twc .twc-iname { display: inline-flex; align-items: center; }
      .twc button.twc-silver-ico { position: relative; border: 0; background: none; padding: 0; margin: 0; cursor: pointer; line-height: 0; }
      .twc button.twc-silver-ico .twc-ico { border-color: #e6ebf0; box-shadow: 0 0 0 1px #6f7c88, 0 0 6px 1px rgba(210, 225, 240, .95), inset 0 0 5px rgba(0, 0, 0, .65); }
      .twc button.twc-silver-ico.gold .twc-ico { border-color: #f3d36b; box-shadow: 0 0 0 1px #8a6510, 0 0 6px 1px rgba(255, 210, 90, .95), inset 0 0 5px rgba(0, 0, 0, .65); }
      .twc button.twc-silver-ico i { position: absolute; right: 2px; bottom: -4px; font: bold 12px/1 Arial, sans-serif; font-style: normal; color: #eef2f6; text-shadow: 0 0 2px #000, 0 0 1px #000; }
      .twc button.twc-silver-ico.gold i { color: #ffd54a; }
      .twc button.twc-silver-ico:hover .twc-ico { filter: brightness(1.2); }
      .twc button.twc-silverline { display: block; border: 0; background: none; padding: 0; margin: 1px 0 0; cursor: pointer; font: 10px/11px Arial, sans-serif; color: #56616b; text-decoration: underline; text-align: left; }
      .twc button.twc-silverline.gold { color: #8a6510; }
      .twc .sum { display: flex; flex-wrap: wrap; gap: 6px 24px; margin: 4px 6px 2px; }
      .twc .sum div { font-size: 13px; }
      .twc .sum b { font: bold 18px Georgia, 'Times New Roman', serif; color: #5b3a12; margin-left: 6px; }
      .twc .sum .bad b { color: #8b0000; }
      .twc details { margin-top: 6px; }
      .twc summary { cursor: pointer; font-weight: bold; }
      .twc h4 { margin: 10px 0 4px; font: bold 14px Georgia, 'Times New Roman', serif; color: #3b2a14; }
      .twc #twc-team .goaladd { margin-top: 8px; }
      /* Ciele sú pod sebou, každý sa dá šípkou skryť. */
      .twc .goal { background: ${img('groupframe/groupframe_bg.jpg?12')}; border: 1px solid #a8885a; border-radius: 4px; margin: 8px 0; overflow: hidden; box-shadow: inset 0 0 6px rgba(90, 60, 20, .25); }
      .twc .goal > summary { list-style: none; cursor: pointer; font-weight: normal; padding: 7px 10px; display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; }
      .twc .goal > summary::-webkit-details-marker { display: none; }
      .twc .goal > summary > b:first-child { font-size: 14px; }
      .twc .goal > summary > b:first-child::before { content: '▸ '; color: #5b3a12; }
      .twc .goal[open] > summary > b:first-child::before { content: '▾ '; }
      .twc .goal > summary:hover > b:first-child { color: #5b3a12; }
      .twc .goal .pct { font: bold 15px Georgia, serif; color: #5b3a12; }
      .twc .goal > .twc-goalhead { margin: 0 10px 8px; }
      .twc .goal > .list { margin: 0 10px 8px; }
      /* Otvorený cieľ vyzerá ako stavenisko jarmoku, police sú cez celú šírku okna. Pergamen, drevo a priehradky
         sú výrezy z pozadia herného okna (726 × 411): šírka výrezu sa roztiahne, výška ostáva. */
      .twc .twc-site { background: #2a1c10; }
      .twc .twc-site .head, .twc .twc-site .build, .twc .twc-site .foot, .twc .twc-site .shelf { position: relative; background-image: ${fair('bg-site.jpg?1')}; background-repeat: no-repeat; }
      .twc .twc-site .head { height: 50px; box-sizing: border-box; padding: 0 24px 4px; font-weight: bold; text-align: center; color: #000; display: flex; align-items: center; justify-content: center; line-height: 16px;
        background-size: 100.69% 411px; background-position: 20% -17px; }
      .twc .twc-site .build { height: 54px; background-size: 145.2% 411px; background-position: 2.65% -67px; }
      .twc .twc-site .build .tw2gui_progressbar { position: absolute; left: 14px; right: 196px; top: 17px; }
      .twc .twc-site .build .btn { position: absolute; right: 14px; top: 10px; width: 164px; }
      .twc .twc-site .tiles { display: flex; flex-wrap: wrap; background: #5b3d20; }
      .twc .twc-site .line { display: flex; width: 100%; }
      .twc .twc-site .board { height: 76px; background: ${fair('bg-site.jpg?1')} 2.17% -273px / 2016.67% 411px no-repeat; }
      .twc .twc-site .shelf { height: 6px; background-size: 151.25% 411px; background-position: 8.13% -350px; }
      .twc .twc-site .foot { height: 54px; background-size: 103.42% 411px; background-position: 50% -356px; }
      .twc .twc-site .foot .tw2gui_progressbar { position: absolute; left: 62px; right: 134px; top: 19px; }
      .twc .twc-site .foot .icon { position: absolute; top: 0; z-index: 2; width: 54px; height: 54px; background-image: ${fair('icon-site.png')}; }
      .twc .twc-site .foot .icon.start { left: 14px; background-position: 54px 0; }
      .twc .twc-site .foot .icon.done { right: 88px; background-position: 0 0; }
      .twc .twc-site .foot .walk { position: absolute; top: -3px; right: 12px; width: 56px; height: 56px; border: 0; padding: 0; cursor: pointer;
        background: url("${cdn}/images/fingerboard/fingerboard_fair.png") no-repeat; }
      .twc .twc-tile { position: relative; flex: none; width: 69px; height: 76px; background: ${fair('bg-site.jpg?1')} -84px -197px no-repeat; }
      .twc .twc-tile > .pic { position: absolute; left: 8px; top: 7px; width: 53px; height: 53px; border: 0; padding: 0; background: none; cursor: pointer; }
      .twc .twc-tile > .pic img { width: 53px; height: 53px; display: block; }
      .twc .twc-tile > .pic:hover img { filter: brightness(1.15); }
      .twc .twc-tile.off > .pic img { opacity: .45; }
      .twc .twc-tile .pct { position: absolute; left: 4px; top: 61px; width: 58px; height: 14px; padding-top: 2px; box-sizing: border-box; text-align: center; font: bold 9px/11px Arial, sans-serif; color: rgb(255, 94, 94); }
      .twc .twc-tile.inter .pct { color: #ffd591; }
      .twc .twc-tile .gear { position: absolute; right: 9px; top: 45px; font: normal 11px/13px Arial, sans-serif; color: #ffd591; text-shadow: 0 0 2px #000, 0 0 2px #000; pointer-events: none; }
      .twc .twc-tile .count.extra { background: rgba(47, 107, 31, .9); }
      .twc .twc-tile.enough .pct { color: rgb(136, 255, 136); }
      .twc .twc-tile .count { position: absolute; left: 10px; top: 45px; min-width: 23px; height: 12px; padding: 0 2px; text-align: center; color: #fff; font: bold 10px/12px Arial, sans-serif;
        background: rgba(127, 111, 85, .85); border-radius: 0 2px; box-shadow: #000 1px -1px 2px; pointer-events: none; }
      .twc .twc-tile .who { position: absolute; left: 8px; top: 7px; width: 53px; height: 13px; overflow: hidden; text-align: center; white-space: nowrap; color: #ffe7b1;
        font: bold 9px/13px Arial, sans-serif; background: rgba(30, 18, 8, .82); pointer-events: none; }
      .twc .twc-tile .who.me { color: #b9ff9e; }
      .twc .twc-tile .compass { position: absolute; right: 6px; top: 60px; width: 16px; height: 16px; border: 0; padding: 0; display: none; cursor: pointer; background: url("${cdn}/images/icons/compass.png") center / contain no-repeat; }
      .twc .twc-tile:hover .compass, .twc .twc-tile:focus-within .compass { display: block; }
      .twc .twc-tile .star { position: absolute; right: 8px; top: 21px; border: 0; padding: 0; background: none; cursor: pointer; font: bold 15px/15px Arial, sans-serif; color: #eef2f6; text-shadow: 0 0 2px #000, 0 0 2px #000; }
      .twc .twc-tile .star.gold { color: #ffd54a; }
      .twc .twc-goalhead { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin: 6px 2px 0; }
      .twc .twc-goalhead .twc-views { margin: 0; }
      /* Okienko „Prispieť do cieľa“ je herný dialóg ako „Odevzdat předmět“ na jarmoku. */
      .twc-give { font: 14px Arial, sans-serif; text-align: left; color: #000; overflow: hidden; }
      .twc-give .pic { float: left; width: 80px; height: 73px; padding-top: 5px; }
      .twc-give .pic span { display: block; width: 73px; height: 73px; background: url("${cdn}/images/inventory/bag_old.png?2") no-repeat; }
      .twc-give .pic img { width: 73px; height: 73px; display: block; }
      .twc-give .txt { float: left; width: 350px; padding-top: 5px; line-height: 19px; }
      .twc-give .amount { position: relative; margin: 2px 0 4px 90px; height: 27px; }
      .twc-give .amount input { width: 46px; height: 20px; box-sizing: border-box; }
      .twc-give small { display: block; font-size: 12px; line-height: 16px; color: #4a3a26; }
      .twc-give button { border: 0; background: none; padding: 0; color: #5b3a12; text-decoration: underline; cursor: pointer; font: inherit; }
      .twc-dialog { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 99999; width: 440px; padding: 14px; background: #efe3cf; border: 2px solid #5b3a12; border-radius: 4px; }
      .twc .twc-views { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0 0; }
      .twc .twc-views button, .twc button.twc-mini { border: 1px solid #8b6b3f; background: rgba(255, 255, 255, .35); color: #3b2a14; border-radius: 3px;
        padding: 2px 8px; cursor: pointer; font: 12px Arial, sans-serif; white-space: nowrap; }
      .twc .twc-views button[aria-pressed="true"] { background: #5b3a12; color: #f2dfa7; }
      .twc button.twc-mini { background: linear-gradient(#f7efd9, #dcc391); }
      .twc button.twc-mini:hover:not(:disabled) { background: linear-gradient(#fff8e6, #e8d3a6); }
      .twc button.twc-mini:disabled { opacity: .5; cursor: default; }
      .twc .twc-market { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin: 8px 2px 4px; }
      .twc .twc-market label { display: inline-flex; align-items: center; gap: 6px; }
      .twc .twc-acts { white-space: nowrap; text-align: right; }
      .twc tr.mine td:first-child { font-weight: bold; }
      .twc tr.st-done td { color: #6e6152; }
      .twc .st-ok { color: #2f6b1f; font-weight: bold; }
      .twc small.who { display: block; color: #6e6152; font-size: 10px; font-weight: normal; line-height: 1.2; }
      .twc table.comp { margin-top: 6px; }
      .twc table.comp td { padding: 0 8px; }
      .twc table.comp td.profession { text-align: center; font-style: italic; text-transform: lowercase; }
      .twc table.comp td:first-child { white-space: nowrap; max-width: 160px; overflow: hidden; text-overflow: ellipsis; }
      .twc table.comp td:first-child .tag { display: block; line-height: 11px; }
    `;
    document.head.appendChild(style);
  }

  // Herné ovládacie prvky: po každom vykreslení sa <button>, <select>, čísla, zaškrtávacie políčka a tabuľky
  // oblečú do vzhľadu hry. Logika ostáva na pôvodných prvkoch (value, checked, udalosti).
  const gui = () => game.west?.gui;
  let skinning = false;
  function skinButton(btn) {
    if (!btn.classList.contains('btn')) return;
    const label = btn.querySelector(':scope > .textart_title')?.textContent ?? btn.textContent;
    if (btn.classList.contains('tw2gui_button') && btn.querySelector(':scope > .textart_title') && btn.dataset.twcLabel === label) return;
    btn.classList.add('tw2gui_button');
    btn.innerHTML = '<div class="tw2gui_button_right_cap"></div><div class="tw2gui_button_left_cap"></div>' +
      '<div class="tw2gui_button_middle_bg"></div><div class="textart_title"></div>';
    btn.querySelector('.textart_title').textContent = label;
    btn.dataset.twcLabel = label;
  }
  function skinSelect(sel) {
    const G = gui();
    if (!G?.Combobox) return;
    const opts = [...sel.querySelectorAll('optgroup, option')];
    const sig = opts.map(o => (o.tagName === 'OPTGROUP' ? `#${o.label}` : `${o.value}=${o.textContent}`)).join('|') + '@' + sel.value + (sel.disabled ? '!' : '');
    const face = sel.nextElementSibling?.classList?.contains('tw2gui_combobox') ? sel.nextElementSibling : null;
    if (face && face.dataset.twcSig === sig) return;
    const combo = new G.Combobox();
    let building = true;
    for (const o of opts) {
      if (o.tagName === 'OPTGROUP') combo.addItem('', `<b>${escapeHtml(o.label)}</b>`);
      else combo.addItem(o.value, escapeHtml(o.textContent));
    }
    if (opts.some(o => o.tagName === 'OPTION' && o.value === sel.value)) combo.select(sel.value);
    combo.addListener(value => {
      if (building || value === '' && sel.querySelector('optgroup')) return;
      if (String(value) === sel.value) return;
      sel.value = String(value);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    building = false;
    const el = combo.getMainDiv();
    const node = el.jquery ? el[0] : el;
    node.dataset.twcSig = sig;
    if (sel.title) node.title = sel.title;
    const width = 150;
    try { combo.setWidth(width); } catch { /* staršia hra */ }
    node.addEventListener('click', () => setTimeout(() => fitSelectbox(node), 0));
    sel.classList.add('twc-skinned');
    if (face) face.replaceWith(node); else sel.after(node);
  }
  // Rozbalený zoznam ostane v hernom okne: dlhý zoznam dostane vlastný posuvník
  // a ak je pod výberom málo miesta, otvorí sa nahor.
  function fitSelectbox(face) {
    const boxes = [...document.querySelectorAll('div.tw2gui_selectbox')]
      .filter(b => b.offsetParent && b.getBoundingClientRect().height > 0);
    const box = boxes[boxes.length - 1];
    const list = box && (box.querySelector('ul.tw2gui_selectbox_content') || box.querySelector('ul'));
    if (!list) return;
    list.style.maxHeight = '';
    const { top, bottom } = gameBounds();
    const f = face.getBoundingClientRect();
    const r = box.getBoundingClientRect();
    if (r.top >= top && r.bottom <= bottom) return;
    const listH = list.getBoundingClientRect().height;
    const frame = r.height - listH;
    const below = bottom - Math.max(r.top, f.bottom) - frame;
    const above = f.top - top - frame;
    list.style.overflowY = 'auto';
    list.style.overflowX = 'hidden';
    if (below >= 200 || below >= above) {
      list.style.maxHeight = `${Math.max(60, Math.floor(below))}px`;
      return;
    }
    const h = Math.min(listH, Math.floor(above));
    list.style.maxHeight = `${Math.max(60, h)}px`;
    const shift = (f.top - (Math.max(60, h) + frame)) - r.top;
    box.style.top = `${(parseFloat(getComputedStyle(box).top) || 0) + shift}px`;
  }
  function skinNumber(input) {
    if (input.classList.contains('twc-skinned-num')) return;
    const wrap = document.createElement('span');
    wrap.className = 'tw2gui_textfield_wrapper';
    wrap.innerHTML = '<span class="tw2gui_textfield"><span></span></span>';
    input.before(wrap);
    wrap.querySelector('.tw2gui_textfield > span').appendChild(input);
    input.classList.add('twc-skinned-num');
  }
  function skinCheckbox(input) {
    let face = input.previousElementSibling?.classList?.contains('tw2gui_checkbox') ? input.previousElementSibling : null;
    if (!face) {
      face = document.createElement('div');
      face.className = 'tw2gui_checkbox twc-cb';
      face.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (!input.disabled) input.click();
      });
      input.before(face);
      input.classList.add('twc-skinned-check');
    }
    face.classList.toggle('tw2gui_checkbox_checked', input.checked);
    face.classList.toggle('twc-disabled', input.disabled);
  }
  // Tabuľka ako herná fancytable. Tabuľky s triedou twc-scroll majú pevnú hlavičku (a pätu) a rolujú sa
  // vo vlastnom hernom posuvníku; poloha posuvníka sa pri prekreslení zachová.
  const panes = new Map();
  function skinTable(table) {
    if (table.closest('.twc-ft') || table.classList.contains('twc-head')) return;
    const shell = document.createElement('div');
    shell.className = 'fancytable twc-ft';
    shell.innerHTML = '<div class="_bg tw2gui_bg_tl"></div><div class="_bg tw2gui_bg_tr"></div><div class="_bg tw2gui_bg_bl"></div>' +
      '<div class="_bg tw2gui_bg_br"></div><div class="trows"><div class="thead statics"></div><div class="tbody">' +
      '<div class="_bg tw2gui_bg_l"></div><div class="_bg tw2gui_bg_r"></div><div class="twc-ft-body"></div></div>' +
      '<div class="tfoot statics"></div></div>';
    table.before(shell);
    const body = shell.querySelector('.twc-ft-body');
    const G = gui();
    if (!table.classList.contains('twc-scroll') || !G?.Scrollpane) {
      // Bez posuvníka: hlavička je rovnako ako pri ostatných tabuľkách hore v ráme.
      shell.classList.add('twc-ft-plain');
      if (table.tHead) {
        const head = document.createElement('table');
        head.className = 'twc-head';
        if (table.classList.contains('twc-center')) head.classList.add('twc-center');
        head.appendChild(table.tHead.cloneNode(true));
        shell.querySelector('.thead').appendChild(head);
        table.classList.add('twc-body');
      } else shell.querySelector('.thead').remove();
      shell.querySelector('.tfoot').remove();
      body.appendChild(table);
      queueSync();
      return;
    }
    if (table.classList.contains('twc-fill')) shell.classList.add('twc-ft-fill');
    if (table.tHead) {
      const head = document.createElement('table');
      head.className = 'twc-head';
      if (table.classList.contains('twc-center')) head.classList.add('twc-center');
      head.appendChild(table.tHead.cloneNode(true));
      shell.querySelector('.thead').appendChild(head);
    } else shell.querySelector('.thead').remove();
    if (table.tFoot) {
      const foot = document.createElement('table');
      foot.className = 'twc-head twc-foot-t' + (table.classList.contains('twc-center') ? ' twc-center' : '');
      foot.appendChild(table.tFoot.cloneNode(true));
      shell.querySelector('.tfoot').appendChild(foot);
    } else shell.querySelector('.tfoot').remove();
    table.classList.add('twc-body');
    const sp = new G.Scrollpane();
    const raw = sp.getMainDiv();
    const spEl = raw.jquery ? raw[0] : raw;
    if (table.dataset.max) spEl.style.maxHeight = `${table.dataset.max}px`;
    else spEl.style.height = '100%';
    const key = (table.closest('[id]')?.id || '') + ':' + (table.dataset.max || 'fill');
    const old = panes.get(key);
    sp.appendContent(table);
    body.appendChild(spEl);
    panes.set(key, sp);
    requestAnimationFrame(() => {
      try {
        sp.onResized?.();
        const pos = old?.getScrollPos?.();
        if (pos && (pos.y || pos.top)) sp.scrollTo?.(0, pos.y || pos.top);
      } catch { /* bez posunu */ }
    });
  }
  // Hlavička a päta sú samostatné tabuľky; šírky stĺpcov preberajú z tela tabuľky.
  function syncWidths() {
    for (const shell of root.querySelectorAll('.twc-ft')) {
      const body = shell.querySelector('table.twc-body');
      if (!body) continue;
      const row = body.tBodies[0]?.rows[0] || body.tHead?.rows[0];
      if (!row) continue;
      // 1. Prirodzená šírka hlavičiek, aby sa nápis zmestil (stĺpec v tele je aspoň taký široký).
      const head = shell.querySelector('table.twc-head:not(.twc-foot-t)');
      let mins = [];
      if (head?.rows[0]) {
        head.querySelector('colgroup')?.remove();
        head.classList.add('twc-measure');
        mins = [...head.rows[0].cells].map(c => Math.ceil(c.getBoundingClientRect().width));
        head.classList.remove('twc-measure');
      }
      if (mins.length === row.cells.length) {
        let cg = body.querySelector(':scope > colgroup.twc-min');
        if (!cg) { cg = document.createElement('colgroup'); cg.className = 'twc-min'; body.prepend(cg); }
        cg.innerHTML = mins.map(w => `<col style="width:${w}px">`).join('');
      }
      // 2. Hlavička a päta preberú výsledné šírky stĺpcov tela.
      const widths = [...row.cells].map(c => c.getBoundingClientRect().width);
      const total = body.getBoundingClientRect().width;
      for (const t of shell.querySelectorAll('table.twc-head')) {
        let cg = t.querySelector('colgroup');
        if (!cg) { cg = document.createElement('colgroup'); t.prepend(cg); }
        cg.innerHTML = widths.map(w => `<col style="width:${w}px">`).join('');
        t.style.width = `${total}px`;
      }
    }
  }
  // Police majú presne toľko priehradiek, koľko je položiek. Počet stĺpcov sa zvolí tak, aby posledný rad vyšiel
  // čo najplnší; ak nevyjde, je v strede a kraje vyplnia dosky (ako tretí rad v okne jarmoku).
  const SLOT = 69;
  function shelfColumns(count, width) {
    const most = Math.max(1, Math.round(width / SLOT));
    let best = most;
    const spare = c => Math.ceil(count / c) * c - count;
    for (let c = most - 1; c >= Math.max(1, most - 3); c--) if (spare(c) < spare(best)) best = c;
    return best;
  }
  function fillShelves() {
    for (const shelf of root.querySelectorAll('.twc-site .tiles')) {
      const width = shelf.parentElement.clientWidth;
      if (!width || shelf.dataset.width === String(width)) continue;
      shelf.dataset.width = String(width);
      const tiles = [...shelf.querySelectorAll('.twc-tile')];
      const columns = shelfColumns(tiles.length, width);
      shelf.style.zoom = String(width / (columns * SLOT));
      const lines = [];
      for (let i = 0; i < tiles.length; i += columns) {
        const line = document.createElement('div');
        line.className = 'line';
        const row = tiles.slice(i, i + columns);
        const side = (columns - row.length) * SLOT / 2;
        const boards = side ? Math.max(1, Math.round(side / 36)) : 0;
        const planks = () => Array.from({ length: boards }, () => {
          const board = document.createElement('div');
          board.className = 'board';
          board.style.width = `${side / boards}px`;
          return board;
        });
        line.append(...planks(), ...row, ...planks());
        lines.push(line);
      }
      shelf.replaceChildren(...lines);
    }
  }
  let syncQueued = false;
  function queueSync() {
    if (syncQueued) return;
    syncQueued = true;
    requestAnimationFrame(() => { syncQueued = false; try { fillShelves(); syncWidths(); } catch { /* ignorovať */ } });
  }
  // Ciele tímu sa rolujú v hernom posuvníku; stav spojenia hore ostáva.
  function skinGoals() {
    const box = root.querySelector('.twc-team-goals');
    const G = gui();
    if (!box || !G?.Scrollpane || box.querySelector(':scope > .tw2gui_scrollpane')) return;
    const sp = new G.Scrollpane();
    const raw = sp.getMainDiv();
    const spEl = raw.jquery ? raw[0] : raw;
    spEl.style.height = '100%';
    const inner = document.createElement('div');
    inner.className = 'twc-goals-inner';
    while (box.firstChild) inner.appendChild(box.firstChild);
    const old = panes.get('goals');
    sp.appendContent(inner);
    box.appendChild(spEl);
    panes.set('goals', sp);
    requestAnimationFrame(() => {
      try {
        sp.onResized?.();
        const pos = old?.getScrollPos?.();
        if (pos && (pos.y || pos.top)) sp.scrollTo?.(0, pos.y || pos.top);
      } catch { /* bez posunu */ }
    });
  }
  function skin() {
    if (skinning || !gui()?.Button) return;
    skinning = true;
    try {
      root.querySelectorAll('button.btn').forEach(skinButton);
      root.querySelectorAll('select:not(#twc-product, .twc-native-select)').forEach(skinSelect);
      root.querySelectorAll('input[type=number]:not([data-qty])').forEach(skinNumber);
      root.querySelectorAll('input[type=checkbox]').forEach(skinCheckbox);
      root.querySelectorAll('table').forEach(skinTable);
      skinGoals();
      for (const sp of panes.values()) sp.onResized?.();
      queueSync();
    } catch (e) {
      console.warn('TW kalkulačka: vzhľad', e);
    } finally {
      skinning = false;
    }
  }
  window.addEventListener('resize', () => { for (const sp of panes.values()) sp.onResized?.(); queueSync(); });
  new MutationObserver(() => { if (!skinning) queueMicrotask(skin); })
    .observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'checked'] });
  root.addEventListener('change', event => {
    if (event.target.matches?.('input[type=checkbox]')) skinCheckbox(event.target);
  });

  let message = { text: '', error: false };

  function setMessage(text, error = false) {
    message = { text, error };
    const el = $('message');
    el.textContent = text;
    el.className = error ? 'error' : 'muted';
  }

  function categoryIndex() {
    const v = $('category').value;
    return v === '' ? -1 : Number(v);
  }

  function renderStatus() {
    const ch = character();
    const store = ch ? loadStore(ch) : null;
    const who = $('who');
    if (!ch) {
      who.textContent = t('wait');
    } else {
      let text = `<b>${escapeHtml(ch.name)}</b> (${t('level')} ${ch.level}) · ${t('rates')}: `;
      if (store?.ts) {
        const date = new Date(store.ts).toLocaleString(lang === 'sk' ? 'sk-SK' : 'cs-CZ', {
          day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        text += `<b>${escapeHtml(date)}</b>`;
        if (Date.now() - store.ts > STALE_DAYS * 86400000) text += `<span class="badge">${t('stale')}</span>`;
        if (store.kept) text += ` <span class="muted">(${escapeHtml(T[lang].kept(store.kept))})</span>`;
      } else {
        text += `<span class="error">${t('never')}</span>`;
      }
      who.innerHTML = text;
    }
    const btn = $('refresh');
    btn.textContent = refreshing ? t('refreshing') : t('refresh');
    btn.disabled = refreshing || Date.now() < cooldownUntil;
  }

  function updateProductPicker() {
    const prod = $('product');
    const label = prod.selectedOptions[0]?.textContent || '–';
    $('product-name').textContent = label;
    const picker = $('product-picker');
    picker.title = label;
    picker.disabled = !prod.options.length;
  }

  function renderSelects() {
    $('product-list').hidePopover();
    const ch = character();
    const store = ch ? loadStore(ch) : null;
    const level = ch?.level ?? 0;
    const cat = $('category');
    const keep = cat.value;
    cat.innerHTML = `<option value="">${t('all')}</option>` +
      DATA.cats.map((c, i) => `<option value="${i}">${escapeHtml(c[L()])}</option>`).join('');
    cat.value = keep;
    const ci = categoryIndex();
    const silver = silverJobs();
    const profSel = $('profession');
    const myProf = Number(game.Character?.professionId) || 0;
    const prof = GM_getValue('prof', myProf ? String(myProf) : '');
    profSel.innerHTML = `<option value="">${t('allProf')}</option>` +
      Object.entries(DATA.profs).map(([id, names]) => `<option value="${id}">${escapeHtml(names[L()])}</option>`).join('');
    profSel.value = prof;
    const prod = $('product');
    const keepProduct = prod.value;
    const list = DATA.products
      .filter(p => (ci < 0 || p.cats.includes(ci)) && (!profSel.value || p.prof === Number(profSel.value)))
      .map(p => ({ p, ...Calc.perPiece(p.id, store, level, silver) }))
      .sort((a, b) => (a.unavailable > 0) - (b.unavailable > 0) || a.hours - b.hours ||
        nameOf(a.p.id).localeCompare(nameOf(b.p.id)));
    prod.innerHTML = list.map(({ p, hours, unavailable }) => {
      const extra = unavailable ? ` (${T[lang].missingLv(unavailable)})` : '';
      const label = `${nameOf(p.id)} (${p.lvl}) – ${fmtHours(hours)} h${extra}`;
      return `<option value="${p.id}" title="${escapeHtml(p.eff || '')}">${escapeHtml(label)}</option>`;
    }).join('');
    prod.value = [...prod.options].some(o => o.value === keepProduct) ? keepProduct : (prod.options[0]?.value || '');
    updateProductPicker();
  }

  function renderPlan() {
    const ch = character();
    const entries = ch ? loadPlan(ch) : [];
    const box = $('plan');
    if (!entries.length) {
      box.innerHTML = `<b>${t('plan')}</b><div class="muted">${t('emptyPlan')}</div>`;
      return;
    }
    box.innerHTML = `<b>${t('plan')}</b>
      <table class="twc-scroll" data-max="92"><thead><tr><th>${t('product')}</th><th>${t('prof')}</th><th class="n">${t('qty')}</th><th></th></tr></thead><tbody>
      ${entries.map(([id, qty], i) => {
        const p = Calc.product(id);
        if (!p) return '';
        return `<tr><td title="${escapeHtml(p.eff || '')}">${escapeHtml(nameOf(id))}</td>
          <td>${escapeHtml(DATA.profs[p.prof][L()])} (${p.lvl})</td>
          <td class="n"><input type="number" min="1" step="1" value="${qty}" data-qty="${i}" aria-label="${t('qty')}"></td>
          <td class="n"><button class="x" type="button" data-remove="${i}" title="${t('remove')}" aria-label="${t('remove')}">×</button></td></tr>`;
      }).join('')}</tbody></table>`;
  }

  let planSort = { key: '', direction: -1 };

  function renderResults() {
    const ch = character();
    const entries = ch ? loadPlan(ch) : [];
    const store = ch ? loadStore(ch) : null;
    const level = ch?.level ?? 0;
    const own = bagReader();
    const warn = $('bagwarn');
    warn.hidden = !!own;
    warn.textContent = t('bagMissing');
    // Môj plán ráta iba môj batoh bez toho, čo patrí tímu (prisľúbené alebo pre tím prevzaté).
    const reserved = reservedItems(ch);
    const bag = own ? id => Math.max(0, own(id) - (reserved.get(id) || 0)) : null;
    const haveTitle = () => '';
    const haveLabel = t('have');

    const filter = $('plan-filter');
    const selected = filter.value;
    const products = [...new Set(entries.map(([id]) => id))].filter(id => Calc.product(id))
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    const filterKey = [lang, ...products].join(':');
    if (filter.dataset.products !== filterKey) {
      filter.innerHTML = `<option value="">${t('allPlanProducts')}</option>` + products.map(id =>
        `<option value="${id}">${escapeHtml(nameOf(id))}</option>`).join('');
      filter.dataset.products = filterKey;
      filter.value = products.some(id => String(id) === selected) ? selected : '';
    }
    $('filter-row').hidden = !products.length;

    const visibleEntries = filter.value ? entries.filter(([id]) => String(id) === filter.value) : entries;
    const silver = silverJobs();
    const result = Calc.plan(visibleEntries.map(([id, qty]) => ({ id, qty })), store, level, bag, silver);
    const sum = $('summary');
    const res = $('results');
    const silverBox = renderSilver(result.raws);
    const taken = own ? [...result.raws, ...result.inter].map(r => [r.id, Math.min(own(r.id), reserved.get(r.id) || 0)]).filter(([, n]) => n > 0) : [];
    const reservedBox = taken.length ? `<div class="muted twc-reserved">${escapeHtml(t('reservedNote')(taken.map(([id, n]) => `${nameOf(id).trim()} ${fmt(n)}`).join(', ')))}</div>` : '';
    if (!result.raws.length && !result.inter.length) {
      sum.innerHTML = '';
      res.innerHTML = (filter.value ? `<div class="muted">${t('noPlanRaws')}</div>` : '') + silverBox;
      return;
    }
    sum.innerHTML = `
      <div>${t('hours')}<b>${fmtHours(result.hours)}</b></div>
      <div>${t('energy')}<b>${fmt(Math.round(result.energy))}</b></div>`;

    const { key, direction } = planSort;
    const sortHeader = (column, label) => {
      const order = key !== column ? 'none' : direction > 0 ? 'ascending' : 'descending';
      const arrow = order === 'none' ? '↕' : order === 'ascending' ? '▲' : '▼';
      return `<th class="n" aria-sort="${order}"><button type="button" class="twc-sort" data-plan-sort="${column}">${t(label)} <span aria-hidden="true">${arrow}</span></button></th>`;
    };
    const rows = result.raws
      .sort((a, b) => {
        const byName = () => nameOf(a.id).localeCompare(nameOf(b.id));
        if (!key || a[key] === b[key]) return byName();
        if (a[key] === null) return 1;
        if (b[key] === null) return -1;
        return direction * (a[key] - b[key]);
      })
      .map(r => {
        if (r.job.jobId === null) {
          return `<tr class="${r.missing > 0 ? 'na' : 'ok'}"><td title="${escapeHtml(t('noSource'))}">${ico(r.id)}${escapeHtml(nameOf(r.id))}</td>
            <td class="n">${fmt(r.need)}</td><td class="n">${bag ? fmt(r.have) : '?'}</td>
            <td class="n miss">${fmt(r.missing)}</td>
            <td class="n">–</td><td class="n">–</td><td class="n">–</td></tr>`;
        }
        const level = DATA.jobs[r.job.jobId][2];
        // Vhodná práca je v bublinke pri názve suroviny (stĺpec v tabuľke nie je).
        let jobInfo = `${t('job')}: ${jobName(r.job.jobId)} (${t('level')} ${level})`;
        if (r.job.rate <= 0) jobInfo += ` · ${t('noJob')}`;
        else if (r.job.access === 'A') jobInfo += ` · ${t('viaPoints')}`;
        if (!r.job.saved && r.job.rate > 0) jobInfo += ` · ${t('baseNote')}`;
        if (r.job.featured) jobInfo += ` · ★ ${t('silverRate')}`;
        const na = r.hours === null && r.missing > 0;
        const cls = na ? 'na' : r.missing === 0 ? 'ok' : '';
        // ★ = surovina sa dá dnes zbierať na striebornej (zlatej) práci; klik posunie mapu na najbližšie miesto.
        const place = r.missing > 0 ? nearestSilverFor(r.id, r.job.jobId) : null;
        const star = place ? `<button type="button" class="twc-star${place.type === 'g' ? ' gold' : ''}" data-silver-go="${place.x},${place.y}"
          title="${escapeHtml(T[lang].silverStar(jobName(place.id) || String(place.id), fmtWay(place.way), place.type === 'g'))}">★</button>` : '';
        return `<tr class="${cls}">
          <td title="${escapeHtml(jobInfo)}">${ico(r.id)}${escapeHtml(nameOf(r.id))}${star}</td>
          <td class="n">${fmt(r.need)}</td>
          <td class="n"${haveTitle(r.id)}>${bag ? fmt(r.have) : '?'}</td>
          <td class="n miss">${fmt(r.missing)}</td>
          <td class="n" title="${fmt(r.job.rate)} %">${r.job.rate > 0 ? fmt(r.chance) : '–'}</td>
          <td class="n">${r.hours === null ? '–' : fmtHours(r.hours)}</td>
          <td class="n">${r.energy === null ? '–' : fmt(Math.round(r.energy))}</td></tr>`;
      }).join('');

    const inter = result.inter
      .sort((a, b) => nameOf(a.id).localeCompare(nameOf(b.id)))
      .map(r => `<tr class="${r.craft ? '' : 'ok'}"><td>${ico(r.id)}${escapeHtml(nameOf(r.id))}</td><td class="n">${fmt(r.need)}</td>
        <td class="n"${haveTitle(r.id)}>${bag ? fmt(r.have) : '?'}</td>
        <td class="n miss">${r.craft ? fmt(r.craft) : '✓'}</td>
        <td>${escapeHtml(professionName(r.id))}</td></tr>`).join('');

    res.innerHTML = `${reservedBox}
      ${rows ? `<table class="twc-scroll twc-fill twc-center">
        <thead><tr><th>${t('raw')}</th><th class="n">${t('need')}</th><th class="n">${haveLabel}</th>
          ${sortHeader('missing', 'miss')}<th class="n">${t('chance')}</th>
          ${sortHeader('hours', 'hours')}<th class="n">${t('energy')}</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="5">${t('total')}</td><td class="n">${fmtHours(result.hours)}</td>
          <td class="n">${fmt(Math.round(result.energy))}</td></tr></tfoot>
      </table>` : filter.value ? `<div class="muted">${t('noPlanRaws')}</div>` : ''}
      ${inter ? `<details><summary>${t('inter')} (${result.inter.length})</summary>
        <p class="muted">${t('interNote')}</p>
        <table class="twc-scroll twc-center" data-max="120"><thead><tr><th>${t('inter')}</th><th class="n">${t('need')}</th><th class="n">${haveLabel}</th><th class="n">${t('craft')}</th><th>${t('prof')}</th></tr></thead>
        <tbody>${inter}</tbody></table></details>` : ''}
      ${silverBox}`;
  }

  // Zoznam dnešných strieborných a zlatých prác: najprv tie, ktoré dávajú suroviny z plánu, potom podľa cesty.
  let silverOpen = GM_getValue('silverOpen', false);
  function renderSilver(planRaws) {
    const s = loadSilver();
    const places = silverToday().map(p => ({ ...p, way: wayTime(p.x, p.y) }));
    const missingRaws = planRaws.filter(r => r.missing > 0).map(r => r.id);
    const givesOf = id => missingRaws.filter(item => (DATA.raws[item] || []).some(([job]) => job === id));
    for (const p of places) p.gives = givesOf(p.id);
    places.sort((a, b) => Number(b.gives.length > 0) - Number(a.gives.length > 0) || (a.way ?? Infinity) - (b.way ?? Infinity));
    const mine = places.filter(p => p.mine).length;
    const old = teamConfig() && s.teamVersion !== null && s.teamVersion < SILVER_TEAM_VERSION ? `<div class="muted">${t('silverOld')}</div>` : '';
    const name = id => game.JobList?.getJobById?.(id)?.name || (DATA.jobs[id] ? jobName(id) : String(id));
    const rows = places.map(p => `<tr class="${p.gives.length ? '' : 'muted'}">
        <td title="${p.by ? `${escapeHtml(t('silverBy'))}: ${escapeHtml(p.by)}` : ''}"><span class="twc-star-i${p.type === 'g' ? ' gold' : ''}">★</span>${escapeHtml(name(p.id))}</td>
        <td>${t(p.type === 'g' ? 'silverG' : 'silverS')}</td>
        <td>${p.gives.map(item => `${ico(item)}${escapeHtml(nameOf(item))}`).join(', ') || '–'}</td>
        <td class="n">${fmtWay(p.way)}</td>
        <td class="n"><button type="button" class="twc-link" data-silver-go="${p.x},${p.y}" title="${t('silverMapTitle')}">${t('silverMap')}</button>
          <button type="button" class="twc-link" data-silver-job="${p.id},${p.x},${p.y}" title="${t('silverOpenTitle')}">${t('silverOpen')}</button></td></tr>`).join('');
    return `<details id="twc-silver"${silverOpen ? ' open' : ''}><summary>★ ${t('silverTitle')} (${places.length})</summary>
      <p class="muted">${escapeHtml(T[lang].silverFrom(mine, places.length - mine))}. ${t('silverNote')}</p>${old}
      ${places.length ? `<table class="twc-scroll" data-max="160"><thead><tr><th>${t('silverJob')}</th><th>${t('silverType')}</th>
        <th>${t('silverGives')}</th><th class="n">${t('silverWay')}</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
        : `<div class="muted">${t('silverNone')}</div>`}</details>`;
  }

  // Cieľ tímu sa vyberá iba z výrobkov; zoznam ukáže najviac 10 riadkov, zvyšok sa roluje.
  const GOAL_ROWS = 10;
  const GOAL_ROW_H = 22;
  let goalItem = '';
  const goalProducts = () => [...new Set(DATA.products.map(p => String(p.id)))]
    .filter(id => DATA.items[id])
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  function goalPicker() {
    const ids = goalProducts();
    if (!ids.includes(goalItem)) goalItem = ids[0] || '';
    const options = ids.map(id => `<button type="button" role="option" class="twc-goalopt" data-goalpick="${id}"
      aria-selected="${id === goalItem}">${escapeHtml(nameOf(id))}</button>`).join('');
    return `<span class="twc-goalpick">
      <button id="twc-goal-picker" class="tw2gui_button" type="button" popovertarget="twc-goal-list" aria-label="${t('product')}" ${ids.length ? '' : 'disabled'}>
        <div class="tw2gui_button_right_cap"></div><div class="tw2gui_button_left_cap"></div><div class="tw2gui_button_middle_bg"></div>
        <div class="textart_title"><span id="twc-goal-name">${goalItem ? escapeHtml(nameOf(goalItem)) : '–'}</span><span class="twc-goal-arrow" aria-hidden="true">▾</span></div></button>
      <div id="twc-goal-list" popover="auto" role="listbox" aria-label="${t('product')}">${options}</div></span>`;
  }
  // Hranice herného okna (medzi hornou a spodnou lištou hry).
  function gameBounds(margin = 6) {
    const bar = document.getElementById('ui_bottombar')?.getBoundingClientRect();
    const top = Math.max(0, document.getElementById('ui_topbar')?.getBoundingClientRect().bottom || 0) + margin;
    const bottom = Math.min(window.innerHeight, bar && bar.height ? bar.bottom : Infinity) - margin;
    return { top, bottom };
  }
  // Výber výrobku vyzerá ako Remeslo a Kategória v Mojom pláne (herný combobox),
  // ale otvára vlastný zoznam s 10 riadkami a rolovaním. Bez herného comboboxu ostane záložné tlačidlo.
  const goalAnchor = () => {
    const face = root.querySelector('.twc-goalpick .tw2gui_combobox');
    return face && face.offsetParent ? face : $('goal-picker');
  };
  function goalFace() {
    const G = gui();
    const button = $('goal-picker');
    const list = $('goal-list');
    if (!G?.Combobox || !button || !list) return;
    const combo = new G.Combobox();
    if (goalItem) {
      combo.addItem(goalItem, escapeHtml(nameOf(goalItem)));
      combo.select(goalItem);
    }
    try { combo.setWidth(250); } catch { /* staršia hra */ }
    const el = combo.getMainDiv();
    const node = el.jquery ? el[0] : el;
    node.title = goalItem ? nameOf(goalItem) : '';
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', t('product'));
    node.tabIndex = 0;
    // Herný zoznam sa neotvorí; namiesto neho vlastný zoznam výrobkov.
    let wasOpen = false;
    const swallow = event => { event.stopPropagation(); event.preventDefault(); };
    node.addEventListener('pointerdown', event => { wasOpen = list.matches(':popover-open'); swallow(event); }, true);
    node.addEventListener('mousedown', swallow, true);
    node.addEventListener('mouseup', swallow, true);
    node.addEventListener('click', event => {
      swallow(event);
      if (!wasOpen && goalItem) list.showPopover();
      wasOpen = false;
    }, true);
    node.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'ArrowDown') return;
      swallow(event);
      if (!list.matches(':popover-open')) list.showPopover();
    });
    root.querySelector('.twc-goalpick .tw2gui_combobox')?.remove();
    button.hidden = true;
    button.after(node);
  }
  function placeGoalList(list) {
    const anchor = goalAnchor().getBoundingClientRect();
    const { top, bottom } = gameBounds();
    const count = list.querySelectorAll('[data-goalpick]').length;
    const desired = Math.min(GOAL_ROWS, count) * GOAL_ROW_H + 2;
    const below = bottom - anchor.bottom - 2;
    const above = anchor.top - top - 2;
    const openBelow = below >= desired || below >= above;
    const height = Math.max(GOAL_ROW_H * 3, Math.min(desired, openBelow ? below : above));
    Object.assign(list.style, {
      top: `${openBelow ? anchor.bottom + 2 : anchor.top - height - 2}px`,
      left: `${anchor.left}px`,
      width: `${Math.max(anchor.width, 250)}px`,
      height: `${height}px`
    });
  }

  const shortDate = ts => new Date(ts).toLocaleString(lang === 'sk' ? 'sk-SK' : 'cs-CZ', {
    day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  // Krátke meno hráča v tíme: dlhšie meno → prvé slovo, najviac 5 znakov.
  const shortName = name => {
    const full = String(name ?? '').trim();
    if (full.length <= 5) return full;
    return (full.split(/\s+/)[0] || full).slice(0, 5);
  };
  // Cieľ tímu ako stavenisko jarmoku: police s položkami, klik na položku otvorí okienko s počtom.
  let giveDialog = null;
  const goalView = new Map();
  // Skryté ciele si kalkulačka pamätá aj po obnovení stránky.
  const closedKey = `goalsClosed:${world}`;
  const closedGoals = new Set(GM_getValue(closedKey, []));
  const canCraft = goal => Number(game.Character?.professionId) === Calc.product(goal.item)?.prof;
  const canGive = (goal, item) => tradable(item) || canCraft(goal);
  // Čo sa dá v cieli zadať ako poptávka: cudzie otvorené príspevky, ktoré hra na trhu povolí.
  const ordersOf = (goalId, ch) => (ch ? Pledge.orderable(cachedPledges(), goalId, ch).filter(p => tradable(p.item)) : []);
  const pctText = f => `${Math.floor(f * 100 + 1e-9)} %`;
  const stateText = p => (p.state === 'done' ? t('handed') : p.state === 'market' ? t('onMarket')
    : p.have >= p.qty ? t('hasAll') : t('gathers')(fmt(p.have), fmt(p.qty)));

  function teamGoals() {
    return (loadTeam()?.goals || []).filter(g => DATA.items[g.item]);
  }
  // Herné okienko (west.gui.Dialog). Tlačidlo s run() === false okienko nezavrie.
  function openDialog(title, html, buttons) {
    const Dialog = gui()?.Dialog;
    if (Dialog) {
      const dialog = new Dialog(title, html);
      for (const b of buttons) dialog.addButton(b.label, () => b.run?.());
      const main = dialog.getMainDiv();
      dialog.show();
      return { el: main.jquery ? main[0] : main, hide: () => dialog.hide() };
    }
    const el = document.createElement('div');
    el.className = 'twc-dialog';
    el.innerHTML = `<h3>${escapeHtml(title)}</h3>${html}<div class="actions"></div>`;
    const hide = () => el.remove();
    for (const b of buttons) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = b.label;
      button.addEventListener('click', () => { if (b.run?.() !== false) hide(); });
      el.querySelector('.actions').appendChild(button);
    }
    document.body.appendChild(el);
    return { el, hide };
  }

  // Okienko položky: prihlásiť sa, že ju zbieram, alebo zapísať, koľko jej dám.
  function openGive(goalId, item) {
    const ch = character();
    const goal = teamGoals().find(g => g.id === goalId);
    if (!ch || !goal || !Array.isArray(loadTeam()?.pledges)) return;
    giveDialog?.hide();
    const v = Pledge.view(goal, goalPledges());
    const row = [...v.raws, ...v.inters].find(r => r.id === item);
    if (!row) return;
    const list = v.list.filter(p => p.item === item);
    const my = list.find(p => p.player === ch.id && p.state === 'open');
    const claims = claimsOf(goal.id, item);
    const iGather = claims.some(c => c.player === ch.id);
    const own = bagReader();
    const free = own ? Math.max(0, own(item) - (reservedItems(ch).get(item) || 0) + (my?.qty || 0)) : null;
    const max = row.left + (my?.qty || 0);
    const allowed = canGive(goal, item);
    const name = nameOf(item).trim();
    const people = claims.map(c => (c.player === ch.id ? t('me') : c.name)).join(', ');
    const gives = list.map(p => `${p.player === ch.id ? t('me') : p.name} ${fmt(p.qty)} (${stateText(p)})`).join(', ');
    const silver = silverJobs();
    const best = DATA.raws[item]?.length ? Calc.bestJob(item, loadStore(ch), ch.level, silver) : null;
    const hours = best && row.left ? Calc.hoursFor(row.left, best.rate) : 0;
    const place = row.left && best ? nearestSilverFor(item, best.jobId) : null;
    const image = gameItem(item)?.image;
    const value = my?.qty ?? (free ? Math.min(free, max) : '');
    const html = `<div class="twc-give"><div class="pic"><span>${image ? `<img src="${escapeHtml(image)}" alt="">` : ''}</span></div><div class="txt">
      <b>${escapeHtml(name)}</b> – ${escapeHtml(row.left ? t('giveLeft')(fmt(row.left), fmt(row.need)) : row.extra ? t('giveExtra')(fmt(row.extra)) : t('giveDone'))}
      ${v.inters.includes(row) ? `<small>${escapeHtml(t('interHint'))}</small>` : ''}
      ${!allowed ? `<small><b>${escapeHtml(t('noTradeTitle'))}</b></small>` : max ? `<div>${escapeHtml(t('giveAsk'))}</div>
        <div class="amount"><input class="item_popup_input" type="text" inputmode="numeric" value="${value}" aria-label="${escapeHtml(t('giveAsk'))}"><span class="item_count_scrolls"><img class="raise" src="/images/scrollbar/scroll_up.png" alt="+"><img class="lower" src="/images/scrollbar/scroll_down.png" alt="−"></span><span class="item_popup_max_count">(${max})</span></div>
        <small>${escapeHtml(t('freeBag')(free === null ? null : fmt(free)))}${my ? ` ${escapeHtml(t('mineNow')(fmt(my.qty)))} (<button type="button" data-give-cancel>${t('cancelShort')}</button>).` : ''}</small>` : ''}
      <small class="names"><b>${escapeHtml(people ? t('gathering')(people) : row.left ? t('nobodyGathers') : '')}</b></small>
      ${gives ? `<small>${escapeHtml(t('gives')(gives))}</small>` : ''}
      ${best && row.left && best.jobId !== null ? `<small>${escapeHtml(t('bestJob')(jobName(best.jobId), hours ? fmtHours(hours) : ''))}</small>` : ''}
      ${place ? `<small><button type="button" data-give-map>★ ${escapeHtml(T[lang].silverStar(jobName(place.id) || String(place.id), fmtWay(place.way), place.type === 'g'))}</button></small>` : ''}
    </div></div>`;
    const submit = () => {
      const qty = Math.floor(Number(input.value.replace(/\s/g, '')));
      if (teamBusy || ordering) return false;
      if (!(qty >= 1)) { input.focus(); input.select(); return false; }
      setMyPledge(ch, goal.id, item, qty, row.need);
      return true;
    };
    const buttons = [];
    if (allowed && max) buttons.push({ label: t('give'), run: submit });
    if (allowed && (row.left || iGather)) {
      buttons.push({ label: t(iGather ? 'gatherOff' : claims.length ? 'gatherAlso' : 'gatherOn'), run: () => {
        if (teamBusy || ordering) return false;
        setGathering(ch, goal.id, item, !iGather);
        return true;
      } });
    }
    buttons.push({ label: t('closeBtn') });
    const dialog = openDialog(t('giveHead'), html, buttons);
    giveDialog = dialog;
    const input = dialog.el.querySelector('.amount input');
    const images = dialog.el.querySelectorAll('.item_count_scrolls img');
    const cdn = String(game.Game?.cdnURL || '').replace(/\/$/, '');
    if (cdn) for (const x of images) x.src = cdn + x.getAttribute('src');
    const step = d => { input.value = Math.max(1, Math.min(max, (Math.floor(Number(input.value)) || 0) + d)); };
    dialog.el.querySelector('.raise')?.addEventListener('click', () => step(1));
    dialog.el.querySelector('.lower')?.addEventListener('click', () => step(-1));
    dialog.el.querySelector('.item_popup_max_count')?.addEventListener('click', () => { input.value = max; });
    dialog.el.querySelector('[data-give-cancel]')?.addEventListener('click', () => {
      if (teamBusy || ordering) return;
      dialog.hide();
      teamCall({ action: 'pledge-del', id: my.id }, outcomeText(t('pledgeGone')));
    });
    dialog.el.querySelector('[data-give-map]')?.addEventListener('click', () => showOnMap(place.x, place.y));
    for (const type of ['keydown', 'keyup', 'keypress']) {
      dialog.el.addEventListener(type, event => {
        event.stopPropagation();
        if (type !== 'keydown') return;
        if (event.key === 'Escape') dialog.hide();
        if (event.key === 'Enter' && event.target === input && submit()) dialog.hide();
      });
    }
    input?.focus({ preventScroll: true });
    input?.select();
  }

  function renderTeam() {
    const ch = character();
    const config = teamConfig();
    const data = loadTeam();
    const box = $('team');
    $('tabteam').textContent = t('team');
    const msg = teamMessage.text
      ? `<div class="twc-teammsg ${teamMessage.error ? 'error' : 'muted'}" aria-live="polite">${escapeHtml(teamMessage.text)}</div>` : '';
    if (!config) {
      box.innerHTML = `<p class="muted">${t('teamIntro')}</p>
        <button class="btn" type="button" data-team="connect">${t('connect')}</button>${msg}`;
      return;
    }
    const busy = teamBusy || ordering;
    const off = busy ? 'disabled' : '';
    const store = ch ? loadStore(ch) : null;
    const silverNow = silverJobs();
    const pledges = goalPledges();
    const myHoursFor = (id, missing) => {
      if (!ch || missing <= 0 || !DATA.raws[id]) return 0;
      return Calc.hoursFor(missing, Calc.bestJob(id, store, ch.level, silverNow).rate) ?? 0;
    };
    const progress = (f, text) => `<div class="tw2gui_progressbar"><div class="tw2gui_progressbar_progress"><div class="tw2gui_progressbar_begin"></div><div class="tw2gui_progressbar_end"></div>
      <div class="tw2gui_progressbar_fill" style="width:${Math.floor(f * 100 + 1e-9)}%"></div><div class="tw2gui_progressbar_contents"><span>${escapeHtml(text)}</span></div></div></div>`;
    const openFirst = (a, b) => Number(a.left === 0) - Number(b.left === 0) || nameOf(a.id).localeCompare(nameOf(b.id));

    // Jedna položka na polici: koľko ostáva, kto ju zbiera a koľko percent je prisľúbených.
    const tile = (g, r, isInter) => {
      const name = nameOf(r.id).trim();
      const claims = r.left ? claimsOf(g.id, r.id) : [];
      const mine = claims.some(c => c.player === ch?.id);
      const first = claims.length ? (mine ? t('me') : shortName(claims[0].name)) : '';
      const givers = pledges.filter(p => p.goal === g.id && p.item === r.id);
      const tip = [t('tileTitle')(name, fmt(r.pledged), fmt(r.need), fmt(r.left)), isInter ? t('isInter') : '', r.extra ? t('extraTip')(fmt(r.extra)) : '', claims.length ? t('gathering')(claims.map(c => c.name).join(', ')) : '',
        givers.length ? t('gives')(givers.map(p => `${p.name} ${fmt(p.qty)}`).join(', ')) : '', canGive(g, r.id) ? '' : t('noTrade')].filter(Boolean).join(' · ');
      const image = gameItem(r.id)?.image;
      const place = r.left && DATA.raws[r.id] ? nearestSilverFor(r.id, ch ? Calc.bestJob(r.id, store, ch.level, silverNow).jobId : null) : null;
      const f = r.need > 0 ? Math.min(1, r.pledged / r.need) : 1;
      return `<div class="twc-tile${isInter ? ' inter' : ''}${r.left ? '' : ' enough'}${canGive(g, r.id) ? '' : ' off'}">
        <button type="button" class="pic" data-tile="${r.id}" data-g="${escapeHtml(g.id)}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${image ? `<img src="${escapeHtml(image)}" alt="">` : escapeHtml(name)}</button>
        ${claims.length ? `<span class="who${mine ? ' me' : ''}">${escapeHtml(first)}${claims.length > 1 ? ` +${claims.length - 1}` : ''}</span>` : ''}
        ${r.left ? `<span class="count">${fmt(r.left)}</span>` : r.extra ? `<span class="count extra">+${fmt(r.extra)}</span>` : ''}
        ${isInter ? '<span class="gear" aria-hidden="true">⚒</span>' : ''}
        ${place ? `<button type="button" class="star${place.type === 'g' ? ' gold' : ''}" data-silver-go="${place.x},${place.y}" title="${escapeHtml(T[lang].silverStar(jobName(place.id) || String(place.id), fmtWay(place.way), place.type === 'g'))}">★</button>` : ''}
        <span class="pct">${pctText(f)}</span>
        ${DATA.raws[r.id] ? `<button type="button" class="compass" data-compass="${r.id}" title="${t('compass')}" aria-label="${t('compass')}"></button>` : ''}</div>`;
    };
    const site = (g, v) => `<div class="twc-site">
        <div class="head"><span>${escapeHtml(t('siteHead')(`${nameOf(g.item).trim()} – ${fmt(g.target)} ${t('pcs')}`))}</span></div>
        <div class="build">${progress(v.ready, t('siteReady')(pctText(v.ready)))}<button class="btn" type="button" data-g="${escapeHtml(g.id)}" data-gview="list">${escapeHtml(t('siteOrders')(ordersOf(g.id, ch).length))}</button></div>
        <div class="tiles">${[...v.raws].sort(openFirst).map(r => tile(g, r, false)).join('')}${[...v.inters].sort(openFirst).map(r => tile(g, r, true)).join('')}</div>
        <div class="shelf"></div>
        <div class="foot"><div class="icon start"></div><div class="icon done"></div>${progress(v.promised, t('sitePromised')(pctText(v.promised)))}
          <button type="button" class="walk" data-town="1" title="${t('siteTown')}" aria-label="${t('siteTown')}"></button></div>
      </div>`;

    // Zoznam: kto čo dá, v akom je to stave, a poptávky na trh (jeden riadok = jedna poptávka).
    const listTable = (g, v) => {
      const all = v.list;
      const left = new Map([...v.raws, ...v.inters].map(r => [r.id, r.left]));
      const gatherers = claimsOf(g.id).filter(c => left.get(c.item) > 0);
      if (!all.length && !gatherers.length) return `<div class="muted">${t('emptyList')}</div>`;
      const m = marketSet();
      const option = (value, label, key) => `<option value="${value}" ${m[key] === value ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      const select = (key, label, options) => `<label>${t(label)} <select data-mset="${key}">${options.map(([id, l]) => option(id, l, key)).join('')}</select></label>`;
      const orders = ordersOf(g.id, ch);
      const canOrder = new Set(orders.map(p => p.id));
      const collectors = Pledge.collectors(cachedPledges(), g.id);
      const next = orders.filter(p => Pledge.ready(p) >= p.qty);
      const home = atHome();
      const town = game.Character?.homeTown?.town_name;
      const onMarket = cachedPledges().filter(p => p.state === 'market' && p.byId === ch?.id);
      const offers = ownOffers ? Pledge.matchOffers(onMarket, ownOffers) : null;
      const button = (p, act, label, title = '') => `<button type="button" class="twc-mini" data-pact="${act}" data-p="${escapeHtml(p.id)}" title="${escapeHtml(title)}" ${off}>${escapeHtml(label)}</button>`;
      const link = (p, act, label, title = '') => `<button type="button" class="link" data-pact="${act}" data-p="${escapeHtml(p.id)}" title="${escapeHtml(title)}" ${off}>${escapeHtml(label)}</button>`;
      const cross = p => `<button class="x" type="button" data-pact="del" data-p="${escapeHtml(p.id)}" title="${t(p.player === ch?.id ? 'cancelMine' : 'release')}" aria-label="${t(p.player === ch?.id ? 'cancelMine' : 'release')}" ${off}>×</button>`;
      const itemCell = id => `<span class="twc-iname">${ico(id)}<span>${escapeHtml(nameOf(id))}</span></span>`;
      const line = (own, who, item, cls, cells) => ({ own, who, item, html: `<tr class="${cls}"><td title="${escapeHtml(who)}">${escapeHtml(who)}</td><td>${itemCell(item)}</td>${cells}</tr>` });
      const rows = all.map(p => {
        const mine = p.player === ch?.id;
        const iOrdered = p.byId && p.byId === ch?.id;
        const trade = tradable(p.item);
        let state, acts = '';
        if (p.state === 'open') {
          state = p.have >= p.qty ? `<span class="st-ok">${mine ? t('atMine') : collectors.has(p.player) ? t('collects') : t('readyState')}</span>` : escapeHtml(stateText(p));
          if (!mine && !trade) state += `<small class="who" title="${escapeHtml(t('noTradeTitle'))}">${t('noTrade')}</small>`;
          acts = (canOrder.has(p.id) && home ? button(p, 'order', t('order'), t('orderTitle')) : '') + cross(p);
        } else if (p.state === 'market') {
          state = iOrdered && offers && !offers.has(p.id) ? `<b>${escapeHtml(t('offerGone'))}</b>` : escapeHtml(t('orderedBy')(iOrdered ? t('me') : p.by));
          if (iOrdered) acts = button(p, 'done', t('received'), t('receivedTitle')) + ' ' + link(p, 'back', t('back'), t('backTitle'));
          else if (mine) acts = button(p, 'done', t('handedBtn'));
        } else {
          state = `✔ ${t('handed')}`;
          if (iOrdered) acts = link(p, 'back', t('back'), t('backTitle'));
        }
        return line(mine, p.name, p.item, `${mine ? 'mine' : ''} ${p.state === 'done' ? 'st-done' : ''}`, `<td class="n"><b>${fmt(p.qty)}</b></td>
          <td class="n">${canOrder.has(p.id) || p.state === 'market' ? `$${fmt(orderPrice(p))}` : '–'}</td><td>${state}</td><td class="twc-acts">${acts}</td>`);
      }).concat(gatherers.map(c => line(c.player === ch?.id, c.name, c.item, c.player === ch?.id ? 'mine' : '', `<td class="n">–</td><td class="n">–</td><td>${t('gatherRow')}</td><td class="twc-acts">${
        c.player === ch?.id ? `<button type="button" class="link" data-tile="${c.item}" data-g="${escapeHtml(g.id)}">${t('change')}</button>` : ''}</td>`)))
        .sort((a, b) => a.who.localeCompare(b.who) || nameOf(a.item).localeCompare(nameOf(b.item)));
      const table = list => `<table class="comp"><thead><tr><th>${t('player')}</th><th>${t('pItem')}</th><th class="n">${t('pcs')}</th><th class="n">${t('pPrice')}</th><th>${t('pState')}</th><th></th></tr></thead><tbody>${list.map(x => x.html).join('')}</tbody></table>`;
      const mineRows = rows.filter(r => r.own);
      const otherRows = rows.filter(r => !r.own);
      return `<h4>${t('hOthers')}</h4><div class="twc-market">
          <button class="btn" type="button" data-next="${escapeHtml(g.id)}" ${!next.length || !home || busy ? 'disabled' : ''}>${escapeHtml(next.length ? t('orderNext')(next.length) : t('orderNone'))}</button>
          ${all.some(p => p.state === 'market' && p.byId === ch?.id) ? `<button class="btn" type="button" data-team="market-check" ${off}>${t('checkMarket')}</button>` : ''}
          <span class="muted">${escapeHtml(t('sumOrders')(orders.length, fmt(orders.reduce((n, p) => n + orderPrice(p), 0))))}</span></div>
        <div class="twc-market">${select('days', 'days', [1, 2, 3, 4, 5, 6, 7].map(n => [String(n), t('dayN')(n)]))}
          ${select('bidtype', 'pay', [['0', t('cash')], ['1', t('bank')]])}
          ${select('rights', 'rights', [['0', t('rTown')], ['1', t('rAlliance')], ...(game.Game?.marketFreeTradeEnabled ? [['2', t('rAll')]] : [])])}</div>
        <div class="${home ? 'muted' : 'twc-warn'}">${escapeHtml(home ? t('atHome')(town ? ` (${town})` : '') : t('notHome'))}</div>
        ${otherRows.length ? table(otherRows) : `<div class="muted">${t('othersEmpty')}</div>`}
        ${mineRows.length ? `<h4>${t('hMine')}</h4><div class="muted">${t('mineNote')}</div>${table(mineRows)}` : ''}`;
    };

    const cards = teamGoals().map(goal => {
      const v = Pledge.view(goal, pledges);
      const gid = escapeHtml(goal.id);
      const views = [['raw', t('vRaw'), v.raws.length + v.inters.length], ['list', t('vList'), v.list.length]];
      const current = views.some(([id]) => id === goalView.get(goal.id)) ? goalView.get(goal.id) : 'raw';
      const hours = v.list.filter(p => p.player === ch?.id && p.state === 'open').reduce((n, p) => n + myHoursFor(p.item, p.qty - p.have), 0);
      return { progress: v.ready, html: `<details class="goal" data-goal="${gid}" ${closedGoals.has(goal.id) ? '' : 'open'}>
        <summary><b>${escapeHtml(nameOf(goal.item).trim())} – ${fmt(goal.target)} ${t('pcs')}</b>
          <span class="muted grow">${[goal.by ? escapeHtml(`${t('by')} ${goal.by}`) : '', hours ? escapeHtml(t('myGather')(fmtHours(hours))) : ''].filter(Boolean).join(' · ')}</span>
          <span class="muted">${t('promisedPct')} <b class="pct">${pctText(v.promised)}</b> · ${t('readyPct')} <b class="pct">${pctText(v.ready)}</b></span></summary>
        <div class="twc-goalhead"><div class="twc-views">${views.map(([id, label, n]) => `<button type="button" data-g="${gid}" data-gview="${id}" aria-pressed="${id === current}">${label} (${n})</button>`).join('')}</div>
          <span class="grow"></span>
          ${Calc.product(goal.item) ? `<button class="link" type="button" data-toplan="${goal.item}" data-missing="${goal.target}" title="${t('toPlanTitle')}">${t('toPlan')} (${fmt(goal.target)})</button>` : ''}
          <button class="link" type="button" data-goaldel="${gid}" ${off}>${t('delGoal')}</button></div>
        ${current === 'list' ? `<div class="list">${listTable(goal, v)}</div>` : site(goal, v)}</details>` };
    }).sort((a, b) => Number(a.progress >= 1) - Number(b.progress >= 1)).map(x => x.html).join('');

    box.innerHTML = `<div class="twc-team-top">
      <div class="row">
        <button class="btn" type="button" data-team="sync" ${off}>${t('sync')}</button>
        <span class="muted grow">${data?.ts ? `${t('loaded')}: ${escapeHtml(shortDate(data.ts))}` : ''}</span>
        <button class="link" type="button" data-team="connect">${t('changeCode')}</button>
      </div>
      ${data?.pledges === null ? `<div class="twc-warn">${t('pledgeUpdate')}</div>` : ''}
      ${msg}</div>
      <div class="twc-team-goals"><div class="muted">${t('goalsNote')}</div>
      ${cards || `<div class="muted">${t('noGoals')}</div>`}</div>
      <div class="row goaladd">
        ${goalPicker()}
        <input id="twc-goaltarget" type="number" min="1" step="1" value="100" aria-label="${t('goalTarget')}">
        <button class="btn" type="button" data-team="goal" ${off}>${t('addGoal')}</button>
      </div>`;
    const goalList = $('goal-list');
    // Koliesko myši roluje zoznam; herné okno ho nesmie zachytiť.
    for (const type of ['wheel', 'mousewheel', 'DOMMouseScroll']) {
      goalList?.addEventListener(type, event => event.stopPropagation(), { passive: true });
    }
    goalFace();
  }

  let tab = GM_getValue('tab', 'plan');
  function renderTabs() {
    $('tabplan').textContent = t('myPlan');
    for (const b of panelSel('[data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    $('pane-plan').hidden = tab !== 'plan';
    $('pane-team').hidden = tab !== 'team';
    if (win) {
      try {
        win.renameTab?.('plan', $('tabplan').textContent);
        win.renameTab?.('team', $('tabteam').textContent);
        if (win.currentActiveTabId !== tab) win.activateTab(tab);
      } catch { /* starší klient bez premenovania záložiek */ }
    }
  }

  function renderLabels() {
    $('lcat').textContent = t('category');
    $('lprof').textContent = t('lprof');
    $('filter-label').textContent = t('product');
    $('lqty').textContent = t('qty');
    $('add').textContent = t('add');
    $('foot').textContent = t('foot');
    openButton.title = t('icon');
    openButton.setAttribute('aria-label', t('icon'));
    root.setAttribute('aria-label', t('title'));
    if (win) { try { win.setTitle(t('title')); win.setMiniTitle(t('title')); } catch { /* ignorovať */ } }
    for (const b of panelSel('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }

  function renderAll() {
    if (!isOpen()) return;
    renderLabels();
    renderStatus();
    renderSelects();
    renderPlan();
    renderTeam();
    renderResults();
    renderTabs();
    skin();
  }

  function L() { return lang === 'sk' ? 0 : 1; }

  // ---------- Okno hry ----------
  // V hre: okno cez wman (rám, titulok, záložky, zbalenie, zatvorenie a presúvanie robí hra).
  // Bez herného okna (napríklad v testoch): obyčajný kontajner v stránke.
  const WIN_ID = 'twcalc';
  let win = null;
  let fallback = null;
  const canUseGameWindow = () => !!(game.wman?.open && gui()?.Window && gui()?.Scrollpane);
  const isOpen = () => (win ? !!game.wman?.getById?.(WIN_ID) : !!fallback && !fallback.hidden);

  function openWindow() {
    if (canUseGameWindow()) {
      installStyle();
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      win = game.wman.open(WIN_ID, t('title'), 'noreload twcalc-win');
      win.setMiniTitle(t('title'));
      win.setSize(Math.max(820, Math.min(860, vw - 40)), Math.max(480, Math.min(800, vh - 130)));
      try { win.center?.(); } catch { /* ponechať polohu od hry */ }
      root.classList.add('twc-in-window');
      // Po zatvorení okna hra (jQuery) zmaže obsluhu udalostí herných prvkov; výbery a tabuľky sa preto postavia nanovo.
      root.querySelectorAll('.tw2gui_combobox').forEach(face => face.remove());
      for (const shell of root.querySelectorAll('.twc-ft')) {
        const table = shell.querySelector('table.twc-body, .twc-ft-plain table');
        if (table) { table.classList.remove('twc-body'); shell.replaceWith(table); } else shell.remove();
      }
      const goals = root.querySelector('.twc-goals-inner');
      if (goals) { const box = goals.closest('.twc-team-goals'); box.replaceChildren(...goals.childNodes); }
      panes.clear();
      win.appendToContentPane(root);
      win.addTab(t('myPlan'), 'plan', () => { tab = 'plan'; GM_setValue('tab', tab); renderTabs(); skin(); });
      win.addTab(t('team'), 'team', () => { tab = 'team'; GM_setValue('tab', tab); renderTabs(); skin(); });
      try {
        win.addEventListener(game.TWE ? game.TWE('WINDOW_DESTROY') : 'WINDOW_DESTROY', () => {
          win = null;
          openButton.setAttribute('aria-expanded', 'false');
        });
      } catch { /* bez udalosti zatvorenia */ }
      win.activateTab(tab);
      return;
    }
    if (!fallback) {
      fallback = document.createElement('div');
      fallback.id = 'twcalc-panel';
      fallback.appendChild(root);
      document.body.appendChild(fallback);
    }
    fallback.hidden = false;
  }

  function closeWindow() {
    giveDialog?.hide();
    if (win) {
      const w = win;
      win = null;
      root.remove();
      try { (game.wman.getById?.(WIN_ID) || w).destroy(); } catch { /* už zatvorené */ }
    }
    if (fallback) fallback.hidden = true;
  }

  let gameRecipes = 0;
  function toggle(show = !isOpen()) {
    if (show && !gameRecipes) gameRecipes = mergeGameRecipes(game);
    if (show) { try { harvestSilver(); } catch { /* mapa ešte nie je načítaná */ } }
    if (show) {
      if (!isOpen()) openWindow();
      else if (win) { try { game.wman.getById(WIN_ID)?.bringToTop?.(); } catch { /* ignorovať */ } }
    } else {
      closeWindow();
    }
    openButton.setAttribute('aria-expanded', String(show));
    if (show) {
      setMessage(message.text, message.error);
      renderAll();
      autoTeam();
    }
  }

  function updatePlan(change) {
    const ch = character();
    if (!ch) return;
    const entries = loadPlan(ch);
    change(entries);
    savePlan(ch, entries.filter(([, qty]) => qty > 0));
  }

  openButton.addEventListener('click', () => toggle());
  $('refresh').addEventListener('click', refreshRates);
  $('category').addEventListener('change', renderSelects);
  $('profession').addEventListener('change', () => {
    GM_setValue('prof', $('profession').value);
    renderSelects();
  });
  const productList = $('product-list');
  const productSelect = $('product');
  const productPicker = $('product-picker');
  productList.addEventListener('beforetoggle', event => {
    if (event.newState !== 'open') return;
    const anchor = productPicker.getBoundingClientRect();
    const panel = root.getBoundingClientRect();
    const below = Math.min(panel.bottom, window.innerHeight) - anchor.bottom - 2;
    const above = anchor.top - Math.max(panel.top, 0) - 2;
    const desired = Math.min(176, productSelect.options.length * 23 + 2);
    const openBelow = below >= desired || below >= above;
    const height = Math.min(desired, Math.max(0, openBelow ? below : above));
    Object.assign(productList.style, {
      top: `${openBelow ? anchor.bottom + 2 : anchor.top - height - 2}px`,
      left: `${anchor.left}px`,
      width: `${anchor.width}px`,
      height: `${height}px`
    });
  });
  productList.addEventListener('toggle', event => {
    if (event.newState === 'open') productSelect.focus({ preventScroll: true });
  });
  productList.addEventListener('wheel', event => event.stopPropagation(), { passive: true });
  productSelect.addEventListener('change', updateProductPicker);
  productSelect.addEventListener('click', event => {
    if (event.target.tagName === 'OPTION') productList.hidePopover();
  });
  productSelect.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    productList.hidePopover();
    productPicker.focus();
  });
  window.addEventListener('resize', () => productList.hidePopover());
  $('plan-filter').addEventListener('change', renderResults);
  $('results').addEventListener('click', event => {
    const go = event.target.closest('[data-silver-go]');
    if (go) {
      const [x, y] = go.dataset.silverGo.split(',').map(Number);
      showOnMap(x, y);
      return;
    }
    const job = event.target.closest('[data-silver-job]');
    if (job) {
      const [id, x, y] = job.dataset.silverJob.split(',').map(Number);
      openJobWindow(id, x, y);
      return;
    }
    const button = event.target.closest('[data-plan-sort]');
    if (!button) return;
    const key = button.dataset.planSort;
    planSort = { key, direction: planSort.key === key ? -planSort.direction : -1 };
    const hadFocus = button === document.activeElement;
    renderResults();
    if (hadFocus) {
      skin();
      $('results').querySelector(`[data-plan-sort="${key}"]`)?.focus({ preventScroll: true });
    }
  });
  $('results').addEventListener('toggle', event => {
    if (event.target.id !== 'twc-silver') return;
    silverOpen = event.target.open;
    GM_setValue('silverOpen', silverOpen);
    skin();
  }, true);
  $('add').addEventListener('click', () => {
    const id = Number($('product').value);
    const qty = Math.max(1, Math.floor(Number($('qty').value) || 1));
    if (!id) return;
    updatePlan(entries => {
      const found = entries.find(([pid]) => pid === id);
      if (found) found[1] += qty;
      else entries.push([id, qty]);
    });
    renderPlan();
    renderResults();
  });
  $('plan').addEventListener('input', event => {
    const i = event.target.dataset?.qty;
    if (i === undefined) return;
    const qty = Math.floor(Number(event.target.value));
    if (!(qty >= 1)) return;
    updatePlan(entries => { if (entries[i]) entries[i][1] = qty; });
    renderResults();
  });
  $('plan').addEventListener('click', event => {
    const i = event.target.dataset?.remove;
    if (i === undefined) return;
    updatePlan(entries => { entries.splice(Number(i), 1); });
    renderPlan();
    renderResults();
  });
  $('team').addEventListener('beforetoggle', event => {
    if (event.target.id === 'twc-goal-list' && event.newState === 'open') placeGoalList(event.target);
  }, true);
  $('team').addEventListener('toggle', event => {
    if (event.target.id !== 'twc-goal-list' || event.newState !== 'open') return;
    const current = event.target.querySelector('[aria-selected="true"]');
    if (current) {
      event.target.scrollTop = current.offsetTop - (event.target.clientHeight - current.offsetHeight) / 2;
      current.focus({ preventScroll: true });
    }
  }, true);
  $('team').addEventListener('keydown', event => {
    const opt = event.target.closest?.('[data-goalpick]');
    if (!opt || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    event.preventDefault();
    event.stopPropagation();
    (event.key === 'ArrowDown' ? opt.nextElementSibling : opt.previousElementSibling)?.focus();
  });
  $('team').addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.dataset.silverGo) {
      const [x, y] = target.dataset.silverGo.split(',').map(Number);
      showOnMap(x, y);
      return;
    }
    if (target.dataset.goalpick) {
      goalItem = target.dataset.goalpick;
      $('goal-name').textContent = nameOf(goalItem);
      $('goal-list').querySelectorAll('[data-goalpick]')
        .forEach(o => o.setAttribute('aria-selected', String(o.dataset.goalpick === goalItem)));
      $('goal-list').hidePopover();
      goalFace();
      goalAnchor()?.focus({ preventScroll: true });
      return;
    }
    const action = target.dataset.team;
    const ch = character();
    if (action === 'connect') connectTeam();
    else if (action === 'sync') syncTeam();
    else if (action === 'goal' && ch) {
      const item = Number(goalItem);
      const target_ = Math.floor(Number($('goaltarget').value));
      if (item && target_ >= 1) {
        teamCall({ action: 'goal-add', goal: { item, target: target_, by: ch.name } }, t('goalAdded'));
      }
    } else if (target.dataset.goaldel) {
      const id = target.dataset.goaldel;
      const goal = loadTeam()?.goals.find(g => g.id === id);
      const count = cachedPledges().filter(p => p.goal === id).length;
      if (count && goal && !window.confirm(t('delGoalAsk')(nameOf(goal.item), count))) return;
      teamCall({ action: 'goal-del', id }, t('goalDeleted'));
    } else if (target.dataset.gview) {
      goalView.set(target.dataset.g, target.dataset.gview);
      renderTeam();
    } else if (target.dataset.tile) {
      openGive(target.dataset.g, Number(target.dataset.tile));
    } else if (target.dataset.compass) {
      // To isté, čo kompas pri položke na jarmoku: hra ukáže vhodnú prácu na minimape.
      try { game.MinimapWindow?.clickQuicklink?.(target.dataset.compass, 'inventory_changed'); } catch { /* minimapa nie je dostupná */ }
    } else if (target.dataset.town) {
      const home = game.Character?.homeTown;
      if (home) showOnMap(home.x, home.y);
    } else if (target.dataset.next) {
      const next = ordersOf(target.dataset.next, ch).find(p => Pledge.ready(p) >= p.qty);
      if (next) placeOrder(next);
    } else if (action === 'market-check') {
      checkMarket();
    } else if (target.dataset.pact && ch) {
      const p = cachedPledges().find(x => x.id === target.dataset.p);
      if (!p || ordering) return;
      const act = target.dataset.pact;
      if (act === 'order') placeOrder(p);
      else if (act === 'done') setPledgeState(ch, p, 'done');
      else if (act === 'back') setPledgeState(ch, p, 'open');
      else if (act === 'del' && (p.player === ch.id || window.confirm(t('releaseAsk')(p.name, pledgeText(p))))) {
        teamCall({ action: 'pledge-del', id: p.id }, outcomeText(t('pledgeGone')));
      }
    } else if (target.dataset.toplan && ch) {
      const id = Number(target.dataset.toplan);
      const qty = Number(target.dataset.missing);
      updatePlan(entries => {
        const found = entries.find(([pid]) => pid === id);
        if (found) found[1] = Math.max(found[1], qty);
        else entries.push([id, qty]);
      });
      setTeamMessage(t('addedToPlan'));
      renderTeam();
      renderPlan();
      renderResults();
    }
  });
  $('team').addEventListener('toggle', event => {
    const goalId = event.target.dataset?.goal;
    if (goalId === undefined) return;
    if (event.target.open) closedGoals.delete(goalId);
    else closedGoals.add(goalId);
    const known = new Set(teamGoals().map(g => g.id));
    GM_setValue(closedKey, [...closedGoals].filter(id => known.has(id)));
    skin();
    queueSync();
  }, true);
  $('team').addEventListener('change', event => {
    const key = event.target.dataset?.mset;
    if (!key) return;
    GM_setValue('market', { ...marketSet(), [key]: event.target.value });
  });
  for (const b of panelSel('[data-tab]')) {
    b.addEventListener('click', () => {
      tab = b.dataset.tab;
      GM_setValue('tab', tab);
      renderTabs();
      skin();
    });
  }
  for (const b of panelSel('[data-lang]')) {
    b.addEventListener('click', () => {
      lang = b.dataset.lang;
      GM_setValue('lang', lang);
      renderAll();
    });
  }
  // Písanie do polí kalkulačky nesmie spúšťať klávesové skratky hry.
  for (const el of [host, root]) {
    el.addEventListener('keydown', event => {
      if (event.key === 'Escape') toggle(false);
      event.stopPropagation();
    });
    el.addEventListener('keyup', event => event.stopPropagation());
    el.addEventListener('keypress', event => event.stopPropagation());
  }

  // Ikona ostáva vľavo od posilňovačov a prémia a posúva sa spolu s ich radom.
  function mountInBuffRow() {
    const buffRow = document.getElementById('buffbars');
    if (!buffRow) return false;
    host.setAttribute('data-hud', '');
    buffRow.prepend(host);
    installStyle();
    return true;
  }
  if (!mountInBuffRow()) {
    document.body.appendChild(host);
    const waitForBuffRow = new MutationObserver(() => {
      if (mountInBuffRow()) waitForBuffRow.disconnect();
    });
    waitForBuffRow.observe(document.body, { childList: true, subtree: true });
  }

  // Strieborné práce: čítanie pamäte hry každých 30 s (lokálne, bez požiadavky na herný server).
  setInterval(() => { try { silverTick(); } catch (e) { console.warn('TW kalkulačka: strieborné práce', e); } }, SILVER_POLL);

  GM_registerMenuCommand('Otvoriť remeselnú kalkulačku', () => toggle(true));
  GM_registerMenuCommand('Nastaviť tím (tímový kód)', () => { toggle(true); connectTeam(); });
  GM_registerMenuCommand('Vymazať uloženú nálezku tejto postavy', () => {
    const ch = character();
    if (!ch) return;
    if (!window.confirm(`Vymazať uloženú nálezku postavy ${ch.name}? Ďalšie obnovenie uloží novú.`)) return;
    GM_deleteValue(storeKey(ch));
    renderAll();
  });
})();
