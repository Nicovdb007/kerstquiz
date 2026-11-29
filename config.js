/* Plak hier de Firebase-configuratie van je eigen project (zie LEESMIJ.md, stap 1).
   Zolang FIREBASE leeg (null) blijft, draait de quiz in TESTMODUS: alles werkt,
   maar enkel tussen tabbladen van dezelfde browser op hetzelfde toestel. */

window.CONFIG = {
  FIREBASE: {
    apiKey: "AIzaSyC8rtwAC139rpr_VtmZuy67LkLZ2FDf6p0",
    authDomain: "kersquiz-2026.firebaseapp.com",
    databaseURL: "https://kersquiz-2026-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "kersquiz-2026",
    storageBucket: "kersquiz-2026.firebasestorage.app",
    messagingSenderId: "152376673063",
    appId: "1:152376673063:web:a3e4e174ccc0b784dc9f02"
  },
  /* voorbeeld:
  FIREBASE: {
    apiKey: "AIza...",
    authDomain: "kerstquiz-xxxx.firebaseapp.com",
    databaseURL: "https://kerstquiz-xxxx-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "kerstquiz-xxxx",
    appId: "1:123:web:abc"
  },
  */
  PIN: "2026",          // code om het quizmasterpaneel te openen
  SPEL: "kerst2026",    // naam van het spel in de databank (wijzig voor een nieuwe editie)
  TIMER: 45             // standaard aantal seconden voor de timer
};
