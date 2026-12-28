// =========================================================================
// CTK COBROS v10.7.5 — VERIFICACIÓN POR WHATSAPP (META CLOUD API)
// =========================================================================
// Variables requeridas en Vercel -> Environment Variables:
//   - WHATSAPP_ACCESS_TOKEN    (token permanente de Meta WhatsApp Business API)
//   - WHATSAPP_PHONE_NUMBER_ID (ID del número comercial en Meta Developers)
// =========================================================================

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido. Usa POST.' });
  }

  let parsedBody = {}; try { parsedBody = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch (_) { parsedBody = {}; }
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || parsedBody.accessToken || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || parsedBody.phoneNumberId || '1478359248700946').trim();

  if (!accessToken || !phoneNumberId) {
    return res.status(503).json({
      ok: false,
      fallback: true,
      error: 'Configura WHATSAPP_ACCESS_TOKEN y WHATSAPP_PHONE_NUMBER_ID en Vercel Environment Variables.'
    });
  }

  try {
    const body = parsedBody;
    const rawPhone = String(body.phone || '').replace(/\D/g, '');
    const code = String(body.code || '').replace(/\D/g, '').slice(0, 6);
    const name = String(body.name || 'Usuario').trim().slice(0, 60);

    if (rawPhone.length < 10) {
      return res.status(400).json({ ok: false, error: 'Número de WhatsApp inválido (incluye código de país).' });
    }
    if (code.length !== 6) {
      return res.status(400).json({ ok: false, error: 'El código de verificación debe tener 6 dígitos.' });
    }

    const metaUrl = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
    const upstream = await fetch(metaUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: rawPhone,
        type: 'text',
        text: {
          preview_url: false,
          body: `Finaliza la configuración de tu cuenta en CTK Cobros\n\nHola, ${name}:\n\nTu código de verificación de WhatsApp es: *${code}*\n\nIngrésalo en la pantalla de registro para completar la creación de tu cuenta.`
        }
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        ok: false,
        fallback: true,
        error: data?.error?.message || 'No se pudo enviar el mensaje por Meta WhatsApp Cloud API.'
      });
    }

    return res.status(200).json({ ok: true, id: data?.messages?.[0]?.id || null });
  } catch (err) {
    return res.status(500).json({ ok: false, fallback: true, error: 'Error interno enviando código de WhatsApp: ' + (err && err.message ? err.message : String(err)) });
  }
}
