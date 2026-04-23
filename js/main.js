/* ENDPOINT REAL */
const RSVP_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbxKZSSuzVhSSuhbn5NuqktOwK1e1IfrWSxC05YBhlbrG0uB3PkR948d9DV7OcY2GsM7NA/exec";

/* Mostrar/ocultar acompañante */
(function initAcompananteToggle() {
  const radios = document.querySelectorAll('input[name="acompanante"]');
  const group = document.getElementById("grupoAcompanante");

  function update() {
    const selected = document.querySelector(
      'input[name="acompanante"]:checked'
    );
    group.style.display = selected?.value === "si" ? "" : "none";
  }

  radios.forEach((r) => r.addEventListener("change", update));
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
    };

    setLoading(true);

    try {
      const res = await fetch(RSVP_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      form.reset();
      openModal();
    } catch (err) {
      console.error("RSVP error:", err);
      errorEl.hidden = false;
    } finally {
      setLoading(false);
    }
  });
})();
