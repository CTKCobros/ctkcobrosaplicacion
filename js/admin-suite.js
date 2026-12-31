/* =========================================================================
 * CTK Cobros — Suite Ejecutiva Exclusiva de Administrador (v10.12.0)
 * Incluye 6 módulos 100% funcionales:
 *  1) Historial de Reportes y Tickets de Soporte (conectado a soporte-bot.js)
 *  2) Monitor de Sincronización y Registro de Errores de la App / Nube
 *  3) Control de Sesiones, Intentos de Acceso y Seguridad
 *  4) Registro de Cambios / Notas de Versión (Changelog)
 *  5) Control de Pagos y Licencias por Negocio (vencimientos y total USD)
 *  6) Tasa BCV y Reglas Fiscales Globales de Referencia
 * ========================================================================= */
(function () {
  if (window.__ctkAdminSuiteLoaded) return;
  window.__ctkAdminSuiteLoaded = true;

  const SUITE_VERSION = 'v10.13.5';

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

  function persist() {
    try {
      if (typeof saveState === 'function') saveState();
    } catch (_) {}
  }

  function toast(msg, type) {
    if (typeof showToast === 'function') showToast(msg, type);
  }

  function nowStr() {
    return new Date().toLocaleString('es-VE', { hour12: true });
  }

  function ensureSuite() {
    const st = getStateRef();
    if (!st) return null;
    if (!st.settings) st.settings = {};
    if (!st.settings.adminSuite) {
      st.settings.adminSuite = {
        tickets: [],
        errorLog: [],
        securityLog: [],
        payments: [],
        changelog: [
          {
            id: 'chg-10110',
            version: 'v10.12.0',
            title: 'Suite Ejecutiva de Administrador',
            notes: 'Agregados: bandeja de tickets de soporte, monitor de errores y sincronización, control de sesiones y seguridad, notas de versión, pagos de licencias y tasa BCV global.',
            date: new Date().toISOString().slice(0, 10),
            visible: true
          },
          {
            id: 'chg-10102',
            version: 'v10.10.2',
            title: 'Chat de soporte en Menú/Ajustes y CSS global',
            notes: 'El chat de soporte ahora se oculta al iniciar sesión en el POS y se abre desde Menú o Ajustes. Nuevo editor de CSS/JSON global en Administrador.',
            date: '2026-12-31',
            visible: true
          },
          {
            id: 'chg-1094',
            version: 'v10.9.4',
            title: 'Reporte Z detallado y pantalla completa',
            notes: 'La app Windows (.exe) abre maximizada y el comprobante de cierre (Reporte Z) incluye desglose USD vs Bs, efectivo en gaveta y top productos.',
            date: '2026-12-30',
            visible: true
          }
        ],
        globalFiscal: {
          rateBs: (st.settings && Number(st.settings.rateBs)) || 0,
          ivaPct: 16,
          igtfPct: 3
        }
      };
    }
    const s = st.settings.adminSuite;
    if (!Array.isArray(s.tickets)) s.tickets = [];
    if (!Array.isArray(s.deletedTicketIds)) s.deletedTicketIds = [];
    if (!Array.isArray(s.errorLog)) s.errorLog = [];
    if (!Array.isArray(s.securityLog)) s.securityLog = [];
    if (!Array.isArray(s.payments)) s.payments = [];
    if (!Array.isArray(s.changelog)) s.changelog = [];
    if (!s.globalFiscal) s.globalFiscal = { rateBs: Number(st.settings.rateBs) || 0, ivaPct: 16, igtfPct: 3 };
    return s;
  }

  // -------------------------------------------------------------------------
  // Captura global de errores y eventos de soporte (disponible siempre)
  // -------------------------------------------------------------------------
  window.ctkRecordSupportTicket = function (ticket) {
    const s = ensureSuite();
    if (!s || !ticket) return;
    s.tickets.unshift({
      id: ticket.id || ('CTK-' + Math.floor(1000 + Math.random() * 9000)),
      tipo: ticket.tipo || 'REPORTE DE ERROR',
      nombre: ticket.nombre || 'Anónimo',
      contacto: ticket.contacto || '',
      mensaje: String(ticket.mensaje || '').slice(0, 1200),
      origen: ticket.origen || 'Sistema',
      dispositivo: ticket.dispositivo || 'Navegador',
      fecha: ticket.fecha || nowStr(),
      createdAt: ticket.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      estado: 'pendiente',
      nota: ''
    });
    if (s.tickets.length > 200) s.tickets.length = 200;
    persist();
    renderTickets();
    if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
  };

  window.ctkRecordSystemError = function (source, message) {
    const s = ensureSuite();
    if (!s) return;
    s.errorLog.unshift({
      fecha: nowStr(),
      origen: String(source || 'Sistema').slice(0, 60),
      mensaje: String(message || 'Error desconocido').slice(0, 300)
    });
    if (s.errorLog.length > 50) s.errorLog.length = 50;
    persist();
  };

  window.ctkRecordSecurityEvent = function (user, eventType, detail) {
    const s = ensureSuite();
    if (!s) return;
    s.securityLog.unshift({
      fecha: nowStr(),
      usuario: String(user || '—').slice(0, 60),
      tipo: String(eventType || 'evento').slice(0, 30),
      detalle: String(detail || '').slice(0, 180)
    });
    if (s.securityLog.length > 80) s.securityLog.length = 80;
    persist();
  };

  window.addEventListener('error', (ev) => {
    try {
      const msg = (ev && (ev.message || (ev.error && ev.error.message))) || 'Error de script';
      const src = (ev && ev.filename) ? ev.filename.split('/').pop() + ':' + (ev.lineno || 0) : 'window';
      window.ctkRecordSystemError(src, msg);
    } catch (_) {}
  });

  window.addEventListener('unhandledrejection', (ev) => {
    try {
      const r = ev && ev.reason;
      const msg = (r && r.message) ? r.message : String(r || 'Promesa rechazada');
      window.ctkRecordSystemError('Promise', msg);
    } catch (_) {}
  });

  // -------------------------------------------------------------------------
  // 1) Render: Tickets de Soporte
  // -------------------------------------------------------------------------
  function renderTickets() {
    const list = document.getElementById('adm-suite-tickets-list');
    const badge = document.getElementById('adm-suite-tickets-badge');
    const s = ensureSuite();
    if (!s || !list) return;
    const filter = (document.getElementById('adm-suite-ticket-filter')?.value || 'todos').toLowerCase();
    const pendingCount = s.tickets.filter(t => t.estado === 'pendiente').length;
    if (badge) badge.textContent = `${pendingCount} pend. / ${s.tickets.length} total`;

    const rows = filter === 'todos' ? s.tickets : s.tickets.filter(t => t.estado === filter);
    if (!rows.length) {
      list.innerHTML = `<p class="text-[11px] text-slate-400 text-center py-4">No hay tickets en "${esc(filter)}". Cuando alguien use el Asistente CTK aparecerán aquí.</p>`;
      return;
    }

    const pillCls = {
      pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
      revision: 'bg-blue-100 text-blue-800 border-blue-200',
      resuelto: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    };

    list.innerHTML = rows.map(t => `
      <div class="p-3 bg-white border border-slate-200 rounded-xl space-y-1.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-mono font-extrabold text-slate-900">${esc(t.id)}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${pillCls[t.estado] || pillCls.pendiente}">${esc(t.estado.toUpperCase())}</span>
            <span class="text-[10px] font-semibold text-slate-500">${esc(t.tipo)}</span>
          </div>
          <span class="text-[10px] text-slate-400">${esc(t.fecha)}</span>
        </div>
        <p class="text-slate-800 font-medium leading-snug">${esc(t.mensaje)}</p>
        <p class="text-[10px] text-slate-500">De: <strong>${esc(t.nombre)}</strong>${t.contacto ? ' • ' + esc(t.contacto) : ''} • ${esc(t.origen)} (${esc(t.dispositivo)})</p>
        ${t.nota ? `<p class="text-[10px] bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700"><strong>Nota:</strong> ${esc(t.nota)}</p>` : ''}
        <div class="flex flex-wrap items-center gap-1.5 pt-1">
          <select data-tk-status="${esc(t.id)}" class="adm-tk-status-sel px-2 py-1 border border-slate-200 rounded-lg text-[10px] font-bold bg-slate-50">
            <option value="pendiente" ${t.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
            <option value="revision" ${t.estado === 'revision' ? 'selected' : ''}>En revisión</option>
            <option value="resuelto" ${t.estado === 'resuelto' ? 'selected' : ''}>Resuelto</option>
          </select>
          ${t.contacto && t.contacto.includes('@')
            ? `<a href="mailto:${encodeURIComponent(t.contacto)}?subject=${encodeURIComponent('Respuesta Soporte CTK Cobros ' + t.id)}&body=${encodeURIComponent('Hola ' + (t.nombre || '') + ', te escribimos respecto a tu ticket ' + t.id + ': ')}" class="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold">Responder Correo</a>`
            : ''}
          ${t.contacto && !t.contacto.includes('@') && t.contacto.replace(/\D/g, '').length >= 7
            ? `<a href="https://wa.me/${encodeURIComponent(t.contacto.replace(/\D/g, ''))}?text=${encodeURIComponent('Hola ' + (t.nombre || '') + ', te escribimos de soporte CTK Cobros sobre tu ticket ' + t.id + '.')}" target="_blank" rel="noopener noreferrer" class="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold">Responder WhatsApp</a>`
            : ''}
          <button type="button" onclick="window.ctkAnalyzeTicketWithAI && window.ctkAnalyzeTicketWithAI('${esc(t.id)}')" class="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold cursor-pointer">🤖 Analizar con IA</button>
          <button type="button" data-tk-note="${esc(t.id)}" class="adm-tk-note-btn px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold cursor-pointer">Nota</button>
          <button type="button" data-tk-del="${esc(t.id)}" class="adm-tk-del-btn px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold cursor-pointer">Eliminar</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.adm-tk-status-sel').forEach(sel => {
      sel.addEventListener('change', () => {
        const tk = s.tickets.find(x => x.id === sel.dataset.tkStatus);
        if (!tk) return;
        tk.estado = sel.value;
        tk.updatedAt = new Date().toISOString();
        persist();
        renderTickets();
        if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
        toast(`Ticket ${tk.id} marcado como ${tk.estado}`);
      });
    });

    list.querySelectorAll('.adm-tk-note-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tk = s.tickets.find(x => x.id === btn.dataset.tkNote);
        if (!tk) return;
        const n = prompt(`Nota interna para ${tk.id}:`, tk.nota || '');
        if (n === null) return;
        tk.nota = n.trim();
        tk.updatedAt = new Date().toISOString();
        persist();
        renderTickets();
        if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
      });
    });

    list.querySelectorAll('.adm-tk-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tkDel;
        if (!confirm(`¿Eliminar el ticket ${id}?`)) return;
        s.deletedTicketIds = s.deletedTicketIds || [];
        if (!s.deletedTicketIds.includes(id)) s.deletedTicketIds.push(id);
        s.tickets = s.tickets.filter(x => x.id !== id);
        persist();
        renderTickets();
        if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
        toast(`Ticket ${id} eliminado`);
      });
    });
  }

  // -------------------------------------------------------------------------
  // 2) Render: Monitor de Sincronización y Errores
  // -------------------------------------------------------------------------
  function renderMonitor() {
    const syncBox = document.getElementById('adm-suite-sync-status');
    const errList = document.getElementById('adm-suite-errors-list');
    const s = ensureSuite();
    const st = getStateRef() || {};
    if (!s) return;

    if (syncBox) {
      const cfg = (st.settings && st.settings.cloud) || {};
      const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
      const users = Array.isArray(st.users) ? st.users : [];
      const pendingUsers = users.filter(u => !u.syncedToSupabase).length;
      syncBox.innerHTML = [
        `<div class="p-2.5 rounded-xl border ${online ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}">
          <p class="text-[10px] font-bold uppercase text-slate-500">Conexión</p>
          <p class="text-xs font-extrabold ${online ? 'text-emerald-800' : 'text-amber-800'}">${online ? 'En línea' : 'Sin internet (Offline)'}</p>
        </div>`,
        `<div class="p-2.5 rounded-xl border bg-slate-50 border-slate-200">
          <p class="text-[10px] font-bold uppercase text-slate-500">Última Sync</p>
          <p class="text-[11px] font-bold text-slate-800 truncate">${esc(cfg.lastSync || 'Sin sincronizar')}</p>
        </div>`,
        `<div class="p-2.5 rounded-xl border ${cfg.pendingCount > 0 ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}">
          <p class="text-[10px] font-bold uppercase text-slate-500">Cola pendiente</p>
          <p class="text-xs font-extrabold text-slate-900">${cfg.pendingCount || 0} mov. / ${pendingUsers} usr.</p>
        </div>`,
        `<div class="p-2.5 rounded-xl border ${s.errorLog.length > 0 ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'}">
          <p class="text-[10px] font-bold uppercase text-slate-500">Errores registrados</p>
          <p class="text-xs font-extrabold text-slate-900">${s.errorLog.length}</p>
        </div>`
      ].join('');
    }

    if (errList) {
      if (!s.errorLog.length) {
        errList.innerHTML = '<p class="text-[11px] text-emerald-700 font-semibold text-center py-3">✅ Sin errores registrados en esta sesión.</p>';
      } else {
        errList.innerHTML = s.errorLog.map(e => `
          <div class="py-1.5 border-b border-slate-100 text-[11px]">
            <div class="flex justify-between gap-2">
              <span class="font-mono font-bold text-rose-700">${esc(e.origen)}</span>
              <span class="text-[10px] text-slate-400 shrink-0">${esc(e.fecha)}</span>
            </div>
            <p class="text-slate-700 break-words">${esc(e.mensaje)}</p>
          </div>
        `).join('');
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3) Render: Control de Sesiones y Seguridad
  // -------------------------------------------------------------------------
  function renderSecurity() {
    const sessBox = document.getElementById('adm-suite-sessions-list');
    const logBox = document.getElementById('adm-suite-security-log');
    const s = ensureSuite();
    const st = getStateRef() || {};
    if (!s) return;

    if (sessBox) {
      const users = Array.isArray(st.users) ? st.users : [];
      if (!users.length) {
        sessBox.innerHTML = '<p class="text-[11px] text-slate-400 py-2">No hay usuarios registrados.</p>';
      } else {
        sessBox.innerHTML = users.map(u => {
          const uname = u.username || u.name || '—';
          const isSusp = !!u.suspended;
          return `
            <div class="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-slate-100 text-[11px]">
              <div class="min-w-0">
                <p class="font-bold text-slate-900 truncate">${esc(uname)} <span class="font-normal text-slate-500">(${esc(u.businessName || u.bizName || 'Sin negocio')})</span></p>
                <p class="text-[10px] ${isSusp ? 'text-rose-600 font-bold' : 'text-emerald-700 font-semibold'}">${isSusp ? 'Suspendido' : 'Activo'}${u.forceLogoutAt ? ' • Cierre forzado solicitado' : ''}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-sec-logout="${esc(uname)}" class="adm-sec-logout px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-[10px] font-bold cursor-pointer">Cerrar sesión</button>
                <button type="button" data-sec-toggle="${esc(uname)}" class="adm-sec-toggle px-2 py-1 ${isSusp ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900' : 'bg-rose-100 hover:bg-rose-200 text-rose-900'} rounded-lg text-[10px] font-bold cursor-pointer">${isSusp ? 'Reactivar' : 'Suspender'}</button>
              </div>
            </div>`;
        }).join('');

        sessBox.querySelectorAll('.adm-sec-logout').forEach(btn => {
          btn.addEventListener('click', () => {
            const un = btn.dataset.secLogout;
            const u = (st.users || []).find(x => (x.username || x.name) === un);
            if (!u) return;
            u.forceLogoutAt = new Date().toISOString();
            try {
              const cur = JSON.parse(localStorage.getItem('ctk_active_session_v1') || 'null');
              if (cur && (cur.username === un || cur.name === un)) {
                localStorage.removeItem('ctk_active_session_v1');
              }
            } catch (_) {}
            window.ctkRecordSecurityEvent(un, 'cierre_remoto', 'Cierre de sesión forzado por Administrador');
            persist();
            renderSecurity();
            toast(`Cierre de sesión aplicado a ${un}`);
          });
        });

        sessBox.querySelectorAll('.adm-sec-toggle').forEach(btn => {
          btn.addEventListener('click', () => {
            const un = btn.dataset.secToggle;
            const u = (st.users || []).find(x => (x.username || x.name) === un);
            if (!u) return;
            u.suspended = !u.suspended;
            window.ctkRecordSecurityEvent(un, u.suspended ? 'suspension' : 'reactivacion', u.suspended ? 'Usuario suspendido por Admin' : 'Usuario reactivado por Admin');
            persist();
            renderSecurity();
            if (typeof renderAdmin === 'function') renderAdmin();
            toast(`${un} ${u.suspended ? 'suspendido' : 'reactivado'}`);
          });
        });
      }
    }

    if (logBox) {
      if (!s.securityLog.length) {
        logBox.innerHTML = '<p class="text-[11px] text-slate-400 text-center py-2">Sin eventos de seguridad todavía.</p>';
      } else {
        logBox.innerHTML = s.securityLog.slice(0, 20).map(ev => `
          <div class="flex justify-between gap-2 py-1 border-b border-slate-100 text-[10px]">
            <div><strong class="text-slate-800">${esc(ev.usuario)}</strong> — <span class="text-slate-600">${esc(ev.detalle || ev.tipo)}</span></div>
            <span class="text-slate-400 shrink-0">${esc(ev.fecha)}</span>
          </div>
        `).join('');
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4) Render: Changelog / Notas de Versión
  // -------------------------------------------------------------------------
  function renderChangelog() {
    const list = document.getElementById('adm-suite-changelog-list');
    const s = ensureSuite();
    if (!s || !list) return;
    if (!s.changelog.length) {
      list.innerHTML = '<p class="text-[11px] text-slate-400 py-2">Sin notas de versión aún.</p>';
      return;
    }
    list.innerHTML = s.changelog.map(c => `
      <div class="p-2.5 bg-white border border-slate-200 rounded-xl space-y-1 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-extrabold font-mono">${esc(c.version)}</span>
            <strong class="text-slate-800">${esc(c.title)}</strong>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-[10px] text-slate-400">${esc(c.date)}</span>
            <button type="button" data-chg-del="${esc(c.id)}" class="adm-chg-del text-[10px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer">Quitar</button>
          </div>
        </div>
        <p class="text-[11px] text-slate-600 whitespace-pre-line">${esc(c.notes)}</p>
      </div>
    `).join('');

    list.querySelectorAll('.adm-chg-del').forEach(btn => {
      btn.addEventListener('click', () => {
        s.changelog = s.changelog.filter(x => x.id !== btn.dataset.chgDel);
        persist();
        renderChangelog();
      });
    });
  }

  // -------------------------------------------------------------------------
  // 5) Render: Pagos de Licencias
  // -------------------------------------------------------------------------
  function renderPayments() {
    const list = document.getElementById('adm-suite-payments-list');
    const kpi = document.getElementById('adm-suite-payments-kpi');
    const s = ensureSuite();
    if (!s || !list) return;

    const ym = new Date().toISOString().slice(0, 7);
    const monthTotal = s.payments
      .filter(p => String(p.fecha || '').startsWith(ym))
      .reduce((a, p) => a + (Number(p.montoUsd) || 0), 0);
    const allTotal = s.payments.reduce((a, p) => a + (Number(p.montoUsd) || 0), 0);
    if (kpi) kpi.textContent = `Mes actual: $${monthTotal.toFixed(2)} • Total: $${allTotal.toFixed(2)}`;

    if (!s.payments.length) {
      list.innerHTML = '<p class="text-[11px] text-slate-400 text-center py-2">Sin pagos registrados todavía.</p>';
      return;
    }
    list.innerHTML = s.payments.map(p => `
      <div class="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-slate-100 text-[11px]">
        <div>
          <strong class="text-slate-900">${esc(p.negocio)}</strong>
          <span class="text-slate-500"> • ${esc(p.plan)} • ${esc(p.metodo)}</span>
          <p class="text-[10px] text-slate-400">Pagado: ${esc(p.fecha)}${p.vence ? ' • Próximo cobro: ' + esc(p.vence) : ''}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="font-extrabold text-emerald-700">$${Number(p.montoUsd || 0).toFixed(2)}</span>
          <button type="button" data-pay-del="${esc(p.id)}" class="adm-pay-del text-[10px] font-bold text-rose-600 cursor-pointer">×</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.adm-pay-del').forEach(btn => {
      btn.addEventListener('click', () => {
        s.payments = s.payments.filter(x => x.id !== btn.dataset.payDel);
        persist();
        renderPayments();
      });
    });
  }

  // -------------------------------------------------------------------------
  // 6) Render: Tasa BCV y Reglas Fiscales Globales
  // -------------------------------------------------------------------------
  function fillFiscalUI() {
    const s = ensureSuite();
    if (!s) return;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal('adm-suite-rate-bs', s.globalFiscal.rateBs || '');
    setVal('adm-suite-iva-pct', s.globalFiscal.ivaPct ?? 16);
    setVal('adm-suite-igtf-pct', s.globalFiscal.igtfPct ?? 3);
  }

  function renderAllSuite() {
    renderTickets();
    renderMonitor();
    renderSecurity();
    renderChangelog();
    renderPayments();
    fillFiscalUI();
  }


  // -------------------------------------------------------------------------
  // 7) Modal de Tickets de Soporte para Vendedor (crear) y Supervisor (gestionar)
  // -------------------------------------------------------------------------
  function isSupOrAdmSession() {
    try {
      if (typeof adminUnlocked !== 'undefined' && adminUnlocked) return true;
      if (typeof activeSessionUser !== 'undefined' && activeSessionUser) {
        const r = String(activeSessionUser.role || '').toLowerCase();
        return r.includes('supervisor') || r.includes('admin');
      }
    } catch (_) {}
    return false;
  }

  function renderSupTicketsModal() {
    const list = document.getElementById('sup-tk-list');
    const countEl = document.getElementById('sup-tk-count');
    const subEl = document.getElementById('sup-tk-role-subtitle');
    const s = ensureSuite();
    if (!s || !list) return;

    const canManage = isSupOrAdmSession();
    if (subEl) {
      subEl.textContent = canManage
        ? 'Vista Supervisor/Admin: revisa y actualiza el estado de los tickets'
        : 'Crea un ticket para que el Supervisor y soporte te ayuden';
    }

    const tickets = s.tickets || [];
    if (countEl) countEl.textContent = `${tickets.length} ticket(s)`;

    if (!tickets.length) {
      list.innerHTML = '<p class="text-[11px] text-slate-400 text-center py-4">No hay tickets todavía. Crea uno arriba si necesitas ayuda.</p>';
      return;
    }

    const pillCls = {
      pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
      revision: 'bg-blue-100 text-blue-800 border-blue-200',
      resuelto: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    };

    list.innerHTML = tickets.map(t => `
      <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-[11px]">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <div class="flex items-center gap-1.5">
            <span class="font-mono font-extrabold text-slate-900">${esc(t.id)}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${pillCls[t.estado] || pillCls.pendiente}">${esc(String(t.estado || 'pendiente').toUpperCase())}</span>
          </div>
          <span class="text-[10px] text-slate-400">${esc(t.fecha)}</span>
        </div>
        <p class="text-slate-800 font-medium">${esc(t.mensaje)}</p>
        <p class="text-[10px] text-slate-500">Por: <strong>${esc(t.nombre)}</strong>${t.contacto ? ' • ' + esc(t.contacto) : ''}</p>
        ${t.nota ? `<p class="text-[10px] bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-700"><strong>Respuesta:</strong> ${esc(t.nota)}</p>` : ''}
        ${canManage ? `
          <div class="flex flex-wrap items-center gap-1.5 pt-1">
            <select data-sup-tk-status="${esc(t.id)}" class="sup-tk-status px-2 py-0.5 border border-slate-200 rounded-lg text-[10px] font-bold bg-white">
              <option value="pendiente" ${t.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="revision" ${t.estado === 'revision' ? 'selected' : ''}>En revisión</option>
              <option value="resuelto" ${t.estado === 'resuelto' ? 'selected' : ''}>Resuelto</option>
            </select>
            <button type="button" data-sup-tk-note="${esc(t.id)}" class="sup-tk-note px-2 py-0.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg text-[10px] font-bold cursor-pointer">Responder/Nota</button>
          </div>` : ''}
      </div>
    `).join('');

    if (canManage) {
      list.querySelectorAll('.sup-tk-status').forEach(sel => {
        sel.addEventListener('change', () => {
          const tk = s.tickets.find(x => x.id === sel.dataset.supTkStatus);
          if (!tk) return;
          tk.estado = sel.value;
          tk.updatedAt = new Date().toISOString();
          persist();
          renderSupTicketsModal();
          renderTickets();
          if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
          toast(`Ticket ${tk.id} marcado como ${tk.estado}`);
        });
      });
      list.querySelectorAll('.sup-tk-note').forEach(btn => {
        btn.addEventListener('click', () => {
          const tk = s.tickets.find(x => x.id === btn.dataset.supTkNote);
          if (!tk) return;
          const n = prompt(`Nota / respuesta para ${tk.id}:`, tk.nota || '');
          if (n === null) return;
          tk.nota = n.trim();
          tk.updatedAt = new Date().toISOString();
          persist();
          renderSupTicketsModal();
          renderTickets();
          if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
        });
      });
    }
  }

  window.ctkRenderSupTicketsList = renderSupTicketsModal;
  window.openSupTicketsModal = function () {
    const m = document.getElementById('modal-sup-tickets');
    if (!m) return;
    renderSupTicketsModal();
    m.classList.remove('hidden');
    m.classList.add('flex');
    if (typeof window.ctkSyncTicketsWithSupabase === 'function') window.ctkSyncTicketsWithSupabase();
  };

  window.closeSupTicketsModal = function () {
    const m = document.getElementById('modal-sup-tickets');
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
  };

  function initSuite() {
    ensureSuite();
    renderAllSuite();

    document.getElementById('adm-suite-ticket-filter')?.addEventListener('change', renderTickets);

    document.getElementById('btn-adm-suite-add-ticket')?.addEventListener('click', () => {
      const msg = (document.getElementById('adm-suite-new-ticket-msg')?.value || '').trim();
      const who = (document.getElementById('adm-suite-new-ticket-who')?.value || '').trim() || 'WhatsApp';
      if (!msg) { toast('Escribe el detalle del reporte.', 'warn'); return; }
      window.ctkRecordSupportTicket({ tipo: 'MANUAL / WHATSAPP', nombre: who, mensaje: msg, origen: 'Admin' });
      document.getElementById('adm-suite-new-ticket-msg').value = '';
      document.getElementById('adm-suite-new-ticket-who').value = '';
      toast('Ticket agregado al historial');
    });

    document.getElementById('btn-adm-suite-export-tickets')?.addEventListener('click', () => {
      const s = ensureSuite();
      if (!s || !s.tickets.length) { toast('No hay tickets para exportar.', 'warn'); return; }
      const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = ['Ticket,Estado,Tipo,Nombre,Contacto,Origen,Fecha,Mensaje,Nota'];
      s.tickets.forEach(t => rows.push([t.id, t.estado, t.tipo, t.nombre, t.contacto, t.origen, t.fecha, t.mensaje, t.nota].map(cell).join(',')));
      const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CTK_Tickets_Soporte_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    document.getElementById('btn-adm-suite-refresh-monitor')?.addEventListener('click', () => {
      renderMonitor();
      toast('Monitor actualizado');
    });

    document.getElementById('btn-adm-suite-clear-errors')?.addEventListener('click', () => {
      const s = ensureSuite();
      if (!s) return;
      s.errorLog = [];
      persist();
      renderMonitor();
      toast('Registro de errores limpiado');
    });

    document.getElementById('btn-adm-suite-sync-now')?.addEventListener('click', () => {
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
      else toast('Supabase no disponible en esta vista.', 'warn');
    });

    document.getElementById('btn-adm-suite-clear-sec')?.addEventListener('click', () => {
      const s = ensureSuite();
      if (!s) return;
      s.securityLog = [];
      persist();
      renderSecurity();
      toast('Registro de seguridad limpiado');
    });

    document.getElementById('btn-adm-suite-add-chg')?.addEventListener('click', () => {
      const s = ensureSuite();
      if (!s) return;
      const ver = (document.getElementById('adm-suite-chg-ver')?.value || '').trim() || SUITE_VERSION;
      const title = (document.getElementById('adm-suite-chg-title')?.value || '').trim();
      const notes = (document.getElementById('adm-suite-chg-notes')?.value || '').trim();
      if (!title || !notes) { toast('Escribe título y detalle de la versión.', 'warn'); return; }
      s.changelog.unshift({ id: 'chg-' + Date.now(), version: ver, title, notes, date: new Date().toISOString().slice(0, 10), visible: true });
      persist();
      renderChangelog();
      document.getElementById('adm-suite-chg-title').value = '';
      document.getElementById('adm-suite-chg-notes').value = '';
      toast(`Nota de versión ${ver} publicada`);
    });

    document.getElementById('btn-adm-suite-add-pay')?.addEventListener('click', () => {
      const s = ensureSuite();
      if (!s) return;
      const negocio = (document.getElementById('adm-suite-pay-biz')?.value || '').trim();
      const monto = Number(document.getElementById('adm-suite-pay-amt')?.value) || 0;
      const plan = document.getElementById('adm-suite-pay-plan')?.value || 'Mensual';
      const metodo = document.getElementById('adm-suite-pay-method')?.value || 'Pago Móvil';
      const vence = document.getElementById('adm-suite-pay-due')?.value || '';
      if (!negocio || monto <= 0) { toast('Indica negocio y monto mayor a 0.', 'warn'); return; }
      s.payments.unshift({ id: 'pay-' + Date.now(), negocio, montoUsd: monto, plan, metodo, fecha: new Date().toISOString().slice(0, 10), vence });
      persist();
      renderPayments();
      document.getElementById('adm-suite-pay-biz').value = '';
      document.getElementById('adm-suite-pay-amt').value = '';
      toast(`Pago de $${monto.toFixed(2)} registrado para ${negocio}`);
    });

    document.getElementById('btn-adm-suite-save-fiscal')?.addEventListener('click', () => {
      const s = ensureSuite();
      const st = getStateRef();
      if (!s || !st) return;
      const rateBs = Number(document.getElementById('adm-suite-rate-bs')?.value) || 0;
      const ivaPct = Math.max(0, Math.min(50, Number(document.getElementById('adm-suite-iva-pct')?.value) || 0));
      const igtfPct = Math.max(0, Math.min(20, Number(document.getElementById('adm-suite-igtf-pct')?.value) || 0));
      s.globalFiscal = { rateBs, ivaPct, igtfPct };
      if (rateBs > 0) {
        st.settings.rateBs = rateBs;
      }
      st.settings.ivaPct = ivaPct;
      st.settings.igtfPct = igtfPct;
      persist();
      if (typeof renderPos === 'function') renderPos();
      toast('Tasa BCV y reglas fiscales aplicadas al sistema');
    });

    document.getElementById('btn-sup-tk-create')?.addEventListener('click', () => {
      const msgEl = document.getElementById('sup-tk-msg');
      const cntEl = document.getElementById('sup-tk-contact');
      const msg = (msgEl?.value || '').trim();
      const contacto = (cntEl?.value || '').trim();
      if (!msg) { toast('Escribe el detalle del error o solicitud.', 'warn'); return; }
      let who = 'Usuario';
      try {
        if (typeof activeSessionUser !== 'undefined' && activeSessionUser) who = `${activeSessionUser.name || activeSessionUser.username} (${activeSessionUser.role || 'Usuario'})`;
      } catch (_) {}
      window.ctkRecordSupportTicket({ tipo: 'TICKET INTERNO', nombre: who, contacto, mensaje: msg, origen: 'Menú POS' });
      if (msgEl) msgEl.value = '';
      renderSupTicketsModal();
      toast('Ticket enviado al Supervisor y Administrador');
    });
    window.ctkRenderAdminSuite = renderAllSuite;
    // Sincronizar tickets en segundo plano cada 20s si está en línea
    if (typeof window.ctkSyncTicketsWithSupabase === 'function') {
      setTimeout(() => window.ctkSyncTicketsWithSupabase(), 800);
      setInterval(() => {
        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          window.ctkSyncTicketsWithSupabase();
        }
      }, 20000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initSuite, 150));
  } else {
    setTimeout(initSuite, 150);
  }
})();
