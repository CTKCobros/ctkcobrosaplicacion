/* =========================================================================
 * CTK Cobros — Asistente de Ayuda y Reporte de Errores (v10.10.1)
 * Funciona de forma independiente tanto en index.html (web comercial)
 * como en app.html (login y dentro del sistema POS).
 * Los reportes se envían a ctkcobros.aplicacion@gmail.com vía EmailJS
 * con respaldo directo a WhatsApp y correo (mailto:).
 * ========================================================================= */
(function () {
  if (window.__ctkSoporteBotLoaded) return;
  window.__ctkSoporteBotLoaded = true;

  const BOT_VERSION = 'v10.14.2';
  const SUPPORT_EMAIL = 'ctkcobros.aplicacion@gmail.com';
  const SUPPORT_WA = '584145884114';
  const EMAILJS_FALLBACK = {
    serviceId: 'service_nibyavf',
    templateId: 'template_y6td5vj',
    publicKey: 'fXDpVi6_3TMBs0D9_'
  };
  const COOLDOWN_MS = 15000;
  let lastSendTs = 0;
  let currentMode = null; // 'error' | 'sugerencia' | null

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isPosApp() {
    const p = (window.location.pathname || '').toLowerCase();
    return p.includes('app.html') || p.includes('ctk-ad05') || p.includes('login') || !!document.getElementById('main-header');
  }

  function isPosLoggedIn() {
    if (!isPosApp()) return false;
    try {
      if (typeof activeSessionUser !== 'undefined' && activeSessionUser) return true;
    } catch (_) {}
    // Fallback: check if login screen (#auth-screen or #login-screen) is hidden
    const auth = document.getElementById('auth-screen') || document.getElementById('login-screen');
    if (auth && (auth.classList.contains('hidden') || getComputedStyle(auth).display === 'none')) return true;
    return false;
  }

  function syncFabVisibility() {
    const fab = document.getElementById('ctk-bot-fab');
    if (!fab) return;
    if (isPosLoggedIn()) {
      fab.style.display = 'none';
    } else {
      fab.style.display = 'inline-flex';
    }
  }

  function getContextInfo() {
    const origen = isPosApp() ? 'Aplicación POS' : 'Página web';
    let usuario = '';
    try {
      if (typeof activeSessionUser !== 'undefined' && activeSessionUser) {
        usuario = activeSessionUser.name || activeSessionUser.username || '';
      } else if (typeof state !== 'undefined' && state && state.activeUser) {
        usuario = state.activeUser.name || state.activeUser.username || '';
      }
    } catch (_) {}
    const ua = navigator.userAgent || '';
    let dispositivo = 'Navegador web';
    if (/Android/i.test(ua)) dispositivo = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) dispositivo = 'iPhone/iPad';
    else if (/Windows/i.test(ua)) dispositivo = 'Windows';
    else if (/Mac/i.test(ua)) dispositivo = 'Mac';
    const ruta = window.location.pathname || '/';
    const fecha = new Date().toLocaleString('es-VE', { hour12: true });
    return { origen, usuario, dispositivo, ruta, fecha };
  }

  function getEmailJsConfig() {
    try {
      const _stRef = (typeof state !== 'undefined' && state) ? state : window.state;
      if (_stRef && _stRef.settings && _stRef.settings.emailJs) {
        const cfg = _stRef.settings.emailJs;
        return {
          serviceId: (cfg.serviceId || EMAILJS_FALLBACK.serviceId).trim(),
          templateId: (cfg.templateId || EMAILJS_FALLBACK.templateId).trim(),
          publicKey: (cfg.publicKey || EMAILJS_FALLBACK.publicKey).trim()
        };
      }
    } catch (_) {}
    return EMAILJS_FALLBACK;
  }

  function genTicketId() {
    return 'CTK-' + String(Math.floor(1000 + Math.random() * 9000));
  }

  function buildReportBody(tipo, mensaje, contacto, nombre, ticketId) {
    const ctx = getContextInfo();
    const lines = [
      `Ticket: ${ticketId}`,
      `Tipo: ${tipo}`,
      `Origen: ${ctx.origen} (${BOT_VERSION})`,
      `Ruta: ${ctx.ruta}`,
      `Dispositivo: ${ctx.dispositivo}`,
      `Fecha: ${ctx.fecha}`
    ];
    if (nombre) lines.push(`Nombre/Negocio: ${nombre}`);
    if (ctx.usuario) lines.push(`Usuario en sesión: ${ctx.usuario}`);
    if (contacto) lines.push(`Contacto para responder: ${contacto}`);
    lines.push('');
    lines.push('Detalle:');
    lines.push(mensaje);
    return lines.join('\n');
  }

  async function sendReportByEmail(tipo, mensaje, contacto, nombre, ticketId) {
    const cfg = getEmailJsConfig();
    const bodyText = buildReportBody(tipo, mensaje, contacto, nombre, ticketId);
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: cfg.templateId,
        user_id: cfg.publicKey,
        template_params: {
          email: SUPPORT_EMAIL,
          to_email: SUPPORT_EMAIL,
          name: `${tipo} ${ticketId}` + (nombre ? ` — ${nombre}` : ''),
          code: ticketId,
          otp_code: ticketId,
          message: bodyText
        }
      })
    });
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.text() || '').trim(); } catch (_) {}
      throw new Error(`HTTP ${res.status}${detail ? ': ' + detail : ''}`);
    }
    return { ok: true, bodyText };
  }

  const FAQS = [
    {
      q: '¿Cómo pruebo CTK Cobros gratis?',
      a: 'Regístrate desde la página principal o desde app.html con tu correo. Tienes 5 días de prueba gratis con ventas, inventario, caja y tasa BCV.'
    },
    {
      q: 'No me llega el código al correo',
      a: 'Revisa tu carpeta de Spam o Correo no deseado y verifica que el correo esté bien escrito. Si sigue sin llegar, usa "Reportar un error" aquí mismo.'
    },
    {
      q: '¿Cómo instalo la app en Android o PC?',
      a: 'En Android puedes abrir www.ctksistech.com/app.html desde Chrome y darle a "Instalar aplicación" (o usar la APK oficial). En PC también funciona directo en el navegador.'
    },
    {
      q: '¿Cómo subo mi inventario por Excel?',
      a: 'Dentro del sistema ve a Inventario → Importar Excel, descarga la plantilla con las columnas correctas y súbela con tus productos y categorías.'
    },
    {
      q: '¿Cómo funciona USD y Bolívares?',
      a: 'CTK Cobros permite cobrar en dólares y bolívares con tasa BCV editable, registrar Pago Móvil, punto, efectivo, créditos/fiados y abonos.'
    }
  ];

  function injectStyles() {
    if (document.getElementById('ctk-bot-styles')) return;
    const st = document.createElement('style');
    st.id = 'ctk-bot-styles';
    st.textContent = `
      #btn-land-help, #btn-open-ctk-help { display: none !important; }
      #ctk-bot-fab {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 9990;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        border-radius: 999px;
        background: #0f172a;
        color: #ffffff;
        border: 1px solid rgba(255,255,255,0.22);
        box-shadow: 0 10px 26px rgba(2,6,23,0.38);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: transform .15s ease, background .15s ease;
      }
      #ctk-bot-fab:hover { transform: translateY(-1px); background: #1e293b; }
      #ctk-bot-fab .ctk-bot-dot {
        width: 20px;
        height: 20px;
        border-radius: 999px;
        background: #10b981;
        color: #052e16;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
      }
      #ctk-bot-panel {
        position: fixed;
        right: 16px;
        bottom: 68px;
        z-index: 9991;
        width: min(360px, calc(100vw - 24px));
        height: min(500px, calc(100vh - 100px));
        background: #ffffff;
        color: #0f172a;
        border-radius: 18px;
        border: 1px solid #cbd5e1;
        box-shadow: 0 24px 48px rgba(2,6,23,0.42);
        display: none;
        flex-direction: column;
        overflow: hidden;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      #ctk-bot-panel.open { display: flex; }
      .ctk-bot-header {
        background: #172554;
        color: #ffffff;
        padding: 12px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-shrink: 0;
      }
      .ctk-bot-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ctk-bot-avatar {
        width: 30px;
        height: 30px;
        border-radius: 999px;
        background: #10b981;
        color: #052e16;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        font-size: 14px;
        flex-shrink: 0;
      }
      .ctk-bot-name { font-size: 13px; font-weight: 800; line-height: 1.1; }
      .ctk-bot-sub { font-size: 10px; color: #bfdbfe; margin-top: 2px; }
      .ctk-bot-close {
        background: transparent;
        border: none;
        color: #bfdbfe;
        font-size: 20px;
        font-weight: 700;
        cursor: pointer;
        line-height: 1;
        padding: 2px 6px;
      }
      .ctk-bot-body {
        flex: 1;
        overflow-y: auto;
        padding: 12px;
        background: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ctk-msg {
        max-width: 90%;
        padding: 9px 11px;
        border-radius: 14px;
        font-size: 12px;
        line-height: 1.4;
        word-wrap: break-word;
      }
      .ctk-msg.bot {
        align-self: flex-start;
        background: #ffffff;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        border-bottom-left-radius: 4px;
      }
      .ctk-msg.user {
        align-self: flex-end;
        background: #1d4ed8;
        color: #ffffff;
        border-bottom-right-radius: 4px;
      }
      .ctk-msg.ok {
        align-self: flex-start;
        background: #ecfdf5;
        color: #065f46;
        border: 1px solid #a7f3d0;
        max-width: 95%;
      }
      .ctk-msg.err {
        align-self: flex-start;
        background: #fef2f2;
        color: #991b1b;
        border: 1px solid #fecaca;
        max-width: 95%;
      }
      .ctk-bot-actions {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 2px;
      }
      .ctk-bot-chip {
        text-align: left;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        color: #0f172a;
        padding: 8px 11px;
        border-radius: 11px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: background .12s ease, border-color .12s ease;
        text-decoration: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .ctk-bot-chip:hover { background: #eff6ff; border-color: #60a5fa; }
      .ctk-bot-chip.primary { background: #2563eb; color: #ffffff; border-color: #2563eb; justify-content: center; }
      .ctk-bot-chip.primary:hover { background: #1d4ed8; }
      .ctk-bot-chip.wa { background: #059669; color: #ffffff; border-color: #059669; justify-content: center; }
      .ctk-bot-chip.wa:hover { background: #047857; }
      .ctk-bot-form {
        padding: 10px 12px;
        border-top: 1px solid #e2e8f0;
        background: #ffffff;
        display: none;
        flex-direction: column;
        gap: 7px;
        flex-shrink: 0;
      }
      .ctk-bot-form.open { display: flex; }
      .ctk-bot-form input,
      .ctk-bot-form textarea {
        width: 100%;
        box-sizing: border-box;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 12px;
        font-family: inherit;
        color: #0f172a;
        background: #f8fafc;
        outline: none;
      }
      .ctk-bot-form input:focus,
      .ctk-bot-form textarea:focus {
        border-color: #2563eb;
        background: #ffffff;
      }
      .ctk-bot-form textarea {
        resize: none;
        min-height: 64px;
      }
      .ctk-bot-form-row {
        display: flex;
        gap: 6px;
      }
      .ctk-bot-send {
        flex: 1;
        background: #2563eb;
        color: #ffffff;
        border: none;
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .ctk-bot-send:disabled { opacity: 0.6; cursor: not-allowed; }
      .ctk-bot-cancel {
        background: #e2e8f0;
        color: #334155;
        border: none;
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .ctk-bot-foot {
        font-size: 10px;
        color: #64748b;
        text-align: center;
        padding: 6px 10px;
        background: #f1f5f9;
        border-top: 1px solid #e2e8f0;
        flex-shrink: 0;
      }
      @media (max-width: 480px) {
        #ctk-bot-panel {
          right: 12px;
          bottom: 66px;
          width: calc(100vw - 24px);
          height: min(460px, calc(100vh - 90px));
        }
      }
    `;
    document.head.appendChild(st);
  }

  function buildUI() {
    if (document.getElementById('ctk-bot-fab')) return;
    injectStyles();

    const fab = document.createElement('button');
    fab.id = 'ctk-bot-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Abrir asistente de ayuda CTK Cobros');
    fab.innerHTML = `<span class="ctk-bot-dot">?</span><span>Ayuda</span>`;

    const panel = document.createElement('div');
    panel.id = 'ctk-bot-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Asistente CTK Cobros');
    panel.innerHTML = `
      <div class="ctk-bot-header">
        <div class="ctk-bot-title">
          <span class="ctk-bot-avatar">C</span>
          <div>
            <div class="ctk-bot-name">Asistente CTK Cobros</div>
            <div class="ctk-bot-sub">Ayuda y reporte privado de fallas • ${BOT_VERSION}</div>
          </div>
        </div>
        <button type="button" class="ctk-bot-close" id="ctk-bot-close-btn" aria-label="Cerrar">&times;</button>
      </div>
      <div class="ctk-bot-body" id="ctk-bot-messages"></div>
      <form class="ctk-bot-form" id="ctk-bot-form">
        <input type="text" id="ctk-bot-name" maxlength="80" placeholder="Tu nombre o negocio (opcional)" />
        <input type="text" id="ctk-bot-contact" maxlength="100" placeholder="Tu correo o WhatsApp para responderte (opcional)" />
        <textarea id="ctk-bot-text" maxlength="1200" placeholder="Cuéntanos qué pasó o qué error viste..." required></textarea>
        <div class="ctk-bot-form-row">
          <button type="button" class="ctk-bot-cancel" id="ctk-bot-cancel-btn">Volver</button>
          <button type="submit" class="ctk-bot-send" id="ctk-bot-send-btn">Enviar reporte</button>
        </div>
      </form>
      <div class="ctk-bot-foot">Soporte oficial: ${SUPPORT_EMAIL}</div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const msgs = document.getElementById('ctk-bot-messages');
    const form = document.getElementById('ctk-bot-form');
    const txtEl = document.getElementById('ctk-bot-text');
    const contactEl = document.getElementById('ctk-bot-contact');
    const nameEl = document.getElementById('ctk-bot-name');
    const sendBtn = document.getElementById('ctk-bot-send-btn');

    function scrollBottom() {
      msgs.scrollTop = msgs.scrollHeight;
    }

    function addMsg(html, cls) {
      const div = document.createElement('div');
      div.className = 'ctk-msg ' + (cls || 'bot');
      div.innerHTML = html;
      msgs.appendChild(div);
      scrollBottom();
      return div;
    }

    function showMainMenu(reset) {
      currentMode = null;
      form.classList.remove('open');
      if (reset) {
        msgs.innerHTML = '';
        const ctx = getContextInfo();
        addMsg(
          `¡Hola! Soy el asistente de <strong>CTK Cobros</strong>.<br>Estás en <strong>${escHtml(ctx.origen)}</strong>. Todo lo que reportes aquí llega en privado a soporte, sin publicarse en la página.`,
          'bot'
        );
      }
      const box = document.createElement('div');
      box.className = 'ctk-bot-actions';
      box.innerHTML = `
        <button type="button" class="ctk-bot-chip" data-act="error"><span>🐞 Reportar un error o falla</span><span>›</span></button>
        <button type="button" class="ctk-bot-chip" data-act="sugerencia"><span>💡 Enviar una sugerencia</span><span>›</span></button>
        <button type="button" class="ctk-bot-chip" data-act="faq"><span>❓ Preguntas frecuentes</span><span>›</span></button>
        <a class="ctk-bot-chip wa" href="https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent('Hola, necesito ayuda con CTK Cobros (' + BOT_VERSION + ').')}" target="_blank" rel="noopener noreferrer"><span>Hablar por WhatsApp oficial</span></a>
      `;
      box.querySelector('[data-act="error"]').addEventListener('click', () => startReport('error'));
      box.querySelector('[data-act="sugerencia"]').addEventListener('click', () => startReport('sugerencia'));
      box.querySelector('[data-act="faq"]').addEventListener('click', showFaqMenu);
      msgs.appendChild(box);
      scrollBottom();
    }

    function showFaqMenu() {
      addMsg('Preguntas frecuentes', 'user');
      addMsg('Elige una pregunta para ver la respuesta rápida:', 'bot');
      const box = document.createElement('div');
      box.className = 'ctk-bot-actions';
      FAQS.forEach((f) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ctk-bot-chip';
        b.innerHTML = `<span>${escHtml(f.q)}</span><span>›</span>`;
        b.addEventListener('click', () => {
          addMsg(escHtml(f.q), 'user');
          addMsg(escHtml(f.a), 'bot');
          const back = document.createElement('div');
          back.className = 'ctk-bot-actions';
          const btnErr = document.createElement('button');
          btnErr.type = 'button';
          btnErr.className = 'ctk-bot-chip';
          btnErr.innerHTML = '<span>🐞 Todavía tengo el problema, reportar</span><span>›</span>';
          btnErr.addEventListener('click', () => startReport('error'));
          const btnMenu = document.createElement('button');
          btnMenu.type = 'button';
          btnMenu.className = 'ctk-bot-chip';
          btnMenu.innerHTML = '<span>↩ Volver al menú principal</span><span>›</span>';
          btnMenu.addEventListener('click', () => showMainMenu(false));
          back.appendChild(btnErr);
          back.appendChild(btnMenu);
          msgs.appendChild(back);
          scrollBottom();
        });
        box.appendChild(b);
      });
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'ctk-bot-chip';
      backBtn.innerHTML = '<span>↩ Volver al inicio</span><span>›</span>';
      backBtn.addEventListener('click', () => showMainMenu(false));
      box.appendChild(backBtn);
      msgs.appendChild(box);
      scrollBottom();
    }

    function startReport(mode) {
      currentMode = mode;
      const isErr = mode === 'error';
      addMsg(isErr ? 'Reportar un error o falla' : 'Enviar una sugerencia', 'user');
      addMsg(
        isErr
          ? 'Escribe abajo qué error te salió y en qué pantalla estabas. Yo adjunto automáticamente la versión y tipo de dispositivo.'
          : 'Cuéntanos qué función o mejora te gustaría ver en CTK Cobros.',
        'bot'
      );
      txtEl.placeholder = isErr
        ? 'Ej: al cerrar caja en Android no me suma el Pago Móvil...'
        : 'Ej: me gustaría que en reportes aparezca...';
      sendBtn.textContent = isErr ? 'Enviar reporte' : 'Enviar sugerencia';
      const ctx = getContextInfo();
      if (ctx.usuario && !nameEl.value) nameEl.value = ctx.usuario;
      form.classList.add('open');
      txtEl.focus();
      scrollBottom();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const mensaje = txtEl.value.trim();
      const contacto = contactEl.value.trim();
      const nombre = nameEl.value.trim();
      if (!mensaje) return;

      const waitLeft = COOLDOWN_MS - (Date.now() - lastSendTs);
      if (lastSendTs && waitLeft > 0) {
        addMsg(`Espera ${Math.ceil(waitLeft / 1000)} segundos antes de enviar otro reporte.`, 'err');
        return;
      }

      const tipo = currentMode === 'sugerencia' ? 'SUGERENCIA' : 'REPORTE DE ERROR';
      const ticketId = genTicketId();
      const bodyPreview = buildReportBody(tipo, mensaje, contacto, nombre, ticketId);
      try {
        if (typeof window.ctkRecordSupportTicket === 'function') {
          const ctxTk = getContextInfo();
          window.ctkRecordSupportTicket({
            id: ticketId,
            tipo,
            nombre: nombre || ctxTk.usuario || 'Usuario',
            contacto,
            mensaje,
            origen: ctxTk.origen,
            dispositivo: ctxTk.dispositivo,
            fecha: ctxTk.fecha
          });
        }
      } catch (_) {}

      sendBtn.disabled = true;
      sendBtn.textContent = 'Enviando...';
      addMsg(escHtml(mensaje), 'user');

      try {
        await sendReportByEmail(tipo, mensaje, contacto, nombre, ticketId);
        lastSendTs = Date.now();
        txtEl.value = '';
        form.classList.remove('open');
        addMsg(
          `✅ <strong>Enviado a soporte (${escHtml(ticketId)}).</strong><br>Llegó en privado a <strong>${SUPPORT_EMAIL}</strong>. ¡Gracias por avisar!`,
          'ok'
        );
        const box = document.createElement('div');
        box.className = 'ctk-bot-actions';
        const btnMenu = document.createElement('button');
        btnMenu.type = 'button';
        btnMenu.className = 'ctk-bot-chip';
        btnMenu.innerHTML = '<span>↩ Volver al menú</span><span>›</span>';
        btnMenu.addEventListener('click', () => showMainMenu(false));
        box.appendChild(btnMenu);
        msgs.appendChild(box);
        scrollBottom();
      } catch (err) {
        const waUrl = `https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(bodyPreview)}`;
        const mailUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`${tipo} ${ticketId} - CTK Cobros`)}&body=${encodeURIComponent(bodyPreview)}`;
        addMsg(
          `No se pudo enviar automáticamente por correo en este momento. Puedes mandarlo ya listo con un toque:`,
          'err'
        );
        const box = document.createElement('div');
        box.className = 'ctk-bot-actions';
        box.innerHTML = `
          <a class="ctk-bot-chip wa" href="${waUrl}" target="_blank" rel="noopener noreferrer"><span>Enviar por WhatsApp (ya redactado)</span></a>
          <a class="ctk-bot-chip primary" href="${mailUrl}"><span>Abrir mi correo (ya redactado)</span></a>
        `;
        msgs.appendChild(box);
        scrollBottom();
      } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = currentMode === 'sugerencia' ? 'Enviar sugerencia' : 'Enviar reporte';
      }
    });

    function openBot() {
      panel.classList.add('open');
      if (!msgs.children.length) showMainMenu(true);
    }

    function closeBot() {
      panel.classList.remove('open');
    }

    fab.addEventListener('click', () => {
      if (panel.classList.contains('open')) closeBot();
      else openBot();
    });
    document.getElementById('ctk-bot-close-btn').addEventListener('click', closeBot);
    document.getElementById('ctk-bot-cancel-btn').addEventListener('click', () => showMainMenu(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) closeBot();
    });

    // Compatibilidad con botones existentes de Ayuda
    window.openCtkSoporteBot = openBot;
    window.closeCtkSoporteBot = closeBot;
    window.openCtkHelpModal = openBot;
    window.openLandHelpModal = openBot;
    window.ctkSyncBotVisibility = syncFabVisibility;
    syncFabVisibility();
    setInterval(syncFabVisibility, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUI);
  } else {
    buildUI();
  }
})();
