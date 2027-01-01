// =========================================================================
// CTK Cobros — Proxy Serverless de Copiloto IA (Gemini API) para Vercel
// Configura la variable de entorno GEMINI_API_KEY en Vercel Settings.
// NUNCA pongas tu clave API en el frontend ni en GitHub.
// =========================================================================
export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  const isAllowedOrigin =
    !origin ||
    origin.endsWith('ctksistech.com') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:') ||
    origin.endsWith('.vercel.app');

  if (isAllowedOrigin && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido. Usa POST.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      fallback: true,
      error: 'GEMINI_API_KEY no está configurada en Vercel. Usando asistente local inteligente.'
    });
  }

  // Modelo oficial válido en Google Generative AI (gemini-3.5 no existe, el recomendado es gemini-2.5-flash o gemini-2.0-flash)
  const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const body = req.body || {};
  const prompt = String(body.prompt || '').trim().slice(0, 2000);
  const context = String(body.context || '').trim().slice(0, 4000);

  if (!prompt) {
    return res.status(400).json({ ok: false, error: 'Falta la consulta (prompt).' });
  }

  const systemInstruction = [
    'Eres el Copiloto IA oficial de soporte y administración de CTK Cobros (sistema POS multimoneda para Venezuela y LATAM, en https://www.ctksistech.com).',
    'Tu trabajo es ayudar al dueño/administrador de CTK Cobros a diagnosticar errores, redactar respuestas amables y claras para los clientes en español venezolano natural, resumir tickets de soporte y guiar soluciones paso a paso.',
    'Funciones clave del sistema: USD y Bolívares (tasa BCV, IVA, IGTF), Pago Móvil/Biopago/Cashea/Zelle/Crédito, importación Excel de inventario, Reporte Z detallado de cierre de caja, modo offline con auto-sincronización al volver internet, límite de dispositivos (1 PC + 1 teléfono por cuenta), Supabase (public.ctk_sync), EmailJS para códigos al correo, app Android (APK/TWA) y Windows (.exe).',
    'Sé concreto, práctico y directo. Nunca inventes contraseñas ni claves. Si recomiendas una respuesta para un cliente, entrégala lista para copiar y enviar por WhatsApp o correo.'
  ].join('\n');

  const fullUserText = context
    ? `Contexto actual de CTK Cobros:\n${context}\n\nSolicitud del Administrador:\n${prompt}`
    : prompt;

  try {
    // Pasar API key por encabezado x-goog-api-key en vez de query string para mayor seguridad
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const apiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: fullUserText }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700
        }
      })
    });

    if (!apiRes.ok) {
      const errTxt = await apiRes.text().catch(() => '');
      return res.status(200).json({
        ok: false,
        fallback: true,
        error: `Gemini API HTTP ${apiRes.status}: ${errTxt.slice(0, 200)}`
      });
    }

    const data = await apiRes.json();
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || '';
    if (!text) {
      return res.status(200).json({ ok: false, fallback: true, error: 'Respuesta vacía de Gemini.' });
    }
    return res.status(200).json({ ok: true, mode: 'gemini', model, reply: text });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      fallback: true,
      error: `Error conectando con Gemini: ${err && err.message ? err.message : 'sin conexión'}`
    });
  }
}
