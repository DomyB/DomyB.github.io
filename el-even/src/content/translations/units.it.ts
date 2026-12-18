import type { Translation } from "../localize";
import type { UnitContent } from "../units";

/** The rooms in this language, by slug. Text only; see content/localize.ts. */
export const units: Record<string, Translation<UnitContent>> = {
  "il-giardino": {
    mood: "Verde, quieta, al piano terra",
    summary: "La camera al piano terra, con una porta tutta sua sul giardino interno. L’angolo più silenzioso della casa.",
    description: [
      "Dietro la vecchia porta di legno in fondo al giardino interno: una camera luminosa e semplice, con un letto in noce, lenzuola bianche e una finestra piena di foglie.",
      "La sorpresa è il bagno, ancora rivestito delle sue piastrelle originali verde salvia. Qui il mattino comincia dal giardino, non dalla strada.",
    ],
    specs: {
      beds: "Letto queen size",
      view: "Il giardino interno",
      floor: "Piano terra, ingresso indipendente",
    },
    amenities: ["Porta privata sul giardino", "Aria condizionata", "Wi-Fi veloce", "Macchina per l’espresso", "Scrittoio", "Doccia walk-in", "Biancheria da letto e da bagno", "Riassetto giornaliero"],
    images: [
      { alt: "Un angolo luminoso della camera: lenzuola bianche, una lampada di rame e un’alta finestra con tende chiare" },
      { alt: "Una vecchia porta di legno con una ghirlanda, in un muro coperto di foglie" },
      { alt: "Una testiera in noce e un comodino tondo con una lampada di rame" },
      { alt: "Occhiali da lettura su un libro aperto, lasciato sul copriletto bianco" },
      { alt: "Un bagno piastrellato verde salvia, con una vestaglia di seta appesa alla porta" },
    ],
    stepInside: {
      frames: [{ caption: "Dalla porta del giardino" }, { caption: "Nella luce del mattino" }, { caption: "Il bagno verde" }],
    },
  },
  "piano-nobile": {
    mood: "La grande camera, con il balcone",
    summary: "La camera principale della casa, al primo piano: soffitti alti, tende fino a terra e il balcone sopra il portone.",
    description: [
      "La camera attorno a cui è stata costruita la casa. Alte finestre vestite di tende pesanti, un divano capitonné ai piedi del letto e, accanto, un salotto tutto suo.",
      "Apri le persiane e sei sospeso sulla strada, all’altezza del palazzo di fronte. Perfetta per una coppia che cerca spazio, o per una piccola famiglia.",
    ],
    specs: {
      beds: "Letto king size, divano letto matrimoniale",
      view: "La strada, dal balcone",
      floor: "Primo piano",
    },
    amenities: ["Balcone sulla strada", "Salotto separato", "Aria condizionata", "Wi-Fi veloce", "Macchina per l’espresso", "Vasca con rubinetteria in ottone", "Biancheria da letto e da bagno", "Riassetto giornaliero"],
    images: [
      { alt: "La camera, con un divano capitonné ai piedi del letto e tende a tutta altezza" },
      { alt: "Una mano gira una lunga chiave di ferro nella serratura di una porta di legno scuro" },
      { alt: "Il salotto, con una poltrona rossa e una grande finestra su un palazzo color ocra" },
      { alt: "Un rubinetto in ottone anticato sopra una vasca bianca" },
      { alt: "Persiane su facciate color ocra e terracotta, lungo una strada romana" },
    ],
    stepInside: {
      frames: [{ caption: "La chiave gira" }, { caption: "Pochi passi, e sei dentro" }, { caption: "E dal balcone, la strada" }],
    },
  },
  "la-loggia": {
    mood: "Legno scuro, vasca in pietra",
    summary: "Al secondo piano, dietro persiane scure: una camera per i sonni lunghi, con una profonda vasca in pietra in cui chiudere la giornata.",
    description: [
      "Una camera quieta, in alto, al secondo piano: testiera a pannelli, lampade d’ottone e persiane che lasciano fuori il pomeriggio, del tutto.",
      "Un piccolo angolo salotto in lino chiaro guarda sulla strada. La vasca in pietra freestanding è il motivo per cui gli ospiti chiedono questa camera per nome.",
    ],
    specs: {
      beds: "Letto king size, dormeuse singola",
      floor: "Secondo piano",
    },
    amenities: ["Vasca in pietra freestanding", "Angolo salotto", "Aria condizionata", "Wi-Fi veloce", "Macchina per l’espresso", "Persiane oscuranti", "Biancheria da letto e da bagno", "Riassetto giornaliero"],
    images: [
      { alt: "La camera, con testiera a pannelli, applique in ottone e persiane scure" },
      { alt: "Una maniglia in ferro battuto su una vecchia porta borchiata" },
      { alt: "Un divano in lino chiaro con un plaid di maglia, stampe incorniciate e tavolini di legno" },
      { alt: "Tavolo e sedie bianchi accanto a una finestra con tende leggere" },
      { alt: "Una vasca in pietra freestanding accanto a una palma, in un bagno cinto da muri" },
    ],
    stepInside: {
      frames: [{ caption: "Sulla soglia" }, { caption: "Persiane socchiuse" }, { caption: "La vasca in pietra" }],
    },
  },
  altana: {
    mood: "Sotto il tetto, sopra la città",
    summary: "La camera sotto il tetto, con una terrazza tutta sua che spazia sulla città fino alla cupola di San Pietro.",
    description: [
      "In cima alle scale: un letto basso in lino bianco, toni neutri e caldi, e un piccolo salotto illuminato da lampade in rattan.",
      "La terrazza vale la salita. Alle prime luci, la cupola di San Pietro si staglia nitida sopra i tetti.",
    ],
    specs: {
      beds: "Letto king size",
      view: "La città e San Pietro, dalla terrazza",
      floor: "Ultimo piano",
    },
    amenities: ["Terrazza privata sul tetto", "Salotto", "Aria condizionata", "Wi-Fi veloce", "Macchina per l’espresso", "Soffione a pioggia", "Biancheria da letto e da bagno", "Riassetto giornaliero"],
    images: [
      { alt: "Un letto basso con lenzuola bianche, su una struttura in legno chiaro" },
      { alt: "Una lanterna sopra una porta con persiane, in un muro rosa pallido" },
      { alt: "Un salotto in toni neutri e caldi, con lampade a sospensione in rattan e un divano grigio" },
      { alt: "Tetti e cupole di Roma sotto un tenue cielo serale" },
      { alt: "La cupola di San Pietro all’alba, oltre alcune figure scolpite nella pietra" },
    ],
    stepInside: {
      frames: [{ caption: "Sotto la lanterna" }, { caption: "Su, fino alla camera" }, { caption: "Fuori, in terrazza" }],
    },
  },
};
