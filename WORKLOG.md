# Munkanapló – önálló munka, 2026-12-18 délután

(Az összefoglalóhoz: mit csináltam, miközben a felhasználó úton volt.)

## Kész
1. **Mobil**: lehúzható alsó panel (kicsi / teljes), térkép a panel feletti részre igazít, találatra koppintva a panel lecsúszik.
2. **Pontosság**:
   - Hangulat mód: a csendes külvárosi „1 kávézó az erdőben” cellák lejjebb kerülnek (Barcelona Kávé+Zöld → Sant Pere/Ciutadella).
   - Ugyanaz a környéknév nem jelenik meg kétszer.
   - Velence: sestiere-nevek (fallback szigetekre/helységekre, minden jövőbeli városnál automatikus).
   - „Budapesten” (nem „Budapestben”).
3. **Megosztás**: a címsor (#…) mindig a teljes nézetet tartalmazza; 🔗 gomb másol / telefonon megosztó menü; „Link kimásolva! 🎉”.
4. **Városválasztó**: a még töltődő városok szürkén, „hamarosan” jelöléssel; percenként frissül, újratöltés nélkül.
5. **Pontossági teszt 3 új városon** (eval_more.py, sosem hangoltam rájuk): Párizs hit@3 0,81, Róma 0,69, Barcelona 0,94.
   Többvárosos hangolás (tune_multi.py) nem javított a félretett városokon → súlyok maradtak.
6. **Felkapott** 8 új városhoz forrásokkal: Párizs, Róma, Barcelona, Amszterdam, Prága, Lisszabon, Bécs, Isztambul
   (összesen 11 város, 41 hely). A 🔥 gomb csak ott látszik, ahol van lista. A heti frissítés ezeket is frissíti.

7. **Első látogatás**: 3 lépéses bevezető kártya (megosztott linkről érkezőknek nem jelenik meg).

## Folyamatban / következő
8. **Találatkártyák**: emojisor helyett rövid szöveges címkék („🍸 bárok · ⚡ nyüzsgés”) a Helyem és Hangulat módban is.
9. **Apróságok**: címkék a térképes buborékokban is; „Ilyen várost még nem ismerünk 🤷” üres keresésnél; nyilakkal + Enterrel is választható város.

## Állapot ~15:25
- 5 órás limit: 54% (16:50-kor nullázódik). Háttérletöltés: 22/90 város kész, Athén és Valletta a 2. körben újra.
- Minden változás böngészőben ellenőrizve, konzolhiba nélkül.
10. **Kiinduló helyek minden városhoz – javítva**: a történelmi szívet a látnivalók sűrűsége alapján keresi a központ körül,
    a többinél a város méretéhez igazítva bünteti a távoli/csendes helyeket → ismert nevek (Soho, Jordaan, Chueca, Lavapiés, Karaköy…).

## Következő ötletek (ha még van keret)
- Böngészőben megnézni egy nem-budapesti otthoni város új kiinduló helyeit (pl. #h=london&t=paris&m=spot).
- Angol (EN) nézet gyors átnézése az új szövegekkel.
- Limit ~90%-nál: összefoglaló a felhasználónak e napló alapján (magyarul), wrap_up.
- Megjegyzés: a háttérletöltés (build_all.py, log: data/build_all.log) magától fut tovább, caffeinate tartja ébren a gépet.
11. **🧭 Útvonal**: a kiválasztott találatkártyán link, ami a Google Térképen nyitja meg a helyet (csak koordinátát küld).
12. EN nézet átnézve; nyelv visszaállítva magyarra.

## Következő (folyt.)
- Felkapott 2. kör: Madrid, Koppenhága, Dublin, München, Milánó, Firenze, Velence, Krakkó (WebSearch standard, csak biztos helyű helyek, forrással; web/data/trending.json).
13. **Felkapott 2. kör**: Madrid, Dublin, Firenze hozzáadva (most 14 város, 46 hely). Koppenhága/Milánó/München: nem találtam biztos helyű, forrásolt helyet → kimaradt.
14. **🎲 Lepj meg!**: az úti cél választó tetején egy gomb, ami véletlen kész várost dob (nem az otthonit / a mostanit).
15. **Megosztási előnézet + ikon**: web/og.png (1200×630, a forrása pipeline/og/og.html), Open Graph / Twitter meta tagek, böngészőfül-ikon (web/icon.svg).
    Megjegyzés: élesítéskor az og:image-nek teljes URL kell (pl. https://…/og.png) – a közösségi oldalak a relatívat nem mindig fogadják el.
16. **Akadálymentesség**: térképi tűknek és felkapott-tűknek neve van („1. Shoreditch”), a találatkártyák Tabbal elérhetők és Enterrel/Szóközzel választhatók,
    a csere gomb neve „Városok cseréje”, jól látható fókuszkeret, a díszítő jelölők kikerültek a billentyűs sorrendből.
17. **Hibatűrés**: városadat-letöltés 3 próbálkozással; ha mégsem megy, kedves üzenet („Hoppá, ez most nem töltött be 🙈…”) és visszaáll az előző város;
    színes töltőcsík a lap tetején, amíg egy város töltődik.
18. **Oda-vissza próba** (pipeline/roundtrip.py): kézi címkék nélkül méri, hogy Budapest → X → Budapest visszatalál-e (1,5 km-en belül, top 3).
    25 városon átlag 0,73. Legjobb: Berlin, Milánó 1,00; London, Párizs, Róma, Edinburgh 0,94.
    Gyenge: Dubrovnik, Velence 0,12 (kicsi, kevés különböző környék – várható), Zágráb 0,25, Lisszabon 0,38, Firenze 0,44.
    Valószínű ok: kicsi kivágás (Lisszabon 602 cella vs Madrid 2245; a lisszaboni középpont a folyóparton van, a doboz fele víz).
    Javaslat: ezeknél nagyobb/eltolt doboz és újratöltés, miután a háttérletöltés végzett.
19. **Doboz-javítás ütemezve**: cities.py BOX_FIX (Lisszabon szárazföld felé tolva + nagyobb, Zágráb, Firenze nagyobb).
    A pipeline/rebuild_boxes.py a háttérben vár, amíg a nagy letöltés végez, aztán újratölti ezt a hármat (log: data/rebuild_boxes.log).
    Ha nem sikerül, visszarakja a régi adatot. Utána: `python pipeline/roundtrip.py` megmutatja, javult-e.
    Amikor ez is kész, az oda-vissza próba magától lefut az összes városra → data/roundtrip_after.txt
20. **„?” gomb – Hogyan működik?**: a nyelvváltó mellett; újranyitja a bevezetőt, plusz egy mondat a módszerről és az OpenStreetMap-adatokról. Escape-pel is bezárható.
21. **♡ Mentés erre az útra**: a kiválasztott kártyán „♡ Mentés” gomb; a mentett helyek 💛 jelölőként a térképen maradnak az adott városban
    (újratöltés és más kiinduló hely után is), a jelölő buborékjában útvonal-link és törlés. Csak a böngészőben tárolódik (localStorage).
    + a mentett helyek a megosztott linkben is utaznak (sv=…), a megnyitónál hozzáadódnak a saját listájához.
22. **Kezdőképernyőre tehető**: web app manifest + ikonok (192/512, Apple 180) → telefonon „Hozzáadás a kezdőképernyőhöz” után saját ikonnal, böngészősáv nélkül nyílik.
    (Offline gyorsítótárat szándékosan nem tettem bele, hogy ne ragadjon be régi adat.)
23. **Pótkör a letöltésre**: az Overpass szerverek sokszor 504-et adnak (Split, Sevilla, Athén, Valletta…). A lánc végén még egy teljes,
    folytatható kör fut a kimaradt városokra, aztán záró oda-vissza próba → data/roundtrip_final.txt. Sorrend: nagy letöltés → doboz-javítás → próba → pótkör → záró próba.
24. **Magyar ragozás javítva mind a 90 városra**: valódi magánhangzó-illeszkedés (Madridban, Párizsban, Dublinban, Tallinnban — eddig „-ben” volt),
    melléknév -e végű neveknél nyújtás nélkül (velencei, firenzei), többszavas nevek kötőjellel (San Marinó-i, Las Palmas-i),
    néma végű nevek kötőjellel (marseille-i, Bordeaux-ban, Edinburgh-ban), Athénban, és Nice → Nizza.
    + névelő: „Az edinburgh-i / Az oslói / Az amszterdami…” (eddig „A”).
25. **Mobil**: kártya kiválasztásakor a lista odagörget, hogy az Útvonal/Mentés sor ne vágódjon le.
26. **Pontosság javítva – nyüzsgés súlya 1,5 → 4,5** (similarity.py, meta.json frissítve):
    5 kézzel címkézett városon MRR 0,683 → 0,706, hit@3 0,835 → 0,872 (Róma hit@3 0,69 → 0,88), egyik sem romlott;
    oda-vissza próba 10 városon 0,51 → 0,57 (Madrid 1,00, Firenze 0,62, Lisszabon 0,50). 6-os súlyt is mértem: hit@3 visszaesett → 4,5 maradt.
    Példa: Gozsdu → Dubrovnik: eddig egy csendes lakónegyed (Dubrava) volt az 1., most az óváros (Grad) is a top 2-ben.
    + _ctx (tágabb környék) szorzót is mértem 0,6 / 1,0 / 1,5 értékkel: az 1,0 a legjobb a címkézett városokon → marad.
27. **Kis városok**: a találatok közti minimális távolság a város méretéhez igazodik (Dubrovnik ~0,65 km, nagyvárosok 1,2 km) → Dubrovnikban mind az 5 találat élénk környék lett, London változatlan.
28. **Felkapott**: Edinburgh hozzáadva (Heart of Midlothian, Advocates Close) → 15 város, 48 hely. Stockholmra nem találtam forrásolt, friss listát → kimaradt.
    + a 🔥 Felkapott gomb is kapott nevet a képernyőolvasóknak.

## Állapot a zárásnál (15:37)
- 5 órás limit ~77%. Kész városok: 28/90 (+ Budapest, London, Berlin). Elbukott, újrapróbálásra vár: Athén, Valletta, Split, Sevilla.
- Háttérben futó lánc: nagy letöltés → doboz-javítás (Lisszabon, Zágráb, Firenze) → oda-vissza próba → pótkör → záró próba (data/roundtrip_final.txt).

## Dec 18 este – kis városok javítása

29. **Pontosabb jellemzők kis városokra** (`pipeline/compute.py`). Két keverés került be:
    - **Nyüzsgés:** a városon belüli rangsor fele-fele arányban keveredik egy abszolút sűrűségskálával (`ABS_MIX=0.5`). Velencében így minden sikátor élénknek számít, ahogy a valóságban is.
    - **Kategóriák** (bár, kávézó…): a városon belüli rangsor helyett 70%-ban egy rögzített skála dönt (`CAT_MIX=0.7`). Egy 150 cellás városban a rangsor a zajt is 0–1-re húzta szét.
    - Mellette: az azonos értékek átlagos rangot kapnak, és ha egy kategória teljesen hiányzik a városból, az már nem okoz hibát.
    - Mérés mind a 90 városon, 12 változatból választva:

      | | előtte | utána |
      |---|---|---|
      | kézzel ellenőrzött hit@3 | 0,872 | 0,910 |
      | MRR | 0,706 | 0,753 |
      | visszatalálási átlag | 0,70 | 0,73 |
      | 0,5 alatti városok | 16 | 7 |

    - Városonként: Zágráb 0,25 → 0,75, Velence 0,12 → 0,69, Palma 0,31 → 0,75, Split 0,19 → 0,50, Lisszabon 0,88.
    - A „ritka kategória = hiányzik” ötletet is kipróbáltam (3-as és 8-as küszöb), de rontott, ezért kikapcsoltam.
30. **A kis városok plafonja.** Kiszámoltam, mennyi a legjobb elérhető visszatalálás. Andorrában 0,31, San Marinóban 0,25: egyszerűen nincs bennük 16 különböző jellegű környék. Ezért **🏘️ „Kis város” jelzés** került a találatok alá, ha a városnak 200-nál kevesebb cellája van.
31. **Görög és cirill nevek latin betűvel.** Athénban 188 névből 139 görög betűs volt, és Ohrid, Kijev, Szófia, Szaloniki is érintett. Most így jelennek meg: „Krst Džamija”, „Agios Dimitrios”, „Novyy Lviv”. A szerb és macedón nevek a saját latin ábécéjüket kapják.
32. **Zágráb:** az új határral az adatszerver kétszer is 504-es hibát adott, ezért a régi határ maradt. Az új számítással így is 0,75.

Biztonsági mentés a régi adatokról: `data/_backup_2124/`. Az eredmények: `data/roundtrip_v2.txt`.

## Dec 22 – felkapott helyek, 3. kör

33. **Felkapott**: 14 új város, 16 hely (Porto, Velence, Bukarest, Rotterdam, Pozsony, Palermo, Reykjavík, Milánó, Zürich, Hamburg, Manchester, Brugge, Helsinki, München) → összesen 29 város, 64 hely.
    Kimaradt, mert nem volt elég jó forrás: Koppenhága, Stockholm, Varsó, Nápoly, Athén. Krakkóban a színes lépcső a források szerint megkopott; Marseille-ben Les Goudes kívül esik a város határán.

## Dec 22 – üzleti funkciók (külön ágon, nem élesítve)

34. **Szállás- és programgombok** a találati kártyán (Booking.com, GetYourGuide). Egyelőre sima linkek, jutalék nélkül; a partnerlinkek helye a `web/config.js`.
35. **👍/👎 a találatokon**: a böngészőben tárolódik. A GoatCounter-kód beállítása után név szerint, koordináta nélkül számolódik is.
36. **Ikerkártya**: a találat képként letölthető vagy megosztható (1080×1350).
37. **Rólunk oldal** (magyar, angol): működés, bevétel, adatkezelés.
38. **Híres ikrek**: 12 ismert környék oldala két nyelven, oldaltérképpel. A párokat kézzel válogattam az öt legjobb találatból, mind a 69 link ugyanazt mutatja az alkalmazásban.

## Dec 22 – új arculat hatás alapján (még nem éles)

39. **A panel maga a tükör**: felül koralszínben az otthon és a választásaid, alul ibolyában az ikerhelyek, középen a gombostű és a tükörképe.
    - **Szín**: minden színnek egy jelentése van. A régi öt rangszín kikerült; az első találat tömör, a többi visszafogott. A piros hőtérkép ibolya lett, mert a piros veszélyt is jelenthet, a kék a víz, a zöld a park.
    - **Olvashatóság**: a régi feliratok kontrasztja 1,6–3,5 volt, az újaké legalább 5,3 (elvárás: 4,5).
    - **Mozgás**: kikerültek a végtelenített animációk; a tükörkép új találatnál egyszer kihajlik.
    - **Elrendezés**: gépen az első találat nyitva van; a „Szállások itt” a fő gomb, a többi halkabb.
    - **Betű**: Gabarito + Figtree. **Ikonok**: a gombokon egységes vonalas ikonok, az emojik a tartalomban maradtak.
    - Az üdvözlő ablak valódi ikerpárt mutat. Új ikon, megosztási kép és ikerkártya-színek.

## Dec 22 – egy név: CityMirror (még nem éles)

40. **Névváltás**: A tulajdonos döntése szerint magyarul is CityMirror az oldal neve. Átírva az alkalmazásban, a Rólunk oldalon, a Híres ikrek lapjain, a megosztási képen és a telefonos ikon nevében. A repó és a jelenlegi cím a domain megvételéig marad.

## Dec 22 – határozottabb, mégis alakítható ajánlás (próba, nem éles)

41. **Egy ajánlás öt egyforma találat helyett**, hat úti célnál (Budapest, London, Berlin, Párizs, Róma, Barcelona). A kód: `web/guide.js`.
    - **Fő ajánlás**: megmondja, miben hasonlít az otthoni helyre, és miben más.
    - **Két másik irány** ugyanarra a kérdésre, például nyugisabb és kevésbé turistás. Gombbal bármelyik fő ajánlássá tehető, a link is megőrzi. Csak olyan irány látszik, amelyre van elég jó találat.
    - **Kezdőpontok**: két-három név szerinti hely. Az utcáknál megszámolt helyek állnak („12 bár nagyjából 400 méteren”), a látnivalók ismertségét az OSM-fordítások száma becsli. Forrás: `pipeline/starts.py`.
    - **Olcsóbb irány nincs**, mert környékenkénti áradatunk nincs.
    - A korábbi öt találat többi tagja a „Mutass még hasonlókat” gomb alatt van, a Híres ikrek linkjei ezért ott is mutathatnak rá.
42. **Konkrétabb térkép**: az ajánlásnál a térkép a sétára nyílik. Legfeljebb négy számozott, névvel ellátott megálló látszik, a megszámolt utcaszakasz kiemelve, a sorrend pontozott vonallal. A valódi gyalogos útvonalat egy gomb nyitja meg a Google Térképen. A környékek betűt kaptak (A, B, C), a színes folt háttérbe került.
    - Az utcáknál három hely neve is látszik: a szakasz közepéhez legközelebbiek, nem válogatás.
43. **Fotók a megállókhoz** a Wikimedia Commonsból (`pipeline/photos.py`), csak üzleti célra is használható licenccel, a szerző és a licenc feltüntetésével. Képlista: Berlin 268, Párizs 205, London 171, Barcelona 153, Róma 85, Budapest 76 hely. A lekérdezés a repó címét adja meg kapcsolatként.
    - A képtár a felhős gépről a tömeges képletöltést így is visszautasítja, ezért a képek többségét még senki nem nézte át. A fájlnév alapján nem odaillőket (festmény, tüntetés, személy, archív kép) a `pipeline/photos_skip.json` zárja ki. Élesítés előtt át kell nézni őket.
44. **Hiba javítva**: beágyazott keretben (`about:srcdoc`, így nyílik meg a próbafájl a Claude felületén) a böngésző nem engedi a cím módosítását, ezért a `writeHash()` hibát dobott. Most csendben kihagyja; a rendes oldalon a cím továbbra is frissül.

## Dec 23 – Napi séta (a hat próbavárosban, nem éles)

45. **Napi séta**: a mentett helyekből legfeljebb 5 pontos séta, sorrenddel, távolsággal, gyaloglási és nézelődős idővel. Kód: `web/day.js` (felület), `web/walk.js` (számítás, tesztekkel).
    - Az ajánlott utcákat és látnivalókat is el lehet menteni. A mentett környék helyett a közelében lévő legjobb látnivaló lesz a megálló, és másikra cserélhető.
    - Választható körséta és saját kiindulópont; ez utóbbi nem kerül a megosztott linkbe.
    - Az utcákat követő vonalat a Geoapify adja majd. A kulcs szándékosan nincs a repóban, nélküle pontozott vonal és becslés látszik. Helyben, kulccsal mind a hat városban kipróbálva: a vonal a megállókat 30 méteren belül éri el.
    - Más megosztott sétája nem nyúl a saját mentésekhez, gombbal vehető át.

## Dec 23 – Prémium kinézet (nem éles)

46. **Az egész oldal új kinézetet kapott**, mert a tulajdonos szerint a régi nem volt elég szép és prémium. A korall és az ibolya maradt, de csak hangsúlynak.
    - **Felületek**: fehér és halványszürke panel, finom árnyékok; eltűntek a barack- és levendulaszínű hátterek, a színes keretek és a sárga gomb.
    - **Ikonok**: sehol nincs többé emoji, mindent egységes vonalas ikon jelöl (Lucide). A zászlók kerek képek, mert a Windows a zászlóemojit két betűként mutatja.
    - **Betű**: Bricolage Grotesque és Instrument Sans, a saját oldalunkról töltve, így a betűszolgáltató nem kap adatot a látogatóról.
    - **Ajánlás**: a hely neve és az egyezés felül, alatta a fotó a kártya teljes szélességében, a megállókat pontozott vonal fűzi össze.
    - **Napi séta**: táv, gyaloglás és teljes idő egy sorban; a megállók műveletei kis ikongombok (súgószöveggel és felolvasható névvel).
    - **Térkép**: halványabb alap, egy név helyenként (latin betűvel), vékonyabb útvonal, és hely a megállók nevének, hogy ne takarja ki őket a panel.
    - **Mobil**: a panel kicsit magasabbra nyílik, így az ajánlás eleje is látszik.
    - A megosztható kártya, az `og.png`, a bemutatkozó oldal és az ikeroldalak ugyanezt a kinézetet kapták.
    - Ellenőrizve: 28 teszt, a Napi séta teljes böngészős próbája, 320, 375 és 1280 képpontos szélesség kilógó elem nélkül, a szövegszínek kontrasztja legalább 4,5:1.

## Dec 24 – Látnivalók mind a 90 városhoz, élesítés

47. **A Napi séta mind a 90 városban elérhető.** Eddig csak a hat próbavárosnak volt látnivalólistája (`web/data/starts/`). A fő ajánlás (`CONFIG.guided`) továbbra is a hat városban működik.
    - **Hiba javítva**: a gyűjtés kihagyta a templomokat és a középületeket, ezért hiányzott például az Országház, a Notre-Dame és a Sagrada Família.
    - Az állatkerti kifutók kikerültek, maga az állatkert maradt. A tévesen bekerült helyeket a `pipeline/starts_skip.json` zárja ki.
    - Városonként csak a legismertebb neveket néztük át. Kevés a látnivaló: Podgorica (3), Andorra la Vella (6), Vaduz (10).
48. **Élesítve** a tulajdonos kérésére: a Napi séta, az új kinézet és a javított Felkapott lista.
    - A fotók ki vannak kapcsolva (`CONFIG.photos`), amíg valaki át nem nézi őket.
    - Útvonaltervező kulcs nincs beállítva, ezért a séta vonala pontozott, a távolság becsült.
    - A Felkapott listán a rosszul elhelyezett pontok és a téves állítások javítva, forrással.

## Dec 24 – Saját tematika: két város, egy vízpart (előnézetben, nem éles)

48. **Az oldal rajzolt világot kapott**, mert a tulajdonos szerint a fehér változat nem volt elég játékos és vonzó. A név és a működés adta az ötletet: fent, a parton az otthonod áll esti fényben, alatta a vízben az úti célod tükröződik.
    - Mind a 90 városnak saját városképe van a jellegzetes épületeivel (`web/scene.js`). Nem képfájlok, hanem közös építőelemekből rajzolódnak, ezért gyorsan töltenek, és új városhoz egy sor elég.
    - Városváltáskor az épületek kiemelkednek a vízvonalból. A „Lepj meg!” gomb egy kavicsot dob a vízbe, és egy véletlen város jelenik meg benne. Mozgás csak kattintásra van, csökkentett mozgásnál elmarad.
    - Ugyanez a rajz van az üdvözlő kártyán, a Városmatch találatain, a megosztható ikerkártyán, a Rólunk és a Híres ikrek oldalon, valamint a linkek előnézeti képén.

49. **Új színek és a hatszögek helyett házikók** (Andris kérése, dec. 24., nem éles):
    - Fő szín a mélykék, mellette naplemente-narancs (otthon) és sárga (csak a „Lepj meg!” gombon). Indoklás: a kék a legkedveltebb szín a YouGov tíz országos felmérésében; a Booking.com, az Expedia és a GetYourGuide is sötét- vagy élénkkékre épít sárga vagy narancs kiemeléssel; a gombnál nem maga a szín számít, hanem hogy elüt-e a környezetétől (CXL). A kék és a bizalom kapcsolatára csak gyenge bizonyíték van (Broeder–Snijder 2019).
    - A térkép a cellákat többé nem rajzolja ki (`web/match.js`). A helyükön a város stílusában rajzolt házikók állnak napos folton, minél jobb az egyezés, annál magasabbak. Andris ezt választotta három változat közül (a másik kettő: napfoltok, vízgyűrűk; a kódjuk kikerült). Utcaszinten a házak eltűnnek, hogy a séta olvasható maradjon.
    - **Hiba javítva**: az „A - B” alakú görög nevek (például egy athéni negyed) hibát dobtak a latin betűs átírásnál, és ilyenkor nem jelent meg a találati lista. Ez az élő oldalon is benne van.

50. **A rajzok passzolnak a helyhez** (Andris kérése, dec. 24.): a házikók mellé kávéscsésze, koktél, hangjegy (klubok), tányér, stand, múzeum, vár, fényképezőgép, paletta, bevásárlótáska, park és hajó került.
    - Távolról a rajz azt mutatja, miben erős a környék; ház csak ott van, ahol egyszerűen nyüzsgés van. A szomszédok lehetőleg mást mutatnak, Hangulat módban a választott hangulat rajza kap előnyt.
    - Nagyításkor korábban minden eltűnt. Most 14-es nagyítástól a rajzok valódi utcákra és látnivalókra kerülnek (`data/starts`), rámutatva vagy koppintva a név és a darabszám is látszik. A séta megállóit nem takarják.

## Dec 24 – látogatottságmérés

- A GoatCounter bekötve (`web/config.js`). Süti nélkül számolja a látogatásokat és a gombnyomásokat; a Rólunk oldal szövege magától átvált.

## Dec 24 – Útiterv: az oldal kész tervet ad (előnézetben, nem éles)

51. **Az oldal mostantól egy utazási kérdésre válaszol.** Andris szerint nem volt elképzelhető, hogy valaki ténylegesen használja. Az elemzés szerint azért, mert egy érdekességet mutatott (melyik környék hasonlít az otthonira), nem tervet: 90 városból 84-ben csak környéknév és százalék jött ki.
    - Az új első fül az **Útiterv**: város, napok száma, dátum és érdeklődés után minden napra bejárható terv készül, étkezési utcákkal, előre foglalandó jegyekkel és szállásjavaslattal. A megállók cserélhetők és törölhetők, a terv linkként megosztható és nyomtatható.
    - 20 városban a kézzel ellenőrzött 305 látnivaló adja a tervet, forrással. A többiben OpenStreetMap-adat, ezt az oldal ki is írja.
    - Városonként magyar és angol háromnapos tervoldal is készült a keresőknek, csak az ellenőrzött 20 városhoz.
52. **Hiba javítva**: a Hangulat mód félreeső helyekre küldött (Berlinben a Történelem egy 5,4 km-re lévő lakónegyedbe, Rómában a Kávé + Zöld 7,4 km-re). A pontszám városon belüli sorrend volt, és nem számított, talál-e ott a látogató bármit. Most ez is beleszámít.
    - 15 városból kikerültek a tévesen híresnek jelölt helyek (`pipeline/starts_skip.json`).
    - Az ajánlás minden városban megjelenik, ahol van látnivalólista, nem csak a hat próbavárosban.
    - Ellenőrizve: 48 teszt, mind a 89 úti cél Budapestről, böngészőben asztali és 320 képpontos nézetben. Valódi telefonon még nem.

## Dec 24 – Fotók a látnivalókhoz (előnézetben, nem éles)

53. **Látszanak a látnivalók** (Andris kérése, dec. 24.). A nap terve nagy képekkel nyílik, minden megállónál és a térképen is kis kép van, koppintásra kinagyítható. A városonkénti tervoldalakra is felkerültek.
    - A képek a Wikimedia Commonsból valók, üzleti célra is használható engedéllyel, mindig szerzővel és licenccel. Saját másolatot tárolunk (`web/photos`), így a látogatóról semmi nem jut a Wikimediához.
    - Csak olyan kép kerül ki, amit Claude egyenként megnézett. A képtár lassan enged letölteni, ezért a képek részletekben kerülnek fel; ahol még nincs, ott az eddigi ikon látszik.
    - Este óta a 305 ellenőrzött látnivalóból 290-nek van képe. Hiányzik 15, köztük a krakkói Mária-templom és a koppenhágai Kis hableány: ezekhez nem volt használható, szabad kép. A többi 70 városnak még nincs képe.

## Dec 25 – Képes kártya a térképen (előnézetben, nem éles)

54. **A látnivalóknak kártyájuk van a térképen** (Andris kérése, dec. 25.). Kattintásra kis kártya nyílik fotóval, egy-két mondattal, a látogatás idejével és a jegyvásárlási tudnivalóval; menteni és a Google Térképen megnyitni is lehet (`web/sight.js`).
    - Gépen a hely fölött jelenik meg, telefonon alulról csúszik fel. Bármelyik ismert látnivalóra működik, nem csak a terv megállóira.
    - A 20 ellenőrzött városban a saját leírásunk látszik, máshol a Wikidata rövid leírása a mi magyar fordításunkkal (`pipeline/notes.py`, `pipeline/notes_hu.json`, kb. 1770 hely). Ahol ilyen sincs, ott a hely fajtája.

Élesítve 2026-12-25-én, a tulajdonos kérésére (PR 7).
