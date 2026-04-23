/* ENDPOINT */
const RSVP_ENDPOINT = "/api/rsvp";

/* Mostrar/ocultar acompañante */
(function initAcompananteToggle() {
  const radios = document.querySelectorAll('input[name="acompanante"]');
  const group = document.getElementById("grupoAcompanante");

  function update() {
    const selected = document.querySelector('input[name="acompanante"]:checked');
    group.style.display = selected?.value === "si" ? "" : "none";
  }

  radios.forEach((r) => r.addEventListener("change", update));
  update();
})();

/* Mostrar/ocultar niños */
document.querySelectorAll("input[name='ninos']").forEach(r => {
  r.addEventListener("change", () => {
    const grupo = document.getElementById("grupoNinos");
    grupo.style.display = r.value === "si" ? "block" : "none";
  });
});

/* Animación + tarjetas de niños */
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

    // Animación suave
    requestAnimationFrame(() => {
      card.classList.add("visible");
    });
  }
});

/* Ocultar todo si NO asiste */
(function initAsistenciaToggle() {
  const radios = document.querySelectorAll('input[name="asistencia"]');
  const grupoAcomp = document.getElementById("grupoAcompanante");
  const grupoNinos = document.getElementById("grupoNinos");

  function update() {
    const val = document.querySelector('input[name="asistencia"]:checked')?.value;

    if (val === "no") {
      grupoAcomp.style.display = "none";
      grupoNinos.style.display = "none";

      // Reset acompañante
      document.querySelector('input[name="acompanante"][value="no"]').checked = true;

      // Reset niños
      document.querySelector('input[name="ninos"][value="no"]').checked = true;
      document.getElementById("cantidadNinos").value = "";
      document.getElementById("listaNinos").innerHTML = "";
    } else {
      grupoAcomp.style.display = "";
      grupoNinos.style.display = "";
    }
  }

  radios.forEach(r => r.addEventListener("change", update));
  update();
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

    if (on) {
      form.classList.add("form-disabled");
    } else {
      form.classList.remove("form-disabled");
    }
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
      mensaje: document.getElementById("mensaje")?.value.trim() || "",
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
      document.getElementById("listaNinos").innerHTML = ""; // limpiar niños
      openModal();
    } catch (err) {
      console.error("RSVP error:", err);
      errorEl.hidden = false;
    } finally {
      setLoading(false);
    }
  });
})();
