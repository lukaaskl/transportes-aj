/* ============ CONFIGURACIÓN (lo único que hay que editar) ============
   Completa los datos de contacto. Lo que dejes vacío ("") no se muestra.
   whatsapp: solo números con código de país, sin + ni espacios. Ej: "56912345678" */
var CONTACT = {
  whatsapp: "",
  email: "",
  telefono: "",
  direccion: "",
  horario: ""
};
var BITACORA_URL = "https://lukaaskl.github.io/Bitacora-de-Viajes/";
/* ===================================================================== */

function ajMain() {
  var root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var base = (document.querySelector('meta[name="base"]') || {}).content || "./";

  /* ---------- tema: auto -> claro -> oscuro ---------- */
  var modes = ["auto", "light", "dark"], names = { auto: "Tema automático", light: "Tema claro", dark: "Tema oscuro" };
  var icons = {
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 000 18z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/></svg>'
  };
  function mode() { var m = get("aj-tema"); return modes.indexOf(m) < 0 ? "auto" : m; }
  function apply(m) {
    if (m === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", m);
    var b = document.getElementById("tema");
    if (b) { b.innerHTML = icons[m]; b.setAttribute("aria-label", names[m] + " (cambiar)"); b.title = names[m]; }
  }
  apply(mode());
  var tb = document.getElementById("tema");
  if (tb) tb.addEventListener("click", function () {
    var m = modes[(modes.indexOf(mode()) + 1) % 3]; set("aj-tema", m); apply(m);
  });

  /* ---------- enlaces de contacto ---------- */
  function wa(text) { return "https://wa.me/" + CONTACT.whatsapp + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function hasChannel() { return !!(CONTACT.whatsapp || CONTACT.email); }

  /* ---------- botón de charla ---------- */
  var chat = document.getElementById("chatbox"), fab = document.getElementById("chatfab");
  if (chat && fab) {
    var topics = [
      ["Quiero cotizar un flete", "Hola, quiero cotizar un flete con Transportes A.J."],
      ["Consultar disponibilidad", "Hola, quiero consultar disponibilidad de camión."],
      ["Otra consulta", "Hola, tengo una consulta para Transportes A.J."]
    ];
    var opts = chat.querySelector(".opts");
    topics.forEach(function (t) {
      var a = document.createElement("a");
      a.textContent = t[0];
      if (CONTACT.whatsapp) { a.href = wa(t[1]); a.target = "_blank"; a.rel = "noopener"; }
      else a.href = base + "contacto/?asunto=" + encodeURIComponent(t[0]);
      opts.appendChild(a);
    });
    fab.addEventListener("click", function () {
      var open = chat.classList.toggle("open"); fab.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") chat.classList.remove("open"); });
  }

  /* ---------- pie: acceso a la bitácora ---------- */
  document.querySelectorAll("[data-bitacora]").forEach(function (a) { a.href = BITACORA_URL; });

  /* ---------- datos de contacto visibles ---------- */
  var list = document.getElementById("contactos");
  if (list) {
    var rows = [];
    if (CONTACT.whatsapp) rows.push(["WhatsApp", "+" + CONTACT.whatsapp, wa("")]);
    if (CONTACT.telefono) rows.push(["Teléfono", CONTACT.telefono, "tel:" + CONTACT.telefono.replace(/[^+\d]/g, "")]);
    if (CONTACT.email) rows.push(["Correo", CONTACT.email, "mailto:" + CONTACT.email]);
    if (CONTACT.direccion) rows.push(["Dirección", CONTACT.direccion, ""]);
    if (CONTACT.horario) rows.push(["Horario", CONTACT.horario, ""]);
    if (!rows.length) list.parentNode.style.display = "none";
    rows.forEach(function (r) {
      var d = document.createElement("div"); d.className = "ci";
      var w = document.createElement("div"), b = document.createElement("b"); b.textContent = r[0]; w.appendChild(b);
      if (r[2]) { var a = document.createElement("a"); a.href = r[2]; a.textContent = r[1]; if (r[2].indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; } w.appendChild(a); }
      else w.appendChild(document.createTextNode(r[1]));
      d.appendChild(w); list.appendChild(d);
    });
  }

  /* ---------- formulario de cotización ---------- */
  var form = document.getElementById("cotiza");
  if (form) {
    var qs = new URLSearchParams(location.search), asunto = qs.get("asunto");
    if (asunto && form.elements.comentario) form.elements.comentario.value = asunto + ".";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, v = function (n) { return (f[n] && f[n].value || "").trim(); };
      var lines = ["Solicitud de cotización · Transportes A.J. LTDA.",
        "Nombre: " + v("nombre"), "Empresa: " + (v("empresa") || "—"), "Contacto: " + v("contacto"),
        "Carga: " + v("carga"), "Cantidad aprox.: " + (v("cantidad") || "—"),
        "Origen: " + v("origen"), "Destino: " + v("destino"), "Fecha deseada: " + (v("fecha") || "—")];
      if (v("comentario")) lines.push("Comentario: " + v("comentario"));
      var text = lines.join("\n"), out = document.getElementById("salida"), msg = document.getElementById("salidaMsg");
      var btn = form.querySelector("button[type=submit]"); if (btn) btn.disabled = true;
      var fb = function () {
        if (CONTACT.whatsapp) { window.open(wa(text), "_blank", "noopener"); msg.textContent = "Se abrió WhatsApp con tu solicitud lista para enviar."; }
        else if (CONTACT.email) { location.href = "mailto:" + CONTACT.email + "?subject=" + encodeURIComponent("Cotización de flete") + "&body=" + encodeURIComponent(text); msg.textContent = "Se abrió tu correo con la solicitud lista para enviar."; }
        else msg.textContent = "No pudimos enviar la solicitud automáticamente. Copia el texto y envíalo por tu medio habitual.";
      };
      var S = function (n, max) { return { stringValue: v(n).slice(0, max) }; };
      var body = { fields: { nombre: S("nombre", 100), empresa: S("empresa", 100), contacto: S("contacto", 120), carga: S("carga", 40), cantidad: S("cantidad", 60), origen: S("origen", 120), destino: S("destino", 120), fecha: S("fecha", 20), comentario: S("comentario", 1000), estado: { stringValue: "nuevo" }, creado: { integerValue: String(Date.now()) } } };
      fetch(FS + "/cotizaciones?key=" + FKEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) throw 0; msg.textContent = "¡Listo! Recibimos tu solicitud y te responderemos a la brevedad."; form.reset(); })
        .catch(fb).then(function () { if (btn) btn.disabled = false; });
      document.getElementById("salidaTxt").textContent = text;
      out.style.display = "block"; out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    var cp = document.getElementById("copiar");
    if (cp) cp.addEventListener("click", function () {
      var t = document.getElementById("salidaTxt").textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { cp.textContent = "Copiado ✓"; }, function () { cp.textContent = "Selecciona y copia el texto"; });
    });
  }

  /* ---------- marca: copiar color ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var h = b.getAttribute("data-copy"), o = b.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(h) : Promise.reject()).then(function () { b.textContent = "Copiado ✓"; setTimeout(function () { b.textContent = o; }, 1400); }, function () { b.textContent = h; });
    });
  });
}

/* ---------- animaciones al hacer scroll ---------- */
function ajReveal() {
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js");
  var els = document.querySelectorAll(".card,.s>h2,.s>.eyebrow,.cal,.faq details,.t");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  els.forEach(function (el, i) { el.classList.add("rv"); el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
}


/* ---------- datos editables desde el Portal (Firestore, lectura pública) ---------- */
var FKEY = "AIzaSyD1rV7jmPw2pZd4bkj1CfkKUijARYT76IA", FS = "https://firestore.googleapis.com/v1/projects/bitacora-viajes1/databases/(default)/documents";
function ajApply(cfg, gal) {
  var c = cfg.contacto || {}; ["whatsapp", "email", "telefono", "direccion", "horario"].forEach(function (k) { if (c[k]) CONTACT[k] = c[k]; });
  document.addEventListener("DOMContentLoaded", function () {});
  window.__aj = { cfg: cfg, gal: gal };
}
function ajDom() {
  var a = window.__aj || { cfg: {}, gal: [] }, cfg = a.cfg;
  var lead = document.getElementById("heroLead"); if (lead && cfg.portada && cfg.portada.lead) lead.textContent = cfg.portada.lead;
  var n = document.getElementById("nosotros");
  if (n && cfg.nosotros && cfg.nosotros.texto) { n.querySelector("h2").textContent = cfg.nosotros.titulo || "Sobre nosotros"; n.querySelector("p").textContent = cfg.nosotros.texto; n.hidden = false; }
  var fq = document.querySelector(".faq");
  if (fq && cfg.faq && cfg.faq.length) { fq.textContent = ""; cfg.faq.forEach(function (f) { if (!f.q) return; var d = document.createElement("details"), s = document.createElement("summary"), p = document.createElement("p"); s.textContent = f.q; p.textContent = f.a || ""; d.appendChild(s); d.appendChild(p); fq.appendChild(d); }); }
  var s = document.getElementById("galeria"), g = document.getElementById("galGrid");
  if (s && g && a.gal.length) { a.gal.forEach(function (src) { var i = document.createElement("img"); i.src = src; i.alt = "Transportes A.J."; i.loading = "lazy"; g.appendChild(i); }); s.hidden = false; }
}
function ajGet(p) { return fetch(FS + p).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); }
Promise.race([
  Promise.all([ajGet("/sitio/config?key=" + FKEY), document.getElementById("galeria") ? ajGet("/galeria?pageSize=12&orderBy=orden%20desc&key=" + FKEY) : Promise.resolve({})]),
  new Promise(function (r) { setTimeout(function () { r(null); }, 1500); })
]).then(function (res) {
  var cfg = {}, gal = [];
  if (res) {
    try { cfg = JSON.parse(res[0].fields.json.stringValue); } catch (e) {}
    try { gal = (res[1].documents || []).map(function (d) { return d.fields.src.stringValue; }); } catch (e) {}
  }
  ajApply(cfg, gal); ajMain(); ajDom(); ajReveal();
});
