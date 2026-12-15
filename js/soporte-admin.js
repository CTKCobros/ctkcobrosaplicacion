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
      document.getElementById('modal-admin-inspect-user').classList.replace('hidden', 'flex');
      lucide.createIcons();
    }

    function renderInspectUserSales() {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      const showAll = document.getElementById('insp-show-all-sales').checked;
      const salesList = (state.sales || []).filter(s => {
        if (showAll) return true;
        return (s.cashierUsername && s.cashierUsername.toLowerCase() === usr.username.toLowerCase()) ||
               (s.cashier && usr.name && s.cashier.toLowerCase() === usr.name.toLowerCase());
      });
      const box = document.getElementById('insp-user-sales-list');
      if (salesList.length === 0) {
        box.innerHTML = `<p class="p-3 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-100">Este usuario aún no tiene ventas registradas (marca "Ver todas las ventas" si deseas revisar las de caja general).</p>`;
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
          const s = state.sales.find(x => x.id === btn.dataset.inspEditSale);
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
          const idx = state.sales.findIndex(x => x.id === btn.dataset.inspVoidSale);
          if (idx === -1) return;
          const sale = state.sales[idx];
          (sale.items || []).forEach(it => {
            const pr = state.products.find(x => x.id === it.productId);
            if (pr) pr.stock += it.qty;
          });
          state.sales.splice(idx, 1);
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
      document.getElementById('insp-u-pass').value = '';
      document.getElementById('inspect-auth-step').classList.add('hidden');
      document.getElementById('inspect-data-step').classList.remove('hidden');
      renderInspectUserSales();
    });

    document.getElementById('insp-show-all-sales')?.addEventListener('change', renderInspectUserSales);

    document.getElementById('btn-insp-save-user')?.addEventListener('click', () => {
      const usr = (state.users || []).find(u => u.username === inspectedUsername);
      if (!usr) return;
      usr.name = document.getElementById('insp-u-name').value.trim() || usr.name;
      usr.email = document.getElementById('insp-u-email').value.trim().toLowerCase() || usr.email;
      usr.licenseKey = document.getElementById('insp-u-lic').value.trim().toUpperCase();
      const newPass = document.getElementById('insp-u-pass').value.trim();
      if (newPass) usr.password = newPass;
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
        supervisorUnlocked
      };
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
