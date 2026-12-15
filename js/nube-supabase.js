    // =========================================================================
    // SINCRONIZACIÓN EN LA NUBE (SUPABASE)
    // =========================================================================
    let supaAutoTimer = null;

    function getCloudCfg() {
      state.settings.cloudSync = state.settings.cloudSync || {
        url: '', anonKey: '', storeCode: 'CTK-TIENDA-01', syncKey: '', webVendorKey: '', autoSync: true, lastSync: '', pendingCount: 0
      };
      return state.settings.cloudSync;
    }

    function renderSupabaseSettingsUI() {
      const cfg = getCloudCfg();
      const elUrl = document.getElementById('supa-url');
      if (elUrl) elUrl.value = cfg.url || '';
      const elKey = document.getElementById('supa-key');
      if (elKey) elKey.value = cfg.anonKey || '';
      const elStore = document.getElementById('supa-store-code');
      if (elStore) elStore.value = cfg.storeCode || 'CTK-TIENDA-01';
      const elSync = document.getElementById('supa-sync-key');
      if (elSync) elSync.value = cfg.syncKey || '';
      const elWeb = document.getElementById('supa-web-key');
      if (elWeb) elWeb.value = cfg.webVendorKey || '';
      const elAuto = document.getElementById('supa-auto-sync');
      if (elAuto) elAuto.checked = cfg.autoSync !== false;

      const statusEl = document.getElementById('supa-sync-status');
      if (statusEl) {
        statusEl.textContent = `Última sincronización Supabase: ${cfg.lastSync || 'Sin sincronizar'} | Movimientos pendientes en cola: ${cfg.pendingCount || 0}`;
      }
      const cajaEl = document.getElementById('supa-caja-web-status');
      if (cajaEl) {
        const ventasWebTxt = cfg.lastWebSalesCount > 0 ? `${cfg.lastWebSalesCount} venta(s) sincronizada(s)` : 'Sin ventas web recibidas';
        const claveTxt = cfg.webVendorKey ? 'Activa' : 'Inactiva';
        cajaEl.textContent = `Caja Web • Catálogo: ${cfg.lastSync || 'Sin sincronizar'} | Ventas Web: ${ventasWebTxt} | Clave Vendedor: ${claveTxt}`;
      }
      const badgeBtn = document.getElementById('header-cloud-badge');
      const badgeText = document.getElementById('header-cloud-text');
      if (badgeBtn) {
        badgeBtn.classList.toggle('hidden', !adminUnlocked);
        badgeBtn.classList.toggle('sm:flex', !!adminUnlocked);
      }
      if (badgeText) {
        badgeText.textContent = (cfg.url && cfg.anonKey && cfg.lastSync) ? 'Nube: Al día' : (cfg.url && cfg.anonKey ? 'Nube: Lista' : 'Nube: Local');
      }
    }

    async function syncWithSupabaseCloud(silent = false) {
      const cfg = getCloudCfg();
      const baseUrl = String(cfg.url || '').trim().replace(/\/+$/, '');
      const apiKey = String(cfg.anonKey || '').trim();
      const storeCode = String(cfg.storeCode || 'CTK-TIENDA-01').trim().toUpperCase();
      if (!baseUrl || !apiKey) {
        if (!silent) showToast('Configura la URL y la Publishable/Anon Key de Supabase primero', 'warn');
        return;
      }
      try {
        const headers = {
          'apikey': apiKey,
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        };
        const getRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(storeCode)}&select=*`, { headers });
        if (getRes.ok) {
          const rows = await getRes.json();
          if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
            const remote = rows[0].payload;
            if (remote.syncKey && cfg.syncKey && remote.syncKey !== cfg.syncKey) {
              if (!silent) showToast('La Sync Key no coincide con la de la nube', 'error');
              return;
            }
            if (Array.isArray(remote.users) && remote.users.length) {
              const localMap = new Map((state.users || []).map(u => [u.username, u]));
              remote.users.forEach(ru => { if (!localMap.has(ru.username)) state.users.push(ru); });
            }
            if (Array.isArray(remote.licenses) && remote.licenses.length) {
              const licMap = new Map((state.licenses || []).map(l => [l.key, l]));
              remote.licenses.forEach(rl => { if (!licMap.has(rl.key)) state.licenses.push(rl); });
            }
            if (Array.isArray(remote.sales) && remote.sales.length) {
              const saleIds = new Set((state.sales || []).map(s => s.id));
              remote.sales.forEach(rs => { if (!saleIds.has(rs.id)) state.sales.push(rs); });
            }
          }
        }

        const payload = {
          syncKey: cfg.syncKey || '',
          rateBs: state.settings.rateBs,
          products: state.products || [],
          users: state.users || [],
          licenses: state.licenses || [],
          sales: state.sales || [],
          updatedAt: new Date().toISOString()
        };

        const upRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            store_code: storeCode,
            sync_key: cfg.syncKey || '',
            payload,
            updated_at: new Date().toISOString()
          })
        });
        if (!upRes.ok) throw new Error('HTTP ' + upRes.status);

        (state.users || []).forEach(u => { u.syncedToSupabase = true; });
        const now = new Date();
        cfg.lastSync = now.toISOString().slice(0, 10) + ' ' + now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        cfg.pendingCount = 0;
        saveState();
        renderSupabaseSettingsUI();
        if (typeof renderAdmin === 'function' && adminUnlocked && activeTab === 'admin') renderAdmin();
        if (!silent) showToast('Sincronización con Supabase completada');
      } catch (err) {
        cfg.pendingCount = (cfg.pendingCount || 0) + 1;
        saveState();
        renderSupabaseSettingsUI();
        if (!silent) showToast('No se pudo conectar a Supabase (verifica URL, Key y tabla ctk_sync)', 'error');
      }
    }

    function initSupabaseCloudSync() {
      renderSupabaseSettingsUI();
      if (supaAutoTimer) clearInterval(supaAutoTimer);
      const cfg = getCloudCfg();
      if (cfg.autoSync !== false && cfg.url && cfg.anonKey) {
        supaAutoTimer = setInterval(() => syncWithSupabaseCloud(true), 180000);
      }
    }

    document.getElementById('btn-supa-save')?.addEventListener('click', () => {
      const cfg = getCloudCfg();
      cfg.url = document.getElementById('supa-url').value.trim();
      cfg.anonKey = document.getElementById('supa-key').value.trim();
      cfg.storeCode = (document.getElementById('supa-store-code').value.trim() || 'CTK-TIENDA-01').toUpperCase();
      cfg.syncKey = document.getElementById('supa-sync-key').value.trim();
      cfg.webVendorKey = document.getElementById('supa-web-key').value.trim();
      cfg.autoSync = document.getElementById('supa-auto-sync').checked;
      saveState();
      initSupabaseCloudSync();
      showToast('Conexión Supabase guardada');
    });

    document.getElementById('btn-supa-apply-web-key')?.addEventListener('click', () => {
      const cfg = getCloudCfg();
      cfg.webVendorKey = document.getElementById('supa-web-key').value.trim();
      saveState();
      showToast(cfg.webVendorKey ? `Clave vendedor aplicada: ${cfg.webVendorKey}` : 'Clave vendedor limpiada');
    });

    document.getElementById('btn-supa-sync-now')?.addEventListener('click', () => {
      const cfg = getCloudCfg();
      cfg.url = document.getElementById('supa-url').value.trim();
      cfg.anonKey = document.getElementById('supa-key').value.trim();
      cfg.storeCode = (document.getElementById('supa-store-code').value.trim() || 'CTK-TIENDA-01').toUpperCase();
      cfg.syncKey = document.getElementById('supa-sync-key').value.trim();
      saveState();
      syncWithSupabaseCloud(false);
    });

    document.getElementById('btn-supa-show-sql')?.addEventListener('click', () => {
      document.getElementById('supa-sql-box')?.classList.toggle('hidden');
    });
