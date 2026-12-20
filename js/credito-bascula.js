// =========================================================================
// CTK COBROS v10.4.1 — CRÉDITO / FIADOS Y BÁSCULA (A GRANEL kg / g)
// =========================================================================
(function () {
  'use strict';

  function ensureCreditState() {
    if (typeof state === 'undefined' || !state) return false;
    if (!Array.isArray(state.creditCustomers)) state.creditCustomers = [];
    if (!Array.isArray(state.creditMovements)) state.creditMovements = [];
    return true;
  }

  function canEditCredit() {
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

  function moneyBs(usd) {
    const v = Math.round((Number(usd) || 0) * 100) / 100;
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

  function formatWeight(kg) {
    const n = Number(kg) || 0;
    if (n < 1) {
      return `${Math.round(n * 1000)} g`;
    }
    return `${Number(n.toFixed(3))} kg`;
  }

  function recalcCustomerBalance(customerId) {
    if (!ensureCreditState()) return 0;
    let bal = 0;
    for (const m of state.creditMovements) {
      if (m.customerId !== customerId) continue;
      if (m.type === 'credit_sale') bal += Number(m.amountUsd) || 0;
      else if (m.type === 'payment') bal -= Number(m.amountUsd) || 0;
    }
    bal = Math.max(0, Math.round(bal * 100) / 100);
    const c = state.creditCustomers.find(x => x.id === customerId);
    if (c) c.balanceUsd = bal;
    return bal;
  }


  function nextCreditCode() {
    ensureCreditState();
    const seq = (Number(state.creditSeq) || 0) + 1;
    state.creditSeq = seq;
    return 'CRE-' + String(seq).padStart(4, '0');
  }

  function peekNextCreditCode() {
    ensureCreditState();
    const seq = (Number(state.creditSeq) || 0) + 1;
    return 'CRE-' + String(seq).padStart(4, '0');
  }

  function addDaysIso(isoStr, days) {
    const d = isoStr ? new Date(isoStr) : new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  function fmtShortDate(isoStr) {
    if (!isoStr) return '—';
    return new Date(isoStr).toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  // Sincroniza un cliente de crédito con la base de datos general (state.clients / state.customers)
  function syncToBaseClients(payload) {
    if (!Array.isArray(state.clients)) state.clients = [];
    const docNorm = (payload.docId || '').trim().toLowerCase();
    const phoneNorm = (payload.phone || '').trim().toLowerCase();
    const nameNorm = (payload.name || '').trim().toLowerCase();

    let found = state.clients.find(cl => {
      if (!cl) return false;
      if (docNorm && (cl.doc || cl.docId || cl.cedula || '').toLowerCase() === docNorm) return true;
      if (phoneNorm && (cl.phone || cl.telefono || '').toLowerCase() === phoneNorm) return true;
      if (nameNorm && (cl.name || cl.nombre || '').toLowerCase() === nameNorm) return true;
      return false;
    });

    if (found) {
      found.name = payload.name || found.name;
      found.doc = payload.docId || found.doc || '';
      found.docId = payload.docId || found.docId || '';
      found.phone = payload.phone || found.phone || '';
      found.creditCode = payload.code;
      found.hasCredit = true;
    } else {
      state.clients.unshift({
        id: 'cl-' + Date.now(),
        name: payload.name,
        doc: payload.docId || '',
        docId: payload.docId || '',
        phone: payload.phone || '',
        creditCode: payload.code,
        hasCredit: true,
        createdAt: new Date().toISOString()
      });
    }
  }

  window.fillCreditFromExistingClient = function (idxStr) {
    if (idxStr === '' || !Array.isArray(window.__creditSyncCandidates)) return;
    const picked = window.__creditSyncCandidates[Number(idxStr)];
    if (!picked) return;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    setV('credit-cust-name', picked.name);
    setV('credit-cust-doc', picked.docId);
    setV('credit-cust-phone', picked.phone);
  };

  function populateSyncClientSelect() {
    const sel = document.getElementById('credit-cust-sync-select');
    if (!sel) return;
    const pool = [];
    const seen = new Set();
    const pushCand = (name, docId, phone, origin) => {
      const n = (name || '').trim();
      if (!n) return;
      const key = (docId || n).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      pool.push({ name: n, docId: (docId || '').trim(), phone: (phone || '').trim(), origin });
    };
    if (Array.isArray(state.clients)) {
      state.clients.forEach(cl => pushCand(cl.name || cl.nombre, cl.docId || cl.doc || cl.cedula, cl.phone || cl.telefono, 'Cliente'));
    }
    if (Array.isArray(state.sales)) {
      state.sales.forEach(s => pushCand(s.customerName, s.customerDoc, s.customerPhone, 'Venta'));
    }
    window.__creditSyncCandidates = pool;
    sel.innerHTML = `<option value="">— Registrar cliente nuevo —</option>` +
      pool.map((p, i) => `<option value="${i}">${esc(p.name)} ${p.docId ? '(' + esc(p.docId) + ')' : ''} — ${esc(p.origin)}</option>`).join('');
  }

  // ==================== 1. VISTA PRINCIPAL: CRÉDITO / FIADOS ====================
  window.renderCreditView = function () {
    if (!ensureCreditState()) return;
    const listEl = document.getElementById('credit-customers-list');
    if (!listEl) return;

    const editable = canEditCredit();
    const btnNew = document.getElementById('btn-credit-new-customer');
    const roleBadge = document.getElementById('credit-role-badge');
    if (btnNew) btnNew.classList.toggle('hidden', !editable);
    if (roleBadge) {
      roleBadge.textContent = editable
        ? 'Modo Edición (Supervisor / Admin)'
        : 'Solo Lectura (Vendedor — ve solo fiados)';
      roleBadge.className = editable
        ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-100 border border-emerald-300/40'
        : 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-100 border border-amber-300/40';
    }

    const q = (document.getElementById('credit-search-input')?.value || '').trim().toLowerCase();
    let totalDebt = 0;
    state.creditCustomers.forEach(c => {
      c.balanceUsd = recalcCustomerBalance(c.id);
      totalDebt += c.balanceUsd;
    });

    const totalEl = document.getElementById('credit-total-debt-usd');
    const totalBsEl = document.getElementById('credit-total-debt-bs');
    const countEl = document.getElementById('credit-total-customers');
    if (totalEl) totalEl.textContent = moneyUsd(totalDebt);
    if (totalBsEl) totalBsEl.textContent = moneyBs(totalDebt);
    if (countEl) countEl.textContent = String(state.creditCustomers.length);

    const filtered = state.creditCustomers.filter(c => {
      if (!q) return true;
      return (c.name || '').toLowerCase().includes(q) ||
        (c.docId || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="col-span-full bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-slate-500">
          <p class="font-bold text-sm text-slate-700">${q ? 'Sin resultados para esa búsqueda' : 'Aún no hay clientes registrados a crédito'}</p>
          <p class="text-xs mt-1">${editable ? 'Pulsa "Nuevo Cliente" para registrar el primer cliente con financiamiento.' : 'Pide al Supervisor o Administrador que registre los clientes de crédito.'}</p>
        </div>`;
      return;
    }

    listEl.innerHTML = filtered.map(c => {
      const limit = Number(c.limitUsd) || 0;
      const avail = limit > 0 ? Math.max(0, Math.round((limit - c.balanceUsd) * 100) / 100) : null;
      const creditCount = state.creditMovements.filter(m => m.customerId === c.id && m.type === 'credit_sale').length;
      const overLimit = limit > 0 && c.balanceUsd >= limit;

      return `
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition p-4 flex flex-col gap-3 relative overflow-hidden">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5"><span class="px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 font-mono text-[10px] font-black shrink-0">${esc(c.code || "CRE-0000")}</span><h3 class="font-extrabold text-sm sm:text-base text-slate-900 truncate">${esc(c.name)}</h3></div>
              <p class="text-[11px] text-slate-500 font-medium">${esc(c.docId || 'Sin cédula/RIF')} ${c.phone ? '• ' + esc(c.phone) : ''}</p>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${overLimit ? 'bg-rose-100 text-rose-700' : (c.balanceUsd > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700')}">
              ${overLimit ? 'Límite lleno' : (c.balanceUsd > 0 ? 'Con deuda' : 'Al día')}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
            <div>
              <div class="text-[10px] font-semibold text-slate-500 uppercase">Debe (Fiado)</div>
              <div class="font-black text-base ${c.balanceUsd > 0 ? 'text-rose-600' : 'text-emerald-600'}">${moneyUsd(c.balanceUsd)}</div>
              <div class="text-[10px] text-slate-500 font-semibold">${moneyBs(c.balanceUsd)}</div>
            </div>
            <div class="text-right">
              <div class="text-[10px] font-semibold text-slate-500 uppercase">Límite / Disp.</div>
              <div class="font-bold text-xs text-slate-800">${limit > 0 ? moneyUsd(limit) : 'Sin límite'}</div>
              <div class="text-[10px] ${avail !== null ? 'text-blue-600' : 'text-slate-400'} font-semibold">${avail !== null ? 'Disp: ' + moneyUsd(avail) : creditCount + ' compra(s) fiada(s)'}</div>
            </div>
          </div>

          ${c.notes ? `<p class="text-[11px] text-slate-500 italic bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">${esc(c.notes)}</p>` : ''}

          <div class="flex flex-wrap gap-1.5 pt-1">
            <button type="button" onclick="window.openCreditHistory('${esc(c.id)}')" class="flex-1 min-w-[110px] px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition">
              Ver Fiados (${creditCount})
            </button>
            ${editable ? `
              <button type="button" onclick="window.openCreditPaymentModal('${esc(c.id)}')" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition">
                Abonar
              </button>
              <button type="button" onclick="window.openCreditCustomerModal('${esc(c.id)}')" class="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition" title="Editar">
                Editar
              </button>
              <button type="button" onclick="window.deleteCreditCustomer('${esc(c.id)}')" class="px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs transition" title="Eliminar">
                Borrar
              </button>
            ` : ''}
          </div>
        </div>`;
    }).join('');
  };

  // ==================== 2. CREAR / EDITAR / ELIMINAR CLIENTE ====================
  window.openCreditCustomerModal = function (customerId) {
    if (!canEditCredit()) {
      notify('Solo Supervisor o Administrador puede editar clientes de crédito', 'warn');
      return;
    }
    ensureCreditState();
    const modal = document.getElementById('modal-credit-customer');
    const form = document.getElementById('form-credit-customer');
    if (!modal || !form) return;
    form.reset();

    if (customerId) {
      const c = state.creditCustomers.find(x => x.id === customerId);
      if (!c) return;
      document.getElementById('modal-credit-cust-title').textContent = 'Editar Cliente de Crédito';
      document.getElementById('credit-cust-id').value = c.id;
      document.getElementById('credit-cust-name').value = c.name || '';
      document.getElementById('credit-cust-doc').value = c.docId || '';
      document.getElementById('credit-cust-phone').value = c.phone || '';
      document.getElementById('credit-cust-limit').value = c.limitUsd || 0;
      document.getElementById('credit-cust-notes').value = c.notes || '';
      const cp = document.getElementById('credit-cust-code-preview'); if (cp) cp.textContent = c.code || peekNextCreditCode();
      const sw = document.getElementById('credit-sync-existing-wrap'); if (sw) sw.classList.add('hidden');
    } else {
      document.getElementById('modal-credit-cust-title').textContent = 'Nuevo Cliente de Crédito';
      document.getElementById('credit-cust-id').value = '';
      document.getElementById('credit-cust-limit').value = '';
      const cp = document.getElementById('credit-cust-code-preview'); if (cp) cp.textContent = peekNextCreditCode();
      const sw = document.getElementById('credit-sync-existing-wrap'); if (sw) sw.classList.remove('hidden');
      populateSyncClientSelect();
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closeCreditCustomerModal = function () {
    const modal = document.getElementById('modal-credit-customer');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  window.deleteCreditCustomer = function (customerId) {
    if (!canEditCredit()) {
      notify('Solo Supervisor o Administrador puede eliminar clientes de crédito', 'warn');
      return;
    }
    ensureCreditState();
    const c = state.creditCustomers.find(x => x.id === customerId);
    if (!c) return;
    const bal = recalcCustomerBalance(customerId);
    const msg = bal > 0
      ? `Este cliente aún debe ${moneyUsd(bal)}. ¿Seguro que deseas eliminarlo junto con su historial de crédito?`
      : `¿Eliminar a "${c.name}" del apartado de Crédito?`;
    if (!confirm(msg)) return;
    state.creditCustomers = state.creditCustomers.filter(x => x.id !== customerId);
    state.creditMovements = state.creditMovements.filter(m => m.customerId !== customerId);
    if (typeof saveState === 'function') saveState();
    window.renderCreditView();
    notify('Cliente eliminado de Crédito', 'info');
  };

  // ==================== 3. REGISTRAR ABONO / PAGO ====================
  window.openCreditPaymentModal = function (customerId) {
    if (!canEditCredit()) {
      notify('Solo Supervisor o Administrador puede registrar abonos', 'warn');
      return;
    }
    ensureCreditState();
    const c = state.creditCustomers.find(x => x.id === customerId);
    if (!c) return;
    const bal = recalcCustomerBalance(customerId);
    if (bal <= 0) {
      notify(`${c.name} no tiene deuda pendiente`, 'info');
      return;
    }
    document.getElementById('credit-pay-cust-id').value = c.id;
    document.getElementById('credit-pay-cust-name').textContent = c.name;
    document.getElementById('credit-pay-cust-balance').textContent = `${moneyUsd(bal)} (${moneyBs(bal)})`;
    document.getElementById('credit-pay-amount').value = bal.toFixed(2);
    document.getElementById('credit-pay-method').value = 'Pago Móvil / Transferencia';
    document.getElementById('credit-pay-note').value = '';
    const modal = document.getElementById('modal-credit-payment');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closeCreditPaymentModal = function () {
    const modal = document.getElementById('modal-credit-payment');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  // ==================== 4. HISTORIAL DE FIADOS (SOLO FIADOS PARA VENDEDOR) ====================
  window.openCreditHistory = function (customerId) {
    ensureCreditState();
    const c = state.creditCustomers.find(x => x.id === customerId);
    if (!c) return;
    const editable = canEditCredit();
    const bal = recalcCustomerBalance(customerId);

    document.getElementById('credit-hist-name').textContent = c.name;
    document.getElementById('credit-hist-sub').textContent = `${c.docId || 'Sin cédula/RIF'} ${c.phone ? '• ' + c.phone : ''}`;
    document.getElementById('credit-hist-balance').textContent = `${moneyUsd(bal)} (${moneyBs(bal)})`;
    const roleNote = document.getElementById('credit-hist-role-note');
    if (roleNote) {
      roleNote.textContent = editable
        ? 'Vista Admin/Supervisor: incluye compras fiadas y abonos registrados.'
        : 'Vista Vendedor: muestra únicamente las compras llevadas a crédito (fiado), sin pagos de contado.';
    }

    const bodyEl = document.getElementById('credit-hist-list');
    // Vendedor SOLO ve compras fiadas ('credit_sale'). Admin/Supervisor ven fiados + abonos.
    const movs = state.creditMovements
      .filter(m => m.customerId === customerId && (editable ? true : m.type === 'credit_sale'))
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    if (movs.length === 0) {
      bodyEl.innerHTML = `<div class="p-6 text-center text-xs text-slate-500">Sin compras fiadas registradas para este cliente.</div>`;
    } else {
      bodyEl.innerHTML = movs.map(m => {
        const isSale = m.type === 'credit_sale';
        const dStr = m.date ? new Date(m.date).toLocaleString('es-VE') : '';
        const itemsHtml = isSale && Array.isArray(m.items) && m.items.length
          ? `<ul class="mt-1.5 space-y-0.5 text-[11px] text-slate-600">
              ${m.items.map(it => `<li>• <b>${esc(it.qtyLabel || it.qty)}</b> × ${esc(it.name)} — ${moneyUsd(it.lineTotalUsd)}</li>`).join('')}
            </ul>`
          : '';
        return `
          <div class="p-3 rounded-xl border ${isSale ? 'bg-amber-50/60 border-amber-200' : 'bg-emerald-50/60 border-emerald-200'}">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${isSale ? 'bg-amber-200/80 text-amber-900' : 'bg-emerald-200/80 text-emerald-900'}">
                  ${isSale ? 'COMPRA FIADA' : 'ABONO / PAGO'}
                </span>
                ${m.invoiceNum ? `<span class="ml-1 text-[10px] font-mono text-slate-500">#${esc(m.invoiceNum)}</span>` : ''}
                <div class="text-[10px] text-slate-500 mt-0.5">${esc(dStr)} ${m.seller ? '• ' + esc(m.seller) : ''}</div>
              </div>
              <div class="text-right">
                <div class="font-black text-sm ${isSale ? 'text-rose-600' : 'text-emerald-700'}">${isSale ? '+' : '-'}${moneyUsd(m.amountUsd)}</div>
                <div class="text-[10px] text-slate-500">${moneyBs(m.amountUsd)}</div>
              </div>
            </div>
            ${itemsHtml}
            ${isSale && Array.isArray(m.installments) && m.installments.length ? `
              <div class="mt-2 pt-2 border-t border-amber-200/70 grid grid-cols-2 gap-1.5 text-[10px]">
                ${m.installments.map(ins => {
                  const overdue = ins.status !== 'paid' && new Date(ins.dueDate) < new Date();
                  return `<div class="rounded-lg px-2 py-1 border ${overdue ? 'bg-rose-100 border-rose-300 text-rose-800' : 'bg-white/80 border-amber-200 text-slate-700'}">
                    <div class="font-extrabold">Cuota ${ins.num}/2: ${moneyUsd(ins.amountUsd)}</div>
                    <div>Vence: <b>${fmtShortDate(ins.dueDate)}</b> ${overdue ? '(VENCIDA)' : '(15 días)'}</div>
                  </div>`;
                }).join('')}
              </div>` : ''}
            ${m.method && !isSale ? `<p class="text-[11px] text-emerald-800 mt-1">Método: <b>${esc(m.method)}</b></p>` : ''}
            ${m.note ? `<p class="text-[11px] text-slate-600 mt-1 italic">${esc(m.note)}</p>` : ''}
          </div>`;
      }).join('');
    }

    const modal = document.getElementById('modal-credit-history');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closeCreditHistory = function () {
    const modal = document.getElementById('modal-credit-history');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  // ==================== 5. CAJA DE COBRO → BOTÓN CRÉDITO ====================
  window.openPosCreditModal = function () {
    if (!ensureCreditState()) return;
    if (!state.cart || state.cart.length === 0) {
      notify('Agrega productos al carrito primero', 'warn');
      return;
    }
    const totals = typeof getCartTotals === 'function' ? getCartTotals() : { totalUsd: 0 };
    document.getElementById('pos-credit-total-usd').textContent = moneyUsd(totals.totalUsd);
    document.getElementById('pos-credit-total-bs').textContent = moneyBs(totals.totalUsd);
    const search = document.getElementById('pos-credit-search');
    if (search) search.value = '';
    const noteEl = document.getElementById('pos-credit-note');
    if (noteEl) noteEl.value = '';
    window.renderPosCreditCustomers();
    const modal = document.getElementById('modal-pos-credit');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closePosCreditModal = function () {
    const modal = document.getElementById('modal-pos-credit');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  window.renderPosCreditCustomers = function () {
    if (!ensureCreditState()) return;
    const container = document.getElementById('pos-credit-customer-list');
    if (!container) return;
    const q = (document.getElementById('pos-credit-search')?.value || '').trim().toLowerCase();
    const filtered = state.creditCustomers.filter(c => {
      if (!q) return true;
      return (c.name || '').toLowerCase().includes(q) || (c.docId || '').toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q);
    });
    if (filtered.length === 0) {
      container.innerHTML = `<div class="p-5 text-center text-xs text-slate-500">No hay clientes registrados en el apartado de Crédito.${canEditCredit() ? ' Ve a Menú → Crédito / Fiados para agregar uno.' : ''}</div>`;
      return;
    }
    container.innerHTML = filtered.map(c => {
      const bal = recalcCustomerBalance(c.id);
      const limit = Number(c.limitUsd) || 0;
      const avail = limit > 0 ? Math.max(0, Math.round((limit - bal) * 100) / 100) : null;
      return `
        <button type="button" onclick="window.confirmPosCreditSale('${esc(c.id)}')" class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/70 transition flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="font-bold text-sm text-slate-900 truncate">${esc(c.name)}</div>
            <div class="text-[11px] text-slate-500">${esc(c.docId || 'Sin cédula')} ${c.phone ? '• ' + esc(c.phone) : ''}</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-xs font-extrabold text-rose-600">Debe: ${moneyUsd(bal)}</div>
            <div class="text-[10px] font-semibold ${avail !== null ? 'text-blue-600' : 'text-slate-400'}">${avail !== null ? 'Disp: ' + moneyUsd(avail) : 'Sin límite'}</div>
          </div>
        </button>`;
    }).join('');
  };

  window.confirmPosCreditSale = function (customerId) {
    if (!ensureCreditState()) return;
    const c = state.creditCustomers.find(x => x.id === customerId);
    if (!c) return;
    if (!state.cart || state.cart.length === 0) return;

    const totals = typeof getCartTotals === 'function' ? getCartTotals() : { subtotalUsd: 0, discountUsd: 0, ivaUsd: 0, igtfUsd: 0, totalUsd: 0 };
    const totalUsd = Math.round((Number(totals.totalUsd) || 0) * 100) / 100;
    const bal = recalcCustomerBalance(c.id);
    const limit = Number(c.limitUsd) || 0;

    if (limit > 0 && (bal + totalUsd) > (limit + 0.009)) {
      const avail = Math.max(0, Math.round((limit - bal) * 100) / 100);
      if (!canEditCredit()) {
        notify(`Esta venta (${moneyUsd(totalUsd)}) supera el crédito disponible (${moneyUsd(avail)}) de ${c.name}.`, 'error');
        return;
      }
      if (!confirm(`Aviso: ${c.name} tiene límite ${moneyUsd(limit)} (disponible ${moneyUsd(avail)}). ¿Autorizar fiado por ${moneyUsd(totalUsd)}?`)) {
        return;
      }
    }

    const activeSeller = (document.getElementById('pos-active-seller')?.value) || (state.sellers && state.sellers[0]) || 'Vendedor General';
    const invoiceNum = String((state.invoiceCounter || 1)).padStart(5, '0');
    state.invoiceCounter = (state.invoiceCounter || 1) + 1;
    const note = (document.getElementById('pos-credit-note')?.value || '').trim();
    const nowIso = new Date().toISOString();

    const saleItems = state.cart.map(item => {
      const p = state.products.find(x => x.id === item.productId);
      const qty = Number(item.qty) || 0;
      const isBulk = item.isBulk || (p && p.unitType === 'bulk');
      const priceUsd = p ? Number(p.priceUsd) || 0 : 0;
      const lineTotalUsd = Math.round(priceUsd * qty * 100) / 100;
      if (p) {
        p.stock = Math.max(0, Math.round((Number(p.stock) - qty) * 1000) / 1000);
      }
      return {
        productId: item.productId,
        sku: p ? p.sku : '',
        name: p ? p.name : 'Producto',
        priceUsd,
        qty,
        qtyLabel: isBulk ? formatWeight(qty) : `x${qty}`,
        isBulk: !!isBulk,
        lineTotalUsd
      };
    });

    // Registrar en ventas marcando claramente que es CRÉDITO / FIADO (no contado)
    const rateBsNow = Number((state.settings && state.settings.rateBs) || state.exchangeRate || 1);
    const totalBsNow = typeof toBs === 'function' ? toBs(totalUsd) : Math.round(totalUsd * rateBsNow * 100) / 100;
    const ctrlNum = '00-' + String((state.controlCounter || state.invoiceCounter || 1)).padStart(6, '0');
    const saleRecord = {
      id: 'sale-' + Date.now(),
      number: invoiceNum,
      invoiceNumber: invoiceNum,
      controlNumber: ctrlNum,
      date: nowIso,
      cashier: activeSeller,
      seller: activeSeller,
      client: {
        name: c.name,
        doc: c.docId || 'N/A',
        phone: c.phone || 'N/A'
      },
      customerName: c.name,
      customerDoc: c.docId || '',
      creditCustomerId: c.id,
      isCredit: true,
      paymentMethod: 'Crédito / Fiado',
      payments: [{
        method: 'Crédito / Fiado',
        currency: 'USD',
        amount: totalUsd,
        amountUsd: totalUsd,
        ref: '2 cuotas (15 y 30 días)'
      }],
      items: saleItems,
      subtotalUsd: totals.subtotalUsd || totalUsd,
      discountUsd: totals.discountUsd || 0,
      ivaUsd: totals.ivaUsd || 0,
      igtfUsd: totals.igtfUsd || 0,
      totalUsd,
      totalBs: totalBsNow,
      rateBs: rateBsNow,
      rate: rateBsNow,
      note
    };
    if (!Array.isArray(state.sales)) state.sales = [];
    state.sales.unshift(saleRecord);

    // Plan de pago: 1 mes dividido en 2 cuotas (cada 15 días desde la compra)
    const half1 = Math.round((totalUsd / 2) * 100) / 100;
    const half2 = Math.round((totalUsd - half1) * 100) / 100;
    const installments = [
      { num: 1, amountUsd: half1, dueDate: addDaysIso(nowIso, 15), status: 'pending' },
      { num: 2, amountUsd: half2, dueDate: addDaysIso(nowIso, 30), status: 'pending' }
    ];

    // Registrar movimiento de fiado con 2 cuotas (15 y 30 días)
    state.creditMovements.unshift({
      id: 'cm-' + Date.now(),
      customerId: c.id,
      customerCode: c.code || '',
      type: 'credit_sale',
      amountUsd: totalUsd,
      rate: state.exchangeRate || 1,
      invoiceNum,
      seller: activeSeller,
      items: saleItems,
      installments,
      note,
      date: nowIso
    });
    recalcCustomerBalance(c.id);

    state.cart = [];
    if (typeof saveState === 'function') saveState();
    window.closePosCreditModal();
    if (typeof renderCart === 'function') renderCart();
    if (typeof renderPosProducts === 'function') renderPosProducts();
    if (typeof renderInventory === 'function') renderInventory();
    if (typeof renderSalesHistory === 'function') renderSalesHistory();
    window.renderCreditView();
    notify(`Fiado registrado a ${c.name} por ${moneyUsd(totalUsd)} (Fac. #${invoiceNum})`, 'success');
    if (typeof openReceiptModal === 'function') {
      try {
        openReceiptModal(saleRecord);
      } catch (recErr) {
        console.warn('No se pudo abrir la factura de crédito:', recErr);
      }
    }
  };

  // ==================== 6. BÁSCULA / CALCULADORA (CHARCUTERÍA Y VERDULERÍA) ====================
  window.openBasculaForProduct = function (productId) {
    if (!ensureCreditState()) return;
    const select = document.getElementById('bascula-product-select');
    if (!select) return;

    const prods = (state.products || []).slice().sort((a, b) => {
      const ab = a.unitType === 'bulk' ? 0 : 1;
      const bb = b.unitType === 'bulk' ? 0 : 1;
      if (ab !== bb) return ab - bb;
      return (a.name || '').localeCompare(b.name || '');
    });

    if (prods.length === 0) {
      notify('Primero agrega productos al inventario', 'warn');
      return;
    }

    select.innerHTML = prods.map(p => {
      const tag = p.unitType === 'bulk' ? ' [A Granel]' : '';
      return `<option value="${esc(p.id)}">${esc(p.name)}${tag} — ${moneyUsd(p.priceUsd)}/kg (Stock: ${p.stock})</option>`;
    }).join('');

    if (productId && prods.some(p => p.id === productId)) {
      select.value = productId;
    }

    document.getElementById('bascula-weight-input').value = '500';
    document.getElementById('bascula-unit-select').value = 'g';
    window.updateBasculaCalc();

    const modal = document.getElementById('modal-bascula');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => {
      const inp = document.getElementById('bascula-weight-input');
      if (inp) { inp.focus(); inp.select(); }
    }, 60);
  };

  window.closeBasculaModal = function () {
    const modal = document.getElementById('modal-bascula');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  window.setBasculaPreset = function (value, unit) {
    const inp = document.getElementById('bascula-weight-input');
    const sel = document.getElementById('bascula-unit-select');
    if (inp) inp.value = String(value);
    if (sel) sel.value = unit;
    window.updateBasculaCalc();
  };

  window.updateBasculaCalc = function () {
    const prodId = document.getElementById('bascula-product-select')?.value;
    const rawVal = Number(document.getElementById('bascula-weight-input')?.value) || 0;
    const unit = document.getElementById('bascula-unit-select')?.value || 'g';
    const prod = (state.products || []).find(p => p.id === prodId);

    const weightKg = unit === 'g' ? rawVal / 1000 : rawVal;
    const pricePerKg = prod ? (Number(prod.priceUsd) || 0) : 0;
    const totalUsd = Math.round(pricePerKg * weightKg * 100) / 100;

    const pEl = document.getElementById('bascula-price-per-kg');
    const wEl = document.getElementById('bascula-weight-summary');
    const tUsdEl = document.getElementById('bascula-total-usd');
    const tBsEl = document.getElementById('bascula-total-bs');

    if (pEl) pEl.textContent = `${moneyUsd(pricePerKg)} / kg`;
    if (wEl) wEl.textContent = `${rawVal} ${unit} (${weightKg.toFixed(3)} kg)`;
    if (tUsdEl) tUsdEl.textContent = moneyUsd(totalUsd);
    if (tBsEl) tBsEl.textContent = moneyBs(totalUsd);
  };

  window.addBasculaToCart = function () {
    if (!ensureCreditState()) return;
    const prodId = document.getElementById('bascula-product-select')?.value;
    const rawVal = Number(document.getElementById('bascula-weight-input')?.value) || 0;
    const unit = document.getElementById('bascula-unit-select')?.value || 'g';
    const prod = (state.products || []).find(p => p.id === prodId);
    if (!prod) {
      notify('Selecciona un producto', 'warn');
      return;
    }
    const weightKg = Math.round((unit === 'g' ? rawVal / 1000 : rawVal) * 1000) / 1000;
    if (weightKg <= 0) {
      notify('Ingresa un peso mayor a 0', 'warn');
      return;
    }
    if (Number(prod.stock) < weightKg) {
      notify(`Stock insuficiente. Disponible: ${prod.stock} kg`, 'warn');
      return;
    }

    const existing = state.cart.find(c => c.productId === prodId && c.isBulk);
    if (existing) {
      const nextQty = Math.round((existing.qty + weightKg) * 1000) / 1000;
      if (nextQty > Number(prod.stock)) {
        notify(`Stock máximo alcanzado (${prod.stock} kg)`, 'warn');
        return;
      }
      existing.qty = nextQty;
      existing.weightLabel = formatWeight(nextQty);
    } else {
      state.cart.push({
        productId: prodId,
        qty: weightKg,
        isBulk: true,
        weightLabel: formatWeight(weightKg)
      });
    }

    if (typeof saveState === 'function') saveState();
    if (typeof renderCart === 'function') renderCart();
    window.closeBasculaModal();
    notify(`Agregado: ${prod.name} (${formatWeight(weightKg)}) — ${moneyUsd(prod.priceUsd * weightKg)}`, 'success');
  };

  // ==================== 7. EVENTOS INICIALES ====================
  function bindEvents() {
    const formCust = document.getElementById('form-credit-customer');
    if (formCust && !formCust.dataset.bound) {
      formCust.dataset.bound = '1';
      formCust.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!canEditCredit()) {
          notify('Solo Supervisor o Administrador puede guardar clientes de crédito', 'warn');
          return;
        }
        ensureCreditState();
        const id = document.getElementById('credit-cust-id').value;
        const payload = {
          name: document.getElementById('credit-cust-name').value.trim(),
          docId: document.getElementById('credit-cust-doc').value.trim(),
          phone: document.getElementById('credit-cust-phone').value.trim(),
          limitUsd: Math.max(0, Number(document.getElementById('credit-cust-limit').value) || 0),
          notes: document.getElementById('credit-cust-notes').value.trim()
        };
        if (!payload.name) {
          notify('Ingresa el nombre del cliente', 'warn');
          return;
        }
        if (id) {
          const idx = state.creditCustomers.findIndex(x => x.id === id);
          if (idx !== -1) { state.creditCustomers[idx] = { ...state.creditCustomers[idx], ...payload }; syncToBaseClients(state.creditCustomers[idx]); }
          notify('Cliente de crédito actualizado', 'success');
        } else {
          const newCode = nextCreditCode();
          const newRec = {
            id: 'cc-' + Date.now(),
            code: newCode,
            ...payload,
            balanceUsd: 0,
            createdAt: new Date().toISOString()
          };
          state.creditCustomers.unshift(newRec);
          syncToBaseClients(newRec);
          notify(`Cliente registrado en Crédito (${newCode}) y sincronizado`, 'success');
        }
        if (typeof saveState === 'function') saveState();
        if (typeof forcePushActiveWorkspaceToSupabase === 'function') { forcePushActiveWorkspaceToSupabase().catch(() => {}); } else if (typeof syncWithSupabaseCloud === 'function') { try { syncWithSupabaseCloud(true); } catch (_) {} }
        window.closeCreditCustomerModal();
        window.renderCreditView();
      });
    }

    const formPay = document.getElementById('form-credit-payment');
    if (formPay && !formPay.dataset.bound) {
      formPay.dataset.bound = '1';
      formPay.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!canEditCredit()) {
          notify('Solo Supervisor o Administrador puede registrar abonos', 'warn');
          return;
        }
        ensureCreditState();
        const custId = document.getElementById('credit-pay-cust-id').value;
        const c = state.creditCustomers.find(x => x.id === custId);
        if (!c) return;
        const amountUsd = Math.round((Number(document.getElementById('credit-pay-amount').value) || 0) * 100) / 100;
        if (amountUsd <= 0) {
          notify('Ingresa un monto mayor a 0', 'warn');
          return;
        }
        const activeSeller = (document.getElementById('pos-active-seller')?.value) || (state.sellers && state.sellers[0]) || 'Administrador';
        state.creditMovements.unshift({
          id: 'cm-' + Date.now(),
          customerId: c.id,
          type: 'payment',
          amountUsd,
          rate: state.exchangeRate || 1,
          seller: activeSeller,
          method: document.getElementById('credit-pay-method').value,
          note: document.getElementById('credit-pay-note').value.trim(),
          date: new Date().toISOString()
        });
        recalcCustomerBalance(c.id);
        if (typeof saveState === 'function') saveState();
        window.closeCreditPaymentModal();
        window.renderCreditView();
        notify(`Abono de ${moneyUsd(amountUsd)} registrado para ${c.name}`, 'success');
      });
    }

    const catSel = document.getElementById('prod-cat');
    if (catSel && !catSel.dataset.unitBound) {
      catSel.dataset.unitBound = '1';
      catSel.addEventListener('change', function () {
        const isEditing = !!(document.getElementById('prod-id')?.value);
        // Al crear nuevo producto o cambiar a/desde Charcutería-Verdulería, ajusta automático
        if (!isEditing || window.isWeightCategory(catSel.value)) {
          window.applyCategoryUnitAuto(catSel.value);
        }
      });
    }
    // Actualizar step de stock según Unidad / A Granel en modal de producto
    const unitRadios = document.querySelectorAll('input[name="prod-unit-type"]');
    unitRadios.forEach(r => {
      if (r.dataset.bound) return;
      r.dataset.bound = '1';
      r.addEventListener('change', window.syncProductUnitTypeUI);
    });
  }

  function normalizeCat(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  window.isWeightCategory = function (catName) {
    const c = normalizeCat(catName);
    return /(charcuter|verdul|carnic|carne|queso|embutid|choriz|jamon|pollo|pescad|fruta|verdur|hortaliz|granel|por peso|kilo)/.test(c);
  };

  window.applyCategoryUnitAuto = function (catName) {
    const rUnit = document.getElementById('prod-unit-unit');
    const rBulk = document.getElementById('prod-unit-bulk');
    if (!rUnit || !rBulk) return;
    if (window.isWeightCategory(catName)) {
      rBulk.checked = true;
      rUnit.checked = false;
    } else {
      rUnit.checked = true;
      rBulk.checked = false;
    }
    window.syncProductUnitTypeUI();
  };

  window.syncProductUnitTypeUI = function () {
    const bulkRadio = document.getElementById('prod-unit-bulk');
    const isBulk = !!(bulkRadio && bulkRadio.checked);
    const stockInp = document.getElementById('prod-stock');
    const minInp = document.getElementById('prod-min');
    const priceLabel = document.getElementById('prod-price-label');
    const stockLabel = document.getElementById('prod-stock-label');
    const minLabel = document.getElementById('prod-min-label');
    const hint = document.getElementById('prod-unit-hint');

    if (stockInp) {
      stockInp.step = isBulk ? '0.001' : '1';
      stockInp.placeholder = isBulk ? 'Ej. 30.500 kg' : 'Ej. 20';
    }
    if (minInp) {
      minInp.step = isBulk ? '0.001' : '1';
      minInp.placeholder = isBulk ? 'Ej. 5.000 kg' : 'Ej. 5';
    }
    if (priceLabel) priceLabel.textContent = isBulk ? 'Precio Venta ($ / kg)' : 'Precio Venta ($)';
    if (stockLabel) stockLabel.textContent = isBulk ? 'Stock Actual (kg)' : 'Stock Actual (uni)';
    if (minLabel) minLabel.textContent = isBulk ? 'Stock Mínimo (kg)' : 'Stock Mínimo (uni)';
    if (hint) {
      hint.textContent = isBulk
        ? '✓ Modo por KILO activo (ej. 30 kg de queso, 50 kg de tomate). Puedes cambiar a Unidad si aplica.'
        : 'Modo por UNIDAD activo (víveres y productos empaquetados).';
      hint.className = isBulk
        ? 'w-full text-[10px] font-bold text-emerald-700 mt-0.5'
        : 'w-full text-[10px] font-semibold text-slate-500 mt-0.5';
    }
  };


  // Auto-inyectar 'credit' y 'cashconfig' en menus guardados previamente en localStorage
  function ensureNewMenuItems() {
    if (typeof state === 'undefined' || !state || !state.uiConfig) return;
    if (!Array.isArray(state.uiConfig.menuItems)) return;
    let changed = false;

    if (!state.uiConfig.menuItems.some(i => i && i.id === 'credit')) {
      const idxTx = state.uiConfig.menuItems.findIndex(i => i && i.id === 'transactions');
      const itemCredit = { id: 'credit', label: 'Crédito', icon: 'hand-coins', type: 'builtin' };
      if (idxTx !== -1) state.uiConfig.menuItems.splice(idxTx + 1, 0, itemCredit);
      else state.uiConfig.menuItems.push(itemCredit);
      changed = true;
    }

    if (!state.uiConfig.menuItems.some(i => i && i.id === 'cashconfig')) {
      const idxSales = state.uiConfig.menuItems.findIndex(i => i && i.id === 'sales');
      const itemCash = { id: 'cashconfig', label: 'Ajustes de Caja', icon: 'wallet', type: 'builtin' };
      if (idxSales !== -1) state.uiConfig.menuItems.splice(idxSales + 1, 0, itemCash);
      else state.uiConfig.menuItems.push(itemCash);
      changed = true;
    }

    if (changed) {
      if (typeof saveState === 'function') saveState();
      if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
      if (typeof renderHomeGrid === 'function') renderHomeGrid();
      if (typeof applyMenuLayout === 'function') applyMenuLayout();
      if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bindEvents(); ensureNewMenuItems(); setTimeout(ensureNewMenuItems, 350); });
  } else {
    bindEvents();
    ensureNewMenuItems();
    setTimeout(ensureNewMenuItems, 350);
  }
})();