let ALL_ROWS = [];
let FAMILIAS = [];
let CURRENT_SORT = { key: null, dir: 1 };

async function loadData() {
  const res = await fetch("/api/listado");
  if (!res.ok) return [];
  const data = await res.json();
  return data.rows || [];
}

/* Agrupar por familia */
function agruparFamilias(rows) {
  const familias = {};

  rows.forEach((r) => {
    if (!r.vinculadoA) {
      familias[r.id] = { principal: r, miembros: [] };
    }
  });

  rows.forEach((r) => {
    if (r.vinculadoA && familias[r.vinculadoA]) {
      familias[r.vinculadoA].miembros.push(r);
    }
  });

  return Object.values(familias);
}

/* Calcular edad real */
function edadReal(r) {
  if (r.menuInfantil === "si") return "Niño";
  if (r.tipo === "niño" && r.menuInfantil === "no") return "Adulto (niño)";
  return "Adulto";
}

/* Estadísticas */
function updateStats(rows) {
  const total = rows.length;

  const ninos = rows.filter(r => edadReal(r) === "Niño").length;
  const adultos = total - ninos;

  const si = rows.filter(r => r.asistencia === "si").length;
  const no = rows.filter(r => r.asistencia === "no").length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statAdultos").textContent = adultos;
  document.getElementById("statNinos").textContent = ninos;
  document.getElementById("statSi").textContent = si;
  document.getElementById("statNo").textContent = no;
}

/* Escapa texto antes de insertarlo en innerHTML, para evitar XSS con
   datos que vienen de los propios invitados (nombre, mensaje, etc.) */
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* Render tabla */
function renderTable(familias) {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  if (familias.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="loading">No hay resultados</td></tr>`;
    return;
  }

  familias.forEach((f) => {
    const p = f.principal;

    const trP = document.createElement("tr");
    trP.classList.add("family-row");
    trP.innerHTML = `
      <td>${escapeHtml(p.nombre)} ${escapeHtml(p.apellidos)}</td>
      <td>${edadReal(p)}</td>
      <td>${badge(p.asistencia)}</td>
      <td>${escapeHtml(p.intolerancias) || "—"}</td>
      <td>${escapeHtml(p.mensaje) || "—"}</td>
    `;
    tbody.appendChild(trP);

    f.miembros.forEach((m) => {
      const tr = document.createElement("tr");
      tr.classList.add("child-row");
      tr.innerHTML = `
        <td>↳ ${escapeHtml(m.nombre)} ${escapeHtml(m.apellidos)}</td>
        <td>${edadReal(m)}</td>
        <td>${badge(m.asistencia)}</td>
        <td>${escapeHtml(m.intolerancias) || "—"}</td>
        <td>—</td>
      `;
      tbody.appendChild(tr);
    });
  });
}

function badge(a) {
  if (a === "si") return `<span class="badge badge-si">Sí</span>`;
  if (a === "no") return `<span class="badge badge-no">No</span>`;
  return "";
}

/* Filtros + búsqueda global */
function applyFilters() {
  const search = document.getElementById("search").value.toLowerCase();
  const filterValue = document.getElementById("filter").value;

  // Agrupamos siempre sobre TODAS las filas, nunca sobre un subconjunto ya
  // filtrado, o se rompe la relación familia -> hijos (el principal podía
  // quedar excluido y el hijo se perdía sin mostrarse en ningún sitio).
  const familiasCompletas = agruparFamilias(ALL_ROWS);

  const familiasFiltradas = familiasCompletas.filter((f) => {
    const personas = [f.principal, ...f.miembros];

    const matchesSearch = !search || personas.some((p) =>
      (p.nombre + " " + p.apellidos).toLowerCase().includes(search)
    );

    const matchesFilter = filterValue === "todos" ||
      personas.some((p) => p.asistencia === filterValue);

    return matchesSearch && matchesFilter;
  });

  renderTable(familiasFiltradas);
}

/* Ordenación */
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

      ALL_ROWS.sort((a, b) => {
        const va = (a[key] || "").toLowerCase();
        const vb = (b[key] || "").toLowerCase();
        if (va < vb) return -1 * CURRENT_SORT.dir;
        if (va > vb) return 1 * CURRENT_SORT.dir;
        return 0;
      });

      applyFilters();
    });
  });
}

/* Export CSV */

/* Escapa un valor para que sea un campo CSV seguro:
   - Neutraliza posibles fórmulas (=, +, -, @) para evitar "CSV injection" en Excel/Sheets
   - Duplica las comillas dobles internas
   - Envuelve el valor entre comillas para proteger ; , saltos de línea, etc. */
function csvField(value) {
  let str = String(value ?? "");

  if (/^[=+\-@]/.test(str)) {
    str = "'" + str;
  }

  str = str.replace(/"/g, '""');
  return `"${str}"`;
}

function exportToCsv() {
  const headers = [
    "id", "vinculadoA", "tipo", "nombre", "apellidos",
    "asistencia", "edadReal", "intolerancias", "mensaje", "menuInfantil"
  ];

  const rows = [headers.map(csvField).join(";")];

  ALL_ROWS.forEach(r => {
    rows.push([
      r.id,
      r.vinculadoA || "",
      r.tipo,
      r.nombre,
      r.apellidos,
      r.asistencia,
      edadReal(r),
      r.intolerancias || "",
      r.mensaje || "",
      r.menuInfantil || ""
    ].map(csvField).join(";"));
  });

  // \uFEFF = BOM UTF-8: le indica a Excel que el archivo está en UTF-8
  // (soluciona que las ñ y tildes salgan rotas). \r\n es el salto de línea
  // estándar de CSV, más compatible con Excel que \n a secas.
  const csvContent = "\uFEFF" + rows.join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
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

/* INIT */
(async function init() {
  ALL_ROWS = await loadData();
  updateStats(ALL_ROWS);
  FAMILIAS = agruparFamilias(ALL_ROWS);
  renderTable(FAMILIAS);
  initSorting();
  initExport();

  document.getElementById("search").addEventListener("input", applyFilters);
  document.getElementById("filter").addEventListener("change", applyFilters);
})();