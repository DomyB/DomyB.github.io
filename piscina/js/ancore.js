/* Link interni alla pagina ("#mappa", "#principale").
   Le pagine dichiarano <base href> perché sul sito El-Even sono servite anche
   senza barra finale (/piscina, /piscina/admin). Con la base, un link "#mappa"
   punterebbe a /piscina/#mappa, cioè a un altro indirizzo: il browser
   ricaricherebbe la pagina (e la scena 3D). Qui lo trasformiamo in un semplice
   scorrimento, come farebbe un'ancora normale. */

export function ancoreInterne() {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!a || a.target === "_blank") return;
    e.preventDefault();
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    history.replaceState(history.state, "", location.pathname + location.search + "#" + encodeURIComponent(id));
    el.scrollIntoView({ block: "start" });
    // Come un'ancora vera, sposta anche il punto di partenza della tastiera.
    if (!el.matches("a, button, input, select, textarea, [tabindex]")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  });
}
