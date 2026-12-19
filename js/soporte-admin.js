    // =========================================================================
    // SOPORTE ADMINISTRADOR: ACCEDER A USUARIO Y SUS VENTAS CON CÓDIGO ESPECIAL
    // =========================================================================
    let inspectedUsername = null;
    let adminSupportReturnBackup = null;

    function openInspectUserModal(username) {
      const usr = (state.users || []).find(u => u.username === username);
      if (!usr) return;
      inspectedUsername = username;
      document.getElementById('inspect-user-subtitle').textContent = `${usr.name || usr.username} (${usr.username})`;
      document.getElementById('inspect-target-label').textContent = `${usr.name || usr.username} (@${usr.username})`;
      document.getElementById('inspect-admin-code').value = '';
      document.getElementById('inspect-auth-err').classList.add('hidden');
      document.getElementById('inspect-auth-step').classList.remove('hidden');
      document.getElementById('inspect-data-step').classList.add('hidden');
      const delBtn = document.getElementById('btn-insp-delete-user');
      if (delBtn) delBtn.classList.toggle('hidden', usr.username.toLowerCase() === 'ctkcobros');
      document.getElementById('modal-admin-inspect-user').classList.replace('hidden', 'flex');
      lucide.createIcons();
    }

    function getInspectedUserWorkspace(usr) {
      const ownerKey = String((usr && usr.username) || inspectedUsername || 'ctkcobros').trim().toLowerCase();
      const activeOwner = String(state.activeWorkspaceOwner || 'ctkcobros').trim().toLowerCase();
      if (ownerKey === activeOwner) return { ownerKey, isLive: true, ws: state };
      state.userWorkspaces = state.userWorkspaces || {};
      if (!state.userWorkspaces[ownerKey] && typeof createBlankWorkspace === 'function') {
        state.userWorkspaces[ownerKey] = createBlankWorkspace(usr || { username: ownerKey });
      }
      return { ownerKey, isLive: false, ws: state.userWorkspaces[ownerKey] || { sales: [], products: [] } };
    }

    function renderInspectUserCategories() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      const ws = target.ws;
      ws.categories = Array.isArray(ws.categories) && ws.categories.length
        ? ws.categories
        : (typeof DEFAULT_STATE !== 'undefined' && Array.isArray(DEFAULT_STATE.categories) ? [...DEFAULT_STATE.categories] : ['General']);
      const listEl = document.getElementById('insp-user-cats-list');
      const countEl = document.getElementById('insp-cats-count');
      if (countEl) {
        countEl.textContent = `${ws.categories.length} categoría${ws.categories.length === 1 ? '' : 's'}`;
      }
      if (!listEl) return;
      listEl.innerHTML = ws.categories.map(cat => `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-900 font-semibold text-[11px]">
          <span>${cat}</span>
          ${ws.categories.length > 1 ? `<button type="button" data-insp-del-cat="${cat.replace(/"/g, '&quot;')}" class="btn-insp-del-cat text-rose-500 hover:text-rose-700 font-bold leading-none" title="Eliminar categoría">×</button>` : ''}
        </span>
      `).join('');
      listEl.querySelectorAll('.btn-insp-del-cat').forEach(btn => {
        btn.addEventListener('click', () => {
          const name = btn.dataset.inspDelCat;
          if ((ws.categories || []).length <= 1) {
            showToast('Cada usuario debe conservar al menos 1 categoría', 'warn');
            return;
          }
          ws.categories = ws.categories.filter(c => c !== name);
          if (target.isLive) state.categories = [...ws.categories];
          saveState();
          renderInspectUserCategories();
          if (typeof renderCategories === 'function') renderCategories();
          if (typeof renderAdmin === 'function') renderAdmin();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          showToast(`Categoría "${name}" eliminada de ${usr.username}`);
        });
      });
    }

    document.getElementById('btn-insp-add-cat')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const inp = document.getElementById('insp-new-cat-name');
      const val = inp ? inp.value.trim() : '';
      if (!val) {
        showToast('Escribe el nombre de la categoría', 'warn');
        if (inp) inp.focus();
        return;
      }
      const target = getInspectedUserWorkspace(usr);
      const ws = target.ws;
      ws.categories = Array.isArray(ws.categories) ? ws.categories : [];
      if (ws.categories.some(c => c.toLowerCase() === val.toLowerCase())) {
        showToast('Esa categoría ya existe para este usuario', 'warn');
        return;
      }
      ws.categories.push(val);
      if (target.isLive) state.categories = [...ws.categories];
      if (inp) inp.value = '';
      saveState();
      renderInspectUserCategories();
      if (typeof renderCategories === 'function') renderCategories();
      if (typeof renderAdmin === 'function') renderAdmin();
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
      showToast(`Categoría "${val}" agregada a ${usr.username}`);
    });


    function renderInspectUserDiscount() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      target.ws.settings = target.ws.settings || {};
      const pct = Number(target.ws.settings.usdCashDiscountPct || (target.isLive ? state.settings.usdCashDiscountPct : 0)) || 0;
      const sel = document.getElementById('insp-usd-discount-pct');
      const badge = document.getElementById('insp-usd-disc-badge');
      if (sel) sel.value = String(pct);
      if (badge) {
        badge.textContent = pct > 0 ? `${pct}% Activo` : '0% (Desactivado)';
        badge.className = pct > 0
          ? 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 border border-emerald-200 text-emerald-700'
          : 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-sky-200 text-sky-700';
      }
    }

    document.getElementById('btn-insp-save-usd-disc')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      const pct = Number(document.getElementById('insp-usd-discount-pct')?.value) || 0;
      target.ws.settings = target.ws.settings || {};
      target.ws.settings.usdCashDiscountPct = pct;
      if (target.isLive) {
        state.settings.usdCashDiscountPct = pct;
        if (typeof renderSettings === 'function') renderSettings();
        if (typeof renderAdmin === 'function') renderAdmin();
        if (typeof renderPOS === 'function') renderPOS();
      }
      saveState();
      renderInspectUserDiscount();
      if (typeof pushUserWorkspaceToSupabase === 'function') pushUserWorkspaceToSupabase(usr);
      showToast(`Descuento USD (${pct}%) guardado para ${usr.name || usr.username}`);
    });

    function renderInspectUserSellers() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      const listEl = document.getElementById('insp-user-sellers-list');
      const countEl = document.getElementById('insp-sellers-count');
      if (!usr || !listEl) return;
      const target = getInspectedUserWorkspace(usr);
      if (!Array.isArray(target.ws.sellers) || !target.ws.sellers.length) {
        const baseName = usr.name || usr.username || 'Vendedor General';
        target.ws.sellers = target.isLive && Array.isArray(state.sellers) && state.sellers.length
          ? [...state.sellers]
          : [baseName];
      }
      const sellers = target.ws.sellers;
      if (countEl) countEl.textContent = `${sellers.length} ${sellers.length === 1 ? 'vendedor' : 'vendedores'}`;
      listEl.innerHTML = sellers.map((s, idx) => `
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg">
          <span class="font-semibold text-slate-800">${s}</span>
          ${sellers.length > 1
            ? `<button type="button" data-insp-del-seller="${idx}" class="btn-insp-del-seller text-rose-600 hover:text-rose-800 font-bold text-[11px]">Eliminar</button>`
            : `<span class="text-[10px] text-slate-400">Base</span>`}
        </div>
      `).join('');
      listEl.querySelectorAll('.btn-insp-del-seller').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.inspDelSeller);
          if (target.ws.sellers.length <= 1) return;
          target.ws.sellers.splice(i, 1);
          if (target.isLive) {
            state.sellers = [...target.ws.sellers];
            if (typeof renderAdmin === 'function') renderAdmin();
            if (typeof renderPOS === 'function') renderPOS();
          }
          saveState();
          renderInspectUserSellers();
          if (typeof pushUserWorkspaceToSupabase === 'function') pushUserWorkspaceToSupabase(usr);
        });
      });
    }

    document.getElementById('btn-insp-add-seller')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      const inp = document.getElementById('insp-new-seller-name');
      if (!usr || !inp) return;
      const name = inp.value.trim();
      if (!name) return;
      const target = getInspectedUserWorkspace(usr);
      target.ws.sellers = Array.isArray(target.ws.sellers) ? target.ws.sellers : [];
      if (target.ws.sellers.some(s => String(s).toLowerCase() === name.toLowerCase())) {
        showToast('Ese vendedor ya existe para este usuario');
        return;
      }
      target.ws.sellers.push(name);
      if (target.isLive) {
        state.sellers = [...target.ws.sellers];
        if (typeof renderAdmin === 'function') renderAdmin();
        if (typeof renderPOS === 'function') renderPOS();
      }
      inp.value = '';
      saveState();
      renderInspectUserSellers();
      if (typeof pushUserWorkspaceToSupabase === 'function') pushUserWorkspaceToSupabase(usr);
      showToast(`Vendedor "${name}" agregado para ${usr.name || usr.username}`);
    });

    function renderInspectUserMethods() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      const listEl = document.getElementById('insp-user-methods-list');
      const countEl = document.getElementById('insp-methods-count');
      if (!usr || !listEl) return;
      const target = getInspectedUserWorkspace(usr);
      if (!Array.isArray(target.ws.paymentMethods) || !target.ws.paymentMethods.length) {
        target.ws.paymentMethods = target.isLive && Array.isArray(state.paymentMethods) && state.paymentMethods.length
          ? structuredClone(state.paymentMethods)
          : structuredClone(DEFAULT_STATE.paymentMethods);
      }
      const methods = target.ws.paymentMethods;
      if (countEl) countEl.textContent = `${methods.length} ${methods.length === 1 ? 'método' : 'métodos'}`;
      listEl.innerHTML = methods.map((pm, idx) => `
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white border border-violet-200 rounded-lg">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="font-semibold text-slate-800 truncate">${pm.name}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pm.currency === 'USD' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}">${pm.currency === 'USD' ? 'USD $' : 'VES Bs.'}</span>
          </div>
          ${methods.length > 1
            ? `<button type="button" data-insp-del-method="${idx}" class="btn-insp-del-method text-rose-600 hover:text-rose-800 font-bold text-[11px] shrink-0">Eliminar</button>`
            : `<span class="text-[10px] text-slate-400">Base</span>`}
        </div>
      `).join('');
      listEl.querySelectorAll('.btn-insp-del-method').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.inspDelMethod);
          if (target.ws.paymentMethods.length <= 1) return;
          target.ws.paymentMethods.splice(i, 1);
          if (target.isLive) {
            state.paymentMethods = structuredClone(target.ws.paymentMethods);
            if (typeof renderAdmin === 'function') renderAdmin();
            if (typeof renderPOS === 'function') renderPOS();
          }
          saveState();
          renderInspectUserMethods();
          if (typeof pushUserWorkspaceToSupabase === 'function') pushUserWorkspaceToSupabase(usr);
        });
      });
    }

    document.getElementById('btn-insp-add-method')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      const nameInp = document.getElementById('insp-new-method-name');
      const curSel = document.getElementById('insp-new-method-cur');
      if (!usr || !nameInp || !curSel) return;
      const name = nameInp.value.trim();
      const currency = curSel.value || 'BS';
      if (!name) return;
      const target = getInspectedUserWorkspace(usr);
      target.ws.paymentMethods = Array.isArray(target.ws.paymentMethods) ? target.ws.paymentMethods : [];
      if (target.ws.paymentMethods.some(m => String(m.name).toLowerCase() === name.toLowerCase())) {
        showToast('Ese método de pago ya existe para este usuario');
        return;
      }
      target.ws.paymentMethods.push({ name, currency });
      if (target.isLive) {
        state.paymentMethods = structuredClone(target.ws.paymentMethods);
        if (typeof renderAdmin === 'function') renderAdmin();
        if (typeof renderPOS === 'function') renderPOS();
      }
      nameInp.value = '';
      saveState();
      renderInspectUserMethods();
      if (typeof pushUserWorkspaceToSupabase === 'function') pushUserWorkspaceToSupabase(usr);
      showToast(`Método "${name}" agregado para ${usr.name || usr.username}`);
    });


    function renderInspectUserFiscal() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      target.ws.settings = target.ws.settings || {};
      const src = target.ws.settings;
      const mode = src.fiscalMode || (target.isLive ? state.settings.fiscalMode : 'off') || 'off';
      const provider = src.fiscalProvider || (target.isLive ? state.settings.fiscalProvider : 'The Factory (Imprenta Digital)') || 'The Factory (Imprenta Digital)';
      const url = src.fiscalApiUrl !== undefined ? src.fiscalApiUrl : (target.isLive ? (state.settings.fiscalApiUrl || '') : '');
      const token = src.fiscalApiToken !== undefined ? src.fiscalApiToken : (target.isLive ? (state.settings.fiscalApiToken || '') : '');

      const modeEl = document.getElementById('insp-fiscal-mode');
      const provEl = document.getElementById('insp-fiscal-provider');
      const urlEl = document.getElementById('insp-fiscal-url');
      const tokEl = document.getElementById('insp-fiscal-token');
      const badgeEl = document.getElementById('insp-fiscal-badge');

      if (modeEl) modeEl.value = mode;
      if (provEl) provEl.value = provider;
      if (urlEl) urlEl.value = url;
      if (tokEl) {
        tokEl.value = token;
        tokEl.type = 'password';
      }
      if (badgeEl) {
        const labels = {
          off: ['Solo Control Interno', 'bg-white border-slate-200 text-slate-700'],
          test: ['Modo Prueba Activo', 'bg-amber-100 border-amber-200 text-amber-800'],
          api: ['API Digital Conectada', 'bg-emerald-100 border-emerald-200 text-emerald-700']
        };
        const [txt, cls] = labels[mode] || labels.off;
        badgeEl.textContent = txt;
        badgeEl.className = `px-2 py-0.5 rounded-full text-[10px] font-bold border ${cls}`;
      }
    }

    document.getElementById('btn-insp-save-fiscal')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      target.ws.settings = target.ws.settings || {};
      const mode = document.getElementById('insp-fiscal-mode')?.value || 'off';
      const provider = document.getElementById('insp-fiscal-provider')?.value || 'The Factory (Imprenta Digital)';
      const url = (document.getElementById('insp-fiscal-url')?.value || '').trim();
      const token = (document.getElementById('insp-fiscal-token')?.value || '').trim();
      target.ws.settings.fiscalMode = mode;
      target.ws.settings.fiscalProvider = provider;
      target.ws.settings.fiscalApiUrl = url;
      target.ws.settings.fiscalApiToken = token;
      if (target.isLive) {
        state.settings.fiscalMode = mode;
        state.settings.fiscalProvider = provider;
        state.settings.fiscalApiUrl = url;
        state.settings.fiscalApiToken = token;
        if (typeof renderAdmin === 'function') renderAdmin();
      }
      saveState();
      renderInspectUserFiscal();
      if (typeof pushUserWorkspaceToSupabase === 'function') pushUserWorkspaceToSupabase(usr);
      showToast(`Conexión fiscal guardada para ${usr.name || usr.username}`);
    });

    document.getElementById('btn-insp-test-fiscal')?.addEventListener('click', async () => {
      const url = (document.getElementById('insp-fiscal-url')?.value || '').trim();
      const token = (document.getElementById('insp-fiscal-token')?.value || '').trim();
      if (!url) {
        showToast('Ingresa la URL HTTPS del API fiscal para probar');
        return;
      }
      try {
        const res = await fetch(url, {
          method: 'HEAD',
          headers: token ? { Authorization: 'Bearer ' + token } : {}
        });
        showToast(`Respuesta del servidor fiscal: HTTP ${res.status}`);
      } catch (e) {
        showToast('No se pudo conectar (revisa URL, HTTPS o CORS del proveedor)');
      }
    });

    function renderInspectUserSales() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      const ws = target.ws;
      ws.sales = Array.isArray(ws.sales) ? ws.sales : [];
      const salesList = ws.sales;
      const box = document.getElementById('insp-user-sales-list');
      if (salesList.length === 0) {
        box.innerHTML = `<p class="p-3 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-100">Este usuario aún no tiene ventas registradas.</p>`;
        return;
      }
      box.innerHTML = salesList.map(s => {
        const d = new Date(s.date);
        const payStr = (s.payments || []).map(p => p.ref ? `${p.method} (Ref: ${p.ref})` : p.method).join(', ');
        return `
          <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <p class="font-bold text-slate-800">#${s.number} • ${s.client ? s.client.name : 'Consumidor Final'}</p>
              <p class="text-[11px] text-slate-500">${d.toLocaleDateString('es-VE')} ${d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })} • ${payStr || 'Efectivo'}</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-blue-600">${fmtUsd(s.totalUsd)}</span>
              <button type="button" data-insp-edit-sale="${s.id}" class="btn-insp-edit-sale px-2 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold">Editar</button>
              <button type="button" data-insp-void-sale="${s.id}" class="btn-insp-void-sale px-2 py-1 rounded-lg bg-rose-50 text-rose-700 font-semibold">Anular</button>
            </div>
          </div>
        `;
      }).join('');

      box.querySelectorAll('.btn-insp-edit-sale').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = ws.sales.find(x => x.id === btn.dataset.inspEditSale);
          if (!s) return;
          document.getElementById('edit-sale-id').value = s.id;
          document.getElementById('edit-sale-num').textContent = '#' + s.number;
          document.getElementById('edit-sale-client').value = s.client ? s.client.name : 'Consumidor Final';
          document.getElementById('edit-sale-total').value = Number(s.totalUsd).toFixed(2);
          document.getElementById('modal-edit-sale').classList.replace('hidden', 'flex');
        });
      });

      box.querySelectorAll('.btn-insp-void-sale').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = ws.sales.findIndex(x => x.id === btn.dataset.inspVoidSale);
          if (idx === -1) return;
          const sale = ws.sales[idx];
          (sale.items || []).forEach(it => {
            const pr = (ws.products || []).find(x => x.id === it.productId);
            if (pr) pr.stock += it.qty;
          });
          ws.sales.splice(idx, 1);
          saveState();
          renderInspectUserSales();
          renderAdmin();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          showToast(`Factura #${sale.number} anulada`);
        });
      });
    }

    ['btn-close-inspect-user', 'btn-back-inspect-user'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        document.getElementById('modal-admin-inspect-user').classList.replace('flex', 'hidden');
      });
    });

    document.getElementById('inspect-auth-step')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('inspect-admin-code').value.trim();
      const errEl = document.getElementById('inspect-auth-err');
      if (code !== getSpecialAdminCode()) {
        errEl.textContent = 'Código especial de administrador incorrecto.';
        errEl.classList.remove('hidden');
        return;
      }
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      document.getElementById('insp-u-name').value = usr.name || '';
      document.getElementById('insp-u-email').value = usr.email || '';
      document.getElementById('insp-u-lic').value = usr.licenseKey || '';
      const curPassEl = document.getElementById('insp-u-cur-pass');
      if (curPassEl) {
        curPassEl.value = usr.password || '';
        curPassEl.type = 'password';
      }
      const togBtn = document.getElementById('btn-insp-toggle-pass');
      
      document.getElementById('insp-u-pass').value = '';

      const uKey = String(usr.username || '').trim().toLowerCase();
      state.userWorkspaces = state.userWorkspaces || {};
      const wsSaved = state.userWorkspaces[uKey] || {};
      const uSup = wsSaved.supervisor || (usr && usr.supervisor) || (uKey === 'ctkcobros' ? (state.supervisorAuth || null) : null);
      const supStatus = document.getElementById('insp-sup-status');
      if (supStatus) {
        supStatus.textContent = (uSup && uSup.username) ? `Activo (${uSup.username})` : 'Sin crear';
      }
      document.getElementById('insp-sup-name').value = (uSup && uSup.name) || '';
      document.getElementById('insp-sup-user').value = (uSup && uSup.username) || '';
      document.getElementById('insp-sup-email').value = (uSup && uSup.email) || '';
      const supPassEl = document.getElementById('insp-sup-pass');
      if (supPassEl) {
        supPassEl.value = (uSup && uSup.password) || '';
        supPassEl.type = 'password';
      }
      if (typeof lucide !== 'undefined') lucide.createIcons();
      document.getElementById('inspect-auth-step').classList.add('hidden');
      document.getElementById('inspect-data-step').classList.remove('hidden');
      renderInspectUserCategories();
      renderInspectUserDiscount();
      renderInspectUserSellers();
      renderInspectUserMethods();
      renderInspectUserFiscal();
      renderInspectUserSales();
    });

    document.getElementById('btn-insp-clear-sales')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const target = getInspectedUserWorkspace(usr);
      target.ws.sales = [];
      if (target.isLive) state.sales = [];
      saveState();
      renderInspectUserSales();
      if (typeof renderSales === 'function') renderSales();
      if (typeof renderAdmin === 'function') renderAdmin();
      showToast(`Ventas de ${usr.name || usr.username} eliminadas`);
    });

    let pendingAdminCodeAction = null;

    function requestAdminSpecialCode(title, subtitle, onSuccess) {
      pendingAdminCodeAction = typeof onSuccess === 'function' ? onSuccess : null;
      const modal = document.getElementById('modal-admin-code-confirm');
      const titleEl = document.getElementById('acc-title');
      const subEl = document.getElementById('acc-subtitle');
      const inputEl = document.getElementById('acc-code-input');
      const errEl = document.getElementById('acc-err');
      if (!modal || !inputEl) {
        if (onSuccess) onSuccess();
        return;
      }
      if (titleEl) titleEl.textContent = title || 'Verificación de Administrador';
      if (subEl) subEl.textContent = subtitle || 'Ingresa el código especial de administrador';
      inputEl.value = '';
      inputEl.type = 'password';
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
      modal.classList.replace('hidden', 'flex');
      if (typeof lucide !== 'undefined') lucide.createIcons();
      setTimeout(() => inputEl.focus(), 60);
    }

    function closeAdminCodeConfirm() {
      pendingAdminCodeAction = null;
      document.getElementById('modal-admin-code-confirm')?.classList.replace('flex', 'hidden');
    }

    ['btn-close-acc', 'btn-cancel-acc'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', closeAdminCodeConfirm);
    });

    document.getElementById('form-admin-code-confirm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputEl = document.getElementById('acc-code-input');
      const errEl = document.getElementById('acc-err');
      const code = (inputEl?.value || '').trim();
      if (code !== getSpecialAdminCode()) {
        if (errEl) {
          errEl.textContent = 'Código especial de administrador incorrecto.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      const action = pendingAdminCodeAction;
      closeAdminCodeConfirm();
      if (action) action();
    });

    document.getElementById('btn-insp-activate-lic')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const typedLic = (document.getElementById('insp-u-lic')?.value || '').trim().toUpperCase();
      if (!typedLic || typedLic.length < 4) {
        openQuickActivateLicenseModal(inspectedUsername);
        return;
      }
      requestAdminSpecialCode(
        'Aplicar Licencia Remota',
        `Confirma tu código para aplicar ${typedLic} a ${usr.name || usr.username}`,
        () => {
          state.licenses = Array.isArray(state.licenses) ? state.licenses : [];
          let lic = state.licenses.find(l => String(l.key || '').toUpperCase() === typedLic);
          if (lic) {
            lic.active = true;
            lic.assignedTo = usr.username;
          } else {
            state.licenses.push({
              key: typedLic,
              active: true,
              note: `Aplicada para ${usr.username} desde Soporte`,
              assignedTo: usr.username,
              createdAt: new Date().toISOString()
            });
          }
          usr.licenseKey = typedLic;
          usr.syncedToSupabase = false;
          const licEl = document.getElementById('insp-u-lic');
          if (licEl) licEl.value = typedLic;
          saveState();
          if (typeof renderAdmin === 'function') renderAdmin();
          if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
          if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          showToast(`Licencia ${typedLic} aplicada y activada para ${usr.name || usr.username}`);
        }
      );
    });

    document.getElementById('btn-insp-save-user')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const oldLic = String(usr.licenseKey || '').trim().toUpperCase();
      const newLic = document.getElementById('insp-u-lic').value.trim().toUpperCase();
      const isChangingOrActivatingLic = newLic !== oldLic && newLic.length > 0;

      const applySave = (activateLic) => {
        usr.name = document.getElementById('insp-u-name').value.trim() || usr.name;
        usr.email = document.getElementById('insp-u-email').value.trim().toLowerCase() || usr.email;
        usr.licenseKey = newLic;
        if (activateLic && newLic) {
          state.licenses = Array.isArray(state.licenses) ? state.licenses : [];
          let lic = state.licenses.find(l => String(l.key || '').toUpperCase() === newLic);
          if (lic) {
            lic.active = true;
            lic.assignedTo = usr.username;
          } else {
            state.licenses.push({
              key: newLic,
              active: true,
              note: `Activada para ${usr.username} desde Soporte`,
              assignedTo: usr.username,
              createdAt: new Date().toISOString()
            });
          }
        }
        const newPass = document.getElementById('insp-u-pass').value.trim();
        if (newPass) {
          usr.password = newPass;
          const curPassEl = document.getElementById('insp-u-cur-pass');
          if (curPassEl) curPassEl.value = newPass;
          document.getElementById('insp-u-pass').value = '';
        }
        usr.syncedToSupabase = false;
        saveState();
        renderAdmin();
        if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
        if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase();
        if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
        showToast(activateLic ? `Datos guardados y licencia ${newLic} activada` : 'Datos del usuario guardados y sincronizados');
      };

      if (isChangingOrActivatingLic) {
        requestAdminSpecialCode(
          'Activar Licencia Remota',
          `Confirma tu código para activar ${newLic} en ${usr.name || usr.username}`,
          () => applySave(true)
        );
      } else {
        applySave(false);
      }
    });

    document.getElementById('btn-inspect-enter-session')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      requestAdminSpecialCode(
        'Entrar a Modo Soporte',
        `Confirma tu código para entrar a la caja de ${usr.name || usr.username}`,
        () => {
          adminSupportReturnBackup = {
            user: activeSessionUser,
            adminUnlocked,
            supervisorUnlocked,
            workspaceOwner: state.activeWorkspaceOwner || 'ctkcobros'
          };
          if (typeof activateUserWorkspace === 'function') {
            activateUserWorkspace(usr.username.toLowerCase(), usr);
          }
          activeSessionUser = { ...usr };
          state.profile.name = usr.name || usr.username;
          document.getElementById('modal-admin-inspect-user').classList.replace('flex', 'hidden');
          const supBanner = document.getElementById('admin-support-banner');
          const supTarget = document.getElementById('admin-support-target-name');
          if (supBanner && supTarget) {
            supTarget.textContent = `${usr.name || usr.username} (${usr.username})`;
            supBanner.classList.remove('hidden');
          }
          switchTab('pos');
          updatePremiumLockUI();
          showToast(`Modo Soporte activo en la caja de ${usr.name || usr.username}`);
        }
      );
    });

    document.getElementById('btn-exit-admin-support')?.addEventListener('click', () => {
      if (adminSupportReturnBackup) {
        if (typeof activateUserWorkspace === 'function' && adminSupportReturnBackup.workspaceOwner) {
          activateUserWorkspace(adminSupportReturnBackup.workspaceOwner);
        }
        activeSessionUser = adminSupportReturnBackup.user;
        adminUnlocked = adminSupportReturnBackup.adminUnlocked;
        supervisorUnlocked = adminSupportReturnBackup.supervisorUnlocked;
        adminSupportReturnBackup = null;
      }
      document.getElementById('admin-support-banner')?.classList.add('hidden');
      switchTab('admin');
      updatePremiumLockUI();
      showToast('Regresaste al Panel de Administrador');
    });

    document.getElementById('btn-admin-sync-users')?.addEventListener('click', () => {
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
    });

    document.getElementById('btn-insp-delete-user')?.addEventListener('click', () => {
      if (!inspectedUsername) return;
      if (inspectedUsername.toLowerCase() === 'ctkcobros') {
        showToast('El usuario principal no se puede eliminar', 'warn');
        return;
      }
      document.getElementById('modal-admin-inspect-user')?.classList.replace('flex', 'hidden');
      if (typeof openDeleteUserCountdownModal === 'function') {
        openDeleteUserCountdownModal(inspectedUsername);
      }
    });





    document.getElementById('btn-insp-save-sup')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const sName = document.getElementById('insp-sup-name')?.value.trim() || 'Supervisor';
      const sUser = document.getElementById('insp-sup-user')?.value.trim();
      const sEmail = document.getElementById('insp-sup-email')?.value.trim().toLowerCase() || '';
      const sPass = document.getElementById('insp-sup-pass')?.value.trim();
      if (!sUser || !sPass) {
        showToast('Ingresa usuario y clave para el Supervisor', 'warn');
        return;
      }
      if (sPass.length < 4) {
        showToast('La clave del Supervisor debe tener al menos 4 caracteres', 'warn');
        return;
      }
      const ownerKey = String(usr.username || '').trim().toLowerCase();
      state.userWorkspaces = state.userWorkspaces || {};
      if (!state.userWorkspaces[ownerKey] && typeof createBlankWorkspace === 'function') {
        state.userWorkspaces[ownerKey] = createBlankWorkspace(usr);
      }
      const supObj = {
        name: sName,
        username: sUser,
        email: sEmail,
        password: sPass,
        role: 'Supervisor'
      };
      state.userWorkspaces[ownerKey].supervisor = supObj;
      usr.supervisor = { ...supObj };
      if (ownerKey === 'ctkcobros') {
        state.supervisorAuth = { ...supObj };
      }
      // Mantener visible los datos guardados en los campos
      const supStatus = document.getElementById('insp-sup-status');
      if (supStatus) supStatus.textContent = `Activo (${sUser})`;
      document.getElementById('insp-sup-name').value = sName;
      document.getElementById('insp-sup-user').value = sUser;
      document.getElementById('insp-sup-email').value = sEmail;
      document.getElementById('insp-sup-pass').value = sPass;
      saveState();
      if (typeof pushMasterUsersToSupabase === 'function') {
        pushMasterUsersToSupabase();
      }
      if (typeof pushUserWorkspaceToSupabase === 'function') {
        pushUserWorkspaceToSupabase(usr);
      } else if (typeof syncWithSupabaseCloud === 'function') {
        syncWithSupabaseCloud(false);
      }
      showToast(`Supervisor ${sUser} guardado y subido para ${usr.name || usr.username}`);
    });


    // =========================================================================
    // ACTIVAR LICENCIA DIRECTAMENTE DESDE USUARIO REGISTRADO (CÓDIGO ADMIN)
    // =========================================================================
    function generateLicenseCodeStr() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      return `CTK-${seg()}-${seg()}`;
    }

    function openQuickActivateLicenseModal(username) {
      const usr = (state.users || []).find(u => u.username === username);
      if (!usr) return;
      document.getElementById('ql-target-username').value = usr.username;
      document.getElementById('ql-user-subtitle').textContent = `${usr.name || usr.username} (@${usr.username})`;
      document.getElementById('ql-target-label').textContent = `${usr.name || usr.username} (${usr.username})`;
      document.getElementById('ql-license-key').value = (usr.licenseKey || '').toUpperCase() || generateLicenseCodeStr();
      document.getElementById('ql-admin-code').value = '';
      document.getElementById('ql-err').classList.add('hidden');
      document.getElementById('modal-admin-quick-license').classList.replace('hidden', 'flex');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    ['btn-close-ql', 'btn-cancel-ql'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        document.getElementById('modal-admin-quick-license').classList.replace('flex', 'hidden');
      });
    });

    document.getElementById('btn-ql-gen-key')?.addEventListener('click', () => {
      document.getElementById('ql-license-key').value = generateLicenseCodeStr();
    });

    document.getElementById('form-admin-quick-license')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('ql-err');
      errEl.classList.add('hidden');
      const username = document.getElementById('ql-target-username').value;
      const licKey = document.getElementById('ql-license-key').value.trim().toUpperCase();
      const plan = (document.getElementById('ql-plan')?.value) || 'Mensual';
      const expiresAt = typeof computeLicenseExpiry === 'function' ? computeLicenseExpiry(plan) : new Date(Date.now() + 30 * 86400000).toISOString();
      const code = document.getElementById('ql-admin-code').value.trim();

      if (!licKey || licKey.length < 4) {
        errEl.textContent = 'Ingresa una licencia válida (mínimo 4 caracteres).';
        errEl.classList.remove('hidden');
        return;
      }
      if (code !== getSpecialAdminCode()) {
        errEl.textContent = 'Código especial de administrador incorrecto.';
        errEl.classList.remove('hidden');
        return;
      }

      const usr = (state.users || []).find(u => u.username === username);
      if (!usr) return;

      state.licenses = Array.isArray(state.licenses) ? state.licenses : [];
      let lic = state.licenses.find(l => String(l.key || '').toUpperCase() === licKey);
      if (Array.isArray(state.deletedLicenses)) {
        state.deletedLicenses = state.deletedLicenses.filter(k => k !== licKey);
      }
      if (lic) {
        lic.active = true;
        lic.plan = plan;
        lic.expiresAt = expiresAt;
        lic.assignedTo = usr.username;
      } else {
        lic = {
          key: licKey,
          active: true,
          plan,
          expiresAt,
          note: `Activada (${plan}) para ${usr.username} desde Admin`,
          assignedTo: usr.username,
          createdAt: new Date().toISOString()
        };
        state.licenses.push(lic);
      }

      usr.licenseKey = licKey;
      usr.syncedToSupabase = false;
      saveState();

      document.getElementById('modal-admin-quick-license').classList.replace('flex', 'hidden');
      if (typeof renderAdmin === 'function') renderAdmin();
      if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
      if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase();
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
      showToast(`Licencia ${licKey} activada para ${usr.name || usr.username}`);
    });
