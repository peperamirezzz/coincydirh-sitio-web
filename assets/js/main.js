/* COINCYDIRH — interacciones y animaciones */
(function () {
  "use strict";
  var doc = document, body = doc.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Vista previa local: si se abre con doble clic (file://), las ligas a carpetas abren su index.html */
  if (location.protocol === "file:") {
    doc.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute("href");
      if (!/^(https?:|mailto:|tel:|#)/.test(h) && /\/(#.*)?$/.test(h)) {
        a.setAttribute("href", h.replace(/\/(#.*)?$/, "/index.html$1"));
      }
    });
  }

  /* Cortina de entrada */
  function ready() { body.classList.add("loaded"); }
  if (doc.readyState === "complete") setTimeout(ready, 250);
  else window.addEventListener("load", function () { setTimeout(ready, 250); });
  setTimeout(ready, 2500); // respaldo

  /* Header: fondo al hacer scroll y se oculta al bajar */
  var header = doc.querySelector(".header"), lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 40);
      header.classList.toggle("hide", y > 500 && y > lastY && !body.classList.contains("menu-open"));
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menú móvil */
  var toggle = doc.querySelector(".menu-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open);
      body.style.overflow = open ? "hidden" : "";
    });
    doc.querySelectorAll(".mobile-menu a").forEach(function (a) {
      a.addEventListener("click", function () { body.classList.remove("menu-open"); body.style.overflow = ""; });
    });
  }

  /* Divide textos en líneas para animarlos (.split-up con data-lines separadas por |) */
  doc.querySelectorAll("[data-split]").forEach(function (el) {
    var parts = el.innerHTML.split("|");
    el.innerHTML = parts.map(function (p) { return '<span class="line"><span>' + p.trim() + "</span></span>"; }).join("");
    el.classList.add("split-up");
  });

  /* Aparición al hacer scroll */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  doc.querySelectorAll(".reveal,.reveal-fade,.reveal-scale,.split-up").forEach(function (el) { io.observe(el); });

  /* Contadores */
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, end = parseFloat(el.dataset.count), dur = 1800, t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), v = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(end * v);
        if (p < 1) requestAnimationFrame(step);
      }
      reduce ? (el.textContent = end) : requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 });
  doc.querySelectorAll("[data-count]").forEach(function (el) { cio.observe(el); });

  /* Frase que se ilumina palabra por palabra */
  var statements = doc.querySelectorAll(".statement");
  statements.forEach(function (st) {
    st.innerHTML = st.innerHTML.split(/(\s+|<[^>]+>)/).map(function (w) {
      return (/^\s+$/.test(w) || /^</.test(w) || !w) ? w : '<span class="w">' + w + "</span>";
    }).join("");
  });
  function scrub() {
    statements.forEach(function (st) {
      var r = st.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1);
      var words = st.querySelectorAll(".w"), n = Math.round(words.length * p);
      words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
    });
  }

  /* Línea de progreso del proceso */
  var steps = doc.querySelector(".steps"), bar = steps && steps.querySelector(".progress");
  function processLine() {
    if (!steps) return;
    var r = steps.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(Math.max((vh * 0.6 - r.top) / r.height, 0), 1);
    bar.style.height = (p * (r.height - 16)) + "px";
    steps.querySelectorAll(".step").forEach(function (s) {
      s.classList.toggle("active", s.getBoundingClientRect().top < vh * 0.6);
    });
  }

  var ticking = false;
  function onFrame() { scrub(); processLine(); ticking = false; }
  window.addEventListener("scroll", function () { if (!ticking) { requestAnimationFrame(onFrame); ticking = true; } }, { passive: true });
  onFrame();

  /* Parallax de los orbes con el mouse */
  var orbs = doc.querySelectorAll("[data-parallax]");
  if (orbs.length && !reduce) {
    window.addEventListener("mousemove", function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      orbs.forEach(function (o) {
        var d = parseFloat(o.dataset.parallax);
        o.style.translate = (x * d) + "px " + (y * d) + "px";
      });
    });
  }

  /* Botones magnéticos */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    doc.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.18 + "px," + (e.clientY - r.top - r.height / 2) * 0.28 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });

    /* Cursor personalizado */
    var c = doc.createElement("div"); c.className = "cursor"; body.appendChild(c);
    var cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; c.style.opacity = 1; });
    (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; c.style.left = cx + "px"; c.style.top = cy + "px"; requestAnimationFrame(loop); })();
    doc.querySelectorAll("a,button,.service-card").forEach(function (el) {
      el.addEventListener("mouseenter", function () { c.classList.add("big"); });
      el.addEventListener("mouseleave", function () { c.classList.remove("big"); });
    });
  }

  /* Acordeón de preguntas frecuentes */
  doc.querySelectorAll(".faq-item button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.parentElement, open = item.classList.contains("open");
      item.parentElement.querySelectorAll(".faq-item.open").forEach(function (o) {
        o.classList.remove("open"); o.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (!open) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });

  /* Formulario de contacto -> WhatsApp */
  var form = doc.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector(".hp input").value) return; // anti-spam
      var f = new FormData(form);
      var msg = "Hola COINCYDIRH, me gustaría solicitar una asesoría.%0A%0A" +
        "*Nombre:* " + encodeURIComponent(f.get("nombre") || "") + "%0A" +
        "*Empresa:* " + encodeURIComponent(f.get("empresa") || "") + "%0A" +
        "*WhatsApp:* " + encodeURIComponent(f.get("whatsapp") || "") + "%0A" +
        "*Correo:* " + encodeURIComponent(f.get("correo") || "") + "%0A" +
        "*Servicio de interés:* " + encodeURIComponent(f.get("servicio") || "") + "%0A" +
        "*Mensaje:* " + encodeURIComponent(f.get("mensaje") || "");
      window.open("https://wa.me/525518005435?text=" + msg, "_blank", "noopener");
    });
  }

  /* Año del footer */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
