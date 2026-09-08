/* ENDPOINT */
const RSVP_ENDPOINT = "/api/rsvp";

/* FIX VIEWPORT MOVIL */
function fixVH() {
  document.documentElement.style.setProperty('--vh', `${window.innerHeight}px`);
}
fixVH();
window.addEventListener('resize', fixVH);

let lastVH = 0;

function updateVH() {
  const vh = window.innerHeight;
  if (Math.abs(vh - lastVH) > 10) { 
    document.documentElement.style.setProperty('--vh', `${vh}px`);
    lastVH = vh;
  }
}

updateVH();
window.addEventListener('resize', updateVH);
window.addEventListener('scroll', updateVH);

/* Mostrar/ocultar acompañante */
(function initAcompananteToggle() {
  const radios = document.querySelectorAll('input[name="acompanante"]');
  const group = document.getElementById("grupoAcompanante");

  function update() {
    const selected = document.querySelector('input[name="acompanante"]:checked');
    group.style.display = selected?.value === "si" ? "block" : "none";
  }

  radios.forEach((r) => r.addEventListener("change", update));
  update();
})();

/* Mostrar/ocultar niños */
(function initNinosToggle() {
  const radios = document.querySelectorAll("input[name='ninos']");
  const grupo = document.getElementById("grupoNinos");

  function update() {
    const selected = document.querySelector("input[name='ninos']:checked");
    grupo.style.display = selected?.value === "si" ? "block" : "none";
  }

  radios.forEach(r => r.addEventListener("change", update));
  update();
})();

/* Ocultar acompañante y niños si NO asiste */
(function initAsistenciaToggle() {
  const radios = document.querySelectorAll('input[name="asistencia"]');
  const grupoAcomp = document.getElementById("grupoAcompanante");
  const grupoNinos = document.getElementById("grupoNinos");

  function update() {
    const asistencia = document.querySelector('input[name="asistencia"]:checked')?.value;

    if (asistencia === "no") {
      grupoAcomp.style.display = "none";
      grupoNinos.style.display = "none";

      // Reset acompañante
      document.querySelector('input[name="acompanante"][value="no"]').checked = true;

      // Reset niños
      document.querySelector('input[name="ninos"][value="no"]').checked = true;
      document.getElementById("cantidadNinos").value = "";
      document.getElementById("listaNinos").innerHTML = "";
      return;
    }

    // Si SÍ asiste → mostrar según radios
    const acomp = document.querySelector('input[name="acompanante"]:checked')?.value;
    grupoAcomp.style.display = acomp === "si" ? "block" : "none";

    const ninos = document.querySelector('input[name="ninos"]:checked')?.value;
    grupoNinos.style.display = ninos === "si" ? "block" : "none";
  }

  radios.forEach(r => r.addEventListener("change", update));
  update();
})();

/* Generar tarjetas de niños */
document.getElementById("cantidadNinos").addEventListener("input", () => {
  const n = parseInt(document.getElementById("cantidadNinos").value || 0);
  const cont = document.getElementById("listaNinos");
  cont.innerHTML = "";

  for (let i = 1; i <= n; i++) {
    const card = document.createElement("div");
    card.className = "nino-card";

    card.innerHTML = `
      <h4 class="nino-title">👶 Niño ${i}</h4>

      <div class="form-group">
        <label>Nombre</label>
        <input type="text" id="ninoNombre${i}" />
      </div>

      <div class="form-group">
        <label>¿Menú infantil?</label>
        <div class="radio-group">
          <label class="radio-label">
            <input type="radio" name="ninoMenu${i}" value="si" />
            <span class="radio-custom"></span>
            Sí
          </label>
          <label class="radio-label">
            <input type="radio" name="ninoMenu${i}" value="no" />
            <span class="radio-custom"></span>
            No
          </label>
        </div>
      </div>

      <div class="form-group">
        <label>Intolerancias</label>
        <input type="text" id="ninoIntolerancias${i}" />
      </div>
    `;

    cont.appendChild(card);

    requestAnimationFrame(() => {
      card.classList.add("visible");
    });
  }
});

/* Añadir al calendario (.ics) */
(function initAddToCalendar() {
  // Evento: 4 sept 2027, 18:00–01:00 (hora de Madrid, CEST = UTC+2 en esa fecha)
  const DTSTART = "20270904T160000Z"; // 18:00 hora de Madrid
  const DTEND = "20270904T230000Z";   // 01:00 del día siguiente, hora de Madrid

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function nowStamp() {
    const d = new Date();
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
  }

  function generarICS() {
    const lineas = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Boda Juan Jose y Miriam//ES",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:boda-juanjose-miriam-2027@rsvp.web",
      `DTSTAMP:${nowStamp()}`,
      `DTSTART:${DTSTART}`,
      `DTEND:${DTEND}`,
      "SUMMARY:Boda de Juan José & Miriam",
      "LOCATION:Finca El Ventorro de Peñaranda\\, Peñaranda de Bracamonte (Salamanca)",
      "DESCRIPTION:Ceremonia a las 18:00 en la Iglesia de San Andrés Apóstol (Rasueros)\\, seguida de cóctel\\, cena y fiesta en Finca El Ventorro.",
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    return lineas.join("\r\n");
  }

  function descargarICS() {
    const blob = new Blob([generarICS()], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "boda-juanjose-miriam.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  [document.getElementById("addToCalendarBtn"), document.getElementById("addToCalendarModalBtn")]
    .filter(Boolean)
    .forEach((btn) => btn.addEventListener("click", descargarICS));
})();

/* Modal */
function openModal() {
  document.getElementById("modalConfirm").hidden = false;
}
document
  .getElementById("closeModal")
  .addEventListener("click", () => (document.getElementById("modalConfirm").hidden = true));

/* Envío del formulario */
(function initRsvpForm() {
  const form = document.getElementById("rsvpForm");
  const btnText = form.querySelector(".btn-text");
  const btnLoad = form.querySelector(".btn-loading");
  const submitBtn = document.getElementById("submitBtn");
  const errorEl = document.getElementById("formErrorMsg");

  function setLoading(on) {
    submitBtn.disabled = on;
    btnText.hidden = on;
    btnLoad.hidden = !on;

    if (on) form.classList.add("form-disabled");
    else form.classList.remove("form-disabled");
  }

  function clearErrors() {
    form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
    form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
  }

  function validate() {
    let valid = true;

    const nombre = document.getElementById("nombre");
    if (!nombre.value.trim()) {
      document.getElementById("errorNombre").textContent = "Introduce tu nombre.";
      nombre.classList.add("invalid");
      valid = false;
    }

    const apellidos = document.getElementById("apellidos");
    if (!apellidos.value.trim()) {
      document.getElementById("errorApellidos").textContent = "Introduce tus apellidos.";
      apellidos.classList.add("invalid");
      valid = false;
    }

    const asistencia = document.querySelector('input[name="asistencia"]:checked');
    if (!asistencia) {
      document.getElementById("errorAsistencia").textContent = "Indica si asistirás.";
      valid = false;
    }

    return valid;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();
    errorEl.hidden = true;

    if (!validate()) return;

    const data = {
      nombre: document.getElementById("nombre").value.trim(),
      apellidos: document.getElementById("apellidos").value.trim(),
      asistencia: document.querySelector('input[name="asistencia"]:checked')?.value,
      acompanante: document.querySelector('input[name="acompanante"]:checked')?.value || "no",
      nombreAcompanante: document.getElementById("nombreAcompanante").value.trim(),
      apellidosAcompanante: document.getElementById("apellidosAcompanante").value.trim(),
      intoleranciasInvitado: document.getElementById("intoleranciasInvitado").value.trim(),
      intoleranciasAcompanante: document.getElementById("intoleranciasAcompanante").value.trim(),
      mensaje: document.getElementById("mensaje").value.trim(),
      ninos: document.querySelector('input[name="ninos"]:checked')?.value || "no",
      listaNinos: []
    };

    if (data.ninos === "si") {
      const cantidad = parseInt(document.getElementById("cantidadNinos").value || 0);

      for (let i = 1; i <= cantidad; i++) {
        data.listaNinos.push({
          nombre: document.getElementById(`ninoNombre${i}`).value.trim(),
          menuInfantil: document.querySelector(`input[name="ninoMenu${i}"]:checked`)?.value || "no",
          intolerancias: document.getElementById(`ninoIntolerancias${i}`).value.trim()
        });
      }
    }

    setLoading(true);

    try {
      const res = await fetch(RSVP_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      form.reset();
      document.getElementById("listaNinos").innerHTML = "";
      openModal();
    } catch (err) {
      console.error("RSVP error:", err);
      errorEl.hidden = false;
    } finally {
      setLoading(false);
    }
  });
})();

/* NAV SCROLL */
(function initNavScroll() {
  const nav = document.getElementById("nav");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  });
})();

/* NAV TOGGLE (MÓVIL) */
(function initNavToggle() {
  const navToggle = document.getElementById("navToggle");
  const navList = document.querySelector(".nav ul");

  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("open");
    navList.classList.toggle("open");
  });

  navList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.classList.remove("open");
      navList.classList.remove("open");
    });
  });

  navToggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });
})();

/* PARALLAX SUTIL EN EL HERO */
(function initHeroParallax() {
  const bg = document.getElementById("heroBg");
  if (!bg) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  let ticking = false;

  function update() {
    const hero = document.getElementById("hero");
    const heroHeight = hero ? hero.offsetHeight : window.innerHeight;
    const scrollY = window.scrollY;

    if (scrollY < heroHeight) {
      bg.style.transform = `translateY(${scrollY * 0.35}px)`;
    }
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
})();

/* FADE-IN ANIMATIONS */
(function initFadeIn() {
  const els = document.querySelectorAll(".fade-in");
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  }, { threshold: 0.2 });

  els.forEach((el) => obs.observe(el));
})();

/* TIMELINE ANIMATION + línea de progreso dorada */
(function initTimelineAnimation() {
  const items = document.querySelectorAll(".timeline-item");
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  }, { threshold: 0.2 });

  items.forEach((item) => obs.observe(item));

  const timeline = document.getElementById("timeline");
  if (!timeline) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  let ticking = false;

  function updateProgress() {
    const rect = timeline.getBoundingClientRect();
    const viewportH = window.innerHeight;

    // 0 cuando la timeline empieza a entrar por abajo del viewport,
    // 1 cuando termina de salir por arriba
    const total = rect.height + viewportH;
    const recorrido = viewportH - rect.top;
    const pct = Math.min(1, Math.max(0, recorrido / total));

    const insetPx = 16; // .5rem arriba + .5rem abajo, a 16px de raíz
    const lineHeight = Math.max(0, rect.height - insetPx);

    timeline.style.setProperty("--timeline-progress-h", `${pct * lineHeight}px`);
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });

  updateProgress();
})();

/* COUNTDOWN HERO */
(function initCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;

  const target = new Date("2027-09-04T18:00:00");

  function update() {
    const now = new Date();
    let diff = target - now;

    if (diff <= 0) {
      el.textContent = "¡Hoy es el gran día!";
      clearInterval(timer);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * 1000 * 60 * 60 * 24;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * 1000 * 60 * 60;
    const minutes = Math.floor(diff / (1000 * 60));

    el.textContent = `${days} días · ${hours} h · ${minutes} min`;
  }

  update();
  const timer = setInterval(update, 60000);
})();