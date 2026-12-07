# Sito dell'hotel: presentazione e richieste di prenotazione

Un sito di presentazione per un albergo, con un modulo di **richiesta di disponibilità**.
Ogni richiesta viene **salvata in un foglio Google**, l'hotel riceve **un'email** per ognuna e
può vederle e gestirle da una pagina riservata protetta da una chiave.

| Pagina | Indirizzo |
| --- | --- |
| Sito pubblico | https://domyb.github.io/hotel/ |
| Area riservata (richieste ricevute) | https://domyb.github.io/hotel/admin/ |
| Informativa privacy | https://domyb.github.io/hotel/privacy.html |

Tutto è contenuto nella cartella `hotel/`, senza dipendenze esterne: si può copiare così com'è
su qualsiasi hosting (anche sul dominio del cliente) e continua a funzionare.

---

## Come funziona

```
Ospite                 Sito (hotel/)                  Google (account dell'hotel)
──────                 ─────────────                  ───────────────────────────
compila il modulo ───► index.html + app.js ───POST──► Apps Script (backend/Code.gs)
                                                        │  salva la riga nel foglio "Richieste"
                                                        │  email di avviso all'hotel
                                                        │  email di ricezione all'ospite
l'hotel apre ────────► admin/ (con la chiave) ◄──────── legge e aggiorna lo stato
```

Finché il sito **non è collegato** (il campo `endpoint` in `config.js` è vuoto) funziona in
**modalità dimostrativa**: il modulo salva le richieste solo nel browser di chi le compila e
l'area riservata le mostra senza chiedere la chiave. Serve per far vedere il sito al cliente
prima di configurare Google.

---

## 1. Collegare il modulo a Google Sheets (circa 15 minuti)

Serve un account Google: meglio quello dell'hotel, così il foglio e le email restano suoi.

1. Vai su [sheets.google.com](https://sheets.google.com), crea un foglio nuovo e chiamalo per
   esempio **Richieste hotel**.
2. Nel menu del foglio scegli **Estensioni → Apps Script**. Si apre un editor con un file `Code.gs`.
3. Cancella il contenuto dell'editor e incolla **tutto** il contenuto del file
   [`hotel/backend/Code.gs`](backend/Code.gs) di questo repository.
4. In alto nel file, nel blocco `IMPOSTAZIONI`, compila:
   - `NOME_HOTEL`: il nome dell'hotel, usato nelle email;
   - `EMAIL_AVVISI`: l'indirizzo (o gli indirizzi, separati da virgola) che riceve l'avviso di
     ogni nuova richiesta;
   - `CHIAVE_ADMIN`: una chiave lunga e personale (lettere e numeri, almeno 16 caratteri).
     È la "password" dell'area riservata. **Finché resta quella predefinita l'area riservata
     rifiuta l'accesso**, di proposito;
   - `CONFERMA_ALL_OSPITE`: `true` per inviare subito all'ospite un'email di avvenuta ricezione.

   Salva con l'icona del dischetto (o Ctrl/⌘ + S).
5. **Prova lo script.** Nel menu a tendina accanto al pulsante *Esegui* scegli `provaInserimento`
   e premi *Esegui*. La prima volta Google chiede l'autorizzazione: *Rivedi autorizzazioni* →
   scegli l'account → *Avanzate* → *Vai a … (non sicuro)* → *Consenti*. L'avviso compare perché lo
   script è tuo e non è stato verificato da Google: è normale. Tornando sul foglio trovi la scheda
   **Richieste** con le intestazioni e una riga di prova (che puoi cancellare).
6. **Pubblica lo script come app web.** In alto a destra: *Esegui il deployment → Nuovo deployment*.
   Clicca l'ingranaggio accanto a *Seleziona tipo* e scegli **App web**. Imposta:
   - *Descrizione*: `Richieste sito`;
   - *Esegui come*: **Me**;
   - *Chi può accedere*: **Chiunque** (serve perché gli ospiti inviano il modulo senza accedere a
     Google; la lettura delle richieste resta protetta dalla chiave).

   Premi *Esegui il deployment* e **copia l'URL dell'app web**, che finisce con `/exec`.
7. Apri [`hotel/config.js`](config.js) e incolla l'URL tra le virgolette di `endpoint`:

   ```js
   endpoint: "https://script.google.com/macros/s/AKfycb…/exec",
   ```

   Nello stesso file aggiorna anche `hotelName`, `email` e `phone`. Salva e pubblica la modifica
   (commit): dopo circa un minuto il sito è collegato.
8. **Prova dal sito.** Invia una richiesta dal modulo: deve comparire nel foglio e, se hai
   impostato `EMAIL_AVVISI`, arrivare per email. Poi apri l'area riservata e inserisci la chiave.

> **Hai modificato `Code.gs` dopo la pubblicazione?** Le modifiche vanno ripubblicate:
> *Esegui il deployment → Gestisci deployment → matita (Modifica) → Versione: Nuova versione →
> Esegui il deployment*. L'URL resta lo stesso. Un *Nuovo deployment* invece creerebbe un URL
> diverso da riportare in `config.js`.

---

## 2. L'area riservata

https://domyb.github.io/hotel/admin/ chiede la **chiave** impostata in `CHIAVE_ADMIN`. Con
*Ricorda la chiave su questo dispositivo* non la richiede più su quel computer o telefono
(da usare solo su dispositivi personali; *Esci* la cancella).

Mostra:

- quante richieste sono **da gestire**, gli **arrivi dei prossimi 7 giorni**, le **confermate** e il totale;
- l'elenco con ospite, contatti (cliccabili: email con oggetto già compilato, telefono), date, ospiti,
  camera e messaggio;
- lo **stato** di ogni richiesta, da cambiare al volo: *Nuova → Risposta → Confermata / Annullata*;
- **ricerca** e **filtro** per stato, e **Esporta CSV** (si apre con Excel).

Il foglio Google resta sempre consultabile e modificabile direttamente: l'area riservata è solo
una vista più comoda, anche dal telefono. Per cancellare una richiesta basta eliminare la riga nel foglio.

---

## 3. Personalizzare il sito per il cliente

Tutti i testi sono in [`index.html`](index.html) e si modificano con un editor di testo (o direttamente
su GitHub con la matita). Cerca e sostituisci:

| Cosa | Dove |
| --- | --- |
| Nome dell'hotel (`Hotel Bellavista`) | `index.html`, `privacy.html`, `config.js`, `backend/Code.gs` |
| Telefono (`+39 000 000 0000`) ed email (`info@tuohotel.it`) | `index.html`, `privacy.html`, `config.js` |
| Indirizzo (`Via Panoramica 12…`) e link a Google Maps | `index.html` (sezione *Dove siamo* e piè di pagina) |
| Partita IVA, ragione sociale, tempi di conservazione | `privacy.html` (le parti evidenziate in giallo) |
| Camere, prezzi, servizi, descrizioni | `index.html` |

- **Foto.** Le immagini in `img/` sono illustrazioni provvisorie. Sostituiscile con foto vere
  (JPG, larghezza 1600 px, sotto i 300 KB) e aggiorna gli attributi `src` e `alt` in `index.html`.
- **Colori e caratteri.** Le variabili in cima a [`style.css`](style.css) (`--sea`, `--gold`, `--sand`…).
- **Aggiungere una camera.** Duplica un blocco `<article class="room">…</article>` in `index.html`
  e aggiungi la stessa camera come `<option>` nel menu *Camera preferita* del modulo (`id="camera"`).
- **Mappa interattiva.** Il riquadro *Dove siamo* è una mappa stilizzata con un link a Google Maps,
  così il sito non carica cookie di terze parti. Per una mappa vera: su Google Maps cerca l'hotel →
  *Condividi → Incorpora una mappa* → copia l'`<iframe>` e incollalo al posto dell'`<svg>` dentro
  `<div class="map">`. In quel caso l'informativa privacy va aggiornata (cookie di Google).
- **Tempo di risposta promesso** (24 ore): `config.js` (`replyWithin`) e i testi in `index.html`.

---

## 4. Domande frequenti

**Quante email può inviare?** Google permette circa 100 email al giorno con un account Gmail
gratuito e 1.500 con Google Workspace. Ogni richiesta ne usa fino a due (avviso + conferma).

**Ho perso la chiave.** Cambiala in `Code.gs` (`CHIAVE_ADMIN`) e ripubblica una *nuova versione*
(vedi il riquadro al punto 1). Chi ha la chiave vecchia non entra più.

**Arriva spam?** Il modulo ha un campo invisibile che i programmi automatici compilano e che fa
scartare la richiesta. Se non basta, nel foglio le righe sospette si cancellano a mano.

**Il modulo dice "Non siamo riusciti a inviare la richiesta".** Controlla che l'URL in `config.js`
finisca con `/exec`, che l'app web sia pubblicata con accesso *Chiunque* e che l'ultima versione sia
stata ripubblicata. Aprendo l'URL nel browser devi vedere `{"ok":true,"service":"hotel-richieste"…}`.

**Posso usare un dominio del cliente (es. www.hotelbellavista.it)?** Sì: copia la cartella `hotel/`
sull'hosting del cliente, o su un repository GitHub Pages suo. Non c'è nulla da installare.

**Privacy e GDPR.** Il modulo chiede il consenso e rimanda a `privacy.html`, una bozza da completare
e far controllare al consulente dell'hotel. I dati restano nell'account Google dell'hotel.

---

## Cosa c'è nella cartella

```
hotel/
  index.html        il sito: camere, servizi, dove siamo, modulo di richiesta, contatti
  privacy.html      l'informativa privacy (bozza con le parti da completare evidenziate)
  style.css         l'aspetto del sito (colori e caratteri in cima)
  app.js            il modulo: controlli, calcolo delle notti, invio, conferma
  config.js         l'unico file da toccare per collegare Google Sheets
  img/              illustrazioni provvisorie da sostituire con le foto dell'hotel
  admin/            l'area riservata: elenco e gestione delle richieste
  backend/Code.gs   lo script da incollare in Google Apps Script
```
