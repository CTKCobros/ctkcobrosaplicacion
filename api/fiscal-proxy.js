// =========================================================================
// CTK COBROS v10.13.7 — PROXY FISCAL SEGURO (VERCEL SERVERLESS FUNCTION)
// =========================================================================
// Mueve el token fiscal fuera del navegador hacia Variables de Entorno en Vercel:
//   - FISCAL_API_URL
//   - FISCAL_API_TOKEN
//   - FISCAL_PROXY_SECRET (opcional, para restringir llamadas autorizadas)
// =========================================================================

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const origin = req.headers.origin || '';
  const isAllowedOrigin =
    !origin ||
    origin.endsWith('ctksistech.com') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:') ||
    origin.endsWith('.vercel.app');

  if (!isAllowedOrigin) {
    return res.status(403).json({ error: 'Origen no autorizado para el proxy fiscal.' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Usa POST.' });
  }

  // Si se definió un token secreto interno para el proxy, verificarlo
  const proxySecret = (process.env.FISCAL_PROXY_SECRET || '').trim();
  if (proxySecret) {
    const incomingSecret = (req.headers['x-ctk-fiscal-secret'] || req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
    if (incomingSecret !== proxySecret) {
      return res.status(401).json({ error: 'Acceso no autorizado al proxy fiscal.' });
    }
  }

  const fiscalUrl = (process.env.FISCAL_API_URL || '').trim();
  const fiscalToken = (process.env.FISCAL_API_TOKEN || '').trim();

  if (!fiscalUrl || !fiscalToken) {
    return res.status(503).json({
      error: 'Configura FISCAL_API_URL y FISCAL_API_TOKEN en Vercel Environment Variables.'
    });
  }

  // Validación básica del cuerpo
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'Cuerpo de solicitud inválido.' });
  }

  try {
    const upstream = await fetch(fiscalUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${fiscalToken}`
      },
      body: JSON.stringify(req.body)
    });

    const data = await upstream.text();
    res.status(upstream.status).setHeader('Content-Type', 'application/json').send(data);
  } catch (err) {
    res.status(500).json({ error: 'Error al comunicarse con el proveedor fiscal.' });
  }
}
