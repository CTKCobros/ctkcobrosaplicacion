    // =========================================================================
    // SINCRONIZACIÓN EN LA NUBE (SUPABASE)
    // =========================================================================
    let supaAutoTimer = null;
    let supaDebounceTimer = null;
    let supaIsSyncing = false;
    let supaSyncQueued = false;

    function scheduleSupaAutoSync() {
      const cfg = getCloudCfg();
      if (supaIsSyncing || cfg.autoSync !== true || !cfg.url || !cfg.anonKey) return;
      if (supaDebounceTimer) clearTimeout(supaDebounceTimer);
      supaDebounceTimer = setTimeout(() => {
        if (!supaIsSyncing) syncWithSupabaseCloud(true);
      }, 2500);
    }

    const SUPABASE_DEFAULTS = {
      url: 'https://bpjjhxqqxwzwlysalhny.supabase.co',
      anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwampoeHFxeHd6d2x5c2FsaG55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczODU4NjEsImV4cCI6MjExMjk2MTg2MX0.J6d19jEu34RUW1dyLHqxTwCGoYE0dWgcbh9bS4zGHlk',
      storeCode: 'CTK-TIENDA-MASTER',
      syncKey: 'ctk2005',
      webVendorKey: 'CTK2027'
    };

    function getCloudCfg() {
      state.settings.cloudSync = state.settings.cloudSync || {
        url: SUPABASE_DEFAULTS.url,
        anonKey: SUPABASE_DEFAULTS.anonKey,
        storeCode: SUPABASE_DEFAULTS.storeCode,
        syncKey: SUPABASE_DEFAULTS.syncKey,
        webVendorKey: SUPABASE_DEFAULTS.webVendorKey,
        autoSync: true,
        lastSync: '',
        pendingCount: 0
      };
      if (!state.settings.cloudSync.url) state.settings.cloudSync.url = SUPABASE_DEFAULTS.url;
      if (!state.settings.cloudSync.anonKey) state.settings.cloudSync.anonKey = SUPABASE_DEFAULTS.anonKey;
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
      if (elAuto) elAuto.checked = cfg.autoSync === true;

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

    function cleanAsciiInput(val) {
      return String(val || '').replace(/[^\x21-\x7E]/g, '');
    }

    function cleanSupaUrl(val) {
      let u = cleanAsciiInput(val).replace(/\/+$/, '');
      if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
      return u;
    }

    function buildSupaHeaders(apiKey, extra = {}) {
      const headers = { 'apikey': apiKey, 'Content-Type': 'application/json', ...extra };
      if (apiKey && !apiKey.startsWith('sb_publishable_')) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }
      try {
        const cfg = getCloudCfg();
        if (cfg && cfg.syncKey && !headers['x-ctk-sync-key']) {
          headers['x-ctk-sync-key'] = cleanAsciiInput(cfg.syncKey);
        }
      } catch (_) {}
      return headers;
    }

    async function syncWithSupabaseCloud(silent = false) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        const cfgOff = getCloudCfg();
        cfgOff.pendingOfflineSync = true;
        if (!silent && typeof showToast === 'function') {
          showToast('Sin internet: factura guardada en este equipo. Se sincronizará al volver la conexión.', 'warn');
        }
        if (typeof updateOfflineStatusBadge === 'function') updateOfflineStatusBadge(false, cfgOff.pendingCount || 0);
        return;
      }
      const cfg = getCloudCfg();
      const baseUrl = cleanSupaUrl(cfg.url);
      const apiKey = cleanAsciiInput(cfg.anonKey);
      const masterCode = 'CTK-TIENDA-MASTER';
      if (!baseUrl || !apiKey) {
        if (!silent) showToast('Configura la URL y la Publishable/Anon Key de Supabase primero', 'warn');
        return;
      }
      if (supaIsSyncing) { supaSyncQueued = true; return; }
      supaIsSyncing = true;
      try {
        const headers = buildSupaHeaders(apiKey);

        // 1. Sincronizar fila maestra CTK-TIENDA-MASTER (usuarios, licencias, claves admin y EmailJS)
        const getMaster = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(masterCode)}&select=*`, { headers });
        if (getMaster.ok) {
          const rows = await getMaster.json();
          if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
            const remote = rows[0].payload;
            if (remote.syncKey && cfg.syncKey && remote.syncKey !== cfg.syncKey) {
              if (!silent) showToast('La Sync Key no coincide con la de la nube', 'error');
              return;
            }
            // v10.8.7: Supabase es la fuente de verdad para deletedUsers (incluso si está vacía [])
            if (Array.isArray(remote.deletedUsers)) {
              state.deletedUsers = Array.from(new Set(remote.deletedUsers.map(du => String(du || '').trim().toLowerCase()).filter(Boolean)));
            }
            const deletedSet = new Set((state.deletedUsers || []).map(x => String(x || '').toLowerCase()));
            if (deletedSet.size > 0) {
              state.users = (state.users || []).filter(u => {
                const uk = String(u.username || '').trim().toLowerCase();
                if (!deletedSet.has(uk)) return true;
                // Proteger registros nuevos locales que aún no se han subido a Supabase
                return u.syncedToSupabase === false;
              });
              if (state.userWorkspaces) {
                const activeLocalKeys = new Set((state.users || []).map(u => String(u.username || '').trim().toLowerCase()));
                deletedSet.forEach(dk => {
                  if (!activeLocalKeys.has(dk)) delete state.userWorkspaces[dk];
                });
              }
            }
            if (Array.isArray(remote.users) && remote.users.length) {
              const localMap = new Map((state.users || []).map(u => [String(u.username || '').toLowerCase(), u]));
              remote.users.forEach(ru => {
                const rk = ru && ru.username ? String(ru.username).toLowerCase() : '';
                if (!rk || deletedSet.has(rk)) return;
                if (!localMap.has(rk)) {
                  state.users.push(ru);
                } else {
                  const lu = localMap.get(rk);
                  // Si no hay un cambio local pendiente por subir, actualizar credenciales y licencia desde la nube
                  if (lu.syncedToSupabase !== false) {
                    if (ru.password) lu.password = ru.password;
                    if (ru.email) lu.email = ru.email;
                    if (ru.name) lu.name = ru.name;
                    if (ru.phone !== undefined) lu.phone = ru.phone;
                    if (ru.bizName !== undefined) lu.bizName = ru.bizName;
                    if (ru.bizRif !== undefined) lu.bizRif = ru.bizRif;
                    if (ru.licenseKey !== undefined) lu.licenseKey = ru.licenseKey;
                  if (ru.trialDays !== undefined) lu.trialDays = ru.trialDays;
                  if (ru.trialEndsAt !== undefined) lu.trialEndsAt = ru.trialEndsAt;
                  if (ru.supervisor && ru.supervisor.username) {
                    lu.supervisor = { ...ru.supervisor };
                    state.userWorkspaces = state.userWorkspaces || {};
                    state.userWorkspaces[rk] = state.userWorkspaces[rk] || {};
                    state.userWorkspaces[rk].supervisor = { ...ru.supervisor };
                  }
                    if (ru.trialDays !== undefined) lu.trialDays = ru.trialDays;
                    if (ru.trialEndsAt !== undefined) lu.trialEndsAt = ru.trialEndsAt;
                    if (ru.supervisor && ru.supervisor.username) {
                      lu.supervisor = { ...ru.supervisor };
                      state.userWorkspaces = state.userWorkspaces || {};
                      state.userWorkspaces[rk] = state.userWorkspaces[rk] || {};
                      state.userWorkspaces[rk].supervisor = { ...ru.supervisor };
                    }
                    if (ru.role) lu.role = ru.role;
                    if (ru.storeCode) lu.storeCode = ru.storeCode;
                    if (ru.countryCode) lu.countryCode = ru.countryCode;
                    const _mergedS = mergeUserSessionFields(lu, ru);
                    lu.activeSessions = _mergedS.activeSessions;
                    lu.revokedDevices = _mergedS.revokedDevices;
                    if (_mergedS.sessionsClearedAt) lu.sessionsClearedAt = _mergedS.sessionsClearedAt;
                    if (ru.suspended !== undefined) lu.suspended = ru.suspended;
                    if (ru.maxPc !== undefined) lu.maxPc = ru.maxPc;
                    if (ru.maxMobile !== undefined) lu.maxMobile = ru.maxMobile;
                    lu.syncedToSupabase = true;
                  }
                }
              });
            }
            if (Array.isArray(remote.deletedLicenses) && remote.deletedLicenses.length) {
              state.deletedLicenses = Array.isArray(state.deletedLicenses) ? state.deletedLicenses : [];
              remote.deletedLicenses.forEach(dk => {
                const k = String(dk || '').toUpperCase();
                if (k && !state.deletedLicenses.includes(k)) state.deletedLicenses.push(k);
              });
            }
            const deletedLicSet = new Set((state.deletedLicenses || []).map(x => String(x || '').toUpperCase()));
            if (deletedLicSet.size > 0) {
              state.licenses = (state.licenses || []).filter(l => !deletedLicSet.has(String(l.key || '').toUpperCase()));
            }
            if (Array.isArray(remote.licenses) && remote.licenses.length) {
              const licMap = new Map((state.licenses || []).map(l => [String(l.key || '').toUpperCase(), l]));
              remote.licenses.forEach(rl => {
                const lk = rl && rl.key ? String(rl.key).toUpperCase() : '';
                if (!lk || deletedLicSet.has(lk)) return;
                if (!licMap.has(lk)) {
                  state.licenses.push(rl);
                } else {
                  const ll = licMap.get(lk);
                  if (rl.active !== undefined) ll.active = rl.active;
                  if (rl.assignedTo !== undefined) ll.assignedTo = rl.assignedTo;
                  if (rl.plan !== undefined) ll.plan = rl.plan;
                  if (rl.expiresAt !== undefined) ll.expiresAt = rl.expiresAt;
                  if (rl.note !== undefined) ll.note = rl.note;
                }
              });
            }
            if (remote.adminAuth && remote.adminAuth.username && remote.adminAuth.password) {
              state.adminAuth = { ...(state.adminAuth || {}), ...remote.adminAuth };
            }
            if (remote.deviceLimits && typeof remote.deviceLimits === 'object') {
              state.settings = state.settings || {};
              state.settings.deviceLimits = { ...remote.deviceLimits };
            }
            if (Array.isArray(remote.supportTickets) || Array.isArray(remote.deletedTicketIds)) {
              state.settings = state.settings || {};
              state.settings.adminSuite = state.settings.adminSuite || { tickets: [], deletedTicketIds: [] };
              const _sLocal = state.settings.adminSuite;
              _sLocal.deletedTicketIds = Array.from(new Set([...(remote.deletedTicketIds || []), ...(_sLocal.deletedTicketIds || [])].filter(Boolean)));
              _sLocal.tickets = mergeSupportTicketsArrays(remote.supportTickets || [], _sLocal.tickets || [], _sLocal.deletedTicketIds);
              if (typeof window.ctkRenderAdminSuite === 'function') window.ctkRenderAdminSuite();
              if (typeof window.ctkRenderSupTicketsList === 'function') window.ctkRenderSupTicketsList();
            }
            if (typeof window.ctkCheckDeviceLimitNow === 'function') {
              setTimeout(() => window.ctkCheckDeviceLimitNow(), 80);
            }
            if (remote.emailJs && remote.emailJs.serviceId && remote.emailJs.templateId && remote.emailJs.publicKey) {
              state.settings.emailJs = { ...remote.emailJs };
              if (typeof renderEmailJsAdminUI === 'function') renderEmailJsAdminUI();
            }
            if (remote.globalUiConfig && typeof remote.globalUiConfig === 'object') {
              state.uiConfig = state.uiConfig || {};
              const remoteUiTs = String(remote.globalUiUpdatedAt || '');
              const localUiTs = String(state.uiConfig._globalUiUpdatedAt || '');
              const shouldApplyGlobalUi = !(typeof adminUnlocked !== 'undefined' && adminUnlocked) && (!localUiTs || (remoteUiTs && remoteUiTs >= localUiTs));
              if (shouldApplyGlobalUi) {
                const g = remote.globalUiConfig;
                const prevJson = JSON.stringify({
                  themeColor: state.uiConfig.themeColor,
                  customColorHex: state.uiConfig.customColorHex,
                  designTheme: state.uiConfig.designTheme,
                  colorMode: state.uiConfig.colorMode,
                  menuStyle: state.uiConfig.menuStyle,
                  menuPalette: state.uiConfig.menuPalette,
                  menuItems: state.uiConfig.menuItems,
                  posLayout: state.uiConfig.posLayout,
                  paymentTheme: state.uiConfig.paymentTheme,
                  appIcon: state.uiConfig.appIcon,
                  loginSubtitle: state.uiConfig.loginSubtitle,
                  receiptFooter: state.uiConfig.receiptFooter
                });
                const nextUi = {
                  themeColor: g.themeColor,
                  customColorHex: g.customColorHex,
                  designTheme: g.designTheme,
                  colorMode: g.colorMode,
                  menuStyle: g.menuStyle,
                  menuPalette: g.menuPalette,
                  menuItems: g.menuItems,
                  posLayout: g.posLayout,
                  paymentTheme: g.paymentTheme,
                  appIcon: g.appIcon,
                  loginSubtitle: g.loginSubtitle,
                  receiptFooter: g.receiptFooter
                };
                if (JSON.stringify(nextUi) !== prevJson) {
                  Object.keys(nextUi).forEach(k => {
                    if (nextUi[k] !== undefined) state.uiConfig[k] = nextUi[k];
                  });
                  if (remoteUiTs) state.uiConfig._globalUiUpdatedAt = remoteUiTs;
                  if (typeof applyThemeColor === 'function') applyThemeColor(state.uiConfig.themeColor || 'blue');
                  if (typeof applyAppIcon === 'function') applyAppIcon(state.uiConfig.appIcon || 'azul-real');
                  if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
                  if (typeof applyPageVisuals === 'function') applyPageVisuals();
                  if (typeof saveState === 'function') saveState();
                }
              }
            } else if (remote.appIcon && typeof applyAppIcon === 'function') {
              state.uiConfig = state.uiConfig || {};
              if (state.uiConfig.appIcon !== remote.appIcon) {
                state.uiConfig.appIcon = remote.appIcon;
                applyAppIcon(remote.appIcon);
              }
            }
          }
        }

        if (typeof adminUnlocked !== 'undefined' && adminUnlocked) {
          const _suiteS = (state.settings && state.settings.adminSuite) || {};
          const masterPayload = {
            syncKey: cfg.syncKey || '',
            emailJs: state.settings.emailJs || null,
            users: state.users || [],
            deletedUsers: state.deletedUsers || [],
            deletedLicenses: state.deletedLicenses || [],
            licenses: state.licenses || [],
            deviceLimits: (state.settings && state.settings.deviceLimits) || { enabled: true, maxPc: 1, maxMobile: 1 },
            supportTickets: Array.isArray(_suiteS.tickets) ? _suiteS.tickets : [],
            deletedTicketIds: Array.isArray(_suiteS.deletedTicketIds) ? _suiteS.deletedTicketIds : [],
            adminAuth: state.adminAuth || null,
            appIcon: (state.uiConfig && state.uiConfig.appIcon) || 'azul-real',
            globalUiConfig: {
              themeColor: (state.uiConfig && state.uiConfig.themeColor) || 'blue',
              customColorHex: (state.uiConfig && state.uiConfig.customColorHex) || '#2563eb',
              designTheme: (state.uiConfig && state.uiConfig.designTheme) || 'modern',
              colorMode: (state.uiConfig && state.uiConfig.colorMode) || 'light',
              menuStyle: (state.uiConfig && state.uiConfig.menuStyle) || 'drawer-dark',
              menuPalette: (state.uiConfig && state.uiConfig.menuPalette) || null,
              menuItems: (state.uiConfig && Array.isArray(state.uiConfig.menuItems)) ? state.uiConfig.menuItems : [],
              posLayout: (state.uiConfig && state.uiConfig.posLayout) || 'default',
              paymentTheme: (state.uiConfig && state.uiConfig.paymentTheme) || 'classic',
              appIcon: (state.uiConfig && state.uiConfig.appIcon) || 'azul-real',
              loginSubtitle: (state.uiConfig && state.uiConfig.loginSubtitle) || 'Inicia sesión para acceder a la caja',
              receiptFooter: (state.uiConfig && state.uiConfig.receiptFooter) || '¡Gracias por su compra!'
            },
            globalUiUpdatedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          const upMaster = await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
            method: 'POST',
            headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify({
              store_code: masterCode,
              sync_key: cfg.syncKey || '',
              payload: masterPayload,
              updated_at: new Date().toISOString()
            })
          });
          if (!upMaster.ok) throw new Error('HTTP ' + upMaster.status);
        }

        // 2. Sincronizar UNICAMENTE la fila del usuario activo (evita sobrescribir o mezclar datos de otros usuarios)
        const activeOwnerKey = String(state.activeWorkspaceOwner || (typeof activeSessionUser !== 'undefined' && activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || '').trim().toLowerCase();
        let usersToSync = [];
        if (activeOwnerKey) {
          const activeUserObj = (state.users || []).find(u => String(u.username || '').toLowerCase() === activeOwnerKey);
          usersToSync = [activeUserObj || {
            username: activeOwnerKey,
            storeCode: (typeof getUserStoreCode === 'function' ? getUserStoreCode(activeOwnerKey) : ('CTK-TIENDA-' + activeOwnerKey.toUpperCase()))
          }];
        }

        if (activeOwnerKey && typeof syncLiveWorkspaceToStore === 'function') syncLiveWorkspaceToStore();
        for (const usr of usersToSync) {
          if (!usr || !usr.username) continue;
          const ownerKey = usr.username.toLowerCase();
          const uStoreCode = usr.storeCode || (typeof getUserStoreCode === 'function' ? getUserStoreCode(usr.username) : ('CTK-TIENDA-' + usr.username.toUpperCase()));
          let ws = (state.userWorkspaces && state.userWorkspaces[ownerKey])
            ? state.userWorkspaces[ownerKey]
            : (typeof createBlankWorkspace === 'function' ? createBlankWorkspace(usr) : {});

          // PROTECCIÓN ANTI-BORRADO EN ACTUALIZACIONES:
          // Antes de subir, consultar la fila remota. Si la nube ya tiene inventario/ventas/equipo
          // y este equipo está vacío (recién actualizado o reinstalado), RESTAURAR desde la nube en vez de borrarla.
          try {
            const checkRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(uStoreCode)}&select=payload&limit=1`, { headers });
            if (checkRes.ok) {
              const checkRows = await checkRes.json();
              const rWs = Array.isArray(checkRows) && checkRows[0] && checkRows[0].payload && checkRows[0].payload.workspace
                ? checkRows[0].payload.workspace : null;
              if (rWs) {
                const countLen = (o, k) => Array.isArray(o && o[k]) ? o[k].length : 0;
                const localScore = countLen(ws, 'products') + countLen(ws, 'sales') + countLen(ws, 'clients') + countLen(ws, 'creditCustomers') + countLen(ws, 'accounting') + countLen(ws, 'returns');
                const remoteScore = countLen(rWs, 'products') + countLen(rWs, 'sales') + countLen(rWs, 'clients') + countLen(rWs, 'creditCustomers') + countLen(rWs, 'accounting') + countLen(rWs, 'returns');

                // Conservar siempre supervisor y vendedores si localmente faltan
                if (!ws.supervisor && rWs.supervisor) ws.supervisor = rWs.supervisor;
                if ((!Array.isArray(ws.vendors) || ws.vendors.length === 0) && Array.isArray(rWs.vendors) && rWs.vendors.length > 0) ws.vendors = rWs.vendors;

                // Si localmente está vacío pero la nube tiene datos reales: RESTAURAR en lugar de sobrescribir
                if (localScore === 0 && remoteScore > 0) {
                  ws = { ...ws, ...rWs };
                  state.userWorkspaces = state.userWorkspaces || {};
                  state.userWorkspaces[ownerKey] = ws;
                  if (String(state.activeWorkspaceOwner || '').toLowerCase() === ownerKey) {
                    if (typeof activateUserWorkspace === 'function') activateUserWorkspace(ownerKey, usr);
                  }
                  continue;
                }
                // Conservar arreglos remotos si el local los tiene vacíos (por ejemplo tras una actualización)
                ['products', 'sales', 'clients', 'creditCustomers', 'creditMovements', 'returns', 'accounting', 'suppliers', 'supplierOrders'].forEach(arrKey => {
                  if (countLen(ws, arrKey) === 0 && countLen(rWs, arrKey) > 0) {
                    ws[arrKey] = rWs[arrKey];
                  }
                });
                if (!ws.cashConfig && rWs.cashConfig) ws.cashConfig = rWs.cashConfig;
                if ((!ws.profile || !ws.profile.bizLogo) && rWs.profile && rWs.profile.bizLogo) {
                  ws.profile = { ...(ws.profile || {}), bizLogo: rWs.profile.bizLogo };
                }
              }
            }
          } catch (_) {}

          const upUser = await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
            method: 'POST',
            headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify({
              store_code: uStoreCode,
              sync_key: cfg.syncKey || '',
              payload: {
                owner: usr.username,
                storeCode: uStoreCode,
                workspace: ws,
                updatedAt: new Date().toISOString()
              },
              updated_at: new Date().toISOString()
            })
          });
          if (!upUser.ok) throw new Error('HTTP ' + upUser.status);
        }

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
      } finally {
        supaIsSyncing = false;
        if (supaSyncQueued) {
          supaSyncQueued = false;
          setTimeout(() => syncWithSupabaseCloud(true), 250);
        }
      }
    }

    
    function mergeUserSessionFields(prev, next) {
      if (!prev) return next;
      const out = { ...prev, ...next };
      const pClr = prev.sessionsClearedAt ? new Date(prev.sessionsClearedAt).getTime() : 0;
      const nClr = next.sessionsClearedAt ? new Date(next.sessionsClearedAt).getTime() : 0;
      if (pClr > nClr) {
        out.activeSessions = Array.isArray(prev.activeSessions) ? [...prev.activeSessions] : [];
        out.revokedDevices = Array.isArray(prev.revokedDevices) ? [...prev.revokedDevices] : [];
        out.sessionsClearedAt = prev.sessionsClearedAt;
      } else if (nClr > pClr) {
        out.activeSessions = Array.isArray(next.activeSessions) ? [...next.activeSessions] : [];
        out.revokedDevices = Array.isArray(next.revokedDevices) ? [...next.revokedDevices] : [];
        out.sessionsClearedAt = next.sessionsClearedAt;
      } else {
        const byId = new Map();
        (prev.activeSessions || []).forEach(s => { if (s && s.deviceId) byId.set(s.deviceId, s); });
        (next.activeSessions || []).forEach(s => {
          if (!s || !s.deviceId) return;
          const old = byId.get(s.deviceId);
          if (!old || new Date(s.lastSeen || 0).getTime() >= new Date(old.lastSeen || 0).getTime()) {
            byId.set(s.deviceId, s);
          }
        });
        out.activeSessions = Array.from(byId.values());
        out.revokedDevices = Array.from(new Set([...(prev.revokedDevices || []), ...(next.revokedDevices || [])]));
        const supById = new Map();
        (prev.supervisorSessions || []).forEach(s => { if (s && s.deviceId) supById.set(s.deviceId, s); });
        (next.supervisorSessions || []).forEach(s => {
          if (!s || !s.deviceId) return;
          const oldS = supById.get(s.deviceId);
          if (!oldS || new Date(s.lastSeen || 0).getTime() >= new Date(oldS.lastSeen || 0).getTime()) {
            supById.set(s.deviceId, s);
          }
        });
        out.supervisorSessions = Array.from(supById.values());
        out.supRevokedDevices = Array.from(new Set([...(prev.supRevokedDevices || []), ...(next.supRevokedDevices || [])]));
      }
      return out;
    }

    function mergeSupportTicketsArrays(remoteArr, localArr, deletedArr) {
      const delSet = new Set((deletedArr || []).map(x => String(x || '').trim()).filter(Boolean));
      const map = new Map();
      (remoteArr || []).forEach(t => {
        if (!t || !t.id || delSet.has(String(t.id))) return;
        map.set(String(t.id), t);
      });
      (localArr || []).forEach(t => {
        if (!t || !t.id || delSet.has(String(t.id))) return;
        const k = String(t.id);
        const prev = map.get(k);
        if (!prev) {
          map.set(k, t);
        } else {
          const pt = new Date(prev.updatedAt || prev.createdAt || 0).getTime();
          const lt = new Date(t.updatedAt || t.createdAt || 0).getTime();
          if (lt >= pt) map.set(k, { ...prev, ...t });
        }
      });
      return Array.from(map.values()).sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime()).slice(0, 200);
    }

    window.ctkSyncTicketsWithSupabase = async function () {
      const cfg = getCloudCfg();
      const baseUrl = cleanSupaUrl(cfg.url);
      const apiKey = cleanAsciiInput(cfg.anonKey);
      if (!baseUrl || !apiKey || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      try {
        const headers = buildSupaHeaders(apiKey);
        state.settings = state.settings || {};
        state.settings.adminSuite = state.settings.adminSuite || { tickets: [], deletedTicketIds: [] };
        const suite = state.settings.adminSuite;
        const getRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.CTK-TIENDA-MASTER&select=payload&limit=1`, { headers, cache: 'no-store' });
        if (!getRes.ok) return;
        const rows = await getRes.json();
        const remote = (Array.isArray(rows) && rows[0] && rows[0].payload) ? rows[0].payload : {};
        const mergedDel = Array.from(new Set([...(remote.deletedTicketIds || []), ...(suite.deletedTicketIds || [])].filter(Boolean)));
        suite.deletedTicketIds = mergedDel;
        suite.tickets = mergeSupportTicketsArrays(remote.supportTickets || [], suite.tickets || [], mergedDel);

        const nextPayload = {
          ...remote,
          supportTickets: suite.tickets,
          deletedTicketIds: mergedDel,
          updatedAt: new Date().toISOString()
        };
        await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            store_code: 'CTK-TIENDA-MASTER',
            sync_key: cfg.syncKey || remote.syncKey || '',
            payload: nextPayload,
            updated_at: new Date().toISOString()
          })
        });
        if (typeof saveState === 'function') saveState();
        if (typeof window.ctkRenderAdminSuite === 'function') window.ctkRenderAdminSuite();
        if (typeof window.ctkRenderSupTicketsList === 'function') window.ctkRenderSupTicketsList();
      } catch (_) {}
    };

    async function pushMasterUsersToSupabase(opts) {
      const cfg = getCloudCfg();
      const baseUrl = cleanSupaUrl(cfg.url);
      const apiKey = cleanAsciiInput(cfg.anonKey);
      if (!baseUrl || !apiKey) return false;
      const reRegKey = opts && opts.reRegisterUser ? String(opts.reRegisterUser).trim().toLowerCase() : '';
      // Identificar usuarios locales recién registrados (syncedToSupabase === false) para que un borrado viejo NUNCA los elimine
      const protectedNewKeys = new Set();
      if (reRegKey) protectedNewKeys.add(reRegKey);
      (state.users || []).forEach(lu => {
        const lk = lu && lu.username ? String(lu.username).trim().toLowerCase() : '';
        if (lk && lu.syncedToSupabase === false) protectedNewKeys.add(lk);
      });
      try {
        const headers = buildSupaHeaders(apiKey);
        // Traer primero la lista remota para fusionar y NUNCA sobrescribir usuarios existentes desde un navegador nuevo
        try {
          const getRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent('CTK-TIENDA-MASTER')}&select=payload&limit=1`, { headers, cache: 'no-store' });
          if (getRes.ok) {
            const rows = await getRes.json();
            const remote = Array.isArray(rows) && rows[0] && rows[0].payload ? rows[0].payload : null;
            if (remote) {
              // Unión de deletedUsers (local + Supabase), EXCEPTUANDO usuarios recién registrados o re-registrados explícitamente
              const delSet = new Set([...(Array.isArray(remote.deletedUsers) ? remote.deletedUsers : []), ...(Array.isArray(state.deletedUsers) ? state.deletedUsers : [])].map(x => String(x || '').trim().toLowerCase()).filter(Boolean));
              protectedNewKeys.forEach(pk => delSet.delete(pk));
              state.deletedUsers = Array.from(delSet);
              const mergedUsers = new Map();
              (remote.users || []).forEach(ru => {
                const k = ru && ru.username ? String(ru.username).trim().toLowerCase() : '';
                if (k && !delSet.has(k)) mergedUsers.set(k, ru);
              });
              (state.users || []).forEach(lu => {
                const k = lu && lu.username ? String(lu.username).trim().toLowerCase() : '';
                if (!k || delSet.has(k)) return;
                const prev = mergedUsers.get(k);
                mergedUsers.set(k, prev ? mergeUserSessionFields(prev, lu) : lu);
              });
              state.users = Array.from(mergedUsers.values());

              const delLicSet = new Set([...(state.deletedLicenses || []), ...(remote.deletedLicenses || [])].map(x => String(x || '').toUpperCase()));
              state.deletedLicenses = Array.from(delLicSet).filter(Boolean);
              const mergedLics = new Map();
              (remote.licenses || []).forEach(rl => {
                const k = rl && rl.key ? String(rl.key).toUpperCase() : '';
                if (k && !delLicSet.has(k)) mergedLics.set(k, rl);
              });
              (state.licenses || []).forEach(ll => {
                const k = ll && ll.key ? String(ll.key).toUpperCase() : '';
                if (k && !delLicSet.has(k)) mergedLics.set(k, ll);
              });
              state.licenses = Array.from(mergedLics.values());
            }
          }
        } catch (mergeErr) {}
        const _suiteP = (state.settings && state.settings.adminSuite) || {};
        const masterPayload = {
          syncKey: cfg.syncKey || '',
          emailJs: state.settings.emailJs || null,
          users: state.users || [],
          deletedUsers: state.deletedUsers || [],
          deletedLicenses: state.deletedLicenses || [],
          licenses: state.licenses || [],
          deviceLimits: (state.settings && state.settings.deviceLimits) || { enabled: true, maxPc: 1, maxMobile: 1 },
          supportTickets: Array.isArray(_suiteP.tickets) ? _suiteP.tickets : [],
          deletedTicketIds: Array.isArray(_suiteP.deletedTicketIds) ? _suiteP.deletedTicketIds : [],
          adminAuth: state.adminAuth || null,
          updatedAt: new Date().toISOString()
        };
        const postRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            store_code: 'CTK-TIENDA-MASTER',
            sync_key: cfg.syncKey || '',
            payload: masterPayload,
            updated_at: new Date().toISOString()
          })
        });
        if (postRes.ok) {
          (state.users || []).forEach(u => { u.syncedToSupabase = true; });
          if (typeof saveState === 'function') saveState();
          return true;
        } else {
          console.error('Supabase master push HTTP error:', postRes.status);
          if (typeof showToast === 'function') {
            showToast(`Aviso nube (HTTP ${postRes.status}): verifica tabla ctk_sync y permisos RLS en Supabase`, 'warn');
          }
          return false;
        }
      } catch (e) {
        console.error('Supabase master push error:', e);
        if (typeof showToast === 'function') {
          showToast('Sin respuesta de Supabase al guardar el usuario (guardado local)', 'warn');
        }
        return false;
      }
    }

    async function deleteSupabaseUserRow(uStoreCode, deletedUsername) {
      const cfg = getCloudCfg();
      const baseUrl = cleanSupaUrl(cfg.url);
      const apiKey = cleanAsciiInput(cfg.anonKey);
      if (!baseUrl || !apiKey) return;
      try {
        const headers = buildSupaHeaders(apiKey);
        if (uStoreCode) {
          await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(uStoreCode)}`, {
            method: 'DELETE',
            headers
          });
        }
        // v10.14.0: Leer primero CTK-TIENDA-MASTER para borrar SOLO el usuario indicado sin perder otras cuentas nuevas
        const targetDel = String(deletedUsername || '').trim().toLowerCase();
        let mergedRemoteUsers = Array.isArray(state.users) ? [...state.users] : [];
        let mergedDelUsers = Array.from(new Set([...(state.deletedUsers || []), ...(targetDel ? [targetDel] : [])].map(x => String(x || '').trim().toLowerCase()).filter(Boolean)));
        let mergedLics = Array.isArray(state.licenses) ? [...state.licenses] : [];
        let mergedDelLics = Array.isArray(state.deletedLicenses) ? [...state.deletedLicenses] : [];
        let mergedDeviceLimits = (state.settings && state.settings.deviceLimits) || { enabled: true, maxPc: 1, maxMobile: 1 };
        let mergedTickets = (state.settings && state.settings.adminSuite && Array.isArray(state.settings.adminSuite.tickets)) ? state.settings.adminSuite.tickets : [];
        let mergedDelTickets = (state.settings && state.settings.adminSuite && Array.isArray(state.settings.adminSuite.deletedTicketIds)) ? state.settings.adminSuite.deletedTicketIds : [];
        try {
          const gRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent('CTK-TIENDA-MASTER')}&select=payload&limit=1`, { headers });
          if (gRes.ok) {
            const gRows = await gRes.json();
            const rem = Array.isArray(gRows) && gRows[0] && gRows[0].payload ? gRows[0].payload : null;
            if (rem) {
              mergedDelUsers = Array.from(new Set([...(rem.deletedUsers || []), ...mergedDelUsers].map(x => String(x || '').trim().toLowerCase()).filter(Boolean)));
              const delSetNow = new Set(mergedDelUsers);
              const uMap = new Map();
              (rem.users || []).forEach(ru => {
                const k = String((ru && ru.username) || '').trim().toLowerCase();
                if (k && !delSetNow.has(k)) uMap.set(k, ru);
              });
              (state.users || []).forEach(lu => {
                const k = String((lu && lu.username) || '').trim().toLowerCase();
                if (k && !delSetNow.has(k) && !uMap.has(k)) uMap.set(k, lu);
              });
              mergedRemoteUsers = Array.from(uMap.values());
              if (Array.isArray(rem.licenses) && rem.licenses.length) mergedLics = rem.licenses;
              if (Array.isArray(rem.deletedLicenses)) mergedDelLics = Array.from(new Set([...rem.deletedLicenses, ...mergedDelLics]));
              if (rem.deviceLimits) mergedDeviceLimits = rem.deviceLimits;
              if (Array.isArray(rem.supportTickets) && rem.supportTickets.length >= mergedTickets.length) mergedTickets = rem.supportTickets;
              if (Array.isArray(rem.deletedTicketIds)) mergedDelTickets = Array.from(new Set([...rem.deletedTicketIds, ...mergedDelTickets]));
            }
          }
        } catch (_) {}
        state.deletedUsers = mergedDelUsers;
        state.users = mergedRemoteUsers;
        const masterPayload = {
          syncKey: cfg.syncKey || '',
          emailJs: state.settings.emailJs || null,
          users: mergedRemoteUsers,
          deletedUsers: mergedDelUsers,
          deletedLicenses: mergedDelLics,
          licenses: mergedLics,
          deviceLimits: mergedDeviceLimits,
          supportTickets: mergedTickets,
          deletedTicketIds: mergedDelTickets,
          adminAuth: state.adminAuth || null,
          updatedAt: new Date().toISOString()
        };
        await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            store_code: 'CTK-TIENDA-MASTER',
            sync_key: cfg.syncKey || '',
            payload: masterPayload,
            updated_at: new Date().toISOString()
          })
        });
      } catch (e) {}
    }

    function initSupabaseCloudSync() {
      renderSupabaseSettingsUI();
      if (typeof updateOfflineStatusBadge === 'function') {
        updateOfflineStatusBadge(typeof navigator === 'undefined' ? true : navigator.onLine !== false, getCloudCfg().pendingCount || 0);
      }
      if (supaAutoTimer) clearInterval(supaAutoTimer);
      const cfg = getCloudCfg();
      if (cfg.autoSync === true && cfg.url && cfg.anonKey) {
        supaAutoTimer = setInterval(() => { if (state.activeWorkspaceOwner && typeof activeSessionUser !== 'undefined' && activeSessionUser) syncWithSupabaseCloud(true); }, 10000);
      }
    }

    document.getElementById('btn-supa-save')?.addEventListener('click', () => {
      const cfg = getCloudCfg();
      cfg.url = cleanSupaUrl(document.getElementById('supa-url').value);
      cfg.anonKey = cleanAsciiInput(document.getElementById('supa-key').value);
      cfg.storeCode = (document.getElementById('supa-store-code').value.trim() || 'CTK-TIENDA-MASTER').toUpperCase();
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
      cfg.url = cleanSupaUrl(document.getElementById('supa-url').value);
      cfg.anonKey = cleanAsciiInput(document.getElementById('supa-key').value);
      cfg.storeCode = (document.getElementById('supa-store-code').value.trim() || 'CTK-TIENDA-MASTER').toUpperCase();
      cfg.syncKey = document.getElementById('supa-sync-key').value.trim();
      saveState();
      syncWithSupabaseCloud(false);
    });

    document.getElementById('btn-supa-show-sql')?.addEventListener('click', () => {
      document.getElementById('supa-sql-box')?.classList.toggle('hidden');
    });

    async function testSupabaseConnection() {
      const box = document.getElementById('supa-diag-box');
      const baseUrl = cleanSupaUrl(document.getElementById('supa-url')?.value || getCloudCfg().url);
      const apiKey = cleanAsciiInput(document.getElementById('supa-key')?.value || getCloudCfg().anonKey);
      const storeCode = String(document.getElementById('supa-store-code')?.value || getCloudCfg().storeCode || 'CTK-TIENDA-MASTER').trim().toUpperCase();

      if (!box) return;
      box.className = 'p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold';
      box.textContent = 'Probando conexión en vivo con Supabase...';
      box.classList.remove('hidden');

      if (!baseUrl || !apiKey) {
        box.className = 'p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold';
        box.textContent = '⚠ Falta la Project URL o la Publishable / Anon Key de Supabase.';
        return;
      }
      if (apiKey.length < 25) {
        box.className = 'p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-semibold';
        box.textContent = `✕ La clave API está incompleta (solo tiene ${apiKey.length} caracteres). Cópiala completa desde Supabase.`;
        return;
      }

      try {
        const res = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(storeCode)}&select=store_code,updated_at,payload`, {
          headers: buildSupaHeaders(apiKey)
        });
        if (res.status === 401 || res.status === 403) {
          let detail = '';
          try { detail = await res.text(); } catch (e) {}
          box.className = 'p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-semibold space-y-1';
          box.innerHTML = `<p>✕ Error de permisos (HTTP ${res.status}) — largo clave: ${apiKey.length} caracteres.</p>` +
            (detail ? `<p class="font-mono text-[11px] break-all">${detail}</p>` : '');
          return;
        }
        if (res.status === 404) {
          box.className = 'p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-semibold';
          box.textContent = '✕ Conexión con el proyecto OK, pero la tabla ctk_sync no existe. Presiona "Ver SQL para Supabase" y ejecútalo en SQL Editor.';
          return;
        }
        if (!res.ok) throw new Error('HTTP ' + res.status);

        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0 && rows[0].payload) {
          const p = rows[0].payload;
          const ws = p.workspace && typeof p.workspace === 'object' ? p.workspace : p;
          const uCnt = Array.isArray(p.users) ? p.users.length : 0;
          const cCnt = Array.isArray(ws.clients) ? ws.clients.length : 0;
          const crCnt = Array.isArray(ws.creditCustomers) ? ws.creditCustomers.length : 0;
          const pCnt = Array.isArray(ws.products) ? ws.products.length : 0;
          const sCnt = Array.isArray(ws.sales) ? ws.sales.length : 0;
          const lCnt = Array.isArray(p.licenses) ? p.licenses.length : 0;
          const upd = rows[0].updated_at ? new Date(rows[0].updated_at).toLocaleString('es-VE') : 'Reciente';
          box.className = 'p-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs space-y-1';
          box.innerHTML = `<p class="font-bold">✓ CONEXIÓN EXITOSA Y BASE DE DATOS SINCRONIZADA (${storeCode})</p>
            <p>Último respaldo en Supabase: <strong>${upd}</strong></p>
            <p>En la nube: <strong>${uCnt}</strong> usuario(s) • <strong>${cCnt}</strong> cliente(s) • <strong>${crCnt}</strong> crédito(s) • <strong>${pCnt}</strong> producto(s) • <strong>${sCnt}</strong> venta(s) • <strong>${lCnt}</strong> licencia(s)</p>`;
          showToast('Conexión exitosa con Supabase');
        } else {
          box.className = 'p-3 rounded-xl border border-blue-300 bg-blue-50 text-blue-900 text-xs font-semibold';
          box.textContent = `✓ Conexión exitosa con Supabase y tabla ctk_sync lista, pero "${storeCode}" aún no tiene datos subidos. Toca "Sincronizar con Nube ahora".`;
        }
      } catch (err) {
        box.className = 'p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-semibold';
        box.textContent = `✕ No se pudo conectar con Supabase (${err.message}). Revisa la Project URL y tu internet.`;
      }
    }

    document.getElementById('btn-supa-diagnostic')?.addEventListener('click', testSupabaseConnection);


    async function pushUserWorkspaceToSupabase(usr) {
      if (!usr || !usr.username) return;
      const cfg = getCloudCfg();
      const baseUrl = cleanSupaUrl(cfg.url);
      const apiKey = cleanAsciiInput(cfg.anonKey);
      if (!baseUrl || !apiKey) return;
      const ownerKey = String(usr.username).trim().toLowerCase();
      const uStoreCode = usr.storeCode || (typeof getUserStoreCode === 'function' ? getUserStoreCode(usr.username) : ('CTK-TIENDA-' + usr.username.toUpperCase()));
      const ws = (state.userWorkspaces && state.userWorkspaces[ownerKey])
        ? state.userWorkspaces[ownerKey]
        : (typeof createBlankWorkspace === 'function' ? createBlankWorkspace(usr) : {});
      try {
        const headers = buildSupaHeaders(apiKey);
        const res = await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            store_code: uStoreCode,
            sync_key: cfg.syncKey || '',
            payload: {
              owner: usr.username,
              storeCode: uStoreCode,
              workspace: ws,
              updatedAt: new Date().toISOString()
            },
            updated_at: new Date().toISOString()
          })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        usr.syncedToSupabase = true;
        saveState();
      } catch (e) {
        if (typeof showToast === 'function') showToast('Guardado local; revisa conexión Supabase para subir Supervisor', 'warn');
      }
    }

    async function pullLatestAuthFromSupabase(targetUsername) {
      try {
        const cfg = getCloudCfg();
        if (!cfg || !cfg.url || !cfg.anonKey) return false;
        const baseUrl = cleanSupaUrl(cfg.url);
        const masterCode = 'CTK-TIENDA-MASTER';
        const headers = buildSupaHeaders(cleanAsciiInput(cfg.anonKey));
        const res = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(masterCode)}&select=payload&limit=1`, { headers });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows[0] && rows[0].payload) {
            const remote = rows[0].payload;
            const deletedSet = new Set((remote.deletedUsers || state.deletedUsers || []).map(x => String(x || '').toLowerCase()));
            if (Array.isArray(remote.users) && remote.users.length) {
              state.users = Array.isArray(state.users) ? state.users : [];
              const localMap = new Map(state.users.map(u => [String(u.username || '').toLowerCase(), u]));
              remote.users.forEach(ru => {
                const rk = ru && ru.username ? String(ru.username).toLowerCase() : '';
                if (!rk || deletedSet.has(rk)) return;
                if (!localMap.has(rk)) {
                  state.users.push({ ...ru, syncedToSupabase: true });
                } else {
                  const lu = localMap.get(rk);
                  if (ru.password) lu.password = ru.password;
                  if (ru.email) lu.email = ru.email;
                  if (ru.name) lu.name = ru.name;
                  if (ru.licenseKey !== undefined) lu.licenseKey = ru.licenseKey;
                  if (ru.trialDays !== undefined) lu.trialDays = ru.trialDays;
                  if (ru.trialEndsAt !== undefined) lu.trialEndsAt = ru.trialEndsAt;
                  if (ru.supervisor && ru.supervisor.username) {
                    lu.supervisor = { ...ru.supervisor };
                    state.userWorkspaces = state.userWorkspaces || {};
                    state.userWorkspaces[rk] = state.userWorkspaces[rk] || {};
                    state.userWorkspaces[rk].supervisor = { ...ru.supervisor };
                  }
                  if (ru.role) lu.role = ru.role;
                  if (ru.storeCode) lu.storeCode = ru.storeCode;
                  if (ru.countryCode) lu.countryCode = ru.countryCode;
                  lu.syncedToSupabase = true;
                }
              });
            }
            if (Array.isArray(remote.licenses) && remote.licenses.length) {
              state.licenses = Array.isArray(state.licenses) ? state.licenses : [];
              const licMap = new Map(state.licenses.map(l => [String(l.key || '').toUpperCase(), l]));
              remote.licenses.forEach(rl => {
                const lk = rl && rl.key ? String(rl.key).toUpperCase() : '';
                if (!lk) return;
                if (!licMap.has(lk)) state.licenses.push(rl);
                else {
                  const ll = licMap.get(lk);
                  if (rl.active !== undefined) ll.active = rl.active;
                  if (rl.assignedTo !== undefined) ll.assignedTo = rl.assignedTo;
                }
              });
            }
            if (remote.adminAuth && remote.adminAuth.username && remote.adminAuth.password) {
              state.adminAuth = { ...(state.adminAuth || {}), ...remote.adminAuth };
            }
          }
        }
        // Si hay un usuario específico, traer estrictamente SU propio workspace (CTK-TIENDA-<USUARIO>)
        if (targetUsername) {
          const cleanU = String(targetUsername).trim();
          const lk = cleanU.toLowerCase();
          const matchedUsr = (state.users || []).find(u => u && String(u.username || '').toLowerCase() === lk);
          const uStore = (matchedUsr && matchedUsr.storeCode)
            ? matchedUsr.storeCode
            : (typeof getUserStoreCode === 'function' ? getUserStoreCode(cleanU) : ('CTK-TIENDA-' + cleanU.toUpperCase()));
          const wsRes = await fetch(`${baseUrl}/rest/v1/ctk_sync?store_code=eq.${encodeURIComponent(uStore)}&select=payload&limit=1`, { headers });
          if (wsRes.ok) {
            const wsRows = await wsRes.json();
            state.userWorkspaces = state.userWorkspaces || {};
            if (Array.isArray(wsRows) && wsRows[0] && wsRows[0].payload && wsRows[0].payload.workspace) {
              const pulledWs = wsRows[0].payload.workspace;
              state.userWorkspaces[lk] = pulledWs;
              // Solo hidratar en vivo si es exactamente el usuario activo (protección: no borrar datos locales no vacíos con arreglos vacíos de la nube)
              if (String(state.activeWorkspaceOwner || '').toLowerCase() === lk) {
                if (Array.isArray(pulledWs.products) && (pulledWs.products.length > 0 || !Array.isArray(state.products) || state.products.length === 0)) state.products = pulledWs.products;
                if (Array.isArray(pulledWs.categories) && pulledWs.categories.length) state.categories = pulledWs.categories;
                if (Array.isArray(pulledWs.clients) && (pulledWs.clients.length > 0 || !Array.isArray(state.clients) || state.clients.length === 0)) state.clients = pulledWs.clients;
                if (Array.isArray(pulledWs.creditCustomers) && (pulledWs.creditCustomers.length > 0 || !Array.isArray(state.creditCustomers) || state.creditCustomers.length === 0)) state.creditCustomers = pulledWs.creditCustomers;
                if (Array.isArray(pulledWs.creditMovements) && (pulledWs.creditMovements.length > 0 || !Array.isArray(state.creditMovements) || state.creditMovements.length === 0)) state.creditMovements = pulledWs.creditMovements;
                if (Number(pulledWs.creditSeq || 0) >= Number(state.creditSeq || 0)) state.creditSeq = Number(pulledWs.creditSeq || 0);
                if (Array.isArray(pulledWs.sales) && (pulledWs.sales.length > 0 || !Array.isArray(state.sales) || state.sales.length === 0)) state.sales = pulledWs.sales;
                if (Array.isArray(pulledWs.returns) && (pulledWs.returns.length > 0 || !Array.isArray(state.returns) || state.returns.length === 0)) state.returns = pulledWs.returns;
                if (Array.isArray(pulledWs.accounting) && (pulledWs.accounting.length > 0 || !Array.isArray(state.accounting) || state.accounting.length === 0)) state.accounting = pulledWs.accounting;
                if (pulledWs.cashConfig !== undefined && pulledWs.cashConfig !== null) state.cashConfig = pulledWs.cashConfig;
                if (pulledWs.profile) state.profile = { ...(state.profile || {}), ...pulledWs.profile };
              }
            }
          }
        }
        if (typeof saveState === 'function') saveState();
        return true;
      } catch (e) {
        return false;
      }
    }

    async function forcePushActiveWorkspaceToSupabase(notifyOnError) {
      const cfg = getCloudCfg();
      const baseUrl = cleanSupaUrl(cfg.url);
      const apiKey = cleanAsciiInput(cfg.anonKey);
      if (!baseUrl || !apiKey) return false;
      const ownerKey = String(state.activeWorkspaceOwner || (typeof activeSessionUser !== 'undefined' && activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || '').trim().toLowerCase();
      if (!ownerKey) return false;
      if (typeof syncLiveWorkspaceToStore === 'function') syncLiveWorkspaceToStore();
      const ws = (state.userWorkspaces && state.userWorkspaces[ownerKey]) ? state.userWorkspaces[ownerKey] : {
        settings: state.settings || {},
        uiConfig: state.uiConfig || {},
        profile: state.profile || {},
        products: state.products || [],
        categories: state.categories || [],
        sales: state.sales || [],
        returns: state.returns || [],
        accounting: state.accounting || [],
        clients: state.clients || [],
        creditCustomers: state.creditCustomers || [],
        creditMovements: state.creditMovements || [],
        creditSeq: Number(state.creditSeq || 0),
        cart: state.cart || [],
        discountPct: state.discountPct || 0,
        sellers: state.sellers || [],
        activeSeller: state.activeSeller || '',
        cuadreDeclared: state.cuadreDeclared || {},
        cashConfig: state.cashConfig || null,
        paymentMethods: state.paymentMethods || []
      };
      const uStoreCode = (typeof getUserStoreCode === 'function' ? getUserStoreCode(ownerKey) : ('CTK-TIENDA-' + ownerKey.toUpperCase()));
      try {
        const headers = buildSupaHeaders(apiKey);
        const res = await fetch(`${baseUrl}/rest/v1/ctk_sync?on_conflict=store_code`, {
          method: 'POST',
          headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            store_code: uStoreCode,
            sync_key: cfg.syncKey || '',
            payload: {
              owner: ownerKey,
              storeCode: uStoreCode,
              workspace: ws,
              updatedAt: new Date().toISOString()
            },
            updated_at: new Date().toISOString()
          })
        });
        if (!res.ok) {
          console.error('Supabase workspace push error HTTP', res.status);
          if (notifyOnError && typeof showToast === 'function') {
            showToast(`⚠ No se pudo subir a Supabase (HTTP ${res.status}). Revisa permisos RLS/tabla ctk_sync.`, 'error');
          }
          return false;
        }
        const now = new Date();
        cfg.lastSync = now.toISOString().slice(0, 10) + ' ' + now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        cfg.pendingCount = 0;
        if (typeof saveState === 'function') saveState();
        if (typeof renderSupabaseSettingsUI === 'function') renderSupabaseSettingsUI();
        return true;
      } catch (e) {
        console.error('forcePushActiveWorkspaceToSupabase error:', e);
        return false;
      }
    }
    window.forcePushActiveWorkspaceToSupabase = forcePushActiveWorkspaceToSupabase;

    // Sincronización manual completa desde el botón de la barra superior (al lado de Calculadora)
    async function manualCloudSyncAndRefresh() {
      const icon = document.getElementById('btn-header-sync-icon');
      const btn = document.getElementById('btn-header-sync-cloud');
      if (btn && btn.dataset.syncing === '1') return;
      if (btn) btn.dataset.syncing = '1';
      if (icon) icon.classList.add('animate-spin');
      if (typeof showToast === 'function') showToast('Sincronizando facturas, inventario y clientes con la nube...', 'info');
      try {
        const ownerKey = String(state.activeWorkspaceOwner || (typeof activeSessionUser !== 'undefined' && activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || '').trim().toLowerCase();
        if (!ownerKey) {
          if (typeof showToast === 'function') showToast('Inicia sesión primero para sincronizar tu cuenta', 'warn');
          return;
        }
        const pushed = await forcePushActiveWorkspaceToSupabase(true);
        if (typeof pullLatestAuthFromSupabase === 'function') {
          await pullLatestAuthFromSupabase(ownerKey);
        }
        if (typeof syncWithSupabaseCloud === 'function') {
          await syncWithSupabaseCloud(true);
        }
        if (typeof renderInventory === 'function') renderInventory();
        if (typeof renderPOS === 'function') renderPOS();
        if (typeof renderSales === 'function') renderSales();
        if (typeof renderCreditView === 'function') renderCreditView();
        if (typeof renderSupabaseSettingsUI === 'function') renderSupabaseSettingsUI();
        if (typeof showToast === 'function') {
          showToast(pushed ? '✓ Todo sincronizado y actualizado con la nube' : '⚠ Revisa tu conexión o permisos de Supabase', pushed ? 'success' : 'warn');
        }
      } catch (err) {
        if (typeof showToast === 'function') showToast('Error al sincronizar: ' + (err && err.message ? err.message : 'sin conexión'), 'error');
      } finally {
        if (icon) icon.classList.remove('animate-spin');
        if (btn) btn.dataset.syncing = '0';
      }
    }
    window.manualCloudSyncAndRefresh = manualCloudSyncAndRefresh;

    if (!window.__ctkHeaderSyncBound) {
      window.__ctkHeaderSyncBound = true;
      document.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('#btn-header-sync-cloud')) {
          e.preventDefault();
          manualCloudSyncAndRefresh();
        }
      });
    }

    // =========================================================================
    // v10.9.3: MODO OFFLINE (FACTURACIÓN SIN INTERNET + AUTO-SINCRONIZACIÓN)
    // =========================================================================
    function openOfflineSyncModal(isOnline, pendingCount) {
      let ov = document.getElementById('ctk-sync-notif-modal');
      if (!ov) {
        ov = document.createElement('div');
        ov.id = 'ctk-sync-notif-modal';
        ov.style.cssText = 'position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,0.72);backdrop-filter:blur(6px);font-family:system-ui,-apple-system,sans-serif;';
        ov.addEventListener('click', (ev) => { if (ev.target === ov) ov.remove(); });
        document.body.appendChild(ov);
      }
      const cfg = getCloudCfg();
      const onlineNow = (typeof isOnline === 'boolean') ? isOnline : (navigator.onLine !== false);
      const pend = (typeof pendingCount === 'number') ? pendingCount : (cfg.pendingCount || 0);
      const lastStr = cfg.lastSyncAt ? new Date(cfg.lastSyncAt).toLocaleString('es-VE', { hour12: true }) : 'Aún sin registro';
      const pillBg = onlineNow ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.22)';
      const pillColor = onlineNow ? '#6ee7b7' : '#fcd34d';
      const statusTitle = onlineNow
        ? (pend > 0 ? `${pend} cambio(s) pendiente(s) por subir` : 'Todo sincronizado en la nube')
        : `Sin internet • ${pend} cambio(s) guardados localmente`;

      ov.innerHTML = `
        <div style="width:100%;max-width:360px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.28);border-radius:20px;overflow:hidden;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
          <div style="padding:14px 16px;background:linear-gradient(90deg,#1e3a8a,#172554);display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:16px;">🔄</span>
              <strong style="font-size:14px;">Estado de Sincronización</strong>
            </div>
            <button type="button" id="ctk-sync-modal-close" style="background:none;border:none;color:#cbd5e1;font-size:18px;font-weight:700;cursor:pointer;line-height:1;">×</button>
          </div>
          <div style="padding:16px;display:flex;flex-direction:column;gap:12px;font-size:12px;">
            <div style="padding:10px 12px;border-radius:12px;background:${pillBg};color:${pillColor};font-weight:700;">
              ${onlineNow ? '🟢 Conexión activa' : '🟠 Modo sin conexión'} — ${statusTitle}
            </div>
            <div style="padding:10px 12px;border-radius:12px;background:#1e293b;border:1px solid #334155;color:#cbd5e1;line-height:1.45;">
              <div><strong>Qué significa:</strong> son ventas, ajustes o cambios guardados en este equipo esperando confirmación de Supabase (no borra tus datos).</div>
              <div style="margin-top:6px;font-size:11px;color:#94a3b8;">Última sincronización: ${lastStr}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" id="ctk-sync-modal-now" style="padding:10px 12px;border-radius:12px;background:#2563eb;color:#ffffff;border:none;font-weight:700;font-size:12px;cursor:pointer;">Sincronizar ahora</button>
              <button type="button" id="ctk-sync-modal-clear" style="padding:9px 12px;border-radius:12px;background:#334155;color:#e2e8f0;border:none;font-weight:600;font-size:11px;cursor:pointer;">Limpiar aviso pendiente</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('ctk-sync-modal-close')?.addEventListener('click', () => ov.remove());
      document.getElementById('ctk-sync-modal-now')?.addEventListener('click', async () => {
        ov.remove();
        if (typeof manualCloudSyncAndRefresh === 'function') await manualCloudSyncAndRefresh();
      });
      document.getElementById('ctk-sync-modal-clear')?.addEventListener('click', () => {
        const c = getCloudCfg();
        c.pendingCount = 0;
        c.pendingOfflineSync = false;
        saveState();
        updateOfflineStatusBadge(navigator.onLine !== false, 0);
        ov.remove();
        if (typeof showToast === 'function') showToast('Aviso de sincronización limpiado');
      });
    }
    window.ctkOpenSyncNotifModal = openOfflineSyncModal;

    function updateOfflineStatusBadge(isOnline, pendingCount) {
      let badge = document.getElementById('ctk-offline-badge');
      if (!badge) {
        badge = document.createElement('button');
        badge.type = 'button';
        badge.id = 'ctk-offline-badge';
        badge.title = 'Ver estado de sincronización';
        badge.style.cssText = 'position:fixed;left:14px;bottom:16px;z-index:9989;display:none;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:800;box-shadow:0 8px 20px rgba(2,6,23,0.35);backdrop-filter:blur(8px);cursor:pointer;transition:transform .15s ease,opacity .2s ease;';
        badge.addEventListener('click', () => {
          const cfg = getCloudCfg();
          openOfflineSyncModal(navigator.onLine !== false, cfg.pendingCount || 0);
        });
        document.body.appendChild(badge);
      }
      if (!isOnline) {
        badge.style.display = 'inline-flex';
        badge.style.background = 'rgba(180,83,9,0.95)';
        badge.style.color = '#fef3c7';
        badge.style.border = '1px solid rgba(251,191,36,0.55)';
        badge.innerHTML = `<span style="font-size:13px;">📡</span><span>${pendingCount > 0 ? pendingCount : '!'}</span>`;
      } else if (pendingCount > 0) {
        badge.style.display = 'inline-flex';
        badge.style.background = 'rgba(29,78,216,0.95)';
        badge.style.color = '#ffffff';
        badge.style.border = '1px solid rgba(147,197,253,0.6)';
        badge.innerHTML = `<span style="font-size:13px;">🔄</span><span style="min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;display:inline-flex;align-items:center;justify-content:center;">${pendingCount}</span>`;
      } else {
        badge.style.display = 'none';
      }
    }

    function handleConnectionRestored() {
      const cfg = getCloudCfg();
      const hadPending = (cfg.pendingCount || 0) > 0 || cfg.pendingOfflineSync;
      updateOfflineStatusBadge(true, cfg.pendingCount || 0);
      if (hadPending && typeof showToast === 'function') {
        showToast('Internet recuperado — sincronizando ventas pendientes...', 'info');
      }
      if (cfg.url && cfg.anonKey && typeof activeSessionUser !== 'undefined' && activeSessionUser && state.activeWorkspaceOwner) {
        setTimeout(() => {
          syncWithSupabaseCloud(true).then(() => {
            cfg.pendingOfflineSync = false;
            saveState();
            updateOfflineStatusBadge(navigator.onLine !== false, getCloudCfg().pendingCount || 0);
            if (hadPending && typeof showToast === 'function') {
              showToast('Ventas y facturas offline sincronizadas en la nube');
            }
          }).catch(() => {});
        }, 800);
      }
    }

    function handleConnectionLost() {
      const cfg = getCloudCfg();
      cfg.pendingOfflineSync = true;
      saveState();
      updateOfflineStatusBadge(false, cfg.pendingCount || 0);
      if (typeof showToast === 'function') {
        showToast('Sin internet: puedes seguir facturando. Se sincronizará al reconectar.', 'warn');
      }
    }

    window.addEventListener('online', handleConnectionRestored);
    window.addEventListener('offline', handleConnectionLost);

