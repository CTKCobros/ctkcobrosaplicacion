/* =========================================================================
 * CTK Cobros — Control de Dispositivos y Sesiones Activas (v10.12.0)
 * Limita por defecto cada licencia a 1 PC + 1 Teléfono (configurable).
 * Registra cada equipo en u.activeSessions, actualiza heartbeat cada 30s
 * y permite al Administrador ver, desvincular equipos individuales o
 * liberar todos los cupos de un usuario desde Control de Sesiones.
 * ========================================================================= */
(function () {
  if (window.__ctkDeviceSessionsLoaded) return;
  window.__ctkDeviceSessionsLoaded = true;

  const DEVICE_KEY = 'ctk_device_id_v1';
  const HEARTBEAT_MS = 30000;
  const STALE_MS = 7 * 24 * 60 * 60 * 1000; // 7 días de inactividad = cupo vencido
  const SUPPORT_WA = '584145884114';

  function getStateRef() {
    try {
      if (typeof state !== 'undefined' && state) return state;
    } catch (_) {}
    return window.state || null;
  }

  function getSessionUserRef() {
    try {
      if (typeof activeSessionUser !== 'undefined' && activeSessionUser) return activeSessionUser;
    } catch (_) {}
    return null;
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

  function getOrCreateDeviceId() {
    try {
      let id = localStorage.getItem(DEVICE_KEY);
      if (!id) {
        id = 'DEV-' + Math.random().toString(36).slice(2, 8).toUpperCase() + '-' + Date.now().toString(36).toUpperCase().slice(-4);
        localStorage.setItem(DEVICE_KEY, id);
      }
      return id;
    } catch (_) {
      return 'DEV-TEMP';
    }
  }

  function getDeviceMeta() {
    const ua = navigator.userAgent || '';
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    const type = isMobile ? 'TEL' : 'PC';
    let os = isMobile ? 'Móvil' : 'Escritorio';
    if (/Android/i.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iPhone/iPad';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Mac/i.test(ua)) os = 'Mac';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let browser = 'Navegador';
    if (/Edg\//i.test(ua)) browser = 'Edge';
    else if (/Chrome\//i.test(ua)) browser = 'Chrome';
    else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
    else if (/Firefox\//i.test(ua)) browser = 'Firefox';

    return {
      deviceId: getOrCreateDeviceId(),
      type,
      label: `${type === 'TEL' ? 'Teléfono' : 'PC'} • ${browser} (${os})`
    };
  }

  function ensureLimitsCfg() {
    const st = getStateRef();
    if (!st) return { enabled: true, maxPc: 1, maxMobile: 1 };
    if (!st.settings) st.settings = {};
    if (!st.settings.deviceLimits) {
      st.settings.deviceLimits = {
        enabled: true,
        maxPc: 1,
        maxMobile: 1
      };
    }
    return st.settings.deviceLimits;
  }

  function isAdminSession(usr) {
    if (!usr) return false;
    const role = String(usr.role || '').toLowerCase();
    if (role === 'administrador' || role === 'admin') return true;
    try {
      if (typeof adminUnlocked !== 'undefined' && adminUnlocked) return true;
    } catch (_) {}
    return false;
  }

  function findManagedUser(sessUser) {
    const st = getStateRef();
    if (!st || !Array.isArray(st.users) || !sessUser) return null;
    const uname = String(sessUser.ownerKey || sessUser.username || '').toLowerCase();
    return st.users.find(u => String(u.username || '').toLowerCase() === uname) || null;
  }

  function cleanStaleSessions(u) {
    if (!Array.isArray(u.activeSessions)) u.activeSessions = [];
    const now = Date.now();
    u.activeSessions = u.activeSessions.filter(s => {
      if (!s || !s.deviceId) return false;
      const t = new Date(s.lastSeen || s.startedAt || 0).getTime();
      return !t || (now - t) < STALE_MS;
    });
  }

  function showLimitBlockedOverlay(reason, occupied) {
    let ov = document.getElementById('ctk-device-limit-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ctk-device-limit-overlay';
      ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.96);color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,sans-serif;';
      document.body.appendChild(ov);
    }
    const items = (occupied || []).map(d =>
      `<div style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:8px 10px;font-size:11px;display:flex;justify-content:space-between;gap:8px;">
        <span>${d.type === 'TEL' ? '📱' : '💻'} ${esc(d.label || d.type)}</span>
        <span style="color:#94a3b8;">${esc(d.lastSeenText || '')}</span>
      </div>`
    ).join('');

    ov.innerHTML = `
      <div style="max-width:420px;width:100%;background:#1e293b;border:1px solid #475569;border-radius:20px;padding:24px;text-align:center;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
        <div style="width:48px;height:48px;border-radius:14px;background:rgba(244,63,94,0.2);color:#fb7185;display:inline-flex;align-items:center;justify-content:center;font-size:22px;margin-bottom:10px;">🔒</div>
        <h2 style="font-size:18px;font-weight:800;margin:0 0 6px;">Límite de Dispositivos Alcanzado</h2>
        <p style="font-size:12px;color:#cbd5e1;line-height:1.45;margin:0 0 12px;">${esc(reason)}</p>
        ${items ? `<div style="display:flex;flex-direction:column;gap:6px;text-align:left;margin-bottom:14px;">${items}</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;">
          <a href="https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent('Hola, necesito liberar un dispositivo en mi licencia de CTK Cobros.')}" target="_blank" rel="noopener noreferrer" style="display:block;padding:10px 12px;border-radius:12px;background:#059669;color:#ffffff;font-weight:700;font-size:12px;text-decoration:none;">Pedir liberación por WhatsApp</a>
          <button type="button" id="ctk-dev-limit-logout" style="padding:10px 12px;border-radius:12px;background:#334155;color:#ffffff;border:none;font-weight:700;font-size:12px;cursor:pointer;">Cerrar sesión en este equipo</button>
        </div>
      </div>
    `;
    document.getElementById('ctk-dev-limit-logout')?.addEventListener('click', () => {
      ov.remove();
      try {
        localStorage.removeItem('ctk_active_session_v1');
      } catch (_) {}
      const btnLogout = document.getElementById('btn-logout');
      if (btnLogout) btnLogout.click();
      else window.location.reload();
    });
  }

  function removeLimitOverlay() {
    const ov = document.getElementById('ctk-device-limit-overlay');
    if (ov) ov.remove();
  }

  function pushIfOnline() {
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      if (typeof pushMasterUsersToSupabase === 'function') {
        pushMasterUsersToSupabase().catch(() => {});
      }
    } catch (_) {}
  }

  let lastPushTs = 0;

  function validateAndHeartbeatCurrentDevice(forcePush) {
    const sessUser = getSessionUserRef();
    if (!sessUser || isAdminSession(sessUser)) {
      removeLimitOverlay();
      return;
    }
    const u = findManagedUser(sessUser);
    if (!u) return;

    const limits = ensureLimitsCfg();
    cleanStaleSessions(u);
    const meta = getDeviceMeta();
    const nowIso = new Date().toISOString();
    const nowTxt = new Date().toLocaleString('es-VE', { hour12: true });

    // Si este dispositivo fue revocado por el Administrador, cerrar sesión inmediatamente
    if (Array.isArray(u.revokedDevices) && u.revokedDevices.includes(meta.deviceId)) {
      showLimitBlockedOverlay('El Administrador desvinculó o cerró la sesión en este dispositivo.', u.activeSessions);
      return;
    }

    const existing = u.activeSessions.find(s => s.deviceId === meta.deviceId);
    if (limits.enabled && !existing) {
      const otherSameType = u.activeSessions.filter(s => s.type === meta.type && s.deviceId !== meta.deviceId);
      const maxPc = Math.max(1, Number((u.maxPc ?? limits.maxPc) || 1));
      const maxMob = Math.max(1, Number((u.maxMobile ?? limits.maxMobile) || 1));
      const maxAllowed = meta.type === 'TEL' ? maxMob : maxPc;
      if (otherSameType.length >= maxAllowed) {
        const tipoLbl = meta.type === 'TEL' ? 'teléfono(s)' : 'computadora(s)';
        showLimitBlockedOverlay(
          `Tu licencia permite máximo ${maxPc} PC y ${maxMob} teléfono(s). Ya tienes el cupo lleno de ${tipoLbl}. Cierra sesión en otro equipo o contacta a soporte.`,
          u.activeSessions
        );
        return;
      }
    }

    removeLimitOverlay();
    if (existing) {
      existing.lastSeen = nowIso;
      existing.lastSeenText = nowTxt;
      existing.label = meta.label;
      existing.type = meta.type;
    } else {
      u.activeSessions.push({
        deviceId: meta.deviceId,
        type: meta.type,
        label: meta.label,
        startedAt: nowIso,
        lastSeen: nowIso,
        lastSeenText: nowTxt
      });
      if (typeof window.ctkRecordSecurityEvent === 'function') {
        window.ctkRecordSecurityEvent(u.username || u.name, 'nuevo_dispositivo', `Sesión abierta en ${meta.label}`);
      }
      persist();
      pushIfOnline();
      lastPushTs = Date.now();
      return;
    }

    persist();
    if (forcePush || (Date.now() - lastPushTs) >= HEARTBEAT_MS) {
      lastPushTs = Date.now();
      pushIfOnline();
    }
  }

  // Liberar el cupo al cerrar sesión normalmente
  function releaseCurrentDeviceSlot() {
    const sessUser = getSessionUserRef();
    if (!sessUser) return;
    const u = findManagedUser(sessUser);
    if (!u || !Array.isArray(u.activeSessions)) return;
    const id = getOrCreateDeviceId();
    u.activeSessions = u.activeSessions.filter(s => s.deviceId !== id);
    persist();
    pushIfOnline();
  }

  // -------------------------------------------------------------------------
  // Render dentro de Administrador: Límites + Dispositivos conectados
  // -------------------------------------------------------------------------
  function renderDeviceSessionsAdmin() {
    const box = document.getElementById('adm-devices-list');
    const limits = ensureLimitsCfg();
    const chk = document.getElementById('adm-dev-limit-enabled');
    const inpPc = document.getElementById('adm-dev-max-pc');
    const inpMob = document.getElementById('adm-dev-max-mob');
    if (chk) chk.checked = !!limits.enabled;
    if (inpPc) inpPc.value = String(limits.maxPc || 1);
    if (inpMob) inpMob.value = String(limits.maxMobile || 1);
    if (!box) return;

    const st = getStateRef() || {};
    const users = Array.isArray(st.users) ? st.users : [];
    if (!users.length) {
      box.innerHTML = '<p class="text-[11px] text-slate-400 py-2">Sin usuarios registrados.</p>';
      return;
    }

    box.innerHTML = users.map(u => {
      cleanStaleSessions(u);
      const uname = u.username || u.name || '—';
      const sessions = u.activeSessions || [];
      const pcCount = sessions.filter(s => s.type === 'PC').length;
      const mobCount = sessions.filter(s => s.type === 'TEL').length;
      const maxPc = Number((u.maxPc ?? limits.maxPc) || 1);
      const maxMob = Number((u.maxMobile ?? limits.maxMobile) || 1);

      const devRows = sessions.length === 0
        ? '<p class="text-[10px] text-slate-400 italic">Sin dispositivos activos registrados.</p>'
        : sessions.map(s => `
            <div class="flex flex-wrap items-center justify-between gap-2 py-1 px-2 rounded-lg bg-slate-50 border border-slate-200 text-[10px]">
              <div>
                <span class="font-bold text-slate-800">${s.type === 'TEL' ? '📱' : '💻'} ${esc(s.label || s.type)}</span>
                <span class="text-slate-500"> • ${esc(s.lastSeenText || s.lastSeen || '')}</span>
              </div>
              <button type="button" data-dev-user="${esc(uname)}" data-dev-id="${esc(s.deviceId)}" class="adm-dev-kick px-2 py-0.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded font-bold cursor-pointer">Desvincular</button>
            </div>`).join('');

      return `
        <div class="p-2.5 bg-white border border-slate-200 rounded-xl space-y-1.5 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong class="text-slate-900">${esc(uname)}</strong>
              <span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${(pcCount > maxPc || mobCount > maxMob) ? 'bg-rose-100 text-rose-800' : 'bg-blue-50 text-blue-800'}">💻 ${pcCount}/${maxPc} PC • 📱 ${mobCount}/${maxMob} Tel.</span>
            </div>
            <button type="button" data-dev-clear-user="${esc(uname)}" class="adm-dev-clear-all px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-[10px] font-bold cursor-pointer">Liberar todos</button>
          </div>
          <div class="space-y-1">${devRows}</div>
        </div>`;
    }).join('');

    box.querySelectorAll('.adm-dev-kick').forEach(btn => {
      btn.addEventListener('click', () => {
        const un = btn.dataset.devUser;
        const devId = btn.dataset.devId;
        const u = (st.users || []).find(x => (x.username || x.name) === un);
        if (!u) return;
        u.activeSessions = (u.activeSessions || []).filter(s => s.deviceId !== devId);
        if (!Array.isArray(u.revokedDevices)) u.revokedDevices = [];
        if (!u.revokedDevices.includes(devId)) u.revokedDevices.push(devId);
        if (typeof window.ctkRecordSecurityEvent === 'function') {
          window.ctkRecordSecurityEvent(un, 'desvincular_equipo', `Dispositivo ${devId} desvinculado por Admin`);
        }
        persist();
        pushIfOnline();
        renderDeviceSessionsAdmin();
        toast(`Equipo desvinculado de ${un}`);
      });
    });

    box.querySelectorAll('.adm-dev-clear-all').forEach(btn => {
      btn.addEventListener('click', () => {
        const un = btn.dataset.devClearUser;
        const u = (st.users || []).find(x => (x.username || x.name) === un);
        if (!u) return;
        u.activeSessions = [];
        u.revokedDevices = [];
        if (typeof window.ctkRecordSecurityEvent === 'function') {
          window.ctkRecordSecurityEvent(un, 'liberar_cupos', 'Todos los dispositivos liberados por Admin');
        }
        persist();
        pushIfOnline();
        renderDeviceSessionsAdmin();
        toast(`Cupos liberados para ${un}`);
      });
    });
  }

  function initDeviceSessions() {
    document.getElementById('btn-adm-dev-save-limits')?.addEventListener('click', () => {
      const limits = ensureLimitsCfg();
      limits.enabled = !!document.getElementById('adm-dev-limit-enabled')?.checked;
      limits.maxPc = Math.max(1, Math.min(20, Number(document.getElementById('adm-dev-max-pc')?.value) || 1));
      limits.maxMobile = Math.max(1, Math.min(20, Number(document.getElementById('adm-dev-max-mob')?.value) || 1));
      persist();
      pushIfOnline();
      renderDeviceSessionsAdmin();
      toast(`Límite guardado: ${limits.maxPc} PC + ${limits.maxMobile} Teléfono(s)`);
    });

    document.getElementById('btn-logout')?.addEventListener('click', releaseCurrentDeviceSlot);

    renderDeviceSessionsAdmin();
    validateAndHeartbeatCurrentDevice(false);
    setInterval(() => validateAndHeartbeatCurrentDevice(false), 3000);
    window.ctkRenderDeviceSessions = renderDeviceSessionsAdmin;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initDeviceSessions, 220));
  } else {
    setTimeout(initDeviceSessions, 220);
  }
})();
