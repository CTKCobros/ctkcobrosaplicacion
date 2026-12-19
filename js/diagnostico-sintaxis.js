// =========================================================================
// MÓDULO INDEPENDIENTE: BOTÓN DE DIAGNÓSTICO DE SINTAXIS Y APARTADOS (v37)
// Se actualiza cada vez que se agrega un nuevo apartado o código al sistema.
// =========================================================================
(function () {
  const DIAG_VERSION = 'v58';

  function ensureDiagnosticModal() {
    if (document.getElementById('modal-diagnostico-sintaxis')) return;
    const modal = document.createElement('div');
    modal.id = 'modal-diagnostico-sintaxis';
    modal.className = 'fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-[95] hidden items-center justify-center p-3 overflow-y-auto';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto">
        <div class="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 class="font-bold text-sm">Diagnóstico Integral del Sistema (${DIAG_VERSION})</h3>
            <p class="text-[11px] text-slate-300">Revisión de código, apartados nuevos, íconos, licencias, PWA y nube</p>
          </div>
          <button id="btn-close-diagnostico" type="button" class="text-slate-300 hover:text-white text-sm font-bold px-2 py-1">✕</button>
        </div>
        <div class="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          <div id="diag-verdict-box" class="p-3.5 rounded-xl border text-xs font-bold"></div>
          <div id="diag-results-list" class="space-y-2 text-xs"></div>
        </div>
        <div class="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button id="btn-rerun-diagnostico" type="button" class="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition">Volver a Analizar</button>
          <button id="btn-ok-diagnostico" type="button" class="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition">Cerrar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => modal.classList.replace('flex', 'hidden');
    document.getElementById('btn-close-diagnostico')?.addEventListener('click', closeModal);
    document.getElementById('btn-ok-diagnostico')?.addEventListener('click', closeModal);
    document.getElementById('btn-rerun-diagnostico')?.addEventListener('click', runSyntaxDiagnostic);
  }

  function injectDiagnosticButton() {
    if (document.getElementById('btn-diagnostico-sintaxis')) return;
    const adminView = document.getElementById('view-admin');
    if (!adminView) return;

    const card = document.createElement('div');
    card.id = 'admin-sec-diagnostico';
    card.className = 'bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm space-y-2';
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-bold text-slate-800 text-sm">Diagnóstico de Código y Apartados (${DIAG_VERSION})</h3>
          <p class="text-[11px] text-slate-500">Revisa archivos JS/CSS, PWA, Supabase, activación rápida de licencias, categorías independientes, íconos y temas.</p>
        </div>
        <button id="btn-diagnostico-sintaxis" type="button" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition">
          Botón de diagnóstico de sintaxis
        </button>
      </div>
    `;
    adminView.prepend(card);
    document.getElementById('btn-diagnostico-sintaxis')?.addEventListener('click', runSyntaxDiagnostic);
  }

  function checkCssBalance(cssText) {
    let depth = 0;
    let inComment = false;
    let inString = null;
    for (let i = 0; i < cssText.length; i++) {
      const ch = cssText[i];
      const next = cssText[i + 1];
      if (inComment) {
        if (ch === '*' && next === '/') { inComment = false; i++; }
        continue;
      }
      if (inString) {
        if (ch === '\\') { i++; continue; }
        if (ch === inString) inString = null;
        continue;
      }
      if (ch === '/' && next === '*') { inComment = true; i++; continue; }
      if (ch === '"' || ch === "'") { inString = ch; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth < 0) return { ok: false, detail: 'Llave de cierre "}" sin apertura en CSS.' };
      }
    }
    if (depth !== 0) return { ok: false, detail: `Faltan ${depth} llave(s) de cierre "}" en CSS.` };
    return { ok: true, detail: 'Llaves y reglas CSS válidas.' };
  }

  async function runSyntaxDiagnostic() {
    ensureDiagnosticModal();
    const modal = document.getElementById('modal-diagnostico-sintaxis');
    const verdictBox = document.getElementById('diag-verdict-box');
    const listBox = document.getElementById('diag-results-list');

    verdictBox.className = 'p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold';
    verdictBox.textContent = 'Analizando código fuente, apartados y módulos...';
    listBox.innerHTML = '';
    modal.classList.replace('hidden', 'flex');

    const checks = [];
    let errors = 0;

    // 1. Estructura crítica del HTML (DOM) — incluye todos los apartados actuales
    const requiredIds = [
      'login-screen', 'form-login', 'form-register', 'reg-country',
      'view-pos', 'view-inventory', 'view-settings', 'view-admin',
      'modal-checkout', 'modal-admin-inspect-user', 'modal-admin-quick-license', 'modal-admin-code-confirm', 'acc-code-input', 'btn-insp-activate-lic', 'cfg-usd-discount-pct', 'btn-cfg-save-usd-disc', 'inv-add-category-card', 'inv-new-cat-name', 'btn-inv-add-cat', 'insp-usd-discount-pct', 'insp-user-sellers-list', 'insp-user-methods-list', 'insp-fiscal-mode', 'btn-insp-save-fiscal', 'btn-back-inspect-user', 'drawer-whatsapp-link', 'drawer-open-supervisor', 'acc-category', 'acc-payment-method', 'acc-cat-summary', 'acc-health-banner', 'acc-method-summary-body', 'btn-acc-mode-out', 'btn-acc-mode-in', 'btn-acc-print', 'ql-plan', 'reg-trial-notice', 'cfg-trial-status-card', 'home-trial-badge-card', 'prof-trial-status-card', 'modal-supervisor-auth', 'modal-license-expired-lock', 'btn-expired-whatsapp', 'btn-header-go-home', 'reg-pair-box', 'reg-pair-user', 'reg-pair-pass',
      'form-admin-quick-license', 'insp-user-cats-list', 'btn-insp-add-cat',
      'admin-app-icons', 'btn-apply-app-icon', 'admin-design-themes', 'admin-users-list',
      'adm-cfg-users-overview', 'login-logo-img', 'header-logo-img', 'drawer-logo-img'
    ];
    const missingIds = requiredIds.filter(id => !document.getElementById(id));
    if (missingIds.length === 0) {
      checks.push({ name: 'index.html (Estructura y Modales)', ok: true, msg: `${requiredIds.length} apartados principales y nuevos modales verificados.` });
    } else {
      errors++;
      checks.push({ name: 'index.html (Estructura y Modales)', ok: false, msg: `Faltan elementos: ${missingIds.join(', ')}` });
    }

    // 2. Hojas de estilo locales (CSS)
    const cssLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map(el => el.getAttribute('href'))
      .filter(href => href && !href.startsWith('http'));

    for (const href of cssLinks) {
      try {
        const res = await fetch(href + '?diag=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const cssText = await res.text();
        const bal = checkCssBalance(cssText);
        if (!bal.ok) errors++;
        checks.push({ name: href, ok: bal.ok, msg: `${bal.detail} (${cssText.length} bytes)` });
      } catch (err) {
        errors++;
        checks.push({ name: href, ok: false, msg: `No se pudo cargar o validar el CSS (${err.message}).` });
      }
    }

    // 3. Todos los scripts locales (.js) con parser JS real
    const jsSrcs = Array.from(document.querySelectorAll('script[src]'))
      .map(el => el.getAttribute('src'))
      .filter(src => src && !src.startsWith('http'));

    for (const src of jsSrcs) {
      try {
        const res = await fetch(src + '?diag=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const jsText = await res.text();
        new Function(jsText);
        checks.push({ name: src, ok: true, msg: `Sintaxis JavaScript correcta (${jsText.length} bytes).` });
      } catch (err) {
        errors++;
        checks.push({ name: src, ok: false, msg: `Error de sintaxis o carga: ${err.message}` });
      }
    }

    // 4. Apartados funcionales nuevos (Licencias rápidas, Categorías por usuario, Pago Móvil, Temas, Íconos)
    const fnChecks = [
      { label: 'Activación Rápida de Licencias (Admin)', ok: typeof openQuickActivateLicenseModal === 'function', okMsg: 'Modal y función activos desde Usuarios Registrados.', errMsg: 'Falta openQuickActivateLicenseModal().' },
      { label: 'Categorías Independientes por Usuario', ok: typeof renderInspectUserCategories === 'function' && typeof activateUserWorkspace === 'function', okMsg: 'Aislamiento por usuario activo (ws.categories).', errMsg: 'Faltan funciones de categorías aisladas.' },
      { label: 'Referencias de Pago Móvil y Transferencias', ok: typeof addPaymentToCheckout === 'function' && typeof updateCheckoutPmRefBox === 'function', okMsg: 'Captura y visualización de Ref: habilitadas.', errMsg: 'Faltan funciones de Pago Móvil.' },
      { label: 'Selector de Íconos del Sistema', ok: typeof applyAppIcon === 'function' && Array.isArray(typeof APP_ICONS_LIST !== 'undefined' ? APP_ICONS_LIST : null), okMsg: `${typeof APP_ICONS_LIST !== 'undefined' ? APP_ICONS_LIST.length : 0} íconos disponibles y sincronizables.`, errMsg: 'Falta applyAppIcon() o APP_ICONS_LIST.' },
      { label: 'Sincronización Supabase (Master + Usuarios)', ok: typeof syncWithSupabaseCloud === 'function' && typeof pushMasterUsersToSupabase === 'function' && typeof pushUserWorkspaceToSupabase === 'function', okMsg: 'Funciones CTK-TIENDA-MASTER y por usuario activas.', errMsg: 'Faltan funciones de sincronización Supabase.' }
    ];
    fnChecks.forEach(fc => {
      if (!fc.ok) errors++;
      checks.push({ name: fc.label, ok: fc.ok, msg: fc.ok ? fc.okMsg : fc.errMsg });
    });

    // 5. Temas de diseño (incluyendo Telegram)
    try {
      const themes = typeof DESIGN_THEMES !== 'undefined' && Array.isArray(DESIGN_THEMES) ? DESIGN_THEMES : [];
      const hasTg = themes.some(t => t.id === 'telegram') && themes.some(t => t.id === 'telegram-dark');
      if (themes.length && hasTg) {
        checks.push({ name: 'Temas de Diseño (incl. Telegram)', ok: true, msg: `${themes.length} temas cargados (Telegram Clásico y Telegram Noche activos).` });
      } else {
        errors++;
        checks.push({ name: 'Temas de Diseño (incl. Telegram)', ok: false, msg: 'Faltan los temas Telegram en DESIGN_THEMES.' });
      }
    } catch (err) {
      errors++;
      checks.push({ name: 'Temas de Diseño', ok: false, msg: err.message });
    }

    // 6. Estado del sistema, licencias, usuarios y región
    try {
      const hasState = typeof state === 'object' && state !== null;
      const ui = hasState && state.uiConfig ? state.uiConfig : null;
      const reg = typeof getActiveRegion === 'function' ? getActiveRegion() : null;
      if (hasState && ui) {
        const usersCount = (state.users || []).length;
        const activeLics = (state.licenses || []).filter(l => l.active).length;
        const wsCount = Object.keys(state.userWorkspaces || {}).length;
        checks.push({
          name: 'Ajustes Visuales (uiConfig)',
          ok: true,
          msg: `Tema: ${ui.designTheme || 'modern'} | Color: ${ui.themeColor || 'blue'} | Ícono: ${ui.appIcon || 'azul-real'}`
        });
        checks.push({
          name: 'Usuarios, Licencias y Espacios',
          ok: true,
          msg: `${usersCount} usuario(s) | ${activeLics} licencia(s) activa(s) | ${wsCount} espacio(s) aislado(s)`
        });
      } else {
        errors++;
        checks.push({ name: 'Estado del Sistema (state)', ok: false, msg: 'No se encontró la configuración del sistema.' });
      }
      if (reg) {
        checks.push({
          name: 'Región y Moneda Activa',
          ok: true,
          msg: `${reg.flag} ${reg.name} (${reg.currencyCode} / ${reg.taxName} ${reg.taxRate}%)`
        });
      }
    } catch (err) {
      errors++;
      checks.push({ name: 'Estado del Sistema', ok: false, msg: err.message });
    }

    // 7. Verificar PWA (manifest.json y sw.js)
    try {
      const mfRes = await fetch('/manifest.json?diag=' + Date.now(), { cache: 'no-store' });
      if (!mfRes.ok) throw new Error(`HTTP ${mfRes.status}`);
      const mf = await mfRes.json();
      const mfOk = Boolean(mf.name && mf.start_url && Array.isArray(mf.icons) && mf.icons.length >= 2);
      if (!mfOk) errors++;
      checks.push({
        name: 'manifest.json (Instalación PWA)',
        ok: mfOk,
        msg: mfOk ? `JSON válido | start_url: "${mf.start_url}" | ${mf.icons.length} íconos configurados.` : 'Faltan campos obligatorios en manifest.json.'
      });
    } catch (err) {
      errors++;
      checks.push({ name: 'manifest.json (Instalación PWA)', ok: false, msg: `Error leyendo manifest.json: ${err.message}` });
    }

    try {
      const swRes = await fetch('/sw.js?diag=' + Date.now(), { cache: 'no-store' });
      if (!swRes.ok) throw new Error(`HTTP ${swRes.status}`);
      const swTxt = await swRes.text();
      const m = swTxt.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
      checks.push({
        name: 'sw.js (Caché Offline y Actualizaciones)',
        ok: true,
        msg: `Activo (${m ? m[1] : 'sin nombre'} • ${swTxt.length} bytes).`
      });
    } catch (err) {
      errors++;
      checks.push({ name: 'sw.js (Caché Offline y Actualizaciones)', ok: false, msg: `No se pudo cargar sw.js: ${err.message}` });
    }

    // 8. Veredicto final
    if (errors === 0) {
      verdictBox.className = 'p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-bold';
      verdictBox.textContent = `✓ SISTEMA APTO PARA EL USO (${DIAG_VERSION}) — ${checks.length} verificaciones aprobadas sin errores.`;
    } else {
      verdictBox.className = 'p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-bold';
      verdictBox.textContent = `✕ SE DETECTARON ${errors} ERROR(ES) (${DIAG_VERSION}) — Revisa los apartados marcados en rojo antes de usar en producción.`;
    }

    listBox.innerHTML = checks.map(c => `
      <div class="p-2.5 rounded-xl border ${c.ok ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-start justify-between gap-2">
        <div>
          <p class="font-bold ${c.ok ? 'text-emerald-900' : 'text-rose-900'}">${c.name}</p>
          <p class="text-[11px] ${c.ok ? 'text-emerald-700' : 'text-rose-700'}">${c.msg}</p>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${c.ok ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}">${c.ok ? 'OK' : 'ERROR'}</span>
      </div>
    `).join('');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectDiagnosticButton);
  } else {
    injectDiagnosticButton();
  }

  window.runSyntaxDiagnostic = runSyntaxDiagnostic;
})();
