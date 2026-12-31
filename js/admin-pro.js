/* =========================================================================
 * CTK Cobros — Herramientas Exclusivas de Administrador (v10.10.0)
 * Incluye:
 *  - Aviso / Anuncio global visible para todos los usuarios
 *  - Modo mantenimiento (bloquea cajas sin bloquear al Administrador)
 *  - Parámetros globales de negocio (días de prueba, registros abiertos, etc.)
 *  - Buscador en vivo de usuarios + Exportar usuarios (.csv)
 *  - Diagnóstico del sistema en vivo (versión, red, caché SW, almacenamiento)
 *  - Importar respaldo (.json) y limpiar caché Service Worker
 *  - Restablecer diseño/temas por defecto (sin conflictos de color)
 * ========================================================================= */
(function () {
  if (window.__ctkAdminProLoaded) return;
  window.__ctkAdminProLoaded = true;

  const SYS_VERSION = 'v10.10.0';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureAdminCfg() {
    if (!window.state) return null;
    if (!state.settings) state.settings = {};
    if (!state.settings.adminPro) {
      state.settings.adminPro = {
        bannerEnabled: false,
        bannerType: 'info',
        bannerText: '',
        maintenanceEnabled: false,
        maintenanceMsg: 'El sistema está en mantenimiento programado. Volvemos en unos minutos.',
        allowSelfRegister: true,
        defaultTrialDays: 5,
        globalInvoicePrefix: '',
        globalFooterNote: ''
      };
    }
    return state.settings.adminPro;
  }

  function persist() {
    try {
      if (typeof saveState === 'function') saveState();
    } catch (_) {}
  }

  function toast(msg, type) {
    if (typeof showToast === 'function') showToast(msg, type);
  }

  // -------------------------------------------------------------------------
  // 1. Aviso Global (banner superior visible en el POS)
  // -------------------------------------------------------------------------
  function renderGlobalBanner() {
    const cfg = ensureAdminCfg();
    if (!cfg) return;
    let bar = document.getElementById('ctk-global-admin-banner');
    if (!cfg.bannerEnabled || !String(cfg.bannerText || '').trim()) {
      if (bar) bar.remove();
      return;
    }
    const dismissKey = 'ctk_banner_dismissed_' + (cfg.bannerText || '').slice(0, 24);
    try {
      if (sessionStorage.getItem(dismissKey) === '1' && !isAdminTabOpen()) {
        if (bar) bar.remove();
        return;
      }
    } catch (_) {}

    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ctk-global-admin-banner';
      const hdr = document.getElementById('main-header');
      if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr);
      else document.body.prepend(bar);
    }

    const styles = {
      info: 'background:#1e3a8a;color:#dbeafe;border-bottom:1px solid #3b82f6;',
      warn: 'background:#92400e;color:#fef3c7;border-bottom:1px solid #f59e0b;',
      urgent: 'background:#991b1b;color:#fee2e2;border-bottom:1px solid #ef4444;',
      new: 'background:#065f46;color:#d1fae5;border-bottom:1px solid #10b981;'
    };
    const labels = {
      info: 'INFO',
      warn: 'AVISO',
      urgent: 'URGENTE',
      new: 'NOVEDAD'
    };
    const s = styles[cfg.bannerType] || styles.info;
    const lbl = labels[cfg.bannerType] || 'INFO';

    bar.style.cssText = `${s}position:relative;z-index:45;padding:7px 14px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;`;
    bar.innerHTML = `
      <span style="background:rgba(255,255,255,0.2);padding:1px 7px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.04em;">${lbl}</span>
      <span style="font-weight:600;text-align:center;">${esc(cfg.bannerText)}</span>
      <button type="button" id="ctk-banner-close" style="background:transparent;border:none;color:inherit;font-size:16px;font-weight:800;cursor:pointer;line-height:1;padding:0 4px;" aria-label="Cerrar aviso">&times;</button>
    `;
    const btnClose = document.getElementById('ctk-banner-close');
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        try { sessionStorage.setItem(dismissKey, '1'); } catch (_) {}
        bar.remove();
      });
    }
  }

  function isAdminTabOpen() {
    return typeof activeTab !== 'undefined' && activeTab === 'admin';
  }

  // -------------------------------------------------------------------------
  // 2. Modo Mantenimiento (solo bloquea usuarios normales, NO al Admin)
  // -------------------------------------------------------------------------
  function renderMaintenanceOverlay() {
    const cfg = ensureAdminCfg();
    if (!cfg) return;
    let ov = document.getElementById('ctk-maintenance-overlay');
    const isAdminUser =
      (typeof adminUnlocked !== 'undefined' && adminUnlocked) ||
      (window.location.pathname || '').toLowerCase().includes('ctk-ad05') ||
      (window.location.search || '').toLowerCase().includes('ctk-ad05') ||
      (window.location.hash || '').toLowerCase().includes('ctk-ad05');

    if (!cfg.maintenanceEnabled || isAdminUser) {
      if (ov) ov.remove();
      return;
    }

    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ctk-maintenance-overlay';
      ov.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,0.96);color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,sans-serif;';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div style="max-width:420px;width:100%;background:#1e293b;border:1px solid #334155;border-radius:20px;padding:28px;text-align:center;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
        <div style="width:52px;height:52px;border-radius:16px;background:rgba(245,158,11,0.2);color:#fbbf24;display:inline-flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:14px;">🚧</div>
        <h2 style="font-size:20px;font-weight:800;margin:0 0 8px;">Sistema en Mantenimiento</h2>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.5;margin:0 0 18px;">${esc(cfg.maintenanceMsg || 'Volvemos en unos minutos.')}</p>
        <p style="font-size:11px;color:#94a3b8;margin:0;">CTK Cobros • Soporte: ctkcobros.aplicacion@gmail.com</p>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // 3. Diagnóstico en vivo (Storage, SW, red, Supabase, EmailJS)
  // -------------------------------------------------------------------------
  function calcLocalStorageKB() {
    let total = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        const v = localStorage.getItem(k) || '';
        total += (k.length + v.length) * 2;
      }
    } catch (_) {}
    return total / 1024;
  }

  async function renderSystemHealth() {
    const grid = document.getElementById('adm-pro-health-grid');
    if (!grid) return;
    const kb = calcLocalStorageKB();
    const mbText = kb >= 1024 ? (kb / 1024).toFixed(2) + ' MB' : kb.toFixed(1) + ' KB';
    const pct = Math.min(100, Math.round((kb / 5120) * 100));
    const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    let swStatus = 'No activo';
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        swStatus = reg && reg.active ? 'Activo (Offline listo)' : 'Sin registrar';
      }
    } catch (_) {}
    const cloudCfg = (state.settings && state.settings.cloud) || {};
    const supaOk = !!(cloudCfg.url && cloudCfg.anonKey);
    const usersCount = (state.users || []).length;
    const salesCount = (state.sales || []).length;
    const prodCount = (state.products || []).length;
    const pending = cloudCfg.pendingCount || 0;

    const card = (label, val, sub, cls) => `
      <div class="p-2.5 rounded-xl border ${cls || 'bg-slate-50 border-slate-200'}">
        <p class="text-[10px] font-bold uppercase text-slate-500">${esc(label)}</p>
        <p class="text-xs font-extrabold text-slate-900 mt-0.5">${esc(val)}</p>
        ${sub ? `<p class="text-[10px] text-slate-500 mt-0.5">${esc(sub)}</p>` : ''}
      </div>`;

    grid.innerHTML = [
      card('Versión del Sistema', SYS_VERSION, online ? 'En línea' : 'Sin internet', online ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50 border-amber-200'),
      card('Caché Offline (SW)', swStatus, 'Service Worker PWA', swStatus.includes('Activo') ? 'bg-blue-50/60 border-blue-200' : 'bg-slate-50 border-slate-200'),
      card('Almacenamiento Local', `${mbText} / ~5 MB`, `${pct}% ocupado`, pct > 80 ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'),
      card('Nube Supabase', supaOk ? 'Configurada' : 'Sin configurar', `${pending} pend. en cola`, supaOk ? 'bg-emerald-50/60 border-emerald-200' : 'bg-amber-50 border-amber-200'),
      card('Usuarios Registrados', String(usersCount), 'Base de datos local', 'bg-indigo-50/60 border-indigo-200'),
      card('Facturas / Productos', `${salesCount} / ${prodCount}`, 'Negocio activo', 'bg-slate-50 border-slate-200')
    ].join('');
  }

  // -------------------------------------------------------------------------
  // 4. Sincronizar formulario de Admin Pro <-> state.settings.adminPro
  // -------------------------------------------------------------------------
  function fillAdminProUI() {
    const cfg = ensureAdminCfg();
    if (!cfg) return;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };

    setChk('adm-pro-banner-enabled', cfg.bannerEnabled);
    setVal('adm-pro-banner-type', cfg.bannerType || 'info');
    setVal('adm-pro-banner-text', cfg.bannerText || '');
    setChk('adm-pro-maint-enabled', cfg.maintenanceEnabled);
    setVal('adm-pro-maint-msg', cfg.maintenanceMsg || '');
    setChk('adm-pro-allow-reg', cfg.allowSelfRegister !== false);
    setVal('adm-pro-trial-days', String(cfg.defaultTrialDays || 5));
    setVal('adm-pro-inv-prefix', cfg.globalInvoicePrefix || '');
    setVal('adm-pro-footer-note', cfg.globalFooterNote || '');

    renderSystemHealth();
    renderGlobalBanner();
    renderMaintenanceOverlay();
  }

  // -------------------------------------------------------------------------
  // 5. Buscador rápido de usuarios + Exportar CSV
  // -------------------------------------------------------------------------
  function applyUsersSearchFilter() {
    const inp = document.getElementById('adm-users-search');
    const list = document.getElementById('admin-users-list');
    if (!inp || !list) return;
    const q = inp.value.trim().toLowerCase();
    const items = list.children;
    for (let i = 0; i < items.length; i++) {
      const el = items[i];
      if (!q) {
        el.style.display = '';
      } else {
        const txt = (el.textContent || '').toLowerCase();
        el.style.display = txt.includes(q) ? '' : 'none';
      }
    }
  }

  function exportUsersCsv() {
    const users = Array.isArray(state.users) ? state.users : [];
    if (!users.length) {
      toast('No hay usuarios para exportar', 'warn');
      return;
    }
    const headers = ['Usuario', 'Nombre', 'Negocio', 'Correo', 'Rol', 'Plan', 'Estado', 'Vence', 'Creado'];
    const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [headers.join(',')];
    users.forEach((u) => {
      rows.push([
        u.username || '',
        u.name || '',
        u.businessName || u.bizName || '',
        u.email || '',
        u.role || 'user',
        u.plan || u.licenseType || 'prueba',
        u.suspended ? 'Suspendido' : 'Activo',
        u.licenseExpiry || u.trialEnd || '',
        u.createdAt || ''
      ].map(csvCell).join(','));
    });
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CTK_Usuarios_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`Exportados ${users.length} usuarios a CSV`);
  }

  // -------------------------------------------------------------------------
  // 6. Restablecer diseño por defecto (soluciona conflictos entre temas)
  // -------------------------------------------------------------------------
  function resetDefaultThemeDesign() {
    if (!window.state) return;
    state.uiConfig = state.uiConfig || {};
    state.uiConfig.designTheme = 'modern';
    state.uiConfig.themeColor = 'blue';
    state.uiConfig.customColorHex = '#2563eb';
    state.uiConfig.barStyle = 'solid-dark';
    state.uiConfig.menuStyle = 'classic';
    state.uiConfig.pageBg = '';
    state.uiConfig.menuPalette = null;
    document.body.classList.remove(
      'theme-dark', 'theme-wink', 'theme-telegram-dark', 'theme-telegram',
      'theme-emerald', 'theme-amber', 'theme-rose', 'theme-ocean'
    );
    document.body.style.backgroundColor = '';
    document.body.style.background = '';
    persist();
    if (typeof applyAllSystemDesign === 'function') applyAllSystemDesign(true);
    if (typeof applyThemeColor === 'function') applyThemeColor('blue');
    if (typeof renderAdmin === 'function') renderAdmin();
    toast('Diseño y colores restablecidos por defecto');
  }

  // -------------------------------------------------------------------------
  // 7. Importar Respaldo (.json) y limpiar caché Service Worker
  // -------------------------------------------------------------------------
  function bindImportBackup() {
    const fileInput = document.getElementById('adm-pro-import-json-input');
    const btn = document.getElementById('btn-adm-pro-import-json');
    if (!btn || !fileInput) return;
    btn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || '{}'));
          if (!data || typeof data !== 'object' || (!data.users && !data.sales && !data.products && !data.settings)) {
            toast('El archivo JSON no parece un respaldo válido de CTK Cobros.', 'error');
            return;
          }
          if (!confirm('¿Deseas restaurar este respaldo? Los datos actuales locales serán reemplazados por los del archivo (sin sobrescribir contraseñas protegidas).')) {
            return;
          }
          if (Array.isArray(data.products)) state.products = data.products;
          if (Array.isArray(data.sales)) state.sales = data.sales;
          if (Array.isArray(data.categories)) state.categories = data.categories;
          if (Array.isArray(data.clients)) state.clients = data.clients;
          if (data.settings && typeof data.settings === 'object') {
            state.settings = { ...state.settings, ...data.settings };
          }
          if (data.uiConfig && typeof data.uiConfig === 'object') {
            state.uiConfig = { ...state.uiConfig, ...data.uiConfig };
          }
          persist();
          if (typeof applyAllSystemDesign === 'function') applyAllSystemDesign(true);
          if (typeof renderAdmin === 'function') renderAdmin();
          fillAdminProUI();
          toast('Respaldo restaurado correctamente');
        } catch (err) {
          toast('No se pudo leer el JSON: archivo inválido.', 'error');
        } finally {
          fileInput.value = '';
        }
      };
      reader.readAsText(f);
    });
  }

  async function clearSwCacheAndReload() {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      toast('Caché limpiado — recargando la última versión...');
      setTimeout(() => window.location.reload(), 700);
    } catch (_) {
      window.location.reload();
    }
  }

  // -------------------------------------------------------------------------
  // 8. Inicializar listeners
  // -------------------------------------------------------------------------
  function initAdminPro() {
    fillAdminProUI();

    document.getElementById('btn-adm-pro-save-banner')?.addEventListener('click', () => {
      const cfg = ensureAdminCfg();
      cfg.bannerEnabled = !!document.getElementById('adm-pro-banner-enabled')?.checked;
      cfg.bannerType = document.getElementById('adm-pro-banner-type')?.value || 'info';
      cfg.bannerText = (document.getElementById('adm-pro-banner-text')?.value || '').trim();
      persist();
      renderGlobalBanner();
      toast(cfg.bannerEnabled ? 'Aviso global publicado' : 'Aviso global desactivado');
    });

    document.getElementById('btn-adm-pro-save-maint')?.addEventListener('click', () => {
      const cfg = ensureAdminCfg();
      cfg.maintenanceEnabled = !!document.getElementById('adm-pro-maint-enabled')?.checked;
      cfg.maintenanceMsg = (document.getElementById('adm-pro-maint-msg')?.value || '').trim() || 'El sistema está en mantenimiento programado.';
      persist();
      renderMaintenanceOverlay();
      toast(cfg.maintenanceEnabled ? 'Modo mantenimiento activado (Admin sigue activo)' : 'Modo mantenimiento desactivado');
    });

    document.getElementById('btn-adm-pro-save-rules')?.addEventListener('click', () => {
      const cfg = ensureAdminCfg();
      cfg.allowSelfRegister = !!document.getElementById('adm-pro-allow-reg')?.checked;
      const days = Number(document.getElementById('adm-pro-trial-days')?.value) || 5;
      cfg.defaultTrialDays = Math.max(1, Math.min(90, days));
      cfg.globalInvoicePrefix = (document.getElementById('adm-pro-inv-prefix')?.value || '').trim().toUpperCase();
      cfg.globalFooterNote = (document.getElementById('adm-pro-footer-note')?.value || '').trim();
      persist();
      toast('Reglas globales del sistema guardadas');
    });

    document.getElementById('btn-adm-pro-refresh-health')?.addEventListener('click', () => {
      renderSystemHealth();
      toast('Diagnóstico actualizado');
    });

    document.getElementById('btn-adm-pro-clear-cache')?.addEventListener('click', clearSwCacheAndReload);
    document.getElementById('btn-adm-reset-theme')?.addEventListener('click', resetDefaultThemeDesign);
    document.getElementById('btn-adm-export-users-csv')?.addEventListener('click', exportUsersCsv);
    document.getElementById('adm-users-search')?.addEventListener('input', applyUsersSearchFilter);

    bindImportBackup();

    // Exponer helpers globales
    window.ctkRenderGlobalBanner = renderGlobalBanner;
    window.ctkRenderAdminPro = fillAdminProUI;
    window.ctkResetDefaultTheme = resetDefaultThemeDesign;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initAdminPro, 120));
  } else {
    setTimeout(initAdminPro, 120);
  }
})();
