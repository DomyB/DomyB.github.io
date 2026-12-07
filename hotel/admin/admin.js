/* =============================================================================
   Area riservata: elenco e gestione delle richieste ricevute.
   Legge le richieste dall'app web di Google Apps Script (config.js → endpoint)
   con la chiave di accesso impostata nello script. Senza endpoint mostra le
   richieste salvate nel browser dalla modalità dimostrativa del modulo.
   ============================================================================= */
(function () {
  "use strict";

  var cfg = window.HOTEL_CONFIG || {};
  var DEMO = !cfg.endpoint;
  var DEMO_KEY = "hotel-richieste-demo";
  var TOKEN_KEY = "hotel-admin-token";
  var STATI = ["Nuova", "Risposta", "Confermata", "Annullata"];

  var el = {
    demoBanner: document.getElementById("demo-banner"),
    login: document.getElementById("login"),
    loginForm: document.getElementById("login-form"),
    loginErrore: document.getElementById("login-errore"),
    token: document.getElementById("token"),
    ricorda: document.getElementById("ricorda"),
    entra: document.getElementById("entra"),
    esci: document.getElementById("esci"),
    dashboard: document.getElementById("dashboard"),
    aggiornato: document.getElementById("aggiornato"),
    cerca: document.getElementById("cerca"),
    filtroStato: document.getElementById("filtro-stato"),
    aggiorna: document.getElementById("aggiorna"),
    esporta: document.getElementById("esporta"),
    errore: document.getElementById("dash-errore"),
    righe: document.getElementById("righe"),
    vuoto: document.getElementById("vuoto"),
    caricamento: document.getElementById("caricamento"),
    template: document.getElementById("riga-template"),
    brand: document.getElementById("brand-name"),
  };

  var stato = { token: "", richieste: [], q: "", filtro: "tutte" };

  if (cfg.hotelName && el.brand) el.brand.textContent = cfg.hotelName;
  document.title = "Richieste ricevute · " + (cfg.hotelName || "Area riservata");

  /* -------------------------------------------------------------------- Avvio */
  if (DEMO) {
    el.demoBanner.hidden = false;
    apriDashboard();
  } else {
    stato.token = tokenSalvato();
    if (stato.token) apriDashboard(); else apriLogin();
  }

  el.loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = el.token.value.trim();
    if (!t) return;
    el.loginErrore.textContent = "";
    el.entra.disabled = true;
    api({ action: "list", token: t })
      .then(function (r) {
        stato.token = t;
        salvaToken(t, el.ricorda.checked);
        stato.richieste = normalizza(r.richieste);
        apriDashboard(true);
      })
      .catch(function (err) {
        el.loginErrore.textContent = err && err.code === "unauthorized"
          ? "Chiave non valida. Controlla CHIAVE_ADMIN nello script di Google."
          : "Non riesco a contattare lo script di Google (" + messaggio(err) + "). Controlla l'indirizzo in config.js e che l'app web sia pubblicata.";
      })
      .then(function () { el.entra.disabled = false; });
  });

  el.esci.addEventListener("click", function () {
    stato.token = "";
    try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignora */ }
    stato.richieste = [];
    apriLogin();
  });

  el.cerca.addEventListener("input", function () { stato.q = el.cerca.value.trim().toLowerCase(); render(); });
  el.filtroStato.addEventListener("change", function () { stato.filtro = el.filtroStato.value; render(); });
  el.aggiorna.addEventListener("click", function () { carica(); });
  el.esporta.addEventListener("click", esportaCsv);

  el.righe.addEventListener("change", function (e) {
    var select = e.target.closest("select.r-stato");
    if (!select) return;
    cambiaStato(select.getAttribute("data-id"), select.value, select);
  });

  el.righe.addEventListener("click", function (e) {
    var more = e.target.closest("button.more");
    if (!more) return;
    var span = more.parentNode;
    span.textContent = span.getAttribute("data-full");
  });

  /* --------------------------------------------------------------- Schermate */
  function apriLogin() {
    el.login.hidden = false;
    el.dashboard.hidden = true;
    el.esci.hidden = true;
    el.token.value = "";
    el.token.focus();
  }

  function apriDashboard(giaCaricato) {
    el.login.hidden = true;
    el.dashboard.hidden = false;
    el.esci.hidden = DEMO;
    if (giaCaricato) { render(); segnaAggiornato(); } else { carica(); }
  }

  function carica() {
    nascondiErrore();
    el.caricamento.hidden = false;
    el.vuoto.hidden = true;
    var p = DEMO
      ? Promise.resolve({ ok: true, richieste: leggiDemo() })
      : api({ action: "list", token: stato.token });
    return p
      .then(function (r) {
        stato.richieste = normalizza(r.richieste);
        render();
        segnaAggiornato();
      })
      .catch(function (err) {
        if (err && err.code === "unauthorized") {
          try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignora */ }
          apriLogin();
          el.loginErrore.textContent = "La chiave non è più valida: inseriscila di nuovo.";
          return;
        }
        mostraErrore("Non riesco a caricare le richieste (" + messaggio(err) + ").");
      })
      .then(function () { el.caricamento.hidden = true; });
  }

  function cambiaStato(id, nuovo, select) {
    if (STATI.indexOf(nuovo) < 0) return;
    var r = trova(id);
    if (!r) return;
    var precedente = r.stato;
    r.stato = nuovo;
    select.setAttribute("data-stato", nuovo);
    select.disabled = true;
    aggiornaStatistiche();

    var p = DEMO ? salvaDemo() : api({ action: "status", token: stato.token, id: id, stato: nuovo });
    p.catch(function (err) {
      r.stato = precedente;
      select.value = precedente;
      select.setAttribute("data-stato", precedente);
      aggiornaStatistiche();
      mostraErrore("Non sono riuscito a salvare lo stato di " + id + " (" + messaggio(err) + ").");
    }).then(function () { select.disabled = false; });
  }

  /* -------------------------------------------------------------------- Vista */
  function render() {
    var lista = filtrate();
    el.righe.textContent = "";
    lista.forEach(function (r) { el.righe.appendChild(riga(r)); });
    el.vuoto.hidden = lista.length > 0;
    aggiornaStatistiche();
  }

  function filtrate() {
    return stato.richieste.filter(function (r) {
      if (stato.filtro !== "tutte" && r.stato !== stato.filtro) return false;
      if (!stato.q) return true;
      var testo = [r.id, r.nome, r.cognome, r.email, r.telefono, r.camera, r.messaggio].join(" ").toLowerCase();
      return testo.indexOf(stato.q) >= 0;
    });
  }

  function riga(r) {
    var tr = el.template.content.firstElementChild.cloneNode(true);
    q(tr, ".r-id").textContent = r.id;
    q(tr, ".r-ricevuta").textContent = "ricevuta " + dataOraIt(r.ricevuta);
    q(tr, ".r-nome").textContent = (r.nome + " " + r.cognome).trim();

    var email = q(tr, ".r-email");
    if (r.email) {
      email.textContent = r.email;
      email.href = "mailto:" + encodeURIComponent(r.email) + "?subject=" + encodeURIComponent("Richiesta " + r.id + " · " + (cfg.hotelName || "Hotel"));
    }
    var tel = q(tr, ".r-telefono");
    if (r.telefono) { tel.textContent = r.telefono; tel.href = "tel:" + r.telefono.replace(/[^\d+]/g, ""); }

    q(tr, ".r-date").textContent = dataIt(r.checkin) + " → " + dataIt(r.checkout);
    q(tr, ".r-notti").textContent = r.notti === 1 ? "1 notte" : r.notti + " notti";
    var ospiti = r.adulti + (r.adulti === 1 ? " adulto" : " adulti");
    if (r.bambini) ospiti += ", " + r.bambini + (r.bambini === 1 ? " bambino" : " bambini");
    q(tr, ".r-ospiti").textContent = ospiti;
    q(tr, ".r-camera").textContent = r.camera || "—";

    var msg = q(tr, ".r-messaggio");
    if (r.messaggio && r.messaggio.length > 160) {
      msg.setAttribute("data-full", r.messaggio);
      msg.textContent = r.messaggio.slice(0, 150).trim() + "…";
      var more = document.createElement("button");
      more.type = "button"; more.className = "more"; more.textContent = "mostra tutto";
      msg.appendChild(more);
    } else {
      msg.textContent = r.messaggio || "";
    }

    var sel = q(tr, ".r-stato");
    sel.value = STATI.indexOf(r.stato) >= 0 ? r.stato : "Nuova";
    sel.setAttribute("data-stato", sel.value);
    sel.setAttribute("data-id", r.id);
    return tr;
  }

  function aggiornaStatistiche() {
    var oggi = isoOggi();
    var limite = addDays(oggi, 7);
    var nuove = 0, confermate = 0, arrivi = 0;
    stato.richieste.forEach(function (r) {
      if (r.stato === "Nuova") nuove++;
      if (r.stato === "Confermata") confermate++;
      if (r.stato !== "Annullata" && r.checkin >= oggi && r.checkin <= limite) arrivi++;
    });
    document.getElementById("stat-nuove").textContent = String(nuove);
    document.getElementById("stat-confermate").textContent = String(confermate);
    document.getElementById("stat-arrivi").textContent = String(arrivi);
    document.getElementById("stat-totale").textContent = String(stato.richieste.length);
  }

  function segnaAggiornato() {
    el.aggiornato.textContent = "Aggiornato alle " + new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
  }

  function esportaCsv() {
    var colonne = ["ID", "Ricevuta il", "Stato", "Nome", "Cognome", "Email", "Telefono", "Arrivo", "Partenza", "Notti", "Adulti", "Bambini", "Camera", "Messaggio"];
    var chiavi = ["id", "ricevuta", "stato", "nome", "cognome", "email", "telefono", "checkin", "checkout", "notti", "adulti", "bambini", "camera", "messaggio"];
    var righe = [colonne.join(";")];
    filtrate().forEach(function (r) {
      righe.push(chiavi.map(function (k) { return csv(r[k]); }).join(";"));
    });
    /* Il BOM iniziale fa aprire correttamente gli accenti a Excel. */
    var blob = new Blob(["﻿" + righe.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "richieste-" + isoOggi() + ".csv";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function csv(v) {
    var s = v === null || v === undefined ? "" : String(v);
    return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  /* --------------------------------------------------------------------- Dati */
  function api(body) {
    if (!window.fetch) return Promise.reject(errore("browser", "browser non supportato"));
    return fetch(cfg.endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      redirect: "follow",
    })
      .then(function (res) {
        if (!res.ok) throw errore("http", "errore HTTP " + res.status);
        return res.json().catch(function () { throw errore("json", "risposta non leggibile"); });
      })
      .then(function (r) {
        if (!r || r.ok !== true) throw errore((r && r.error) || "server", (r && r.message) || "errore del server");
        return r;
      });
  }

  function errore(code, msg) { var e = new Error(msg); e.code = code; return e; }
  function messaggio(err) { return err && err.message ? err.message : "errore di rete"; }

  function normalizza(lista) {
    return (Array.isArray(lista) ? lista : []).map(function (r) {
      return {
        id: String(r.id || ""),
        ricevuta: String(r.ricevuta || ""),
        stato: STATI.indexOf(r.stato) >= 0 ? r.stato : "Nuova",
        nome: String(r.nome || ""),
        cognome: String(r.cognome || ""),
        email: String(r.email || ""),
        telefono: String(r.telefono || ""),
        checkin: String(r.checkin || "").slice(0, 10),
        checkout: String(r.checkout || "").slice(0, 10),
        notti: parseInt(r.notti, 10) || 0,
        adulti: parseInt(r.adulti, 10) || 0,
        bambini: parseInt(r.bambini, 10) || 0,
        camera: String(r.camera || ""),
        messaggio: String(r.messaggio || ""),
      };
    }).sort(function (a, b) { return a.ricevuta < b.ricevuta ? 1 : a.ricevuta > b.ricevuta ? -1 : 0; });
  }

  function trova(id) {
    for (var i = 0; i < stato.richieste.length; i++) if (stato.richieste[i].id === id) return stato.richieste[i];
    return null;
  }

  function leggiDemo() {
    try {
      var raw = localStorage.getItem(DEMO_KEY);
      var lista = raw ? JSON.parse(raw) : [];
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return []; }
  }

  function salvaDemo() {
    return new Promise(function (resolve, reject) {
      try {
        var lista = leggiDemo();
        lista.forEach(function (r) {
          var agg = trova(r.id);
          if (agg) r.stato = agg.stato;
        });
        localStorage.setItem(DEMO_KEY, JSON.stringify(lista));
        resolve();
      } catch (e) { reject(errore("storage", "memoria del browser non disponibile")); }
    });
  }

  function tokenSalvato() {
    try { return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
  }

  function salvaToken(t, ricorda) {
    try {
      sessionStorage.setItem(TOKEN_KEY, t);
      if (ricorda) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* ignora */ }
  }

  /* ----------------------------------------------------------------- Messaggi */
  function mostraErrore(testo) { el.errore.textContent = testo; el.errore.hidden = false; }
  function nascondiErrore() { el.errore.hidden = true; el.errore.textContent = ""; }

  /* --------------------------------------------------------------------- Date */
  function q(root, sel) { return root.querySelector(sel); }

  function isoOggi() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function addDays(iso, n) {
    var d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function dataIt(iso) {
    if (!iso) return "—";
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }

  function dataOraIt(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleString("it-IT", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
})();
