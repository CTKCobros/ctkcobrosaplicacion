// =========================================================================
// CTK COBROS v10.7.0 — PROXY FISCAL SEGURO (VERCEL SERVERLESS FUNCTION)
// =========================================================================
// Mueve el token fiscal fuera del navegador hacia Variables de Entorno en Vercel:
//   - FISCAL_API_URL
//   - FISCAL_API_TOKEN
// =========================================================================

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Usa POST.' });
  }

  const fiscalUrl = (process.env.FISCAL_API_URL || '').trim();
  const fiscalToken = (process.env.FISCAL_API_TOKEN || '').trim();

  if (!fiscalUrl || !fiscalToken) {
    return res.status(503).json({
      error: 'Configura FISCAL_API_URL y FISCAL_API_TOKEN en Vercel Environment Variables.'
    });
  }

  try {
    const upstream = await fetch(fiscalUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${fiscalToken}`
      },
      body: JSON.stringify(req.body || {})
    });

    const data = await upstream.text();
    res.status(upstream.status).setHeader('Content-Type', 'application/json').send(data);
  } catch (err) {
    res.status(500).json({ error: 'Error al comunicarse con el proveedor fiscal.' });
  }
}
