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
    const id = r.id;
    const vinc = r.vinculadoA;

    if (!vinc) {
      familias[id] = { principal: r, miembros: [] };
    }
  });

  rows.forEach((r) => {
    if (r.vinculadoA && familias[r.vinculadoA]) {
      familias[r.vinculadoA].miembros.push(r);
    }
  });

  return Object.values(familias);
}

/* Estadísticas */
function updateStats(rows) {
  const total = rows.length;

  // Niño con menú infantil = niño
  // Niño sin menú infantil = adulto
  const adultos = rows.filter(r =>
    r.edad === "adulto" || (r.tipo === "niño" && r.menuInfantil === "no")
  ).length;

  const ninos = rows.filter(r =>
    r.tipo === "niño" && r.menuInfantil === "si"
  ).length;

  const si = rows.filter(r => r.asistencia === "si").length;
  const no = rows.filter(r => r.asistencia === "no").length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statAdultos").textContent = adultos;
  document.getElementById("statNinos").textContent = ninos;
  document.getElementById("statSi").textContent = si;
  document.getElementById("statNo").textContent = no;
}

/* Render */
function renderTable(familias) {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  if (familias.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="loading">No hay resultados</td></tr>`;
    return;
  }

  familias.forEach((f) => {
    const p = f.principal;

    // Fila principal
    const trP = document.createElement("tr");
    trP.classList.add("family-row");
    trP.innerHTML = `
      <td>${p.nombre} ${p.apellidos}</td>
      <td><span class="type-tag invitado">Invitado</span></td>
      <td>${p.edad}</td>
      <td>${badge(p.asistencia)}</td>
      <td>${p.intolerancias || "—"}</td>
      <td>—</td>
      <td>${p.mensaje || "—"}</td>
    `;
    tbody.appendChild(trP);

    // Miembros
    f.miembros.forEach((m) => {
      const tr = document.createElement("tr");
      tr.classList.add("child-row");
      tr.innerHTML = `
        <td>↳ ${m.nombre} ${m.apellidos}</td>
        <td><span class="type-tag ${m.tipo}">${m.tipo}</span></td>
        <td>${m.edad}</td>
        <td>${badge(m.asistencia)}</td>
        <td>${m.intolerancias || "—"}</td>
        <td>${m.menuInfantil === "si" ? "Sí" : "No"}</td>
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

/* Filtros */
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

  const familias = agruparFamilias(rows);
  renderTable(familias);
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
function exportToCsv() {
  const rows = [];
  rows.push("id;vinculadoA;tipo;nombre;apellidos;asistencia;edad;intolerancias;mensaje;menuInfantil");

  ALL_ROWS.forEach(r => {
    rows.push([
      r.id,
      r.vinculadoA || "",
      r.tipo,
      r.nombre,
      r.apellidos,
      r.asistencia,
      r.edad,
      r.intolerancias || "",
      r.mensaje || "",
      r.menuInfantil || ""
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
