/* =========================================================================
 * CTK Cobros — Copiloto IA de Soporte y Administración (v10.13.4)
 * Se conecta de forma segura a /api/ai (Gemini API en Vercel).
 * Si GEMINI_API_KEY aún no está configurada o no hay internet, usa el
 * motor local inteligente de CTK Cobros para diagnosticar errores,
 * resumir tickets pendientes y redactar respuestas para clientes.
 * ========================================================================= */
(function () {
  if (window.__ctkAiCopilotLoaded) return;
  window.__ctkAiCopilotLoaded = true;

  function getStateRef() {
    try {
      if (typeof state !== 'undefined' && state) return state;
    } catch (_) {}
    return window.state || null;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg, type) {
    if (typeof showToast === 'function') showToast(msg, type);
  }

  function buildSystemContext() {
    const st = getStateRef() || {};
    const suite = (st.settings && st.settings.adminSuite) || {};
    const tickets = Array.isArray(suite.tickets) ? suite.tickets : [];
    const pend = tickets.filter(t => t.estado === 'pendiente');
    const errs = Array.isArray(suite.errorLog) ? suite.errorLog : [];
    const users = Array.isArray(st.users) ? st.users : [];
    const lines = [
      `Versión: v10.14.4`,
      `Usuarios registrados (local): ${users.length}`,
      `Tickets totales: ${tickets.length} (Pendientes: ${pend.length})`,
      `Errores registrados en monitor: ${errs.length}`,
      `Tasa BCV activa: Bs. ${Number((st.settings && st.settings.rateBs) || 0).toFixed(2)}`
    ];
    if (pend.length) {
      lines.push('Últimos tickets pendientes:');
      pend.slice(0, 5).forEach(t => {
        lines.push(`- ${t.id} (${t.nombre || 'Usuario'}): ${String(t.mensaje || '').slice(0, 120)}`);
      });
    }
    return lines.join('\n');
  }

  function localSmartReply(prompt) {
    const q = String(prompt || '').toLowerCase();
    const st = getStateRef() || {};
    const suite = (st.settings && st.settings.adminSuite) || {};
    const tickets = Array.isArray(suite.tickets) ? suite.tickets : [];
    const pend = tickets.filter(t => t.estado === 'pendiente');
    const users = Array.isArray(st.users) ? st.users : [];

    if (q.includes('resumen') && q.includes('ticket')) {
      if (!pend.length) return 'No tienes tickets pendientes en este momento. ¡Todo al día!';
      return `Tienes ${pend.length} ticket(s) pendiente(s) de ${tickets.length} total(es):\n` +
        pend.slice(0, 8).map(t => `• ${t.id} (${t.nombre}): ${t.mensaje}`).join('\n') +
        '\n\nConsejo: usa el botón "Analizar con IA" en cada ticket para obtener diagnóstico y respuesta lista.';
    }

    if (q.includes('código') || q.includes('codigo') || q.includes('correo') || q.includes('email') || q.includes('otp')) {
      return [
        'Diagnóstico probable: problema con entrega de código EmailJS o carpeta Spam.',
        'Pasos:',
        '1. Pedir al cliente revisar Spam / Correo no deseado.',
        '2. Confirmar que el correo esté bien escrito.',
        '3. Revisar en Admin → EmailJS que Service ID, Template ID y Public Key sigan activos.',
        '',
        'Respuesta lista para el cliente:',
        'Hola, por favor revisa tu carpeta de Spam o Correo no deseado y verifica que tu correo esté bien escrito. Si sigue sin llegar, avísame con una captura para ayudarte de inmediato.'
      ].join('\n');
    }

    if (q.includes('dispositivo') || q.includes('límite') || q.includes('limite') || q.includes('segunda pc') || q.includes('2da') || q.includes('otro equipo') || q.includes('cupo')) {
      return [
        'Diagnóstico: el cliente alcanzó el cupo de dispositivos (por defecto 1 PC + 1 Teléfono).',
        'Pasos:',
        '1. Ve a Admin → Tickets y Suite Admin → Control de Sesiones y Seguridad.',
        '2. Ubica el usuario y pulsa "Desvincular" en el equipo viejo (o "Liberar todos").',
        '',
        'Respuesta lista para el cliente:',
        'Hola, tu licencia permite 1 PC y 1 teléfono activos al mismo tiempo. Ya puedes volver a intentar o dime cuál equipo deseas desvincular para liberarte el cupo.'
      ].join('\n');
    }

    if (q.includes('internet') || q.includes('offline') || q.includes('sincroniz') || q.includes('nube') || q.includes('supabase')) {
      return [
        'Diagnóstico: retraso o caída temporal de red / sincronización.',
        'Pasos:',
        '1. Confirmar que el equipo tenga conexión y abrir Admin → Monitor de Sincronización.',
        '2. Pulsar "Sync Nube" para forzar la subida de pendientes.',
        '3. Si facturó sin internet, sus ventas se guardaron local y suben solas al reconectar.',
        '',
        'Respuesta lista para el cliente:',
        'Hola, tus facturas quedan guardadas en el equipo aunque se vaya el internet. Apenas tengas conexión estable, recarga o presiona Sincronizar para actualizar la nube.'
      ].join('\n');
    }

    if (q.includes('excel') || q.includes('inventario') || q.includes('producto')) {
      return [
        'Diagnóstico: formato de columnas o archivo Excel al importar inventario.',
        'Pasos:',
        '1. Indicar que descargue la plantilla desde Inventario → Importar Excel.',
        '2. Verificar que no haya celdas vacías en nombre o precio y que sea .xlsx / .csv.',
        '',
        'Respuesta lista para el cliente:',
        'Hola, para importar sin errores usa la plantilla oficial de Inventario → Importar Excel y asegúrate de que cada producto tenga nombre, categoría y precio en formato numérico.'
      ].join('\n');
    }

    if (q.includes('cierre') || q.includes('reporte z') || q.includes('divisa') || q.includes('pago móvil') || q.includes('pago movil')) {
      return [
        'Diagnóstico: duda sobre el comprobante de cierre (Reporte Z) o desglose USD/Bs.',
        'Pasos:',
        '1. Revisar que la tasa BCV sea la correcta en Ajustes antes de cerrar caja.',
        '2. En el Reporte Z se separan Divisas (USD), Bolívares (Bs.), Crédito y efectivo en gaveta.',
        '',
        'Respuesta lista para el cliente:',
        'Hola, el Reporte Z ya separa automáticamente cuánto entró en divisas (USD), bolívares (Bs.), cada método de pago y el efectivo esperado en gaveta. Si algo no cuadra, mándame captura del cierre y lo revisamos.'
      ].join('\n');
    }

    if (q.includes('apk') || q.includes('actualiz') || q.includes('exe') || q.includes('windows') || q.includes('pantalla')) {
      return [
        'Diagnóstico: caché viejo o instalador desactualizado.',
        'Pasos:',
        '1. En navegador: recargar con Ctrl + Shift + R o usar Admin → Limpiar Caché App.',
        '2. En Windows (.exe) o Android (.apk): descargar el último instalador desde Releases de GitHub.',
        '',
        'Respuesta lista para el cliente:',
        'Hola, recarga el sistema con Ctrl + Shift + R (o limpia el caché de la app) para tomar la última versión. Si usas la app instalada, actualiza al último instalador.'
      ].join('\n');
    }

    return [
      `Asistente local CTK Cobros (para IA conversacional completa agrega GEMINI_API_KEY en Vercel).`,
      `Estado rápido: ${users.length} usuario(s) • ${pend.length} ticket(s) pendiente(s).`,
      '',
      'Sugerencia de respuesta base para el cliente:',
      'Hola, recibimos tu mensaje en soporte de CTK Cobros. Ya estoy revisando tu caso; si puedes, envíame una captura o dime en qué pantalla te salió el error para solucionarlo más rápido.'
    ].join('\n');
  }

  async function askCopilot(prompt, extraContext) {
    const context = [buildSystemContext(), extraContext || ''].filter(Boolean).join('\n\n');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, context })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && data.reply) {
          return { mode: 'gemini', reply: data.reply };
        }
        const reason = (data && data.error) ? `\n[Detalle /api/ai: ${data.error}]` : '';
        return { mode: 'local', reply: localSmartReply(prompt + ' ' + (extraContext || '')) + reason };
      }
      return { mode: 'local', reply: localSmartReply(prompt + ' ' + (extraContext || '')) + `\n[Detalle /api/ai: HTTP ${res.status} — confirma que api/ai.js esté subido en la carpeta api/ de GitHub]` };
    } catch (_) {}
    return { mode: 'local', reply: localSmartReply(prompt + ' ' + (extraContext || '')) + '\n[Detalle: sin respuesta de /api/ai]' };
  }

  function appendChat(role, text, mode) {
    const box = document.getElementById('adm-ai-chat-log');
    if (!box) return;
    const div = document.createElement('div');
    const isUser = role === 'user';
    div.className = isUser
      ? 'ml-auto max-w-[88%] bg-blue-600 text-white rounded-2xl rounded-br-sm px-3 py-2 text-xs whitespace-pre-wrap'
      : 'mr-auto max-w-[94%] bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-bl-sm px-3 py-2 text-xs whitespace-pre-wrap space-y-1';
    if (isUser) {
      div.textContent = text;
    } else {
      const tag = mode === 'gemini'
        ? '<span class="inline-block px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-extrabold mb-1">Gemini IA</span>'
        : '<span class="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-extrabold mb-1">Asistente local</span>';
      div.innerHTML = `${tag}<div>${esc(text)}</div>`;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'mt-1.5 px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-bold cursor-pointer';
      copyBtn.textContent = 'Copiar respuesta';
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(text).then(() => toast('Respuesta copiada')).catch(() => toast('No se pudo copiar', 'warn'));
      });
      div.appendChild(copyBtn);
    }
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  async function runPrompt(prompt, extraContext) {
    const btn = document.getElementById('btn-adm-ai-send');
    if (btn) { btn.disabled = true; btn.textContent = 'Pensando...'; }
    appendChat('user', prompt);
    const out = await askCopilot(prompt, extraContext);
    appendChat('ai', out.reply, out.mode);
    if (btn) { btn.disabled = false; btn.textContent = 'Consultar IA'; }
  }

  window.ctkAnalyzeTicketWithAI = function (ticketId) {
    const st = getStateRef() || {};
    const tickets = (st.settings && st.settings.adminSuite && st.settings.adminSuite.tickets) || [];
    const tk = tickets.find(x => x.id === ticketId);
    if (!tk) { toast('Ticket no encontrado.', 'warn'); return; }
    // Ensure Copiloto IA panel is visible
    const aiSec = document.getElementById('admin-sec-ai');
    if (aiSec) {
      aiSec.classList.remove('hidden');
      aiSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const prompt = `Analiza este ticket de soporte (${tk.id}), dime la causa más probable, pasos para solucionarlo y redáctame una respuesta amable lista para enviar al cliente.`;
    const extra = `Ticket ${tk.id}\nTipo: ${tk.tipo}\nCliente: ${tk.nombre}\nContacto: ${tk.contacto || 'N/A'}\nOrigen: ${tk.origen} (${tk.dispositivo})\nMensaje: ${tk.mensaje}`;
    runPrompt(prompt, extra);
  };

  function initAiCopilot() {
    const sendBtn = document.getElementById('btn-adm-ai-send');
    const inp = document.getElementById('adm-ai-input');

    sendBtn?.addEventListener('click', () => {
      const q = (inp?.value || '').trim();
      if (!q) return;
      inp.value = '';
      runPrompt(q);
    });

    inp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendBtn?.click();
      }
    });

    document.querySelectorAll('.adm-ai-quick').forEach(btn => {
      btn.addEventListener('click', () => {
        runPrompt(btn.dataset.prompt || btn.textContent.trim());
      });
    });

    document.getElementById('btn-adm-ai-clear')?.addEventListener('click', () => {
      const box = document.getElementById('adm-ai-chat-log');
      if (box) box.innerHTML = '';
    });

    const log = document.getElementById('adm-ai-chat-log');
    if (log && !log.children.length) {
      appendChat('ai', '¡Hola! Soy tu Copiloto IA de CTK Cobros. Puedo ayudarte a resumir tickets pendientes, diagnosticar errores y redactar respuestas listas para tus clientes.\n\n(Tip: cuando agregues GEMINI_API_KEY en Vercel se activa automáticamente la IA completa de Gemini).', 'local');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initAiCopilot, 200));
  } else {
    setTimeout(initAiCopilot, 200);
  }
})();
