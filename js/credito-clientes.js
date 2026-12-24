// =========================================================================
// CTK COBROS v10.4.10 — MÓDULO INDEPENDIENTE: CRÉDITO DE CLIENTES
// Separado de Clientes de Venta (state.creditCustomers !== state.clients)
// Mantiene ambos módulos sincronizados por ficha sin mezclar historiales
// =========================================================================
(function () {
  'use strict';

  function ensureCreditArrays() {
    if (typeof state === 'undefined' || !state) return false;
    if (!Array.isArray(state.creditCustomers)) state.creditCustomers = [];
    if (!Array.isArray(state.creditMovements)) state.creditMovements = [];
    if (typeof state.creditSeq !== 'number') state.creditSeq = Number(state.creditSeq || 0);
    return true;
  }

  function norm(v) {
    return String(v || '').trim().toLowerCase();
  }

  function nextCode() {
    ensureCreditArrays();
    state.creditSeq = (Number(state.creditSeq) || 0) + 1;
    return 'CRE-' + String(state.creditSeq).padStart(4, '0');
  }

  function findCreditCustomer(name, docId, phone) {
    if (!ensureCreditArrays()) return null;
    const n = norm(name);
    const d = norm(docId);
    const p = norm(phone);
    return state.creditCustomers.find(c => {
      if (!c) return false;
      if (d && norm(c.docId || c.doc) === d) return true;
      if (p && norm(c.phone) === p) return true;
      if (n && norm(c.name) === n) return true;
      return false;
    }) || null;
  }

  function saveCreditCustomerRecord(payload, options) {
    if (!ensureCreditArrays()) return { ok: false, reason: 'no_state' };
    const name = String((payload && payload.name) || '').trim();
    const docId = String((payload && (payload.docId || payload.doc)) || '').trim();
    const phone = String((payload && payload.phone) || '').trim();
    if (!name) return { ok: false, reason: 'empty_name' };

    const existing = findCreditCustomer(name, docId, phone);
    let rec;
    let isNew = false;

    if (existing) {
      existing.name = name || existing.name;
      if (docId) existing.docId = docId;
      if (phone) existing.phone = phone;
      if (payload.limitUsd !== undefined) existing.limitUsd = Math.max(0, Number(payload.limitUsd) || 0);
      if (payload.notes !== undefined) existing.notes = String(payload.notes || '').trim();
      existing.updatedAt = new Date().toISOString();
      rec = existing;
    } else {
      rec = {
        id: 'cc-' + Date.now() + '-' + Math.floor(Math.random() * 999),
        code: payload.code || nextCode(),
        name,
        docId,
        phone,
        limitUsd: Math.max(0, Number(payload.limitUsd) || 0),
        notes: String(payload.notes || '').trim(),
        balanceUsd: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      state.creditCustomers.unshift(rec);
      isNew = true;
    }

    if (typeof saveState === 'function') saveState();
    // Si fue explícito, reflejar solo la ficha de contacto en Clientes de Venta (sin mezclar deudas)
    if (options && options.mirrorToClients && window.CTKClientes && typeof window.CTKClientes.mirrorContactFromCredit === 'function') {
      window.CTKClientes.mirrorContactFromCredit(rec);
    }
    if (typeof forcePushActiveWorkspaceToSupabase === 'function') {
      forcePushActiveWorkspaceToSupabase().catch(() => {});
    }
    return { ok: true, isNew, customer: rec };
  }

  function listCreditCustomers() {
    if (!ensureCreditArrays()) return [];
    return state.creditCustomers.slice();
  }

  window.CTKCreditoClientes = {
    findCreditCustomer,
    saveCreditCustomerRecord,
    listCreditCustomers,
    mirrorContactFromSale: function (saleClient) {
      if (!ensureCreditArrays() || !saleClient || !saleClient.name) return null;
      const res = saveCreditCustomerRecord({
        name: saleClient.name,
        docId: saleClient.doc || saleClient.docId || '',
        phone: saleClient.phone || ''
      }, { mirrorToClients: false });
      return res.ok ? res.customer : null;
    }
  };
})();
