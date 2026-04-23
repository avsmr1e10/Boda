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

    const rows = data.map((r) => ({
      fecha: r.fecha || "",
      nombre: r.nombre || "",
      apellidos: r.apellidos || "",
      asistencia: r.asistencia || "",
      acompanante: r.acompanante || "",
      nombreAcompanante: r.nombreAcompanante || "",
      apellidosAcompanante: r.apellidosAcompanante || "",
      intoleranciasInvitado: r.intoleranciasInvitado || "",
      intoleranciasAcompanante: r.intoleranciasAcompanante || "",
      mensaje: r.mensaje || "",
    }));

    return res.status(200).json({ rows });

  } catch (err) {
    console.error("Error general en /api/listado:", err);
    return res.status(500).json({
      error: "Error interno del servidor",
      details: err.toString(),
    });
  }
}
