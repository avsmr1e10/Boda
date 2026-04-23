export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const googleEndpoint = "https://script.google.com/macros/s/AKfycbxKZSSuzVhSSuhbn5NuqktOwK1e1IfrWSxC05YBhlbrG0uB3PkR948d9DV7OcY2GsM7NA/exec";

    const response = await fetch(googleEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const result = await response.text();

    return res.status(200).json({ ok: true, googleResponse: result });
  } catch (error) {
    console.error("Error en serverless:", error);
    return res.status(500).json({ ok: false, error: error.toString() });
  }
}
