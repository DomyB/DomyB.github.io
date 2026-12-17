import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Verde, quieta, al piano terra",
    summary: "La stanza al piano terra, con una porta tutta sua sul cortile giardino. L’angolo più silenzioso della casa.",
    description: [
      "Dietro la vecchia porta di legno in fondo al cortile giardino: una stanza luminosa e semplice, con un letto in noce, lenzuola bianche e una finestra piena di foglie.",
      "La sorpresa è il bagno, ancora rivestito delle sue piastrelle originali verde salvia. Qui le mattine cominciano dal giardino, non dalla strada.",
    ],
    specs: {
      beds: "Letto queen size",
      view: "Il cortile giardino",
      floor: "Piano terra, ingresso indipendente",
    },
    amenities: ["Porta privata sul giardino", "Aria condizionata", "Wi-Fi veloce", "Macchina per espresso", "Scrittoio", "Doccia walk-in", "Biancheria e asciugamani", "Pulizie giornaliere"],
    images: [
      { alt: "Un angolo luminoso della camera: lenzuola bianche, una lampada di rame e un’alta finestra con tende chiare" },
      { alt: "Una vecchia porta di legno con una ghirlanda, in un muro ricoperto di foglie" },
      { alt: "Una testiera in noce e un comodino rotondo con una lampada di rame" },
      { alt: "Occhiali da lettura su un libro aperto, lasciato su un copriletto bianco" },
      { alt: "Un bagno piastrellato verde salvia, con una vestaglia di seta appesa alla porta" },
    ],
    stepInside: {
      frames: [{ caption: "Dalla porta del giardino" }, { caption: "Nella luce del mattino" }, { caption: "Il bagno verde" }],
    },
  },
  "piano-nobile": {
    mood: "La stanza grande, con il balcone",
    summary: "La stanza principale della casa, al primo piano: soffitti alti, tende fino a terra e il balcone sopra il portone.",
    description: [
      "La stanza attorno a cui è nata la casa. Alte finestre vestite di tende pesanti, un divano capitonné ai piedi del letto e, accanto, un salotto tutto suo.",
      "Apri le persiane e sei sopra la strada, all’altezza del palazzo di fronte. È la stanza giusta per una coppia che vuole spazio, o per una piccola famiglia.",
    ],
    specs: {
      beds: "Letto king size, divano letto matrimoniale",
      view: "La strada, dal balcone",
      floor: "Primo piano",
    },
    amenities: ["Balcone sulla strada", "Salotto separato", "Aria condizionata", "Wi-Fi veloce", "Macchina per espresso", "Vasca con rubinetteria in ottone", "Biancheria e asciugamani", "Pulizie giornaliere"],
    images: [
      { alt: "Camera da letto con un divano capitonné ai piedi del letto e tende a tutta altezza" },
      { alt: "Una mano che gira una lunga chiave di ferro in una porta di legno scuro" },
      { alt: "Salotto con una poltrona rossa e una grande finestra su un palazzo color ocra" },
      { alt: "Rubinetto in ottone anticato sopra una vasca bianca" },
      { alt: "Finestre con persiane su case color ocra e terracotta lungo una strada romana" },
    ],
    stepInside: {
      frames: [{ caption: "La chiave gira" }, { caption: "Pochi passi dentro la stanza" }, { caption: "E dal balcone, la strada" }],
    },
  },
  "la-loggia": {
    mood: "Legno scuro, vasca in pietra",
    summary: "Al secondo piano, dietro persiane scure: una stanza per dormire a lungo, con una profonda vasca in pietra in cui chiudere la giornata.",
    description: [
      "Una stanza tranquilla, in alto al secondo piano: testiera a pannelli, lampade in ottone e persiane che lasciano fuori il pomeriggio, del tutto.",
      "Un piccolo angolo salotto in lino chiaro si affaccia sulla strada. La vasca freestanding in pietra è il motivo per cui gli ospiti chiedono questa stanza per nome.",
    ],
    specs: {
      beds: "Letto king size, dormeuse singola",
      floor: "Secondo piano",
    },
    amenities: ["Vasca freestanding in pietra", "Angolo salotto", "Aria condizionata", "Wi-Fi veloce", "Macchina per espresso", "Persiane oscuranti", "Biancheria e asciugamani", "Pulizie giornaliere"],
    images: [
      { alt: "Camera con testiera a pannelli, applique in ottone e persiane scure" },
      { alt: "Maniglia in ferro battuto su una vecchia porta borchiata" },
      { alt: "Divano in lino chiaro con un plaid a maglia, stampe incorniciate e tavolini di legno" },
      { alt: "Tavolo e sedie bianchi accanto a una finestra con tende velate" },
      { alt: "Vasca freestanding in pietra accanto a una palma, in un bagno racchiuso tra muri" },
    ],
    stepInside: {
      frames: [{ caption: "Alla porta" }, { caption: "Persiane socchiuse" }, { caption: "La vasca in pietra" }],
    },
  },
  altana: {
    mood: "Sotto il tetto, sopra la città",
    summary: "La stanza sotto il tetto, con una terrazza tutta sua che guarda oltre la città fino alla cupola di San Pietro.",
    description: [
      "In cima alle scale: un letto basso in lino bianco, toni neutri e caldi e un piccolo salotto illuminato da lampade in rattan.",
      "La terrazza è il motivo per salire fin quassù. Alle prime luci, la cupola di San Pietro si staglia nitida sopra i tetti.",
    ],
    specs: {
      beds: "Letto king size",
      view: "La città e San Pietro, dalla terrazza",
      floor: "Ultimo piano",
    },
    amenities: ["Terrazza privata sul tetto", "Salotto", "Aria condizionata", "Wi-Fi veloce", "Macchina per espresso", "Doccia a pioggia", "Biancheria e asciugamani", "Pulizie giornaliere"],
    images: [
      { alt: "Letto basso con lenzuola bianche su una struttura in legno chiaro" },
      { alt: "Una lanterna sopra una porta con persiane, in un muro rosa pallido" },
      { alt: "Salotto in toni neutri e caldi con lampade a sospensione in rattan e un divano grigio" },
      { alt: "Tetti e cupole delle chiese di Roma sotto un tenue cielo serale" },
      { alt: "La cupola di San Pietro all’alba, vista oltre figure scolpite nella pietra" },
    ],
    stepInside: {
      frames: [{ caption: "Sotto la lanterna" }, { caption: "Su, nella stanza" }, { caption: "Fuori, sulla terrazza" }],
    },
  },
};
