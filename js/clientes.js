// =========================================================================
// CTK COBROS v10.4.10 — MÓDULO INDEPENDIENTE: CLIENTES DE VENTA
// Separado de Crédito / Fiados (state.clients !== state.creditCustomers)
// =========================================================================
(function () {
  'use strict';

  function ensureClientsArray() {
    if (typeof state === 'undefined' || !state) return false;
    if (!Array.isArray(state.clients)) state.clients = [];
    return true;
  }

  function norm(v) {
    return String(v || '').trim().toLowerCase();
  }

  function findClient(name, doc, phone) {
    if (!ensureClientsArray()) return null;
    const n = norm(name);
    const d = norm(doc);
    const p = norm(phone);
    return state.clients.find(c => {
      if (!c) return false;
      if (d && norm(c.doc || c.docId || c.cedula) === d) return true;
      if (p && norm(c.phone || c.telefono) === p) return true;
      if (n && norm(c.name || c.nombre) === n) return true;
      return false;
    }) || null;
  }

  function saveSaleClient(payload, options) {
    if (!ensureClientsArray()) return { ok: false, reason: 'no_state' };
    const name = String((payload && payload.name) || '').trim();
    const doc = String((payload && (payload.doc || payload.docId)) || '').trim();
    const phone = String((payload && payload.phone) || '').trim();
    if (!name) return { ok: false, reason: 'empty_name' };

    const existing = findClient(name, doc, phone);
    let record;
    let isNew = false;

    if (existing) {
      existing.name = name || existing.name;
      if (doc) { existing.doc = doc; existing.docId = doc; }
      if (phone) existing.phone = phone;
      existing.updatedAt = new Date().toISOString();
      record = existing;
    } else {
      record = {
        id: 'cl-' + Date.now() + '-' + Math.floor(Math.random() * 999),
        name,
        doc,
        docId: doc,
        phone,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      state.clients.push(record);
      isNew = true;
    }

    if (typeof saveState === 'function') saveState();
    // Si fue pedido explícitamente y el módulo de crédito existe, sincronizar ficha de contacto (sin mezclar deudas ni historial)
    if (options && options.mirrorToCredit && window.CTKCreditoClientes && typeof window.CTKCreditoClientes.mirrorContactFromSale === 'function') {
      window.CTKCreditoClientes.mirrorContactFromSale(record);
    }
    if (typeof forcePushActiveWorkspaceToSupabase === 'function') {
      forcePushActiveWorkspaceToSupabase().catch(() => {});
    }
    return { ok: true, isNew, client: record };
  }

  function listClients() {
    if (!ensureClientsArray()) return [];
    return state.clients.slice();
  }

  window.CTKClientes = {
    findClient,
    saveSaleClient,
    listClients,
    mirrorContactFromCredit: function (creditRec) {
      if (!ensureClientsArray() || !creditRec || !creditRec.name) return null;
      const res = saveSaleClient({
        name: creditRec.name,
        doc: creditRec.docId || creditRec.doc || '',
        phone: creditRec.phone || ''
      }, { mirrorToCredit: false });
      return res.ok ? res.client : null;
    }
  };
})();
