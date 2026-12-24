// =========================================================================
// CTK COBROS v10.4.10 — AJUSTES DE CAJA (ADMIN/SUPERVISOR) + TOP PRODUCTOS
// =========================================================================
(function () {
  'use strict';

  const DEFAULT_CASH_CONFIG = {
    baseUsd: 0,
    baseBs: 0,
    pettyCashUsd: 0,
    maxDiffUsd: 1,
    separateCredit: true,
    requireCount: false,
    showTopProducts: true,
    responsibleName: '',
    closingNote: ''
  };

  let topProductsScope = 'all'; // 'today' | 'all'

  function ensureCashConfig() {
    if (typeof state === 'undefined' || !state) return null;
    if (!state.cashConfig || typeof state.cashConfig !== 'object') {
      state.cashConfig = { ...DEFAULT_CASH_CONFIG };
    } else {
      state.cashConfig = { ...DEFAULT_CASH_CONFIG, ...state.cashConfig };
    }
    return state.cashConfig;
  }

  function isManager() {
    try {
      return typeof isAdminOrSupervisor === 'function' ? isAdminOrSupervisor() : false;
    } catch (e) {
      return false;
    }
  }

  function moneyUsd(n) {
    const v = Math.round((Number(n) || 0) * 100) / 100;
    return typeof fmtUsd === 'function' ? fmtUsd(v) : '$' + v.toFixed(2);
  }

  function moneyBs(usdOrBs, alreadyBs) {
    const v = Number(usdOrBs) || 0;
    if (alreadyBs) {
      return typeof fmtBs === 'function' ? fmtBs(v) : 'Bs. ' + v.toFixed(2);
    }
    if (typeof fmtBs === 'function' && typeof toBs === 'function') {
      return fmtBs(toBs(v));
    }
    const rate = (typeof state !== 'undefined' && state && Number(state.exchangeRate)) || 1;
    return 'Bs. ' + (v * rate).toFixed(2);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function notify(msg, type) {
    if (typeof showToast === 'function') showToast(msg, type || 'info');
    else alert(msg);
  }

  function isSameLocalDay(isoStr) {
    if (!isoStr) return false;
    const d = new Date(isoStr);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
  }

  function computeTodayStats() {
    const cfg = ensureCashConfig() || DEFAULT_CASH_CONFIG;
    const sales = (typeof state !== 'undefined' && Array.isArray(state.sales)) ? state.sales : [];
    let cashSalesUsd = 0;
    let creditSalesUsd = 0;
    let totalTodayUsd = 0;
    let cashCount = 0;
    let creditCount = 0;

    for (const s of sales) {
      if (!isSameLocalDay(s.date)) continue;
      const amt = Number(s.totalUsd) || 0;
      totalTodayUsd += amt;
      if (s.isCredit || s.paymentMethod === 'Crédito / Fiado') {
        creditSalesUsd += amt;
        creditCount++;
      } else {
        cashSalesUsd += amt;
        cashCount++;
      }
    }

    const baseUsd = Number(cfg.baseUsd) || 0;
    const pettyUsd = Number(cfg.pettyCashUsd) || 0;
    const baseBs = Number(cfg.baseBs) || 0;
    const expectedUsd = baseUsd + pettyUsd + (cfg.separateCredit ? cashSalesUsd : totalTodayUsd);
    const rate = (typeof state !== 'undefined' && state && Number(state.exchangeRate)) || 1;
    const expectedBs = baseBs + ((cfg.separateCredit ? cashSalesUsd : totalTodayUsd) * rate);

    return {
      baseUsd,
      pettyUsd,
      baseBs,
      cashSalesUsd: Math.round(cashSalesUsd * 100) / 100,
      creditSalesUsd: Math.round(creditSalesUsd * 100) / 100,
      totalTodayUsd: Math.round(totalTodayUsd * 100) / 100,
      cashCount,
      creditCount,
      expectedUsd: Math.round(expectedUsd * 100) / 100,
      expectedBs: Math.round(expectedBs * 100) / 100,
      rate
    };
  }

  // ==================== 1. VISTA: AJUSTES DE CAJA (SOLO ADMIN/SUPERVISOR) ====================
  window.renderCashConfigView = function () {
    if (!isManager()) return;
    const cfg = ensureCashConfig();
    if (!cfg) return;

    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };

    setVal('cc-base-usd', cfg.baseUsd || 0);
    setVal('cc-base-bs', cfg.baseBs || 0);
    setVal('cc-petty-usd', cfg.pettyCashUsd || 0);
    setVal('cc-max-diff', cfg.maxDiffUsd != null ? cfg.maxDiffUsd : 1);
    setVal('cc-responsible', cfg.responsibleName || '');
    setVal('cc-closing-note', cfg.closingNote || '');
    setChk('cc-separate-credit', cfg.separateCredit !== false);
    setChk('cc-require-count', !!cfg.requireCount);
    setChk('cc-show-top-products', cfg.showTopProducts !== false);

    window.updateCashArqueoPreview();
  };

  window.updateCashArqueoPreview = function () {
    const stats = computeTodayStats();
    const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setTxt('arq-base-usd', moneyUsd(stats.baseUsd + stats.pettyUsd));
    setTxt('arq-base-bs', moneyBs(stats.baseBs, true));
    setTxt('arq-cash-sales', `${moneyUsd(stats.cashSalesUsd)} (${stats.cashCount})`);
    setTxt('arq-credit-sales', `${moneyUsd(stats.creditSalesUsd)} (${stats.creditCount})`);
    setTxt('arq-expected-usd', moneyUsd(stats.expectedUsd));
    setTxt('arq-expected-bs', moneyBs(stats.expectedBs, true));

    const countedUsdInp = document.getElementById('arq-counted-usd');
    const countedBsInp = document.getElementById('arq-counted-bs');
    const statusEl = document.getElementById('arq-diff-status');
    if (!statusEl) return;

    const cUsd = Number(countedUsdInp?.value) || 0;
    const cBs = Number(countedBsInp?.value) || 0;
    if ((countedUsdInp?.value === '' || countedUsdInp?.value == null) && (countedBsInp?.value === '' || countedBsInp?.value == null)) {
      statusEl.textContent = 'Ingresa lo contado en caja para calcular sobrante o faltante.';
      statusEl.className = 'text-xs font-semibold text-slate-500 mt-2';
      return;
    }

    const diffUsd = Math.round((cUsd - stats.expectedUsd) * 100) / 100;
    const diffBs = Math.round((cBs - stats.baseBs) * 100) / 100;
    const tol = Number(ensureCashConfig()?.maxDiffUsd) || 0;

    if (Math.abs(diffUsd) <= tol) {
      statusEl.textContent = `✓ Caja Cuadrada (Dif. USD: ${diffUsd >= 0 ? '+' : ''}${moneyUsd(diffUsd)} | Dif. Base Bs.: ${diffBs >= 0 ? '+' : ''}${moneyBs(diffBs, true)})`;
      statusEl.className = 'text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 mt-2';
    } else if (diffUsd > 0) {
      statusEl.textContent = `▲ Sobrante en caja: +${moneyUsd(diffUsd)} (Dif. Base Bs.: ${diffBs >= 0 ? '+' : ''}${moneyBs(diffBs, true)})`;
      statusEl.className = 'text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 mt-2';
    } else {
      statusEl.textContent = `▼ Faltante en caja: ${moneyUsd(diffUsd)} (Dif. Base Bs.: ${diffBs >= 0 ? '+' : ''}${moneyBs(diffBs, true)})`;
      statusEl.className = 'text-xs font-extrabold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-2';
    }
  };

  window.saveCashConfigForm = function (e) {
    if (e) e.preventDefault();
    if (!isManager()) {
      notify('Solo Administrador o Supervisor puede editar Ajustes de Caja', 'warn');
      return;
    }
    const cfg = ensureCashConfig();
    if (!cfg) return;
    cfg.baseUsd = Math.max(0, Number(document.getElementById('cc-base-usd')?.value) || 0);
    cfg.baseBs = Math.max(0, Number(document.getElementById('cc-base-bs')?.value) || 0);
    cfg.pettyCashUsd = Math.max(0, Number(document.getElementById('cc-petty-usd')?.value) || 0);
    cfg.maxDiffUsd = Math.max(0, Number(document.getElementById('cc-max-diff')?.value) || 0);
    cfg.responsibleName = (document.getElementById('cc-responsible')?.value || '').trim();
    cfg.closingNote = (document.getElementById('cc-closing-note')?.value || '').trim();
    cfg.separateCredit = !!document.getElementById('cc-separate-credit')?.checked;
    cfg.requireCount = !!document.getElementById('cc-require-count')?.checked;
    cfg.showTopProducts = !!document.getElementById('cc-show-top-products')?.checked;

    if (typeof saveState === 'function') saveState();
    window.updateCashArqueoPreview();
    window.renderClosingExtras();
    notify('Ajustes de caja guardados correctamente', 'success');
  };

  // ==================== 2. CIERRE: BASE DE CAJA + TOP PRODUCTOS ====================
  window.setTopProductsScope = function (scope) {
    topProductsScope = scope === 'today' ? 'today' : 'all';
    window.renderClosingExtras();
  };

  window.renderClosingExtras = function () {
    const cfg = ensureCashConfig() || DEFAULT_CASH_CONFIG;
    const stats = computeTodayStats();

    // Resumen de Base de Caja en Cierre
    const box = document.getElementById('closing-cash-base-box');
    if (box) {
      box.innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-extrabold text-sm sm:text-base text-slate-900">Base Fija y Cuadre de Caja (Hoy)</h3>
              <p class="text-[11px] text-slate-500">
                ${cfg.responsibleName ? 'Responsable: <b>' + esc(cfg.responsibleName) + '</b> • ' : ''}
                ${cfg.separateCredit ? 'Ventas a Crédito separadas del efectivo contado.' : 'Incluye todas las ventas del día.'}
              </p>
            </div>
            ${isManager() ? `<button type="button" onclick="if(typeof switchTab==='function')switchTab('cashconfig')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Ajustar Base</button>` : ''}
          </div>
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div class="bg-blue-50/70 border border-blue-200 rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-blue-700 uppercase">Base Fija USD</div>
              <div class="font-black text-base text-blue-950">${moneyUsd(stats.baseUsd + stats.pettyUsd)}</div>
            </div>
            <div class="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-indigo-700 uppercase">Base Fija Bs.</div>
              <div class="font-black text-base text-indigo-950">${moneyBs(stats.baseBs, true)}</div>
            </div>
            <div class="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-emerald-700 uppercase">Contado Hoy (${stats.cashCount})</div>
              <div class="font-black text-base text-emerald-900">${moneyUsd(stats.cashSalesUsd)}</div>
            </div>
            <div class="bg-amber-50/70 border border-amber-200 rounded-xl p-2.5">
              <div class="text-[10px] font-bold text-amber-700 uppercase">Fiado / Crédito (${stats.creditCount})</div>
              <div class="font-black text-base text-amber-900">${moneyUsd(stats.creditSalesUsd)}</div>
            </div>
          </div>
          <div class="bg-[#172554] text-white rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-bold uppercase tracking-wide text-blue-200">Total esperado en caja hoy:</span>
            <span class="font-black text-base text-emerald-400">${moneyUsd(stats.expectedUsd)} <span class="text-xs text-blue-100 font-semibold">/ ${moneyBs(stats.expectedBs, true)}</span></span>
          </div>
          ${cfg.closingNote ? `<p class="text-[11px] text-slate-500 italic">Nota de cierre: ${esc(cfg.closingNote)}</p>` : ''}
        </div>`;
    }

    // Tabla + Gráfica de Productos Más Vendidos al final de Cierre
    const topWrap = document.getElementById('closing-top-products-box');
    if (!topWrap) return;
    if (cfg.showTopProducts === false) {
      topWrap.innerHTML = '';
      return;
    }

    const sales = (typeof state !== 'undefined' && Array.isArray(state.sales)) ? state.sales : [];
    const map = new Map();
    let grandTotalUsd = 0;

    for (const s of sales) {
      if (topProductsScope === 'today' && !isSameLocalDay(s.date)) continue;
      const items = Array.isArray(s.items) ? s.items : [];
      for (const it of items) {
        const key = it.productId || it.sku || it.name || 'Producto';
        const prev = map.get(key) || {
          name: it.name || 'Producto',
          sku: it.sku || '',
          qty: 0,
          totalUsd: 0,
          isBulk: !!it.isBulk
        };
        const q = Number(it.qty) || 0;
        const line = Number(it.lineTotalUsd != null ? it.lineTotalUsd : (it.priceUsd || 0) * q) || 0;
        prev.qty += q;
        prev.totalUsd += line;
        prev.isBulk = prev.isBulk || !!it.isBulk;
        grandTotalUsd += line;
        map.set(key, prev);
      }
    }

    const ranked = Array.from(map.values())
      .sort((a, b) => (b.totalUsd - a.totalUsd) || (b.qty - a.qty))
      .slice(0, 10);

    const maxQtyOrUsd = ranked.length ? Math.max(...ranked.map(r => r.totalUsd), 0.01) : 1;

    const btnAllCls = topProductsScope === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200';
    const btnTodayCls = topProductsScope === 'today' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200';

    if (ranked.length === 0) {
      topWrap.innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 class="font-extrabold text-sm sm:text-base text-slate-900">Productos Más Vendidos</h3>
            <div class="flex gap-1.5">
              <button type="button" onclick="window.setTopProductsScope('today')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${btnTodayCls}">Hoy</button>
              <button type="button" onclick="window.setTopProductsScope('all')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${btnAllCls}">Todos</button>
            </div>
          </div>
          <p class="text-xs text-slate-500 text-center py-4">Aún no hay ventas registradas para este período.</p>
        </div>`;
      return;
    }

    const barsHtml = ranked.map((r, i) => {
      const pct = Math.max(4, Math.round((r.totalUsd / maxQtyOrUsd) * 100));
      const sharePct = grandTotalUsd > 0 ? ((r.totalUsd / grandTotalUsd) * 100).toFixed(1) : '0.0';
      const qtyTxt = r.isBulk
        ? (r.qty < 1 ? `${Math.round(r.qty * 1000)} g` : `${Number(r.qty.toFixed(3))} kg`)
        : `${Number(r.qty.toFixed(2))} uni`;
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs gap-2">
            <span class="font-bold text-slate-800 truncate">${i + 1}. ${esc(r.name)}</span>
            <span class="font-semibold text-slate-600 shrink-0">${qtyTxt} • <b class="text-blue-700">${moneyUsd(r.totalUsd)}</b> (${sharePct}%)</span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500" style="width:${pct}%"></div>
          </div>
        </div>`;
    }).join('');

    const rowsHtml = ranked.map((r, i) => {
      const sharePct = grandTotalUsd > 0 ? ((r.totalUsd / grandTotalUsd) * 100).toFixed(1) : '0.0';
      const qtyTxt = r.isBulk
        ? (r.qty < 1 ? `${Math.round(r.qty * 1000)} g` : `${Number(r.qty.toFixed(3))} kg`)
        : `${Number(r.qty.toFixed(2))}`;
      return `
        <tr class="hover:bg-slate-50">
          <td class="px-3 py-2 font-black text-blue-700">${i + 1}</td>
          <td class="px-3 py-2 font-semibold text-slate-800">${esc(r.name)}${r.sku ? `<div class="text-[10px] font-mono text-slate-400">${esc(r.sku)}</div>` : ''}</td>
          <td class="px-3 py-2 text-right font-semibold text-slate-700">${qtyTxt}</td>
          <td class="px-3 py-2 text-right font-bold text-slate-900">${moneyUsd(r.totalUsd)}</td>
          <td class="px-3 py-2 text-right text-slate-600">${moneyBs(r.totalUsd)}</td>
          <td class="px-3 py-2 text-right font-bold text-emerald-700">${sharePct}%</td>
        </tr>`;
    }).join('');

    topWrap.innerHTML = `
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-extrabold text-sm sm:text-base text-slate-900">Top 10 Productos Más Vendidos</h3>
            <p class="text-[11px] text-slate-500">Gráfica visual y tabla resumen al cierre de caja.</p>
          </div>
          <div class="flex gap-1.5">
            <button type="button" onclick="window.setTopProductsScope('today')" class="px-3 py-1 rounded-lg text-xs font-bold ${btnTodayCls}">Hoy</button>
            <button type="button" onclick="window.setTopProductsScope('all')" class="px-3 py-1 rounded-lg text-xs font-bold ${btnAllCls}">Todos</button>
          </div>
        </div>

        <div class="space-y-2.5 bg-slate-50/70 border border-slate-100 rounded-xl p-3">
          ${barsHtml}
        </div>

        <div class="overflow-x-auto border border-slate-200 rounded-xl">
          <table class="w-full text-xs">
            <thead class="bg-slate-100 text-slate-600 uppercase text-[10px]">
              <tr>
                <th class="px-3 py-2 text-left">#</th>
                <th class="px-3 py-2 text-left">Producto</th>
                <th class="px-3 py-2 text-right">Cant.</th>
                <th class="px-3 py-2 text-right">Total ($)</th>
                <th class="px-3 py-2 text-right">Total (Bs.)</th>
                <th class="px-3 py-2 text-right">%</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>`;
  };

  function bindCashConfigEvents() {
    const form = document.getElementById('form-cash-config');
    if (form && !form.dataset.bound) {
      form.dataset.bound = '1';
      form.addEventListener('submit', window.saveCashConfigForm);
    }
    const cUsd = document.getElementById('arq-counted-usd');
    const cBs = document.getElementById('arq-counted-bs');
    if (cUsd && !cUsd.dataset.bound) {
      cUsd.dataset.bound = '1';
      cUsd.addEventListener('input', window.updateCashArqueoPreview);
    }
    if (cBs && !cBs.dataset.bound) {
      cBs.dataset.bound = '1';
      cBs.addEventListener('input', window.updateCashArqueoPreview);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindCashConfigEvents);
  } else {
    bindCashConfigEvents();
  }

  // ==================== 3. LIBRO DE CONTABILIDAD: RESUMEN GASTOS E INGRESOS ====================
  window.renderAccountingBreakdown = function () {
    const wrap = document.getElementById('acc-breakdown-box');
    if (!wrap || typeof state === 'undefined' || !state) return;

    const monthVal = document.getElementById('acc-month-filter')?.value;
    let yr, mo;
    if (monthVal && monthVal.includes('-')) {
      [yr, mo] = monthVal.split('-').map(Number);
    } else {
      const now = new Date();
      yr = now.getFullYear();
      mo = now.getMonth() + 1;
    }

    const sales = (Array.isArray(state.sales) ? state.sales : []).filter(s => {
      const d = new Date(s.date);
      return d.getFullYear() === yr && (d.getMonth() + 1) === mo;
    });
    const manual = (Array.isArray(state.accounting) ? state.accounting : []).filter(a => {
      const parts = (a.date || '').split('-').map(Number);
      return parts[0] === yr && parts[1] === mo;
    });

    const expMap = new Map();
    let totalExpUsd = 0;
    for (const a of manual) {
      if (a.type !== 'OUT') continue;
      const cat = (a.category || 'Sin categoría').trim();
      const amt = Number(a.amountUsd) || 0;
      totalExpUsd += amt;
      expMap.set(cat, (expMap.get(cat) || 0) + amt);
    }
    const topExpenses = Array.from(expMap.entries())
      .map(([cat, amount]) => ({ cat, amount }))
      .sort((a, b) => b.amount - a.amount);
    const maxExp = topExpenses.length ? Math.max(topExpenses[0].amount, 0.01) : 1;

    const cashSalesUsd = sales.filter(s => !s.isCredit && s.paymentMethod !== 'Crédito / Fiado').reduce((acc, s) => acc + (Number(s.totalUsd) || 0), 0);
    const creditSalesUsd = sales.filter(s => s.isCredit || s.paymentMethod === 'Crédito / Fiado').reduce((acc, s) => acc + (Number(s.totalUsd) || 0), 0);
    const manualInUsd = manual.filter(a => a.type === 'IN').reduce((acc, a) => acc + (Number(a.amountUsd) || 0), 0);
    const totalInUsd = cashSalesUsd + creditSalesUsd + manualInUsd;
    const netUsd = totalInUsd - totalExpUsd;

    const barsHtml = topExpenses.length === 0
      ? `<p class="text-xs text-slate-500 text-center py-3">Sin gastos registrados en este mes.</p>`
      : topExpenses.map((e, i) => {
          const w = Math.max(5, Math.round((e.amount / maxExp) * 100));
          const pct = totalExpUsd > 0 ? ((e.amount / totalExpUsd) * 100).toFixed(1) : '0.0';
          return `
            <div class="space-y-1">
              <div class="flex items-center justify-between text-xs gap-2">
                <span class="font-bold text-slate-800 truncate">${i + 1}. ${esc(e.cat)}</span>
                <span class="font-semibold text-rose-600 shrink-0">${moneyUsd(e.amount)} <span class="text-slate-500 font-normal">(${moneyBs(e.amount)} • ${pct}%)</span></span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-500" style="width:${w}%"></div>
              </div>
            </div>`;
        }).join('');

    const combinedRows = [];
    if (cashSalesUsd > 0) {
      combinedRows.push({ date: `${yr}-${String(mo).padStart(2,'0')}`, type: 'IN', cat: 'Ventas de Contado (POS)', detail: `${sales.filter(s => !s.isCredit && s.paymentMethod !== 'Crédito / Fiado').length} venta(s)`, amt: cashSalesUsd });
    }
    if (creditSalesUsd > 0) {
      combinedRows.push({ date: `${yr}-${String(mo).padStart(2,'0')}`, type: 'IN', cat: 'Ventas a Crédito / Fiado', detail: `${sales.filter(s => s.isCredit || s.paymentMethod === 'Crédito / Fiado').length} fiado(s)`, amt: creditSalesUsd });
    }
    for (const a of manual) {
      combinedRows.push({
        date: a.date || '',
        type: a.type === 'IN' ? 'IN' : 'OUT',
        cat: a.category || (a.type === 'IN' ? 'Ingreso manual' : 'Gasto manual'),
        detail: a.description || a.note || '',
        amt: Number(a.amountUsd) || 0
      });
    }
    combinedRows.sort((a, b) => (a.type === b.type ? b.amt - a.amt : (a.type === 'OUT' ? -1 : 1)));

    const tableRowsHtml = combinedRows.length === 0
      ? `<tr><td colspan="5" class="px-3 py-4 text-center text-xs text-slate-500">Sin movimientos de ingresos ni gastos este mes.</td></tr>`
      : combinedRows.map(r => {
          const isOut = r.type === 'OUT';
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-3 py-2 text-[11px] font-mono text-slate-500 whitespace-nowrap">${esc(r.date)}</td>
              <td class="px-3 py-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isOut ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
                  ${isOut ? 'GASTO' : 'INGRESO'}
                </span>
              </td>
              <td class="px-3 py-2">
                <div class="font-bold text-slate-800">${esc(r.cat)}</div>
                ${r.detail ? `<div class="text-[10px] text-slate-500">${esc(r.detail)}</div>` : ''}
              </td>
              <td class="px-3 py-2 text-right font-extrabold ${isOut ? 'text-rose-600' : 'text-emerald-600'}">${isOut ? '-' : '+'}${moneyUsd(r.amt)}</td>
              <td class="px-3 py-2 text-right text-slate-600">${moneyBs(r.amt)}</td>
            </tr>`;
        }).join('');

    wrap.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-extrabold text-sm sm:text-base text-slate-900">Análisis de Gastos e Ingresos del Mes</h3>
            <p class="text-[11px] text-slate-500">Ranking de dónde se gastó más y detalle completo de movimientos.</p>
          </div>
          <div class="flex flex-wrap gap-2 text-xs font-extrabold">
            <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Ingresos: ${moneyUsd(totalInUsd)}</span>
            <span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">Gastos: ${moneyUsd(totalExpUsd)}</span>
            <span class="px-2.5 py-1 rounded-full ${netUsd >= 0 ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-rose-50 text-rose-700 border-rose-200'}">Balance: ${netUsd >= 0 ? '+' : ''}${moneyUsd(netUsd)}</span>
          </div>
        </div>

        <div class="bg-slate-50/70 border border-slate-100 rounded-2xl p-3.5 space-y-2.5">
          <div class="text-xs font-extrabold uppercase tracking-wide text-rose-600">¿Dónde se gastó más? (Mayores Gastos)</div>
          ${barsHtml}
        </div>

        <div class="overflow-x-auto border border-slate-200 rounded-2xl">
          <table class="w-full text-xs">
            <thead class="bg-slate-100 text-slate-600 uppercase text-[10px]">
              <tr>
                <th class="px-3 py-2 text-left">Fecha</th>
                <th class="px-3 py-2 text-left">Tipo</th>
                <th class="px-3 py-2 text-left">Categoría / Detalle</th>
                <th class="px-3 py-2 text-right">Monto ($)</th>
                <th class="px-3 py-2 text-right">Monto (Bs.)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${tableRowsHtml}
            </tbody>
          </table>
        </div>
      </div>`;
  };

})();
