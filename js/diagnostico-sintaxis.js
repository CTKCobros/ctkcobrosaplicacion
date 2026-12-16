// =========================================================================
// MÓDULO INDEPENDIENTE: BOTÓN DE DIAGNÓSTICO DE SINTAXIS Y ESTADO DEL SISTEMA
// =========================================================================
(function () {
  function ensureDiagnosticModal() {
    if (document.getElementById('modal-diagnostico-sintaxis')) return;
    const modal = document.createElement('div');
    modal.id = 'modal-diagnostico-sintaxis';
    modal.className = 'fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-[95] hidden items-center justify-center p-3 overflow-y-auto';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto">
        <div class="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 class="font-bold text-sm">Diagnóstico de Sintaxis y Sistema</h3>
            <p class="text-[11px] text-slate-300">Revisión completa de código fuente, estilos y módulos</p>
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
          <h3 class="font-bold text-slate-800 text-sm">Diagnóstico de Código y Estilos</h3>
          <p class="text-[11px] text-slate-500">Analiza los archivos JS, CSS, estilos visuales y estructura para confirmar si el sistema está apto para el uso.</p>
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
    verdictBox.textContent = 'Analizando código fuente, estilos y módulos...';
    listBox.innerHTML = '';
    modal.classList.replace('hidden', 'flex');

    const checks = [];
    let errors = 0;

    // 1. Verificar estructura crítica del HTML (DOM)
    const requiredIds = ['login-screen', 'form-login', 'form-register', 'reg-country', 'view-pos', 'view-inventory', 'view-settings', 'view-admin', 'modal-checkout'];
    const missingIds = requiredIds.filter(id => !document.getElementById(id));
    if (missingIds.length === 0) {
      checks.push({ name: 'index.html (Estructura HTML)', ok: true, msg: `${requiredIds.length} contenedores principales verificados.` });
    } else {
      errors++;
      checks.push({ name: 'index.html (Estructura HTML)', ok: false, msg: `Faltan elementos: ${missingIds.join(', ')}` });
    }

    // 2. Verificar hojas de estilo locales (CSS)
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

    // 3. Verificar todos los scripts locales (.js) con parser JS real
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

    // 4. Verificar ajustes de estilos (uiConfig), regiones y estado del sistema
    try {
      const hasState = typeof state === 'object' && state !== null;
      const ui = hasState && state.uiConfig ? state.uiConfig : null;
      const reg = typeof getActiveRegion === 'function' ? getActiveRegion() : null;
      if (hasState && ui) {
        checks.push({
          name: 'Ajustes de Estilos (uiConfig)',
          ok: true,
          msg: `Tema: ${ui.designTheme || 'modern'} | Color: ${ui.themeColor || 'blue'} | Menú: ${ui.menuStyle || 'drawer-dark'}`
        });
      } else {
        errors++;
        checks.push({ name: 'Ajustes de Estilos (uiConfig)', ok: false, msg: 'No se encontró la configuración visual del sistema.' });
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

    // 5. Renderizar veredicto final
    if (errors === 0) {
      verdictBox.className = 'p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-bold';
      verdictBox.textContent = `✓ SISTEMA APTO PARA EL USO — ${checks.length} verificaciones aprobadas sin errores de sintaxis.`;
    } else {
      verdictBox.className = 'p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-bold';
      verdictBox.textContent = `✕ SE DETECTARON ${errors} ERROR(ES) — Revisa los módulos marcados en rojo antes de usar en producción.`;
    }

    listBox.innerHTML = checks.map(c => `
      <div class="p-2.5 rounded-xl border ${c.ok ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50 border-rose-200'} flex items-start justify-between gap-2">
        <div>
          <p class="font-bold ${c.ok ? 'text-emerald-900' : 'text-rose-900'}">${c.name}</p>
          <p class="text-[11px] ${c.ok ? 'text-emerald-700' : 'text-rose-700'}">${c.msg}</p>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${c.ok ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}">${c.ok ? 'OK' : 'ERROR'}</span>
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
