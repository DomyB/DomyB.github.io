# La piscina di El-Even: mappa 3D, prenotazione dei posti e ordini al posto

Il sito della piscina con solarium di El-Even, servito dentro il sito della casa. I clienti vedono la piscina **in 3D dall'alto**, cliccano
su un ombrellone, un lettino, un daybed, il salottino o la cabana e **vedono la piscina da quel posto**; poi lo
**prenotano** per una giornata intera, una mattina o un pomeriggio e, una volta lì, **ordinano da bere
e da mangiare** che viene portato al posto. Il proprietario, da una pagina riservata, **decide dove
mettere i posti**, vede le prenotazioni e segue gli ordini in tempo reale.

Prenotazioni e ordini vengono **salvati in un foglio Google**, la piscina riceve **un'email** per ogni
prenotazione e il cliente riceve il suo codice.

| Pagina | Indirizzo |
| --- | --- |
| Sito pubblico (mappa 3D e prenotazioni) | https://el-even.vercel.app/piscina |
| Area riservata (prenotazioni, ordini, disposizione) | https://el-even.vercel.app/piscina/admin |
| Informativa privacy | https://el-even.vercel.app/piscina/privacy.html |

Tutto è contenuto nella cartella `piscina/`: HTML, CSS e JavaScript senza nulla da compilare e senza
servizi esterni oltre al foglio Google. Lo stile (colori, caratteri Rufina, Playfair Display e Hanken
Grotesk, logo) è quello del sito El-Even, e i caratteri sono inclusi in `fonts/`, così la pagina non carica
nulla da altri server. La stessa cartella è pubblicata anche dal sito GitHub Pages del repository, sotto
`/piscina/`.

---

## Come funziona

```
Cliente                 Sito (piscina/)                     Google (account della piscina)
───────                 ───────────────                     ──────────────────────────────
guarda la mappa 3D ───► index.html + js/app.js ──POST──►  Apps Script (backend/Code.gs)
prenota un posto                                          │  scheda "Prenotazioni": una riga per prenotazione
ordina al posto                                           │  scheda "Ordini": una riga per ordine
                                                          │  scheda "Configurazione": posti, menu, orari
                                                          │  email alla piscina e al cliente
il proprietario apre ─► admin/ (con la chiave) ◄───────── legge, aggiorna, salva la disposizione
```

Finché il sito **non è collegato** (il campo `endpoint` in `config.js` è vuoto) funziona in
**modalità dimostrativa**: prenotazioni e ordini restano solo nel browser di chi li fa, con qualche
prenotazione e ordine **di esempio** per oggi e i due giorni successivi, così la mappa mostra posti
occupati e l'area riservata ha qualcosa da far vedere. L'area riservata in modalità dimostrativa non
chiede la chiave. Serve per far provare il sito al cliente prima di configurare Google.

### Come è collegata al sito El-Even

Il sito El-Even (cartella [`el-even/`](../el-even), Next.js, progetto Vercel `el-even`) serve la piscina
a `/piscina`, senza duplicarla:

- prima di ogni build e di `npm run dev`, `el-even/scripts/copy-piscina.mjs` copia questa cartella in
  `el-even/public/piscina/` (copia non salvata in git), lasciando fuori `README.md` e `backend/`;
- `el-even/next.config.ts` fa rispondere `/piscina` e `/piscina/admin` con le due pagine HTML. Next.js
  toglie la barra finale (`/piscina/` → `/piscina`), per questo `index.html` e `admin/index.html`
  dichiarano `<base href="/piscina/">` e `<base href="/piscina/admin/">`, e `js/ancore.js` fa scorrere
  i link `#sezione` senza ricaricare la pagina;
- nel sito El-Even la voce **Piscina** è nel menu in alto, nel menu del telefono e nel piè di pagina
  (in tutte e cinque le lingue); nel back office (`/staff`) proprietario e manager trovano
  **Piscina e bar ↗**, che apre l'area riservata della piscina;
- dalla piscina, il logo nel piè di pagina e la voce **La casa** riportano al sito El-Even (`casa` in
  [`config.js`](config.js)).

Basta quindi modificare i file in `piscina/` e pubblicare: alla build successiva El-Even li riprende.

---

## 1. Collegare il sito a Google Sheets (circa 15 minuti)

Serve un account Google: meglio quello della piscina, così il foglio e le email restano suoi.

1. Vai su [sheets.google.com](https://sheets.google.com), crea un foglio nuovo e chiamalo per
   esempio **Prenotazioni piscina**.
2. Nel menu del foglio scegli **Estensioni → Apps Script**. Si apre un editor con un file `Code.gs`.
3. Cancella il contenuto dell'editor e incolla **tutto** il contenuto del file
   [`piscina/backend/Code.gs`](backend/Code.gs) di questo repository.
4. In alto nel file, nel blocco `IMPOSTAZIONI`, compila:
   - `NOME_PISCINA`: il nome della piscina, usato nelle email;
   - `EMAIL_AVVISI`: l'indirizzo (o gli indirizzi, separati da virgola) che riceve l'avviso di
     ogni nuova prenotazione e di ogni annullamento;
   - `EMAIL_AVVISI_ORDINI`: `true` per ricevere un'email anche per ogni ordine del bar. Di solito
     lascialo `false`: gli ordini arrivano in tempo reale nell'area riservata;
   - `CHIAVE_ADMIN`: una chiave lunga e personale (lettere e numeri, almeno 16 caratteri).
     È la "password" dell'area riservata. **Finché resta quella predefinita l'area riservata
     rifiuta l'accesso**, di proposito;
   - `CONFERMA_AL_CLIENTE`: `true` per inviare subito al cliente un'email con il codice della
     prenotazione e il link per ordinare o annullare;
   - `INDIRIZZO_SITO`: l'indirizzo del sito, usato in quel link (lascia quello predefinito,
     `https://el-even.vercel.app/piscina`, finché la piscina resta lì).

   Salva con l'icona del dischetto (o Ctrl/⌘ + S).
5. **Prova lo script.** Nel menu a tendina accanto al pulsante *Esegui* scegli `provaInserimento`
   e premi *Esegui*. La prima volta Google chiede l'autorizzazione: *Rivedi autorizzazioni* →
   scegli l'account → *Avanzate* → *Vai a … (non sicuro)* → *Consenti*. L'avviso compare perché lo
   script è tuo e non è stato verificato da Google: è normale. Tornando sul foglio trovi le schede
   **Prenotazioni**, **Ordini** e **Configurazione**, con una prenotazione di prova per domani (che puoi
   cancellare).
6. **Pubblica lo script come app web.** In alto a destra: *Esegui il deployment → Nuovo deployment*.
   Clicca l'ingranaggio accanto a *Seleziona tipo* e scegli **App web**. Imposta:
   - *Descrizione*: `Prenotazioni sito`;
   - *Esegui come*: **Me**;
   - *Chi può accedere*: **Chiunque** (serve perché i clienti prenotano senza accedere a Google;
     i dati dei clienti restano protetti dalla chiave dell'area riservata).

   Premi *Esegui il deployment* e **copia l'URL dell'app web**, che finisce con `/exec`.
7. Apri [`piscina/config.js`](config.js) e incolla l'URL tra le virgolette di `endpoint`:

   ```js
   endpoint: "https://script.google.com/macros/s/AKfycb…/exec",
   ```

   Nello stesso file aggiorna anche `nome`, `email`, `telefono` e `indirizzo` (i campi vuoti non
   compaiono sul sito). Salva e pubblica la modifica (commit): dopo la nuova build di El-Even su
   Vercel, qualche minuto, il sito è collegato.
8. **Prova dal sito.** Prenota un posto: deve comparire nella scheda *Prenotazioni* e, se hai
   impostato `EMAIL_AVVISI`, arrivare per email. Poi apri l'area riservata e inserisci la chiave.

> **Hai modificato `Code.gs` dopo la pubblicazione?** Le modifiche vanno ripubblicate:
> *Esegui il deployment → Gestisci deployment → matita (Modifica) → Versione: Nuova versione →
> Esegui il deployment*. L'URL resta lo stesso. Un *Nuovo deployment* invece creerebbe un URL
> diverso da riportare in `config.js`.

---

## 2. Cosa possono fare i clienti

- **Guardare la piscina in 3D.** Si ruota trascinando, si ingrandisce con la rotellina o con due dita.
  I pulsanti passano dalla vista 3D alla **pianta disegnata a mano**. Ogni posto ha un filo colorato:
  **libero**, **occupato** o **selezionato**, per la data e la fascia scelte in alto. La scena si apre
  nell'ora d'oro, poco prima del tramonto.
- **Vedere la piscina dal posto.** Cliccando un posto (sulla mappa, sulla pianta o nell'elenco) la
  telecamera vola lì, all'altezza di chi è seduto: si vede la vista da quel posto, con i suoi cuscini
  e il suo ombrellone in primo piano, e ci si guarda intorno trascinando.
  Le frecce passano al posto precedente o successivo.
- **Capire dove batte il sole.** Il cursore dell'ora sposta il sole e le ombre nella scena, dall'apertura
  alla chiusura. Per ogni posto una barra mostra **le ore di sole e di ombra** (palme, cabane e
  ombrelloni vicini), oltre alla distanza dall'acqua, dai gradini della vasca e dal bar.
- **Prenotare.** Scelgono data e fascia (giornata intera, mattina, pomeriggio), lasciano nome, email
  e telefono e ricevono subito il **codice della prenotazione** (es. `P-2027-0042`). Si paga alla
  cassa: il sito non chiede pagamenti online.
- **Ordinare al posto.** Con il codice e l'email ordinano dal menu del bar: l'ordine arriva subito
  nell'area riservata e il cliente ne vede lo stato (*Nuovo → In preparazione → Consegnato*).
  Possono scegliere "appena possibile" o un orario. Il browser ricorda le loro prenotazioni, così
  non devono riscrivere il codice.
- **Annullare** la prenotazione dal sito, fino a un certo numero di ore prima dell'inizio
  (impostabile, vedi sotto). Dopo devono chiamare la piscina.

---

## 3. L'area riservata

https://el-even.vercel.app/piscina/admin chiede la **chiave** impostata in `CHIAVE_ADMIN`. Con
*Ricorda la chiave su questo dispositivo* non la richiede più su quel computer o telefono
(da usare solo su dispositivi personali; *Esci* la cancella). Ha sei schede:

- **Giornata.** La mappa 3D con i posti occupati della data scelta (passando sopra un posto si vede chi
  l'ha prenotato), quanti posti sono liberi, l'incasso previsto, gli ordini da preparare e
  l'elenco degli arrivi. **Cliccando un posto libero** si registra al volo una prenotazione fatta
  al telefono o alla cassa: basta il nome (email e telefono sono facoltativi).
- **Prenotazioni.** L'elenco con cliente, contatti cliccabili, posto, data, fascia, persone, prezzo e
  note. Lo **stato** si cambia al volo (*Confermata → Arrivato*, oppure *Annullata*: il posto torna
  libero) e la casella **Pagato** segna chi ha già pagato. Ricerca, filtro per data e stato,
  **Esporta CSV** (si apre con Excel).
- **Ordini.** Una bacheca in tempo reale con tre colonne, *Nuovi → In preparazione → Consegnati*:
  ogni ordine mostra posto, cliente, prodotti, totale, orario di consegna e note. Si aggiorna da sola
  ogni pochi secondi e **suona** quando arriva un ordine nuovo (il browser chiede di cliccare una volta
  sulla pagina prima di poter suonare). Tienila aperta su un tablet al bar.
- **Disposizione.** L'editor dei posti, sulla pianta disegnata (o in 3D):
  - **trascina** un posto per spostarlo; la maniglia o i pulsanti lo **ruotano** (anche con i tasti
    `Q` / `E`; le frecce lo spostano di poco);
  - **aggiungi** un ombrellone, un lettino, un daybed, un salottino o una cabana dalla barra in
    alto, poi clicca dove metterlo; **duplica** o **elimina** il posto selezionato;
  - nel pannello a lato cambi **codice** (es. `A12`), **fila**, **prezzo** della giornata intera, note
    e se il posto è **attivo** (un posto non attivo resta nella mappa ma non si può prenotare);
  - l'**ombrellone** si sistema da solo di fianco ai lettini, e due posti vicini si dividono quello
    che sta in mezzo;
  - un posto **sopra un altro, dentro la vasca, sopra una palma o fuori dalla terrazza** diventa
    rosso, con l'avviso;
  - **Annulla** (Ctrl/⌘ + Z) torna indietro di una modifica; **Ripristina** riporta la disposizione
    iniziale;
  - nulla cambia per i clienti finché non premi **Salva disposizione**. Le prenotazioni già fatte
    restano legate al codice del posto: se rinomini o elimini un posto che ha prenotazioni future,
    l'editor te lo segnala.
- **Menu.** I prodotti del bar con categoria, nome, descrizione, prezzo e icona; la casella
  *disponibile* toglie al volo un prodotto finito. Si possono aggiungere, riordinare ed eliminare
  prodotti. I prezzi degli ordini vengono sempre ricalcolati dallo script con il menu salvato.
- **Impostazioni.**
  - orari di **apertura**, **cambio** (fine della mattina, inizio del pomeriggio) e **chiusura**;
  - **fattore mezza giornata**: quanto costa la mattina o il pomeriggio rispetto alla giornata intera
    (0,6 = 60%, arrotondato a 50 centesimi);
  - **giorni di anticipo**: fino a quanti giorni prima si può prenotare dal sito;
  - **ordini attivi**: spegnilo per sospendere gli ordini dal sito (per esempio a cucina chiusa);
  - **annullamento fino a N ore prima** dell'inizio della fascia;
  - **orientamento del nord** in gradi e **latitudine/longitudine** della piscina: servono perché sole
    e ombre nella scena 3D siano quelli veri. Con 0° il nord è in alto nella pianta; se nella realtà
    l'alto della pianta guarda a est, scrivi 90.

Il foglio Google resta sempre consultabile e modificabile direttamente: l'area riservata è solo una
vista più comoda, anche dal telefono. Per cancellare una prenotazione o un ordine basta eliminare la
riga nel foglio.

---

## 4. Personalizzare il sito per il cliente

| Cosa | Dove |
| --- | --- |
| Nome, email, telefono, indirizzo | [`config.js`](config.js) (e `NOME_PISCINA` in `backend/Code.gs`) |
| Testi della pagina (presentazione, servizi, regole, orari descritti) | [`index.html`](index.html) |
| Ragione sociale, P. IVA, tempi di conservazione | [`privacy.html`](privacy.html) (le parti evidenziate in giallo) |
| Colori e caratteri | le variabili in cima a [`style.css`](style.css) (`:root`), già con la palette di El-Even |
| Posti, prezzi, menu, orari | dall'area riservata, senza toccare i file |

- **La forma della piscina.** La terrazza (vasca, bar, palme, fioriere, lanterne) è descritta in metri in [`js/core.js`](js/core.js), nell'oggetto `MAPPA`: x verso est,
  z verso sud, origine al centro della vasca. Se la piscina vera è diversa dal disegno di partenza,
  si correggono lì le misure della vasca (`vasca`) e degli altri elementi. Il
  disegno a mano e la scena 3D si aggiornano da soli.
- **L'arredo.** I modelli e i materiali (lettini, ombrelloni, cabana, palme, bar) sono in
  [`js/arredo.js`](js/arredo.js) e [`js/forme.js`](js/forme.js), le luci e i colori delle ore del giorno in
  [`js/scene.js`](js/scene.js) (`setOra`), la pianta a mano in [`js/pianta.js`](js/pianta.js).
- **La libreria 3D.** La scena usa [three.js](https://threejs.org) (licenza MIT), inclusa nel sito in
  `vendor/three.min.js` così non si carica nulla da altri server. Contiene solo le parti usate dalla scena:
  se in `js/` serve un nome nuovo di three.js, si aggiunge a `tools/piscina/three-entry.js`. Si ricostruisce con
  `tools/piscina/build-three.sh`, che avvisa se manca qualcosa.
- **Il logo.** `img/el-even.svg` è lo stesso logo del sito El-Even (`el-even/public/brand/`).

---

## 5. Domande frequenti

**Quante email può inviare?** Google permette circa 100 email al giorno con un account Gmail gratuito e
1.500 con Google Workspace. Ogni prenotazione dal sito ne usa fino a due (avviso + conferma al cliente).
In alta stagione conviene Google Workspace, oppure mettere `CONFERMA_AL_CLIENTE` a `false` (il cliente
vede comunque il codice sullo schermo).

**Ho perso la chiave.** Cambiala in `Code.gs` (`CHIAVE_ADMIN`) e ripubblica una *nuova versione*
(vedi il riquadro al punto 1). Chi ha la chiave vecchia non entra più.

**Due clienti possono prenotare lo stesso posto?** No. Lo script controlla di nuovo il posto nel
momento in cui salva, uno alla volta: il secondo cliente vede un messaggio e sceglie un altro posto.
La giornata intera occupa sia la mattina sia il pomeriggio.

**E i pagamenti?** Si paga alla cassa all'arrivo (e al bar, o alla consegna, per gli ordini): il sito
non chiede carte di credito. In *Prenotazioni* la casella *Pagato* tiene traccia di chi ha già pagato.

**Arriva spam?** Il modulo ha un campo invisibile che i programmi automatici compilano e che fa scartare
la prenotazione. Se non basta, nel foglio le righe sospette si cancellano a mano.

**Il sito dice "Connessione non riuscita" o "Il server ha risposto con un errore".** Controlla che l'URL
in `config.js` finisca con `/exec`, che l'app web sia pubblicata con accesso *Chiunque* e che l'ultima
versione sia stata ripubblicata. Aprendo l'URL nel browser devi vedere
`{"ok":true,"service":"piscina-prenotazioni"…}`.

**Il 3D va lento su un telefono vecchio.** La scena misura la propria velocità e, se rallenta, si disegna un
poco meno nitida fino a tornare fluida; quando nessuno la tocca lavora a metà ritmo, e si ferma sotto una
finestra aperta o fuori dallo schermo, per non consumare batteria. La pianta dall'alto è la vista più leggera. Se il browser non supporta il 3D
(WebGL), il sito lo dice e si può comunque prenotare dall'elenco dei posti.

**Posso usare un altro dominio?** Sì: con un dominio collegato al progetto Vercel `el-even` la piscina è
subito anche lì, a `/piscina`; aggiorna `INDIRIZZO_SITO` in `Code.gs` e `casa` in `config.js`. Se invece
copi la cartella su un altro hosting in un percorso diverso da `/piscina/`, cambia il `<base href>` in cima
a `index.html` e `admin/index.html`. Non c'è nulla da installare.

**Privacy e GDPR.** Il modulo chiede il consenso e rimanda a `privacy.html`, una bozza da completare e
far controllare al consulente della piscina. I dati restano nell'account Google della piscina; nel browser
del cliente restano solo i codici delle sue prenotazioni, per ritrovarle.

---

## Cosa c'è nella cartella

```
piscina/
  index.html        il sito: mappa 3D, scelta del posto, prenotazione, ordini, prezzi, menu, info
  privacy.html      l'informativa privacy (bozza con le parti da completare evidenziate)
  style.css         l'aspetto del sito (colori e caratteri in cima)
  config.js         l'unico file da toccare per collegare Google Sheets
  js/core.js        la pianta in metri, le regole (fasce, prezzi, sovrapposizioni, sole), il menu predefinito
  js/api.js         il collegamento al foglio Google e la modalità dimostrativa
  js/scene.js       la scena 3D: piscina, posti, telecamere, sole e ombre, editor della disposizione
  js/app.js         il sito dei clienti: mappa, prenotazione, ordini
  js/ancore.js      i link "#sezione" interni alla pagina (vedi "Come è collegata al sito El-Even")
  vendor/three.min.js  la libreria 3D (three.js, licenza MIT), ricostruita da tools/piscina/build-three.sh
  fonts/            i caratteri di El-Even (licenza SIL Open Font License, vedi fonts/LICENZE.md)
  img/el-even.svg   il logo
  admin/            l'area riservata: index.html, admin.css, admin.js
  backend/Code.gs   lo script da incollare in Google Apps Script
```
