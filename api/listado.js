export default async function handler(req, res) {
  try {
    const googleEndpoint =
      "https://script.google.com/macros/s/AKfycbxKZSSuzVhSSuhbn5NuqktOwK1e1IfrWSxC05YBhlbrG0uB3PkR948d9DV7OcY2GsM7NA/exec";

    const params = new URLSearchParams({ mode: "listado" });
    const scriptUrl = `${googleEndpoint}?${params.toString()}`;

    const response = await fetch(scriptUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return res.status(500).json({
        error: "Error al obtener datos del servidor de Google",
        status: response.status,
      });
    }

    let data;
    try {
      data = await response.json();
    } catch (err) {
      return res.status(500).json({
        error: "La respuesta del servidor no es JSON válido",
      });
    }

    if (!Array.isArray(data)) {
      return res.status(500).json({
        error: "El formato de datos recibido no es válido",
      });
    }

    // Mapeo de columnas EXACTO según tu Apps Script:
    // id, vinculadoA, tipo, nombre, apellidos, asistencia,
    // edad, intolerancias, mensaje, menuInfantil, timestamp

    const rows = data.map((r) => {
      const obj = {
        id: r[0],
        vinculadoA: r[1] || "",
        tipo: r[2] || "",
        nombre: r[3] || "",
        apellidos: r[4] || "",
        asistencia: r[5] || "",
        edad: r[6] || "",
        intolerancias: r[7] || "",
        mensaje: r[8] || "",
        menuInfantil: r[9] || "",
        timestamp: r[10] || "",
      };

      // Cálculo de edad real (para admin)
      // Niño con menú infantil → Niño
      // Niño sin menú infantil → Adulto (niño)
      // Adulto → Adulto
      if (obj.menuInfantil === "si") {
        obj.edadReal = "Niño";
      } else if (obj.tipo === "niño" && obj.menuInfantil === "no") {
        obj.edadReal = "Adulto (niño)";
      } else {
        obj.edadReal = "Adulto";
      }

      return obj;
    });

    return res.status(200).json({ rows });

  } catch (err) {
    console.error("Error general en /api/listado:", err);
    return res.status(500).json({
      error: "Error interno del servidor",
      details: err.toString(),
    });
  }
}
