/* =============================================================================
   Sito dell'hotel: il modulo di richiesta.
   Controlla i campi, calcola le notti, invia la richiesta all'app web di
   Google Apps Script (config.js → endpoint) e mostra la conferma.
   Senza endpoint lavora in "modalità dimostrativa" e salva nel browser.
   ============================================================================= */
(function () {
  "use strict";

  var cfg = window.HOTEL_CONFIG || {};
  var DEMO_KEY = "hotel-richieste-demo";

  /* ------------------------------------------------------------ Menu mobile */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      toggle.setAttribute("aria-label", open ? "Apri il menu" : "Chiudi il menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var anno = document.getElementById("anno");
  if (anno) anno.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------ Modulo */
  var form = document.getElementById("richiesta-form");
  if (!form) return;

  var f = {
    nome: form.elements.nome,
    cognome: form.elements.cognome,
    email: form.elements.email,
    telefono: form.elements.telefono,
    checkin: form.elements.checkin,
    checkout: form.elements.checkout,
    adulti: form.elements.adulti,
    bambini: form.elements.bambini,
    camera: form.elements.camera,
    messaggio: form.elements.messaggio,
    privacy: form.elements.privacy,
    hp: form.elements.sito_web,
  };
  var notti = document.getElementById("notti");
  var errore = document.getElementById("richiesta-errore");
  var invia = document.getElementById("invia");
  var ok = document.getElementById("richiesta-ok");

  /* Date: non si può arrivare nel passato e si parte almeno il giorno dopo. */
  var oggi = isoDate(new Date());
  f.checkin.min = oggi;
  f.checkout.min = addDays(oggi, 1);

  f.checkin.addEventListener("change", function () {
    if (f.checkin.value) {
      f.checkout.min = addDays(f.checkin.value, 1);
      if (!f.checkout.value || f.checkout.value <= f.checkin.value) {
        f.checkout.value = addDays(f.checkin.value, 1);
      }
    }
    aggiornaNotti();
  });
  f.checkout.addEventListener("change", aggiornaNotti);

  /* I pulsanti "Richiedi" delle camere preselezionano la camera. */
  document.querySelectorAll("[data-camera]").forEach(function (a) {
    a.addEventListener("click", function () {
      var v = a.getAttribute("data-camera");
      for (var i = 0; i < f.camera.options.length; i++) {
        if (f.camera.options[i].value === v) f.camera.selectedIndex = i;
      }
    });
  });

  /* Gli errori spariscono appena si corregge il campo. */
  ["nome", "cognome", "email", "checkin", "checkout", "privacy"].forEach(function (k) {
    f[k].addEventListener("input", function () { setError(k, ""); });
    f[k].addEventListener("change", function () { setError(k, ""); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    nascondiErrore();
    var dati = leggi();
    var problemi = valida(dati);
    if (problemi.length) {
      problemi.forEach(function (p) { setError(p.campo, p.messaggio); });
      f[problemi[0].campo].focus();
      return;
    }
    inviaRichiesta(dati);
  });

  document.getElementById("nuova-richiesta").addEventListener("click", function () {
    ok.hidden = true;
    form.hidden = false;
    form.reset();
    f.checkout.min = addDays(oggi, 1);
    aggiornaNotti();
    f.nome.focus();
  });

  /* ---------------------------------------------------------------- Funzioni */
  function leggi() {
    return {
      nome: f.nome.value.trim(),
      cognome: f.cognome.value.trim(),
      email: f.email.value.trim(),
      telefono: f.telefono.value.trim(),
      checkin: f.checkin.value,
      checkout: f.checkout.value,
      adulti: parseInt(f.adulti.value, 10) || 0,
      bambini: parseInt(f.bambini.value, 10) || 0,
      camera: f.camera.value,
      messaggio: f.messaggio.value.trim(),
      privacy: f.privacy.checked,
      sito_web: f.hp.value,
    };
  }

  function valida(d) {
    var p = [];
    if (!d.nome) p.push({ campo: "nome", messaggio: "Inserisci il tuo nome." });
    if (!d.cognome) p.push({ campo: "cognome", messaggio: "Inserisci il tuo cognome." });
    if (!d.email) p.push({ campo: "email", messaggio: "Inserisci la tua email." });
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) p.push({ campo: "email", messaggio: "L'email non sembra corretta." });
    if (!d.checkin) p.push({ campo: "checkin", messaggio: "Scegli la data di arrivo." });
    else if (d.checkin < oggi) p.push({ campo: "checkin", messaggio: "La data di arrivo non può essere nel passato." });
    if (!d.checkout) p.push({ campo: "checkout", messaggio: "Scegli la data di partenza." });
    else if (d.checkin && d.checkout <= d.checkin) p.push({ campo: "checkout", messaggio: "La partenza deve essere dopo l'arrivo." });
    if (!d.privacy) p.push({ campo: "privacy", messaggio: "Per inviare la richiesta serve il consenso al trattamento dei dati." });
    return p;
  }

  function inviaRichiesta(d) {
    var payload = {
      action: "create",
      nome: d.nome,
      cognome: d.cognome,
      email: d.email,
      telefono: d.telefono,
      checkin: d.checkin,
      checkout: d.checkout,
      notti: calcolaNotti(d.checkin, d.checkout),
      adulti: d.adulti,
      bambini: d.bambini,
      camera: d.camera,
      messaggio: d.messaggio,
      privacy: d.privacy,
      sito_web: d.sito_web,
      origine: location.href.split("#")[0],
      lingua: navigator.language || "",
    };

    invia.disabled = true;
    var testoOriginale = invia.textContent;
    invia.textContent = "Invio in corso…";

    var promessa = cfg.endpoint ? inviaRemoto(payload) : inviaDemo(payload);

    promessa
      .then(function (r) { mostraConferma(payload, r); })
      .catch(function (err) {
        mostraErrore(err);
      })
      .then(function () {
        invia.disabled = false;
        invia.textContent = testoOriginale;
      });
  }

  function inviaRemoto(payload) {
    if (!window.fetch) return Promise.reject(new Error("browser"));
    return fetch(cfg.endpoint, {
      method: "POST",
      /* text/plain evita la richiesta preliminare CORS, a cui Apps Script non risponde. */
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (r) {
        if (!r || r.ok !== true) throw new Error((r && r.message) || "server");
        return r;
      });
  }

  function inviaDemo(payload) {
    return new Promise(function (resolve) {
      var lista = leggiDemo();
      var id = "DEMO-" + String(lista.length + 1).padStart(4, "0");
      var record = Object.assign({}, payload, {
        id: id,
        ricevuta: new Date().toISOString(),
        stato: "Nuova",
      });
      delete record.action;
      delete record.sito_web;
      lista.push(record);
      try { localStorage.setItem(DEMO_KEY, JSON.stringify(lista)); } catch (e) { /* spazio pieno o bloccato */ }
      setTimeout(function () { resolve({ ok: true, id: id, demo: true }); }, 500);
    });
  }

  function leggiDemo() {
    try {
      var raw = localStorage.getItem(DEMO_KEY);
      var lista = raw ? JSON.parse(raw) : [];
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return []; }
  }

  function mostraConferma(payload, r) {
    document.getElementById("ok-id").textContent = r.id || "—";
    document.getElementById("ok-email").textContent = payload.email;
    document.getElementById("ok-tempo").textContent = cfg.replyWithin || "24 ore";
    document.getElementById("ok-demo").hidden = !r.demo;

    var ospiti = payload.adulti + (payload.adulti === 1 ? " adulto" : " adulti");
    if (payload.bambini) ospiti += ", " + payload.bambini + (payload.bambini === 1 ? " bambino" : " bambini");
    var righe = [
      ["Ospite", payload.nome + " " + payload.cognome],
      ["Soggiorno", dataIt(payload.checkin) + " → " + dataIt(payload.checkout) + " (" + payload.notti + (payload.notti === 1 ? " notte" : " notti") + ")"],
      ["Ospiti", ospiti],
      ["Camera", payload.camera],
    ];
    var dl = document.getElementById("ok-riepilogo");
    dl.textContent = "";
    righe.forEach(function (r) {
      var dt = document.createElement("dt"); dt.textContent = r[0];
      var dd = document.createElement("dd"); dd.textContent = r[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });

    form.hidden = true;
    ok.hidden = false;
    ok.focus();
    ok.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function mostraErrore(err) {
    var contatti = [];
    if (cfg.phone) contatti.push("chiamaci al " + cfg.phone);
    if (cfg.email) contatti.push("scrivici a " + cfg.email);
    errore.textContent = "Non siamo riusciti a inviare la richiesta (" + (err && err.message ? err.message : "errore di rete") + "). Riprova tra qualche istante" + (contatti.length ? " oppure " + contatti.join(" o ") : "") + ".";
    errore.hidden = false;
    errore.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function nascondiErrore() { errore.hidden = true; errore.textContent = ""; }

  function setError(campo, messaggio) {
    var el = document.getElementById("err-" + campo);
    if (el) el.textContent = messaggio;
    if (f[campo] && f[campo].type !== "checkbox") {
      if (messaggio) f[campo].setAttribute("aria-invalid", "true");
      else f[campo].removeAttribute("aria-invalid");
    }
  }

  function aggiornaNotti() {
    var n = calcolaNotti(f.checkin.value, f.checkout.value);
    if (n > 0) {
      notti.textContent = n === 1 ? "1 notte" : n + " notti";
      notti.textContent += ", dal " + dataIt(f.checkin.value) + " al " + dataIt(f.checkout.value);
    } else {
      notti.textContent = "";
    }
  }

  function calcolaNotti(a, b) {
    if (!a || !b) return 0;
    var da = new Date(a + "T12:00:00"), al = new Date(b + "T12:00:00");
    var n = Math.round((al - da) / 86400000);
    return n > 0 ? n : 0;
  }

  function isoDate(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var g = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + g;
  }

  function addDays(iso, n) {
    var d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + n);
    return isoDate(d);
  }

  function dataIt(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    try {
      return d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    } catch (e) {
      return iso;
    }
  }
})();
