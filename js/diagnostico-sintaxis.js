// =========================================================================
// MÓDULO INDEPENDIENTE: DIAGNÓSTICO COMPLETO DEL SISTEMA (v64)
// Verifica código (JS/CSS), estructura HTML y orden respecto a <script>,
// errores en tiempo de ejecución, Supabase en vivo, Excel, Supervisor,
// Licencia vencida, Productos unificado, PWA y Caché.
// =========================================================================
(function () {
  const DIAG_VERSION = 'v10.0.1';
  const runtimeErrors = [];

  window.addEventListener('error', (ev) => {
    const msg = ev && ev.message ? `${ev.message}${ev.filename ? ' (' + String(ev.filename).split('/').pop() + ':' + (ev.lineno || 0) + ')' : ''}` : 'Error JS desconocido';
    runtimeErrors.push({ type: 'error', msg, time: new Date().toLocaleTimeString() });
    if (runtimeErrors.length > 20) runtimeErrors.shift();
  });

  window.addEventListener('unhandledrejection', (ev) => {
    const reason = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Promesa rechazada sin capturar';
    runtimeErrors.push({ type: 'promise', msg: reason, time: new Date().toLocaleTimeString() });
    if (runtimeErrors.length > 20) runtimeErrors.shift();
  });

  function ensureDiagnosticModal() {
    if (document.getElementById('modal-diagnostico-sintaxis')) return;
    const modal = document.createElement('div');
    modal.id = 'modal-diagnostico-sintaxis';
    modal.className = 'fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-[9995] hidden items-center justify-center p-3 overflow-y-auto';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto">
        <div class="p-4 bg-slate-900 text-white flex items-center justify-between gap-2">
          <div>
            <h3 class="font-bold text-sm">Diagnóstico Completo del Sistema (${DIAG_VERSION})</h3>
            <p class="text-[11px] text-slate-300">Revisión integral: código, orden HTML, botones, errores en vivo, Excel, Supervisor, licencias, Supabase y PWA</p>
          </div>
          <button id="btn-close-diagnostico" type="button" class="text-slate-300 hover:text-white text-sm font-bold px-2 py-1">✕</button>
        </div>
        <div class="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
          <div id="diag-verdict-box" class="p-3.5 rounded-xl border text-xs font-bold"></div>
          <div id="diag-summary-pills" class="flex flex-wrap gap-2 text-[11px] font-bold"></div>
          <div id="diag-results-list" class="space-y-2 text-xs"></div>
        </div>
        <div class="p-3 pb-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-end gap-1.5">
          <button id="btn-copy-diagnostico" type="button" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl transition">Copiar Reporte</button>
          <button id="btn-rerun-diagnostico" type="button" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-xl transition">Volver a Analizar</button>
          <button id="btn-ok-diagnostico" type="button" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold rounded-xl transition">Cerrar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => modal.classList.replace('flex', 'hidden');
    document.getElementById('btn-close-diagnostico')?.addEventListener('click', closeModal);
    document.getElementById('btn-ok-diagnostico')?.addEventListener('click', closeModal);
    document.getElementById('btn-rerun-diagnostico')?.addEventListener('click', runSyntaxDiagnostic);
    document.getElementById('btn-copy-diagnostico')?.addEventListener('click', () => {
      const report = window.__lastDiagReportText || 'Sin reporte todavía.';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report)
          .then(() => { if (typeof showToast === 'function') showToast('Reporte de diagnóstico copiado'); })
          .catch(() => { if (typeof showToast === 'function') showToast('No se pudo copiar automáticamente', 'warn'); });
      }
    });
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
          <h3 class="font-bold text-slate-800 text-sm">Diagnóstico Completo del Sistema (${DIAG_VERSION})</h3>
          <p class="text-[11px] text-slate-500">Audita JS/CSS, orden HTML vs scripts, IDs duplicados, botones, errores en vivo, Supabase, Excel, Supervisor, licencias y PWA.</p>
        </div>
        <button id="btn-diagnostico-sintaxis" type="button" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition">
          Ejecutar Diagnóstico Completo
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

  function escHtml(v) {
    return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  async function runSyntaxDiagnostic() {
    ensureDiagnosticModal();
    const modal = document.getElementById('modal-diagnostico-sintaxis');
    const verdictBox = document.getElementById('diag-verdict-box');
    const pillsBox = document.getElementById('diag-summary-pills');
    const listBox = document.getElementById('diag-results-list');

    verdictBox.className = 'p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold';
    verdictBox.textContent = 'Ejecutando auditoría completa del sistema...';
    pillsBox.innerHTML = '';
    listBox.innerHTML = '';
    modal.classList.replace('hidden', 'flex');

    const checks = [];
    let errors = 0;
    let warns = 0;

    const addCheck = (name, status, msg) => {
      // status: 'ok' | 'warn' | 'err'
      if (status === 'err') errors++;
      if (status === 'warn') warns++;
      checks.push({ name, ok: status === 'ok', status, msg });
    };

    // 1. Estructura crítica del HTML (DOM)
    const requiredIds = [
      'login-screen', 'form-login', 'form-register', 'reg-country',
      'view-pos', 'view-inventory', 'view-settings', 'view-admin', 'view-home',
      'modal-checkout', 'modal-admin-inspect-user', 'modal-admin-quick-license', 'modal-admin-code-confirm',
      'acc-code-input', 'btn-insp-activate-lic', 'cfg-usd-discount-pct', 'btn-cfg-save-usd-disc',
      'inv-add-category-card', 'inv-new-cat-name', 'btn-inv-add-cat',
      'inv-quick-add-btn', 'inv-quick-edit-btn', 'btn-inv-excel-template', 'btn-inv-excel-export-all',
      'insp-usd-discount-pct', 'insp-user-sellers-list', 'insp-user-methods-list', 'insp-fiscal-mode',
      'btn-insp-save-fiscal', 'btn-back-inspect-user', 'drawer-whatsapp-link',
      'acc-category', 'acc-payment-method', 'acc-cat-summary', 'acc-health-banner', 'acc-method-summary-body',
      'btn-acc-mode-out', 'btn-acc-mode-in', 'btn-acc-print', 'ql-plan',
      'reg-trial-notice', 'cfg-trial-status-card', 'home-trial-badge-card', 'prof-trial-status-card',
      'modal-supervisor-auth', 'supervisor-active-banner', 'btn-supervisor-lock',
      'modal-license-expired-lock', 'btn-expired-whatsapp', 'btn-expired-open-activate', 'btn-expired-logout',
      'btn-header-go-home', 'reg-pair-box', 'reg-pair-user', 'reg-pair-pass',
      'form-admin-quick-license', 'insp-user-cats-list', 'btn-insp-add-cat',
      'admin-app-icons', 'btn-apply-app-icon', 'admin-design-themes', 'admin-users-list',
      'adm-cfg-users-overview', 'login-logo-img', 'header-logo-img', 'drawer-logo-img', 'btn-logout'
    ];
    const missingIds = requiredIds.filter(id => !document.getElementById(id));
    if (missingIds.length === 0) {
      addCheck('index.html (Estructura y Modales)', 'ok', `${requiredIds.length} elementos críticos verificados.`);
    } else {
      addCheck('index.html (Estructura y Modales)', 'err', `Faltan elementos: ${missingIds.join(', ')}`);
    }

    // 2. IDs duplicados en el DOM (causan fallos silenciosos en getElementById)
    const idCounts = new Map();
    document.querySelectorAll('[id]').forEach(el => {
      const id = el.id;
      idCounts.set(id, (idCounts.get(id) || 0) + 1);
    });
    const dupIds = Array.from(idCounts.entries()).filter(([, c]) => c > 1).map(([id, c]) => `${id} (×${c})`);
    if (dupIds.length === 0) {
      addCheck('Unicidad de IDs en HTML', 'ok', `${idCounts.size} IDs únicos sin duplicados.`);
    } else {
      addCheck('Unicidad de IDs en HTML', 'err', `IDs duplicados detectados: ${dupIds.join(', ')}`);
    }

    // 3. Orden de HTML vs etiquetas <script> (detecta modales puestos debajo de app.js como en v63!)
    try {
      const idxRes = await fetch('/index.html?diag=' + Date.now(), { cache: 'no-store' });
      if (!idxRes.ok) throw new Error(`HTTP ${idxRes.status}`);
      const rawHtml = await idxRes.text();
      const firstLocalScriptIdx = rawHtml.search(/<script\s+src=["']js\//i);
      if (firstLocalScriptIdx !== -1) {
        const afterScripts = rawHtml.slice(firstLocalScriptIdx);
        const strayIds = [];
        const re = /<(?:div|section|form|button|a|modal)[^>]*\bid=["']([^"']+)["']/gi;
        let m;
        while ((m = re.exec(afterScripts)) !== null) {
          strayIds.push(m[1]);
        }
        if (strayIds.length === 0) {
          addCheck('Orden HTML vs Scripts', 'ok', 'Ningún modal, sección o botón quedó debajo de los <script>.');
        } else {
          addCheck('Orden HTML vs Scripts', 'err', `Elementos encontrados DESPUÉS de <script src="js/..."> (no existen cuando carga JS): ${strayIds.join(', ')}`);
        }
      } else {
        addCheck('Orden HTML vs Scripts', 'warn', 'No se localizaron etiquetas <script src="js/..."> en index.html.');
      }
    } catch (err) {
      addCheck('Orden HTML vs Scripts', 'warn', `No se pudo leer index.html en vivo (${err.message}).`);
    }

    // 4. Hojas de estilo locales (CSS)
    const cssLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map(el => el.getAttribute('href'))
      .filter(href => href && !href.startsWith('http'));
    for (const href of cssLinks) {
      try {
        const res = await fetch(href + '?diag=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const cssText = await res.text();
        const bal = checkCssBalance(cssText);
        addCheck(`CSS: ${href}`, bal.ok ? 'ok' : 'err', `${bal.detail} (${cssText.length} bytes)`);
      } catch (err) {
        addCheck(`CSS: ${href}`, 'err', `No se pudo cargar CSS (${err.message}).`);
      }
    }

    // 5. Todos los scripts locales (.js) + auditoría de referencias DOM y funciones fantasma
    const jsSrcs = Array.from(document.querySelectorAll('script[src]'))
      .map(el => el.getAttribute('src'))
      .filter(src => src && !src.startsWith('http'));

    const missingListenerTargets = [];
    const badSupaCalls = [];
    const seenDomIds = new Set(Array.from(idCounts.keys()));
    let allJsText = '';

    for (const src of jsSrcs) {
      try {
        const res = await fetch(src + '?diag=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const jsText = await res.text();
        new Function(jsText);
        allJsText += '\n' + jsText;
        addCheck(`JS: ${src}`, 'ok', `Sintaxis válida (${jsText.length} bytes).`);

        // Auditar llamadas a buildSupabaseHeaders (typo de v61), excluyendo este mismo archivo
        if (!src.includes('diagnostico-sintaxis.js') && /buildSupabaseHeaders\s*\(/.test(jsText)) {
          badSupaCalls.push(src);
        }

        // Auditar listeners con getElementById('...').addEventListener
        const reL = /document\.getElementById\(['"]([^'"]+)['"]\)\s*\.addEventListener/g;
        let ml;
        while ((ml = reL.exec(jsText)) !== null) {
          const eid = ml[1];
          if (!seenDomIds.has(eid) && !jsText.includes(`id="${eid}"`) && !jsText.includes(`id='${eid}'`)) {
            missingListenerTargets.push(`${eid} (${src.split('/').pop()})`);
          }
        }
      } catch (err) {
        addCheck(`JS: ${src}`, 'err', `Error de sintaxis o carga: ${err.message}`);
      }
    }

    if (missingListenerTargets.length === 0) {
      addCheck('Integridad de Botones (addEventListener)', 'ok', 'Todos los botones con listener directo existen en el HTML.');
    } else {
      addCheck('Integridad de Botones (addEventListener)', 'err', `Botones faltantes en DOM: ${missingListenerTargets.join(', ')}`);
    }

    if (badSupaCalls.length === 0) {
      addCheck('Referencias de Funciones Supabase', 'ok', 'Sin llamadas rotas a buildSupabaseHeaders().');
    } else {
      addCheck('Referencias de Funciones Supabase', 'err', `Llamada rota detectada en: ${badSupaCalls.join(', ')}`);
    }

    // 6. Errores JavaScript ocurridos en tiempo real durante la sesión
    if (runtimeErrors.length === 0) {
      addCheck('Errores en Tiempo de Ejecución', 'ok', '0 errores JS o promesas rechazadas durante esta sesión.');
    } else {
      const sample = runtimeErrors.slice(-3).map(r => `[${r.time}] ${r.msg}`).join(' | ');
      addCheck('Errores en Tiempo de Ejecución', 'err', `${runtimeErrors.length} error(es) capturados: ${sample}`);
    }

    // 7. Módulos funcionales clave del sistema
    const fnChecks = [
      { label: 'Excel (SheetJS + Plantilla + Exportar)', ok: typeof downloadExcelTemplate === 'function' && typeof downloadWorkbookReliable === 'function' && typeof downloadCsvFallback === 'function' && typeof exportFullInventoryExcel === 'function', okMsg: (typeof XLSX !== 'undefined' ? 'Librería XLSX + descargador Blob + respaldo CSV activos.' : 'Sin CDN XLSX: respaldo CSV compatible con Excel activo.'), errMsg: 'Falta XLSX o funciones de descarga/exportación Excel.' },
      { label: 'Menú Productos Unificado', ok: !document.getElementById('drawer-add-product') && !document.getElementById('drawer-edit-products') && Boolean(document.getElementById('inv-quick-add-btn')) && Boolean(document.getElementById('inv-quick-edit-btn')), okMsg: 'Solo existe un apartado "Productos" con botones Agregar/Editar dentro.', errMsg: 'Aún hay entradas duplicadas o faltan botones rápidos en Productos.' },
      { label: 'Modo Supervisor y Cierre de Sesión', ok: typeof triggerSupervisorGate === 'function' && typeof closeSupervisorSession === 'function' && typeof updateSupervisorBannerUI === 'function', okMsg: 'Acceso y cierre de sesión de Supervisor operativos.', errMsg: 'Faltan funciones de cierre/banner de Supervisor.' },
      { label: 'Bloqueo por Licencia/Prueba Vencida', ok: typeof syncLicenseExpiredLockOverlay === 'function' && typeof openPremiumActivateModal === 'function' && typeof hasActivePremiumLicense === 'function', okMsg: 'Bloqueo total, activación de licencia y cierre de sesión listos.', errMsg: 'Faltan funciones del bloqueo de licencia vencida.' },
      { label: 'Activación Rápida de Licencias (Admin)', ok: typeof openQuickActivateLicenseModal === 'function', okMsg: 'Modal y función activos desde Usuarios Registrados.', errMsg: 'Falta openQuickActivateLicenseModal().' },
      { label: 'Categorías Independientes por Usuario', ok: typeof renderInspectUserCategories === 'function' && typeof activateUserWorkspace === 'function', okMsg: 'Aislamiento por usuario activo (ws.categories).', errMsg: 'Faltan funciones de categorías aisladas.' },
      { label: 'Referencias de Pago Móvil y Transferencias', ok: typeof addPaymentToCheckout === 'function' && typeof updateCheckoutPmRefBox === 'function', okMsg: 'Captura y visualización de Ref: habilitadas.', errMsg: 'Faltan funciones de Pago Móvil.' },
      { label: 'Selector de Íconos del Sistema', ok: typeof applyAppIcon === 'function' && Array.isArray(typeof APP_ICONS_LIST !== 'undefined' ? APP_ICONS_LIST : null), okMsg: `${typeof APP_ICONS_LIST !== 'undefined' ? APP_ICONS_LIST.length : 0} íconos disponibles.`, errMsg: 'Falta applyAppIcon() o APP_ICONS_LIST.' },
      { label: 'Botones de Actualización y Descarga (.exe / .apk)', ok: Boolean(document.getElementById('btn-login-open-updates')) && Boolean(document.getElementById('btn-prof-open-updates')) && Boolean(document.getElementById('modal-app-updates')) && typeof window.openAppUpdatesModal === 'function', okMsg: 'Botones en Login y Perfil + modal GitHub Releases activos (v73).', errMsg: 'Faltan botones o modal de actualización (.exe / .apk).' },
      { label: 'Panel Admin Limpio y Selector Excel por Usuario', ok: Boolean(document.getElementById('admin-excel-user')) && Boolean(document.getElementById('admin-sec-excel')?.contains(document.getElementById('admin-excel-user'))) && !document.getElementById('admin-usd-discount-pct') && !document.getElementById('admin-sellers-list') && !document.getElementById('admin-methods-list'), okMsg: '3 tarjetas duplicadas quitadas y barra de usuarios Excel ubicada solo en Administrador.', errMsg: 'Revisa index.html: faltan cambios de v70 en Admin/Excel.' },
      { label: 'Soporte de Teclado PC y Calculadora', ok: Boolean(window.__ctkKeyboardV68Ready) && Boolean(document.getElementById('modal-calc')) && typeof handleCalcKey === 'function', okMsg: 'Calculadora numérica/teclado PC, atajos F2/F4/F8/Alt y cierre Esc activos.', errMsg: 'Falta inicializar soporte de teclado PC o calculadora.' },
      { label: 'Funciones Supabase (Login + Sync + Master)', ok: typeof syncWithSupabaseCloud === 'function' && typeof pushMasterUsersToSupabase === 'function' && typeof pushUserWorkspaceToSupabase === 'function' && typeof pullLatestAuthFromSupabase === 'function', okMsg: 'Sincronización entre equipos y nube activa.', errMsg: 'Faltan funciones críticas de Supabase.' }
    ];
    fnChecks.forEach(fc => addCheck(fc.label, fc.ok ? 'ok' : 'err', fc.ok ? fc.okMsg : fc.errMsg));

    // 8. Prueba real de conexión a Supabase en vivo (lectura de CTK-TIENDA-MASTER)
    try {
      const cfg = typeof getCloudCfg === 'function' ? getCloudCfg() : null;
      if (cfg && cfg.url && cfg.anonKey && typeof buildSupaHeaders === 'function' && typeof cleanSupaUrl === 'function') {
        const t0 = performance.now();
        const url = `${cleanSupaUrl(cfg.url)}/rest/v1/ctk_sync?store_code=eq.CTK-TIENDA-MASTER&select=store_code,updated_at,payload&limit=1`;
        const res = await fetch(url, { headers: buildSupaHeaders(cleanAsciiInput(cfg.anonKey)) });
        const ms = Math.round(performance.now() - t0);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rows = await res.json();
        const remoteUsers = (rows && rows[0] && rows[0].payload && Array.isArray(rows[0].payload.users)) ? rows[0].payload.users.length : 0;
        const remoteLics = (rows && rows[0] && rows[0].payload && Array.isArray(rows[0].payload.licenses)) ? rows[0].payload.licenses.length : 0;
        addCheck('Conexión Supabase en Vivo', 'ok', `Conectado en ${ms} ms | Nube: ${remoteUsers} usuario(s), ${remoteLics} licencia(s).`);
      } else {
        addCheck('Conexión Supabase en Vivo', 'warn', 'Configuración de Supabase incompleta en este equipo.');
      }
    } catch (err) {
      addCheck('Conexión Supabase en Vivo', 'err', `Sin conexión o error de respuesta: ${err.message}`);
    }

    // 9. Temas de diseño, estado, usuarios y región
    try {
      const themes = typeof DESIGN_THEMES !== 'undefined' && Array.isArray(DESIGN_THEMES) ? DESIGN_THEMES : [];
      const hasTg = themes.some(t => t.id === 'telegram') && themes.some(t => t.id === 'telegram-dark');
      addCheck('Temas de Diseño (incl. Telegram)', (themes.length && hasTg) ? 'ok' : 'err', (themes.length && hasTg) ? `${themes.length} temas cargados.` : 'Faltan temas Telegram.');
    } catch (err) {
      addCheck('Temas de Diseño', 'err', err.message);
    }

    try {
      if (typeof state === 'object' && state !== null) {
        const usersCount = (state.users || []).length;
        const activeLics = (state.licenses || []).filter(l => l.active).length;
        const wsCount = Object.keys(state.userWorkspaces || {}).length;
        const prodCount = (state.products || []).length;
        const salesCount = (state.sales || []).length;
        const supOkCount = (state.users || []).filter(u => u && u.supervisor && u.supervisor.username).length;
        addCheck('Datos Locales (state)', 'ok', `${usersCount} usuario(s) (${supOkCount} con supervisor) | ${activeLics} lic. activa(s) | ${wsCount} espacio(s) | ${prodCount} prod. | ${salesCount} ventas.`);
      } else {
        addCheck('Datos Locales (state)', 'err', 'No se encontró el objeto global state.');
      }
      if (typeof getActiveRegion === 'function') {
        const reg = getActiveRegion();
        addCheck('Región y Moneda Activa', 'ok', `${reg.flag} ${reg.name} (${reg.currencyCode} / ${reg.taxName} ${reg.taxRate}%)`);
      }
    } catch (err) {
      addCheck('Estado del Sistema', 'err', err.message);
    }

    // 10. Verificar PWA (manifest.json y sw.js + coincidencia de versión)
    try {
      const mfRes = await fetch('/manifest.json?diag=' + Date.now(), { cache: 'no-store' });
      if (!mfRes.ok) throw new Error(`HTTP ${mfRes.status}`);
      const mf = await mfRes.json();
      const mfOk = Boolean(mf.name && mf.start_url && Array.isArray(mf.icons) && mf.icons.length >= 2);
      addCheck('manifest.json (Instalación PWA)', mfOk ? 'ok' : 'err', mfOk ? `JSON válido | start_url: "${mf.start_url}" | ${mf.icons.length} íconos.` : 'Faltan campos obligatorios en manifest.json.');
    } catch (err) {
      addCheck('manifest.json (Instalación PWA)', 'err', `Error leyendo manifest.json: ${err.message}`);
    }

    try {
      const swRes = await fetch('/sw.js?diag=' + Date.now(), { cache: 'no-store' });
      if (!swRes.ok) throw new Error(`HTTP ${swRes.status}`);
      const swTxt = await swRes.text();
      const m = swTxt.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
      const cacheName = m ? m[1] : 'sin nombre';
      const versionMatches = cacheName.includes(DIAG_VERSION);
      addCheck('sw.js (Caché Offline y Versión)', versionMatches ? 'ok' : 'warn', versionMatches ? `Al día (${cacheName} • ${swTxt.length} bytes).` : `Caché "${cacheName}" no coincide con ${DIAG_VERSION}. Sube sw.js y recarga.`);
    } catch (err) {
      addCheck('sw.js (Caché Offline y Versión)', 'err', `No se pudo cargar sw.js: ${err.message}`);
    }

    // 11. Veredicto final y resumen
    const okCount = checks.filter(c => c.status === 'ok').length;
    pillsBox.innerHTML = `
      <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">OK: ${okCount}</span>
      <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">Avisos: ${warns}</span>
      <span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">Errores: ${errors}</span>
    `;

    if (errors === 0 && warns === 0) {
      verdictBox.className = 'p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-bold';
      verdictBox.textContent = `✓ SISTEMA 100% OPERATIVO (${DIAG_VERSION}) — ${checks.length} verificaciones aprobadas sin errores ni avisos.`;
    } else if (errors === 0) {
      verdictBox.className = 'p-3.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold';
      verdictBox.textContent = `⚠ SISTEMA OPERATIVO CON ${warns} AVISO(S) (${DIAG_VERSION}) — Revisa los puntos en amarillo.`;
    } else {
      verdictBox.className = 'p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-bold';
      verdictBox.textContent = `✕ SE DETECTARON ${errors} ERROR(ES) (${DIAG_VERSION}) — Revisa los apartados marcados en rojo.`;
    }

    listBox.innerHTML = checks.map(c => {
      const boxCls = c.status === 'ok' ? 'bg-emerald-50/50 border-emerald-200' : (c.status === 'warn' ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200');
      const titleCls = c.status === 'ok' ? 'text-emerald-900' : (c.status === 'warn' ? 'text-amber-900' : 'text-rose-900');
      const msgCls = c.status === 'ok' ? 'text-emerald-700' : (c.status === 'warn' ? 'text-amber-700' : 'text-rose-700');
      const badgeCls = c.status === 'ok' ? 'bg-emerald-600 text-white' : (c.status === 'warn' ? 'bg-amber-500 text-white' : 'bg-rose-600 text-white');
      const badgeTxt = c.status === 'ok' ? 'OK' : (c.status === 'warn' ? 'AVISO' : 'ERROR');
      return `
        <div class="p-2.5 rounded-xl border ${boxCls} flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="font-bold ${titleCls}">${escHtml(c.name)}</p>
            <p class="text-[11px] ${msgCls} break-words">${escHtml(c.msg)}</p>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badgeCls}">${badgeTxt}</span>
        </div>
      `;
    }).join('');

    window.__lastDiagReportText = [
      `CTK Cobros — Reporte de Diagnóstico ${DIAG_VERSION} (${new Date().toLocaleString()})`,
      `Resumen: OK=${okCount} | Avisos=${warns} | Errores=${errors}`,
      '------------------------------------------------------------',
      ...checks.map(c => `[${c.status.toUpperCase()}] ${c.name}: ${c.msg}`)
    ].join('\n');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectDiagnosticButton);
  } else {
    injectDiagnosticButton();
  }

  window.runSyntaxDiagnostic = runSyntaxDiagnostic;
})();
