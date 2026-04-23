let ALL_ROWS = [];
let CURRENT_SORT = { key: null, dir: 1 };

async function loadData() {
  const res = await fetch("/api/listado");
  if (!res.ok) {
    console.error("Error al cargar datos");
    return [];
  }
  const data = await res.json();
  return data.rows || [];
}

function updateStats(rows) {
  const total = rows.length;
  const si = rows.filter(r => r.asistencia === "si").length;
  const no = rows.filter(r => r.asistencia === "no").length;
  const acomp = rows.filter(r => r.acompanante === "si").length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statSi").textContent = si;
  document.getElementById("statNo").textContent = no;
  document.getElementById("statAcomp").textContent = acomp;
}

function renderTable(rows) {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="loading">No hay resultados</td></tr>`;
    return;
  }

  rows.forEach(r => {
    const tr = document.createElement("tr");

    const badge =
      r.asistencia === "si"
        ? `<span class="badge badge-si">Sí</span>`
        : r.asistencia === "no"
        ? `<span class="badge badge-no">No</span>`
        : "";

    const acomp =
      r.acompanante === "si"
        ? `${(r.nombreAcompanante || "").trim()} ${(r.apellidosAcompanante || "").trim()}`
        : "—";

    const intolerancias = [
      r.intoleranciasInvitado,
      r.intoleranciasAcompanante
    ]
      .filter(Boolean)
      .join(" / ") || "—";

    tr.innerHTML = `
      <td>${r.fecha || ""}</td>
      <td>${r.nombre || ""}</td>
      <td>${r.apellidos || ""}</td>
      <td>${badge}</td>
      <td>${acomp}</td>
      <td>${intolerancias}</td>
      <td>${r.mensaje || "—"}</td>
    `;
    tbody.appendChild(tr);
  });
}

function applyFilters() {
  const search = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;

  let rows = [...ALL_ROWS];

  if (search) {
    rows = rows.filter(r =>
      (r.nombre + " " + r.apellidos).toLowerCase().includes(search)
    );
  }

  if (filter !== "todos") {
    rows = rows.filter(r => r.asistencia === filter);
  }

  if (CURRENT_SORT.key) {
    const key = CURRENT_SORT.key;
    const dir = CURRENT_SORT.dir;
    rows.sort((a, b) => {
      const va = (a[key] || "").toString().toLowerCase();
      const vb = (b[key] || "").toString().toLowerCase();
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });
  }

  renderTable(rows);
}

function initFilters() {
  document.getElementById("search").addEventListener("input", applyFilters);
  document.getElementById("filter").addEventListener("change", applyFilters);
}

function initSorting() {
  const headers = document.querySelectorAll(".admin-table th[data-sort]");
  headers.forEach(th => {
    th.addEventListener("click", () => {
      const key = th.getAttribute("data-sort");
      if (CURRENT_SORT.key === key) {
        CURRENT_SORT.dir *= -1;
      } else {
        CURRENT_SORT.key = key;
        CURRENT_SORT.dir = 1;
      }
      applyFilters();
    });
  });
}

function exportToCsv() {
  const rows = [];
  const header = [
    "Fecha",
    "Nombre",
    "Apellidos",
    "Asistencia",
    "Acompañante",
    "Intolerancias invitado",
    "Intolerancias acompañante",
    "Mensaje"
  ];
  rows.push(header.join(";"));

  const search = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;

  let data = [...ALL_ROWS];

  if (search) {
    data = data.filter(r =>
      (r.nombre + " " + r.apellidos).toLowerCase().includes(search)
    );
  }

  if (filter !== "todos") {
    data = data.filter(r => r.asistencia === filter);
  }

  data.forEach(r => {
    rows.push([
      r.fecha || "",
      r.nombre || "",
      r.apellidos || "",
      r.asistencia || "",
      r.acompanante || "",
      r.intoleranciasInvitado || "",
      r.intoleranciasAcompanante || "",
      (r.mensaje || "").replace(/\r?\n/g, " ")
    ].join(";"));
  });

  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "invitados.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function initExport() {
  document.getElementById("exportCsv").addEventListener("click", exportToCsv);
}

(async function init() {
  ALL_ROWS = await loadData();
  updateStats(ALL_ROWS);
  renderTable(ALL_ROWS);
  initFilters();
  initSorting();
  initExport();
})();
