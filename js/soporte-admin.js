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

    document.getElementById('btn-close-inspect-user')?.addEventListener('click', () => {
      document.getElementById('modal-admin-inspect-user').classList.replace('flex', 'hidden');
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
      if (togBtn) togBtn.textContent = 'Ver';
      document.getElementById('insp-u-pass').value = '';

      const targetWsObj = getInspectedUserWorkspace(usr);
      const uSup = (targetWsObj && targetWsObj.ws && targetWsObj.ws.supervisor) ? targetWsObj.ws.supervisor : null;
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
      const supTogBtn = document.getElementById('btn-insp-toggle-sup-pass');
      if (supTogBtn) supTogBtn.textContent = 'Ver';
      document.getElementById('inspect-auth-step').classList.add('hidden');
      document.getElementById('inspect-data-step').classList.remove('hidden');
      renderInspectUserCategories();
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

    document.getElementById('btn-insp-save-user')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      usr.name = document.getElementById('insp-u-name').value.trim() || usr.name;
      usr.email = document.getElementById('insp-u-email').value.trim().toLowerCase() || usr.email;
      usr.licenseKey = document.getElementById('insp-u-lic').value.trim().toUpperCase();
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
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
      showToast('Datos del usuario guardados y sincronizados');
    });

    document.getElementById('btn-inspect-enter-session')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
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

    document.getElementById('btn-insp-toggle-pass')?.addEventListener('click', () => {
      const inp = document.getElementById('insp-u-cur-pass');
      const btn = document.getElementById('btn-insp-toggle-pass');
      if (!inp || !btn) return;
      const isPass = inp.type === 'password';
      inp.type = isPass ? 'text' : 'password';
      btn.textContent = isPass ? 'Ocultar' : 'Ver';
    });

    document.getElementById('btn-insp-toggle-sup-pass')?.addEventListener('click', () => {
      const inp = document.getElementById('insp-sup-pass');
      const btn = document.getElementById('btn-insp-toggle-sup-pass');
      if (!inp || !btn) return;
      const isPass = inp.type === 'password';
      inp.type = isPass ? 'text' : 'password';
      btn.textContent = isPass ? 'Ocultar' : 'Ver';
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
      const target = getInspectedUserWorkspace(usr);
      target.ws.supervisor = {
        name: sName,
        username: sUser,
        email: sEmail,
        password: sPass,
        role: 'Supervisor'
      };
      if (!target.isLive) {
        state.userWorkspaces = state.userWorkspaces || {};
        state.userWorkspaces[target.ownerKey] = target.ws;
      }
      const supStatus = document.getElementById('insp-sup-status');
      if (supStatus) supStatus.textContent = `Activo (${sUser})`;
      saveState();
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
      showToast(`Supervisor ${sUser} guardado para ${usr.name || usr.username}`);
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
      if (lic) {
        lic.active = true;
        lic.assignedTo = usr.username;
      } else {
        lic = {
          key: licKey,
          active: true,
          note: `Activada para ${usr.username} desde Admin`,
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
