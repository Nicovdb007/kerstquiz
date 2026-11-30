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
  // echte landschapsfoto's als achtergrond van het tv-scherm (wisselen per scherm)
  achtergronden: ["fotos/landschap-hotel.jpg", "fotos/landschap-arc1800.jpg"],
  // diavoorstelling in de wachtkamer (wisselt om de 8 seconden)
  diashow: ["fotos/gala-ski.jpg", "fotos/gala-parijs.jpg", "fotos/gala-paleis.jpg", "fotos/gala-dubai.jpg",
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
    { id: "c2", type: "collage", titel: "Een jaar vol avontuur", sub: "Van de Everest tot Les Arcs",
      fotos: ["fotos/gala-everest.jpg", "fotos/gala-india.jpg", "fotos/gala-ski.jpg"] },
    { id: "c3", type: "collage", titel: "Les Arcs, toen en nu", sub: "Een weerzien met oude bekenden",
      fotos: ["fotos/la-2012-ski-1.jpg", "fotos/la-2012-ski-2.jpg", "fotos/la-2025-lesarcs.jpg", "fotos/la-2025-terras.jpg"] },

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
      vraag: "We zoeken een Duitse ingenieur. In 1893 kreeg hij een patent op een motor zonder bougie, die vandaag nog altijd zijn naam draagt.",
      antwoord: "Rudolf Diesel", ook: ["Diesel", "Rudolph Diesel"] },
    { id: "r1q2", type: "open",
      vraag: "Hij is de Romeinse god van de liefde, meestal afgebeeld als een gevleugeld jongetje met pijl en boog. Bij de Grieken heette hij Eros.",
      antwoord: "Cupido", ook: ["Cupid", "Amor"] },
    { id: "r1q3", type: "open",
      vraag: "Een hemellichaam van ijs en stof dat dicht bij de zon een lange, lichtende staart krijgt. De bekendste, Halley, komt ongeveer om de 76 jaar langs.",
      antwoord: "Komeet", ook: ["Comet", "Komeet Halley", "Kometen"] },
    { id: "r1q4", type: "open",
      vraag: "Vul de titel aan van deze hit van Elton John uit 1971: 'Tiny …'",
      antwoord: "Dancer", ook: ["Tiny Dancer"] },
    { id: "r1q5", type: "open",
      vraag: "Wat hoor je enkele seconden nadat je een bliksemschicht hebt gezien?",
      antwoord: "Donder", ook: ["De donder", "Thunder", "Gedonder"] },
    { id: "r1rd", type: "open", label: "Ronde 1 · rode draad", punten: 2,
      vraag: "Wat is de rode draad in de vorige 5 antwoorden?",
      antwoord: "Rendieren van de Kerstman", bevat: ["rendier"],
      uitleg: "Rudolph, Cupid, Comet, Dancer en Donder trekken de slee van de Kerstman." },

    /* ---------- TUSSENDOORVRAAG 2 ---------- */
    { id: "t2", type: "open", label: "Tussendoorvraag 2",
      vraag: "Wie is de huidige CEO van de Proximus Groep?",
      foto: "fotos/tussen-proximus.jpg",
      antwoord: "Stijn Bijnens", bevat: ["bijnens"],
      uitleg: "De CEO van de Proximus Groep is Stijn Bijnens. Hij trad op 1 september 2025 aan als opvolger van Guillaume Boutin." },

    /* ---------- RONDE 2 ---------- */
    { id: "r2", type: "titel", achtergrond: "fotos/gala-paleis.jpg", titel: "Ronde 2", sub: "5 vragen en 1 rode draad" },
    { id: "r2q1", type: "open",
      vraag: "Hoeveel meter lopen de vier atleten van een 4×400 meter-aflossing samen?",
      antwoord: "1600" },
    { id: "r2q2", type: "open",
      vraag: "Hoeveel seconden duurt een half uur?",
      antwoord: "1800" },
    { id: "r2q3", type: "open",
      vraag: "In welk jaar werd het allereerste wereldkampioenschap Formule 1 verreden?",
      antwoord: "1950" },
    { id: "r2q4", type: "open",
      vraag: "In welk jaar zou de 'millenniumbug' computers de datum verkeerd laten lezen?",
      antwoord: "2000" },
    { id: "r2q5", type: "open",
      vraag: "In welk Frans stadje in de Tarentaise stoppen de skitreinen (TGV en Eurostar)? Van daaruit brengt een kabeltrein je in 7 minuten naar de pistes.",
      antwoord: "Bourg-Saint-Maurice", ook: ["Bourg Saint Maurice", "Bourg St Maurice", "Bourg-St-Maurice"] },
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
      opties: ["Barcelona", "Lille", "Kopenhagen", "Firenze"], juist: 0 },
    { id: "r3q4", type: "keuze",
      vraag: "Tadej Pogačar won in 2026 zijn vijfde Tour. Wie werd tweede?",
      opties: ["Jonas Vingegaard", "Remco Evenepoel", "Isaac Del Toro", "Mathieu van der Poel"], juist: 1,
      uitleg: "Evenepoel op 6'26\", Del Toro werd derde." },
    { id: "r3q5", type: "keuze",
      vraag: "Hoeveel gouden medailles won de Noorse langlaufer Johannes Høsflot Klæbo op de Winterspelen van Milaan-Cortina?",
      opties: ["3", "4", "5", "6"], juist: 3 },
    { id: "r3q6", type: "keuze",
      vraag: "Waar vinden de volgende Olympische Winterspelen plaats, in 2030?",
      opties: ["Zwitserland", "De Franse Alpen", "Zweden", "Oostenrijk"], juist: 1 },

    /* ---------- TUSSENDOORVRAAG 4 ---------- */
    { id: "t4", type: "open", label: "Tussendoorvraag 4",
      vraag: "In welk skigebied werd deze foto genomen?",
      foto: "fotos/tussen-tonale.jpg",
      antwoord: "Tonale", ook: ["Passo del Tonale", "Ponte di Legno", "Ponte di Legno - Tonale"], bevat: ["tonale"],
      uitleg: "Skigebied Ponte di Legno - Tonale ligt tussen Valle Camonica (Lombardije) en Val di Sole (Trentino) in Italië. Het bestaat uit drie met elkaar verbonden dorpen rond de Passo del Tonale. Foto onderaan de zwarte piste van de Passo Presena (3000 meter)." },

    /* ---------- RONDE 4 ---------- */
    { id: "r4", type: "titel", achtergrond: "fotos/gala-dubai.jpg", titel: "Ronde 4", sub: "Wie zie je hier?" },
    { id: "r4q1", type: "meer", todo: true,
      vraag: "Geef de namen van de 5 personen op de foto's.",
      foto: "fotos/ronde4.jpg",
      vakken: ["1", "2", "3", "4", "5"],
      antwoorden: [[""], [""], [""], [""], [""]] },

    /* ---------- RONDE 5 ---------- */
    { id: "r5", type: "titel", achtergrond: "fotos/gala-everest.jpg", titel: "Ronde 5", sub: "Logo's herkennen" },
    { id: "r5q1", type: "meer", todo: true,
      vraag: "Van welke merken zie je hier 5 logo's?",
      foto: "fotos/ronde5.jpg",
      vakken: ["1", "2", "3", "4", "5"],
      antwoorden: [[""], [""], [""], [""], [""]] },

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
      uitleg: "Efes Pilsen is een Turks biermerk van Efes Beverage Group, onderdeel van de Turkse Anadolu Group. Het wordt sinds 1969 gebrouwen in İzmir, maar dankt zijn naam aan de nabijgelegen stad Efeze." },

    /* ---------- RONDE 6 ---------- */
    { id: "r6", type: "titel", achtergrond: "fotos/la-2025-lesarcs.jpg", titel: "Ronde 6", sub: "Schatten · wie het dichtst zit, wint" },
    { id: "r6q1", type: "getal", eenheid: "meter",
      vraag: "Hoe hoog is de Aiguille Rouge, het hoogste punt van Les Arcs?",
      foto: "fotos/aiguille-rouge-kabelbaan.jpg",
      antwoord: 3226, uitleg: "3226 m. De rode kabelbaan brengt je vanaf Arc 2000 naar de top." },
    { id: "r6q2", type: "getal", eenheid: "km",
      vraag: "Hoeveel kilometer piste telt Paradiski (Les Arcs, Peisey-Vallandry en La Plagne samen)?",
      antwoord: 425 },
    { id: "r6q3", type: "getal", eenheid: "",
      vraag: "In welk jaar opende Arc 1600, het eerste dorp van Les Arcs?",
      antwoord: 1968, uitleg: "Met Kerstmis 1968." },
    { id: "r6q4", type: "getal", eenheid: "meter",
      vraag: "Hoe lang is de Vanoise Express, de dubbeldekkerkabelbaan tussen Les Arcs en La Plagne?",
      antwoord: 1824, uitleg: "De overtocht duurt ongeveer 4 minuten." },
    { id: "r6q5", type: "getal", eenheid: "cadeaus",
      vraag: "Je zingt 'The Twelve Days of Christmas' helemaal uit. Hoeveel cadeaus heb je dan in totaal gekregen?",
      antwoord: 364, uitleg: "Elke dag komen alle vorige cadeaus opnieuw: 1 + 3 + 6 + … + 78 = 364." },
    { id: "r6q6", type: "keuze",
      vraag: "In welk jaar werd deze foto in de stoeltjeslift van Les Arcs genomen?",
      foto: "fotos/la-2012-stoeltjeslift.jpg",
      opties: ["2008", "2010", "2012", "2014", "2016"], juist: 2, uitleg: "De kinderen waren toen nog een stuk kleiner…" },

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
    { id: "r7", type: "titel", achtergrond: "fotos/la-2025-piste.jpg", titel: "Ronde 7", sub: "Rangschikken · 1 punt per juiste plaats" },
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
    { id: "t7", type: "open", label: "Tussendoorvraag 7", todo: true,
      vraag: "Op welk eiland werd deze foto genomen?",
      foto: "fotos/tussendoor7.jpg", antwoord: "" },

    /* ---------- RONDE 8 ---------- */
    { id: "r8", type: "titel", achtergrond: "fotos/la-2025-avond.jpg", titel: "Ronde 8", sub: "Kerst rond de wereld" },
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
    { id: "t8", type: "open", label: "Tussendoorvraag 8", todo: true,
      vraag: "In welke dansgelegenheid werd deze foto genomen?",
      foto: "fotos/tussendoor8.jpg", antwoord: "" },

    /* ---------- RONDE 9 ---------- */
    { id: "r9", type: "titel", achtergrond: "fotos/gala-parijs.jpg", titel: "Ronde 9", sub: "5 iconische foto's" },
    { id: "r9q1", type: "open", vraag: "Uit welke legendarische show komt deze foto?",
      foto: "fotos/Guitar man.png", effect: "spot", duur: 25,
      antwoord: "Elvis '68 Comeback Special", ook: ["68 Comeback Special", "Comeback Special", "Elvis Comeback Special"], bevat: ["comeback"],
      uitleg: "De openingsscène 'Trouble / Guitar Man' van Elvis' '68 Comeback Special (NBC, 1968): rode sjaal, rode gitaar en een wand vol gitaristen-silhouetten." },
    { id: "r9q2", type: "open", todo: true, vraag: "Aan welk iconisch hotel werd deze foto genomen?", foto: "fotos/ronde9-2.jpg", antwoord: "" },
    { id: "r9q3", type: "open", todo: true, vraag: "In welke stad werd deze foto genomen?", foto: "fotos/ronde9-3.jpg", antwoord: "" },
    { id: "r9q4", type: "open", vraag: "In welk skigebied werd deze iconische foto genomen?", foto: "fotos/les arcs 1.jpeg",
      antwoord: "Les Arcs", ook: ["Arc 1800", "Les Arcs 1800"], bevat: ["arcs"] },
    { id: "r9q5", type: "open", todo: true, vraag: "In welke badplaats werd deze foto genomen?", foto: "fotos/ronde9-5.jpg", antwoord: "" },

    /* ---------- EINDSTAND ---------- */
    { id: "slot", type: "slot", titel: "De resultaten" }
  ]
};
