/* =========================================================================
 * CTK Cobros — Módulo de Proveedores, Distribuidores y Pedidos (v10.14.6)
 * Visible para Vendedor, Supervisor y Administrador.
 * Guarda los datos aislados por tienda en state.suppliers / state.supplierOrders.
 * ========================================================================= */
(function () {
  if (window.__ctkProveedoresLoaded) return;
  window.__ctkProveedoresLoaded = true;

  let currentSubTab = 'list';
  let editingId = null;

  const DEFAULT_SUP_CATS = [
    'Alimentos / Víveres',
    'Bebidas',
    'Limpieza',
    'Electrónica',
    'Repuestos',
    'Farmacia',
    'Ropa / Calzado',
    'Otro'
  ];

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

  function ensureData() {
    const st = getStateRef();
    if (!st) return { suppliers: [], orders: [], cats: [...DEFAULT_SUP_CATS] };
    if (!Array.isArray(st.suppliers)) st.suppliers = [];
    if (!Array.isArray(st.supplierOrders)) st.supplierOrders = [];
    if (!Array.isArray(st.supplierCategories) || !st.supplierCategories.length) {
      st.supplierCategories = [...DEFAULT_SUP_CATS];
    }
    return { suppliers: st.suppliers, orders: st.supplierOrders, cats: st.supplierCategories };
  }

  function cleanWaNumber(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0') && digits.length === 11) return '58' + digits.slice(1);
    if (digits.length === 10) return '58' + digits;
    return digits;
  }

  function ensureViewContainer() {
    let view = document.getElementById('view-proveedores');
    if (view) return view;
    const anchor = document.getElementById('view-credit') || document.getElementById('view-inventory') || document.querySelector('main');
    if (!anchor || !anchor.parentNode) return null;
    view = document.createElement('section');
    view.id = 'view-proveedores';
    view.className = 'tab-view hidden max-w-6xl mx-auto p-3 sm:p-5 space-y-4';
    anchor.parentNode.insertBefore(view, anchor.nextSibling);
    return view;
  }

  function buildCategoryOptions(selected, includeTodos) {
    const { cats } = ensureData();
    const list = includeTodos ? ['Todos', ...cats] : cats;
    return list.map(c => `<option value="${esc(c)}" ${c === selected ? 'selected' : ''}>${esc(c === 'Todos' ? 'Todas las categorías' : c)}</option>`).join('');
  }

  function refreshCategorySelects(selectVal) {
    const fCat = document.getElementById('prov-f-cat');
    const filter = document.getElementById('prov-cat-filter');
    if (fCat) fCat.innerHTML = buildCategoryOptions(selectVal || fCat.value || 'Alimentos / Víveres', false);
    if (filter) filter.innerHTML = buildCategoryOptions(filter.value || 'Todos', true);
  }

  function buildShell(view) {
    if (view.dataset.built === '1') return;
    view.dataset.built = '1';
    view.innerHTML = `
      <div class="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg sm:text-xl font-extrabold tracking-tight">🚚 Proveedores y Contactos</h2>
          <p class="text-xs text-blue-100/90 mt-0.5">Registra proveedores y distribuidores con dirección, categorías personalizadas y solicitudes de mercancía por WhatsApp.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="btn-prov-export-csv" type="button" class="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl cursor-pointer">Exportar CSV</button>
          <button id="btn-prov-new-supplier" type="button" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl cursor-pointer">+ Nuevo Proveedor</button>
        </div>
      </div>

      <div id="prov-kpis" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"></div>

      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button id="prov-tab-list" type="button" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer bg-blue-600 text-white">Directorio de Proveedores</button>
        <button id="prov-tab-orders" type="button" class="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer bg-slate-100 text-slate-700 hover:bg-slate-200">Solicitudes de Mercancía / Envíos</button>
      </div>

      <!-- TAB 1: Proveedores -->
      <div id="prov-panel-list" class="space-y-3">
        <div class="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-2 items-center">
          <input id="prov-search" type="text" placeholder="Buscar por nombre, tipo, contacto, RIF, dirección..." class="flex-1 min-w-[200px] px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl" />
          <select id="prov-cat-filter" class="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold">${buildCategoryOptions('Todos', true)}</select>
          <button id="btn-prov-add-cat" type="button" class="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold rounded-xl cursor-pointer">+ Categoría</button>
        </div>

        <div id="prov-form-wrap" class="bg-white p-4 rounded-2xl border border-blue-200 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <h3 id="prov-form-title" class="text-sm font-extrabold text-slate-800">Registrar Proveedor / Distribuidor</h3>
            <button id="btn-prov-form-cancel" type="button" class="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Limpiar</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Nombre / Empresa *</label>
              <input id="prov-f-name" type="text" placeholder="Ej. Distribuidora Central C.A." class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Tipo de Proveedor</label>
              <select id="prov-f-type" class="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                <option value="Distribuidor">Distribuidor</option>
                <option value="Mayorista">Mayorista</option>
                <option value="Fabricante">Fabricante</option>
                <option value="Importador">Importador</option>
                <option value="Proveedor Local">Proveedor Local</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Categoría de Proveedor</label>
              <div class="flex gap-1">
                <select id="prov-f-cat" class="flex-1 px-3 py-2 border border-slate-200 rounded-xl bg-white">${buildCategoryOptions('Alimentos / Víveres', false)}</select>
                <button id="btn-prov-add-cat-inline" type="button" title="Agregar categoría" class="px-2.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-extrabold rounded-xl cursor-pointer">+</button>
              </div>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">RIF / Cédula</label>
              <input id="prov-f-rif" type="text" placeholder="Ej. J-12345678-9" class="w-full px-3 py-2 border border-slate-200 rounded-xl uppercase" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Persona de Contacto / Asesor</label>
              <input id="prov-f-contact" type="text" placeholder="Ej. Carlos Pérez" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Número de Teléfono / WhatsApp *</label>
              <input id="prov-f-phone" type="text" placeholder="Ej. 0414-1234567" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Correo electrónico</label>
              <input id="prov-f-email" type="email" placeholder="ventas@proveedor.com" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Días de despacho / visita</label>
              <input id="prov-f-days" type="text" placeholder="Ej. Martes y Viernes" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Condición de pago</label>
              <select id="prov-f-terms" class="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                <option value="Contado">Contado</option>
                <option value="Crédito 7 días">Crédito 7 días</option>
                <option value="Crédito 15 días">Crédito 15 días</option>
                <option value="Crédito 30 días">Crédito 30 días</option>
                <option value="Consignación">Consignación</option>
              </select>
            </div>
            <div class="sm:col-span-2 lg:col-span-3">
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Dirección / Ciudad / Ubicación</label>
              <input id="prov-f-address" type="text" placeholder="Ej. Av. Principal, Galpón 4, Acarigua, Portuguesa" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
          </div>
          <div class="text-xs">
            <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Datos de pago / Productos que surte / Notas</label>
            <textarea id="prov-f-notes" rows="2" placeholder="Ej. Pago Móvil Banesco 0414-..., surte harinas, aceite y granos." class="w-full px-3 py-2 border border-slate-200 rounded-xl"></textarea>
          </div>
          <div class="flex justify-end gap-2">
            <button id="btn-prov-form-save" type="button" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer">Registrar / Guardar Proveedor</button>
          </div>
        </div>

        <div id="prov-cards-grid" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
      </div>

      <!-- TAB 2: Solicitudes de Mercancía -->
      <div id="prov-panel-orders" class="hidden space-y-3">
        <div class="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm space-y-3 text-xs">
          <h3 class="text-sm font-extrabold text-slate-800">📦 Nueva Solicitud de Mercancía / Pedido</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Proveedor *</label>
              <select id="prov-ord-supplier" class="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"></select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Monto estimado ($ USD)</label>
              <input id="prov-ord-amount" type="number" min="0" step="0.01" placeholder="0.00" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Fecha esperada de entrega</label>
              <input id="prov-ord-eta" type="date" class="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-500 mb-0.5">Productos / cantidades solicitadas *</label>
            <textarea id="prov-ord-items" rows="2" placeholder="Ej: 10 bultos Harina PAN, 5 cajas Aceite 1L, 3 bultos Azúcar..." class="w-full px-3 py-2 border border-slate-200 rounded-xl"></textarea>
          </div>
          <div class="flex flex-wrap gap-2 items-center justify-between">
            <input id="prov-ord-note" type="text" placeholder="Nro. guía, transporte o nota opcional..." class="flex-1 min-w-[200px] px-3 py-2 border border-slate-200 rounded-xl" />
            <button id="btn-prov-ord-create" type="button" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer">+ Registrar Solicitud</button>
          </div>
        </div>

        <div id="prov-orders-list" class="space-y-2"></div>
      </div>
    `;

    const promptAddCategory = () => {
      const name = prompt('Nombre de la nueva categoría de proveedor (Ej. Ferretería, Cosméticos, Juguetes):');
      if (!name || !name.trim()) return;
      const clean = name.trim();
      const { cats } = ensureData();
      if (!cats.some(c => c.toLowerCase() === clean.toLowerCase())) {
        cats.push(clean);
        persist();
      }
      refreshCategorySelects(clean);
      toast(`Categoría "${clean}" agregada`);
    };

    document.getElementById('prov-tab-list').addEventListener('click', () => switchSubTab('list'));
    document.getElementById('prov-tab-orders').addEventListener('click', () => switchSubTab('orders'));
    document.getElementById('prov-search').addEventListener('input', renderList);
    document.getElementById('prov-cat-filter').addEventListener('change', renderList);
    document.getElementById('btn-prov-add-cat').addEventListener('click', promptAddCategory);
    document.getElementById('btn-prov-add-cat-inline').addEventListener('click', promptAddCategory);
    document.getElementById('btn-prov-new-supplier').addEventListener('click', () => openSupplierForm(null));
    document.getElementById('btn-prov-form-cancel').addEventListener('click', () => openSupplierForm(null));
    document.getElementById('btn-prov-form-save').addEventListener('click', saveSupplierFromForm);
    document.getElementById('btn-prov-ord-create').addEventListener('click', createOrder);
    document.getElementById('btn-prov-export-csv').addEventListener('click', exportSuppliersCsv);
  }

  function switchSubTab(tab) {
    currentSubTab = tab;
    const isList = tab === 'list';
    document.getElementById('prov-panel-list')?.classList.toggle('hidden', !isList);
    document.getElementById('prov-panel-orders')?.classList.toggle('hidden', isList);
    const bList = document.getElementById('prov-tab-list');
    const bOrd = document.getElementById('prov-tab-orders');
    if (bList) bList.className = `px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${isList ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`;
    if (bOrd) bOrd.className = `px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${!isList ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`;
    if (!isList) renderOrders();
    else renderList();
  }

  function openSupplierForm(sup) {
    switchSubTab('list');
    editingId = sup ? sup.id : null;
    document.getElementById('prov-form-title').textContent = sup ? 'Editar Proveedor' : 'Registrar Proveedor / Distribuidor';
    document.getElementById('prov-f-name').value = sup ? (sup.name || '') : '';
    document.getElementById('prov-f-type').value = sup ? (sup.supplierType || 'Distribuidor') : 'Distribuidor';
    refreshCategorySelects(sup ? (sup.category || 'Alimentos / Víveres') : 'Alimentos / Víveres');
    document.getElementById('prov-f-rif').value = sup ? (sup.rif || '') : '';
    document.getElementById('prov-f-contact').value = sup ? (sup.contact || '') : '';
    document.getElementById('prov-f-phone').value = sup ? (sup.phone || '') : '';
    document.getElementById('prov-f-email').value = sup ? (sup.email || '') : '';
    document.getElementById('prov-f-address').value = sup ? (sup.address || sup.city || '') : '';
    document.getElementById('prov-f-days').value = sup ? (sup.days || '') : '';
    document.getElementById('prov-f-terms').value = sup ? (sup.terms || 'Contado') : 'Contado';
    document.getElementById('prov-f-notes').value = sup ? (sup.notes || '') : '';
    document.getElementById('prov-form-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }


  // =========================================================================
  // Alertas de vencimiento de crédito (2 días antes o vencido) + Plantilla WA/Email
  // =========================================================================
  function parseCreditDays(terms) {
    const m = String(terms || '').match(/cr[eé]dito\s+(\d+)\s*d/i);
    return m ? parseInt(m[1], 10) : 0;
  }

  function getSupplierCreditAlert(s) {
    if (!s || s.creditPaid) return null;
    const days = parseCreditDays(s.terms);
    if (!days) return null;
    const startRaw = s.creditStartDate || s.createdAt;
    if (!startRaw) return null;
    const startMs = new Date(startRaw).getTime();
    if (!Number.isFinite(startMs)) return null;
    const dueMs = startMs + days * 24 * 60 * 60 * 1000;
    const daysLeft = Math.ceil((dueMs - Date.now()) / (24 * 60 * 60 * 1000));
    const dueDateStr = new Date(dueMs).toLocaleDateString('es-VE');
    return {
      days,
      daysLeft,
      dueDateStr,
      isOverdue: daysLeft < 0,
      isDueSoon: daysLeft <= 2
    };
  }

  function buildSupplierTemplate(s) {
    const st = getStateRef() || {};
    const biz = (st.settings && st.settings.bizName) || 'CTK Cobros';
    const alert = getSupplierCreditAlert(s);
    const lines = [
      `📋 *REGISTRO DE PROVEEDOR — ${biz}*`,
      `• Empresa: ${s.name || '—'}`,
      `• Tipo: ${s.supplierType || 'Distribuidor'} | Categoría: ${s.category || 'Otro'}`,
      s.rif ? `• RIF / Doc: ${s.rif}` : null,
      s.contact ? `• Asesor: ${s.contact}` : null,
      s.phone ? `• Teléfono / WA: ${s.phone}` : null,
      s.email ? `• Correo: ${s.email}` : null,
      (s.address || s.city) ? `• Dirección: ${s.address || s.city}` : null,
      s.days ? `• Días de despacho: ${s.days}` : null,
      `• Condición de pago: ${s.terms || 'Contado'}${alert ? ' (Vence: ' + alert.dueDateStr + ')' : ''}`,
      s.notes ? `• Pago Móvil / Productos / Notas:\n${s.notes}` : null,
      ``,
      `Fecha de registro: ${new Date().toLocaleString('es-VE', { hour12: true })}`
    ].filter(Boolean);
    return lines.join('\n');
  }

  async function trySendSupplierEmailJS(s, bodyText) {
    try {
      const st = getStateRef() || {};
      const ejs = st.settings && st.settings.emailJs;
      if (!ejs || !ejs.serviceId || !ejs.templateId || !ejs.publicKey || !s.email) return false;
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: ejs.serviceId,
          template_id: ejs.templateId,
          user_id: ejs.publicKey,
          template_params: {
            to_email: s.email,
            to_name: s.contact || s.name,
            subject: `Registro de proveedor: ${s.name}`,
            message: bodyText
          }
        })
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  function openSupplierShareModal(s, emailSentOk) {
    const bodyText = buildSupplierTemplate(s);
    const wa = cleanWaNumber(s.phone);
    const waHref = wa ? `https://wa.me/${encodeURIComponent(wa)}?text=${encodeURIComponent(bodyText)}` : `https://wa.me/?text=${encodeURIComponent(bodyText)}`;
    const mailHref = `mailto:${encodeURIComponent(s.email || '')}?subject=${encodeURIComponent('Registro de Proveedor — ' + (s.name || ''))}&body=${encodeURIComponent(bodyText)}`;

    let ov = document.getElementById('ctk-prov-share-modal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'ctk-prov-share-modal';
      ov.style.cssText = 'position:fixed;inset:0;z-index:9997;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,0.72);backdrop-filter:blur(6px);font-family:system-ui,-apple-system,sans-serif;';
      ov.addEventListener('click', (ev) => { if (ev.target === ov) ov.remove(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div style="width:100%;max-width:420px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);border-radius:20px;overflow:hidden;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
        <div style="padding:14px 16px;background:linear-gradient(90deg,#065f46,#0f766e);display:flex;align-items:center;justify-content:space-between;">
          <strong style="font-size:14px;">✅ Proveedor Guardado — Enviar Ficha</strong>
          <button type="button" id="ctk-prov-share-close" style="background:none;border:none;color:#d1fae5;font-size:18px;font-weight:700;cursor:pointer;">×</button>
        </div>
        <div style="padding:16px;display:flex;flex-direction:column;gap:10px;font-size:12px;">
          ${emailSentOk ? '<div style="padding:8px 10px;border-radius:10px;background:rgba(16,185,129,0.2);color:#6ee7b7;font-weight:700;">📧 Correo enviado automáticamente a ' + esc(s.email) + '</div>' : ''}
          <pre style="white-space:pre-wrap;background:#1e293b;border:1px solid #334155;border-radius:12px;padding:10px;font-size:11px;color:#e2e8f0;max-height:190px;overflow-y:auto;margin:0;">${esc(bodyText)}</pre>
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;padding:10px 12px;border-radius:12px;background:#059669;color:#fff;font-weight:800;text-decoration:none;">📲 Enviar por WhatsApp</a>
          <a href="${mailHref}" style="display:block;text-align:center;padding:10px 12px;border-radius:12px;background:#2563eb;color:#fff;font-weight:800;text-decoration:none;">✉️ Enviar por Correo</a>
          <button type="button" id="ctk-prov-share-done" style="padding:9px 12px;border-radius:12px;background:#334155;color:#e2e8f0;border:none;font-weight:600;cursor:pointer;">Cerrar</button>
        </div>
      </div>
    `;
    document.getElementById('ctk-prov-share-close')?.addEventListener('click', () => ov.remove());
    document.getElementById('ctk-prov-share-done')?.addEventListener('click', () => ov.remove());
  }

  function renderCreditAlertsBanner() {
    const kpiBox = document.getElementById('prov-kpis');
    if (!kpiBox) return;
    const { suppliers } = ensureData();
    const alerts = suppliers.map(s => ({ s, alert: getSupplierCreditAlert(s) })).filter(x => x.alert && x.alert.isDueSoon);
    let banner = document.getElementById('prov-credit-alerts-banner');
    if (!alerts.length) {
      if (banner) banner.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'prov-credit-alerts-banner';
      kpiBox.parentNode.insertBefore(banner, kpiBox);
    }
    banner.className = 'bg-rose-50 border-2 border-rose-300 rounded-2xl p-3.5 space-y-2 text-xs shadow-sm';
    banner.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <strong class="text-rose-900 font-extrabold text-xs">⏰ Alerta de Pagos a Proveedores (${alerts.length}) — Vendedor y Supervisor</strong>
      </div>
      <div class="space-y-1.5">
        ${alerts.map(({ s, alert }) => `
          <div class="flex flex-wrap items-center justify-between gap-2 bg-white border border-rose-200 rounded-xl px-3 py-2">
            <div>
              <strong class="text-slate-900">${esc(s.name)}</strong>
              <span class="text-rose-700 font-bold"> • ${alert.isOverdue ? `VENCIDO hace ${Math.abs(alert.daysLeft)} día(s)` : (alert.daysLeft === 0 ? 'VENCE HOY' : `Faltan ${alert.daysLeft} día(s)`)}</span>
              <span class="text-slate-500"> (${esc(s.terms)}, vence ${esc(alert.dueDateStr)})</span>
            </div>
            <button type="button" data-prov-paid="${esc(s.id)}" class="prov-btn-mark-paid px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer">✓ Marcar Pagado</button>
          </div>
        `).join('')}
      </div>
    `;
    banner.querySelectorAll('.prov-btn-mark-paid').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = suppliers.find(x => x.id === btn.dataset.provPaid);
        if (!target) return;
        target.creditPaid = true;
        target.creditPaidAt = new Date().toISOString();
        persist();
        renderCreditAlertsBanner();
        renderList();
        toast(`Pago de "${target.name}" registrado`);
      });
    });
  }

  function saveSupplierFromForm() {
    const { suppliers } = ensureData();
    const name = document.getElementById('prov-f-name').value.trim();
    const phone = document.getElementById('prov-f-phone').value.trim();
    if (!name || !phone) {
      toast('Completa al menos el nombre y teléfono del proveedor.', 'warn');
      return;
    }
    const obj = {
      id: editingId || ('SUP-' + Date.now()),
      name,
      supplierType: document.getElementById('prov-f-type').value,
      rif: document.getElementById('prov-f-rif').value.trim().toUpperCase(),
      contact: document.getElementById('prov-f-contact').value.trim(),
      phone,
      email: document.getElementById('prov-f-email').value.trim(),
      category: document.getElementById('prov-f-cat').value,
      address: document.getElementById('prov-f-address').value.trim(),
      days: document.getElementById('prov-f-days').value.trim(),
      terms: document.getElementById('prov-f-terms').value,
      notes: document.getElementById('prov-f-notes').value.trim(),
      updatedAt: new Date().toISOString()
    };
    if (editingId) {
      const idx = suppliers.findIndex(x => x.id === editingId);
      if (idx !== -1) suppliers[idx] = obj;
    } else {
      suppliers.unshift(obj);
    }
    if (!editingId && parseCreditDays(obj.terms) > 0 && !obj.creditStartDate) {
      obj.creditStartDate = new Date().toISOString();
      obj.creditPaid = false;
    }
    const savedCopy = { ...obj };
    openSupplierForm(null);
    persist();
    renderKpis();
    renderCreditAlertsBanner();
    renderList();
    renderSupplierSelect();
    toast(`Proveedor "${name}" guardado`);
    trySendSupplierEmailJS(savedCopy, buildSupplierTemplate(savedCopy)).then(ok => {
      openSupplierShareModal(savedCopy, ok);
    });
  }

  function renderKpis() {
    const box = document.getElementById('prov-kpis');
    if (!box) return;
    const { suppliers, orders } = ensureData();
    const pending = orders.filter(o => o.status === 'Solicitado' || o.status === 'En camino').length;
    const ym = new Date().toISOString().slice(0, 7);
    const monthUsd = orders
      .filter(o => o.status === 'Recibido' && String(o.date || '').startsWith(ym))
      .reduce((s, o) => s + (Number(o.amountUsd) || 0), 0);

    renderCreditAlertsBanner();
    box.innerHTML = `
      <div class="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
        <p class="text-[10px] font-bold uppercase text-slate-500">Proveedores Registrados</p>
        <p class="text-xl font-extrabold text-slate-900 mt-0.5">${suppliers.length}</p>
      </div>
      <div class="bg-amber-50/70 border border-amber-200 rounded-2xl p-3 shadow-sm">
        <p class="text-[10px] font-bold uppercase text-amber-800">Pedidos Pendientes / En Camino</p>
        <p class="text-xl font-extrabold text-amber-900 mt-0.5">${pending}</p>
      </div>
      <div class="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 shadow-sm">
        <p class="text-[10px] font-bold uppercase text-emerald-800">Mercancía Recibida (Mes)</p>
        <p class="text-xl font-extrabold text-emerald-900 mt-0.5">$${monthUsd.toFixed(2)}</p>
      </div>
    `;
  }

  function renderList() {
    const grid = document.getElementById('prov-cards-grid');
    if (!grid) return;
    const { suppliers } = ensureData();
    const q = (document.getElementById('prov-search')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('prov-cat-filter')?.value || 'Todos';

    const rows = suppliers.filter(s => {
      if (cat !== 'Todos' && s.category !== cat) return false;
      if (!q) return true;
      const hay = `${s.name} ${s.supplierType} ${s.rif} ${s.contact} ${s.phone} ${s.email} ${s.address || s.city || ''} ${s.notes}`.toLowerCase();
      return hay.includes(q);
    });

    if (!rows.length) {
      grid.innerHTML = `<div class="col-span-full bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs text-slate-500">
        No hay proveedores registrados todavía. Llena el formulario de arriba y toca <strong>"Registrar / Guardar Proveedor"</strong>.
      </div>`;
      return;
    }

    grid.innerHTML = rows.map(s => {
      const wa = cleanWaNumber(s.phone);
      const addr = s.address || s.city || '';
      return `
        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col gap-2.5 text-xs">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h4 class="font-extrabold text-slate-900 text-sm truncate">${esc(s.name)}</h4>
              <p class="text-[11px] text-slate-500">${esc(s.supplierType || 'Distribuidor')} • ${esc(s.category || 'Otro')}${s.rif ? ' • ' + esc(s.rif) : ''}</p>
            </div>
            <span class="px-2 py-0.5 rounded-full ${(() => { const _a = getSupplierCreditAlert(s); return _a && _a.isDueSoon ? 'bg-rose-100 border border-rose-300 text-rose-800' : 'bg-blue-50 border border-blue-200 text-blue-800'; })()} text-[10px] font-bold shrink-0">${esc(s.terms || 'Contado')}${(() => { const _a = getSupplierCreditAlert(s); return _a && _a.isDueSoon ? (_a.isOverdue ? ' • VENCIDO' : (_a.daysLeft === 0 ? ' • VENCE HOY' : ` • ${ _a.daysLeft }d`)) : ''; })()}</span>
          </div>
          <div class="space-y-0.5 text-[11px] text-slate-700">
            ${s.contact ? `<p>👤 <strong>Asesor:</strong> ${esc(s.contact)}</p>` : ''}
            <p>📞 <strong>Teléfono / WA:</strong> ${esc(s.phone)}</p>
            ${s.email ? `<p>✉️ ${esc(s.email)}</p>` : ''}
            ${addr ? `<p>📍 <strong>Dirección:</strong> ${esc(addr)}</p>` : ''}
            ${s.days ? `<p>🚚 <strong>Despacho:</strong> ${esc(s.days)}</p>` : ''}
            ${s.notes ? `<p class="bg-slate-50 border border-slate-200 rounded-lg p-2 text-[10px] text-slate-600 mt-1">${esc(s.notes)}</p>` : ''}
          </div>
          <div class="flex flex-wrap gap-1.5 pt-1 mt-auto">
            ${wa ? `<a href="https://wa.me/${encodeURIComponent(wa)}?text=${encodeURIComponent('Hola ' + (s.contact || s.name) + ', te escribo de la tienda para consultar disponibilidad y precios.')}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold">WhatsApp</a>` : ''}
            <button type="button" data-prov-order="${esc(s.id)}" class="prov-btn-order px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold cursor-pointer">+ Pedir Mercancía</button>
            <button type="button" data-prov-edit="${esc(s.id)}" class="prov-btn-edit px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold cursor-pointer">Editar</button>
            <button type="button" data-prov-del="${esc(s.id)}" class="prov-btn-del px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[11px] font-bold cursor-pointer">Eliminar</button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.prov-btn-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = suppliers.find(x => x.id === btn.dataset.provEdit);
        if (s) openSupplierForm(s);
      });
    });
    grid.querySelectorAll('.prov-btn-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = suppliers.find(x => x.id === btn.dataset.provDel);
        if (!s || !confirm(`¿Eliminar al proveedor "${s.name}"?`)) return;
        const st = getStateRef();
        st.suppliers = st.suppliers.filter(x => x.id !== s.id);
        persist();
        renderKpis();
        renderList();
        renderSupplierSelect();
        toast('Proveedor eliminado');
      });
    });
    grid.querySelectorAll('.prov-btn-order').forEach(btn => {
      btn.addEventListener('click', () => {
        switchSubTab('orders');
        const sel = document.getElementById('prov-ord-supplier');
        if (sel) sel.value = btn.dataset.provOrder;
        document.getElementById('prov-ord-items')?.focus();
      });
    });
  }

  function renderSupplierSelect() {
    const sel = document.getElementById('prov-ord-supplier');
    if (!sel) return;
    const { suppliers } = ensureData();
    if (!suppliers.length) {
      sel.innerHTML = '<option value="">Primero agrega un proveedor</option>';
      return;
    }
    const prev = sel.value;
    sel.innerHTML = suppliers.map(s => `<option value="${esc(s.id)}">${esc(s.name)}${s.contact ? ' — ' + esc(s.contact) : ''}</option>`).join('');
    if (prev && suppliers.some(s => s.id === prev)) sel.value = prev;
  }

  function createOrder() {
    const { suppliers, orders } = ensureData();
    const supId = document.getElementById('prov-ord-supplier')?.value || '';
    const sup = suppliers.find(s => s.id === supId);
    const items = (document.getElementById('prov-ord-items')?.value || '').trim();
    if (!sup) { toast('Selecciona o crea un proveedor primero.', 'warn'); return; }
    if (!items) { toast('Escribe los productos que deseas solicitar.', 'warn'); return; }
    const amt = Number(document.getElementById('prov-ord-amount')?.value) || 0;
    const eta = document.getElementById('prov-ord-eta')?.value || '';
    const note = (document.getElementById('prov-ord-note')?.value || '').trim();
    orders.unshift({
      id: 'PED-' + Math.floor(1000 + Math.random() * 9000),
      supplierId: sup.id,
      supplierName: sup.name,
      supplierPhone: sup.phone,
      items,
      amountUsd: amt,
      eta,
      note,
      status: 'Solicitado',
      date: new Date().toISOString().slice(0, 10)
    });
    document.getElementById('prov-ord-items').value = '';
    document.getElementById('prov-ord-amount').value = '';
    document.getElementById('prov-ord-note').value = '';
    persist();
    renderKpis();
    renderOrders();
    toast('Solicitud de mercancía registrada');
  }

  function renderOrders() {
    renderSupplierSelect();
    const list = document.getElementById('prov-orders-list');
    if (!list) return;
    const { orders } = ensureData();
    if (!orders.length) {
      list.innerHTML = '<div class="bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center text-xs text-slate-500">No hay solicitudes de mercancía todavía.</div>';
      return;
    }
    const badge = {
      'Solicitado': 'bg-amber-100 text-amber-800 border-amber-200',
      'En camino': 'bg-blue-100 text-blue-800 border-blue-200',
      'Recibido': 'bg-emerald-100 text-emerald-800 border-emerald-200',
      'Cancelado': 'bg-rose-100 text-rose-800 border-rose-200'
    };
    list.innerHTML = orders.map(o => {
      const wa = cleanWaNumber(o.supplierPhone);
      const waMsg = `Hola ${o.supplierName}, envío solicitud de mercancía (${o.id}):\n${o.items}${o.eta ? '\nFecha esperada: ' + o.eta : ''}${o.note ? '\nNota: ' + o.note : ''}`;
      return `
        <div class="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm space-y-2 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono font-extrabold text-slate-900">${esc(o.id)}</span>
              <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${badge[o.status] || badge.Solicitado}">${esc(o.status)}</span>
              <strong class="text-slate-800">${esc(o.supplierName)}</strong>
            </div>
            <span class="font-extrabold text-emerald-700">$${Number(o.amountUsd || 0).toFixed(2)}</span>
          </div>
          <p class="text-slate-700 whitespace-pre-line">${esc(o.items)}</p>
          <p class="text-[10px] text-slate-500">Creado: ${esc(o.date)}${o.eta ? ' • Entrega esperada: ' + esc(o.eta) : ''}${o.note ? ' • ' + esc(o.note) : ''}</p>
          <div class="flex flex-wrap items-center gap-1.5 pt-1">
            <select data-ord-status="${esc(o.id)}" class="prov-ord-status px-2 py-1 border border-slate-200 rounded-lg text-[10px] font-bold bg-slate-50">
              <option value="Solicitado" ${o.status === 'Solicitado' ? 'selected' : ''}>Solicitado</option>
              <option value="En camino" ${o.status === 'En camino' ? 'selected' : ''}>En camino</option>
              <option value="Recibido" ${o.status === 'Recibido' ? 'selected' : ''}>Recibido</option>
              <option value="Cancelado" ${o.status === 'Cancelado' ? 'selected' : ''}>Cancelado</option>
            </select>
            ${wa ? `<a href="https://wa.me/${encodeURIComponent(wa)}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold">Enviar pedido por WhatsApp</a>` : ''}
            <button type="button" data-ord-del="${esc(o.id)}" class="prov-ord-del px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold cursor-pointer">Eliminar</button>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.prov-ord-status').forEach(sel => {
      sel.addEventListener('change', () => {
        const ord = orders.find(x => x.id === sel.dataset.ordStatus);
        if (!ord) return;
        ord.status = sel.value;
        persist();
        renderKpis();
        renderOrders();
        toast(`Pedido ${ord.id}: ${ord.status}`);
      });
    });
    list.querySelectorAll('.prov-ord-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = getStateRef();
        st.supplierOrders = st.supplierOrders.filter(x => x.id !== btn.dataset.ordDel);
        persist();
        renderKpis();
        renderOrders();
      });
    });
  }

  function exportSuppliersCsv() {
    const { suppliers } = ensureData();
    if (!suppliers.length) { toast('No hay proveedores para exportar.', 'warn'); return; }
    const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = ['Nombre,Tipo,Categoria,RIF,Contacto,Telefono,Correo,Direccion,Despacho,CondicionPago,Notas'];
    suppliers.forEach(s => rows.push([s.name, s.supplierType, s.category, s.rif, s.contact, s.phone, s.email, s.address || s.city, s.days, s.terms, s.notes].map(cell).join(',')));
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CTK_Proveedores_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.renderProveedoresView = function () {
    const view = ensureViewContainer();
    if (!view) return;
    buildShell(view);
    refreshCategorySelects();
    renderKpis();
    renderSupplierSelect();
    if (currentSubTab === 'orders') renderOrders();
    else renderList();
  };
})();
