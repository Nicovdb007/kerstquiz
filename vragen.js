/* =====================================================================
   KERSTQUIZ 2026 · LES ARCS  —  alle vragen staan in dit bestand
   ---------------------------------------------------------------------
   Soorten vragen (type):
     titel     : tussenscherm (rondetitel), geen antwoorden
     open      : vrij tekstantwoord. 'antwoord' + eventueel 'ook' (andere
                 goede schrijfwijzen) of 'bevat' (woord dat erin moet staan).
                 Kleine tikfouten worden automatisch goedgekeurd.
     meer      : meerdere invulvakken (bv. 5 logo's). 'antwoorden' = lijst,
                 per vak een lijst goede schrijfwijzen. 1 punt per vak.
     keuze     : meerkeuze. 'opties' + 'juist' (0 = eerste optie).
     getal     : schatvraag. Wie het dichtst zit krijgt 'punten' (standaard 2),
                 de tweede dichtste 1 punt.
     volgorde  : rangschikken. 'items' in de JUISTE volgorde; de spelers
                 krijgen ze door elkaar. 1 punt per juiste plaats.
     lift      : doe-opdracht: hoofden zo snel mogelijk in de zetellift slepen (snelste wint)
     intro     : quizmaster voorstellen met vuurwerk ('foto' = hoofd)
     hockey    : doe-opdracht: hoofden als puck in het doel vegen, langs de keeper (snelste wint)
     collage   : openingsscherm met 2 tot 4 foto's ('fotos'), geen antwoorden
     slot      : eindstand met podium

   Foto toevoegen: zet het bestand in de map 'fotos' en vul 'foto' in.
   Fotoeffect bij een vraag (alleen op het tv-scherm, bij 'Toon antwoord' is de foto volledig):
     effect: "zoom"   (start ingezoomd en zoomt traag uit; focus: "x% y%" = waar het begint, zoom: 4)
     effect: "wazig"  (start wazig en wordt langzaam scherp)
     effect: "puzzel" (puzzelstukjes vallen één voor één weg)
     effect: "spot"   (een spot zoekt over de foto en wordt groter)
     duur: 30         (aantal seconden van het effect)
   Achtergrondfoto: 'achtergrond' bij een rondetitel geldt voor alle vragen van die ronde;
   bij een vraag zelf geldt hij enkel voor die vraag.
   'todo: true' = nog in te vullen door de quizmaster (je ziet een waarschuwing
   in het quizmasterpaneel tot je het weghaalt).
   Als quizmaster kun je achteraf altijd punten bijgeven of aftrekken.
   ===================================================================== */

window.QUIZ = {
  titel: "Kerstquiz 2026",
  ondertitel: "Les Arcs",
  sfeerfoto: "fotos/gala-ski.jpg",
  // spelers: naam (eerste woord, kleine letters) -> hoofdje
  spelers: { ann: "fotos/speler-ann.png", elias: "fotos/speler-elias.png", kato: "fotos/speler-kato.png", illya: "fotos/speler-illya.png", ilya: "fotos/speler-illya.png",
    renate: "fotos/speler-renate.png", arne: "fotos/speler-arne.png", andrea: "fotos/speler-andrea.png", senne: "fotos/speler-senne.png", laura: "fotos/speler-laura.png" },
  // echte landschapsfoto's als achtergrond van het tv-scherm (wisselen per scherm)
  achtergronden: ["fotos/landschap-hotel.jpg", "fotos/landschap-arc1800.jpg"],
  // diavoorstelling in de wachtkamer (wisselt om de 8 seconden)
  standfoto: "fotos/kerst-boom.jpg",     // achtergrond van de tussenstand
  eindfoto: "fotos/kerst-pakjes.jpg",    // achtergrond van de eindstand en het podium
  diashow: ["fotos/gala-ski.jpg", "fotos/kerst-dorp.jpg", "fotos/familie-paquet.jpg", "fotos/kerst-raam.jpg", "fotos/familie-segers.jpg", "fotos/gala-parijs.jpg", "fotos/gala-paleis.jpg", "fotos/gala-dubai.jpg",
            "fotos/gala-everest.jpg", "fotos/gala-india.jpg", "fotos/Ann 1.jpeg", "fotos/Elias 2.jpeg",
            "fotos/la-2025-lesarcs.jpg", "fotos/la-2012-ski-1.jpg", "fotos/la-2025-terras.jpg", "fotos/la-2012-ski-2.jpg",
            "fotos/la-2025-piste.jpg", "fotos/la-2012-bergen.jpg", "fotos/la-2025-avond.jpg",
            "fotos/la-2012-stoeltjeslift.jpg", "fotos/Illya 1.jpeg"],   // bv. "fotos/opening.jpg": achtergrond van de wachtkamer, rondetitels en eindstand
                   // per rondetitel kan je ook een eigen foto zetten met foto: "fotos/..."
  vragen: [

    /* ---------- QUIZMASTER ---------- */
    { id: "qm", type: "intro", titel: "Nico", sub: "Uw quizmaster voor vanavond", extra: "Kapitein van de Kerstquiz · Les Arcs 2026",
      foto: "fotos/kapitein-nico.jpg" },

    /* ---------- OPENING ---------- */
    { id: "c1", type: "collage", titel: "De rode loper ligt klaar", sub: "Onze sterren zijn gearriveerd",
      fotos: ["fotos/gala-parijs.jpg", "fotos/gala-paleis.jpg", "fotos/gala-dubai.jpg"] },
    { id: "c2", type: "collage", titel: "Een avond vol avontuur", sub: "Van de Everest tot Les Arcs",
      fotos: ["fotos/gala-everest.jpg", "fotos/gala-india.jpg", "fotos/gala-ski.jpg"] },
    { id: "c3", type: "collage", titel: "Les Arcs, toen en nu", sub: "Een weerzien met oude bekenden",
      fotos: ["fotos/la-2012-ski-1.jpg", "fotos/la-2012-ski-2.jpg", "fotos/la-2025-lesarcs.jpg", "fotos/la-2025-terras.jpg"] },

    /* ---------- OVERZICHT EN AFSPRAKEN ---------- */
    { id: "info1", type: "info", titel: "Zo verloopt de quiz", sub: "Kerstquiz 2026 · Les Arcs", achtergrond: "fotos/kerst-dorp.jpg",
      punten: [["10", "10 rondes met telkens 5 vragen, met een muziekronde als afsluiter"],
               ["?", "Tussendoorvragen tussen de rondes, vaak met foto's van onszelf"],
               ["🎿", "Doe-opdrachten: hoofden stapelen in de zetellift, ijshockey en skibotten gooien. De snelsten krijgen 3, 2 en 1 punt"],
               ["★", "Tussendoor een tussenstand, op het einde het podium. Wie wordt de Master?"]] },
    { id: "info2", type: "info", titel: "Afspraken", sub: "Even goed luisteren", achtergrond: "fotos/kerst-raam.jpg",
      punten: [["⚖", "Bij discussie over het juiste antwoord: Quizassistent Claude heeft altijd het laatste woord"],
               ["📱", "Iedereen voert zijn eigen antwoorden in op zijn gsm"],
               ["🙈", "Niet spieken"],
               ["🚫", "Geen opzoekwerk op internet"],
               ["♥", "Deelnemen is belangrijker dan winnen"]] },

    /* ---------- OPWARMER (voorbeeld fotoeffect) ---------- */
    { id: "t0", type: "open", label: "Opwarmer",
      vraag: "Van welk merk zijn de skibotten op de foto?",
      foto: "fotos/tussen-skibotten.jpg", effect: "zoom", zoom: 3, duur: 30,
      achtergrond: "fotos/tussen-skibotten.jpg",
      antwoord: "Salomon", bevat: ["salomon"] },

    /* ---------- ONS HOTEL ---------- */
    { id: "hotel", type: "open", label: "Opwarmer 2",
      vraag: "Op deze foto staat ergens een hotel met aparte chalets. Hoe heet dat hotel?",
      foto: "fotos/landschap-hotel.jpg", effect: "zoom", focus: "80% 60%", zoom: 1.6, heel: true, duur: 25,
      antwoord: "L'Aiguille Grive", ook: ["Aiguille Grive", "Chalets Hôtel Aiguille Grive", "Les Chalets de l'Aiguille Grive"], bevat: ["grive"],
      uitleg: "L'Aiguille Grive Chalets Hôtel in Arc 1800 (Charmettoger), genoemd naar de top Aiguille Grive (2732 m)." },

    /* ---------- TUSSENDOORVRAAG 1 ---------- */
    { id: "t1", type: "open", label: "Tussendoorvraag 1",
      vraag: "Wie is de man rechts op de foto?",
      foto: "fotos/tussen-kums.jpg",
      antwoord: "Sven Kums", ook: ["Kums"], bevat: ["kums"] },

    /* ---------- RONDE 1 ---------- */
    { id: "r1", type: "titel", achtergrond: "fotos/gala-parijs.jpg", titel: "Ronde 1", sub: "5 vragen en 1 rode draad" },
    { id: "r1q1", type: "open",
      vraag: "We zoeken een Duitse ingenieur. In 1893 kreeg hij een patent op een motor zonder bougie, die vandaag nog altijd zijn naam draagt. Weet je ook zijn voornaam?",
      antwoord: "Rudolf Diesel", ook: ["Diesel", "Rudolph Diesel"], bevat: ["diesel"] },
    { id: "r1q2", type: "open",
      vraag: "Hij is de Romeinse god van de liefde, meestal afgebeeld als een gevleugeld jongetje met pijl en boog. Bij de Grieken heette hij Eros.",
      antwoord: "Cupido", ook: ["Cupid", "Amor"], bevat: ["cupid"] },
    { id: "r1q3", type: "open",
      vraag: "Een hemellichaam van ijs en stof dat dicht bij de zon een lange, lichtende staart krijgt. De bekendste, Halley, komt ongeveer om de 76 jaar langs.",
      antwoord: "Komeet", ook: ["Comet", "Komeet Halley", "Kometen"], bevat: ["comet", "komeet"] },
    { id: "r1q4", type: "open",
      vraag: "Vul de titel aan van deze hit van Tina Turner uit 1984: 'Private …'",
      antwoord: "Dancer", ook: ["Private Dancer"],
      uitleg: "Het werd geschreven door Mark Knopfler, de frontman van Dire Straits." },
    { id: "r1q5", type: "open",
      vraag: "Wat hoor je vaak enkele seconden nadat je een bliksemschicht hebt gezien?",
      antwoord: "Donder", ook: ["De donder", "Thunder", "Gedonder"] },
    { id: "r1rd", type: "open", label: "Ronde 1 · rode draad", punten: 2,
      vraag: "Wat is de rode draad in de vorige 5 antwoorden?",
      antwoord: "Rendieren van de Kerstman", bevat: ["rendier"],
      uitleg: "Rudolph, Cupid, Comet, Dancer en Donder trekken de slee van de Kerstman. De rest van de bende: Dasher, Prancer, Vixen en Blitzen." },

    /* ---------- TUSSENDOORVRAAG 2 ---------- */
    { id: "t2", type: "keuze", label: "Tussendoorvraag 2",
      vraag: "Je ziet hier een pet van Belgacom. Vandaag versturen we via Proximus dagelijks berichtjes met onze smartphone. Maar in 1992 werd het allereerste sms-bericht ter wereld verstuurd via het Britse Vodafone-netwerk. Welke tekst stond in dat bericht?",
      foto: "fotos/tussen-proximus.jpg",
      opties: ["Hello World", "Happy New Year", "Merry Christmas", "Can you hear me?"], juist: 2,
      uitleg: "Belgacom is de telecomvoorloper van Proximus. Deze eerste sms ging niet via Belgacom, maar via Vodafone en werd op 3 december 1992 verstuurd van een computer naar een mobiele telefoon." },

    /* ---------- RONDE 2 ---------- */
    { id: "r2", type: "titel", achtergrond: "fotos/gala-paleis.jpg", titel: "Ronde 2", sub: "5 vragen en 1 rode draad" },
    { id: "r2q1", type: "open",
      vraag: "Hoeveel meter lopen de vier atleten van een 4×400 meter-aflossing samen?",
      antwoord: "1600",
      uitleg: "Het wereldrecord bij de mannen werd in 1993 gelopen door Andrew Valmon, Quincy Watts, Butch Reynolds en Michael Johnson, in 2:54,29. Het record bij de vrouwen dateert van 1988." },
    { id: "r2q2", type: "open",
      vraag: "In welk jaar vond de Italiaanse natuurkundige Alessandro Volta de eerste elektrische batterij uit, ook wel de zuil van Volta genoemd?",
      antwoord: "1800",
      uitleg: "Deze batterij bestond uit afwisselend gestapelde schijfjes van zink en koper, gescheiden door in zoutwater gedrenkt karton. Het was de eerste betrouwbare bron van een continue elektrische stroom." },
    { id: "r2q3", type: "open",
      vraag: "In welk jaar werd het allereerste wereldkampioenschap Formule 1 verreden?",
      antwoord: "1950",
      uitleg: "De eerste Grand Prix werd gereden op 13 mei 1950 op het circuit van Silverstone (Groot-Brittannië)." },
    { id: "r2q4", type: "open",
      vraag: "In welk jaar zou de 'millenniumbug' computers de datum verkeerd laten lezen?",
      antwoord: "2000",
      uitleg: "De millenniumbug, ook bekend als het Y2K-probleem, dreigde bij de overgang van 31 december 1999 naar 1 januari 2000. Computers zouden het jaar 2000 kunnen lezen als 1900, met mogelijk ernstige gevolgen voor banken, elektriciteitscentrales, ziekenhuizen, luchtverkeer en overheidsdiensten." },
    { id: "r2q5", type: "open",
      vraag: "In welk Frans stadje in de Tarentaise stoppen de skitreinen (TGV en Eurostar)?",
      antwoord: "Bourg-Saint-Maurice", ook: ["Bourg Saint Maurice", "Bourg St Maurice", "Bourg-St-Maurice"],
      uitleg: "Van Bourg-Saint-Maurice brengt een kabeltrein je in 7 minuten naar de pistes." },
    { id: "r2rd", type: "open", label: "Ronde 2 · rode draad", punten: 2,
      vraag: "Wat is de rode draad in de vorige 5 antwoorden?",
      antwoord: "Les Arcs", bevat: ["arc"],
      uitleg: "Arc 1600, Arc 1800, Arc 1950, Arc 2000 en Bourg-Saint-Maurice: allemaal Les Arcs." },

    /* ---------- TUSSENDOORVRAAG 3 ---------- */
    { id: "t3", type: "open", label: "Tussendoorvraag 3",
      vraag: "Welke inwoner van Nukerke geeft hier een kus aan meter Marie-Jeanne?",
      foto: "fotos/tussen-tartufo.jpg",
      antwoord: "Donaat Deriemaeker", bevat: ["deriemaeker"] },

    /* ---------- RONDE 3 ---------- */
    { id: "r3", type: "titel", achtergrond: "fotos/Elias 2.jpeg", titel: "Ronde 3", sub: "2026 in het nieuws · meerkeuze" },
    { id: "r3q1", type: "keuze",
      vraag: "Welk land werd in juli 2026 wereldkampioen voetbal?",
      opties: ["Argentinië", "Spanje", "Frankrijk", "Engeland"], juist: 1,
      uitleg: "1-0 na verlengingen tegen Argentinië, met een goal van Ferran Torres." },
    { id: "r3q2", type: "keuze",
      vraag: "Welk land won in mei 2026 het Eurovisiesongfestival in Wenen?",
      opties: ["Israël", "Oostenrijk", "Bulgarije", "Zweden"], juist: 2,
      uitleg: "Dara met 'Bangaranga': de allereerste overwinning voor Bulgarije." },
    { id: "r3q3", type: "keuze",
      vraag: "In welke stad vertrok de Tour de France van 2026?",
      opties: ["Barcelona", "Lille", "Kopenhagen", "Firenze"], juist: 0,
      uitleg: "De openingsrit van de Tour de France 2026 werd op zaterdag 4 juli gewonnen door Team Visma | Lease a Bike. Het was een ploegentijdrit van 19,6 kilometer met start en aankomst in Barcelona." },
    { id: "r3q4", type: "keuze",
      vraag: "Tadej Pogačar won in 2026 zijn vijfde Tour. Wie werd tweede?",
      opties: ["Jonas Vingegaard", "Remco Evenepoel", "Isaac Del Toro", "Mathieu van der Poel"], juist: 1,
      uitleg: "Evenepoel op 6'26\", Del Toro werd derde." },
    { id: "r3q5", type: "keuze",
      vraag: "Hoeveel gouden medailles won de Noorse langlaufer Johannes Høsflot Klæbo op de Winterspelen van Milaan-Cortina?",
      opties: ["3", "4", "5", "6"], juist: 3,
      uitleg: "Hij won zes gouden medailles op één editie van de Olympische Winterspelen, een record." },
    { id: "r3q6", type: "keuze",
      vraag: "Waar vinden de volgende Olympische Winterspelen plaats, in 2030?",
      opties: ["Zwitserland", "De Franse Alpen", "Zweden", "Oostenrijk"], juist: 1,
      uitleg: "In Courchevel worden het alpineskiën en het schansspringen georganiseerd, in La Plagne bobslee, skeleton en rodelen." },

    /* ---------- TUSSENDOORVRAAG 4 ---------- */
    { id: "t4", type: "open", label: "Tussendoorvraag 4",
      vraag: "In welk skigebied werd deze foto genomen?",
      foto: "fotos/tussen-tonale.jpg",
      antwoord: "Tonale", ook: ["Passo del Tonale", "Ponte di Legno", "Ponte di Legno - Tonale"], bevat: ["tonale"],
      uitleg: "Skigebied Ponte di Legno - Tonale ligt tussen Valle Camonica (Lombardije) en Val di Sole (Trentino) in Italië. Het bestaat uit drie met elkaar verbonden dorpen rond de Passo del Tonale. Foto onderaan de zwarte piste van de Passo Presena (3000 meter)." },

    /* ---------- RONDE 4 ---------- */
    { id: "r4", type: "titel", achtergrond: "fotos/gala-dubai.jpg", titel: "Ronde 4", sub: "Welke steden zie je hier?" },
    { id: "r4q1", type: "open",
      vraag: "Welke stad zie je hier op de achtergrond?",
      foto: "fotos/r4-dubai.jpg", effect: "zoom", focus: "52% 16%", zoom: 2.4, heel: true, duur: 30,
      antwoord: "Dubai", ook: ["Dubay", "Doebai"], bevat: ["dubai"],
      uitleg: "Dubai is de hoofdstad van het gelijknamige emiraat. Abu Dhabi is de hoofdstad van de Verenigde Arabische Emiraten (VAE)." },
    { id: "r4q2", type: "open",
      vraag: "In welke stad staat dit spreekgestoelte?",
      foto: "fotos/r4-newyork.jpg",
      antwoord: "New York", ook: ["New York City", "NYC", "NY"], bevat: ["york"],
      uitleg: "Het wereldberoemde spreekgestoelte met de groene marmeren achtergrond staat in de zaal van de Algemene Vergadering van de Verenigde Naties in New York." },
    { id: "r4q3", type: "open",
      vraag: "Welke havenstad zie je hier op de achtergrond?",
      foto: "fotos/r4-bodrum.jpg",
      antwoord: "Bodrum", bevat: ["bodrum"],
      uitleg: "Bodrum is een populaire badplaats en havenstad op een schiereiland aan de Egeïsche Zee, in de Turkse provincie Muğla." },
    { id: "r4q4", type: "open",
      vraag: "Welke stad zie je hier op de achtergrond?",
      foto: "fotos/r4-matera.jpg",
      antwoord: "Matera", bevat: ["matera"],
      uitleg: "Matera is een stad in de Zuid-Italiaanse regio Basilicata, vooral bekend om de Sassi: de grotwoningen in de kloof van Matera (Gravina di Matera)." },
    { id: "r4q5", type: "open",
      vraag: "Welke stad zie je hier op de achtergrond?",
      foto: "fotos/r4-kopenhagen.jpg",
      antwoord: "Kopenhagen", ook: ["Copenhagen", "København"], bevat: ["kopenhag", "copenhag"],
      uitleg: "Achter hen zit De Kleine Zeemeermin (1913), het beroemde beeldje naar het sprookje van Hans Christian Andersen, aan de haven van Kopenhagen." },
    { id: "r4q6", type: "open",
      vraag: "Welke stad zie je hier op de achtergrond?",
      foto: "fotos/r4-rio.jpg",
      antwoord: "Rio de Janeiro", ook: ["Rio"], bevat: ["rio"],
      uitleg: "Rio de Janeiro is een kuststad en voormalige hoofdstad in het zuidoosten van Brazilië, bekend om haar stranden, bergen, samba en carnaval. De stad telt ruim 6 miljoen inwoners." },

    /* ---------- RONDE 5 ---------- */
    { id: "r5", type: "titel", achtergrond: "fotos/gala-everest.jpg", titel: "Ronde 5", sub: "Logo's herkennen" },
    { id: "r5q1", type: "meer",
      vraag: "Van welke merken zie je hier 10 logo's? Vul bij elk nummer de naam van het bedrijf in.",
      foto: "fotos/ronde5-logos.jpg",
      vakken: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
      antwoorden: [
        ["Xbox", "X Box", "X-Box", "Microsoft Xbox"],
        ["Rolex"],
        ["Chevrolet", "Chevy"],
        ["Calvin Klein", "CK"],
        ["Bacardi", "Bacardí"],
        ["PlayStation", "Play Station", "Sony PlayStation", "PS"],
        ["History Channel", "History", "The History Channel"],
        ["Adobe"],
        ["Spotify"],
        ["ING", "ING Bank"]
      ],
      uitleg: "1 punt per juist logo, dus maximaal 10 punten." },

    /* ---------- DOE-OPDRACHT: ZETELLIFT ---------- */
    { id: "lift1", type: "lift", label: "Doe-opdracht",
      vraag: "Zet de 5 hoofden zo snel mogelijk in de zetellift van Les Arcs!",
      punten: [3, 2, 1],   // snelste, tweede, derde
      // x, y = middelpunt van het gezicht (deel van breedte/hoogte), r = straal (deel van breedte), asp = hoogte/breedte van de foto
      hoofden: [
        { foto: "fotos/gala-parijs.jpg", x: .4785, y: .2311, r: .0928, asp: 1.5 },
        { foto: "fotos/gala-dubai.jpg",  x: .4878, y: .3086, r: .0800, asp: .9139 },
        { foto: "fotos/gala-everest.jpg", x: .4248, y: .1628, r: .0879, asp: 1.5 },
        { foto: "fotos/gala-paleis.jpg", x: .4270, y: .2287, r: .0600, asp: 1.0942 },
        { foto: "fotos/gala-paleis.jpg", x: .5738, y: .2226, r: .0626, asp: 1.0942 }
      ] },

    /* ---------- TUSSENDOORVRAAG 5 ---------- */
    { id: "t5", type: "open", label: "Tussendoorvraag 5",
      vraag: "Welk merk van bier werd op deze plaats het meeste gedronken?",
      foto: "fotos/tussen-akbuk.jpg",
      antwoord: "Efes", ook: ["Efes Pilsen"], bevat: ["efes"],
      uitleg: "In Akbük was het heel warm en moest er veel gedronken worden. Efes Pilsen is een Turks biermerk van Efes Beverage Group, onderdeel van de Turkse Anadolu Group. Het wordt sinds 1969 gebrouwen in İzmir, maar dankt zijn naam aan de nabijgelegen stad Efeze." },

    /* ---------- RONDE 6 ---------- */
    { id: "r6", type: "titel", achtergrond: "fotos/la-2025-lesarcs.jpg", titel: "Ronde 6", sub: "Schatten · wie het dichtst zit, wint" },
    { id: "r6q1", type: "getal", eenheid: "meter",
      vraag: "Hoe hoog ligt de skipiste op de Aiguille Rouge, het hoogste punt van Les Arcs?",
      foto: "fotos/aiguille-rouge-kabelbaan.jpg",
      antwoord: 3226, uitleg: "De rode kabelbaan brengt je vanaf Arc 2000 naar de top van Paradiski. Door het terugtrekken van de gletsjer en het ontdooien van de permafrost werden de hoogste skiliften in La Plagne in 2023 definitief buiten dienst gesteld." },
    { id: "r6q2", type: "getal", eenheid: "km",
      vraag: "Hoeveel kilometer piste telt Paradiski (Les Arcs, Peisey-Vallandry en La Plagne samen)?",
      antwoord: 425 },
    { id: "r6q3", type: "getal", eenheid: "",
      vraag: "In welk jaar opende Arc 1600, het eerste dorp van Les Arcs?",
      antwoord: 1968, uitleg: "Met Kerstmis 1968." },
    { id: "r6q4", type: "getal", eenheid: "meter",
      vraag: "Hoe lang is de Vanoise Express, de dubbeldekkerkabelbaan tussen Les Arcs en La Plagne?",
      antwoord: 1824, uitleg: "De Vanoise Express was tot 2016 de kabelbaan met de grootste cabines ter wereld. In de bodem van beide cabines zit een glazen paneel, waardoor je rechtstreeks de 380 meter diepe vallei in kijkt. De overtocht duurt ongeveer 4 minuten, aan 45 km/u." },
    { id: "r6q5", type: "getal", eenheid: "skiliften",
      vraag: "Hoeveel skiliften zijn er in het skigebied Paradiski?",
      antwoord: 129, uitleg: "Het Franse skigebied Paradiski telt in totaal 129 skiliften, volgens de officiële toeristische website van La Plagne." },
    { id: "r6q6", type: "getal", eenheid: "",
      vraag: "In welk jaar werd deze foto in de stoeltjeslift van Les Arcs genomen?",
      foto: "fotos/la-2012-stoeltjeslift.jpg",
      antwoord: 2012, uitleg: "De kinderen waren toen nog een stuk kleiner…" },

    /* ---------- PISTEPLAN ---------- */
    { id: "piste", type: "keuze", label: "Het pisteplan",
      vraag: "Welk dorp ligt volgens het pisteplan het laagst?",
      foto: "fotos/pisteplan-lesarcs.jpg", effect: "puzzel", heel: true, duur: 30, achtergrond: "fotos/pisteplan-paradiski.jpg",
      opties: ["Vallandry", "Villaroger", "Montchavin", "Arc 1600"], juist: 1,
      uitleg: "Villaroger 1200 m · Montchavin 1250 m · Vallandry 1600 m · Arc 1600" },

    /* ---------- AIGUILLE ROUGE-SPECIAL ---------- */
    { id: "ar1", type: "keuze", label: "Aiguille Rouge-special",
      vraag: "Welke berg zie je hier, vanop de top van de Aiguille Rouge?",
      foto: "fotos/aiguille-rouge-bord.jpg", effect: "zoom", focus: "63% 47%", zoom: 2.6, duur: 30,
      achtergrond: "fotos/aiguille-rouge-kabelbaan.jpg",
      opties: ["Matterhorn", "Mont Blanc", "Mont Pourri", "Grande Casse"], juist: 1,
      uitleg: "De Mont Blanc (± 4805 m), het dak van de Alpen, achter het bordje van piste 36 op de Aiguille Rouge." },
    { id: "ar2", type: "keuze", label: "Aiguille Rouge-special",
      vraag: "Vanaf dit uitkijkplatform op de Aiguille Rouge kijk je recht op deze reus met gletsjer. Welke berg is het?",
      foto: "fotos/aiguille-rouge-platform.jpg", duur: 30,
      achtergrond: "fotos/aiguille-rouge-kabelbaan.jpg",
      opties: ["Mont Blanc", "Grande Casse", "Mont Pourri", "Dent Blanche"], juist: 2,
      uitleg: "De Mont Pourri (3779 m) ligt recht tegenover de Aiguille Rouge, aan de overkant van de vallei van Villaroger." },
    { id: "ar3", type: "getal", label: "Aiguille Rouge-special", eenheid: "km",
      vraag: "Hoe lang is de beroemde afdaling van de top van de Aiguille Rouge helemaal tot in Villaroger?",
      achtergrond: "fotos/aiguille-rouge-platform.jpg",
      antwoord: 7, uitleg: "Ongeveer 7 km, met zo'n 2000 m hoogteverschil: van 3226 m tot 1200 m." },

    /* ---------- TUSSENDOORVRAAG 6 ---------- */
    { id: "t6", type: "open", label: "Tussendoorvraag 6",
      vraag: "Welke bekende artiest trad op in de tuin van de Holstraat?",
      foto: "fotos/tussen-stash.jpg",
      antwoord: "Stash", ook: ["Gunther Verspecht"], bevat: ["verspecht", "stash"],
      uitleg: "Gunther Verspecht is de frontman, zanger en gitarist van de Belgische rockband Stash, in 1997 opgericht in Opwijk. Hij woont in Merchtem en brak door met singles als 'Sadness' (2004) en 'I need a woman' (2006). Hij trad op op het 20-jarig jubileum van Ann en Nico." },

    /* ---------- RONDE 7 ---------- */
    { id: "r7", type: "titel", achtergrond: "fotos/familie-segers.jpg", titel: "Ronde 7", sub: "Rangschikken · 1 punt per juiste plaats" },
    { id: "r7q1", type: "volgorde",
      vraag: "Zet deze bergen van hoog naar laag.",
      items: ["Mont Blanc", "Matterhorn", "Eiger", "Aiguille Rouge", "Zugspitze"],
      uitleg: "Mont Blanc ± 4805 m · Matterhorn 4478 m · Eiger 3967 m · Aiguille Rouge 3226 m · Zugspitze 2962 m" },
    { id: "r7q2", type: "volgorde",
      vraag: "Zet deze kersthits in de volgorde waarin ze uitkwamen, van oud naar nieuw.",
      items: ["White Christmas (Bing Crosby)", "Jingle Bell Rock (Bobby Helms)", "Feliz Navidad (José Feliciano)", "Last Christmas (Wham!)", "All I Want for Christmas Is You (Mariah Carey)"],
      uitleg: "1942 · 1957 · 1970 · 1984 · 1994" },

    /* ---------- DOE-OPDRACHT 2: IJSHOCKEY ---------- */
    { id: "hockey1", type: "hockey", label: "Doe-opdracht",
      vraag: "Schiet de 5 hoofden zo snel mogelijk in het doel! Kapitein Nico staat in de goal…",
      punten: [3, 2, 1],
      keeper: "fotos/hoofd-kapitein.png",
      hoofden: ["fotos/hoofd-kato.png", "fotos/hoofd-3117.png", "fotos/hoofd-ann.png", "fotos/hoofd-dame.png", "fotos/hoofd-elias.png"] },

    /* ---------- TUSSENDOORVRAAG 7 ---------- */
    { id: "t7", type: "meer", label: "Tussendoorvraag 7",
      vraag: "Naar welke filmpersonages verwijzen deze 4 foto's? Vul bij elk nummer de naam van het personage in.",
      foto: "fotos/t7-films.jpg",
      vakken: ["1", "2", "3", "4"],
      antwoorden: [
        ["John Rambo", "Rambo"],
        ["Maverick", "Pete Mitchell", "Pete Maverick Mitchell"],
        ["Lara Croft", "Croft"],
        ["Terminator", "The Terminator", "T-800", "T 800", "T800"]
      ],
      bevat: [["rambo"], ["maverick", "mitchell"], ["croft"], ["terminator", "t800"]],
      uitleg: "1 punt per juist personage, dus maximaal 4 punten." },

    /* ---------- RONDE 8 ---------- */
    { id: "r8", type: "titel", achtergrond: "fotos/familie-paquet.jpg", titel: "Ronde 8", sub: "Kerst rond de wereld" },
    { id: "r8q1", type: "keuze",
      vraag: "In welk land eten veel gezinnen met Kerstmis traditioneel bij KFC?",
      opties: ["Japan", "Zuid-Korea", "Verenigde Staten", "Australië"], juist: 0 },
    { id: "r8q2", type: "keuze",
      vraag: "Wat is een 'bûche de Noël'?",
      opties: ["Een kerstklok", "Een cake in de vorm van een boomstam", "Glühwein met cognac", "Een kerstsok"], juist: 1 },
    { id: "r8q3", type: "keuze",
      vraag: "In Catalonië 'poept' een houten blok met Kerstmis cadeautjes uit. Hoe heet hij?",
      opties: ["Krampus", "Olentzero", "Caga Tió", "Befana"], juist: 2 },
    { id: "r8q4", type: "keuze",
      vraag: "Hoeveel rendieren trekken de slee van de Kerstman, Rudolph niet meegerekend?",
      opties: ["6", "8", "9", "12"], juist: 1 },
    { id: "r8q5", type: "keuze",
      vraag: "In welk land komt Joulupukki op kerstavond aanbellen met cadeaus?",
      opties: ["Zweden", "Noorwegen", "Finland", "IJsland"], juist: 2 },

    /* ---------- TUSSENDOORVRAAG 8 ---------- */
    { id: "t8", type: "meer", label: "Tussendoorvraag 8",
      vraag: "Welke 2 familieleden zien we op deze 2 klasfoto's? Vul bij elk nummer de naam in.",
      foto: "fotos/t8-klasfotos.jpg",
      vakken: ["Foto 1", "Foto 2"],
      antwoorden: [["Illya", "Ilya", "Ilia", "Van den Borre"], ["Nico", "Van den Borre"]],
      bevat: [["ilya", "illya", "van den borre"], ["nico", "van den borre"]],
      uitleg: "Op foto 1 staat Illya, op foto 2 Nico." },

    /* ---------- RONDE 9 ---------- */
    { id: "r9", type: "titel", achtergrond: "fotos/gala-parijs.jpg", titel: "Ronde 9", sub: "The Specials" },
    { id: "r9q1", type: "open", vraag: "Uit welke legendarische show lijkt deze foto te komen?",
      foto: "fotos/Guitar man.png", effect: "spot", duur: 25,
      antwoord: "Elvis '68 Comeback Special", ook: ["68 Comeback Special", "Comeback Special", "Elvis Comeback Special"], bevat: ["comeback"],
      uitleg: "Dit lijkt op de openingsscène Guitar Man van Elvis' legendarische '68 Comeback Special." },
    { id: "r9q2", type: "open", vraag: "Welk huidig Belgisch bedrijf schreef in 1957 Europese winkelgeschiedenis?",
      foto: "fotos/r9-delhaize-opening.jpg",
      antwoord: "Delhaize", ook: ["Delhaize Le Lion", "Ahold Delhaize"], bevat: ["delhaize"],
      uitleg: "Op 18 december 1957 opende Delhaize aan het Flageyplein in Brussel een revolutionaire supermarkt van 400 m² met maar liefst 4.000 producten. Klanten konden er zelf hun winkelkar vullen en zelfs voorverpakt vers vlees kopen." },
    { id: "r9q3", type: "volgorde",
      vraag: "Zet deze gebeurtenissen in chronologische volgorde, van oud naar nieuw.",
      foto: "fotos/r9-delhaize-gevel.jpg",
      items: ["Piggly Wiggly introduceert zelfbediening in Memphis",
              "Migros opent een zelfbedieningswinkel in Zürich",
              "Albert Heijn opent zijn eerste zelfbedieningszaak in Schiedam",
              "Delhaize opent in Elsene een supermarkt met volledige zelfbediening, ook voor voorverpakt vlees",
              "GB opent zijn eerste supermarkt op de Antwerpse Luchtbal"],
      uitleg: "1916 · 1948 · 1952 · 1957 · 1958" },
    { id: "r9q4", type: "open", vraag: "Wat is het merk van deze kledingstukken?", foto: "fotos/les arcs 1.jpeg",
      antwoord: "Picture", ook: ["Picture Organic Clothing"], bevat: ["picture"] },
    { id: "r9q5", type: "keuze",
      vraag: "In 1937 introduceerde de Amerikaanse supermarktuitbater Sylvan Goldman het winkelkarretje. Voor zijn uitvinding liet hij zich inspireren door een alledaags voorwerp. Welk voorwerp was dat?",
      foto: "fotos/r9-winkelkar.jpg",
      opties: ["Strijkplank", "Opvouwbare stoel", "De trommel van een wasmachine", "Kinderfietsje"], juist: 1,
      uitleg: "Goldman merkte dat zijn klanten stopten met winkelen zodra hun mandje te zwaar werd. Hij zette wieltjes en twee boodschappenmandjes op een opvouwbare stoel. Klanten waren eerst niet enthousiast, dus huurde hij mensen in die met karretjes door zijn winkel liepen om anderen te overtuigen. Uiteindelijk werd het een wereldwijd succes." },

    /* ---------- EINDSTAND ---------- */
    /* ---------- RONDE 10: MUZIEKRONDE ---------- */
    // Muziek speelt vanaf het begin tot de quizmaster op Stop drukt. (start = vanaf welke seconde; duur = optioneel automatisch stoppen)
    { id: "r10", type: "titel", achtergrond: "fotos/kerst-boom.jpg", titel: "Ronde 10", sub: "De muziekronde" },
    { id: "r10q1", type: "meer",
      vraag: "Welke 5 artiesten zie je op de foto's? Wat is de titel van het liedje dat je hoort? 1 punt per goed antwoord, dus 10 punten.",
      foto: "fotos/r10-artiesten.jpg",
      audio: [{ src: "fotos/Bruno Mars - I Just Might [Official Music Video].mp3", label: "foto 1" }, { src: "fotos/Teddy Swims - Mr. Know It All.mp3", label: "foto 2" },
              { src: "fotos/Taylor Swift - The Fate of Ophelia (Official Music Video).mp3", label: "foto 3" }, { src: "fotos/The Kid LAROI, Justin Bieber - STAY (Official Video).mp3", label: "foto 4" },
              { src: "fotos/0690 Meat Loaf - I'd Do Anything For Love (But I Won't Do That).mp3", label: "foto 5" }],
      vakken: ["Artiest 1", "Titel 1", "Artiest 2", "Titel 2", "Artiest 3", "Titel 3", "Artiest 4", "Titel 4", "Artiest 5", "Titel 5"],
      antwoorden: [["Bruno Mars"], ["I Just Might"], ["Teddy Swims"], ["Mr Know It All", "Mister Know It All"], ["Taylor Swift"], ["The Fate of Ophelia", "Fate of Ophelia", "Ophelia"],
                   ["The Kid Laroi", "Kid Laroi"], ["Stay"], ["Meat Loaf", "Meatloaf"], ["I'd Do Anything for Love", "I would do anything for love", "I'd Do Anything for Love (But I Won't Do That)"]],
      bevat: [["mars"], ["just might"], ["swims"], ["know it all"], ["swift"], ["ophelia"], ["laroi"], ["stay"], ["meat loaf", "meatloaf"], ["anything for love"]] },
    { id: "r10q2", type: "open",
      vraag: "Wat is de titel van dit nummer waarvan je nu de intro hoort?",
      audio: "fotos/Bee Gees - Stayin' Alive (Official Music Video).mp3",
      antwoord: "Stayin' Alive", ook: ["Staying Alive"], bevat: ["stayin alive", "staying alive"], uitlegfoto: "fotos/r10-beegees.jpg",
      uitleg: "Stayin' Alive van de Bee Gees (1977), uit de film Saturday Night Fever." },
    { id: "r10q3", type: "meer",
      vraag: "Uit welk nummer komt deze legendarische intro? Geef ook de bandnaam. 1 punt per goed antwoord.",
      audio: "fotos/AC DC - Thunderstruck (Official Video).mp3",
      vakken: ["Nummer", "Band"],
      antwoorden: [["Thunderstruck"], ["AC/DC", "ACDC", "AC DC"]], uitlegfoto: "fotos/r10-acdc.jpg",
      bevat: [["thunder"], ["acdc"]] },
    { id: "r10q4", type: "meer",
      vraag: "In welk jaar werd dit nummer uitgebracht? Geef ook de titel en de uitvoerders. 1 punt per goed antwoord.",
      audio: "fotos/0035 Rolling Stones - Angie.mp3",
      vakken: ["Jaar", "Titel", "Uitvoerders"],
      antwoorden: [["1973"], ["Angie"], ["The Rolling Stones", "Rolling Stones", "Stones"]], uitlegfoto: "fotos/r10-stones.jpg",
      bevat: [[], ["angie"], ["rolling", "stones"]] },
    { id: "r10q5", type: "meer", vrij: true,
      vraag: "Welke 3 groepen horen we hier? 1 punt per goed antwoord, de volgorde maakt niet uit.",
      audio: [{ src: "fotos/Het Vliegerlied - De Dikdakkers.mp3", label: "groep 1" }, { src: "fotos/0171 Queen - Don't Stop Me Now.mp3", label: "groep 2" }, { src: "fotos/Intro 3 Coldplay Viva La Vida Official Video.mp3", label: "groep 3" }],
      vakken: ["Groep 1", "Groep 2", "Groep 3"],
      antwoorden: [["De Dikdakkers", "Dikdakkers"], ["Queen"], ["Coldplay"]], uitlegfoto: "fotos/r10-groepen.jpg",
      bevat: [["dikdakker"], ["queen"], ["coldplay"]] },

    /* ---------- LAATSTE DOE-OPDRACHT ---------- */
    { id: "skibot1", type: "skibot", label: "Doe-opdracht",
      vraag: "Gooi met skibotten naar het hoofd van Kapitein Nico. Hij staat in het skilokaal.",
      keeper: "fotos/kapitein-skilokaal.png", aantal: 5 },

    { id: "slot", type: "slot", titel: "De resultaten" }
  ]
};
