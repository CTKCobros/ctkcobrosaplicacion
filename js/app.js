    // =========================================================================
    // ESTADO Y DATOS INICIALES (Persistentes en localStorage)
    // =========================================================================
    const STORAGE_KEY = 'ctk_tienda_pos_v1';

    const DEFAULT_STATE = {
      settings: {
        countryCode: 'VE',
        bizName: 'CTK Cobros',
        bizRif: 'J-50123456-7',
        rateBs: 936.35,
        ivaRate: 16,
        applyIva: true,
        applyIgtf: false,
        cashBaseUsd: 0,
        cashBaseBs: 0,
        usdCashDiscountPct: 0,
        fiscalMode: 'off',
        fiscalProvider: 'The Factory (Imprenta Digital)',
        fiscalApiUrl: '',
        fiscalApiToken: '',
        fiscalControlSeq: 1000,
        emailJs: {
          serviceId: '',
          templateId: '',
          publicKey: ''
        },
        cloudSync: {
          url: 'https://bpjjhxqqxwzwlysalhny.supabase.co',
          anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwampoeHFxeHd6d2x5c2FsaG55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczODU4NjEsImV4cCI6MjExMjk2MTg2MX0.J6d19jEu34RUW1dyLHqxTwCGoYE0dWgcbh9bS4zGHlk',
          storeCode: 'CTK-TIENDA-MASTER',
          syncKey: 'ctk2005',
          webVendorKey: 'CTK2027',
          autoSync: true,
          lastSync: '',
          pendingCount: 0
        },
      },
      auth: {
        username: '',
        password: '',
        email: ''
      },
      adminAuth: {
        username: 'Truki2005',
        password: '',
        passwordHash: '',
        email: '',
        specialCode: ''
      },
      supervisorAuth: {
        username: 'Srt01',
        password: '',
        passwordHash: '',
        email: 'ctkcobros.aplicacion@gmail.com',
        name: 'Supervisor / Coordinador',
        role: 'Supervisor'
      },
      users: [
        { username: 'CTKCobros', password: '', passwordHash: '', email: 'ctkcobros.aplicacion@gmail.com', name: 'CTK Cobros', role: 'Cajero', countryCode: 'VE', licenseKey: 'CTK-MASTER-2026' }
      ],
      businesses: [
        { id: 'b1', name: 'CTK Cobros (Principal)', info: 'J-50123456-7', createdAt: '2026-12-06' }
      ],
      deletedLicenses: [],
      licenses: [
        { key: 'CTK-MASTER-2026', assignedTo: 'Administrador Principal', plan: 'Permanente', active: true, createdAt: '2026-12-06' }
      ],
      sellers: ['Vendedor General', 'Caja 1', 'Caja 2'],
      paymentMethods: [
        { name: 'Efectivo USD', currency: 'USD' },
        { name: 'Efectivo Bs.', currency: 'BS' },
        { name: 'Pago Móvil', currency: 'BS' },
        { name: 'Punto de Venta', currency: 'BS' },
        { name: 'Biopago', currency: 'BS' },
        { name: 'Cashea (Financiamiento)', currency: 'USD' },
        { name: 'Zelle', currency: 'USD' },
        { name: 'Binance / USDT', currency: 'USD' }
      ],
      cuadreDeclared: {},
      categories: ['Víveres', 'Bebidas', 'Charcutería', 'Electrónica', 'Limpieza'],
      uiConfig: {
        themeColor: 'blue',
        customColorHex: '#2563eb',
        menuPalette: null,
        menuStyle: 'drawer-dark',
        designTheme: 'modern',
        appIcon: 'azul-real',
        barStyle: 'solid-dark',
        posLayout: 'cat-left',
        posBlockOrder: ['pos-block-search', 'pos-block-cats', 'pos-product-grid'],
        pageBg: '#f1f5f9',
        loginSubtitle: 'Inicia sesión para acceder a la caja',
        receiptFooter: '¡Gracias por su compra!',
        menuItems: [
          { id: 'pos', label: 'Caja (Cobro Rápido)', icon: 'shopping-cart', type: 'builtin' },
          { id: 'inventory', label: 'Productos', icon: 'package', type: 'builtin' },
          { id: 'annual', label: 'Ventas del Año', icon: 'calendar-range', type: 'builtin' },
          { id: 'transactions', label: 'Transacciones', icon: 'arrow-left-right', type: 'builtin' },
          { id: 'credit', label: 'Crédito', icon: 'hand-coins', type: 'builtin' },
          { id: 'sales', label: 'Cierre y Factura', icon: 'file-check-2', type: 'builtin' },
          { id: 'cashconfig', label: 'Ajustes de Caja', icon: 'wallet', type: 'builtin' },
          { id: 'returns', label: 'Devoluciones', icon: 'rotate-ccw', type: 'builtin' },
          { id: 'accounting', label: 'Libro de Contabilidad', icon: 'book-open', type: 'builtin' },
          { id: 'calc', label: 'Calculadora', icon: 'calculator', type: 'action' },
          { id: 'profile', label: 'Perfil de Usuario', icon: 'user', type: 'builtin' },
          { id: 'settings', label: 'Ajustes del Sistema', icon: 'settings', type: 'builtin' }
        ]
      },
      profile: {
        name: 'Administrador',
        doc: 'V-00000000',
        role: 'Cajero Principal',
        shift: 'Completo',
        contact: ''
      },
      products: [
        { id: 'p1', sku: '7591001', name: 'Harina P.A.N. Blanca 1kg', category: 'Víveres', costUsd: 1.05, priceUsd: 1.40, stock: 48, minStock: 10 },
        { id: 'p2', sku: '7591002', name: 'Arroz Blanco Tipo I 1kg', category: 'Víveres', costUsd: 1.10, priceUsd: 1.50, stock: 35, minStock: 10 },
        { id: 'p3', sku: '7591003', name: 'Aceite Vegetal 1L', category: 'Víveres', costUsd: 2.30, priceUsd: 3.10, stock: 18, minStock: 6 },
        { id: 'p4', sku: '7591004', name: 'Café Molido 500g', category: 'Bebidas', costUsd: 3.80, priceUsd: 5.20, stock: 14, minStock: 5 },
        { id: 'p5', sku: '7591005', name: 'Refresco Cola 2L', category: 'Bebidas', costUsd: 1.40, priceUsd: 2.00, stock: 24, minStock: 8 },
        { id: 'p6', sku: '7591006', name: 'Queso Blanco Duro (kg)', category: 'Charcutería', costUsd: 4.50, priceUsd: 6.20, stock: 4, minStock: 5 },
        { id: 'p7', sku: '7592001', name: 'Cable USB-C Carga Rápida', category: 'Electrónica', costUsd: 2.50, priceUsd: 5.00, stock: 12, minStock: 4 },
        { id: 'p8', sku: '7592002', name: 'Cargador Pared 20W', category: 'Electrónica', costUsd: 5.50, priceUsd: 10.00, stock: 3, minStock: 5 },
        { id: 'p9', sku: '7593001', name: 'Detergente Polvo 1kg', category: 'Limpieza', costUsd: 2.10, priceUsd: 2.95, stock: 22, minStock: 6 },
        { id: 'p10', sku: '7593002', name: 'Jabón de Baño Pack x3', category: 'Limpieza', costUsd: 1.80, priceUsd: 2.50, stock: 16, minStock: 5 }
      ],
      cart: [],
      discountPct: 0,
      sales: [],
      returns: [],
      accounting: [],
      clients: [],
      creditCustomers: [],
      creditMovements: [],
      creditSeq: 0,
      activeWorkspaceOwner: 'ctkcobros',
      userWorkspaces: {},
      deletedUsers: []
    };

    let state = loadState();
    let activeTab = 'pos';
    let activeCategory = 'Todas';
    let invCategory = 'Todas';
    let invViewMode = 'list';
    let checkoutPayments = [];
    let posViewMode = 'grid'; // 'grid' | 'list'
    let selectMode = false;
    let selectedProductIds = new Set();
    let scannerStream = null;
    let scannerTimer = null;
    let scannerTarget = 'pos'; // 'pos' | 'inventory-search' | 'product-sku'
    let activeSessionUser = null;
    let adminUnlocked = false;
    let supervisorUnlocked = false;
    const __ctkIsAdminPortal = (() => {
      try {
        const p = (window.location.pathname || '').toLowerCase();
        const s = (window.location.search || '').toLowerCase();
        const h = (window.location.hash || '').toLowerCase();
        return p === '/ctk-ad05' || p === '/ctk-ad05/' || p === '/admin.html' || s.includes('acceso=ctk-ad05') || h === '#ctk-ad05';
      } catch (_) { return false; }
    })();
    const SESSION_STORAGE_KEY = __ctkIsAdminPortal ? 'ctk_admin_session_v1' : 'ctk_active_session_v1';
    window.__ctkIsAdminPortal = __ctkIsAdminPortal;
    window.__ctkSessionStorageKey = SESSION_STORAGE_KEY;


    function isAdminOrSupervisor() {
      if (adminUnlocked || supervisorUnlocked) return true;
      const role = String((activeSessionUser && activeSessionUser.role) || '').toLowerCase();
      return role === 'administrador' || role === 'supervisor' || role === 'coordinador';
    }

    function getUserStoreCode(username) {
      const clean = String(username || 'CTKCOBROS').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      return 'CTK-TIENDA-' + (clean || 'USER');
    }

    function saveActiveSession(tabOverride) {
      try {
        if (!activeSessionUser) return;
        const payload = {
          user: activeSessionUser,
          adminUnlocked: !!adminUnlocked,
          supervisorUnlocked: !!supervisorUnlocked,
          workspaceOwner: state.activeWorkspaceOwner || 'ctkcobros',
          tab: tabOverride || (typeof activeTab !== 'undefined' ? activeTab : 'pos')
        };
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
        if (window.ctkQuickAccess && typeof window.ctkQuickAccess.persistAuthKV === 'function') {
          window.ctkQuickAccess.persistAuthKV(SESSION_STORAGE_KEY, payload);
        }
      } catch (e) {}
    }

    function clearActiveSession() {
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        if (window.ctkQuickAccess && typeof window.ctkQuickAccess.removeAuthKV === 'function') {
          window.ctkQuickAccess.removeAuthKV(SESSION_STORAGE_KEY);
        }
      } catch (e) {}
    }
    let selectedCartIndex = 0;

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const base = structuredClone(DEFAULT_STATE);
          const merged = {
            ...base,
            ...parsed,
            settings: { ...base.settings, ...(parsed.settings || {}) },
            auth: { ...base.auth, ...(parsed.auth || {}) },
            adminAuth: { ...base.adminAuth, ...(parsed.adminAuth || {}) },
            supervisorAuth: { ...base.supervisorAuth, ...(parsed.supervisorAuth || {}) },
            users: Array.isArray(parsed.users) && parsed.users.length ? parsed.users : base.users,
            businesses: Array.isArray(parsed.businesses) && parsed.businesses.length ? parsed.businesses : base.businesses,
            licenses: Array.isArray(parsed.licenses) && parsed.licenses.length ? parsed.licenses : base.licenses,
            sellers: Array.isArray(parsed.sellers) && parsed.sellers.length ? parsed.sellers : base.sellers,
            paymentMethods: Array.isArray(parsed.paymentMethods) && parsed.paymentMethods.length ? parsed.paymentMethods : base.paymentMethods,
            cuadreDeclared: parsed.cuadreDeclared || {},
            returns: Array.isArray(parsed.returns) ? parsed.returns : [],
            accounting: Array.isArray(parsed.accounting) ? parsed.accounting : [],
            categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : base.categories,
            uiConfig: { ...base.uiConfig, ...(parsed.uiConfig || {}), menuItems: (parsed.uiConfig && Array.isArray(parsed.uiConfig.menuItems) && parsed.uiConfig.menuItems.length) ? parsed.uiConfig.menuItems : base.uiConfig.menuItems },
            profile: { ...base.profile, ...(parsed.profile || {}) }
          };
          if (merged.settings && merged.settings.bizName === 'CTK Tienda') {
            merged.settings.bizName = 'CTK Cobros';
          }
          if (merged.auth.username === 'Truki2005') {
            merged.auth.username = 'admin';
            merged.auth.password = '';
          }
          merged.users = (merged.users || []).filter(u => u && u.username !== 'Truki2005');
          if (merged.auth.email === 'admin@gmail.com' || !merged.auth.email) {
            merged.auth.email = 'josemolinaseijas05@gmail.com';
          }
          if (merged.users[0] && merged.users[0].email === 'admin@gmail.com') {
            merged.users[0].email = 'josemolinaseijas05@gmail.com';
          }
          merged.users = (merged.users || []).filter(u => !(u && u.username === 'admin' && u.password === '1234'));
          if (!merged.users.some(u => u && u.username === 'CTKCobros')) {
            merged.users.unshift({ username: 'CTKCobros', password: '', passwordHash: '', email: 'ctkcobros.aplicacion@gmail.com', name: 'CTK Cobros', role: 'Cajero', countryCode: 'VE', licenseKey: 'CTK-MASTER-2026' });
          }
          if (merged.auth && merged.auth.username === 'admin' && merged.auth.password === '1234') {
            merged.auth = { username: '', password: '', email: '' };
          }
          if (merged.uiConfig && Array.isArray(merged.uiConfig.menuItems) && !merged.uiConfig.menuItems.some(m => m.id === 'accounting')) {
            merged.uiConfig.menuItems.splice(8, 0, { id: 'accounting', label: 'Libro de Contabilidad', icon: 'book-open', type: 'builtin' });
          }
          if (merged.uiConfig && Array.isArray(merged.uiConfig.menuItems)) {
            merged.uiConfig.menuItems = merged.uiConfig.menuItems.filter(m => m && m.id !== 'add-product' && m.id !== 'edit-products');
          }
          if (merged.uiConfig && Array.isArray(merged.uiConfig.menuItems) && !merged.uiConfig.menuItems.some(m => m.id === 'returns')) {
            merged.uiConfig.menuItems.splice(7, 0, { id: 'returns', label: 'Devoluciones', icon: 'rotate-ccw', type: 'builtin' });
          }
          merged.userWorkspaces = (parsed.userWorkspaces && typeof parsed.userWorkspaces === 'object') ? parsed.userWorkspaces : {};
          if (!merged.userWorkspaces.ctkcobros) {
            const { emailJs, cloudSync, ...userSettings } = merged.settings || {};
            merged.userWorkspaces.ctkcobros = {
              settings: structuredClone(userSettings),
              uiConfig: structuredClone(merged.uiConfig),
              profile: structuredClone(merged.profile),
              products: structuredClone(merged.products || []),
              categories: structuredClone(merged.categories || base.categories),
              sales: structuredClone(merged.sales || []),
              returns: structuredClone(merged.returns || []),
              accounting: structuredClone(merged.accounting || []),
              clients: structuredClone(merged.clients || []),
              creditCustomers: structuredClone(merged.creditCustomers || []),
              creditMovements: structuredClone(merged.creditMovements || []),
              creditSeq: Number(merged.creditSeq || 0),
              cart: structuredClone(merged.cart || []),
              discountPct: merged.discountPct || 0,
              sellers: structuredClone(merged.sellers || base.sellers),
              activeSeller: merged.activeSeller || '',
              cuadreDeclared: structuredClone(merged.cuadreDeclared || {}),
              paymentMethods: structuredClone(merged.paymentMethods || base.paymentMethods),
              supervisor: null,
              vendors: []
            };
          }
          merged.deletedUsers = Array.isArray(parsed.deletedUsers) ? parsed.deletedUsers.map(x => String(x || '').toLowerCase()).filter(Boolean) : [];
          const _delSet = new Set(merged.deletedUsers);
          merged.users = (merged.users || []).filter(u => u && u.username && !_delSet.has(u.username.toLowerCase()));
          merged.users = merged.users.map(u => ({ ...u, storeCode: u.storeCode || getUserStoreCode(u.username) }));
          merged.activeWorkspaceOwner = merged.activeWorkspaceOwner || 'ctkcobros';
          return merged;
        }
      } catch (e) {}
      return structuredClone(DEFAULT_STATE);
    }

    // Base de Datos Local (IndexedDB + respaldo en localStorage)
    function saveToIndexedDB(data) {
      try {
        if (!window.indexedDB) return;
        const req = indexedDB.open('CTKCobrosDB', 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('app_state')) db.createObjectStore('app_state');
        };
        req.onsuccess = (e) => {
          const db = e.target.result;
          const tx = db.transaction('app_state', 'readwrite');
          tx.objectStore('app_state').put(data, 'main');
        };
      } catch (e) {}
    }

    function restoreFromIndexedDBIfNeeded() {
      try {
        if (!window.indexedDB) return;
        const req = indexedDB.open('CTKCobrosDB', 1);
        req.onsuccess = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('app_state')) return;
          const tx = db.transaction('app_state', 'readonly');
          const getReq = tx.objectStore('app_state').get('main');
          getReq.onsuccess = () => {
            const saved = getReq.result;
            if (!saved || typeof saved !== 'object') return;
            const localProds = Array.isArray(state.products) ? state.products.length : 0;
            const localSales = Array.isArray(state.sales) ? state.sales.length : 0;
            const idbWs = saved.userWorkspaces && typeof saved.userWorkspaces === 'object' ? saved.userWorkspaces : {};
            const ownerKey = String(state.activeWorkspaceOwner || saved.activeWorkspaceOwner || '').trim().toLowerCase();
            const idbOwnerWs = ownerKey && idbWs[ownerKey] ? idbWs[ownerKey] : null;
            const idbHasMore = (idbOwnerWs && ((idbOwnerWs.products || []).length > localProds || (idbOwnerWs.sales || []).length > localSales))
              || (!state.userWorkspaces || Object.keys(state.userWorkspaces).length === 0) && Object.keys(idbWs).length > 0;
            if (idbHasMore) {
              state.userWorkspaces = { ...idbWs, ...(state.userWorkspaces || {}) };
              if (Array.isArray(saved.users) && saved.users.length > (state.users || []).length) state.users = saved.users;
              if (saved.adminAuth && saved.adminAuth.password && (!state.adminAuth || !state.adminAuth.password)) state.adminAuth = saved.adminAuth;
              if (saved.supervisorAuth && saved.supervisorAuth.password && (!state.supervisorAuth || !state.supervisorAuth.password)) state.supervisorAuth = saved.supervisorAuth;
              if (ownerKey && typeof activateUserWorkspace === 'function') activateUserWorkspace(ownerKey);
              saveState();
            }
          };
        };
      } catch (e) {}
    }

    function createBlankWorkspace(ownerUser) {
      const base = structuredClone(DEFAULT_STATE);
      const { emailJs, cloudSync, ...userSettings } = base.settings;
      const cc = String((ownerUser && ownerUser.countryCode) || 'VE').toUpperCase();
      const ownerName = (ownerUser && (ownerUser.name || ownerUser.username)) || 'Mi Negocio';
      userSettings.countryCode = cc;
      userSettings.bizName = ownerName;
      if (typeof getRegionByCode === 'function') {
        const reg = getRegionByCode(cc);
        if (reg) {
          userSettings.rateBs = reg.rate;
          userSettings.ivaRate = reg.taxRate;
        }
      }
      return {
        settings: userSettings,
        uiConfig: structuredClone(base.uiConfig),
        profile: { name: ownerName, doc: 'V-00000000', role: 'Cajero Principal', shift: 'Completo', contact: (ownerUser && ownerUser.email) || '' },
        products: [],
        categories: structuredClone(base.categories),
        sales: [],
        returns: [],
        accounting: [],
        clients: [],
        creditCustomers: [],
        creditMovements: [],
        creditSeq: 0,
        cart: [],
        discountPct: 0,
        sellers: [ownerName],
        activeSeller: ownerName,
        cuadreDeclared: {},
        cashConfig: null,
        paymentMethods: structuredClone(base.paymentMethods),
        supervisor: null,
        vendors: []
      };
    }

    function cloneWorkspaceData(val, fallback) {
      try { return structuredClone(val !== undefined ? val : fallback); }
      catch (_) {
        try { return JSON.parse(JSON.stringify(val !== undefined ? val : fallback)); }
        catch (__) { return fallback; }
      }
    }

    function clearLiveWorkspaceInMemory() {
      state.activeWorkspaceOwner = '';
      state.products = [];
      state.sales = [];
      state.returns = [];
      state.accounting = [];
      state.clients = [];
      state.creditCustomers = [];
      state.creditMovements = [];
      state.creditSeq = 0;
      state.cart = [];
      state.discountPct = 0;
      state.cuadreDeclared = {};
      state.cashConfig = null;
      state.profile = cloneWorkspaceData(DEFAULT_STATE.profile, { name: '', doc: '', role: '', shift: '', contact: '', bizLogo: '' });
      if (state.settings) state.settings.bizLogo = '';
    }

    function syncLiveWorkspaceToStore() {
      const owner = String(state.activeWorkspaceOwner || '').trim().toLowerCase();
      if (!owner) return;
      state.userWorkspaces = state.userWorkspaces || {};
      const prev = state.userWorkspaces[owner] || {};
      const { emailJs, cloudSync, ...userSettings } = state.settings || {};
      state.userWorkspaces[owner] = {
        ...prev,
        settings: cloneWorkspaceData(userSettings, {}),
        uiConfig: cloneWorkspaceData(state.uiConfig || DEFAULT_STATE.uiConfig, {}),
        profile: cloneWorkspaceData(state.profile || DEFAULT_STATE.profile, {}),
        products: cloneWorkspaceData(state.products || [], []),
        categories: cloneWorkspaceData(state.categories || [], []),
        sales: cloneWorkspaceData(state.sales || [], []),
        returns: cloneWorkspaceData(state.returns || [], []),
        accounting: cloneWorkspaceData(state.accounting || [], []),
        clients: cloneWorkspaceData(state.clients || [], []),
        creditCustomers: cloneWorkspaceData(state.creditCustomers || [], []),
        creditMovements: cloneWorkspaceData(state.creditMovements || [], []),
        creditSeq: Number(state.creditSeq || 0),
        cart: cloneWorkspaceData(state.cart || [], []),
        discountPct: Number(state.discountPct || 0),
        sellers: cloneWorkspaceData(state.sellers || [], []),
        activeSeller: String(state.activeSeller || ''),
        cuadreDeclared: cloneWorkspaceData(state.cuadreDeclared || {}, {}),
        cashConfig: cloneWorkspaceData(state.cashConfig || null, null),
        cashRegisterLocked: Boolean(state.cashRegisterLocked),
        cashRegisterClosedAt: state.cashRegisterClosedAt || null,
        cashRegisterClosedBy: state.cashRegisterClosedBy || null,
        paymentMethods: cloneWorkspaceData(state.paymentMethods || [], []),
        supervisor: cloneWorkspaceData((state.userWorkspaces[owner] && state.userWorkspaces[owner].supervisor) || prev.supervisor || null, null),
        vendors: cloneWorkspaceData(Array.isArray(prev.vendors) ? prev.vendors : [], [])
      };
    }

    function refreshAllWorkspaceViews() {
      if (typeof renderHeader === 'function') renderHeader();
      if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
      if (typeof renderPOS === 'function') renderPOS();
      if (typeof renderInventory === 'function') renderInventory();
      if (typeof renderSales === 'function') renderSales();
      if (typeof renderAnnual === 'function') renderAnnual();
      if (typeof renderReturns === 'function') renderReturns();
      if (typeof window.renderCashConfigView === 'function') window.renderCashConfigView();
      if (typeof renderAccounting === 'function') renderAccounting();
      if (typeof renderProfile === 'function') renderProfile();
      if (typeof renderSettings === 'function') renderSettings();
      if (typeof window.renderBaseClientsView === 'function') window.renderBaseClientsView();
      if (typeof window.renderCreditView === 'function') window.renderCreditView();
      if (typeof window.syncExcelCategoryDropdowns === 'function') window.syncExcelCategoryDropdowns();
      if (typeof window.syncExcelUserDropdowns === 'function') window.syncExcelUserDropdowns();
      if (typeof renderProfileBizLogoUI === 'function') renderProfileBizLogoUI();
    }

    function activateUserWorkspace(ownerKey, ownerUser) {
      const key = String(ownerKey || '').trim().toLowerCase();
      if (!key) {
        clearLiveWorkspaceInMemory();
        refreshAllWorkspaceViews();
        return;
      }
      if (state.activeWorkspaceOwner && String(state.activeWorkspaceOwner).trim().toLowerCase() !== key) {
        syncLiveWorkspaceToStore();
      }
      state.userWorkspaces = state.userWorkspaces || {};
      if (!state.userWorkspaces[key]) {
        state.userWorkspaces[key] = createBlankWorkspace(ownerUser || { username: key });
      }
      const ws = state.userWorkspaces[key];
      state.activeWorkspaceOwner = key;
      const globalEmailJs = state.settings && state.settings.emailJs ? state.settings.emailJs : cloneWorkspaceData(DEFAULT_STATE.settings.emailJs, {});
      const globalCloudSync = state.settings && state.settings.cloudSync ? state.settings.cloudSync : cloneWorkspaceData(DEFAULT_STATE.settings.cloudSync, {});
      state.settings = { ...cloneWorkspaceData(ws.settings || {}, {}), emailJs: globalEmailJs, cloudSync: globalCloudSync };
      state.uiConfig = cloneWorkspaceData(ws.uiConfig || DEFAULT_STATE.uiConfig, {});
      state.profile = cloneWorkspaceData(ws.profile || DEFAULT_STATE.profile, {});
      state.products = cloneWorkspaceData(Array.isArray(ws.products) ? ws.products : [], []);
      state.categories = cloneWorkspaceData(Array.isArray(ws.categories) && ws.categories.length ? ws.categories : DEFAULT_STATE.categories, []);
      state.sales = cloneWorkspaceData(Array.isArray(ws.sales) ? ws.sales : [], []);
      state.returns = cloneWorkspaceData(Array.isArray(ws.returns) ? ws.returns : [], []);
      state.accounting = cloneWorkspaceData(Array.isArray(ws.accounting) ? ws.accounting : [], []);
      state.clients = cloneWorkspaceData(Array.isArray(ws.clients) ? ws.clients : [], []);
      state.creditCustomers = cloneWorkspaceData(Array.isArray(ws.creditCustomers) ? ws.creditCustomers : [], []);
      state.creditMovements = cloneWorkspaceData(Array.isArray(ws.creditMovements) ? ws.creditMovements : [], []);
      state.creditSeq = Number(ws.creditSeq || 0);
      state.cart = cloneWorkspaceData(Array.isArray(ws.cart) ? ws.cart : [], []);
      state.discountPct = Number(ws.discountPct || 0);
      state.sellers = cloneWorkspaceData(Array.isArray(ws.sellers) && ws.sellers.length ? ws.sellers : ['Vendedor General'], ['Vendedor General']);
      state.activeSeller = ws.activeSeller || state.sellers[0] || 'Vendedor General';
      state.cuadreDeclared = cloneWorkspaceData(ws.cuadreDeclared || {}, {});
      state.cashConfig = cloneWorkspaceData(ws.cashConfig || null, null);
      state.cashRegisterLocked = Boolean(ws.cashRegisterLocked);
      state.cashRegisterClosedAt = ws.cashRegisterClosedAt || null;
      state.cashRegisterClosedBy = ws.cashRegisterClosedBy || null;
      state.paymentMethods = cloneWorkspaceData(Array.isArray(ws.paymentMethods) && ws.paymentMethods.length ? ws.paymentMethods : DEFAULT_STATE.paymentMethods, []);
      try { if (typeof selectedCartIndex !== 'undefined') selectedCartIndex = 0; } catch (_) {}
      try { if (typeof invCategory !== 'undefined') invCategory = 'Todas'; } catch (_) {}
      if (typeof applyCountryRegion === 'function') {
        applyCountryRegion(state.settings.countryCode || 'VE', false);
      }
      if (typeof applyThemeColor === 'function') applyThemeColor((state.uiConfig && state.uiConfig.themeColor) || 'blue');
      if (typeof applyAllSavedPatches === 'function') applyAllSavedPatches();
      refreshAllWorkspaceViews();
      if (typeof schedulePcUserFolderBackup === 'function') schedulePcUserFolderBackup();
    }

    let __ctkPcBackupTimer = null;
    function schedulePcUserFolderBackup() {
      if (!(window.pywebview && window.pywebview.api && typeof window.pywebview.api.save_user_workspace_backup === 'function')) return;
      const owner = String(state.activeWorkspaceOwner || '').trim().toLowerCase();
      if (!owner) return;
      if (__ctkPcBackupTimer) clearTimeout(__ctkPcBackupTimer);
      __ctkPcBackupTimer = setTimeout(() => {
        try {
          const ws = (state.userWorkspaces && state.userWorkspaces[owner]) || null;
          if (ws) window.pywebview.api.save_user_workspace_backup(owner, JSON.stringify(ws));
        } catch (_) {}
      }, 1200);
    }

    function exportActiveUserBackupFile() {
      const owner = String(state.activeWorkspaceOwner || '').trim().toLowerCase();
      if (!owner) {
        if (typeof showToast === 'function') showToast('Inicia sesión primero para respaldar tu usuario', 'warn');
        return;
      }
      syncLiveWorkspaceToStore();
      const ws = (state.userWorkspaces && state.userWorkspaces[owner]) || {};
      const d = new Date();
      const stamp = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
      const payload = {
        app: 'CTK Cobros',
        version: 'v10.14.6',
        usuario: owner,
        fecha: d.toISOString(),
        workspace: ws
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CTK_Respaldo_${owner}_${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
        a.remove();
      }, 500);
      if (typeof showToast === 'function') showToast(`Respaldo de "${owner}" guardado en Descargas / Archivos`, 'success');
    }
    window.exportActiveUserBackupFile = exportActiveUserBackupFile;

    function saveState() {
      syncLiveWorkspaceToStore();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
      saveToIndexedDB(state);
      schedulePcUserFolderBackup();
      if (typeof scheduleSupaAutoSync === 'function') scheduleSupaAutoSync();
    }

    // =========================================================================
    // UTILIDADES DE FORMATO Y CÁLCULOS
    // =========================================================================
    const fmtUsd = (n) => '$' + Number(n || 0).toFixed(2);
    const fmtBs = (n) => {
      const r = typeof getActiveRegion === 'function' ? getActiveRegion() : { symbol: 'Bs.', locale: 'es-VE', decimals: 2 };
      const d = typeof r.decimals === 'number' ? r.decimals : 2;
      return r.symbol + ' ' + Number(n || 0).toLocaleString(r.locale || 'es-VE', { minimumFractionDigits: d, maximumFractionDigits: d });
    };
    const toBs = (usd) => Number(usd || 0) * state.settings.rateBs;

    function showToast(msg, type = 'success') {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      const colors = type === 'error'
        ? 'bg-rose-600 text-white'
        : type === 'warn'
        ? 'bg-amber-500 text-slate-950'
        : 'bg-slate-900 text-white';
      el.className = `${colors} px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 transition-all`;
      el.textContent = msg;
      container.appendChild(el);
      setTimeout(() => { el.remove(); }, 2800);
    }

    function getCartTotals() {
      let subtotalUsd = 0;
      let totalCostUsd = 0;
      for (const item of state.cart) {
        const p = state.products.find(x => x.id === item.productId);
        if (!p) continue;
        subtotalUsd += p.priceUsd * item.qty;
        totalCostUsd += p.costUsd * item.qty;
      }
      const discountPct = Math.min(100, Math.max(0, Number(state.discountPct) || 0));
      const discountUsd = subtotalUsd * (discountPct / 100);
      const taxableUsd = Math.max(0, subtotalUsd - discountUsd);
      const ivaUsd = state.settings.applyIva ? taxableUsd * (state.settings.ivaRate / 100) : 0;
      const igtfUsd = state.settings.applyIgtf ? (taxableUsd + ivaUsd) * 0.03 : 0;
      const totalUsd = taxableUsd + ivaUsd + igtfUsd;
      return {
        subtotalUsd,
        discountUsd,
        ivaUsd,
        igtfUsd,
        totalUsd,
        totalBs: toBs(totalUsd),
        totalCostUsd
      };
    }

    // =========================================================================
    // NAVEGACIÓN ENTRE PESTAÑAS
    // =========================================================================


    function openDrawer() {
      document.getElementById('drawer-backdrop').classList.remove('hidden');
      document.getElementById('side-drawer').classList.remove('-translate-x-full');
    }

    function closeDrawer() {
      document.getElementById('drawer-backdrop').classList.add('hidden');
      document.getElementById('side-drawer').classList.add('-translate-x-full');
    }

    function switchTab(tab) {
      if (MANAGER_ONLY_TABS.has(tab) && !isAdminOrSupervisor()) {
        showToast('Apartado disponible solo para Supervisor o Administrador', 'warn');
        tab = 'home';
      }
      activeTab = tab;
      closeDrawer();
      document.querySelectorAll('.tab-view').forEach(el => el.classList.add('hidden'));
      if (tab === 'proveedores' && typeof window.renderProveedoresView === 'function') window.renderProveedoresView();
      const _vtEl = document.getElementById(`view-${tab}`);
      if (_vtEl) _vtEl.classList.remove('hidden');
      document.getElementById('header-active-section').textContent = SECTION_LABELS[tab] || 'CTK Cobros';

      document.querySelectorAll('.nav-tab').forEach(btn => {
        const isCurrent = btn.dataset.tab === tab;
        btn.className = isCurrent
          ? 'nav-tab w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition bg-blue-600/25 text-white border border-blue-500/40'
          : 'nav-tab w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition text-slate-300 hover:bg-slate-700/50 hover:text-white';
      });

      if (tab === 'credit' && typeof window.renderCreditView === 'function') window.renderCreditView();
      if (tab === 'cashconfig' && typeof window.renderCashConfigView === 'function') window.renderCashConfigView();
      if (tab === 'sales' && typeof window.renderClosingExtras === 'function') window.renderClosingExtras();
      if (tab === 'home') {
        const g = document.getElementById('home-user-greeting');
        const c = document.getElementById('home-clock');
        if (g) g.textContent = (activeSessionUser && activeSessionUser.name) || state.profile.name || 'Usuario';
        if (c) {
          const now = new Date();
          c.textContent = now.toLocaleDateString('es-VE') + ' ' + now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
        }
      }
      if (activeSessionUser) saveActiveSession(tab);
      if (tab === 'pos') renderPOS();
      if (tab === 'inventory') renderInventory();
      if (tab === 'proveedores' && typeof window.renderProveedoresView === 'function') window.renderProveedoresView();
      if (tab === 'annual') renderAnnual();
      if (tab === 'transactions') renderTransactions();
      if (tab === 'sales') renderSales();
      if (tab === 'returns') renderReturns();
      if (tab === 'accounting') renderAccounting();
      if (tab === 'profile') renderProfile();
      if (tab === 'settings') renderSettings();
      if (tab === 'admin') renderAdmin();
      renderDrawerMenu();
      lucide.createIcons();
    }

    // =========================================================================
    // RENDER: CAJA / POS
    // =========================================================================
    function renderHeader() {
      document.getElementById('header-biz-name').textContent = state.settings.bizName;
      const activeReg = typeof getActiveRegion === 'function' ? getActiveRegion() : { flag: '🇻🇪', symbol: 'Bs.', rateLabel: 'Tasa BCV', decimals: 2, taxName: 'IVA' };
      const hdrLbl = document.getElementById('header-rate-label');
      if (hdrLbl) hdrLbl.textContent = `${activeReg.flag} ${activeReg.rateLabel}:`;
      document.getElementById('header-rate-bs').textContent = activeReg.currencyCode === 'USD'
        ? `${activeReg.flag} Moneda USD ($)`
        : `1 $ = ${Number(state.settings.rateBs || 0).toFixed(activeReg.decimals === 0 ? 0 : 2)} ${activeReg.symbol}`;
      document.getElementById('lbl-iva-pct').textContent = state.settings.ivaRate;
      document.getElementById('toggle-iva').checked = state.settings.applyIva;
      if (document.getElementById('toggle-igtf')) document.getElementById('toggle-igtf').checked = !!state.settings.applyIgtf;
      document.getElementById('cart-discount').value = state.discountPct;
      populateSellersSelects();
      populatePaymentMethodsUI();
      if (typeof getActiveRegion === 'function') {
        const reg = getActiveRegion();
        const posCurSel = document.getElementById('pos-currency-view');
        if (posCurSel) {
          const optBoth = posCurSel.querySelector('option[value="BOTH"]');
          const optBs = posCurSel.querySelector('option[value="BS"]');
          if (optBoth) optBoth.textContent = `Ver $ y ${reg.symbol}`;
          if (optBs) optBs.textContent = reg.currencyCode === 'USD' ? 'Solo USD ($)' : `Solo ${reg.currencyCode} (${reg.symbol})`;
        }
      }
    }

    function renderPOS() {
      renderHeader();
      const cats = ['Todas', ...new Set([...(state.categories || []), ...state.products.map(p => p.category)])];
      const catEl = document.getElementById('pos-categories');
      catEl.innerHTML = cats.map(c => `
        <button data-cat="${c}" class="cat-pill px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
          activeCategory === c
            ? 'bg-slate-900 text-white'
            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
        }">${c}</button>
      `).join('');

      catEl.querySelectorAll('.cat-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCategory = btn.dataset.cat;
          renderPOS();
      if (typeof updateCashRegisterLockUI === "function") updateCashRegisterLockUI();
      syncExcelCategoryDropdowns();
        });
      });

      const query = document.getElementById('pos-search').value.trim().toLowerCase();
      const displayMode = document.getElementById('pos-currency-display').value;
      const filtered = state.products.filter(p => {
        const matchCat = activeCategory === 'Todas' || p.category === activeCategory;
        const matchQ = !query || p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query);
        return matchCat && matchQ;
      });

      // Update selection bar & view switcher UI
      const selBar = document.getElementById('pos-selection-bar');
      if (selectMode) {
        selBar.classList.remove('hidden');
        document.getElementById('pos-selected-count').textContent = `${selectedProductIds.size} producto(s) seleccionado(s)`;
        document.getElementById('btn-delete-selected').disabled = selectedProductIds.size === 0;
        document.getElementById('btn-toggle-select').className = 'px-3 py-2 rounded-xl border border-blue-500 bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 transition';
      } else {
        selBar.classList.add('hidden');
        document.getElementById('btn-toggle-select').className = 'px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition';
      }

      document.getElementById('btn-view-grid').className = posViewMode === 'grid'
        ? 'px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 bg-white text-blue-700 shadow-xs transition'
        : 'px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 text-slate-600 hover:text-slate-900 transition';
      document.getElementById('btn-view-list').className = posViewMode === 'list'
        ? 'px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 bg-white text-blue-700 shadow-xs transition'
        : 'px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 text-slate-600 hover:text-slate-900 transition';

      const grid = document.getElementById('pos-product-grid');
      grid.className = posViewMode === 'list'
        ? 'flex flex-col gap-2'
        : 'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3';

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl text-center text-slate-400 text-sm border border-dashed border-slate-300">No se encontraron productos con ese criterio.</div>`;
      } else {
        grid.innerHTML = filtered.map(p => {
          const outOfStock = p.stock <= 0;
          const lowStock = p.stock > 0 && p.stock <= p.minStock;
          const isSelected = selectedProductIds.has(p.id);
          const stockBadge = outOfStock
            ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Agotado</span>'
            : lowStock
            ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">Stock: ${p.stock}${p.unitType === 'bulk' ? ' kg' : ''}</span>`
            : `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">Disp: ${p.stock}</span>`;

          const priceHtml = displayMode === 'USD'
            ? `<div class="text-base font-extrabold text-blue-600">${fmtUsd(p.priceUsd)}</div>`
            : displayMode === 'BS'
            ? `<div class="text-sm font-extrabold text-slate-800">${fmtBs(toBs(p.priceUsd))}</div>`
            : `<div class="text-base font-extrabold text-blue-600">${fmtUsd(p.priceUsd)}</div>
               <div class="text-[11px] font-semibold text-slate-500">${fmtBs(toBs(p.priceUsd))}</div>`;

          const selectCheck = selectMode
            ? `<span class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'}">${isSelected ? '✓' : ''}</span>`
            : '';

          if (posViewMode === 'list') {
            return `
              <button data-add-id="${p.id}" ${!selectMode && outOfStock ? 'disabled' : ''} class="prod-card w-full text-left bg-white px-3.5 py-2.5 rounded-xl border ${isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200'} shadow-xs hover:border-blue-400 transition flex items-center justify-between gap-3 disabled:opacity-50 disabled:cursor-not-allowed">
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  ${selectCheck}
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2">
                      <span class="text-[10px] font-mono text-slate-400">${p.sku}</span>
                      ${stockBadge}
                    </div>
                    <h3 class="font-semibold text-xs sm:text-sm text-slate-800 truncate">${p.name}</h3>
                  </div>
                </div>
                <div class="text-right shrink-0">${priceHtml}</div>
              </button>
            `;
          }

          return `
            <button data-add-id="${p.id}" ${!selectMode && outOfStock ? 'disabled' : ''} class="prod-card text-left bg-white p-3 rounded-2xl border ${isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200'} shadow-xs hover:border-blue-400 hover:shadow-md transition flex flex-col justify-between gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              <div>
                <div class="flex items-center justify-between gap-1 mb-1.5">
                  <div class="flex items-center gap-1.5">
                    ${selectCheck}
                    <span class="text-[10px] font-mono text-slate-400">${p.sku}</span>
                  </div>
                  ${stockBadge}
                </div>
                <h3 class="font-semibold text-xs sm:text-sm text-slate-800 line-clamp-2 leading-snug">${p.name}</h3>
              </div>
              <div class="pt-1 border-t border-slate-100">
                ${priceHtml}
              </div>
            </button>
          `;
        }).join('');

        grid.querySelectorAll('.prod-card').forEach(card => {
          card.addEventListener('click', () => {
            const id = card.dataset.addId;
            if (selectMode) {
              if (selectedProductIds.has(id)) selectedProductIds.delete(id);
              else selectedProductIds.add(id);
              renderPOS();
            } else {
              addToCart(id);
            }
          });
        });
      }

      renderCart();
      lucide.createIcons();
    }

    function addToCart(productId) {
      const prod = state.products.find(p => p.id === productId);
      if (!prod || prod.stock <= 0) {
        showToast('Producto sin stock disponible', 'error');
        return;
      }
      if (prod.unitType === 'bulk' && typeof window.openBasculaForProduct === 'function') {
        window.openBasculaForProduct(productId);
        return;
      }
      const existing = state.cart.find(c => c.productId === productId);
      if (existing) {
        if (existing.qty + 1 > prod.stock) {
          showToast(`Stock máximo alcanzado (${prod.stock})`, 'warn');
          return;
        }
        existing.qty += 1;
      } else {
        state.cart.push({ productId, qty: 1 });
      }
      saveState();
      renderCart();
    }

    function updateCartQty(productId, delta) {
      const idx = state.cart.findIndex(c => c.productId === productId);
      if (idx === -1) return;
      const prod = state.products.find(p => p.id === productId);
      const nextQty = state.cart[idx].qty + delta;
      if (nextQty <= 0) {
        state.cart.splice(idx, 1);
      } else if (prod && nextQty > prod.stock) {
        showToast(`Solo hay ${prod.stock} unidades disponibles`, 'warn');
        return;
      } else {
        state.cart[idx].qty = nextQty;
      }
      saveState();
      renderCart();
    }

    function renderCart() {
      const container = document.getElementById('pos-cart-items');
      const totalUnits = state.cart.reduce((acc, c) => acc + c.qty, 0);
      document.getElementById('cart-count-badge').textContent = totalUnits;

      if (selectedCartIndex >= state.cart.length) selectedCartIndex = Math.max(0, state.cart.length - 1);
      const activeSeller = (document.getElementById('pos-active-seller') && document.getElementById('pos-active-seller').value) || (state.sellers && state.sellers[0]) || 'Vendedor General';

      if (state.cart.length === 0) {
        container.innerHTML = `
          <div class="h-full flex flex-col items-center justify-center text-center text-slate-400 py-8">
            <i data-lucide="shopping-bag" class="w-8 h-8 mb-2 opacity-40"></i>
            <p class="text-xs font-medium">Orden vacía.<br/>Haz clic en un producto o escanea un SKU.</p>
          </div>`;
        document.getElementById('sel-item-qty').textContent = '0';
        document.getElementById('btn-sel-minus').disabled = true;
        document.getElementById('btn-sel-plus').disabled = true;
        document.getElementById('btn-sel-delete').disabled = true;
      } else {
        container.innerHTML = state.cart.map((item, idx) => {
          const p = state.products.find(x => x.id === item.productId);
          if (!p) return '';
          const lineTotal = p.priceUsd * item.qty;
          const isSel = idx === selectedCartIndex;
          return `
            <div data-cart-idx="${idx}" class="cart-order-card cursor-pointer px-2.5 py-1.5 rounded-lg transition border ${
              isSel
                ? 'bg-blue-700 text-white border-blue-800 shadow-xs'
                : 'bg-blue-50/70 text-slate-800 border-blue-200 hover:bg-blue-100/70'
            }">
              <div class="flex items-center justify-between text-[9px] font-mono leading-tight ${isSel ? 'text-blue-200' : 'text-slate-500'}">
                <span class="truncate pr-2">${p.sku}</span>
                <span class="shrink-0">${p.category}</span>
              </div>
              <p class="font-bold text-[11px] sm:text-xs leading-tight mt-0.5 truncate">${p.name}</p>
              <div class="mt-1 flex items-center justify-between text-[10px] leading-tight gap-2">
                <span class="${isSel ? 'text-blue-100' : 'text-slate-600'} truncate">${fmtUsd(p.priceUsd)} × ${item.isBulk || p.unitType === 'bulk' ? (item.weightLabel || (item.qty < 1 ? Math.round(item.qty * 1000) + ' g' : Number(item.qty.toFixed(3)) + ' kg')) : 'Uni ' + item.qty}</span>
                <span class="font-extrabold shrink-0">${fmtUsd(lineTotal)} <span class="font-semibold opacity-90">(${fmtBs(toBs(lineTotal))})</span></span>
              </div>
              <div class="mt-0.5 pt-0.5 border-t ${isSel ? 'border-blue-500/40 text-blue-100' : 'border-blue-200 text-slate-500'} text-[9px] leading-tight truncate">
                Vendedor: <span class="font-semibold">${activeSeller}</span>
              </div>
            </div>
          `;
        }).join('');

        container.querySelectorAll('.cart-order-card').forEach(card => {
          card.addEventListener('click', () => {
            selectedCartIndex = Number(card.dataset.cartIdx);
            renderCart();
          });
        });

        const selItem = state.cart[selectedCartIndex];
        document.getElementById('sel-item-qty').textContent = selItem ? selItem.qty : '0';
        document.getElementById('btn-sel-minus').disabled = !selItem;
        document.getElementById('btn-sel-plus').disabled = !selItem;
        document.getElementById('btn-sel-delete').disabled = !selItem;
      }

      const totals = getCartTotals();
      document.getElementById('cart-subtotal-usd').textContent = fmtUsd(totals.subtotalUsd);
      const discRow = document.getElementById('row-discount');
      if (totals.discountUsd > 0) {
        discRow.classList.remove('hidden');
        document.getElementById('cart-discount-usd').textContent = '-' + fmtUsd(totals.discountUsd);
      } else {
        discRow.classList.add('hidden');
      }
      document.getElementById('cart-iva-usd').textContent = fmtUsd(totals.ivaUsd);
      const igtfRow = document.getElementById('row-igtf');
      if (totals.igtfUsd > 0) {
        igtfRow.classList.remove('hidden');
        document.getElementById('cart-igtf-usd').textContent = fmtUsd(totals.igtfUsd);
      } else {
        igtfRow.classList.add('hidden');
      }
      document.getElementById('cart-total-usd').textContent = fmtUsd(totals.totalUsd);
      document.getElementById('cart-total-bs').textContent = fmtBs(totals.totalBs);

      document.getElementById('btn-clear-cart').disabled = state.cart.length === 0;
      document.getElementById('btn-checkout').disabled = state.cart.length === 0;
      lucide.createIcons();
    }

    // =========================================================================
    // CHECKOUT MULTIMONEDA Y TICKET
    // =========================================================================
    function renderPreCheckoutClientOptions(filterTerm = '') {
      state.clients = state.clients || [];
      const sel = document.getElementById('pre-cli-select');
      if (!sel) return;
      const q = String(filterTerm || '').trim().toLowerCase();
      const qDigits = q.replace(/[^a-z0-9]/g, '');
      const matches = state.clients
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => {
          if (!q) return true;
          const name = String(c.name || '').toLowerCase();
          const doc = String(c.doc || '').toLowerCase();
          const phone = String(c.phone || '').toLowerCase();
          const docNorm = doc.replace(/[^a-z0-9]/g, '');
          const phoneNorm = phone.replace(/[^0-9]/g, '');
          return name.includes(q) || doc.includes(q) || phone.includes(q) ||
            (qDigits && (docNorm.includes(qDigits) || phoneNorm.includes(qDigits)));
        });
      sel.innerHTML = '<option value="">— Nuevo cliente / Consumidor Final —</option>' +
        matches.map(({ c, idx }) => `<option value="${idx}">${c.name}${c.doc ? ' • ' + c.doc : ''}${c.phone ? ' • ' + c.phone : ''}</option>`).join('');
      if (q && matches.length === 1) {
        sel.value = String(matches[0].idx);
        const found = matches[0].c;
        document.getElementById('pre-cli-name').value = found.name || '';
        document.getElementById('pre-cli-doc').value = found.doc || '';
        document.getElementById('pre-cli-phone').value = found.phone || '';
      }
    }

    function findDuplicateClient(name, doc, phone) {
      const clients = state.clients || [];
      const nName = String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
      const nDoc = String(doc || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      const nPhone = String(phone || '').trim().replace(/[^0-9]/g, '');
      return clients.find(c => {
        const cName = String(c.name || '').trim().replace(/\s+/g, ' ').toLowerCase();
        const cDoc = String(c.doc || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        const cPhone = String(c.phone || '').trim().replace(/[^0-9]/g, '');
        return (nDoc && cDoc && cDoc === nDoc) ||
               (nPhone && cPhone && cPhone === nPhone) ||
               (nName && cName && cName === nName);
      }) || null;
    }

    function openPostLoginCashierModal() {
      // SOLO vendedores/cajeros registrados en ESTA tienda por su Supervisor (sin mezclar otros usuarios)
      const merged = new Set();
      const ownerKey = String((activeSessionUser && activeSessionUser.ownerKey) || state.activeWorkspaceOwner || '').toLowerCase();
      const ws = (ownerKey && state.userWorkspaces && state.userWorkspaces[ownerKey]) || null;
      if (ws && Array.isArray(ws.sellers)) {
        ws.sellers.forEach(s => { if (s && String(s).trim()) merged.add(String(s).trim()); });
      }
      if (ws && Array.isArray(ws.vendors)) {
        ws.vendors.forEach(v => { const vn = (v && (v.name || v.username)) || ''; if (vn.trim()) merged.add(vn.trim()); });
      }
      if (!merged.size && Array.isArray(state.sellers)) {
        state.sellers.forEach(s => { if (s && String(s).trim()) merged.add(String(s).trim()); });
      }
      if (!merged.size) merged.add('Vendedor General');
      const sellers = Array.from(merged);

      const sel = document.getElementById('post-login-seller-select');
      const shiftSel = document.getElementById('post-login-shift-select');
      if (sel) {
        sel.innerHTML = sellers.map(s => `<option value="${s}">${s}</option>`).join('');
        if (state.activeSeller && sellers.includes(state.activeSeller)) {
          sel.value = state.activeSeller;
        }
      }
      if (shiftSel) {
        const curShift = (state.profile && state.profile.shift) || 'Completo';
        shiftSel.value = ['Completo', 'Mañana', 'Tarde'].includes(curShift) ? curShift : 'Completo';
      }
      document.getElementById('modal-select-cashier')?.classList.replace('hidden', 'flex');
    }

    document.getElementById('form-post-login-seller')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const selName = document.getElementById('post-login-seller-select')?.value;
      const chosenShift = document.getElementById('post-login-shift-select')?.value || 'Completo';
      const chosen = selName || 'Vendedor General';
      state.sellers = state.sellers && state.sellers.length ? state.sellers : ['Vendedor General'];
      if (!state.sellers.includes(chosen)) state.sellers.unshift(chosen);
      state.activeSeller = chosen;
      if (!state.profile) state.profile = {};
      state.profile.shift = chosenShift;
      const profShiftEl = document.getElementById('prof-shift');
      if (profShiftEl) profShiftEl.value = chosenShift;
      saveState();
      populateSellersSelects();
      const posSel = document.getElementById('pos-active-seller');
      const chkSel = document.getElementById('chk-seller');
      if (posSel) posSel.value = chosen;
      if (chkSel) chkSel.value = chosen;
      document.getElementById('modal-select-cashier')?.classList.replace('flex', 'hidden');
      showToast(`En caja: ${chosen} • Turno ${chosenShift}`);
    });

    function openPreCheckoutClientModal() {
      if (state.cart.length === 0) return;
      state.clients = state.clients || [];
      const searchEl = document.getElementById('pre-cli-search');
      if (searchEl) searchEl.value = '';
      renderPreCheckoutClientOptions('');
      const dupEl = document.getElementById('pre-cli-dup-alert');
      if (dupEl) dupEl.classList.add('hidden');
      const docLbl = document.getElementById('pre-cli-doc-lbl');
      if (docLbl && typeof getActiveRegion === 'function') {
        docLbl.textContent = getActiveRegion().fiscalDocLabel || 'Cédula / RIF';
      }
      ['pre-cli-name', 'pre-cli-doc', 'pre-cli-phone'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
      document.getElementById('modal-checkout-client').classList.replace('hidden', 'flex');
    }

    function isCashRegisterLocked() {
      return !!(state && state.cashRegisterLocked);
    }

    function updateCashRegisterLockUI() {
      const locked = isCashRegisterLocked();
      const banner = document.getElementById('pos-closed-lock-banner');
      const meta = document.getElementById('pos-closed-lock-meta');
      if (banner) banner.classList.toggle('hidden', !locked);
      if (meta && locked) {
        const who = state.cashRegisterClosedBy || 'Usuario';
        const when = state.cashRegisterClosedAt ? new Date(state.cashRegisterClosedAt).toLocaleString('es-VE') : '';
        meta.textContent = `Cerrada por ${who}${when ? ' el ' + when : ''}. No se puede cobrar ni editar este cierre; solo el Supervisor puede reactivar la caja.`;
      }
      const btnClose = document.getElementById('btn-generate-cierre');
      if (btnClose) {
        btnClose.disabled = locked;
        btnClose.classList.toggle('opacity-50', locked);
        btnClose.classList.toggle('cursor-not-allowed', locked);
      }
      ['pos-col-catalog', 'pos-col-order'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.classList.toggle('opacity-45', locked);
          el.classList.toggle('pointer-events-none', locked);
        }
      });
    }
    window.updateCashRegisterLockUI = updateCashRegisterLockUI;

    function openCheckoutModal(prefillClient = null) {
      if (isCashRegisterLocked()) {
        showToast('La caja de cobro está cerrada. Solo el Supervisor puede reactivarla.', 'warn');
        return;
      }
      if (state.cart.length === 0) return;
      checkoutPayments = [];
      document.getElementById('chk-client-name').value = prefillClient && prefillClient.name ? prefillClient.name : '';
      document.getElementById('chk-client-doc').value = prefillClient && prefillClient.doc ? prefillClient.doc : '';
      document.getElementById('chk-client-phone').value = prefillClient && prefillClient.phone ? prefillClient.phone : '';
      populateSellersSelects();
      populatePaymentMethodsUI();
      const posSeller = document.getElementById('pos-active-seller').value;
      if (posSeller) document.getElementById('chk-seller').value = posSeller;
      refreshCheckoutTotalsDisplay(true);
      renderCheckoutPayments();
      if (document.getElementById('chk-pm-ref')) document.getElementById('chk-pm-ref').value = '';
      updateCheckoutCasheaBox();
      applyPaymentTheme();
      document.getElementById('modal-checkout').classList.replace('hidden', 'flex');
    }

    function isBsMethod(method) {
      const mObj = (state.paymentMethods || []).find(m => m.name === method);
      if (mObj) return mObj.currency === 'BS';
      return method.includes('Bs.') || method.includes('Biopago') || method.includes('Pago Móvil') || method.includes('Punto');
    }

    function applyPaymentTheme(themeId) {
      const panel = document.getElementById('chk-payment-panel');
      const sel = document.getElementById('chk-pay-theme');
      const t = themeId || (state.uiConfig && state.uiConfig.paymentTheme) || 'classic';
      if (panel) {
        panel.classList.remove('pay-theme-emerald-pos', 'pay-theme-midnight', 'pay-theme-royal', 'pay-theme-sunset');
        if (t !== 'classic') panel.classList.add('pay-theme-' + t);
      }
      if (sel) sel.value = t;
    }

    function populateSellersSelects() {
      const sellers = state.sellers && state.sellers.length ? state.sellers : ['Vendedor General'];

      const posSel = document.getElementById('pos-active-seller');
      const chkSel = document.getElementById('chk-seller');
      const defSeller = (state.activeSeller && sellers.includes(state.activeSeller)) ? state.activeSeller : sellers[0];
      if (posSel) {
        const prev = posSel.value;
        posSel.innerHTML = sellers.map(s => `<option value="${s}">${s}</option>`).join('');
        posSel.value = sellers.includes(prev) ? prev : defSeller;
      }
      if (chkSel) {
        const prev = chkSel.value;
        chkSel.innerHTML = sellers.map(s => `<option value="${s}">${s}</option>`).join('');
        chkSel.value = sellers.includes(prev) ? prev : defSeller;
      }
    }

    function populatePaymentMethodsUI() {
      const methods = state.paymentMethods && state.paymentMethods.length ? state.paymentMethods : [];
      const chkSel = document.getElementById('chk-method');
      if (chkSel) {
        const prev = chkSel.value;
        const rSym = typeof getActiveRegion === 'function' ? getActiveRegion().symbol : 'Bs.';
        chkSel.innerHTML = methods.map(m => `<option value="${m.name}">${m.name} (${m.currency === 'BS' ? rSym : '$'})</option>`).join('');
        if (methods.some(m => m.name === prev)) chkSel.value = prev;
      }
      const txFilter = document.getElementById('tx-filter-method');
      if (txFilter) {
        const prev = txFilter.value;
        txFilter.innerHTML = '<option value="TODOS">Todos los métodos</option>' + methods.map(m => `<option value="${m.name}">${m.name}</option>`).join('');
        if (prev === 'TODOS' || methods.some(m => m.name === prev)) txFilter.value = prev;
      }
    }

    function isUsdCashActiveInCheckout() {
      const pct = Number(state.settings.usdCashDiscountPct || 0);
      if (pct <= 0) return false;
      const curMethod = document.getElementById('chk-method').value;
      const hasUsdPayment = checkoutPayments.some(p => p.method === 'Efectivo USD');
      return curMethod === 'Efectivo USD' || hasUsdPayment;
    }

    function getCheckoutTotals() {
      const base = getCartTotals();
      const pct = isUsdCashActiveInCheckout() ? Number(state.settings.usdCashDiscountPct || 0) : 0;
      if (pct <= 0) return { ...base, usdCashDiscPct: 0, usdCashDiscAmt: 0 };
      const usdCashDiscAmt = base.totalUsd * (pct / 100);
      const finalUsd = Math.max(0, base.totalUsd - usdCashDiscAmt);
      return {
        ...base,
        usdCashDiscPct: pct,
        usdCashDiscAmt,
        totalUsd: finalUsd,
        totalBs: toBs(finalUsd)
      };
    }

    function refreshCheckoutTotalsDisplay(updateAmountInput = false) {
      const totals = getCheckoutTotals();
      const banner = document.getElementById('chk-usd-discount-banner');
      if (totals.usdCashDiscPct > 0) {
        banner.classList.remove('hidden');
        document.getElementById('chk-usd-discount-label').textContent = `Descuento Efectivo USD (${totals.usdCashDiscPct}%):`;
        document.getElementById('chk-usd-discount-amt').textContent = '-' + fmtUsd(totals.usdCashDiscAmt);
      } else {
        banner.classList.add('hidden');
      }
      document.getElementById('chk-total-usd').textContent = fmtUsd(totals.totalUsd);
      document.getElementById('chk-total-bs').textContent = fmtBs(totals.totalBs);
      if (updateAmountInput) {
        const paidUsd = checkoutPayments.reduce((acc, p) => acc + p.amountUsd, 0);
        const remUsd = Math.max(0, totals.totalUsd - paidUsd);
        const m = document.getElementById('chk-method').value;
        document.getElementById('chk-amount').value = isBsMethod(m) ? toBs(remUsd).toFixed(2) : remUsd.toFixed(2);
      }
    }

    function renderCheckoutPayments() {
      refreshCheckoutTotalsDisplay(false);
      const totals = getCheckoutTotals();
      const paidUsd = checkoutPayments.reduce((acc, p) => acc + p.amountUsd, 0);
      const diffUsd = totals.totalUsd - paidUsd;

      const list = document.getElementById('chk-payments-list');
      if (checkoutPayments.length === 0) {
        list.innerHTML = `<p class="text-xs text-slate-400 text-center py-2">Aún no se han agregado abonos.</p>`;
      } else {
        list.innerHTML = checkoutPayments.map((p, idx) => `
          <div class="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs">
            <div>
              <span class="font-bold text-slate-800">${p.method}</span>
              <span class="text-slate-500 ml-1">(${p.currency === 'BS' ? fmtBs(p.amountOriginal) : fmtUsd(p.amountOriginal)})</span>
              ${p.ref ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">Ref: ${p.ref}</span>` : ''}
            </div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-blue-700">${fmtUsd(p.amountUsd)}</span>
              <button data-rm-pay="${idx}" class="text-rose-500 hover:text-rose-700 font-bold">×</button>
            </div>
          </div>
        `).join('');

        list.querySelectorAll('[data-rm-pay]').forEach(btn => {
          btn.addEventListener('click', () => {
            checkoutPayments.splice(Number(btn.dataset.rmPay), 1);
            renderCheckoutPayments();
          });
        });
      }

      const balLabel = document.getElementById('chk-balance-label');
      const balUsd = document.getElementById('chk-balance-usd');
      const balBs = document.getElementById('chk-balance-bs');

      if (diffUsd > 0.009) {
        balLabel.textContent = 'Restante por pagar';
        balUsd.textContent = fmtUsd(diffUsd);
        balBs.textContent = fmtBs(toBs(diffUsd));
        document.getElementById('btn-confirm-sale').disabled = true;
      } else {
        const changeUsd = Math.abs(diffUsd);
        balLabel.textContent = changeUsd > 0.009 ? 'Vuelto / Cambio a entregar' : 'Pago Completo';
        balUsd.textContent = fmtUsd(changeUsd);
        balBs.textContent = fmtBs(toBs(changeUsd));
        document.getElementById('btn-confirm-sale').disabled = false;
      }
    }



    function finalizeSale() {
      const totals = getCheckoutTotals();
      const paidUsd = checkoutPayments.reduce((acc, p) => acc + p.amountUsd, 0);
      if (paidUsd + 0.009 < totals.totalUsd) return;

      const itemsSnapshot = state.cart.map(c => {
        const p = state.products.find(x => x.id === c.productId);
        if (p) p.stock = Math.max(0, Math.round((Number(p.stock) - Number(c.qty)) * 1000) / 1000);
        return {
          productId: c.productId,
          name: p ? p.name : 'Producto',
          qty: c.qty,
          priceUsd: p ? p.priceUsd : 0,
          costUsd: p ? p.costUsd : 0
        };
      });

      const sale = {
        id: 'S-' + Date.now(),
        number: String(state.sales.length + 1).padStart(5, '0'),
        controlNumber: (state.settings.fiscalMode && state.settings.fiscalMode !== 'off') ? ('00-' + String((state.settings.fiscalControlSeq = (state.settings.fiscalControlSeq || 1000) + 1)).padStart(8, '0')) : '',
        fiscalStatus: state.settings.fiscalMode === 'api' ? 'Enviando...' : state.settings.fiscalMode === 'test' ? 'Modo Prueba' : '',
        date: new Date().toISOString(),
        items: itemsSnapshot,
        subtotalUsd: totals.subtotalUsd,
        discountUsd: (totals.discountUsd || 0) + (totals.usdCashDiscAmt || 0),
        ivaUsd: totals.ivaUsd,
        totalUsd: totals.totalUsd,
        totalBs: totals.totalBs,
        totalCostUsd: totals.totalCostUsd,
        rateBs: state.settings.rateBs,
        cashier: state.profile.name,
        cashierUsername: activeSessionUser ? activeSessionUser.username : '',
        seller: (document.getElementById('chk-seller') && document.getElementById('chk-seller').value) || 'Vendedor General',
        client: {
          name: document.getElementById('chk-client-name').value.trim() || 'Consumidor Final',
          doc: document.getElementById('chk-client-doc').value.trim() || 'N/A',
          phone: document.getElementById('chk-client-phone').value.trim() || 'N/A'
        },
        payments: checkoutPayments,
        changeUsd: Math.max(0, paidUsd - totals.totalUsd)
      };

      state.sales.unshift(sale);
      state.cart = [];
      state.discountPct = 0;
      saveState();

      document.getElementById('modal-checkout').classList.replace('flex', 'hidden');
      renderPOS();
      openReceiptModal(sale);
      showToast(`Factura #${sale.number} procesada con éxito`);
      if (state.settings.fiscalMode === 'api' && state.settings.fiscalApiUrl) {
        sendSaleToFiscalApi(sale);
      }
    }

    let lastReceiptShareText = '';

    function renderQrInto(containerId, text) {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML = '';
      if (typeof QRCode !== 'undefined') {
        try {
          new QRCode(el, {
            text: String(text || '').slice(0, 1200),
            width: 208,
            height: 208,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.L
          });
          return;
        } catch (e) {}
      }
      el.innerHTML = '<p class="text-[10px] text-slate-400">QR disponible con conexión</p>';
    }

    function buildBancamigaStyleSaleHtml(sale, bizOverride) {
      const bizName = (bizOverride && bizOverride.bizName) || state.settings.bizName;
      const bizRif = (bizOverride && bizOverride.bizRif) || state.settings.bizRif;
      const d = new Date(sale.date);
      const dateStr = d.toLocaleDateString('es-VE') + ' ' + d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
      const itemsHtml = (sale.items || []).map(i => `
        <div class="flex justify-between text-[11px] py-0.5 border-b border-dashed border-slate-100">
          <span class="text-slate-700 truncate pr-2">${i.qty}x ${i.name}</span>
          <span class="font-bold text-slate-900 shrink-0">${fmtUsd(i.priceUsd * i.qty)}</span>
        </div>
      `).join('');
      const paysHtml = (sale.payments || []).length === 0
        ? '<p class="font-bold text-emerald-700">Efectivo / Digital</p>'
        : sale.payments.map(p => `
            <div class="flex justify-between text-[11px]">
              <span class="font-bold text-emerald-700">${p.method}${p.ref ? ` <span class="font-mono text-[10px] text-slate-700">(Ref: ${p.ref})</span>` : ''}</span>
              <span class="font-bold text-slate-900">${p.currency === 'BS' ? fmtBs(p.amountOriginal) : fmtUsd(p.amountOriginal)}</span>
            </div>
          `).join('');
      const client = sale.client || { name: 'Consumidor Final', doc: 'N/A', phone: 'N/A' };
      const bizLogo = (bizOverride && bizOverride.bizLogo) || (state.profile && state.profile.bizLogo) || (state.settings && state.settings.bizLogo) || '';
      const logoMarkup = bizLogo
        ? `<img src="${bizLogo}" alt="Logo" class="ctk-receipt-logo-img mx-auto mb-1.5 block max-w-[165px] max-h-[82px] w-auto h-auto rounded-lg object-contain bg-white" />`
        : `<span class="mx-auto mb-1.5 w-11 h-11 rounded-xl bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center">CTK</span>`;

      return `
        <div class="text-center space-y-0.5 pb-2 border-b border-slate-100">
          ${logoMarkup}
          <p class="font-extrabold text-sm text-slate-900 leading-tight text-center">${bizName}</p>
          <p class="text-[10px] text-slate-500 text-center">RIF: ${bizRif}</p>
        </div>

        <div class="text-center py-2 border-b border-slate-100 space-y-0.5">
          <p class="text-[10px] font-bold uppercase text-blue-700 tracking-wide">NÚMERO DE FACTURA:</p>
          <p class="text-xl font-extrabold text-blue-900 font-mono">#${sale.number}</p>
          ${sale.controlNumber ? `<p class="text-[11px] font-mono font-bold text-slate-600">CONTROL FISCAL: ${sale.controlNumber}</p>` : ''}
        </div>

        <div class="text-center py-2 border-b border-slate-100 space-y-0.5">
          <p class="text-[10px] font-bold uppercase text-blue-700 tracking-wide">MONTO DE LA OPERACIÓN:</p>
          <p class="text-2xl font-extrabold text-emerald-600">${fmtUsd(sale.totalUsd)}</p>
          <p class="text-sm font-bold text-emerald-700">${fmtBs(sale.totalBs)}</p>
        </div>

        <div class="space-y-1.5 text-xs pt-1">
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">NOMBRE DEL CLIENTE:</p>
            <p class="font-bold text-emerald-700">${client.name}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">C.I. / RIF CLIENTE:</p>
            <p class="font-bold text-emerald-700">${client.doc}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">TELÉFONO:</p>
            <p class="font-bold text-emerald-700">${client.phone}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">FECHA Y HORA:</p>
            <p class="font-bold text-emerald-700">${dateStr}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">TASA BCV APLICADA:</p>
            <p class="font-bold text-emerald-700">Bs. ${Number(sale.rateBs).toFixed(2)} / 1 USD</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">CAJERO / VENDEDOR:</p>
            <p class="font-bold text-emerald-700">${sale.cashier || state.profile.name} • ${sale.seller || 'Vendedor General'}</p>
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase text-blue-700">MÉTODO(S) DE PAGO:</p>
            <div class="space-y-0.5">${paysHtml}</div>
            ${sale.changeUsd > 0.009 ? `<p class="text-[11px] font-bold text-amber-700 mt-0.5">VUELTO: ${fmtUsd(sale.changeUsd)} (${fmtBs(sale.changeUsd * sale.rateBs)})</p>` : ''}
          </div>
        </div>

        <div class="pt-2 border-t border-slate-100 space-y-1">
          <p class="text-[10px] font-bold uppercase text-blue-700">DETALLE DE PRODUCTOS:</p>
          ${itemsHtml}
          <div class="pt-1.5 space-y-0.5 text-[11px]">
            <div class="flex justify-between text-slate-600"><span>Subtotal:</span><span>${fmtUsd(sale.subtotalUsd)}</span></div>
            ${sale.discountUsd > 0 ? `<div class="flex justify-between text-amber-600"><span>Descuento:</span><span>-${fmtUsd(sale.discountUsd)}</span></div>` : ''}
            <div class="flex justify-between text-slate-600"><span>IVA (${state.settings.ivaRate}%):</span><span>${fmtUsd(sale.ivaUsd)}</span></div>
          </div>
        </div>

        ${bizOverride ? '' : `
        <div class="pt-3 border-t border-slate-200 flex flex-col items-center gap-1">
          <p class="text-[11px] font-bold text-slate-800 text-center">${(state.uiConfig && state.uiConfig.receiptFooter) || '¡Gracias por su compra!'}</p>
          <p class="text-[10px] text-slate-500 text-center">CTK Cobros • Comprobante Digital</p>
        </div>`}
      `;
    }

    function openReceiptModal(sale) {
      const titleEl = document.getElementById('receipt-modal-title');
      if (titleEl) titleEl.textContent = 'Transacción Procesada';
      document.getElementById('receipt-print-area').innerHTML = buildBancamigaStyleSaleHtml(sale);
      document.getElementById('modal-receipt').classList.replace('hidden', 'flex');

      const d = new Date(sale.date);
      const dateStr = d.toLocaleDateString('es-VE') + ' ' + d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
      const client = sale.client || { name: 'Consumidor Final', doc: 'N/A', phone: 'N/A' };

      const prodLines = (sale.items || []).map(i =>
        `• ${i.qty} x ${i.name} — ${fmtUsd(Number(i.priceUsd) * Number(i.qty || 1))}`
      );
      const payLines = (sale.payments || []).map(p =>
        `• ${p.method}: ${p.currency === 'Bs' ? fmtBs(p.amount) : fmtUsd(p.amount)}${p.ref ? ' (Ref: ' + p.ref + ')' : ''}`
      );
      const shareLines = [
        `*${String(state.settings.bizName || 'CTK Cobros').toUpperCase()}*`,
        `RIF: ${state.settings.bizRif || 'N/A'}`,
        `━━━━━━━━━━━━━━━━━━`,
        `📄 *COMPROBANTE #${sale.number}*${sale.controlNumber ? ' | CTRL: ' + sale.controlNumber : ''}`,
        `📅 Fecha: ${dateStr}`,
        `👤 Cliente: ${client.name} (${client.doc || 'N/A'})`,
        `🧑‍💼 Cajero: ${sale.cashier || (state.profile && state.profile.name) || 'Vendedor'}`,
        `💱 Tasa BCV: Bs. ${Number(sale.rateBs).toFixed(2)}`,
        `━━━━━━━━━━━━━━━━━━`,
        `*DETALLE DE PRODUCTOS:*`,
        ...(prodLines.length ? prodLines : ['• Sin detalle']),
        `━━━━━━━━━━━━━━━━━━`,
        `Subtotal: ${fmtUsd(sale.subtotalUsd)}`,
        ...(sale.discountUsd > 0 ? [`Descuento: -${fmtUsd(sale.discountUsd)}`] : []),
        `IVA (${state.settings.ivaRate || 0}%): ${fmtUsd(sale.ivaUsd)}`,
        `*TOTAL USD: ${fmtUsd(sale.totalUsd)}*`,
        `*TOTAL BS: ${fmtBs(sale.totalBs)}*`,
        ...(payLines.length ? [`━━━━━━━━━━━━━━━━━━`, `*PAGO:*`, ...payLines] : []),
        `━━━━━━━━━━━━━━━━━━`,
        `${(state.uiConfig && state.uiConfig.receiptFooter) || '¡Gracias por su compra!'}`
      ];
      lastReceiptShareText = shareLines.join('\n');

      const shortTextQr = [
        `FACT #${sale.number}`,
        `${state.settings.bizName} (${state.settings.bizRif})`,
        `Fecha: ${dateStr}`,
        `Tasa: Bs. ${Number(sale.rateBs).toFixed(2)}`,
        `Cliente: ${client.name}`,
        `Total: ${fmtUsd(sale.totalUsd)} / ${fmtBs(sale.totalBs)}`
      ].join('\n');

      let qrPayload = shortTextQr;
      try {
        const publicBaseUrl = window.location.protocol.startsWith('http')
          ? (window.location.origin + (window.location.pathname === '/app.html' ? '/' : window.location.pathname))
          : 'https://ctkcobros.netlify.app/';
        const allItems = sale.items || [];
        const makeTicketUrl = (maxItems) => {
          const slimItems = maxItems > 0
            ? allItems.slice(0, maxItems).map(i => [i.qty, String(i.name || '').slice(0, 18), Number(Number(i.priceUsd).toFixed(2))])
            : [];
          if (maxItems > 0 && allItems.length > maxItems) {
            slimItems.push([1, `+${allItems.length - maxItems} prod.`, 0]);
          } else if (maxItems === 0 && allItems.length > 0) {
            const totalQty = allItems.reduce((acc, i) => acc + Number(i.qty || 1), 0);
            slimItems.push([totalQty, `${allItems.length} producto(s)`, Number(Number(sale.subtotalUsd || sale.totalUsd).toFixed(2))]);
          }
          const compact = {
            n: sale.number,
            c: sale.controlNumber || '',
            b: String(state.settings.bizName || '').slice(0, 28),
            r: state.settings.bizRif,
            d: sale.date,
            t: Number(Number(sale.rateBs).toFixed(2)),
            cl: [String(client.name || '').slice(0, 24), String(client.doc || '')],
            tot: Number(Number(sale.totalUsd).toFixed(2)),
            bs: Number(Number(sale.totalBs).toFixed(2)),
            iva: Number(Number(sale.ivaUsd).toFixed(2)),
            sub: Number(Number(sale.subtotalUsd).toFixed(2)),
            it: slimItems
          };
          const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(compact))))
            .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          return publicBaseUrl + '#ticket=' + b64;
        };
        let candidateUrl = makeTicketUrl(10);
        for (const limit of [5, 3, 1, 0]) {
          if (candidateUrl.length <= 950) break;
          candidateUrl = makeTicketUrl(limit);
        }
        qrPayload = candidateUrl;
      } catch (e) {}

      // QR eliminado por preferencia del usuario; se prioriza WhatsApp ordenado e impresión nítida.
      lucide.createIcons();
    }

    // =========================================================================
    // RENDER: INVENTARIO
    // =========================================================================
    function renderInventory() {
      const query = document.getElementById('inv-search').value.trim().toLowerCase();
      const onlyLow = document.getElementById('inv-filter-low').checked;

      const allCats = ['Todas', ...new Set([...(state.categories || []), ...state.products.map(p => p.category)])];
      const catSel = document.getElementById('inv-cat-select');
      if (catSel) {
        catSel.innerHTML = allCats.map(c => `<option value="${c}">${c === 'Todas' ? 'Todas las categorías' : c}</option>`).join('');
        catSel.value = allCats.includes(invCategory) ? invCategory : 'Todas';
      }

      const invCatsEl = document.getElementById('inv-categories');
      if (invCatsEl) {
        invCatsEl.innerHTML = allCats.map(c => `
          <button data-inv-cat="${c}" class="inv-cat-pill px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
            invCategory === c
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }">${c}</button>
        `).join('');
        invCatsEl.querySelectorAll('.inv-cat-pill').forEach(btn => {
          btn.addEventListener('click', () => {
            invCategory = btn.dataset.invCat;
            renderInventory();
          });
        });
      }

      const lowCount = state.products.filter(p => p.stock <= p.minStock).length;
      const totalVal = state.products.reduce((acc, p) => acc + (Number(p.priceUsd) || 0) * Math.max(0, Number(p.stock) || 0), 0);
      const totalCost = state.products.reduce((acc, p) => acc + (Number(p.costUsd) || 0) * Math.max(0, Number(p.stock) || 0), 0);
      const totalProfit = totalVal - totalCost;
      const marginPct = totalCost > 0 ? ((totalProfit / totalCost) * 100) : (totalVal > 0 ? 100 : 0);
      const rateBsNow = Number((state.settings && state.settings.rateBs) || 1);

      document.getElementById('inv-kpi-count').textContent = state.products.length;
      document.getElementById('inv-kpi-value').textContent = fmtUsd(totalVal);
      document.getElementById('inv-kpi-low').textContent = lowCount;
      const _kc = document.getElementById('inv-kpi-cost');
      const _kcb = document.getElementById('inv-kpi-cost-bs');
      const _kvb = document.getElementById('inv-kpi-value-bs');
      const _kp = document.getElementById('inv-kpi-profit');
      const _km = document.getElementById('inv-kpi-margin');
      if (_kc) _kc.textContent = fmtUsd(totalCost);
      if (_kcb) _kcb.textContent = 'Bs. ' + (totalCost * rateBsNow).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      if (_kvb) _kvb.textContent = 'Bs. ' + (totalVal * rateBsNow).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      if (_kp) _kp.textContent = fmtUsd(totalProfit);
      if (_km) _km.textContent = `Margen s/costo: ${marginPct.toFixed(1)}%`;

      const filtered = state.products.filter(p => {
        const matchCat = invCategory === 'Todas' || p.category === invCategory;
        const matchQ = !query || String(p.name || '').toLowerCase().includes(query) || String(p.sku || '').toLowerCase().includes(query) || String(p.category || '').toLowerCase().includes(query);
        const matchLow = !onlyLow || p.stock <= p.minStock;
        return matchCat && matchQ && matchLow;
      });

      document.getElementById('btn-inv-list').className = invViewMode === 'list'
        ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-blue-700 shadow-xs'
        : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600';
      document.getElementById('btn-inv-grid').className = invViewMode === 'grid'
        ? 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-blue-700 shadow-xs'
        : 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600';

      const canEditProducts = isAdminOrSupervisor();
      const excelCard = document.getElementById('inv-excel-import-card');
      const addCatCard = document.getElementById('inv-add-category-card');
      const newProdBtn = document.getElementById('btn-new-product');
      if (excelCard) excelCard.classList.toggle('hidden', !canEditProducts);
      if (addCatCard) {
        addCatCard.classList.toggle('hidden', !canEditProducts);
        const manageList = document.getElementById('inv-cat-manage-list');
        if (manageList && canEditProducts) {
          const cats = Array.isArray(state.categories) ? state.categories : [];
          manageList.innerHTML = cats.map(c => {
            const safe = String(c).replace(/"/g, '&quot;');
            return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">${c}<button type="button" data-inv-del-cat="${safe}" title="Eliminar categoría" class="inv-del-cat-btn text-blue-500 hover:text-red-600 font-bold leading-none ml-0.5">&times;</button></span>`;
          }).join('');
          manageList.querySelectorAll('.inv-del-cat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              if (!isAdminOrSupervisor()) return;
              const target = btn.dataset.invDelCat;
              if (!target) return;
              if ((state.categories || []).length <= 1) {
                showToast('Debe quedar al menos una categoría');
                return;
              }
              state.categories = (state.categories || []).filter(x => x !== target);
              if (invCategory === target) invCategory = 'Todas';
              saveState();
              if (typeof renderInventory === 'function') renderInventory();
              if (typeof renderPOS === 'function') renderPOS();
              if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
              showToast(`Categoría "${target}" eliminada`);
            });
          });
        }
      }
      if (newProdBtn) newProdBtn.classList.toggle('hidden', !canEditProducts);

      const tableWrap = document.getElementById('inv-table-wrap');
      const gridWrap = document.getElementById('inv-grid-wrap');
      if (invViewMode === 'grid') {
        tableWrap.classList.add('hidden');
        gridWrap.classList.remove('hidden');
        gridWrap.innerHTML = filtered.map(p => `
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between gap-2">
            <div>
              <div class="flex items-center justify-between text-[10px] text-slate-500">
                <span class="font-mono">${p.sku}</span>
                <span class="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold">${p.category}</span>
              </div>
              <p class="font-bold text-xs sm:text-sm text-slate-800 mt-1">${p.name}</p>
            </div>
            <div class="pt-2 border-t border-slate-200 flex items-center justify-between">
              <div>
                <p class="font-extrabold text-sm text-blue-600">${fmtUsd(p.priceUsd)} <span class="text-[11px] font-semibold text-slate-500">/ ${fmtBs(toBs(p.priceUsd))}</span></p>
                <p class="text-[10px] text-slate-500">Stock: ${p.stock}${p.unitType === 'bulk' ? ' kg' : ''}</p>
              </div>
              ${canEditProducts ? `<button data-edit-id="${p.id}" class="btn-edit-prod px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-blue-600">Editar</button>` : ''}
            </div>
          </div>
        `).join('');
        if (canEditProducts) {
          gridWrap.querySelectorAll('.btn-edit-prod').forEach(btn => {
            btn.addEventListener('click', () => openProductModal(btn.dataset.editId));
          });
        }
      } else {
        tableWrap.classList.remove('hidden');
        gridWrap.classList.add('hidden');
      }

      const tbody = document.getElementById('inv-table-body');
      tbody.innerHTML = filtered.map(p => {
        const isLow = p.stock <= p.minStock;
        return `
          <tr class="hover:bg-slate-50">
            <td class="px-4 py-3 font-mono text-xs text-slate-500">${p.sku}</td>
            <td class="px-4 py-3 font-semibold text-slate-800">${p.name}</td>
            <td class="px-4 py-3"><span class="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-xs">${p.category}</span></td>
            <td class="px-4 py-3 text-right text-slate-500">${fmtUsd(p.costUsd)}</td>
            <td class="px-4 py-3 text-right font-bold text-blue-600">${fmtUsd(p.priceUsd)}</td>
            <td class="px-4 py-3 text-right text-slate-600">${fmtBs(toBs(p.priceUsd))}</td>
            <td class="px-4 py-3 text-center">
              ${canEditProducts ? `
              <div class="inline-flex items-center gap-1.5">
                <button data-stock-id="${p.id}" data-delta="-1" class="btn-stock-adj w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold text-xs">-</button>
                <span class="w-8 text-center font-bold ${isLow ? 'text-amber-600' : 'text-slate-800'}">${p.stock}</span>
                <button data-stock-id="${p.id}" data-delta="1" class="btn-stock-adj w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold text-xs">+</button>
              </div>` : `<span class="font-bold ${isLow ? 'text-amber-600' : 'text-slate-800'}">${p.stock}${p.unitType === 'bulk' ? ' kg' : ''}</span>`}
            </td>
            <td class="px-4 py-3 text-right">
              ${canEditProducts ? `
                <button data-edit-id="${p.id}" class="btn-edit-prod text-xs font-semibold text-sky-600 hover:text-sky-800 mr-2">Editar</button>
                <button data-del-id="${p.id}" class="btn-del-prod text-xs font-semibold text-rose-600 hover:text-rose-800">Eliminar</button>
              ` : `<span class="text-[11px] text-slate-400">Solo lectura</span>`}
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.btn-stock-adj').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = state.products.find(x => x.id === btn.dataset.stockId);
          if (!p) return;
          p.stock = Math.max(0, p.stock + Number(btn.dataset.delta));
          saveState();
          renderInventory();
        });
      });

      tbody.querySelectorAll('.btn-edit-prod').forEach(btn => {
        btn.addEventListener('click', () => openProductModal(btn.dataset.editId));
      });

      tbody.querySelectorAll('.btn-del-prod').forEach(btn => {
        btn.addEventListener('click', () => {
          state.products = state.products.filter(x => x.id !== btn.dataset.delId);
          state.cart = state.cart.filter(c => c.productId !== btn.dataset.delId);
          saveState();
          renderInventory();
          showToast('Producto eliminado');
        });
      });
    }

    function populateCategorySelect(selectedCat = '') {
      const sel = document.getElementById('prod-cat');
      const cats = [...new Set([...(state.categories || []), ...(selectedCat ? [selectedCat] : [])])];
      sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
      if (selectedCat) sel.value = selectedCat;
    }

    function openProductModal(productId = null) {
      if (!isAdminOrSupervisor()) {
        showToast('Solo el Supervisor o Administrador puede agregar o editar productos', 'warn');
        return;
      }
      const form = document.getElementById('form-product');
      form.reset();
      populateCategorySelect();
      if (productId) {
        const p = state.products.find(x => x.id === productId);
        if (!p) return;
        document.getElementById('modal-prod-title').textContent = 'Editar Producto';
        document.getElementById('prod-id').value = p.id;
        document.getElementById('prod-sku').value = p.sku;
        populateCategorySelect(p.category);
        document.getElementById('prod-name').value = p.name || '';
        const bEl = document.getElementById('prod-brand');
        const mEl = document.getElementById('prod-model');
        if (bEl) bEl.value = p.brand || '';
        if (mEl) mEl.value = p.model || '';
        document.getElementById('prod-cost').value = p.costUsd;
        document.getElementById('prod-price').value = p.priceUsd;
        document.getElementById('prod-stock').value = p.stock;
        document.getElementById('prod-min').value = p.minStock;
        const isBulk = p.unitType === 'bulk';
        const rUnit = document.getElementById('prod-unit-unit');
        const rBulk = document.getElementById('prod-unit-bulk');
        if (rUnit) rUnit.checked = !isBulk;
        if (rBulk) rBulk.checked = isBulk;
        if (typeof window.syncProductUnitTypeUI === 'function') window.syncProductUnitTypeUI();
      } else {
        document.getElementById('modal-prod-title').textContent = 'Nuevo Producto';
        document.getElementById('prod-id').value = '';
        document.getElementById('prod-sku').value = '';
        const rUnitNew = document.getElementById('prod-unit-unit');
        if (typeof window.applyCategoryUnitAuto === 'function') window.applyCategoryUnitAuto(document.getElementById('prod-cat')?.value || '');
        else { if (rUnitNew) rUnitNew.checked = true; if (typeof window.syncProductUnitTypeUI === 'function') window.syncProductUnitTypeUI(); }
        const bEl = document.getElementById('prod-brand');
        const mEl = document.getElementById('prod-model');
        if (bEl) bEl.value = '';
        if (mEl) mEl.value = '';
        setTimeout(() => {
          const skuIn = document.getElementById('prod-sku');
          if (skuIn) skuIn.focus();
        }, 80);
      }
      document.getElementById('modal-product').classList.replace('hidden', 'flex');
      if (typeof updateProdScanInfo === 'function') setTimeout(updateProdScanInfo, 30);
    }

    // =========================================================================
    // RENDER: VENTAS Y CIERRE
    // =========================================================================
    function renderSales() {
      const totalUsd = state.sales.reduce((a, s) => a + (Number(s.totalUsd) || 0), 0);
      const totalBs = state.sales.reduce((a, s) => a + (Number(s.totalBs) || 0), 0);
      const totalCost = state.sales.reduce((a, s) => a + (Number(s.totalCostUsd) || 0), 0);
      const totalTax = state.sales.reduce((a, s) => a + (Number(s.ivaUsd) || 0) + (Number(s.igtfUsd) || 0), 0);
      const totalProfit = totalUsd - totalCost - totalTax;

      const _nowRate = Number((state.settings && state.settings.rateBs) || 1);
      const _todayIso = new Date().toISOString().slice(0, 10);
      const _todayLocal = new Date().toLocaleDateString('es-VE');
      const _todaySales = state.sales.filter(s => {
        const dStr = String(s.date || '');
        if (dStr.startsWith(_todayIso) || dStr.includes(_todayLocal)) return true;
        const parsed = new Date(dStr);
        return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === _todayIso;
      });
      const dayGross = _todaySales.reduce((a, s) => a + (Number(s.totalUsd) || 0), 0);
      const dayCost = _todaySales.reduce((a, s) => a + (Number(s.totalCostUsd) || 0), 0);
      const dayTax = _todaySales.reduce((a, s) => a + (Number(s.ivaUsd) || 0) + (Number(s.igtfUsd) || 0), 0);
      const dayNet = dayGross - dayCost - dayTax;

      document.getElementById('sales-kpi-count').textContent = state.sales.length;
      document.getElementById('sales-kpi-usd').textContent = fmtUsd(totalUsd);
      document.getElementById('sales-kpi-bs').textContent = fmtBs(totalBs);
      document.getElementById('sales-kpi-profit').textContent = fmtUsd(totalProfit);

      const _setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      _setTxt('sales-profit-day-label', `Hoy: ${_todayLocal}`);
      _setTxt('sales-day-net-usd', fmtUsd(dayNet));
      _setTxt('sales-day-net-bs', fmtBs(dayNet * _nowRate));
      _setTxt('sales-day-gross-usd', fmtUsd(dayGross));
      _setTxt('sales-day-cost-usd', fmtUsd(dayCost));
      _setTxt('sales-day-tax-usd', fmtUsd(dayTax));
      _setTxt('sales-all-net-usd', fmtUsd(totalProfit));
      _setTxt('sales-all-net-bs', fmtBs(totalProfit * _nowRate));
      _setTxt('sales-all-gross-usd', fmtUsd(totalUsd));
      _setTxt('sales-all-cost-usd', fmtUsd(totalCost));
      _setTxt('sales-all-tax-usd', fmtUsd(totalTax));
      _setTxt('sales-profit-count-lbl', `${state.sales.length} venta(s)`);

      const _perBody = document.getElementById('sales-profit-per-sale-body');
      if (_perBody) {
        if (!state.sales.length) {
          _perBody.innerHTML = '<tr><td colspan="5" class="px-3 py-4 text-center text-slate-400">No hay ventas registradas todavía.</td></tr>';
        } else {
          _perBody.innerHTML = state.sales.slice(0, 100).map(s => {
            const g = Number(s.totalUsd) || 0;
            const c = Number(s.totalCostUsd) || 0;
            const t = (Number(s.ivaUsd) || 0) + (Number(s.igtfUsd) || 0);
            const net = g - c - t;
            const cls = net >= 0 ? 'text-emerald-700' : 'text-rose-700';
            return `<tr>
              <td class="px-3 py-1.5 font-mono font-bold text-slate-800">#${s.number || '—'}</td>
              <td class="px-3 py-1.5 text-right text-slate-700">${fmtUsd(g)}</td>
              <td class="px-3 py-1.5 text-right text-indigo-700">${fmtUsd(c)}</td>
              <td class="px-3 py-1.5 text-right text-amber-700">${fmtUsd(t)}</td>
              <td class="px-3 py-1.5 text-right font-extrabold ${cls}">${fmtUsd(net)}</td>
            </tr>`;
          }).join('');
        }
      }

      // Breakdown by payment method
      const byMethod = {};
      for (const s of state.sales) {
        for (const p of (s.payments || [])) {
          if (!byMethod[p.method]) byMethod[p.method] = { usd: 0, orig: 0, currency: p.currency, refs: [] };
          byMethod[p.method].usd += p.amountUsd;
          byMethod[p.method].orig += p.amountOriginal;
          if (p.ref) {
            byMethod[p.method].refs.push({ number: s.number, ref: p.ref, orig: p.amountOriginal, currency: p.currency });
          }
        }
      }

      // Render Cuadre de Caja (Base + Todos los métodos configurados)
      document.getElementById('cuadre-time-label').textContent = 'Actualizado: ' + new Date().toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
      const cuadreRows = [
        { key: 'BASE_USD', label: 'BASE CAJA (USD $)', currency: 'USD', systemVal: Number(state.settings.cashBaseUsd || 0), isBase: true },
        { key: 'BASE_BS', label: 'BASE CAJA (VES Bs.)', currency: 'BS', systemVal: Number(state.settings.cashBaseBs || 0), isBase: true }
      ];
      (state.paymentMethods || []).forEach(pm => {
        const info = byMethod[pm.name] || { usd: 0, orig: 0 };
        const sysVal = pm.currency === 'BS' ? info.orig : info.usd;
        cuadreRows.push({
          key: 'PM_' + pm.name,
          label: `${pm.name.toUpperCase()} (${pm.currency === 'BS' ? 'VES Bs.' : 'USD $'})`,
          currency: pm.currency,
          systemVal: sysVal,
          isBase: false
        });
      });

      const cuadreTbody = document.getElementById('cuadre-table-body');
      cuadreTbody.innerHTML = cuadreRows.map(r => {
        const declared = state.cuadreDeclared && state.cuadreDeclared[r.key] !== undefined ? Number(state.cuadreDeclared[r.key]) : r.systemVal;
        const diff = declared - r.systemVal;
        const fmtFn = r.currency === 'BS' ? fmtBs : fmtUsd;
        const diffCls = Math.abs(diff) < 0.01 ? 'text-slate-400' : diff > 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold';
        return `
          <tr class="${r.isBase ? 'bg-slate-50/80 font-semibold' : 'hover:bg-slate-50'}">
            <td class="px-4 py-2.5 text-slate-800">${r.label}</td>
            <td class="px-4 py-2.5 text-right font-semibold text-slate-700">${fmtFn(r.systemVal)}</td>
            <td class="px-4 py-2.5 text-right">
              <input data-cuadre-key="${r.key}" type="number" step="0.01" value="${declared.toFixed(2)}" class="inp-cuadre-val w-28 px-2 py-1 text-right text-xs font-bold bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </td>
            <td class="px-4 py-2.5 text-right ${diffCls}">${fmtFn(diff)}</td>
          </tr>
        `;
      }).join('');

      cuadreTbody.querySelectorAll('.inp-cuadre-val').forEach(inp => {
        inp.addEventListener('change', () => {
          state.cuadreDeclared = state.cuadreDeclared || {};
          state.cuadreDeclared[inp.dataset.cuadreKey] = Number(inp.value) || 0;
          if (inp.dataset.cuadreKey === 'BASE_USD') state.settings.cashBaseUsd = Number(inp.value) || 0;
          if (inp.dataset.cuadreKey === 'BASE_BS') state.settings.cashBaseBs = Number(inp.value) || 0;
          saveState();
          renderSales();
        });
      });

      const mEl = document.getElementById('sales-methods-breakdown');
      const keys = Object.keys(byMethod);
      if (keys.length === 0) {
        mEl.innerHTML = `<p class="text-xs text-slate-400">No hay ventas registradas todavía.</p>`;
      } else {
        mEl.innerHTML = keys.map(k => {
          const info = byMethod[k];
          const refsHtml = (info.refs && info.refs.length)
            ? `<div class="mt-2 pt-2 border-t border-slate-200/70 flex flex-wrap gap-1.5">
                ${info.refs.map(r => `<span class="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">#${r.number} · Ref: ${r.ref}</span>`).join('')}
              </div>`
            : '';
          return `
            <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
              <div class="flex items-center justify-between">
                <span class="font-medium text-slate-700">${k}</span>
                <div class="text-right">
                  <div class="font-bold text-slate-900">${fmtUsd(info.usd)}</div>
                  ${info.currency === 'BS' ? `<div class="text-[11px] text-slate-500">${fmtBs(info.orig)}</div>` : ''}
                </div>
              </div>
              ${refsHtml}
            </div>
          `;
        }).join('');
      }

      const tbody = document.getElementById('sales-table-body');
      if (state.sales.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-slate-400 text-xs">Realiza una venta en Caja para ver el historial aquí.</td></tr>`;
      } else {
        tbody.innerHTML = state.sales.map(s => {
          const d = new Date(s.date);
          const methods = (s.payments || []).map(p => p.ref ? `${p.method} <span class="inline-block font-mono font-bold text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded ml-0.5">Ref: ${p.ref}</span>` : p.method).join(', ');
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3 font-mono font-bold text-slate-800">#${s.number}</td>
              <td class="px-4 py-3 text-xs text-slate-500">${d.toLocaleDateString('es-VE')} ${d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}</td>
              <td class="px-4 py-3 text-xs text-slate-600">${methods}</td>
              <td class="px-4 py-3 text-right font-bold text-blue-600">${fmtUsd(s.totalUsd)}</td>
              <td class="px-4 py-3 text-right text-slate-600">${fmtBs(s.totalBs)}</td>
              <td class="px-4 py-3 text-right">
                <button data-view-sale="${s.id}" class="btn-view-sale text-xs font-semibold text-sky-600 hover:text-sky-800">Ver Ticket</button>
              </td>
            </tr>
          `;
        }).join('');

        tbody.querySelectorAll('.btn-view-sale').forEach(btn => {
          btn.addEventListener('click', () => {
            const s = state.sales.find(x => x.id === btn.dataset.viewSale);
            if (s) openReceiptModal(s);
          });
        });
      }
    }

    // =========================================================================
    // FACTURA DE CIERRE DE CAJA (REPORTE Z DETALLADO — v10.14.6)
    // =========================================================================
    function openClosingInvoiceModal() {
      const now = new Date();
      const dateStr = now.toLocaleDateString('es-VE') + ' ' + now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
      const sales = Array.isArray(state.sales) ? state.sales : [];
      const totalUsd = sales.reduce((a, s) => a + (Number(s.totalUsd) || 0), 0);
      const totalBs = sales.reduce((a, s) => a + (Number(s.totalBs) || 0), 0);
      const totalIvaUsd = sales.reduce((a, s) => a + (Number(s.ivaUsd) || 0), 0);
      const totalSubUsd = sales.reduce((a, s) => a + (Number(s.subtotalUsd) || 0), 0);
      const totalDiscUsd = sales.reduce((a, s) => a + (Number(s.discountUsd) || 0), 0);
      const totalCost = sales.reduce((a, s) => a + (Number(s.totalCostUsd) || 0), 0);
      const totalChangeUsd = sales.reduce((a, s) => a + (Number(s.changeUsd) || 0), 0);
      const profitUsd = Math.max(0, totalUsd - totalCost);
      const marginPct = totalUsd > 0 ? ((profitUsd / totalUsd) * 100).toFixed(1) : '0.0';
      const avgTicketUsd = sales.length > 0 ? totalUsd / sales.length : 0;
      const rateBs = Number(state.settings && state.settings.rateBs) || 1;

      // Rango horario de ventas del cierre
      let firstTime = '—';
      let lastTime = '—';
      if (sales.length > 0) {
        const sortedDates = sales.map(s => new Date(s.date).getTime()).filter(t => !isNaN(t)).sort((a, b) => a - b);
        if (sortedDates.length > 0) {
          firstTime = new Date(sortedDates[0]).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
          lastTime = new Date(sortedDates[sortedDates.length - 1]).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
        }
      }

      // Desglose por método de pago + Divisas (USD) vs Bolívares (Bs)
      const byMethod = {};
      let usdTotalPaid = 0, usdCount = 0;
      let bsTotalPaidOrig = 0, bsTotalPaidUsdEq = 0, bsCount = 0;
      let cashUsdDrawer = 0, cashBsDrawer = 0;
      let creditUsd = 0, creditCount = 0;
      let totalUnits = 0;
      const prodMap = {};

      for (const s of sales) {
        for (const it of (s.items || [])) {
          const q = Number(it.qty) || 0;
          totalUnits += q;
          const pName = (it.name || 'Producto').trim();
          if (!prodMap[pName]) prodMap[pName] = { qty: 0, usd: 0 };
          prodMap[pName].qty += q;
          prodMap[pName].usd += q * (Number(it.priceUsd) || 0);
        }
        for (const p of (s.payments || [])) {
          const m = (p.method || 'Otro').trim();
          const cur = (p.currency || 'USD').toUpperCase();
          const aUsd = Number(p.amountUsd) || 0;
          const aOrig = Number(p.amountOriginal) || (cur === 'BS' ? aUsd * rateBs : aUsd);
          if (!byMethod[m]) byMethod[m] = { usd: 0, orig: 0, count: 0, currency: cur };
          byMethod[m].usd += aUsd;
          byMethod[m].orig += aOrig;
          byMethod[m].count += 1;

          const ml = m.toLowerCase();
          if (ml.includes('crédito') || ml.includes('credito') || ml.includes('fiado')) {
            creditUsd += aUsd;
            creditCount += 1;
          } else if (cur === 'BS') {
            bsTotalPaidOrig += aOrig;
            bsTotalPaidUsdEq += aUsd;
            bsCount += 1;
            if (ml.includes('efectivo')) cashBsDrawer += aOrig;
          } else {
            usdTotalPaid += aUsd;
            usdCount += 1;
            if (ml.includes('efectivo')) cashUsdDrawer += aOrig;
          }
        }
      }

      const grandPaidUsd = usdTotalPaid + bsTotalPaidUsdEq + creditUsd;
      const usdPct = grandPaidUsd > 0 ? ((usdTotalPaid / grandPaidUsd) * 100).toFixed(1) : '0.0';
      const bsPct = grandPaidUsd > 0 ? ((bsTotalPaidUsdEq / grandPaidUsd) * 100).toFixed(1) : '0.0';

      const methodRows = Object.keys(byMethod).length === 0
        ? '<p class="text-[11px] text-slate-400 text-center py-2">Sin movimientos registrados</p>'
        : Object.keys(byMethod)
            .sort((a, b) => byMethod[b].usd - byMethod[a].usd)
            .map(k => {
              const info = byMethod[k];
              const pct = grandPaidUsd > 0 ? ((info.usd / grandPaidUsd) * 100).toFixed(1) : '0.0';
              const mainVal = info.currency === 'BS' ? fmtBs(info.orig) : fmtUsd(info.usd);
              const subVal = info.currency === 'BS' ? `(${fmtUsd(info.usd)})` : '';
              return `
                <div class="flex items-center justify-between gap-2 text-[11px] py-1.5 border-b border-dashed border-slate-200">
                  <div class="min-w-0">
                    <p class="font-bold text-slate-800 truncate">${k}</p>
                    <p class="text-[10px] text-slate-500">${info.count} mov. • ${pct}% del total</p>
                  </div>
                  <div class="text-right shrink-0">
                    <p class="font-extrabold text-slate-900">${mainVal}</p>
                    ${subVal ? `<p class="text-[10px] text-slate-500">${subVal}</p>` : ''}
                  </div>
                </div>`;
            }).join('');

      const topProds = Object.entries(prodMap)
        .sort((a, b) => b[1].usd - a[1].usd)
        .slice(0, 5);
      const topProdRows = topProds.length === 0
        ? '<p class="text-[10px] text-slate-400 text-center py-1">Sin productos vendidos</p>'
        : topProds.map(([name, info], i) => `
            <div class="flex justify-between text-[10px] py-0.5">
              <span class="text-slate-700 truncate pr-2">${i + 1}. ${name} (${Number(info.qty).toFixed(info.qty % 1 ? 2 : 0)})</span>
              <span class="font-bold text-slate-900 shrink-0">${fmtUsd(info.usd)}</span>
            </div>`).join('');

      const cierreNum = 'Z-' + now.toISOString().slice(0, 10).replace(/-/g, '') + '-' + String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
      const titleEl = document.getElementById('receipt-modal-title');
      if (titleEl) titleEl.textContent = 'Reporte Z — Cierre de Caja Detallado';

      document.getElementById('receipt-print-area').innerHTML = `
        <div class="space-y-3">
          <div class="bg-slate-900 text-white rounded-xl p-3 text-center space-y-1">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black tracking-wider uppercase">Reporte Z • Cierre de Caja</span>
            <p class="font-extrabold text-sm tracking-tight leading-tight">${state.settings.bizName}</p>
            <p class="text-[10px] text-slate-300">RIF: ${state.settings.bizRif} • ${cierreNum}</p>
            <p class="text-[10px] text-slate-400">Cerrado: ${dateStr}</p>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-center">
              <p class="text-[9px] font-extrabold uppercase text-emerald-700">Total Cierre USD</p>
              <p class="text-lg font-black text-emerald-700 leading-tight">${fmtUsd(totalUsd)}</p>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-center">
              <p class="text-[9px] font-extrabold uppercase text-blue-700">Total Cierre Bs.</p>
              <p class="text-sm font-black text-blue-800 leading-tight mt-0.5">${fmtBs(totalBs)}</p>
              <p class="text-[9px] text-blue-600">Tasa: Bs. ${rateBs.toFixed(2)}</p>
            </div>
          </div>

          <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1 text-[11px]">
            <p class="text-[10px] font-black uppercase text-slate-700 tracking-wide mb-1">Resumen del Turno</p>
            <div class="flex justify-between"><span class="text-slate-600">Responsable / Turno:</span><span class="font-bold text-slate-900">${state.profile.name} (${state.profile.shift})</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Facturas emitidas:</span><span class="font-bold text-slate-900">${sales.length} (${totalUnits.toFixed(totalUnits % 1 ? 2 : 0)} uds.)</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Ticket promedio:</span><span class="font-bold text-slate-900">${fmtUsd(avgTicketUsd)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Horario de ventas:</span><span class="font-bold text-slate-900">${firstTime} – ${lastTime}</span></div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div class="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2 text-center">
              <p class="text-[9px] font-black uppercase text-emerald-800">Divisas (USD)</p>
              <p class="text-sm font-black text-emerald-700">${fmtUsd(usdTotalPaid)}</p>
              <p class="text-[9px] text-emerald-700">${usdCount} pago(s) • ${usdPct}%</p>
            </div>
            <div class="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2 text-center">
              <p class="text-[9px] font-black uppercase text-indigo-800">Bolívares (Bs.)</p>
              <p class="text-xs font-black text-indigo-700 leading-tight mt-0.5">${fmtBs(bsTotalPaidOrig)}</p>
              <p class="text-[9px] text-indigo-700">${fmtUsd(bsTotalPaidUsdEq)} • ${bsPct}%</p>
            </div>
          </div>

          ${creditUsd > 0 ? `
          <div class="bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5 flex justify-between text-[11px]">
            <span class="font-bold text-amber-800">Crédito / Fiado (${creditCount} mov.):</span>
            <span class="font-black text-amber-900">${fmtUsd(creditUsd)}</span>
          </div>` : ''}

          <div class="bg-white border border-slate-200 rounded-xl p-2.5">
            <p class="text-[10px] font-black uppercase text-slate-700 tracking-wide mb-1">Desglose por Método de Pago</p>
            ${methodRows}
          </div>

          <div class="bg-slate-900 text-white rounded-xl p-2.5 space-y-1 text-[11px]">
            <p class="text-[10px] font-black uppercase text-amber-300 tracking-wide">Efectivo Esperado en Gaveta</p>
            <div class="flex justify-between"><span class="text-slate-300">Efectivo Divisas (USD):</span><span class="font-black text-emerald-300">${fmtUsd(cashUsdDrawer)}</span></div>
            <div class="flex justify-between"><span class="text-slate-300">Efectivo Bolívares (Bs.):</span><span class="font-black text-blue-300">${fmtBs(cashBsDrawer)}</span></div>
            ${totalChangeUsd > 0 ? `<div class="flex justify-between text-[10px] border-t border-slate-700 pt-1"><span class="text-slate-400">Vueltos entregados (ref.):</span><span class="font-bold text-slate-200">${fmtUsd(totalChangeUsd)}</span></div>` : ''}
          </div>

          <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1 text-[11px]">
            <p class="text-[10px] font-black uppercase text-slate-700 tracking-wide mb-1">Totales Fiscales y Utilidad</p>
            <div class="flex justify-between"><span class="text-slate-600">Subtotal:</span><span class="font-bold text-slate-900">${fmtUsd(totalSubUsd)}</span></div>
            ${totalDiscUsd > 0 ? `<div class="flex justify-between"><span class="text-slate-600">Descuentos:</span><span class="font-bold text-rose-600">-${fmtUsd(totalDiscUsd)}</span></div>` : ''}
            <div class="flex justify-between"><span class="text-slate-600">IVA cobrado:</span><span class="font-bold text-slate-900">${fmtUsd(totalIvaUsd)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Costo estimado:</span><span class="font-bold text-slate-900">${fmtUsd(totalCost)}</span></div>
            <div class="flex justify-between border-t border-slate-200 pt-1"><span class="font-extrabold text-emerald-700">Utilidad estimada (${marginPct}%):</span><span class="font-black text-emerald-700">${fmtUsd(profitUsd)}</span></div>
          </div>

          <div class="bg-white border border-slate-200 rounded-xl p-2.5">
            <p class="text-[10px] font-black uppercase text-slate-700 tracking-wide mb-1">Top Productos Vendidos</p>
            ${topProdRows}
          </div>

          <div class="pt-2 border-t border-slate-200 flex flex-col items-center gap-2">
            <div id="closing-qr-box" class="p-2.5 bg-white border-2 border-slate-300 rounded-2xl shadow-xs"></div>
            <p class="text-[9px] text-slate-500 text-center">QR de respaldo del Reporte Z • Documento interno de control</p>
            <div class="grid grid-cols-2 gap-4 w-full pt-3 text-[9px] text-slate-500 text-center">
              <div class="border-t border-slate-400 pt-1">Firma Cajero</div>
              <div class="border-t border-slate-400 pt-1">Firma Supervisor</div>
            </div>
          </div>
        </div>
      `;

      const methodSummaryLines = Object.keys(byMethod)
        .sort((a, b) => byMethod[b].usd - byMethod[a].usd)
        .map(k => {
          const info = byMethod[k];
          return `• ${k}: ${info.currency === 'BS' ? fmtBs(info.orig) + ' (' + fmtUsd(info.usd) + ')' : fmtUsd(info.usd)} [${info.count}]`;
        });

      lastReceiptShareText = [
        `REPORTE Z - CIERRE DE CAJA ${cierreNum}`,
        `${state.settings.bizName} (${state.settings.bizRif})`,
        `Cerrado: ${dateStr} | Tasa BCV: Bs. ${rateBs.toFixed(2)}`,
        `Responsable: ${state.profile.name} (${state.profile.shift})`,
        `Facturas: ${sales.length} | Promedio: ${fmtUsd(avgTicketUsd)}`,
        `--------------------------------`,
        `TOTAL CAJA: ${fmtUsd(totalUsd)} / ${fmtBs(totalBs)}`,
        `DIVISAS (USD): ${fmtUsd(usdTotalPaid)} (${usdPct}%)`,
        `BOLÍVARES (Bs.): ${fmtBs(bsTotalPaidOrig)} [${fmtUsd(bsTotalPaidUsdEq)} | ${bsPct}%]`,
        ...(creditUsd > 0 ? [`CRÉDITO/FIADO: ${fmtUsd(creditUsd)}`] : []),
        `EFECTIVO GAVETA USD: ${fmtUsd(cashUsdDrawer)}`,
        `EFECTIVO GAVETA BS: ${fmtBs(cashBsDrawer)}`,
        `IVA: ${fmtUsd(totalIvaUsd)} | UTILIDAD EST.: ${fmtUsd(profitUsd)} (${marginPct}%)`,
        `--------------------------------`,
        `DESGLOSE POR MÉTODO:`,
        ...methodSummaryLines
      ].join('\n');

      document.getElementById('modal-receipt').classList.replace('hidden', 'flex');
      renderQrInto('closing-qr-box', lastReceiptShareText);
      lucide.createIcons();
    }

    // =========================================================================
    // RENDER: PERFIL DE USUARIO Y AJUSTES
    // =========================================================================
    // =========================================================================
    // RENDER: VENTAS DEL AÑO
    // =========================================================================
    const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    function renderAnnual() {
      const sel = document.getElementById('annual-year-select');
      const currentYear = new Date().getFullYear();
      const years = [...new Set([currentYear, ...state.sales.map(s => new Date(s.date).getFullYear())])].sort((a, b) => b - a);
      const prevVal = Number(sel.value) || currentYear;
      sel.innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join('');
      sel.value = years.includes(prevVal) ? prevVal : currentYear;

      const selectedYear = Number(sel.value);
      const yearSales = state.sales.filter(s => new Date(s.date).getFullYear() === selectedYear);

      const totalUsd = yearSales.reduce((a, s) => a + s.totalUsd, 0);
      const totalBs = yearSales.reduce((a, s) => a + s.totalBs, 0);
      document.getElementById('annual-kpi-usd').textContent = fmtUsd(totalUsd);
      document.getElementById('annual-kpi-bs').textContent = fmtBs(totalBs);
      document.getElementById('annual-kpi-count').textContent = yearSales.length;

      const monthsData = Array.from({ length: 12 }, (_, idx) => ({
        name: MONTHS_ES[idx],
        count: 0,
        usd: 0,
        bs: 0
      }));
      for (const s of yearSales) {
        const m = new Date(s.date).getMonth();
        monthsData[m].count += 1;
        monthsData[m].usd += s.totalUsd;
        monthsData[m].bs += s.totalBs;
      }

      const tbody = document.getElementById('annual-months-body');
      tbody.innerHTML = monthsData.map((m, idx) => `
        <tr data-month-idx="${idx}" class="annual-month-row cursor-pointer hover:bg-blue-50/60 transition ${m.count > 0 ? 'font-medium text-slate-800' : 'text-slate-500'}">
          <td class="px-4 py-2.5 flex items-center gap-2">
            <span class="font-semibold">${m.name}</span>
            <span class="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-semibold">Ver calendario</span>
          </td>
          <td class="px-4 py-2.5 text-center">${m.count}</td>
          <td class="px-4 py-2.5 text-right font-bold ${m.usd > 0 ? 'text-blue-600' : ''}">${fmtUsd(m.usd)}</td>
          <td class="px-4 py-2.5 text-right">${fmtBs(m.bs)}</td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.annual-month-row').forEach(row => {
        row.addEventListener('click', () => {
          openAnnualMonthCalendar(selectedYear, Number(row.dataset.monthIdx));
        });
      });
    }

    function openAnnualMonthCalendar(year, monthIdx) {
      document.getElementById('annual-calendar-panel').classList.remove('hidden');
      document.getElementById('annual-day-panel').classList.add('hidden');
      document.getElementById('annual-cal-title').textContent = `${MONTHS_ES[monthIdx]} ${year}`;

      const firstDay = new Date(year, monthIdx, 1).getDay();
      const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

      const salesByDay = {};
      for (const s of state.sales) {
        const d = new Date(s.date);
        if (d.getFullYear() === year && d.getMonth() === monthIdx) {
          const day = d.getDate();
          if (!salesByDay[day]) salesByDay[day] = [];
          salesByDay[day].push(s);
        }
      }

      let cells = '';
      for (let i = 0; i < firstDay; i++) {
        cells += `<div class="p-2 rounded-xl bg-slate-50/50"></div>`;
      }
      for (let day = 1; day <= daysInMonth; day++) {
        const daySales = salesByDay[day] || [];
        const dayUsd = daySales.reduce((a, s) => a + s.totalUsd, 0);
        const hasSales = daySales.length > 0;
        cells += `
          <button data-cal-day="${day}" class="cal-day-btn p-2 rounded-xl border text-left transition flex flex-col justify-between min-h-[60px] ${
            hasSales
              ? 'border-blue-300 bg-blue-50 hover:bg-blue-100 text-slate-900'
              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-400'
          }">
            <span class="text-xs font-bold">${day}</span>
            ${hasSales
              ? `<div class="mt-1">
                   <div class="text-[10px] font-bold text-blue-700">${daySales.length} vta(s)</div>
                   <div class="text-[11px] font-extrabold text-slate-900">${fmtUsd(dayUsd)}</div>
                 </div>`
              : `<span class="text-[10px]">—</span>`}
          </button>
        `;
      }

      const grid = document.getElementById('annual-calendar-grid');
      grid.innerHTML = cells;
      grid.querySelectorAll('.cal-day-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          openAnnualDayDetails(year, monthIdx, Number(btn.dataset.calDay));
        });
      });
    }

    function openAnnualDayDetails(year, monthIdx, day) {
      const panel = document.getElementById('annual-day-panel');
      panel.classList.remove('hidden');
      document.getElementById('annual-day-title').textContent = `Detalle de Ventas — ${day} de ${MONTHS_ES[monthIdx]} de ${year}`;

      const daySales = state.sales.filter(s => {
        const d = new Date(s.date);
        return d.getFullYear() === year && d.getMonth() === monthIdx && d.getDate() === day;
      });

      const totalUsd = daySales.reduce((a, s) => a + s.totalUsd, 0);
      const totalBs = daySales.reduce((a, s) => a + s.totalBs, 0);
      document.getElementById('annual-day-summary').textContent = `${daySales.length} factura(s) • Total: ${fmtUsd(totalUsd)} (${fmtBs(totalBs)})`;

      const listEl = document.getElementById('annual-day-list');
      if (daySales.length === 0) {
        listEl.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">No se registraron ventas en este día.</div>`;
        return;
      }

      listEl.innerHTML = daySales.map(s => {
        const d = new Date(s.date);
        const timeStr = d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
        const itemsHtml = (s.items || []).map(i => `<span class="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[11px] mr-1 mb-1">${i.qty}x ${i.name}</span>`).join('');
        const payHtml = (s.payments || []).map(p => p.ref ? `${p.method} <span class="inline-block font-mono font-bold text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">Ref: ${p.ref}</span>` : `${p.method}`).join(', ');
        return `
          <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
            <div class="space-y-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-mono font-bold text-sm text-slate-900">#${s.number}</span>
                <span class="text-xs text-slate-500">${timeStr}</span>
                <span class="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">${s.cashier || 'Cajero'}</span>
                ${s.client && s.client.name !== 'Consumidor Final' ? `<span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">Cliente: ${s.client.name} (${s.client.doc})</span>` : ''}
                <span class="text-xs text-slate-500">(${payHtml})</span>
              </div>
              <div class="pt-1">${itemsHtml}</div>
            </div>
            <div class="text-left sm:text-right shrink-0 space-y-1">
              <div class="text-base font-extrabold text-blue-600">${fmtUsd(s.totalUsd)}</div>
              <div class="text-xs text-slate-500">${fmtBs(s.totalBs)}</div>
              <div class="flex items-center sm:justify-end gap-3">
                <button data-day-ticket="${s.id}" class="btn-day-ticket text-xs font-semibold text-sky-600 hover:text-sky-800">Ver Ticket</button>
                <button data-day-return="${s.id}" class="btn-day-return text-xs font-semibold text-rose-600 hover:text-rose-800">Devolver</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('.btn-day-ticket').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = state.sales.find(x => x.id === btn.dataset.dayTicket);
          if (s) openReceiptModal(s);
        });
      });

      listEl.querySelectorAll('.btn-day-return').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = state.sales.findIndex(x => x.id === btn.dataset.dayReturn);
          if (idx === -1) return;
          const sale = state.sales[idx];
          (sale.items || []).forEach(it => {
            const p = state.products.find(x => x.id === it.productId);
            if (p) p.stock += it.qty;
          });
          state.returns = state.returns || [];
          state.returns.unshift({
            id: 'RET-' + Date.now(),
            saleNumber: sale.number,
            date: new Date().toISOString(),
            clientName: sale.client ? sale.client.name : 'Consumidor Final',
            totalUsd: sale.totalUsd,
            totalBs: sale.totalBs,
            itemsCount: (sale.items || []).reduce((a, i) => a + i.qty, 0)
          });
          state.sales.splice(idx, 1);
          saveState();
          renderAnnual();
          openAnnualMonthCalendar(year, monthIdx);
          openAnnualDayDetails(year, monthIdx, day);
          showToast(`Devolución de factura #${sale.number} procesada`);
        });
      });
    }

    // =========================================================================
    // RENDER: TRANSACCIONES (BIOPAGO, CASHEA Y MÉTODOS)
    // =========================================================================
    const ALL_PAYMENT_METHODS = [
      'Biopago',
      'Cashea (Financiamiento)',
      'Pago Móvil',
      'Punto de Venta',
      'Efectivo USD',
      'Efectivo Bs.',
      'Zelle',
      'Binance / USDT'
    ];

    function updateCasheaCalc() {
      const total = Math.max(0, Number(document.getElementById('cashea-total').value) || 0);
      const pct = Number(document.getElementById('cashea-init-pct').value) || 40;
      const initAmt = total * (pct / 100);
      const quota = (total - initAmt) / 3;
      document.getElementById('cashea-init-amt').textContent = fmtUsd(initAmt);
      document.getElementById('cashea-quota-amt').textContent = fmtUsd(quota);
      document.getElementById('cashea-init-bs').textContent = fmtBs(toBs(initAmt));
    }

    function renderTransactions() {
      updateCasheaCalc();
      const totalsByMethod = {};
      (state.paymentMethods || []).forEach(pm => { totalsByMethod[pm.name] = { usd: 0, count: 0 }; });

      const allTx = [];
      for (const s of state.sales) {
        for (const p of s.payments) {
          if (!totalsByMethod[p.method]) totalsByMethod[p.method] = { usd: 0, count: 0 };
          totalsByMethod[p.method].usd += p.amountUsd;
          totalsByMethod[p.method].count += 1;
          allTx.push({
            number: s.number,
            date: s.date,
            method: p.method,
            currency: p.currency,
            amountOriginal: p.amountOriginal,
            amountUsd: p.amountUsd
          });
        }
      }

      document.getElementById('tx-methods-cards').innerHTML = Object.keys(totalsByMethod).map(m => {
        const info = totalsByMethod[m];
        const isHighlight = m === 'Biopago' || m.startsWith('Cashea');
        return `
          <div class="bg-white p-3.5 rounded-2xl border ${isHighlight ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200'} shadow-xs">
            <div class="flex items-center justify-between gap-1">
              <span class="text-xs font-bold ${isHighlight ? 'text-blue-700' : 'text-slate-700'}">${m}</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">${info.count} ops</span>
            </div>
            <p class="text-lg font-extrabold text-slate-900 mt-1">${fmtUsd(info.usd)}</p>
          </div>
        `;
      }).join('');

      const filter = document.getElementById('tx-filter-method').value;
      const filteredTx = filter === 'TODOS' ? allTx : allTx.filter(t => t.method === filter);
      const tbody = document.getElementById('tx-table-body');
      if (filteredTx.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="px-4 py-8 text-center text-slate-400 text-xs">No hay transacciones registradas para este filtro.</td></tr>`;
      } else {
        tbody.innerHTML = filteredTx.map(t => {
          const d = new Date(t.date);
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-2.5 font-mono font-bold text-slate-800">#${t.number}</td>
              <td class="px-4 py-2.5 text-xs text-slate-500">${d.toLocaleDateString('es-VE')} ${d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}</td>
              <td class="px-4 py-2.5 text-xs font-semibold text-slate-700">${t.method}</td>
              <td class="px-4 py-2.5 text-right text-xs text-slate-600">${t.currency === 'BS' ? fmtBs(t.amountOriginal) : fmtUsd(t.amountOriginal)}</td>
              <td class="px-4 py-2.5 text-right font-bold text-blue-600">${fmtUsd(t.amountUsd)}</td>
            </tr>
          `;
        }).join('');
      }
    }

    // =========================================================================
    // CALCULADORA INTEGRADA
    // =========================================================================
    let calcExpr = '';
    function updateCalcUI(resultStr = null) {
      document.getElementById('calc-expr').textContent = calcExpr;
      const disp = resultStr !== null ? resultStr : (calcExpr || '0');
      document.getElementById('calc-display').textContent = disp;
      const num = Number(disp);
      document.getElementById('calc-bs-preview').textContent = !isNaN(num) ? '= ' + fmtBs(toBs(num)) : '= Bs. 0.00';
    }

    function handleCalcKey(key) {
      if (key === 'C') {
        calcExpr = '';
        updateCalcUI('0');
        return;
      }
      if (key === 'DEL') {
        calcExpr = calcExpr.slice(0, -1);
        updateCalcUI();
        return;
      }
      if (key === '=') {
        try {
          if (!calcExpr) return;
          const sanitized = calcExpr.replace(/[^0-9+\-*/.%()]/g, '');
          const res = Function('"use strict";return (' + sanitized + ')')();
          const formatted = Number.isFinite(res) ? String(Number(res.toFixed(4))) : 'Error';
          calcExpr = formatted === 'Error' ? '' : formatted;
          updateCalcUI(formatted);
        } catch (e) {
          calcExpr = '';
          updateCalcUI('Error');
        }
        return;
      }
      if (key === '%') {
        try {
          const val = Number(calcExpr);
          if (!isNaN(val)) {
            calcExpr = String(val / 100);
            updateCalcUI();
          }
        } catch (e) {}
        return;
      }
      calcExpr += key;
      updateCalcUI();
    }

    function renderProfile() {
      if (typeof renderProfileBizLogoUI === 'function') renderProfileBizLogoUI();
      if (typeof renderTrialStatusCard === 'function') renderTrialStatusCard();
      const name = state.profile.name || 'Administrador';
      const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'US';
      document.getElementById('prof-avatar').textContent = initials;
      document.getElementById('prof-name').value = name;
      document.getElementById('prof-doc').value = state.profile.doc || '';
      document.getElementById('prof-role').value = state.profile.role || 'Cajero Principal';
      document.getElementById('prof-shift').value = state.profile.shift || 'Completo';
      const _profOwnerKey = String(state.activeWorkspaceOwner || (activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || '').toLowerCase();
      const _profUserObj = (state.users || []).find(u => String(u.username || '').toLowerCase() === _profOwnerKey);
      document.getElementById('prof-contact').value = state.profile.contact || (_profUserObj && _profUserObj.phone) || (state.settings && state.settings.bizPhone) || '';
      const roleSel = document.getElementById('prof-role');
      if (roleSel) {
        roleSel.disabled = !isAdminOrSupervisor();
      }
      const supCard = document.getElementById('supervisor-account-card');
      if (supCard) {
        const showSup = supervisorUnlocked || adminUnlocked;
        supCard.classList.toggle('hidden', !showSup);
        if (showSup) {
          const ownerKey = String(state.activeWorkspaceOwner || (activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || 'ctkcobros').trim().toLowerCase();
          const isMaster = ownerKey === 'ctkcobros';
          const wsSup = (state.userWorkspaces && state.userWorkspaces[ownerKey] && state.userWorkspaces[ownerKey].supervisor) || null;
          const sup = isMaster ? (state.supervisorAuth || wsSup || {}) : (wsSup || {});
          if (document.getElementById('sup-det-name')) document.getElementById('sup-det-name').value = sup.name || (isMaster ? 'Supervisor / Coordinador' : '');
          document.getElementById('sup-det-user').value = sup.username || (isMaster ? 'Srt01' : '');
          document.getElementById('sup-det-email').value = sup.email || (isMaster ? 'ctkcobros.aplicacion@gmail.com' : '');
          document.getElementById('sup-det-pass').value = '';
        }
      }
    }

    function renderReturns() {
      const q = (document.getElementById('returns-search').value || '').trim().toLowerCase();
      const salesFiltered = (state.sales || []).filter(s => {
        if (!q) return true;
        return s.number.toLowerCase().includes(q) || (s.client && s.client.name.toLowerCase().includes(q));
      });

      const salesList = document.getElementById('returns-sales-list');
      if (salesFiltered.length === 0) {
        salesList.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">No hay facturas para devolver.</div>`;
      } else {
        salesList.innerHTML = salesFiltered.map(s => {
          const d = new Date(s.date);
          return `
            <div class="p-3.5 flex items-center justify-between gap-2 hover:bg-slate-50">
              <div>
                <p class="font-mono font-bold text-sm text-slate-800">#${s.number} <span class="text-xs font-sans font-normal text-slate-500">• ${d.toLocaleDateString('es-VE')}</span></p>
                <p class="text-xs text-slate-600">${s.client ? s.client.name : 'Consumidor Final'} • ${fmtUsd(s.totalUsd)} (${fmtBs(s.totalBs)})</p>
              </div>
              ${isAdminOrSupervisor() ? `<button data-return-sale="${s.id}" class="btn-process-return px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shrink-0">Devolver</button>` : `<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-bold shrink-0">🔒 Solo Supervisor / Admin</span>`}
            </div>
          `;
        }).join('');

        salesList.querySelectorAll('.btn-process-return').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!isAdminOrSupervisor()) {
              showToast('Solo el Supervisor o Administrador puede anular o devolver ventas.', 'warn');
              return;
            }
            const idx = state.sales.findIndex(x => x.id === btn.dataset.returnSale);
            if (idx === -1) return;
            const sale = state.sales[idx];
            (sale.items || []).forEach(it => {
              const p = state.products.find(x => x.id === it.productId);
              if (p) p.stock += it.qty;
            });
            state.returns = state.returns || [];
            state.returns.unshift({
              id: 'RET-' + Date.now(),
              saleNumber: sale.number,
              date: new Date().toISOString(),
              clientName: sale.client ? sale.client.name : 'Consumidor Final',
              totalUsd: sale.totalUsd,
              totalBs: sale.totalBs,
              itemsCount: (sale.items || []).reduce((a, i) => a + i.qty, 0)
            });
            state.sales.splice(idx, 1);
            saveState();
            renderReturns();
            showToast(`Devolución de factura #${sale.number} procesada y stock restaurado`);
          });
        });
      }

      const retList = document.getElementById('returns-history-list');
      const rets = state.returns || [];
      if (rets.length === 0) {
        retList.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">Aún no se han procesado devoluciones.</div>`;
      } else {
        retList.innerHTML = rets.map(r => {
          const d = new Date(r.date);
          return `
            <div class="p-3.5 flex items-center justify-between gap-2">
              <div>
                <p class="font-mono font-bold text-xs text-rose-700">DEVOLUCIÓN FACTURA #${r.saleNumber}</p>
                <p class="text-xs text-slate-600">${r.clientName} • ${r.itemsCount} art. • ${d.toLocaleDateString('es-VE')} ${d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div class="text-right">
                <p class="font-bold text-xs text-slate-900">${fmtUsd(r.totalUsd)}</p>
                <p class="text-[11px] text-slate-500">${fmtBs(r.totalBs)}</p>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    const DAYS_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    let accTableFilter = 'ALL';

    function setAccountingFormMode(mode) {
      const sel = document.getElementById('acc-type');
      const btnOut = document.getElementById('btn-acc-mode-out');
      const btnIn = document.getElementById('btn-acc-mode-in');
      const btnSubmit = document.getElementById('btn-acc-submit');
      const quickCats = document.getElementById('acc-quick-cats');
      const catSel = document.getElementById('acc-category');
      if (sel) sel.value = mode;
      const isOut = mode === 'OUT';
      if (btnOut) {
        btnOut.className = isOut
          ? 'px-3.5 py-2 rounded-lg text-xs font-extrabold transition bg-rose-600 text-white shadow-xs'
          : 'px-3.5 py-2 rounded-lg text-xs font-extrabold transition text-slate-600 hover:text-rose-700';
      }
      if (btnIn) {
        btnIn.className = !isOut
          ? 'px-3.5 py-2 rounded-lg text-xs font-extrabold transition bg-emerald-600 text-white shadow-xs'
          : 'px-3.5 py-2 rounded-lg text-xs font-extrabold transition text-slate-600 hover:text-emerald-700';
      }
      if (btnSubmit) {
        btnSubmit.textContent = isOut ? 'Guardar Gasto en el Libro' : 'Guardar Ingreso en el Libro';
        btnSubmit.className = isOut
          ? 'w-full px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold rounded-xl shadow-xs transition'
          : 'w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-xs transition';
      }
      if (quickCats) quickCats.classList.toggle('hidden', !isOut);
      if (catSel) {
        const cur = catSel.value;
        const inCats = ['Aporte / Capital', 'Cobro pendiente / Abono', 'Otro ingreso'];
        if (!isOut && !inCats.includes(cur)) catSel.value = 'Aporte / Capital';
        if (isOut && inCats.includes(cur)) catSel.value = 'Arriendo / Alquiler del local';
      }
    }

    function updateAccBsPreview() {
      const inp = document.getElementById('acc-amount-usd');
      const prev = document.getElementById('acc-amount-bs-preview');
      if (!inp || !prev) return;
      const val = Number(inp.value) || 0;
      prev.textContent = `≈ ${fmtBs(toBs(val))} (tasa BCV)`;
    }

    function renderAccounting() {
      if (typeof window.renderAccountingBreakdown === 'function') setTimeout(window.renderAccountingBreakdown, 0);
      const monthInp = document.getElementById('acc-month-filter');
      if (!monthInp.value) {
        const now = new Date();
        monthInp.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      }
      const dateInp = document.getElementById('acc-date');
      if (!dateInp.value) {
        dateInp.value = new Date().toISOString().slice(0, 10);
      }
      updateAccBsPreview();

      const [yr, mo] = monthInp.value.split('-').map(Number);
      const monthSales = (state.sales || []).filter(s => {
        const d = new Date(s.date);
        return d.getFullYear() === yr && (d.getMonth() + 1) === mo;
      });
      const monthManual = (state.accounting || []).filter(a => {
        const parts = (a.date || '').split('-').map(Number);
        return parts[0] === yr && parts[1] === mo;
      });

      const salesUsd = monthSales.reduce((acc, s) => acc + (Number(s.totalUsd) || 0), 0);
      const manualInUsd = monthManual.filter(a => a.type === 'IN').reduce((acc, a) => acc + (Number(a.amountUsd) || 0), 0);
      const totalInUsd = salesUsd + manualInUsd;
      const totalOutUsd = monthManual.filter(a => a.type === 'OUT').reduce((acc, a) => acc + (Number(a.amountUsd) || 0), 0);
      const netUsd = totalInUsd - totalOutUsd;
      const marginPct = totalInUsd > 0 ? Math.round((netUsd / totalInUsd) * 100) : 0;

      document.getElementById('acc-kpi-sales').textContent = fmtUsd(salesUsd);
      document.getElementById('acc-kpi-sales-bs').textContent = fmtBs(toBs(salesUsd));
      document.getElementById('acc-kpi-in').textContent = fmtUsd(totalInUsd);
      document.getElementById('acc-kpi-in-bs').textContent = fmtBs(toBs(totalInUsd));
      document.getElementById('acc-kpi-out').textContent = fmtUsd(totalOutUsd);
      document.getElementById('acc-kpi-out-bs').textContent = fmtBs(toBs(totalOutUsd));
      document.getElementById('acc-kpi-net').textContent = fmtUsd(netUsd);
      document.getElementById('acc-kpi-net-bs').textContent = fmtBs(toBs(netUsd));

      // Color dinámico del KPI Neto y banner de salud del mes
      const netCard = document.getElementById('acc-kpi-net-card');
      const banner = document.getElementById('acc-health-banner');
      const bannerText = document.getElementById('acc-health-text');
      const bannerMargin = document.getElementById('acc-health-margin');
      if (netCard) {
        netCard.className = netUsd > 0
          ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl border border-emerald-500 shadow-sm relative overflow-hidden'
          : (netUsd < 0
            ? 'bg-gradient-to-br from-rose-600 to-red-700 text-white p-4 rounded-2xl border border-rose-500 shadow-sm relative overflow-hidden'
            : 'bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden');
      }
      if (banner && bannerText && bannerMargin) {
        if (totalInUsd === 0 && totalOutUsd === 0) {
          banner.className = 'p-3.5 rounded-2xl border bg-slate-50 border-slate-200 text-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs font-medium';
          bannerText.innerHTML = '📘 <b>Sin movimientos este mes todavía.</b> Al cobrar en caja o anotar gastos verás aquí tu ganancia real.';
          bannerMargin.textContent = 'Margen: 0%';
        } else if (netUsd > 0) {
          banner.className = 'p-3.5 rounded-2xl border bg-emerald-50 border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-2 text-xs font-medium';
          bannerText.innerHTML = `✅ <b>Vas en positivo:</b> este mes te han quedado <b>${fmtUsd(netUsd)}</b> (${fmtBs(toBs(netUsd))}) libres después de gastos.`;
          bannerMargin.textContent = `Margen libre: ${marginPct}%`;
        } else if (netUsd < 0) {
          banner.className = 'p-3.5 rounded-2xl border bg-rose-50 border-rose-200 text-rose-900 flex flex-wrap items-center justify-between gap-2 text-xs font-medium';
          bannerText.innerHTML = `⚠️ <b>Atención:</b> tus gastos superan tus entradas por <b>${fmtUsd(Math.abs(netUsd))}</b> (${fmtBs(toBs(Math.abs(netUsd)))}) este mes.`;
          bannerMargin.textContent = `Balance: ${marginPct}%`;
        } else {
          banner.className = 'p-3.5 rounded-2xl border bg-amber-50 border-amber-200 text-amber-900 flex flex-wrap items-center justify-between gap-2 text-xs font-medium';
          bannerText.innerHTML = '⚖️ <b>En equilibrio:</b> lo que entró y lo que salió este mes está exactamente igual.';
          bannerMargin.textContent = 'Margen: 0%';
        }
      }

      // Resumen visual de gastos por categoría (OUT)
      const summaryBody = document.getElementById('acc-cat-summary-body');
      if (summaryBody) {
        const expByCat = {};
        monthManual.filter(a => a.type === 'OUT').forEach(a => {
          const k = a.category || 'Otros gastos operativos';
          expByCat[k] = (expByCat[k] || 0) + (Number(a.amountUsd) || 0);
        });
        const entries = Object.entries(expByCat).sort((a, b) => b[1] - a[1]);
        if (!entries.length) {
          summaryBody.innerHTML = `<p class="text-xs text-slate-400 py-4 text-center">No hay gastos registrados en este mes todavía.</p>`;
        } else {
          summaryBody.innerHTML = entries.map(([cat, sum]) => {
            const pct = totalOutUsd > 0 ? Math.round((sum / totalOutUsd) * 100) : 0;
            return `<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-slate-700 truncate">${cat}</span>
                <span class="font-extrabold text-rose-600 whitespace-nowrap">${fmtUsd(sum)} <span class="text-[10px] font-semibold text-slate-500">(${pct}%)</span></span>
              </div>
              <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-rose-500 to-orange-400 rounded-full" style="width:${pct}%"></div>
              </div>
              <p class="text-[10px] text-slate-500">${fmtBs(toBs(sum))}</p>
            </div>`;
          }).join('');
        }
      }

      // Resumen por método de pago (manuales del mes)
      const methodBody = document.getElementById('acc-method-summary-body');
      if (methodBody) {
        const byMethod = {};
        monthManual.forEach(a => {
          const m = a.paymentMethod || 'Sin especificar';
          if (!byMethod[m]) byMethod[m] = { inUsd: 0, outUsd: 0 };
          if (a.type === 'IN') byMethod[m].inUsd += Number(a.amountUsd) || 0;
          else byMethod[m].outUsd += Number(a.amountUsd) || 0;
        });
        const mEntries = Object.entries(byMethod).sort((a, b) => (b[1].inUsd + b[1].outUsd) - (a[1].inUsd + a[1].outUsd));
        if (!mEntries.length) {
          methodBody.innerHTML = `<p class="text-xs text-slate-400 py-4 text-center">Registra un gasto o entrada extra para ver el desglose por método.</p>`;
        } else {
          methodBody.innerHTML = mEntries.map(([m, vals]) => `
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <span class="font-bold text-slate-700">${m}</span>
              <div class="flex items-center gap-3 text-[11px] font-bold">
                <span class="text-emerald-600">+${fmtUsd(vals.inUsd)}</span>
                <span class="text-rose-600">−${fmtUsd(vals.outUsd)}</span>
              </div>
            </div>
          `).join('');
        }
      }

      // Actualizar estilos de los botones de filtro
      document.querySelectorAll('.acc-filter-pill').forEach(btn => {
        const active = btn.dataset.accFilter === accTableFilter;
        btn.className = active
          ? 'acc-filter-pill px-2.5 py-1 rounded-lg bg-slate-900 text-white'
          : 'acc-filter-pill px-2.5 py-1 rounded-lg text-slate-600 hover:bg-white';
      });

      const searchQ = (document.getElementById('acc-search')?.value || '').trim().toLowerCase();

      // Combinar ventas + movimientos manuales
      let rows = [
        ...monthSales.map(s => {
          const d = new Date(s.date);
          const text = `Venta Factura #${s.number} (${s.client ? s.client.name : 'Consumidor Final'})`;
          return {
            sortKey: d.getTime(),
            dayLabel: `${DAYS_ES[d.getDay()]} ${d.toLocaleDateString('es-VE')} • ${d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}`,
            type: 'IN',
            source: 'VENTA',
            rawSearch: text.toLowerCase(),
            desc: `<span class="inline-block mr-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">Venta POS</span>${text}`,
            amountUsd: Number(s.totalUsd) || 0,
            id: s.id
          };
        }),
        ...monthManual.map(a => {
          const d = new Date(a.date + 'T12:00:00');
          const catBadge = a.category ? `<span class="inline-block mr-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${a.type === 'IN' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}">${a.category}</span>` : '';
          const metaParts = [];
          if (a.paymentMethod) metaParts.push(a.paymentMethod);
          if (a.ref) metaParts.push(`Ref: ${a.ref}`);
          const metaHtml = metaParts.length ? `<div class="text-[10px] text-slate-400 mt-0.5">${metaParts.join(' • ')}</div>` : '';
          return {
            sortKey: new Date(a.createdAt || a.date).getTime(),
            dayLabel: `${DAYS_ES[d.getDay()]} ${d.toLocaleDateString('es-VE')}`,
            type: a.type,
            source: 'MANUAL',
            rawSearch: `${a.category || ''} ${a.desc || ''} ${a.paymentMethod || ''} ${a.ref || ''}`.toLowerCase(),
            desc: `${catBadge}${a.desc}${metaHtml}`,
            amountUsd: Number(a.amountUsd) || 0,
            id: a.id
          };
        })
      ].sort((a, b) => b.sortKey - a.sortKey);

      if (accTableFilter === 'OUT') rows = rows.filter(r => r.type === 'OUT');
      else if (accTableFilter === 'IN') rows = rows.filter(r => r.type === 'IN' && r.source === 'MANUAL');
      else if (accTableFilter === 'VENTA') rows = rows.filter(r => r.source === 'VENTA');
      if (searchQ) rows = rows.filter(r => r.rawSearch.includes(searchQ));

      const tbody = document.getElementById('acc-table-body');
      if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-xs text-slate-400">No hay movimientos que coincidan con este filtro.</td></tr>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
      }

      tbody.innerHTML = rows.map(r => `
        <tr class="hover:bg-slate-50 transition">
          <td class="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap">${r.dayLabel}</td>
          <td class="px-4 py-3 whitespace-nowrap">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
              ${r.source === 'VENTA' ? 'Venta' : (r.type === 'IN' ? '+ Entrada' : '− Salida')}
            </span>
          </td>
          <td class="px-4 py-3 text-xs text-slate-800 font-medium">${r.desc}</td>
          <td class="px-4 py-3 text-right font-bold text-emerald-600 whitespace-nowrap">${r.type === 'IN' ? fmtUsd(r.amountUsd) : '—'}</td>
          <td class="px-4 py-3 text-right font-bold text-rose-600 whitespace-nowrap">${r.type === 'OUT' ? fmtUsd(r.amountUsd) : '—'}</td>
          <td class="px-4 py-3 text-right whitespace-nowrap">
            ${r.source === 'MANUAL' ? `<button data-del-acc="${r.id}" class="btn-del-acc text-xs font-semibold text-rose-600 hover:text-rose-800">Eliminar</button>` : '<span class="text-[10px] text-slate-400">Auto</span>'}
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.btn-del-acc').forEach(btn => {
        btn.addEventListener('click', () => {
          state.accounting = (state.accounting || []).filter(a => a.id !== btn.dataset.delAcc);
          saveState();
          renderAccounting();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
          showToast('Movimiento eliminado');
        });
      });
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function renderSettings() {
      if (typeof renderSupabaseSettingsUI === 'function') renderSupabaseSettingsUI();
      if (typeof renderTrialStatusCard === 'function') renderTrialStatusCard();
      if (typeof renderEmailJsAdminUI === 'function') renderEmailJsAdminUI();
      document.getElementById('cfg-biz-name').value = state.settings.bizName;
      document.getElementById('cfg-biz-rif').value = state.settings.bizRif;
      const _setOwnerKey = String(state.activeWorkspaceOwner || (activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || '').toLowerCase();
      const _setUserObj = (state.users || []).find(u => String(u.username || '').toLowerCase() === _setOwnerKey);
      const _setWsSup = (state.userWorkspaces && state.userWorkspaces[_setOwnerKey] && state.userWorkspaces[_setOwnerKey].supervisor) || {};
      const _cfgBizPhEl = document.getElementById('cfg-biz-phone');
      const _cfgSupPhEl = document.getElementById('cfg-sup-phone');
      if (_cfgBizPhEl) _cfgBizPhEl.value = state.settings.bizPhone || (_setUserObj && _setUserObj.phone) || '';
      if (_cfgSupPhEl) _cfgSupPhEl.value = (_setUserObj && _setUserObj.supervisor && _setUserObj.supervisor.phone) || _setWsSup.phone || '';
      document.getElementById('cfg-rate-bs').value = state.settings.rateBs;
      document.getElementById('cfg-iva-rate').value = state.settings.ivaRate;
      const usdPct = Number(state.settings.usdCashDiscountPct) || 0;
      const cfgUsdSel = document.getElementById('cfg-usd-discount-pct');
      const cfgUsdBadge = document.getElementById('cfg-usd-disc-badge');
      if (cfgUsdSel) cfgUsdSel.value = String(usdPct);
      if (cfgUsdBadge) {
        cfgUsdBadge.textContent = usdPct > 0 ? `${usdPct}% Activo` : '0% (Desactivado)';
        cfgUsdBadge.className = usdPct > 0
          ? 'px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700'
          : 'px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700';
      }
    }

    document.getElementById('btn-cfg-save-usd-disc')?.addEventListener('click', () => {
      state.settings.usdCashDiscountPct = Number(document.getElementById('cfg-usd-discount-pct')?.value) || 0;
      saveState();
      renderSettings();
      if (typeof renderAdmin === 'function') renderAdmin();
      if (typeof renderPOS === 'function') renderPOS();
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
      showToast(`Descuento automático en Efectivo USD: ${state.settings.usdCashDiscountPct}%`);
    });

    // =========================================================================
    // EVENT LISTENERS GLOBALES
    // =========================================================================
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('pos-search').addEventListener('input', renderPOS);
    document.getElementById('pos-search').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim().toLowerCase();
        if (!q) return;
        const exact = state.products.find(p => p.sku.toLowerCase() === q) ||
                      state.products.find(p => p.name.toLowerCase().includes(q));
        if (exact) {
          addToCart(exact.id);
          e.target.value = '';
          renderPOS();
        }
      }
    });

    document.getElementById('pos-currency-display').addEventListener('change', renderPOS);
    document.getElementById('toggle-iva').addEventListener('change', (e) => {
      state.settings.applyIva = e.target.checked;
      saveState();
      renderCart();
    });
    document.getElementById('cart-discount').addEventListener('input', (e) => {
      state.discountPct = Number(e.target.value) || 0;
      saveState();
      renderCart();
    });
    document.getElementById('btn-clear-cart').addEventListener('click', () => {
      state.cart = [];
      state.discountPct = 0;
      saveState();
      renderCart();
    });

    document.getElementById('btn-checkout').addEventListener('click', openPreCheckoutClientModal);
    document.getElementById('chk-pay-theme')?.addEventListener('change', (e) => {
      state.uiConfig = state.uiConfig || {};
      state.uiConfig.paymentTheme = e.target.value;
      saveState();
      applyPaymentTheme(e.target.value);
    });
    document.getElementById('btn-close-pre-client')?.addEventListener('click', () => {
      document.getElementById('modal-checkout-client').classList.replace('flex', 'hidden');
    });
    document.getElementById('pre-cli-select')?.addEventListener('change', (e) => {
      const idx = e.target.value;
      const c = idx !== '' ? (state.clients || [])[Number(idx)] : null;
      document.getElementById('pre-cli-name').value = c ? (c.name || '') : '';
      document.getElementById('pre-cli-doc').value = c ? (c.doc || '') : '';
      document.getElementById('pre-cli-phone').value = c ? (c.phone || '') : '';
    });
    document.getElementById('pre-cli-search')?.addEventListener('input', (e) => {
      renderPreCheckoutClientOptions(e.target.value);
      const dupEl = document.getElementById('pre-cli-dup-alert');
      if (dupEl) dupEl.classList.add('hidden');
    });
    document.getElementById('btn-pre-cli-save')?.addEventListener('click', () => {
      const name = document.getElementById('pre-cli-name').value.trim();
      const doc = document.getElementById('pre-cli-doc').value.trim();
      const phone = document.getElementById('pre-cli-phone').value.trim();
      const dupEl = document.getElementById('pre-cli-dup-alert');
      if (!name && !doc && !phone) {
        showToast('Ingresa los datos del cliente o presiona Siguiente', 'warn');
        return;
      }
      state.clients = state.clients || [];
      const existing = findDuplicateClient(name, doc, phone);
      if (existing) {
        document.getElementById('pre-cli-name').value = existing.name || '';
        document.getElementById('pre-cli-doc').value = existing.doc || '';
        document.getElementById('pre-cli-phone').value = existing.phone || '';
        if (dupEl) {
          dupEl.textContent = `El cliente ya está registrado (${existing.name}${existing.doc ? ' • ' + existing.doc : ''}${existing.phone ? ' • ' + existing.phone : ''}). No se duplicará; presiona "Siguiente" para continuar con el cobro.`;
          dupEl.classList.remove('hidden');
        }
        showToast('El cliente ya está registrado. Presiona Siguiente.', 'warn');
        return;
      }
      if (!name) {
        showToast('Ingresa el nombre del cliente para registrarlo', 'warn');
        return;
      }
      if (dupEl) dupEl.classList.add('hidden');
      state.clients.push({ name, doc, phone });
      saveState();
      if (typeof forcePushActiveWorkspaceToSupabase === 'function') { forcePushActiveWorkspaceToSupabase().catch(() => {}); } else if (typeof syncWithSupabaseCloud === 'function') { try { syncWithSupabaseCloud(true); } catch (_) {} }
      document.getElementById('modal-checkout-client').classList.replace('flex', 'hidden');
      openCheckoutModal({ name, doc, phone });
      showToast('Cliente nuevo guardado para la compra');
    });
    document.getElementById('btn-pre-cli-next')?.addEventListener('click', () => {
      const name = document.getElementById('pre-cli-name').value.trim();
      const doc = document.getElementById('pre-cli-doc').value.trim();
      const phone = document.getElementById('pre-cli-phone').value.trim();
      if (name) {
        state.clients = state.clients || [];
        if (!findDuplicateClient(name, doc, phone)) {
          state.clients.push({ name, doc, phone });
          saveState();
          if (typeof forcePushActiveWorkspaceToSupabase === 'function') { forcePushActiveWorkspaceToSupabase().catch(() => {}); } else if (typeof syncWithSupabaseCloud === 'function') { try { syncWithSupabaseCloud(true); } catch (_) {} }
        }
      }
      document.getElementById('modal-checkout-client').classList.replace('flex', 'hidden');
      openCheckoutModal(name ? { name, doc, phone } : null);
    });
    document.getElementById('btn-close-checkout').addEventListener('click', () => {
      document.getElementById('modal-checkout').classList.replace('flex', 'hidden');
    });


    function updateCheckoutCasheaBox() {
      updateCheckoutPmRefBox();
      const method = document.getElementById('chk-method').value;
      const box = document.getElementById('chk-cashea-box');
      if (method !== 'Cashea (Financiamiento)') {
        box.classList.add('hidden');
        return;
      }
      box.classList.remove('hidden');
      const totals = getCartTotals();
      const pct = Number(document.getElementById('chk-cashea-level').value);
      const initUsd = totals.totalUsd * (pct / 100);
      const finUsd = Math.max(0, totals.totalUsd - initUsd);
      const quotaUsd = finUsd / 3;
      document.getElementById('chk-cashea-init').textContent = `${fmtUsd(initUsd)} (${fmtBs(toBs(initUsd))})`;
      document.getElementById('chk-cashea-fin').textContent = `${fmtUsd(finUsd)} (${fmtUsd(quotaUsd)} c/u)`;
    }

    document.getElementById('chk-method').addEventListener('change', (e) => {
      refreshCheckoutTotalsDisplay(true);
      renderCheckoutPayments();
      updateCheckoutCasheaBox();
    });

    document.getElementById('chk-cashea-level').addEventListener('change', updateCheckoutCasheaBox);

    document.getElementById('btn-apply-cashea-fin').addEventListener('click', () => {
      const totals = getCartTotals();
      const pct = Number(document.getElementById('chk-cashea-level').value);
      const initUsd = totals.totalUsd * (pct / 100);
      const finUsd = Math.max(0, totals.totalUsd - initUsd);
      if (finUsd > 0.009) {
        checkoutPayments.push({
          method: `Cashea (Financiamiento ${100 - pct}%)`,
          currency: 'USD',
          amountOriginal: finUsd,
          amountUsd: finUsd
        });
      }
      renderCheckoutPayments();
      document.getElementById('chk-method').value = 'Pago Móvil';
      document.getElementById('chk-amount').value = toBs(initUsd).toFixed(2);
      updateCheckoutCasheaBox();
      showToast(`Inicial Cashea (${pct}%): ${fmtUsd(initUsd)}`);
    });
    document.getElementById('btn-add-payment').addEventListener('click', addPaymentToCheckout);
    document.getElementById('btn-confirm-sale').addEventListener('click', finalizeSale);

    // Quick rate modal
    document.getElementById('btn-quick-rate').addEventListener('click', () => {
      document.getElementById('quick-rate-input').value = state.settings.rateBs;
      document.getElementById('modal-rate').classList.replace('hidden', 'flex');
    });
    document.getElementById('btn-cancel-rate').addEventListener('click', () => {
      document.getElementById('modal-rate').classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-apply-rate').addEventListener('click', () => {
      const val = Number(document.getElementById('quick-rate-input').value);
      if (val > 0) {
        state.settings.rateBs = val;
        saveState();
        document.getElementById('modal-rate').classList.replace('flex', 'hidden');
        switchTab(activeTab);
        showToast(`Tasa actualizada a ${val.toFixed(2)} Bs./$`);
      }
    });

    // Inventory events
    document.getElementById('inv-search').addEventListener('input', renderInventory);
    document.getElementById('inv-cat-select').addEventListener('change', (e) => {
      invCategory = e.target.value;
      renderInventory();
    });
    document.getElementById('btn-inv-list').addEventListener('click', () => { invViewMode = 'list'; renderInventory(); });
    document.getElementById('btn-inv-grid').addEventListener('click', () => { invViewMode = 'grid'; renderInventory(); });
    document.getElementById('btn-admin-restore-menu').addEventListener('click', () => {
      state.uiConfig.menuItems = structuredClone(DEFAULT_STATE.uiConfig.menuItems);
      saveState();
      renderDrawerMenu();
      renderAdmin();
      showToast('Menú base restaurado');
    });
    document.getElementById('inv-filter-low').addEventListener('change', renderInventory);
    document.getElementById('btn-inv-add-cat')?.addEventListener('click', () => {
      if (!isAdminOrSupervisor()) {
        showToast('Solo el Supervisor y el Administrador pueden agregar categorías');
        return;
      }
      const inp = document.getElementById('inv-new-cat-name');
      const name = (inp?.value || '').trim();
      if (!name) {
        showToast('Escribe el nombre de la nueva categoría');
        inp?.focus();
        return;
      }
      state.categories = Array.isArray(state.categories) ? state.categories : [];
      const exists = state.categories.some(c => String(c).trim().toLowerCase() === name.toLowerCase());
      if (exists) {
        showToast('Esa categoría ya existe');
        return;
      }
      state.categories.push(name);
      if (inp) inp.value = '';
      saveState();
      if (typeof renderInventory === 'function') renderInventory();
      if (typeof renderPOS === 'function') renderPOS();
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
      showToast(`Categoría "${name}" agregada`);
    });
    document.getElementById('btn-new-product').addEventListener('click', () => openProductModal(null));
    document.getElementById('btn-close-product').addEventListener('click', () => {
      document.getElementById('modal-product').classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-cancel-product').addEventListener('click', () => {
      document.getElementById('modal-product').classList.replace('flex', 'hidden');
    });
    document.getElementById('form-product').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('prod-id').value;
      const payload = {
        sku: document.getElementById('prod-sku').value.trim(),
        category: document.getElementById('prod-cat').value.trim(),
        name: document.getElementById('prod-name').value.trim(),
        brand: (document.getElementById('prod-brand')?.value || '').trim(),
        model: (document.getElementById('prod-model')?.value || '').trim(),
        costUsd: Number(document.getElementById('prod-cost').value),
        priceUsd: Number(document.getElementById('prod-price').value),
        stock: Number(document.getElementById('prod-stock').value),
        minStock: Number(document.getElementById('prod-min').value),
        unitType: document.getElementById('prod-unit-bulk')?.checked ? 'bulk' : 'unit'
      };
      if (id) {
        const idx = state.products.findIndex(p => p.id === id);
        if (idx !== -1) state.products[idx] = { ...state.products[idx], ...payload };
        showToast('Producto actualizado');
      } else {
        state.products.unshift({ id: 'p-' + Date.now(), ...payload });
        showToast('Producto agregado al inventario');
      }
      saveState();
      document.getElementById('modal-product').classList.replace('flex', 'hidden');
      renderInventory();
    });

    // Receipt modal
    document.getElementById('btn-print-receipt').addEventListener('click', () => window.print());
    document.getElementById('btn-close-receipt').addEventListener('click', () => {
      document.getElementById('modal-receipt').classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-close-receipt-bottom').addEventListener('click', () => {
      document.getElementById('modal-receipt').classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-share-receipt').addEventListener('click', async () => {
      if (!lastReceiptShareText) {
        showToast('No hay factura cargada para compartir', 'warn');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(lastReceiptShareText); } catch (e) {}
      }
      const waUrl = 'https://wa.me/?text=' + encodeURIComponent(lastReceiptShareText);
      const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!win && navigator.share) {
        try {
          await navigator.share({ title: state.settings.bizName + ' — Comprobante', text: lastReceiptShareText });
          return;
        } catch (e) {}
      }
      showToast('Abriendo factura ordenada en WhatsApp');
    });
    document.getElementById('btn-pub-close').addEventListener('click', () => {
      document.getElementById('public-ticket-viewer').classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-pub-share').addEventListener('click', async () => {
      if (navigator.share) {
        try { await navigator.share({ title: 'Factura Digital', url: window.location.href }); return; } catch (e) {}
      }
      if (navigator.clipboard) {
        try { await navigator.clipboard.writeText(window.location.href); showToast('Enlace de factura copiado'); } catch (e) {}
      }
    });

    // Export CSV
    document.getElementById('btn-export-sales').addEventListener('click', () => {
      if (state.sales.length === 0) {
        showToast('No hay ventas para exportar', 'warn');
        return;
      }
      const rows = [['Numero', 'Fecha', 'Tasa_Bs', 'Subtotal_USD', 'IVA_USD', 'Total_USD', 'Total_Bs']];
      state.sales.forEach(s => {
        rows.push([s.number, s.date, s.rateBs, s.subtotalUsd.toFixed(2), s.ivaUsd.toFixed(2), s.totalUsd.toFixed(2), s.totalBs.toFixed(2)]);
      });
      const csv = rows.map(r => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ventas_simplypos.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    // Cierre & Profile
    document.getElementById('btn-generate-cierre').addEventListener('click', () => {
      if (isCashRegisterLocked()) {
        showToast('La caja ya está cerrada y bloqueada. Solo el Supervisor puede reactivarla.', 'warn');
        return;
      }
      document.getElementById('cierre-auth-pass').value = '';
      document.getElementById('cierre-auth-err').classList.add('hidden');
      document.getElementById('modal-cierre-auth').classList.replace('hidden', 'flex');
      setTimeout(() => document.getElementById('cierre-auth-pass').focus(), 100);
    });


    // v10.7.4: Reactivar Caja de Cobro (solo Supervisor o Administrador)
    document.getElementById('btn-reopen-cash-supervisor')?.addEventListener('click', () => {
      const errEl = document.getElementById('reopen-cash-sup-err');
      const passInp = document.getElementById('reopen-cash-sup-pass');
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
      if (passInp) passInp.value = '';
      document.getElementById('modal-reopen-cash-supervisor')?.classList.replace('hidden', 'flex');
      setTimeout(() => passInp?.focus(), 100);
    });
    document.getElementById('btn-reopen-cash-cancel')?.addEventListener('click', () => {
      document.getElementById('modal-reopen-cash-supervisor')?.classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-reopen-cash-confirm')?.addEventListener('click', () => {
      const errEl = document.getElementById('reopen-cash-sup-err');
      const entered = String(document.getElementById('reopen-cash-sup-pass')?.value || '').trim();
      const supAuth = state.supervisorAuth || {};
      const admAuth = state.adminAuth || {};
      const curOwner = String((activeSessionUser && activeSessionUser.ownerKey) || state.activeWorkspaceOwner || '').toLowerCase();
      const ownerObj = (state.users || []).find(u => u && String(u.username || '').toLowerCase() === curOwner);
      const validSup = !!(
        entered && (
          (supAuth.password && String(supAuth.password).trim() === entered) ||
          (admAuth.password && String(admAuth.password).trim() === entered) ||
          (ownerObj && ownerObj.supervisorPassword && String(ownerObj.supervisorPassword).trim() === entered) ||
          (ownerObj && ownerObj.supervisorPass && String(ownerObj.supervisorPass).trim() === entered) ||
          (state.users || []).some(u => u && String(u.role || '').toLowerCase() === 'supervisor' && String(u.password || '').trim() === entered)
        )
      );
      if (!validSup) {
        if (errEl) { errEl.textContent = 'Contraseña de Supervisor incorrecta.'; errEl.classList.remove('hidden'); }
        return;
      }
      state.cashRegisterLocked = false;
      state.cashRegisterReopenedAt = new Date().toISOString();
      state.cashRegisterReopenedBy = 'Supervisor';
      state.lastClosingSnapshotLocked = false;
      saveState();
      updateCashRegisterLockUI();
      try { if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false); } catch (_) {}
      document.getElementById('modal-reopen-cash-supervisor')?.classList.replace('flex', 'hidden');
      showToast('Caja de cobro reactivada por el Supervisor', 'success');
    });

    document.getElementById('btn-close-cierre-auth').addEventListener('click', () => {
      document.getElementById('modal-cierre-auth').classList.replace('flex', 'hidden');
    });

    document.getElementById('form-cierre-auth').addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = document.getElementById('cierre-auth-pass').value.trim();
      const errEl = document.getElementById('cierre-auth-err');
      const expected = activeSessionUser ? activeSessionUser.password : state.auth.password;
      const valid = entered === expected || (state.users || []).some(u => u.password === entered);
      if (valid) {
        document.getElementById('modal-cierre-auth').classList.replace('flex', 'hidden');
        // BLOQUEO v10.7.4: cerrar SOLO la caja de cobro hasta que el Supervisor la reactive
        state.cashRegisterLocked = true;
        state.cashRegisterClosedAt = new Date().toISOString();
        state.cashRegisterClosedBy = (activeSessionUser && (activeSessionUser.name || activeSessionUser.username)) || (state.profile && state.profile.name) || 'Usuario';
        state.lastClosingSnapshotLocked = true;
        saveState();
        updateCashRegisterLockUI();
        try { if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false); } catch (_) {}
        openClosingInvoiceModal();
        showToast('Caja de cobro cerrada. Solo el Supervisor puede reactivarla.', 'warn');
      } else {
        errEl.textContent = 'Contraseña incorrecta. No autorizado para cerrar caja.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('btn-save-profile').addEventListener('click', () => {
      state.profile = {
        name: document.getElementById('prof-name').value.trim() || 'Administrador',
        doc: document.getElementById('prof-doc').value.trim() || 'V-00000000',
        role: document.getElementById('prof-role').value,
        shift: document.getElementById('prof-shift').value,
        contact: document.getElementById('prof-contact').value.trim()
      };
      saveState();
      renderProfile();
      showToast('Perfil de usuario guardado');
    });

    // Settings
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const bName = (document.getElementById('cfg-biz-name')?.value || '').trim();
      const bRif = (document.getElementById('cfg-biz-rif')?.value || '').trim().toUpperCase();
      const bPhone = (document.getElementById('cfg-biz-phone')?.value || '').trim();
      const sPhone = (document.getElementById('cfg-sup-phone')?.value || '').trim();
      const bRate = Math.max(0.01, Number(document.getElementById('cfg-rate-bs')?.value) || 936.35);
      const bIvaRaw = Number(document.getElementById('cfg-iva-rate')?.value);
      const bIva = Number.isFinite(bIvaRaw) ? Math.max(0, Math.min(100, bIvaRaw)) : (state.settings.ivaRate ?? 16);
      if (bName) state.settings.bizName = bName;
      if (bRif) state.settings.bizRif = bRif;
      state.settings.bizPhone = bPhone;
      state.settings.rateBs = bRate;
      state.settings.ivaRate = bIva;
      // Reflejar Nombre del Comercio y RIF aparte del nombre real del usuario en Admin
      try {
        const _ownerKey = String(state.activeWorkspaceOwner || (activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username)) || '').toLowerCase();
        const _uObj = (state.users || []).find(u => String(u.username || '').toLowerCase() === _ownerKey);
        if (_uObj) {
          if (bName) _uObj.bizName = bName;
          if (bRif) _uObj.bizRif = bRif;
          _uObj.phone = bPhone;
          if (_uObj.supervisor) _uObj.supervisor.phone = sPhone;
        }
        if (state.userWorkspaces && state.userWorkspaces[_ownerKey]) {
          state.userWorkspaces[_ownerKey].supervisor = state.userWorkspaces[_ownerKey].supervisor || {};
          state.userWorkspaces[_ownerKey].supervisor.phone = sPhone;
        }
        if (bPhone && state.profile) state.profile.contact = bPhone;
        state.businesses = Array.isArray(state.businesses) ? state.businesses : [];
        const _bMatch = state.businesses.find(b =>
          (b.ownerUsername && String(b.ownerUsername).toLowerCase() === _ownerKey) ||
          (_uObj && b.licenseKey && _uObj.licenseKey && b.licenseKey === _uObj.licenseKey) ||
          (b.name && String(b.name).toLowerCase() === _ownerKey)
        );
        if (_bMatch) {
          if (bName) { _bMatch.bizName = bName; _bMatch.name = bName; }
          if (bRif) { _bMatch.bizRif = bRif; _bMatch.info = bRif; }
          if (_uObj) {
            _bMatch.ownerUsername = _uObj.username;
            _bMatch.ownerName = _uObj.name || _uObj.username;
          }
        } else if (bName && _uObj) {
          state.businesses.unshift({
            id: 'BIZ-' + Date.now(),
            name: bName,
            bizName: bName,
            bizRif: bRif || '',
            info: bRif || 'Sin RIF',
            ownerUsername: _uObj.username,
            ownerName: _uObj.name || _uObj.username,
            licenseKey: _uObj.licenseKey || '',
            createdAt: new Date().toISOString().slice(0, 10),
            activatedAt: new Date().toISOString().slice(0, 10),
            status: 'Activa'
          });
        }
        if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase().catch(() => {});
      } catch (_) {}
      if (typeof syncLiveWorkspaceToStore === 'function') syncLiveWorkspaceToStore();
      saveState();
      renderHeader();
      showToast('Configuración del negocio, moneda e IVA guardada');
    });

    document.getElementById('returns-search').addEventListener('input', renderReturns);

    document.getElementById('acc-month-filter').addEventListener('change', renderAccounting);
    document.getElementById('btn-acc-this-month')?.addEventListener('click', () => {
      const now = new Date();
      document.getElementById('acc-month-filter').value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      renderAccounting();
    });
    document.getElementById('btn-acc-print')?.addEventListener('click', () => window.print());
    document.getElementById('btn-acc-mode-out')?.addEventListener('click', () => setAccountingFormMode('OUT'));
    document.getElementById('btn-acc-mode-in')?.addEventListener('click', () => setAccountingFormMode('IN'));
    document.getElementById('acc-amount-usd')?.addEventListener('input', updateAccBsPreview);
    document.getElementById('acc-search')?.addEventListener('input', renderAccounting);
    document.querySelectorAll('.acc-filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        accTableFilter = btn.dataset.accFilter || 'ALL';
        renderAccounting();
      });
    });
    document.querySelectorAll('.acc-qcat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setAccountingFormMode('OUT');
        const catSel = document.getElementById('acc-category');
        if (catSel && btn.dataset.qcat) catSel.value = btn.dataset.qcat;
        const descInp = document.getElementById('acc-desc');
        if (descInp) descInp.focus();
      });
    });
    document.getElementById('acc-type')?.addEventListener('change', (e) => {
      const catSel = document.getElementById('acc-category');
      if (!catSel) return;
      catSel.value = e.target.value === 'IN' ? 'Aporte / Capital' : 'Arriendo / Alquiler del local';
    });

    document.getElementById('form-acc-entry').addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('acc-type').value;
      const date = document.getElementById('acc-date').value;
      const category = document.getElementById('acc-category')?.value || (type === 'IN' ? 'Otro ingreso' : 'Otros gastos operativos');
      const paymentMethod = document.getElementById('acc-payment-method')?.value || '';
      const ref = (document.getElementById('acc-ref')?.value || '').trim();
      const desc = document.getElementById('acc-desc').value.trim();
      const amountUsd = Math.max(0.01, Number(document.getElementById('acc-amount-usd').value) || 0);
      if (!desc || !date) return;
      state.accounting = state.accounting || [];
      state.accounting.unshift({
        id: 'ACC-' + Date.now(),
        type,
        date,
        category,
        paymentMethod,
        ref,
        desc,
        amountUsd,
        createdAt: new Date().toISOString()
      });
      saveState();
      document.getElementById('acc-desc').value = '';
      if (document.getElementById('acc-ref')) document.getElementById('acc-ref').value = '';
      document.getElementById('acc-amount-usd').value = '';
      renderAccounting();
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
      showToast(type === 'IN' ? 'Entrada registrada en Libro' : `Gasto "${category}" registrado en Libro`);
    });

    document.getElementById('btn-acc-export-csv').addEventListener('click', () => {
      const rows = [['Fecha', 'Tipo', 'Categoria', 'Concepto', 'Metodo_Pago', 'Referencia', 'Entrada_USD', 'Salida_USD']];
      (state.sales || []).forEach(s => {
        rows.push([s.date, 'Entrada (Venta)', 'Ventas POS', `Factura #${s.number}`, 'POS', s.number || '', s.totalUsd.toFixed(2), '0.00']);
      });
      (state.accounting || []).forEach(a => {
        rows.push([a.date, a.type === 'IN' ? 'Entrada' : 'Salida', a.category || '', `"${String(a.desc || '').replace(/"/g, '""')}"`, a.paymentMethod || '', a.ref || '', a.type === 'IN' ? a.amountUsd.toFixed(2) : '0.00', a.type === 'OUT' ? a.amountUsd.toFixed(2) : '0.00']);
      });
      const csv = rows.map(r => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'libro_contabilidad_ctk.csv';
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('btn-backup-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'respaldo_simplypos.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      state = structuredClone(DEFAULT_STATE);
      saveState();
      renderSettings();
      showToast('Datos demo restaurados');
    });

    // Keyboard shortcut F2 for checkout
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F2' && activeTab === 'pos' && state.cart.length > 0) {
        e.preventDefault();
        openCheckoutModal();
      }
    });

    // Drawer & Shortcut Menu Actions
    document.getElementById('btn-open-drawer').addEventListener('click', openDrawer);
    if (document.getElementById('btn-home-open-menu')) document.getElementById('btn-home-open-menu').addEventListener('click', openDrawer);
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);



    // Annual & Transactions Listeners
    document.getElementById('annual-year-select').addEventListener('change', renderAnnual);
    document.getElementById('btn-close-cal').addEventListener('click', () => {
      document.getElementById('annual-calendar-panel').classList.add('hidden');
      document.getElementById('annual-day-panel').classList.add('hidden');
    });
    document.getElementById('tx-filter-method').addEventListener('change', renderTransactions);
    document.getElementById('cashea-total').addEventListener('input', updateCasheaCalc);
    document.getElementById('cashea-init-pct').addEventListener('change', updateCasheaCalc);

    // Calculator Listeners
    const openCalcModal = () => {
      closeDrawer();
      updateCalcUI();
      document.getElementById('modal-calc').classList.replace('hidden', 'flex');
      lucide.createIcons();
    };
    document.getElementById('btn-open-calc').addEventListener('click', openCalcModal);

    document.getElementById('btn-close-calc').addEventListener('click', () => {
      document.getElementById('modal-calc').classList.replace('flex', 'hidden');
    });
    document.querySelectorAll('.calc-btn').forEach(btn => {
      btn.addEventListener('click', () => handleCalcKey(btn.dataset.calc));
    });

    // View Switcher (Íconos / Lista) & Multi-Select Delete
    document.getElementById('btn-view-grid').addEventListener('click', () => {
      posViewMode = 'grid';
      renderPOS();
    });
    document.getElementById('btn-view-list').addEventListener('click', () => {
      posViewMode = 'list';
      renderPOS();
    });
    document.getElementById('btn-toggle-select').addEventListener('click', () => {
      selectMode = !selectMode;
      selectedProductIds.clear();
      renderPOS();
    });
    document.getElementById('btn-cancel-select').addEventListener('click', () => {
      selectMode = false;
      selectedProductIds.clear();
      renderPOS();
    });
    document.getElementById('btn-delete-selected').addEventListener('click', () => {
      if (selectedProductIds.size === 0) return;
      const count = selectedProductIds.size;
      state.products = state.products.filter(p => !selectedProductIds.has(p.id));
      state.cart = state.cart.filter(c => !selectedProductIds.has(c.productId));
      selectedProductIds.clear();
      selectMode = false;
      saveState();
      renderPOS();
      showToast(`${count} producto(s) eliminado(s)`);
    });

    // Barcode Scanner Modal
    function stopScanner() {
      if (scannerTimer) { clearInterval(scannerTimer); scannerTimer = null; }
      if (scannerStream) {
        scannerStream.getTracks().forEach(t => t.stop());
        scannerStream = null;
      }
      const vid = document.getElementById('scanner-video');
      vid.classList.add('hidden');
      vid.srcObject = null;
    }

    function processScannedCode(code) {
      const raw = (code || '').trim();
      const clean = raw.toLowerCase();
      if (!clean) return;

      const prod = state.products.find(p => (p.sku || '').toLowerCase() === clean) ||
                   state.products.find(p => (p.name || '').toLowerCase().includes(clean));

      const resBox = document.getElementById('scanner-result-box');
      const resSku = document.getElementById('scanner-res-sku');
      const resName = document.getElementById('scanner-res-name');
      const resMeta = document.getElementById('scanner-res-meta');
      if (resBox && resSku && resName && resMeta) {
        resBox.classList.remove('hidden');
        resSku.textContent = prod ? prod.sku : raw;
        resName.textContent = prod ? prod.name : 'Producto no registrado en inventario';
        resMeta.textContent = prod ? `${fmtUsd(prod.priceUsd)} • ${fmtBs(prod.priceUsd * state.settings.rateBs)} • Stock: ${prod.stock}` : 'Verifica el SKU o agrégalo en Productos';
        resMeta.className = prod ? 'text-[11px] font-semibold text-emerald-700' : 'text-[11px] font-semibold text-amber-600';
      }

      if (scannerTarget === 'product-sku') {
        stopScanner();
        document.getElementById('modal-scanner').classList.replace('flex', 'hidden');
        if (typeof autofillProductByBarcode === 'function') {
          autofillProductByBarcode(raw, { focusCost: true, showFeedback: true });
        } else {
          document.getElementById('prod-sku').value = raw;
          if (prod && !document.getElementById('prod-name').value.trim()) {
            document.getElementById('prod-name').value = prod.name;
          }
          updateProdScanInfo();
        }
        return;
      }

      if (scannerTarget === 'inventory-search') {
        document.getElementById('inv-search').value = raw;
        renderInventory();
        showToast(prod ? `Encontrado: [${prod.sku}] ${prod.name}` : `Buscando código: ${raw}`);
        stopScanner();
        document.getElementById('modal-scanner').classList.replace('flex', 'hidden');
        return;
      }

      if (prod) {
        addToCart(prod.id);
        showToast(`Agregado: [${prod.sku}] ${prod.name}`);
        stopScanner();
        setTimeout(() => {
          document.getElementById('modal-scanner').classList.replace('flex', 'hidden');
        }, 650);
      } else {
        showToast(`Código no encontrado: ${raw}`, 'warn');
      }
    }

    async function launchScanner(target) {
      scannerTarget = target;
      document.getElementById('modal-scanner').classList.replace('hidden', 'flex');
      const resBox = document.getElementById('scanner-result-box');
      if (resBox) resBox.classList.add('hidden');
      const inp = document.getElementById('scanner-manual-input');
      inp.value = '';
      setTimeout(() => inp.focus(), 100);
      const status = document.getElementById('scanner-status');
      const video = document.getElementById('scanner-video');

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          scannerStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          video.srcObject = scannerStream;
          video.classList.remove('hidden');
          status.textContent = '';
          if ('BarcodeDetector' in window) {
            const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128', 'qr_code', 'upc_a'] });
            scannerTimer = setInterval(async () => {
              try {
                const codes = await detector.detect(video);
                if (codes.length > 0) processScannedCode(codes[0].rawValue);
              } catch (e) {}
            }, 400);
          } else {
            status.textContent = 'Cámara activa. Si tu navegador no detecta automático, usa la pistola USB o escribe abajo.';
          }
        } catch (err) {
          status.textContent = 'Cámara no disponible aquí. Escanea con pistola USB o escribe el código abajo.';
        }
      } else {
        status.textContent = 'Escanea con pistola USB o escribe el código abajo.';
      }
      lucide.createIcons();
    }

    document.getElementById('btn-open-scanner').addEventListener('click', () => launchScanner('pos'));
    document.getElementById('btn-scan-inv-search').addEventListener('click', () => launchScanner('inventory-search'));
    // =========================================================================
    // AUTOCOMPLETADO POR CÓDIGO DE BARRAS (LOCAL + OPEN FOOD/PRODUCTS/BEAUTY)
    // =========================================================================
    const __barcodeLookupCache = Object.create(null);

    function setProdScanStatus(code, text, tone = 'blue') {
      const box = document.getElementById('prod-sku-scan-info');
      const codeLbl = document.getElementById('prod-scan-code-lbl');
      const nameLbl = document.getElementById('prod-scan-name-lbl');
      if (!box || !codeLbl || !nameLbl) return;
      if (!code) {
        box.classList.add('hidden');
        return;
      }
      const toneMap = {
        blue: 'px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs flex items-center justify-between gap-2',
        emerald: 'px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between gap-2',
        amber: 'px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-center justify-between gap-2',
      };
      box.className = toneMap[tone] || toneMap.blue;
      codeLbl.textContent = 'Código: ' + code;
      nameLbl.textContent = text;
    }

    async function fetchOpenFactsProduct(url) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      try {
        const res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || data.status !== 1 || !data.product) return null;
        const p = data.product;
        const name = String(p.product_name_es || p.product_name || p.generic_name_es || p.generic_name || '').trim();
        const brand = String(p.brands || '').split(',')[0].trim();
        const model = String(p.quantity || p.generic_name_es || p.generic_name || '').trim();
        if (!name && !brand) return null;
        const cleanModel = (model && model.toLowerCase() !== name.toLowerCase()) ? model : '';
        return { source: 'online', name: name || brand, brand, model: cleanModel };
      } catch (_) {
        return null;
      } finally {
        clearTimeout(timer);
      }
    }

    async function lookupBarcodeProduct(rawCode) {
      const code = String(rawCode || '').trim();
      if (!code) return null;

      // 1) Buscar primero en inventario local
      const localMatch = state.products.find(p => (p.sku || '').toLowerCase() === code.toLowerCase());
      if (localMatch) {
        return {
          source: 'local',
          name: localMatch.name || '',
          brand: localMatch.brand || '',
          model: localMatch.model || '',
          costUsd: localMatch.costUsd,
          priceUsd: localMatch.priceUsd,
          minStock: localMatch.minStock,
          category: localMatch.category
        };
      }

      // 2) Caché en memoria de la sesión
      if (__barcodeLookupCache[code] !== undefined) return __barcodeLookupCache[code];

      // 3) Si es un código de barras numérico (EAN-8, UPC-A, EAN-13, etc.), consultar catálogos públicos
      if (!/^\d{6,14}$/.test(code)) return null;

      const fields = 'product_name,product_name_es,brands,quantity,generic_name,generic_name_es';
      const endpoints = [
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`,
        `https://world.openproductsfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`,
        `https://world.openbeautyfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`,
      ];
      for (const ep of endpoints) {
        const hit = await fetchOpenFactsProduct(ep);
        if (hit) {
          __barcodeLookupCache[code] = hit;
          return hit;
        }
      }
      __barcodeLookupCache[code] = null;
      return null;
    }

    async function autofillProductByBarcode(rawCode, opts = {}) {
      const { focusCost = true, showFeedback = true } = opts;
      const code = String(rawCode || '').trim();
      const skuEl = document.getElementById('prod-sku');
      const nameEl = document.getElementById('prod-name');
      const brandEl = document.getElementById('prod-brand');
      const modelEl = document.getElementById('prod-model');
      const costEl = document.getElementById('prod-cost');
      const priceEl = document.getElementById('prod-price');
      const minEl = document.getElementById('prod-min');
      if (!code || !skuEl || !nameEl) return;

      skuEl.value = code;
      setProdScanStatus(code, 'Buscando nombre, marca y modelo...', 'blue');

      const info = await lookupBarcodeProduct(code);
      if (skuEl.value.trim() !== code) return;

      if (info) {
        if (info.name) nameEl.value = info.name;
        if (brandEl && info.brand) brandEl.value = info.brand;
        if (modelEl && info.model) modelEl.value = info.model;
        if (info.source === 'local') {
          if (costEl && !costEl.value && info.costUsd != null) costEl.value = info.costUsd;
          if (priceEl && !priceEl.value && info.priceUsd != null) priceEl.value = info.priceUsd;
          if (minEl && info.minStock != null) minEl.value = info.minStock;
          setProdScanStatus(code, `Ya registrado: ${info.name}`, 'emerald');
          if (showFeedback) showToast(`Producto encontrado en tu inventario: ${info.name}`);
        } else {
          const extra = [info.brand, info.model].filter(Boolean).join(' • ');
          setProdScanStatus(code, `Encontrado: ${info.name}${extra ? ' (' + extra + ')' : ''}`, 'emerald');
          if (showFeedback) showToast(`¡Listo! Solo pon costo y cantidad (${info.name})`);
        }
        if (focusCost && costEl) {
          setTimeout(() => { costEl.focus(); costEl.select?.(); }, 80);
        }
      } else {
        setProdScanStatus(code, 'No encontrado — escríbelo una vez', 'amber');
        if (showFeedback) showToast(`Código ${code} no está en catálogo público. Escribe el nombre una vez.`, 'warn');
        if (!nameEl.value.trim()) {
          setTimeout(() => nameEl.focus(), 80);
        }
      }
    }
    window.autofillProductByBarcode = autofillProductByBarcode;

    function updateProdScanInfo() {
      const skuVal = (document.getElementById('prod-sku').value || '').trim();
      const nameVal = (document.getElementById('prod-name').value || '').trim();
      if (!skuVal) {
        setProdScanStatus('', '');
        return;
      }
      const match = state.products.find(p => (p.sku || '').toLowerCase() === skuVal.toLowerCase());
      setProdScanStatus(
        skuVal,
        nameVal
          ? 'Producto: ' + nameVal
          : (match ? 'Registrado: ' + match.name : 'Presiona Enter o la lupa para buscar en catálogo'),
        match ? 'emerald' : 'blue'
      );
    }
    document.getElementById('prod-sku').addEventListener('input', updateProdScanInfo);
    document.getElementById('prod-name').addEventListener('input', updateProdScanInfo);
    document.getElementById('prod-sku').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const code = (e.target.value || '').trim();
        if (code) autofillProductByBarcode(code, { focusCost: true, showFeedback: true });
      }
    });
    document.getElementById('btn-lookup-prod-sku')?.addEventListener('click', () => {
      const code = (document.getElementById('prod-sku').value || '').trim();
      if (!code) {
        showToast('Escanea o escribe primero un código de barras', 'warn');
        document.getElementById('prod-sku').focus();
        return;
      }
      autofillProductByBarcode(code, { focusCost: true, showFeedback: true });
    });
    document.getElementById('inv-quick-add-btn')?.addEventListener('click', () => {
      if (!isAdminOrSupervisor()) {
        showToast('Solo el Supervisor o Administrador puede agregar productos', 'warn');
        return;
      }
      openProductModal(null);
    });
    document.getElementById('inv-quick-edit-btn')?.addEventListener('click', () => {
      if (!isAdminOrSupervisor()) {
        showToast('Solo el Supervisor o Administrador puede editar productos', 'warn');
        return;
      }
      const searchEl = document.getElementById('inv-search');
      if (searchEl) {
        searchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => searchEl.focus(), 250);
      }
      showToast('Toca el botón de editar en cualquier producto de la lista');
    });
    document.getElementById('btn-new-product').addEventListener('click', () => {
      setTimeout(updateProdScanInfo, 50);
    });
    document.getElementById('btn-scan-prod-sku').addEventListener('click', () => launchScanner('product-sku'));

    document.getElementById('btn-close-scanner').addEventListener('click', () => {
      stopScanner();
      document.getElementById('modal-scanner').classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-scanner-add').addEventListener('click', () => {
      processScannedCode(document.getElementById('scanner-manual-input').value);
    });
    document.getElementById('scanner-manual-input').addEventListener('input', (e) => {
      const raw = (e.target.value || '').trim();
      const clean = raw.toLowerCase();
      const resBox = document.getElementById('scanner-result-box');
      if (!raw) { if (resBox) resBox.classList.add('hidden'); return; }
      const prod = state.products.find(p => (p.sku || '').toLowerCase() === clean) ||
                   state.products.find(p => (p.sku || '').toLowerCase().includes(clean) || (p.name || '').toLowerCase().includes(clean));
      if (resBox) {
        resBox.classList.remove('hidden');
        document.getElementById('scanner-res-sku').textContent = prod ? prod.sku : raw;
        document.getElementById('scanner-res-name').textContent = prod ? prod.name : 'Buscando coincidencia...';
        const metaEl = document.getElementById('scanner-res-meta');
        metaEl.textContent = prod ? `${fmtUsd(prod.priceUsd)} • ${fmtBs(prod.priceUsd * state.settings.rateBs)} • Stock: ${prod.stock}` : '';
        metaEl.className = 'text-[11px] font-semibold text-emerald-700';
      }
    });
    document.getElementById('scanner-manual-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        processScannedCode(e.target.value);
      }
    });

    // Auth Views: Login, Register (Código Programador: 30962853) & Reset Password by Email
    const PROGRAMMER_CODE = '30962853';
    function getSpecialAdminCode() {
      return (state.adminAuth && state.adminAuth.specialCode) ? String(state.adminAuth.specialCode) : PROGRAMMER_CODE;
    }
    function copyTextToClipboard(text, successMsg) {
      if (!text) return;
      const done = () => showToast(successMsg || 'Copiado al portapapeles');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); } catch (_) { showToast('No se pudo copiar', 'error'); }
          ta.remove();
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (_) { showToast('No se pudo copiar', 'error'); }
        ta.remove();
      }
    }
    let pendingReset = null;

    let pendingLicenseUser = null;
    function showAuthView(view) {
      document.getElementById('form-login').classList.add('hidden');
      document.getElementById('form-register').classList.add('hidden');
      document.getElementById('form-reset').classList.add('hidden');
      document.getElementById('form-activate-license').classList.add('hidden');
      document.getElementById('form-login-admin').classList.add('hidden');
      document.getElementById('form-admin-pass-change').classList.add('hidden');
      document.getElementById('form-login-supervisor').classList.add('hidden');
      document.getElementById('form-supervisor-reset').classList.add('hidden');
      document.getElementById('login-admin-err').classList.add('hidden');
      document.getElementById('adm-chg-err').classList.add('hidden');
      document.getElementById('login-supervisor-err').classList.add('hidden');
      document.getElementById('sup-reset-err').classList.add('hidden');
      document.getElementById('login-error').classList.add('hidden');
      document.getElementById('reg-error').classList.add('hidden');
      document.getElementById('reset-error').classList.add('hidden');

      if (view === 'login') {
        document.getElementById('form-login').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Inicia sesión para acceder a la caja';
      } else if (view === 'register') {
        document.getElementById('form-register').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Registro de nuevo usuario';
      } else if (view === 'reset') {
        document.getElementById('form-reset').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Restablecer contraseña por correo';
      } else if (view === 'admin-login') {
        document.getElementById('form-login-admin').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Acceso de Administrador';
      } else if (view === 'admin-pass') {
        document.getElementById('form-admin-pass-change').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Cambiar clave de Administrador';
      } else if (view === 'supervisor-login') {
        document.getElementById('form-login-supervisor').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Acceso de Supervisor / Coordinador';
      } else if (view === 'supervisor-reset') {
        document.getElementById('form-supervisor-reset').classList.remove('hidden');
        document.getElementById('auth-subtitle').textContent = 'Recuperar clave de Supervisor';
      }
    }

    document.getElementById('btn-go-register').addEventListener('click', () => showAuthView('register'));
    document.getElementById('btn-go-reset').addEventListener('click', () => showAuthView('reset'));
    document.getElementById('btn-back-login-1').addEventListener('click', () => showAuthView('login'));
    document.getElementById('btn-back-login-2').addEventListener('click', () => showAuthView('login'));
    document.getElementById('btn-back-login-3').addEventListener('click', () => showAuthView('login'));
    document.getElementById('btn-go-admin-login')?.addEventListener('click', () => showAuthView('admin-login'));

    // v10.14.6: Enlace privado de Administrador (/ctk-ad05) — /admin deshabilitado
    (function checkPrivateAdminRoute() {
      try {
        const path = (window.location.pathname || '').toLowerCase();
        const search = (window.location.search || '').toLowerCase();
        const hash = (window.location.hash || '').toLowerCase();
        const isAdminLink = path === '/ctk-ad05' || path === '/ctk-ad05/' || search.includes('acceso=ctk-ad05') || hash === '#ctk-ad05';
        if (isAdminLink) {
          setTimeout(() => {
            const authModal = document.getElementById('auth-screen') || document.getElementById('login-screen');
            const isAuthVisible = !activeSessionUser;
            if (isAuthVisible) {
              showAuthView('admin-login');
              const uInput = document.getElementById('login-admin-user');
              if (uInput) uInput.focus();
            }
          }, 80);
        }
      } catch (_) {}
    })();
    document.getElementById('btn-back-login-4').addEventListener('click', () => showAuthView('login'));
    document.getElementById('btn-go-admin-pass').addEventListener('click', () => showAuthView('admin-pass'));
    document.getElementById('btn-back-admin-login').addEventListener('click', () => showAuthView('admin-login'));
    document.getElementById('btn-go-supervisor-login').addEventListener('click', () => showAuthView('supervisor-login'));
    document.getElementById('btn-back-login-5').addEventListener('click', () => showAuthView('login'));
    document.getElementById('btn-go-supervisor-reset').addEventListener('click', () => showAuthView('supervisor-reset'));
    document.getElementById('btn-back-supervisor-login').addEventListener('click', () => showAuthView('supervisor-login'));

    document.getElementById('form-login-supervisor').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('login-supervisor-user').value.trim();
      const p = document.getElementById('login-supervisor-pass').value.trim();
      const errEl = document.getElementById('login-supervisor-err');
      let matchedSup = null;
      let matchedOwnerKey = 'ctkcobros';
      const workspaces = state.userWorkspaces || {};
      for (const [oKey, ws] of Object.entries(workspaces)) {
        if (ws && ws.supervisor && String(ws.supervisor.username || '').toLowerCase() === u.toLowerCase() && ws.supervisor.password === p) {
          matchedSup = ws.supervisor;
          matchedOwnerKey = oKey;
          break;
        }
      }
      if (!matchedSup) {
        for (const usr of (state.users || [])) {
          if (usr && usr.supervisor && String(usr.supervisor.username || '').toLowerCase() === u.toLowerCase() && usr.supervisor.password === p) {
            matchedSup = usr.supervisor;
            matchedOwnerKey = String(usr.username || '').toLowerCase();
            break;
          }
        }
      }
      if (!matchedSup) {
        const sup = state.supervisorAuth || { username: 'Srt01', password: '', email: 'ctkcobros.aplicacion@gmail.com', name: 'Supervisor / Coordinador', role: 'Supervisor' };
        if (u.toLowerCase() === String(sup.username || '').toLowerCase() && p === sup.password) {
          matchedSup = sup;
          matchedOwnerKey = 'ctkcobros';
        }
      }
      if (matchedSup) {
        const ownerUserObj = (state.users || []).find(usr => usr.username.toLowerCase() === matchedOwnerKey);
        activateUserWorkspace(matchedOwnerKey, ownerUserObj);
        adminUnlocked = false;
        supervisorUnlocked = true;
        activeSessionUser = { username: matchedSup.username, password: matchedSup.password, name: matchedSup.name || 'Supervisor / Coordinador', role: 'Supervisor', email: matchedSup.email, ownerKey: matchedOwnerKey, licenseKey: (ownerUserObj && ownerUserObj.licenseKey) || '' };
        state.profile.name = activeSessionUser.name;
        state.profile.role = 'Supervisor';
        saveState();
        saveActiveSession('home');
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('form-login-supervisor').reset();
        switchTab('home');
        openDrawer();
        updatePremiumLockUI();
        showToast('Bienvenido, ' + activeSessionUser.name);
        syncOfficialBcvRate(false);
      } else {
        errEl.textContent = 'Usuario o clave de Supervisor incorrectos.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('form-supervisor-reset').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('sup-reset-email').value.trim().toLowerCase();
      const newPass = document.getElementById('sup-reset-new-pass').value.trim();
      const confirmPass = document.getElementById('sup-reset-confirm-pass').value.trim();
      const otp = document.getElementById('sup-otp-input').value.trim();
      const errEl = document.getElementById('sup-reset-err');
      const workspaces = state.userWorkspaces || {};
      let targetWsOwner = null;
      for (const [oKey, ws] of Object.entries(workspaces)) {
        if (ws && ws.supervisor && String(ws.supervisor.email || '').trim().toLowerCase() === email) {
          targetWsOwner = oKey;
          break;
        }
      }
      const sup = state.supervisorAuth || { username: 'Srt01', password: '', email: 'ctkcobros.aplicacion@gmail.com' };
      const expectedMasterEmail = String(sup.email || 'ctkcobros.aplicacion@gmail.com').trim().toLowerCase();
      if (!targetWsOwner && email !== expectedMasterEmail) {
        errEl.textContent = 'El correo de recuperación no coincide con ningún Supervisor registrado.';
        errEl.classList.remove('hidden');
        return;
      }
      if (newPass.length < 4) {
        errEl.textContent = 'La nueva contraseña debe tener al menos 4 caracteres.';
        errEl.classList.remove('hidden');
        return;
      }
      if (newPass !== confirmPass) {
        errEl.textContent = 'Las contraseñas no coinciden.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!verifyEmailOtp('supervisor', otp)) {
        errEl.textContent = 'Código de verificación Gmail inválido o no solicitado.';
        errEl.classList.remove('hidden');
        return;
      }
      if (targetWsOwner && workspaces[targetWsOwner] && workspaces[targetWsOwner].supervisor) {
        workspaces[targetWsOwner].supervisor.password = newPass;
      }
      if (email === expectedMasterEmail) {
        state.supervisorAuth = { ...sup, password: newPass };
      }
      saveState();
      document.getElementById('form-supervisor-reset').reset();
      showAuthView('supervisor-login');
      showToast('Contraseña de Supervisor actualizada con éxito');
    });

    document.getElementById('btn-save-supervisor-details')?.addEventListener('click', () => {
      if (!supervisorUnlocked && !adminUnlocked) return;
      const name = document.getElementById('sup-det-name').value.trim() || 'Supervisor / Coordinador';
      const username = document.getElementById('sup-det-user').value.trim() || 'Srt01';
      const email = document.getElementById('sup-det-email').value.trim().toLowerCase() || 'ctkcobros.aplicacion@gmail.com';
      const newPass = document.getElementById('sup-det-pass').value.trim();
      if (newPass && newPass.length < 4) {
        showToast('La nueva contraseña debe tener al menos 4 caracteres', 'warn');
        return;
      }
      const wsOwner = (activeSessionUser && activeSessionUser.ownerKey) || state.activeWorkspaceOwner || 'ctkcobros';
      if (wsOwner && wsOwner !== 'ctkcobros' && state.userWorkspaces && state.userWorkspaces[wsOwner]) {
        const prevSup = state.userWorkspaces[wsOwner].supervisor || {};
        state.userWorkspaces[wsOwner].supervisor = {
          ...prevSup,
          name,
          username,
          email,
          role: 'Supervisor',
          password: newPass || prevSup.password || '1234'
        };
      } else {
        state.supervisorAuth = {
          ...(state.supervisorAuth || {}),
          name,
          username,
          email,
          role: 'Supervisor',
          password: newPass || (state.supervisorAuth && state.supervisorAuth.password) || 'Srt1234'
        };
      }
      if (supervisorUnlocked && activeSessionUser) {
        activeSessionUser.name = name;
        activeSessionUser.username = username;
        activeSessionUser.email = email;
        activeSessionUser.password = newPass || activeSessionUser.password || '';
        state.profile.name = name;
        saveActiveSession();
      }
      saveState();
      renderProfile();
      showToast('Detalles del Supervisor actualizados');
    });

    document.getElementById('form-login-admin').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('login-admin-user').value.trim();
      const p = document.getElementById('login-admin-pass').value.trim();
      const errEl = document.getElementById('login-admin-err');
      const adm = state.adminAuth || { username: 'Truki2005', password: '' };
      if (u === adm.username && p === adm.password) {
        adminUnlocked = true;
        activeSessionUser = { username: adm.username, password: adm.password, name: 'Administrador', role: 'Administrador' };
        saveActiveSession('admin');
        document.getElementById('login-screen').classList.add('hidden');
        switchTab('admin');
        showToast('Bienvenido, Administrador');
        syncOfficialBcvRate(false);
      } else {
        errEl.textContent = 'Usuario o clave de administrador incorrectos.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('form-admin-pass-change').addEventListener('submit', (e) => {
      e.preventDefault();
      const verify = document.getElementById('adm-chg-verify').value.trim();
      const newPass = document.getElementById('adm-chg-new').value.trim();
      const otp = document.getElementById('adm-otp-input').value.trim();
      const errEl = document.getElementById('adm-chg-err');
      if (verify !== getSpecialAdminCode()) {
        errEl.textContent = 'Código de administrador incorrecto.';
        errEl.classList.remove('hidden');
        return;
      }
      if (newPass.length < 4) {
        errEl.textContent = 'La nueva clave debe tener al menos 4 caracteres.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!verifyEmailOtp('admin', otp)) {
        errEl.textContent = 'Código de verificación Gmail inválido o no solicitado.';
        errEl.classList.remove('hidden');
        return;
      }
      state.adminAuth.password = newPass;
      saveState();
      document.getElementById('form-admin-pass-change').reset();
      showAuthView('admin-login');
      showToast('Clave de administrador actualizada');
    });

    function validateStrongPassword(pass) {
      const p = String(pass || '');
      if (p.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
      if (!/[A-Z]/.test(p)) return 'La contraseña debe incluir al menos una letra mayúscula.';
      if (!/[a-z]/.test(p)) return 'La contraseña debe incluir al menos una letra minúscula.';
      if (!/[0-9]/.test(p)) return 'La contraseña debe incluir al menos un número.';
      return '';
    }

    function isAllowedEmailDomain(email) {
      return /^[^\s@]+@(gmail\.com|googlemail\.com|icloud\.com|me\.com|mac\.com|(hotmail|outlook|live|msn|yahoo)(\.[a-z]{2,3}){1,2})$/i.test(String(email || '').trim());
    }

    document.getElementById('btn-admin-save-user-creds').addEventListener('click', () => {
      const email = document.getElementById('cfg-auth-email').value.trim().toLowerCase();
      if (email && !isAllowedEmailDomain(email)) {
        showToast('Usa un correo válido (@gmail, @icloud, @hotmail, @outlook o @yahoo)', 'warn');
        return;
      }
      state.auth.username = document.getElementById('cfg-auth-user').value.trim() || 'admin';
      state.auth.password = document.getElementById('cfg-auth-pass').value.trim() || '1234';
      state.auth.email = email || 'josemolinaseijas05@gmail.com';
      if (state.users && state.users.length > 0) {
        state.users[0].username = state.auth.username;
        state.users[0].password = state.auth.password;
        state.users[0].email = state.auth.email;
      }
      saveState();
      renderAdmin();
      showToast('Credenciales de usuario de caja actualizadas');
    });

    document.getElementById('btn-admin-save-fiscal').addEventListener('click', () => {
      state.settings.bizName = document.getElementById('admin-biz-name').value.trim() || 'CTK Cobros';
      state.settings.bizRif = document.getElementById('admin-biz-rif').value.trim() || 'J-00000000-0';
      state.settings.ivaRate = Math.max(0, Number(document.getElementById('admin-iva-rate').value) || 0);
      saveState();
      applyPageVisuals(); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      renderHeader();
      showToast('Datos fiscales e IVA actualizados');
    });


    document.getElementById('btn-adm-cfg-toggle-pass')?.addEventListener('click', () => {
      const inp = document.getElementById('adm-cfg-cur-pass');
      const btn = document.getElementById('btn-adm-cfg-toggle-pass');
      if (!inp || !btn) return;
      const isPass = inp.type === 'password';
      inp.type = isPass ? 'text' : 'password';
      btn.textContent = isPass ? 'Ocultar' : 'Ver';
    });

    document.getElementById('btn-adm-cfg-save')?.addEventListener('click', () => {
      const newUser = document.getElementById('adm-cfg-user')?.value.trim();
      const newEmail = document.getElementById('adm-cfg-email')?.value.trim().toLowerCase();
      const newPass = document.getElementById('adm-cfg-new-pass')?.value.trim();
      if (!newUser) {
        showToast('El usuario administrador no puede estar vacío', 'warn');
        return;
      }
      if (newPass && newPass.length < 4) {
        showToast('La nueva clave debe tener al menos 4 caracteres', 'warn');
        return;
      }
      state.adminAuth = state.adminAuth || {};
      state.adminAuth.username = newUser;
      if (newEmail) state.adminAuth.email = newEmail;
      if (newPass) state.adminAuth.password = newPass;
      saveState();
      if (document.getElementById('adm-cfg-new-pass')) document.getElementById('adm-cfg-new-pass').value = '';
      renderAdmin();
      showToast('Datos y clave del Administrador actualizados');
    });

    document.getElementById('btn-admin-panel-save-pass').addEventListener('click', () => {
      const cur = document.getElementById('admin-panel-cur-pass').value.trim();
      const next = document.getElementById('admin-panel-new-pass').value.trim();
      if (cur !== state.adminAuth.password) {
        showToast('La clave actual no coincide', 'error');
        return;
      }
      if (next.length < 4) {
        showToast('La nueva clave debe tener al menos 4 caracteres', 'warn');
        return;
      }
      state.adminAuth.password = next;
      saveState();
      document.getElementById('admin-panel-cur-pass').value = '';
      document.getElementById('admin-panel-new-pass').value = '';
      showToast('Clave de administrador cambiada con éxito');
    });

    document.getElementById('btn-admin-save-special-code').addEventListener('click', () => {
      const email = document.getElementById('admin-special-email').value.trim().toLowerCase();
      const pass = document.getElementById('admin-special-pass').value.trim();
      const newCode = document.getElementById('admin-special-new-code').value.trim();
      const expectedEmail = ((state.adminAuth && state.adminAuth.email) || 'josemolinaseijas05@gmail.com').trim().toLowerCase();
      const expectedPass = (state.adminAuth && state.adminAuth.password) || '2005%';
      if (!email || email !== expectedEmail) {
        showToast('El correo de administrador no coincide', 'error');
        return;
      }
      if (!pass || pass !== expectedPass) {
        showToast('La clave del administrador no coincide', 'error');
        return;
      }
      if (newCode.length < 4) {
        showToast('La nueva clave especial debe tener al menos 4 caracteres', 'warn');
        return;
      }
      state.adminAuth.specialCode = newCode;
      saveState();
      document.getElementById('admin-special-email').value = '';
      document.getElementById('admin-special-pass').value = '';
      document.getElementById('admin-special-new-code').value = '';
      showToast('Clave especial de administrador actualizada con éxito');
    });

    document.getElementById('form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const u = document.getElementById('login-user').value.trim();
      const p = document.getElementById('login-pass').value.trim();
      const errEl = document.getElementById('login-error');

      const uLow = u.toLowerCase();
      let matched = (state.users || []).find(usr => usr && (String(usr.username || '').toLowerCase() === uLow || String(usr.email || '').toLowerCase() === uLow) && usr.password === p);
      let matchedOwnerKey = matched ? matched.username.toLowerCase() : null;
      let isWorkspaceVendor = false;

      if (!matched) {
        const workspaces = state.userWorkspaces || {};
        for (const [oKey, ws] of Object.entries(workspaces)) {
          const ven = (ws && Array.isArray(ws.vendors)) ? ws.vendors.find(v => (String(v.username || '').toLowerCase() === uLow || String(v.email || '').toLowerCase() === uLow) && v.password === p) : null;
          if (ven) {
            const ownerUsr = (state.users || []).find(usr => usr.username.toLowerCase() === oKey);
            matched = { ...ven, ownerKey: oKey, licenseKey: (ownerUsr && ownerUsr.licenseKey) || '', countryCode: (ownerUsr && ownerUsr.countryCode) || (ws.settings && ws.settings.countryCode) || 'VE' };
            matchedOwnerKey = oKey;
            isWorkspaceVendor = true;
            break;
          }
        }
      }

      if (!matched && state.auth && (state.auth.username || state.auth.email) && state.auth.password && (uLow === String(state.auth.username || '').toLowerCase() || uLow === String(state.auth.email || '').toLowerCase()) && p === state.auth.password) {
        matched = { username: state.auth.username, name: state.profile.name, role: state.profile.role };
        matchedOwnerKey = 'ctkcobros';
      }

      if (!matched && typeof pullLatestAuthFromSupabase === 'function') {
        const pulled = await pullLatestAuthFromSupabase(u);
        if (pulled) {
          matched = (state.users || []).find(usr => usr && (String(usr.username || '').toLowerCase() === uLow || String(usr.email || '').toLowerCase() === uLow) && usr.password === p);
          matchedOwnerKey = matched ? matched.username.toLowerCase() : null;
          if (!matched) {
            const workspaces2 = state.userWorkspaces || {};
            for (const [oKey, ws] of Object.entries(workspaces2)) {
              const ven = (ws && Array.isArray(ws.vendors)) ? ws.vendors.find(v => (String(v.username || '').toLowerCase() === uLow || String(v.email || '').toLowerCase() === uLow) && v.password === p) : null;
              if (ven) {
                const ownerUsr = (state.users || []).find(usr => usr.username.toLowerCase() === oKey);
                matched = { ...ven, ownerKey: oKey, licenseKey: (ownerUsr && ownerUsr.licenseKey) || '', countryCode: (ownerUsr && ownerUsr.countryCode) || (ws.settings && ws.settings.countryCode) || 'VE' };
                matchedOwnerKey = oKey;
                isWorkspaceVendor = true;
                break;
              }
            }
          }
          if (!matched && state.auth && (state.auth.username || state.auth.email) && state.auth.password && (uLow === String(state.auth.username || '').toLowerCase() || uLow === String(state.auth.email || '').toLowerCase()) && p === state.auth.password) {
            matched = { username: state.auth.username, name: state.profile.name, role: state.profile.role };
            matchedOwnerKey = 'ctkcobros';
          }
        }
      }

      if (matched) {
        errEl.classList.add('hidden');
        // SIEMPRE traer la última versión de la nube del usuario exacto al iniciar sesión
        if (typeof pullLatestAuthFromSupabase === 'function') {
          try {
            await Promise.race([
              pullLatestAuthFromSupabase(matchedOwnerKey || (matched && matched.username) || u),
              new Promise(res => setTimeout(res, 4000))
            ]);
          } catch (_) {}
        }
        adminUnlocked = false;
        supervisorUnlocked = false;
        const ownerUsrObj = (state.users || []).find(usr => usr.username.toLowerCase() === matchedOwnerKey) || matched;
        activateUserWorkspace(matchedOwnerKey || 'ctkcobros', ownerUsrObj);
        activeSessionUser = { ...matched, ownerKey: matchedOwnerKey || 'ctkcobros' };
        if (matched.name) state.profile.name = matched.name;
        if (matched.role) state.profile.role = matched.role;
        const defaultUserSeller = matched.name || matched.username || state.profile.name;
        if (defaultUserSeller) {
          state.sellers = state.sellers && state.sellers.length ? state.sellers : ['Vendedor General'];
          if (!state.sellers.includes(defaultUserSeller)) state.sellers.unshift(defaultUserSeller);
          state.activeSeller = defaultUserSeller;
        }
        if (matched.countryCode && typeof applyCountryRegion === 'function' && !isWorkspaceVendor) {
          const changedCountry = state.settings.countryCode !== matched.countryCode;
          applyCountryRegion(matched.countryCode, changedCountry);
        }
        saveState();
        saveActiveSession('home');
        document.getElementById('login-screen').classList.add('hidden');
        switchTab('home');
        if (window.ctkQuickAccess) {
          const wantRem = !!document.getElementById('login-remember-always')?.checked;
          if (wantRem && typeof window.ctkQuickAccess.openSetupPinModal === 'function') {
            setTimeout(() => window.ctkQuickAccess.openSetupPinModal(activeSessionUser, false), 350);
          } else if (typeof window.ctkQuickAccess.syncRememberedForUser === 'function') {
            window.ctkQuickAccess.syncRememberedForUser(activeSessionUser);
          }
        }
        renderDrawerMenu();
        openDrawer();
        updatePremiumLockUI();
        {
          const info = (typeof getOwnerLicenseInfo === 'function') ? getOwnerLicenseInfo() : { state: hasActivePremiumLicense() ? 'active' : 'expired', daysLeft: 0 };
          if (info.state === 'trial') {
            showToast(`⏳ Modo prueba gratis: te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'} de prueba.`);
          } else if (info.state === 'expired') {
            showToast('⚠️ Tu prueba gratis o licencia venció. Activa tu plan para continuar.');
          } else {
            showToast(`Bienvenido, ${state.profile.name}`);
          }
        }
        if (typeof openPostLoginCashierModal === 'function') openPostLoginCashierModal();
        syncOfficialBcvRate(false);
      } else {
        errEl.textContent = 'Usuario o contraseña incorrectos.';
        errEl.classList.remove('hidden');
      }
    });

    function updateRegRoleModeUI() {
      const modeEl = document.querySelector('input[name="reg-role-mode"]:checked');
      const mode = modeEl ? modeEl.value : 'vendedor';
      const titleEl = document.getElementById('reg-pair-title');
      const subEl = document.getElementById('reg-pair-subtitle');
      const userLbl = document.getElementById('reg-pair-user-lbl');
      const passLbl = document.getElementById('reg-pair-pass-lbl');
      const userInp = document.getElementById('reg-pair-user');
      if (mode === 'usuario') {
        if (titleEl) titleEl.textContent = 'Datos de inicio del Vendedor (Caja)';
        if (subEl) subEl.textContent = 'Este acceso entrará por el inicio de sesión normal del usuario';
        if (userLbl) userLbl.textContent = 'Usuario Vendedor';
        if (passLbl) passLbl.textContent = 'Clave Vendedor';
        if (userInp) userInp.placeholder = 'Ej. vend_tienda';
      } else {
        if (titleEl) titleEl.textContent = 'Datos de inicio del Usuario (Supervisor)';
        if (subEl) subEl.textContent = 'Este acceso entrará directamente por el apartado de Supervisión';
        if (userLbl) userLbl.textContent = 'Usuario Supervisor';
        if (passLbl) passLbl.textContent = 'Clave Supervisor';
        if (userInp) userInp.placeholder = 'Ej. sup_tienda';
      }
    }

    document.querySelectorAll('input[name="reg-role-mode"]').forEach(r => {
      r.addEventListener('change', updateRegRoleModeUI);
    });
    updateRegRoleModeUI();

    function setRegWizardStep(step) {
      const s = Math.min(3, Math.max(1, Number(step) || 1));
      [1, 2, 3].forEach(n => {
        const panel = document.getElementById('reg-step-' + n);
        if (panel) panel.classList.toggle('hidden', n !== s);
      });
      document.querySelectorAll('.reg-step-pill').forEach(btn => {
        const n = Number(btn.dataset.regStepPill);
        if (n === s) {
          btn.className = 'reg-step-pill flex-1 py-1.5 px-2 rounded-xl bg-blue-600 text-white shadow-xs transition';
        } else if (n < s) {
          btn.className = 'reg-step-pill flex-1 py-1.5 px-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 transition';
        } else {
          btn.className = 'reg-step-pill flex-1 py-1.5 px-2 rounded-xl text-slate-500 transition';
        }
      });
      const errEl = document.getElementById('reg-error');
      if (errEl) errEl.classList.add('hidden');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    window.setRegWizardStep = setRegWizardStep;

    const VE_STATES_CITIES = {
      'Amazonas': ['Puerto Ayacucho', 'San Fernando de Atabapo', 'Maroa'],
      'Anzoátegui': ['Barcelona', 'Puerto La Cruz', 'Lechería', 'Guanta', 'El Tigre', 'Anaco', 'Cantaura'],
      'Apure': ['San Fernando de Apure', 'Guasdualito', 'Elorza', 'Achaguas', 'Biruaca'],
      'Aragua': ['Maracay', 'Turmero', 'La Victoria', 'Cagua', 'El Limón', 'Villa de Cura', 'Colonia Tovar'],
      'Barinas': ['Barinas', 'Socopó', 'Santa Bárbara', 'Barinitas', 'Sabaneta', 'Ciudad Bolivia'],
      'Bolívar': ['Ciudad Bolívar', 'Ciudad Guayana (Puerto Ordaz / San Félix)', 'Upata', 'Caicara del Orinoco', 'Tumeremo'],
      'Carabobo': ['Valencia', 'Puerto Cabello', 'Guacara', 'Naguanagua', 'San Diego', 'Tocuyito', 'Bejuma'],
      'Cojedes': ['San Carlos', 'Tinaquillo', 'Tinaco', 'Las Vegas'],
      'Delta Amacuro': ['Tucupita', 'Pedernales', 'Curiapo'],
      'Distrito Capital': ['Caracas (Libertador)'],
      'Falcón': ['Coro', 'Punto Fijo', 'Tucacas', 'Chichiriviche', 'Dabajuro', 'Churuguara'],
      'Guárico': ['San Juan de los Morros', 'Calabozo', 'Valle de la Pascua', 'Zaraza', 'Altagracia de Orituco'],
      'La Guaira': ['La Guaira', 'Maiquetía', 'Catia La Mar', 'Macuto', 'Caraballeda'],
      'Lara': ['Barquisimeto', 'Cabudare', 'Carora', 'El Tocuyo', 'Quíbor', 'Duaca'],
      'Mérida': ['Mérida', 'El Vigía', 'Ejido', 'Tovar', 'Lagunillas', 'Mucuchíes'],
      'Miranda': ['Los Teques', 'Guarenas', 'Guatire', 'Charallave', 'Ocumare del Tuy', 'Baruta', 'Chacao', 'Petare', 'Higuerote'],
      'Monagas': ['Maturín', 'Punta de Mata', 'Caripito', 'Temblador', 'Caripe'],
      'Nueva Esparta': ['Porlamar', 'Pampatar', 'La Asunción', 'Juan Griego', 'El Valle'],
      'Portuguesa': ['Guanarito', 'Guanare', 'Acarigua', 'Araure', 'Turén', 'Ospino', 'Biscucuy', 'Agua Blanca', 'Papelón', 'Píritu', 'Boconoíto'],
      'Sucre': ['Cumaná', 'Carúpano', 'Güiria', 'Cumanacoa', 'Río Caribe'],
      'Táchira': ['San Cristóbal', 'Táriba', 'Rubio', 'San Antonio del Táchira', 'La Grita', 'Colón'],
      'Trujillo': ['Valera', 'Trujillo', 'Boconó', 'Sabana de Mendoza', 'Betijoque'],
      'Yaracuy': ['San Felipe', 'Yaritagua', 'Chivacoa', 'Nirgua', 'Cocorote'],
      'Zulia': ['Maracaibo', 'San Francisco', 'Cabimas', 'Ciudad Ojeda', 'Machiques', 'Santa Bárbara del Zulia']
    };

    function syncRegVeCities() {
      const stSel = document.getElementById('reg-ve-state');
      const ctSel = document.getElementById('reg-ve-city');
      if (!stSel || !ctSel) return;
      const st = stSel.value || 'Portuguesa';
      const cities = VE_STATES_CITIES[st] || ['Capital'];
      ctSel.innerHTML = cities.map(c => `<option value="${c}">${c}</option>`).join('');
    }

    function syncRegVeLocationVisibility() {
      const box = document.getElementById('reg-ve-location-box');
      const ctry = document.getElementById('reg-country');
      const stSel = document.getElementById('reg-ve-state');
      if (!box || !ctry) return;
      const isVe = String(ctry.value || 'VE').toUpperCase() === 'VE';
      box.classList.toggle('hidden', !isVe);
      if (isVe && stSel && !stSel.options.length) {
        const states = Object.keys(VE_STATES_CITIES).sort();
        stSel.innerHTML = states.map(s => `<option value="${s}"${s === 'Portuguesa' ? ' selected' : ''}>${s}</option>`).join('');
        syncRegVeCities();
      }
    }

    document.getElementById('reg-country')?.addEventListener('change', syncRegVeLocationVisibility);
    document.getElementById('reg-ve-state')?.addEventListener('change', syncRegVeCities);
    setTimeout(syncRegVeLocationVisibility, 120);

    function updateProfileColorModeUI() {
      const curTheme = (state.uiConfig && state.uiConfig.designTheme) || 'modern';
      const isDark = curTheme === 'dark' || curTheme === 'telegram-dark';
      const btnL = document.getElementById('btn-prof-mode-light');
      const btnD = document.getElementById('btn-prof-mode-dark');
      const lbl = document.getElementById('prof-theme-active-label');
      if (btnL && btnD) {
        if (isDark) {
          btnD.className = 'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition bg-slate-900 text-white shadow-xs';
          btnL.className = 'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition text-slate-600 hover:text-slate-900';
        } else {
          btnL.className = 'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition bg-white text-slate-900 shadow-xs';
          btnD.className = 'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition text-slate-600 hover:text-slate-900';
        }
      }
      if (lbl) {
        lbl.textContent = isDark ? 'Activo: Modo Oscuro Nocturno' : `Activo: Modo Claro (${curTheme === 'wink' ? 'Wink Limpio' : curTheme})`;
      }
    }
    window.updateProfileColorModeUI = updateProfileColorModeUI;

    function setProfileColorMode(mode) {
      state.uiConfig = state.uiConfig || {};
      state.uiConfig.designTheme = mode === 'dark' ? 'dark' : 'wink';
      state.uiConfig.colorMode = mode === 'dark' ? 'dark' : 'light';
      saveState();
      if (typeof applyDesignTheme === 'function') applyDesignTheme();
      else {
        document.body.classList.remove('theme-dark', 'theme-wink', 'theme-telegram-dark', 'theme-telegram', 'theme-emerald', 'theme-amber', 'theme-rose', 'theme-ocean');
        document.body.classList.add(mode === 'dark' ? 'theme-dark' : 'theme-wink');
      }
      updateProfileColorModeUI();
      showToast(mode === 'dark' ? 'Modo Oscuro activado' : 'Modo Claro (Wink Limpio) activado');
    }

    document.getElementById('btn-prof-mode-light')?.addEventListener('click', () => setProfileColorMode('light'));
    document.getElementById('btn-prof-mode-dark')?.addEventListener('click', () => setProfileColorMode('dark'));

    // Logo independiente por usuario para facturas (guardado en state.profile.bizLogo / state.settings.bizLogo)
    function renderProfileBizLogoUI() {
      const imgEl = document.getElementById('prof-biz-logo-preview');
      const emptyEl = document.getElementById('prof-biz-logo-empty');
      const clearBtn = document.getElementById('btn-prof-biz-logo-clear');
      const logo = (state.profile && state.profile.bizLogo) || (state.settings && state.settings.bizLogo) || '';
      if (imgEl && emptyEl) {
        if (logo) {
          imgEl.src = logo;
          imgEl.classList.remove('hidden');
          emptyEl.classList.add('hidden');
        } else {
          imgEl.src = '';
          imgEl.classList.add('hidden');
          emptyEl.classList.remove('hidden');
        }
      }
      if (clearBtn) clearBtn.classList.toggle('hidden', !logo);
    }
    window.renderProfileBizLogoUI = renderProfileBizLogoUI;

    document.getElementById('prof-biz-logo-input')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToast('Selecciona una imagen válida (PNG, JPG o WebP)', 'warn');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          try {
            const maxDim = 260;
            let w = img.width || maxDim;
            let h = img.height || maxDim;
            if (w > maxDim || h > maxDim) {
              if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
              else { w = Math.round((w * maxDim) / h); h = maxDim; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = file.type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.85);
            state.profile = state.profile || {};
            state.settings = state.settings || {};
            state.profile.bizLogo = dataUrl;
            state.settings.bizLogo = dataUrl;
            saveState();
            renderProfileBizLogoUI();
            if (typeof forcePushActiveWorkspaceToSupabase === 'function') {
              forcePushActiveWorkspaceToSupabase(true).catch(() => {});
            }
            showToast('✓ Logo guardado para tus facturas', 'success');
          } catch (err) {
            showToast('No se pudo procesar la imagen del logo', 'error');
          }
          e.target.value = '';
        };
        img.onerror = () => {
          showToast('Imagen inválida o dañada', 'error');
          e.target.value = '';
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('btn-prof-biz-logo-clear')?.addEventListener('click', () => {
      state.profile = state.profile || {};
      state.settings = state.settings || {};
      state.profile.bizLogo = '';
      state.settings.bizLogo = '';
      saveState();
      renderProfileBizLogoUI();
      if (typeof forcePushActiveWorkspaceToSupabase === 'function') {
        forcePushActiveWorkspaceToSupabase(true).catch(() => {});
      }
      showToast('Logo quitado de tus facturas');
    });
    setTimeout(renderProfileBizLogoUI, 250);
    setTimeout(updateProfileColorModeUI, 200);

    function isUsernameAlreadyTaken(rawUser) {
      const uLow = String(rawUser || '').trim().toLowerCase();
      if (!uLow) return false;
      if (state.adminAuth && String(state.adminAuth.username || '').trim().toLowerCase() === uLow) return true;
      if (state.supervisorAuth && String(state.supervisorAuth.username || '').trim().toLowerCase() === uLow) return true;
      for (const u of (state.users || [])) {
        if (!u) continue;
        if (String(u.username || '').trim().toLowerCase() === uLow) return true;
        if (u.supervisorUsername && String(u.supervisorUsername).trim().toLowerCase() === uLow) return true;
        if (u.supUsername && String(u.supUsername).trim().toLowerCase() === uLow) return true;
      }
      return false;
    }



    function validateRegStep(step) {
      const errEl = document.getElementById('reg-error');
      const showErr = (m) => { if (errEl) { errEl.textContent = m; errEl.classList.remove('hidden'); } return false; };
      if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
      if (step === 1) {
        if (!document.getElementById('reg-name')?.value.trim()) return showErr('Ingresa tu nombre completo.');
        const regUserVal = document.getElementById('reg-user')?.value.trim() || '';
        if (!regUserVal) return showErr('Ingresa un nombre de usuario.');
        if (isUsernameAlreadyTaken(regUserVal)) return showErr(`El usuario "${regUserVal}" ya está registrado. Elige otro nombre de usuario.`);
        const regPassVal = document.getElementById('reg-pass')?.value.trim() || '';
        if (!regPassVal) return showErr('Ingresa una contraseña.');
        const regPassErr = validateStrongPassword(regPassVal);
        if (regPassErr) return showErr(regPassErr);
        const em = document.getElementById('reg-email')?.value.trim() || '';
        if (!em || !isAllowedEmailDomain(em)) return showErr('Ingresa un correo válido (@gmail, @icloud, @hotmail, @outlook o @yahoo).');
        return true;
      }
      if (step === 2) {
        const regUserVal = (document.getElementById('reg-user')?.value || '').trim().toLowerCase();
        const regPairUserVal = document.getElementById('reg-pair-user')?.value.trim() || '';
        if (!regPairUserVal) return showErr('Ingresa el usuario del segundo acceso (Supervisor).');
        if (regUserVal && regPairUserVal.toLowerCase() === regUserVal) {
          return showErr('El usuario Supervisor debe ser diferente al usuario principal.');
        }
        if (isUsernameAlreadyTaken(regPairUserVal)) {
          return showErr(`El usuario Supervisor "${regPairUserVal}" ya está registrado. Elige otro nombre de usuario.`);
        }
        const regPairPassVal = document.getElementById('reg-pair-pass')?.value.trim() || '';
        if (!regPairPassVal) return showErr('Ingresa la clave del segundo acceso (Supervisor).');
        const regPairPassErr = validateStrongPassword(regPairPassVal);
        if (regPairPassErr) return showErr('Segundo acceso: ' + regPairPassErr);
        return true;
      }
      return true;
    }

    document.getElementById('reg-btn-next-1')?.addEventListener('click', () => {
      if (validateRegStep(1)) setRegWizardStep(2);
    });
    document.getElementById('reg-btn-back-2')?.addEventListener('click', () => setRegWizardStep(1));
    document.getElementById('reg-btn-next-2')?.addEventListener('click', () => {
      if (validateRegStep(2)) setRegWizardStep(3);
    });
    document.getElementById('reg-btn-back-3')?.addEventListener('click', () => setRegWizardStep(2));
    document.querySelectorAll('.reg-step-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.regStepPill);
        if (target === 1 || (target === 2 && validateRegStep(1)) || (target === 3 && validateRegStep(1) && validateRegStep(2))) {
          setRegWizardStep(target);
        }
      });
    });
    document.getElementById('btn-show-register')?.addEventListener('click', () => { setRegWizardStep(1); syncRegVeLocationVisibility(); });

    document.getElementById('form-register').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const username = document.getElementById('reg-user').value.trim();
      const password = document.getElementById('reg-pass').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const modeEl = document.querySelector('input[name="reg-role-mode"]:checked');
      const mode = modeEl ? modeEl.value : 'vendedor';
      const pairName = (document.getElementById('reg-pair-name')?.value || '').trim();
      const pairUser = (document.getElementById('reg-pair-user')?.value || '').trim();
      const pairPass = (document.getElementById('reg-pair-pass')?.value || '').trim();
      const errEl = document.getElementById('reg-error');
      const otpBox = document.getElementById('reg-otp-box');
      const otpInput = document.getElementById('reg-otp-input');
      const submitBtn = document.getElementById('btn-reg-submit');

      if (!isAllowedEmailDomain(email)) {
        errEl.textContent = 'Debes ingresar un correo válido (@gmail, @icloud, @hotmail, @outlook o @yahoo).';
        errEl.classList.remove('hidden');
        return;
      }
      const subPassErr = validateStrongPassword(password);
      if (subPassErr) {
        errEl.textContent = subPassErr;
        errEl.classList.remove('hidden');
        return;
      }
      const subPairErr = validateStrongPassword(pairPass);
      if (subPairErr) {
        errEl.textContent = 'Segundo acceso: ' + subPairErr;
        errEl.classList.remove('hidden');
        return;
      }
      if (!pairUser || !pairPass) {
        errEl.textContent = mode === 'usuario'
          ? 'Completa el usuario y la clave del Vendedor.'
          : 'Completa el usuario y la clave del Supervisor.';
        errEl.classList.remove('hidden');
        return;
      }
      if (username.toLowerCase() === pairUser.toLowerCase()) {
        errEl.textContent = 'El usuario Supervisor y el usuario Vendedor deben ser distintos.';
        errEl.classList.remove('hidden');
        return;
      }

      const sellerObj = mode === 'usuario'
        ? { name: pairName || name, username: pairUser, password: pairPass }
        : { name, username, password };
      const supObj = mode === 'usuario'
        ? { name, username, password }
        : { name: pairName || name, username: pairUser, password: pairPass };

      if ((state.users || []).some(usr => usr.username.toLowerCase() === sellerObj.username.toLowerCase())) {
        errEl.textContent = `El usuario "${sellerObj.username}" ya existe.`;
        errEl.classList.remove('hidden');
        return;
      }
      const existingMasterSup = String((state.supervisorAuth && state.supervisorAuth.username) || 'Srt01').toLowerCase();
      if (supObj.username.toLowerCase() === existingMasterSup || supObj.username.toLowerCase() === 'srt01') {
        errEl.textContent = 'Ese usuario de Supervisor está reservado para la Tienda Master.';
        errEl.classList.remove('hidden');
        return;
      }
      const supTaken = Object.values(state.userWorkspaces || {}).some(
        ws => ws && ws.supervisor && String(ws.supervisor.username || '').toLowerCase() === supObj.username.toLowerCase()
      );
      if (supTaken) {
        errEl.textContent = `El usuario Supervisor "${supObj.username}" ya está en uso.`;
        errEl.classList.remove('hidden');
        return;
      }

      const regPhoneRaw = (document.getElementById('reg-phone')?.value || '').trim();
      const regPairPhoneRaw = (document.getElementById('reg-pair-phone')?.value || '').trim();
      const regPhoneDigits = regPhoneRaw.replace(/\D/g, '');
      if (otpBox.classList.contains('hidden')) {
        errEl.classList.add('hidden');
        if (regPhoneRaw && regPhoneDigits.length < 10) {
          errEl.textContent = 'Revisa tu número de WhatsApp (ej. 0414 + 7 dígitos).';
          errEl.classList.remove('hidden');
          return;
        }
        const sent = await sendEmailOtp('register', email, name || username);
        if (!sent.ok) {
          errEl.textContent = sent.error;
          errEl.classList.remove('hidden');
          return;
        }
        document.getElementById('reg-otp-email-lbl').textContent = email;
        otpBox.classList.remove('hidden');
        otpInput.required = true;
        submitBtn.textContent = 'Verificar Correo y Crear Cuenta';
        showToast('Código de 6 dígitos enviado a tu Gmail');
        return;
      }

      if (!verifyEmailOtp('register', otpInput.value.trim())) {
        errEl.textContent = 'El código ingresado no es correcto.';
        errEl.classList.remove('hidden');
        return;
      }

      state.users = state.users || [];
      const sellerKey = sellerObj.username.toLowerCase();
      if (Array.isArray(state.deletedUsers)) state.deletedUsers = state.deletedUsers.filter(x => x !== sellerKey);
      const countryCode = (document.getElementById('reg-country')?.value || 'VE').toUpperCase();
      const newSellerRecord = {
        username: sellerObj.username,
        password: sellerObj.password,
        email,
        name: sellerObj.name || sellerObj.username,
        role: 'Cajero',
        licenseKey: '',
        trialDays: 5,
        trialEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        storeCode: getUserStoreCode(sellerObj.username),
        countryCode,
        veState: countryCode === 'VE' ? (document.getElementById('reg-ve-state')?.value || '') : '',
        veCity: countryCode === 'VE' ? (document.getElementById('reg-ve-city')?.value || '') : '',
        registeredAt: new Date().toISOString(),
        syncedToSupabase: false
      };
      state.users.push(newSellerRecord);
      state.userWorkspaces = state.userWorkspaces || {};
      const newWs = typeof createBlankWorkspace === 'function'
        ? createBlankWorkspace(newSellerRecord)
        : {};
      const _isSupFirst = (typeof regRoleMode !== 'undefined' && regRoleMode === 'usuario');
      const sellerPhoneVal = _isSupFirst ? regPairPhoneRaw : regPhoneRaw;
      const supPhoneVal = _isSupFirst ? regPhoneRaw : regPairPhoneRaw;
      const savedSupObj = {
        name: supObj.name || 'Supervisor / Coordinador',
        username: supObj.username,
        password: supObj.password,
        email,
        phone: supPhoneVal || '',
        role: 'Supervisor'
      };
      newSellerRecord.phone = sellerPhoneVal || '';
      newWs.supervisor = savedSupObj;
      newSellerRecord.supervisor = { ...savedSupObj };
      newWs.settings = newWs.settings || {};
      newWs.settings.bizPhone = sellerPhoneVal || '';
      newWs.profile = newWs.profile || {};
      if (!newWs.profile.contact && sellerPhoneVal) newWs.profile.contact = sellerPhoneVal;
      state.userWorkspaces[sellerKey] = newWs;
      state.settings = state.settings || {};
      state.settings.cloudSync = state.settings.cloudSync || {};
      state.settings.cloudSync.autoSync = true;
      saveState();
      if (typeof restoreFromIndexedDBIfNeeded === 'function') restoreFromIndexedDBIfNeeded();
      if (typeof pushMasterUsersToSupabase === 'function') await pushMasterUsersToSupabase({ reRegisterUser: sellerKey });
      if (typeof pushUserWorkspaceToSupabase === 'function') await pushUserWorkspaceToSupabase(newSellerRecord);
      if (typeof initSupabaseCloudSync === 'function') initSupabaseCloudSync();
      document.getElementById('form-register').reset();
      updateRegRoleModeUI();
      otpBox.classList.add('hidden');
      otpInput.required = false;
      submitBtn.textContent = 'Enviar Código al Gmail y Crear Cuenta';
      const wantRememberReg = !!(document.getElementById('reg-remember-always')?.checked);
      showAuthView('login');
      document.getElementById('login-user').value = sellerObj.username;
      showToast(`¡Registro exitoso! Este es un modo prueba por 5 días. Vendedor: ${sellerObj.username} | Supervisor: ${supObj.username}`);
      if (wantRememberReg && window.ctkQuickAccess && typeof window.ctkQuickAccess.openSetupPinModal === 'function') {
        setTimeout(() => window.ctkQuickAccess.openSetupPinModal({ ...newSellerRecord, ownerKey: sellerKey }), 350);
      }
    });



    document.getElementById('form-activate-license').addEventListener('submit', (e) => {
      e.preventDefault();
      const key = document.getElementById('act-license-key').value.trim().toUpperCase();
      const errEl = document.getElementById('act-license-err');
      const licObj = (state.licenses || []).find(l => l.key === key && l.active);
      if (!licObj) {
        errEl.textContent = 'Licencia inválida o suspendida.';
        errEl.classList.remove('hidden');
        return;
      }
      if (pendingLicenseUser) {
        pendingLicenseUser.licenseKey = key;
        activeSessionUser = pendingLicenseUser;
        if (pendingLicenseUser.name) state.profile.name = pendingLicenseUser.name;
        saveState();
        saveActiveSession('pos');
      }
      document.getElementById('login-screen').classList.add('hidden');
      showToast('Licencia activada. ¡Bienvenido!');
      syncOfficialBcvRate(false);
    });

    document.getElementById('form-reset').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('reset-email').value.trim().toLowerCase();
      const newPass = document.getElementById('reset-new-pass').value.trim();
      const errEl = document.getElementById('reset-error');
      const otpBox = document.getElementById('reset-otp-box');
      const otpInput = document.getElementById('reset-otp-input');
      const submitBtn = document.getElementById('btn-reset-submit');

      if (!isAllowedEmailDomain(email)) {
        errEl.textContent = 'Ingresa un correo válido (@gmail, @icloud, @hotmail, @outlook o @yahoo).';
        errEl.classList.remove('hidden');
        return;
      }
      const matchedUsers = (state.users || []).filter(u => (u.email || '').trim().toLowerCase() === email);
      const usr = matchedUsers[0] || null;
      const isMainEmail = (state.auth.email || '').trim().toLowerCase() === email;
      const isAdminEmail = ((state.adminAuth && state.adminAuth.email) || '').trim().toLowerCase() === email;
      if (!isAdminEmail) {
        const rstPassErr = validateStrongPassword(newPass);
        if (rstPassErr) {
          errEl.textContent = rstPassErr;
          errEl.classList.remove('hidden');
          return;
        }
      }
      if (matchedUsers.length === 0 && !isMainEmail && !isAdminEmail) {
        errEl.textContent = 'No existe ningún usuario registrado con ese correo.';
        errEl.classList.remove('hidden');
        return;
      }
      if (newPass.length < 4) {
        errEl.textContent = 'La nueva contraseña debe tener al menos 4 caracteres.';
        errEl.classList.remove('hidden');
        return;
      }

      if (otpBox && otpBox.classList.contains('hidden')) {
        errEl.classList.add('hidden');
        const sent = await sendEmailOtp('reset', email, (usr && (usr.name || usr.username)) || 'Usuario');
        if (!sent.ok) {
          errEl.textContent = sent.error;
          errEl.classList.remove('hidden');
          return;
        }
        document.getElementById('reset-otp-email-lbl').textContent = email;
        otpBox.classList.remove('hidden');
        otpInput.required = true;
        if (submitBtn) submitBtn.textContent = 'Verificar Código y Restablecer';
        showToast('Código de 6 dígitos enviado a tu Gmail');
        return;
      }

      if (!verifyEmailOtp('reset', otpInput ? otpInput.value.trim() : '')) {
        errEl.textContent = 'El código ingresado no es correcto.';
        errEl.classList.remove('hidden');
        return;
      }

      matchedUsers.forEach(u => { u.password = newPass; });
      if (isMainEmail || matchedUsers.some(u => u.username === state.auth.username)) {
        state.auth.password = newPass;
      }
      if (isAdminEmail && state.adminAuth) {
        state.adminAuth.password = newPass;
      }
      saveState();
      if (typeof pushMasterUsersToSupabase === 'function') {
        await pushMasterUsersToSupabase();
      } else if (typeof syncWithSupabaseCloud === 'function') {
        syncWithSupabaseCloud(true);
      }
      document.getElementById('form-reset').reset();
      if (otpBox) otpBox.classList.add('hidden');
      if (otpInput) otpInput.required = false;
      if (submitBtn) submitBtn.textContent = 'Enviar Código al Gmail y Restablecer';
      showAuthView('login');
      showToast('Contraseña restablecida con éxito');
    });

    // =========================================================================
    // TEMA DINÁMICO Y MENÚ CONFIGURABLE
    // =========================================================================
    const THEME_PALETTES = {
      blue:    { name: 'Azul Real',    dark: '#172554', main: '#2563eb', hover: '#1d4ed8', light: '#eff6ff', border: '#bfdbfe', text: '#1d4ed8' },
      indigo:  { name: 'Índigo',       dark: '#1e1b4b', main: '#4f46e5', hover: '#4338ca', light: '#eef2ff', border: '#c7d2fe', text: '#4338ca' },
      violet:  { name: 'Violeta',      dark: '#2e1065', main: '#7c3aed', hover: '#6d28d9', light: '#f5f3ff', border: '#ddd6fe', text: '#6d28d9' },
      emerald: { name: 'Esmeralda',    dark: '#022c22', main: '#059669', hover: '#047857', light: '#ecfdf5', border: '#a7f3d0', text: '#047857' },
      teal:    { name: 'Turquesa',     dark: '#042f2e', main: '#0d9488', hover: '#0f766e', light: '#f0fdfa', border: '#99f6e4', text: '#0f766e' },
      cyan:    { name: 'Cian',         dark: '#083344', main: '#0891b2', hover: '#0e7490', light: '#ecfeff', border: '#a5f3fc', text: '#0e7490' },
      rose:    { name: 'Carmesí',      dark: '#4c0519', main: '#e11d48', hover: '#be123c', light: '#fff1f2', border: '#fecdd3', text: '#be123c' },
      orange:  { name: 'Naranja',      dark: '#431407', main: '#ea580c', hover: '#c2410c', light: '#fff7ed', border: '#fed7aa', text: '#c2410c' },
      amber:   { name: 'Ámbar',        dark: '#451a03', main: '#d97706', hover: '#b45309', light: '#fffbeb', border: '#fde68a', text: '#b45309' },
      slate:    { name: 'Grafito',           dark: '#0f172a', main: '#334155', hover: '#1e293b', light: '#f8fafc', border: '#cbd5e1', text: '#334155' },
      telegram: { name: 'Telegram',          dark: '#1c2a3a', main: '#2aabee', hover: '#229ed9', light: '#e8f6fd', border: '#b3e2f9', text: '#0088cc' },
      tgdark:   { name: 'Telegram Noche',    dark: '#17212b', main: '#5288c1', hover: '#4074aa', light: '#1f2c38', border: '#2f4152', text: '#6ab3f3' },
      whatsapp: { name: 'Verde Mensajería',  dark: '#075e54', main: '#128c7e', hover: '#0e7468', light: '#e7f8f3', border: '#a7e8d8', text: '#075e54' },
      midnight: { name: 'Medianoche Neón',   dark: '#090d16', main: '#6366f1', hover: '#4f46e5', light: '#eef2ff', border: '#c7d2fe', text: '#4f46e5' }
    };



    const ICON_OPTIONS = [
      { id: 'shopping-cart', label: 'Carrito' },
      { id: 'package', label: 'Productos / Caja' },
      { id: 'plus-circle', label: 'Agregar (+)' },
      { id: 'pencil', label: 'Editar (Lápiz)' },
      { id: 'calendar-range', label: 'Calendario' },
      { id: 'arrow-left-right', label: 'Transacciones' },
      { id: 'file-check-2', label: 'Factura / Cierre' },
      { id: 'calculator', label: 'Calculadora' },
      { id: 'user', label: 'Usuario' },
      { id: 'settings', label: 'Ajustes' },
      { id: 'star', label: 'Estrella' },
      { id: 'truck', label: 'Camión / Proveedor' },
      { id: 'wallet', label: 'Billetera' },
      { id: 'tags', label: 'Etiquetas' },
      { id: 'clipboard-list', label: 'Lista' },
      { id: 'store', label: 'Tienda' }
    ];

    const MENU_PALETTES_LIST = [
      { name: 'Azul Real',   bg: '#172554', accent: '#2563eb', text: '#f8fafc' },
      { name: 'Índigo',      bg: '#1e1b4b', accent: '#4f46e5', text: '#f8fafc' },
      { name: 'Esmeralda',   bg: '#022c22', accent: '#059669', text: '#ecfdf5' },
      { name: 'Turquesa',    bg: '#042f2e', accent: '#0d9488', text: '#f0fdfa' },
      { name: 'Carmesí',     bg: '#4c0519', accent: '#e11d48', text: '#fff1f2' },
      { name: 'Ámbar',       bg: '#451a03', accent: '#d97706', text: '#fffbeb' },
      { name: 'Violeta',     bg: '#2e1065', accent: '#7c3aed', text: '#f5f3ff' },
      { name: 'Claro Apple',      bg: '#ffffff', accent: '#007aff', text: '#0f172a' },
      { name: 'Telegram',         bg: '#229ed9', accent: '#17212b', text: '#ffffff' },
      { name: 'Telegram Noche',   bg: '#17212b', accent: '#5288c1', text: '#e8f0f7' },
      { name: 'Verde Mensajería', bg: '#075e54', accent: '#25d366', text: '#f0fdf4' }
    ];


    const APP_ICONS_LIST = [
      { id: 'azul-real',      name: 'Azul Real (Oficial)', src: '/icons/azul-real.png' },
      { id: 'telegram',       name: 'Telegram Cielo',      src: '/icons/telegram.png' },
      { id: 'oscuro-cian',    name: 'Oscuro Cian Neón',    src: '/icons/oscuro-cian.png' },
      { id: 'grafito-dorado', name: 'Grafito Dorado',      src: '/icons/grafito-dorado.png' },
      { id: 'esmeralda',      name: 'Verde Esmeralda',     src: '/icons/esmeralda.png' },
      { id: 'indigo-violeta', name: 'Índigo Violeta',      src: '/icons/indigo-violeta.png' },
      { id: 'blanco-ios',     name: 'Blanco iOS',          src: '/icons/blanco-ios.png' },
      { id: 'coral-naranja',  name: 'Coral Naranja',       src: '/icons/coral-naranja.png' }
    ];

    function applyAppIcon(iconId) {
      const id = iconId || (state.uiConfig && state.uiConfig.appIcon) || 'azul-real';
      const found = APP_ICONS_LIST.find(i => i.id === id) || APP_ICONS_LIST[0];
      const useTransparentDefault = (found.id === 'azul-real');
      const headerSrc = useTransparentDefault ? '/logo-ctk-blanco.png' : found.src;
      const welcomeSrc = useTransparentDefault ? '/icon-192.png' : found.src;

      ['login-logo-img', 'header-logo-img', 'drawer-logo-img'].forEach(elId => {
        const img = document.getElementById(elId);
        if (img) img.src = headerSrc;
      });
      const wImg = document.getElementById('welcome-logo-img');
      if (wImg) wImg.src = welcomeSrc;

      document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(link => {
        link.href = found.src;
      });
    }

    function applyMenuPaletteCss() {
      const mp = state.uiConfig && state.uiConfig.menuPalette;
      let el = document.getElementById('dynamic-menu-palette-style');
      if (!el) {
        el = document.createElement('style');
        el.id = 'dynamic-menu-palette-style';
        document.head.appendChild(el);
      }
      if (!mp) {
        el.textContent = '';
        return;
      }
      el.textContent = `
        #side-drawer, #compact-rail-nav, #bottom-dock-nav { background-color: ${mp.bg} !important; color: ${mp.text} !important; }
        #side-drawer .drawer-menu-item, #compact-rail-nav .alt-menu-item, #bottom-dock-nav .alt-menu-item { color: ${mp.text} !important; }
        #side-drawer .drawer-menu-item.bg-blue-600\/25,
        #side-drawer .drawer-menu-item.bg-blue-600,
        #compact-rail-nav .alt-menu-item.bg-blue-600,
        #bottom-dock-nav .alt-menu-item.bg-blue-600,
        #top-horizontal-nav .alt-menu-item.bg-blue-600 { background-color: ${mp.accent} !important; color: #ffffff !important; border-color: ${mp.accent} !important; }
      `;
    }

    const DESIGN_THEMES = [
      { id: 'wink',      name: 'Wink Limpio',        desc: 'Estilo POS moderno ultra limpio, blanco con acentos azul/esmeralda' },
      { id: 'modern',    name: 'Moderno Suave',      desc: 'Tarjetas redondeadas y sombras suaves' },
      { id: 'dark',      name: 'Oscuro Nocturno',    desc: 'Modo oscuro completo para trabajar de noche' },
      { id: 'ios',       name: 'iOS Glass',          desc: 'Cristal translúcido y bordes suaves Apple' },
      { id: 'windows',   name: 'Windows 11 Fluent',  desc: 'Superficies Mica y líneas definidas' },
      { id: 'corporate', name: 'Corporativo Recto',  desc: 'Esquinas rectas y contraste ejecutivo' },
      { id: 'minimal',   name: 'Minimalista Plano',  desc: 'Sin sombras, ultra limpio y ligero' },
      { id: 'emerald',   name: 'Esmeralda Ejecutivo', desc: 'Fondo menta suave con barra verde esmeralda' },
      { id: 'amber',     name: 'Ámbar Dorado',        desc: 'Tonos cálidos marfil y dorado elegante' },
      { id: 'rose',      name: 'Rosa Coral Moderno',  desc: 'Estética boutique con detalles coral' },
      { id: 'ocean',         name: 'Océano Zafiro',      desc: 'Gradiente azul zafiro cristalino' },
      { id: 'telegram',      name: 'Telegram Clásico',   desc: 'Azul cielo Telegram, burbujas limpias y botones suaves' },
      { id: 'telegram-dark', name: 'Telegram Noche',     desc: 'Modo nocturno oficial azul pizarra estilo Telegram' },
      { id: 'pastel',        name: 'Pastel Suave',       desc: 'Fondo crema lavanda con tarjetas amigables' },
      { id: 'neobrutal',     name: 'Contraste Fuerte',   desc: 'Bordes marcados y apariencia moderna de alto contraste' },
      { id: 'nord',          name: 'Nórdico Frío',       desc: 'Paleta ártica serena con tonos gris azulado' },
      { id: 'cyber-slate',   name: 'Grafito Eléctrico',  desc: 'Pizarra moderna oscura con acentos cian eléctrico' },
      { id: 'crimson-gold',  name: 'Borgoña y Oro',      desc: 'Rojo vino elegante con detalles dorados' },
      { id: 'mint-pro',      name: 'Menta Corporativa',  desc: 'Verde menta fresco y profesional de alto contraste' },
      { id: 'royal-purple',  name: 'Púrpura Imperial',   desc: 'Violeta profundo con tarjetas lavanda limpias' },
      { id: 'coffee-warm',   name: 'Café Espresso',      desc: 'Tonos café y caramelo cálidos tipo boutique' },
      { id: 'sunset-coral',  name: 'Atardecer Coral',    desc: 'Naranja coral vibrante con fondo crema suave' }
    ];

    const BAR_STYLES = [
      { id: 'solid-dark',   name: '1. Barra Sólida Oscura' },
      { id: 'gradient',     name: '2. Barra Degradada' },
      { id: 'clean-white',  name: '3. Barra Blanca Minimal' },
      { id: 'floating',     name: '4. Barra Flotante' },
      { id: 'compact',      name: '5. Barra Compacta' },
      { id: 'ios-blur',     name: '6. Barra iOS Translúcida' }
    ];

    const POS_BLOCK_LABELS = {
      'pos-block-search': 'Buscador y Escáner',
      'pos-block-cats': 'Barra de Categorías',
      'pos-product-grid': 'Cuadrícula / Lista de Productos'
    };

    function applyDesignAndLayout() {
      const ui = state.uiConfig || {};
      const design = ui.designTheme || 'modern';
      const bar = ui.barStyle || 'solid-dark';
      const posLayout = ui.posLayout || 'cat-left';
      const blockOrder = ui.posBlockOrder || ['pos-block-search', 'pos-block-cats', 'pos-product-grid'];

      document.body.classList.remove('theme-dark', 'theme-telegram-dark', 'theme-telegram', 'theme-wink', 'theme-emerald', 'theme-amber', 'theme-rose', 'theme-ocean');
      if (['emerald', 'amber', 'rose', 'ocean'].includes(design)) {
        document.body.classList.add('theme-' + design);
      }

      // 1. Apply Bar Style to #main-header
      const hdr = document.getElementById('main-header');
      if (hdr) {
        hdr.className = 'sticky top-0 z-30 transition-all ';
        if (bar === 'clean-white') {
          hdr.className += 'bg-white text-slate-900 border-b border-slate-200 shadow-xs';
        } else if (bar === 'gradient') {
          hdr.className += 'bg-gradient-to-r from-blue-950 via-blue-800 to-indigo-900 text-white shadow-md';
        } else if (bar === 'floating') {
          hdr.className += 'bg-blue-950 text-white shadow-xl mx-2 sm:mx-4 mt-2 rounded-2xl border border-blue-800';
        } else if (bar === 'compact') {
          hdr.className += 'bg-blue-950 text-white shadow-sm py-0 text-xs border-b border-blue-900';
        } else if (bar === 'ios-blur') {
          hdr.className += 'bg-slate-900/80 backdrop-blur-xl text-white border-b border-white/15 shadow-sm';
        } else {
          hdr.className += 'bg-blue-950 text-white shadow-md border-b border-blue-900';
        }
      }

      // 2. Apply POS Layout (Catalog vs Order)
      const viewPos = document.getElementById('view-pos');
      const colCat = document.getElementById('pos-col-catalog');
      const colOrd = document.getElementById('pos-col-order');
      if (viewPos && colCat && colOrd) {
        if (posLayout === 'order-left') {
          viewPos.className = 'tab-view grid grid-cols-1 lg:grid-cols-12 gap-4 items-start';
          colCat.className = 'lg:col-span-7 xl:col-span-8 flex flex-col gap-3 lg:order-2';
          colOrd.className = 'lg:col-span-5 xl:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:sticky lg:top-20 max-h-[calc(100vh-6.5rem)] lg:order-1';
        } else if (posLayout === 'stacked') {
          viewPos.className = 'tab-view flex flex-col gap-4';
          colCat.className = 'w-full flex flex-col gap-3 order-2';
          colOrd.className = 'w-full bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col order-1';
        } else {
          viewPos.className = 'tab-view grid grid-cols-1 lg:grid-cols-12 gap-4 items-start';
          colCat.className = 'lg:col-span-7 xl:col-span-8 flex flex-col gap-3';
          colOrd.className = 'lg:col-span-5 xl:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:sticky lg:top-20 max-h-[calc(100vh-6.5rem)]';
        }

        // Reorder inner blocks of catalog
        blockOrder.forEach(bid => {
          const el = document.getElementById(bid);
          if (el) colCat.appendChild(el);
        });
      }

      // 3. Apply Global Design Theme CSS (FIX v10.7.4: NO forzar theme-wink sobre otros temas)
      document.body.classList.remove('theme-dark', 'theme-telegram-dark', 'theme-wink');
      document.body.style.backgroundColor = '';
      document.body.style.background = '';
      if (design === 'dark') document.body.classList.add('theme-dark');
      else if (design === 'telegram-dark') document.body.classList.add('theme-telegram-dark');
      else if (design === 'wink') document.body.classList.add('theme-wink');
      // Sync mobile browser / PWA status bar color with active theme
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', design === 'dark' ? '#000000' : (design === 'telegram-dark' ? '#0e1621' : '#0f172a'));
      }
      let designCss = '';
      if (design === 'dark') {
        designCss = `
          html, body { background: #000000 !important; background-image: none !important; color: #f5f5f7 !important; }
        `;
      } else if (design === 'ios') {
        designCss = `
          main .rounded-2xl { border-radius: 1.5rem !important; }
          main .bg-white { background-color: rgba(255,255,255,0.85) !important; backdrop-filter: blur(12px); }
        `;
      } else if (design === 'windows') {
        designCss = `
          body { background-color: #f3f6fb !important; }
          main .rounded-2xl { border-radius: 0.75rem !important; }
        `;
      } else if (design === 'corporate') {
        designCss = `
          main .rounded-2xl, main .rounded-xl { border-radius: 0.25rem !important; }
          main .border-slate-200 { border-color: #94a3b8 !important; }
        `;
      } else if (design === 'minimal') {
        designCss = `
          main .shadow-sm, main .shadow-xs, main .shadow-md { box-shadow: none !important; }
        `;
      } else if (design === 'telegram') {
        designCss = `
          body { background: linear-gradient(180deg, #e8f4fc 0%, #dcecf7 100%) !important; color: #17212b !important; }
          #main-header { background: linear-gradient(90deg, #2aabee 0%, #229ed9 100%) !important; color: #ffffff !important; border-bottom: 1px solid #1c8dc4 !important; }
          main .rounded-2xl { border-radius: 1.25rem !important; }
          main .bg-white { background-color: #ffffff !important; border: 1px solid #d5e6f2 !important; box-shadow: 0 2px 10px rgba(42,171,238,0.10) !important; }
          main .bg-slate-50 { background-color: #f0f8fe !important; border-color: #d5e6f2 !important; }
          main input, main select { background-color: #f4faff !important; border-color: #b7dcf2 !important; border-radius: 0.9rem !important; }
          main .bg-blue-600 { background-color: #2aabee !important; }
          main .bg-blue-600:hover { background-color: #229ed9 !important; }
        `;
      } else if (design === 'telegram-dark') {
        designCss = `
          html, body { background: #0e1621 !important; background-image: none !important; color: #f5f5f7 !important; }
          main .rounded-2xl { border-radius: 1.15rem !important; }
          main .bg-blue-600 { background-color: #5288c1 !important; }
          main .bg-blue-600:hover { background-color: #4074aa !important; }
        `;
      } else if (design === 'pastel') {
        designCss = `
          body { background: linear-gradient(135deg, #fdf4ff 0%, #f0f9ff 50%, #f0fdf4 100%) !important; color: #334155 !important; }
          main .rounded-2xl { border-radius: 1.5rem !important; }
          main .bg-white { background-color: rgba(255,255,255,0.92) !important; border-color: #e9d5ff !important; box-shadow: 0 4px 14px rgba(168,85,247,0.08) !important; }
        `;
      } else if (design === 'neobrutal') {
        designCss = `
          body { background-color: #fefce8 !important; color: #0f172a !important; }
          main .bg-white, main .bg-slate-50 { border: 2px solid #0f172a !important; box-shadow: 3px 3px 0 #0f172a !important; }
          main .rounded-2xl, main .rounded-xl { border-radius: 0.65rem !important; }
        `;
      } else if (design === 'emerald') {
        designCss = `
          html, body { background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%) !important; color: #064e3b !important; }
          #main-header { background: linear-gradient(90deg, #064e3b 0%, #059669 100%) !important; color: #ffffff !important; border-bottom: 1px solid #047857 !important; }
          main .bg-blue-600, main .bg-indigo-600, .bg-blue-600 { background-color: #059669 !important; }
          main .text-blue-600, main .text-indigo-600 { color: #047857 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #a7f3d0 !important; }
        `;
      } else if (design === 'amber') {
        designCss = `
          html, body { background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%) !important; color: #451a03 !important; }
          #main-header { background: linear-gradient(90deg, #78350f 0%, #d97706 100%) !important; color: #ffffff !important; border-bottom: 1px solid #b45309 !important; }
          main .bg-blue-600, main .bg-indigo-600, .bg-blue-600 { background-color: #d97706 !important; }
          main .text-blue-600, main .text-indigo-600 { color: #b45309 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #fde68a !important; }
        `;
      } else if (design === 'rose') {
        designCss = `
          html, body { background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%) !important; color: #4c0519 !important; }
          #main-header { background: linear-gradient(90deg, #881337 0%, #e11d48 100%) !important; color: #ffffff !important; border-bottom: 1px solid #be123c !important; }
          main .bg-blue-600, main .bg-indigo-600, .bg-blue-600 { background-color: #e11d48 !important; }
          main .text-blue-600, main .text-indigo-600 { color: #be123c !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #fecdd3 !important; }
        `;
      } else if (design === 'ocean') {
        designCss = `
          html, body { background: linear-gradient(135deg, #eff6ff 0%, #bae6fd 100%) !important; color: #0c4a6e !important; }
          #main-header { background: linear-gradient(90deg, #0c4a6e 0%, #0284c7 100%) !important; color: #ffffff !important; border-bottom: 1px solid #0369a1 !important; }
          main .bg-blue-600, main .bg-indigo-600, .bg-blue-600 { background-color: #0284c7 !important; }
          main .text-blue-600, main .text-indigo-600 { color: #0369a1 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #bae6fd !important; }
        `;
      } else if (design === 'modern') {
        designCss = `
          html, body { background: #f1f5f9 !important; color: #0f172a !important; }
          main .rounded-2xl { border-radius: 1rem !important; box-shadow: 0 4px 16px rgba(15,23,42,0.06) !important; }
        `;
      } else if (design === 'nord') {
        designCss = `
          html, body { background: #eceff4 !important; color: #2e3440 !important; }
          #main-header { background: #2e3440 !important; color: #eceff4 !important; border-bottom: 1px solid #3b4252 !important; }
          main .bg-white { background-color: #f8fafc !important; border-color: #d8dee9 !important; }
          main .bg-slate-50 { background-color: #e5e9f0 !important; border-color: #d8dee9 !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #5e81ac !important; color: #ffffff !important; }
          main .bg-blue-600:hover, .bg-blue-600:hover { background-color: #4c6f9b !important; }
          main .text-blue-600, main .text-indigo-600 { color: #5e81ac !important; }
        `;
      } else if (design === 'cyber-slate') {
        designCss = `
          html, body { background: linear-gradient(135deg, #0b1120 0%, #0f172a 100%) !important; color: #e2e8f0 !important; }
          #main-header { background: linear-gradient(90deg, #020617 0%, #0f172a 100%) !important; color: #38bdf8 !important; border-bottom: 1px solid #1e293b !important; }
          main .bg-white { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important; }
          main .bg-slate-50, main .bg-slate-100 { background-color: #0f172a !important; color: #e2e8f0 !important; border-color: #334155 !important; }
          main .text-slate-800, main .text-slate-900, main .text-slate-700 { color: #f1f5f9 !important; }
          main .text-slate-500, main .text-slate-600 { color: #94a3b8 !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #0284c7 !important; color: #ffffff !important; }
          main .text-blue-600, main .text-indigo-600 { color: #38bdf8 !important; }
          main input, main select, main textarea { background-color: #0f172a !important; color: #f8fafc !important; border-color: #334155 !important; }
        `;
      } else if (design === 'crimson-gold') {
        designCss = `
          html, body { background: linear-gradient(135deg, #fef2f2 0%, #fffbeb 100%) !important; color: #450a0a !important; }
          #main-header { background: linear-gradient(90deg, #450a0a 0%, #7f1d1d 100%) !important; color: #fef3c7 !important; border-bottom: 2px solid #d97706 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #fecaca !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #991b1b !important; color: #ffffff !important; }
          main .bg-blue-600:hover, .bg-blue-600:hover { background-color: #7f1d1d !important; }
          main .text-blue-600, main .text-indigo-600 { color: #b45309 !important; }
          main .border-blue-200, main .border-blue-500 { border-color: #fcd34d !important; }
        `;
      } else if (design === 'mint-pro') {
        designCss = `
          html, body { background: linear-gradient(135deg, #f0fdfa 0%, #dcfce7 100%) !important; color: #064e3b !important; }
          #main-header { background: linear-gradient(90deg, #065f46 0%, #10b981 100%) !important; color: #ffffff !important; border-bottom: 1px solid #047857 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #99f6e4 !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #10b981 !important; color: #ffffff !important; }
          main .bg-blue-600:hover, .bg-blue-600:hover { background-color: #059669 !important; }
          main .text-blue-600, main .text-indigo-600 { color: #047857 !important; }
          main .bg-blue-50, main .bg-indigo-50 { background-color: #ecfdf5 !important; }
        `;
      } else if (design === 'royal-purple') {
        designCss = `
          html, body { background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%) !important; color: #3b0764 !important; }
          #main-header { background: linear-gradient(90deg, #3b0764 0%, #7e22ce 100%) !important; color: #ffffff !important; border-bottom: 1px solid #6b21a8 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #e9d5ff !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #9333ea !important; color: #ffffff !important; }
          main .bg-blue-600:hover, .bg-blue-600:hover { background-color: #7e22ce !important; }
          main .text-blue-600, main .text-indigo-600 { color: #7e22ce !important; }
          main .bg-blue-50, main .bg-indigo-50 { background-color: #faf5ff !important; }
        `;
      } else if (design === 'coffee-warm') {
        designCss = `
          html, body { background: linear-gradient(135deg, #fafaf9 0%, #f5f0eb 100%) !important; color: #292524 !important; }
          #main-header { background: linear-gradient(90deg, #292524 0%, #57534e 100%) !important; color: #fef3c7 !important; border-bottom: 2px solid #b45309 !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #e7e5e4 !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #b45309 !important; color: #ffffff !important; }
          main .bg-blue-600:hover, .bg-blue-600:hover { background-color: #92400e !important; }
          main .text-blue-600, main .text-indigo-600 { color: #92400e !important; }
          main .bg-blue-50, main .bg-indigo-50 { background-color: #fffbeb !important; }
        `;
      } else if (design === 'sunset-coral') {
        designCss = `
          html, body { background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%) !important; color: #431407 !important; }
          #main-header { background: linear-gradient(90deg, #7c2d12 0%, #ea580c 100%) !important; color: #ffffff !important; border-bottom: 1px solid #c2410c !important; }
          main .bg-white { background-color: #ffffff !important; border-color: #fed7aa !important; }
          main .bg-blue-600, .bg-blue-600, .bg-indigo-600 { background-color: #f97316 !important; color: #ffffff !important; }
          main .bg-blue-600:hover, .bg-blue-600:hover { background-color: #ea580c !important; }
          main .text-blue-600, main .text-indigo-600 { color: #c2410c !important; }
          main .bg-blue-50, main .bg-indigo-50 { background-color: #fff7ed !important; }
        `;
      }
      // v10.7.7 FIX: dynamic-design-style SIEMPRE va al final de <head> para que los colores exactos del tema NO sean pisados por dynamic-theme-style
      let dsEl = document.getElementById('dynamic-design-style');
      if (!dsEl) {
        dsEl = document.createElement('style');
        dsEl.id = 'dynamic-design-style';
      }
      dsEl.textContent = designCss;
      document.head.appendChild(dsEl);
    }

    function applyPageVisuals() {
      const ui = state.uiConfig || {};
      if (ui.pageBg && (!ui.designTheme || ui.designTheme === 'modern')) {
        document.body.style.backgroundColor = ui.pageBg;
      }
      if (ui.loginSubtitle && document.getElementById('auth-subtitle')) {
        document.getElementById('auth-subtitle').textContent = ui.loginSubtitle;
      }
      document.title = (state.settings.bizName || 'CTK Cobros') + ' — Punto de Venta Multimoneda';
      renderHeader();
      applyDesignAndLayout(); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      applyMenuPaletteCss();
      applyAppIcon();
    }

    function ctkShiftHex(hex, factor) {
      const clean = String(hex || '#2563eb').replace('#', '').trim();
      if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#2563eb';
      let r = parseInt(clean.slice(0, 2), 16);
      let g = parseInt(clean.slice(2, 4), 16);
      let b = parseInt(clean.slice(4, 6), 16);
      if (factor < 0) {
        const k = 1 + factor;
        r = Math.max(0, Math.round(r * k));
        g = Math.max(0, Math.round(g * k));
        b = Math.max(0, Math.round(b * k));
      } else {
        r = Math.min(255, Math.round(r + (255 - r) * factor));
        g = Math.min(255, Math.round(g + (255 - g) * factor));
        b = Math.min(255, Math.round(b + (255 - b) * factor));
      }
      return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    }

    
    let _uiPushTimer = null;
    function scheduleGlobalUiPush() {
      if (typeof adminUnlocked === 'undefined' || !adminUnlocked) return;
      state.uiConfig = state.uiConfig || {};
      state.uiConfig._globalUiUpdatedAt = new Date().toISOString();
      clearTimeout(_uiPushTimer);
      _uiPushTimer = setTimeout(() => {
        if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
      }, 600);
    }

    function applyThemeColor(colorKey) {
      applyPageVisuals(); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      let styleEl = document.getElementById('dynamic-theme-style');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'dynamic-theme-style';
        document.head.appendChild(styleEl);
      }
      const ui = state.uiConfig || {};
      const key = colorKey || ui.themeColor || 'blue';
      const mp = ui.menuPalette || null;

      let pal;
      if (key === 'custom') {
        const hex = ui.customColorHex || '#2563eb';
        pal = {
          main: hex,
          hover: ctkShiftHex(hex, -0.15),
          dark: ctkShiftHex(hex, -0.55),
          light: ctkShiftHex(hex, 0.88),
          border: ctkShiftHex(hex, 0.55),
          text: ctkShiftHex(hex, -0.18)
        };
      } else {
        pal = THEME_PALETTES[key] || THEME_PALETTES.blue;
      }

      // Si hay paleta de menú personalizada, también alimenta las variables globales
      const globalAccent = (mp && mp.accent) ? mp.accent : pal.main;
      const globalDark = (mp && mp.bg) ? mp.bg : pal.dark;
      const globalHover = (mp && mp.accent) ? ctkShiftHex(mp.accent, -0.15) : pal.hover;
      const globalLight = (mp && mp.accent) ? ctkShiftHex(mp.accent, 0.88) : pal.light;
      const globalBorder = (mp && mp.accent) ? ctkShiftHex(mp.accent, 0.55) : pal.border;
      const globalText = (mp && mp.accent) ? ctkShiftHex(mp.accent, -0.15) : pal.text;

      // Sincronizar variables CSS en :root para todo el sistema
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--ctk-primary', globalAccent);
      rootStyle.setProperty('--ctk-primary-dark', globalDark);
      rootStyle.setProperty('--ctk-primary-hover', globalHover);
      rootStyle.setProperty('--ctk-primary-light', globalLight);
      rootStyle.setProperty('--ctk-primary-border', globalBorder);
      rootStyle.setProperty('--ctk-primary-text', globalText);

      // Sincronizar barra de estado en PWA/móvil cuando no está en modo oscuro puro
      const design = ui.designTheme || 'modern';
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme && design !== 'dark' && design !== 'telegram-dark') {
        metaTheme.setAttribute('content', globalDark);
      }

      // Si es el tema azul por defecto y no hay paleta de menú personalizada, limpiar overrides
      if (key === 'blue' && !mp) {
        styleEl.textContent = '';
        if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') lucide.createIcons();
        return;
      }

      styleEl.textContent = `
        /* Superficies oscuras y barra superior a nivel de todo el sistema */
        .bg-blue-950, .bg-indigo-950, .bg-slate-900#main-header { background-color: ${globalDark} !important; }
        #main-header.bg-gradient-to-r, .from-blue-950.to-indigo-900 {
          background-image: linear-gradient(90deg, ${globalDark} 0%, ${globalAccent} 100%) !important;
        }
        /* Botones principales y acentos en todos los módulos */
        .bg-blue-600, .bg-blue-700, .bg-indigo-600, .bg-indigo-700, .bg-sky-600,
        #qa-btn-unlock, #btn-setup-pin-save {
          background-color: ${globalAccent} !important;
        }
        .hover\:bg-blue-700:hover, .hover\:bg-blue-600:hover, .hover\:bg-blue-500:hover,
        .hover\:bg-indigo-700:hover, .hover\:bg-indigo-600:hover, .hover\:bg-sky-700:hover {
          background-color: ${globalHover} !important;
        }
        /* Fondos suaves, badges y tarjetas destacadas */
        .bg-blue-50, .bg-blue-100, .bg-indigo-50, .bg-indigo-100 {
          background-color: ${globalLight} !important;
        }
        /* Bordes y anillos de enfoque */
        .border-blue-200, .border-blue-300, .border-blue-400, .border-blue-500,
        .border-indigo-200, .border-indigo-300, .border-indigo-500 {
          border-color: ${globalBorder} !important;
        }
        /* Textos e iconos en todo el sistema */
        .text-blue-600, .text-blue-700, .text-blue-800,
        .text-indigo-600, .text-indigo-700, .text-indigo-800 {
          color: ${globalText} !important;
        }
        .text-blue-600 svg, .text-blue-700 svg, .text-indigo-600 svg, .text-indigo-700 svg {
          stroke: ${globalText} !important;
        }
        /* Drawer / Menú lateral coherente con el color del sistema */
        #drawer-menu .bg-blue-600, #drawer-menu .bg-indigo-600 {
          background-color: ${globalAccent} !important;
          color: #ffffff !important;
        }
        #drawer-menu .bg-blue-600 svg, #drawer-menu .bg-indigo-600 svg {
          stroke: #ffffff !important;
        }
        /* Foco de inputs y selects */
        input:focus, select:focus, textarea:focus {
          border-color: ${globalAccent} !important;
          box-shadow: 0 0 0 2px ${globalLight} !important;
        }
      `;
      if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    }

    let __ctkDesignSyncTimer = null;
    function applyAllSystemDesign(triggerSync = false) {
      applyThemeColor((state.uiConfig && state.uiConfig.themeColor) || 'blue');
      renderDrawerMenu();
      if (typeof renderHome === 'function') renderHome();
      if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') lucide.createIcons();
      if (triggerSync) {
        clearTimeout(__ctkDesignSyncTimer);
        __ctkDesignSyncTimer = setTimeout(() => {
          try { if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false); } catch (_) {}
        }, 700);
      }
    }
    window.applyAllSystemDesign = applyAllSystemDesign;

    function renderIconHtml(item, sizeCls = 'w-4 h-4') {
      if (item.customIconPng) {
        return `<img src="${item.customIconPng}" alt="" class="${sizeCls} object-contain rounded shrink-0" />`;
      }
      return `<i data-lucide="${item.icon || 'star'}" class="${sizeCls} shrink-0"></i>`;
    }

    function handleMenuClick(item) {
      if (!item) return;
      if (item.id === 'add-product') {
        if (!isAdminOrSupervisor()) {
          showToast('Solo el Supervisor o Administrador puede agregar productos', 'warn');
          return;
        }
        switchTab('inventory');
        openProductModal(null);
      } else if (item.id === 'edit-products') {
        if (!isAdminOrSupervisor()) {
          showToast('Solo el Supervisor o Administrador puede editar productos', 'warn');
          return;
        }
        switchTab('inventory');
        showToast('Haz clic en "Editar" en cualquier producto');
      } else if (item.id === 'calc') {
        closeDrawer();
        updateCalcUI();
        document.getElementById('modal-calc').classList.replace('hidden', 'flex');
        lucide.createIcons();
      } else if (item.type === 'custom') {
        openCustomSection(item);
      } else {
        switchTab(item.id);
      }
    }

    function triggerAdminGate() {
      closeDrawer();
      if (adminUnlocked) {
        switchTab('admin');
        return;
      }
      document.getElementById('admin-auth-user').value = '';
      document.getElementById('admin-auth-pass').value = '';
      document.getElementById('admin-auth-err').classList.add('hidden');
      document.getElementById('modal-admin-auth').classList.replace('hidden', 'flex');
    }

    function updateSupervisorBannerUI() {
      const banner = document.getElementById('supervisor-active-banner');
      if (!banner) return;
      if (typeof supervisorUnlocked !== 'undefined' && supervisorUnlocked) {
        banner.classList.remove('hidden');
        const nameEl = document.getElementById('supervisor-active-banner-name');
        if (nameEl) {
          const n = (activeSessionUser && activeSessionUser.name) || (state.profile && state.profile.name) || 'Supervisor / Coordinador';
          nameEl.textContent = n;
        }
      } else {
        banner.classList.add('hidden');
      }
    }

    function closeSupervisorSession() {
      if (!supervisorUnlocked) return;
      const ownerKey = (activeSessionUser && activeSessionUser.ownerKey) || state.activeWorkspaceOwner || 'ctkcobros';
      const ownerUsrObj = (state.users || []).find(usr => String(usr.username || '').toLowerCase() === String(ownerKey).toLowerCase());
      supervisorUnlocked = false;
      adminUnlocked = false;
      if (ownerUsrObj) {
        activeSessionUser = { ...ownerUsrObj, ownerKey: String(ownerUsrObj.username || ownerKey).toLowerCase() };
        state.profile.name = ownerUsrObj.name || ownerUsrObj.username || 'Usuario';
        state.profile.role = ownerUsrObj.role || 'Cajero';
      } else {
        state.profile.role = 'Cajero';
      }
      saveState();
      saveActiveSession(activeTab || 'home');
      if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
      updateSupervisorBannerUI();
      if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
      if (typeof renderInventory === 'function') renderInventory();
      if (MANAGER_ONLY_TABS.has(activeTab)) switchTab('home');
      showToast('Sesión de Supervisor cerrada');
    }

    function triggerSupervisorGate() {
      closeDrawer();
      if (supervisorUnlocked) {
        closeSupervisorSession();
        return;
      }
      const uEl = document.getElementById('sup-auth-user');
      const pEl = document.getElementById('sup-auth-pass');
      const errEl = document.getElementById('sup-auth-err');
      if (uEl) uEl.value = '';
      if (pEl) pEl.value = '';
      if (errEl) errEl.classList.add('hidden');
      const modal = document.getElementById('modal-supervisor-auth');
      if (modal) modal.classList.replace('hidden', 'flex');
      setTimeout(() => uEl?.focus(), 60);
    }

    document.getElementById('btn-close-sup-auth')?.addEventListener('click', () => {
      document.getElementById('modal-supervisor-auth')?.classList.replace('flex', 'hidden');
    });

    document.getElementById('form-modal-supervisor-auth')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = (document.getElementById('sup-auth-user')?.value || '').trim();
      const p = (document.getElementById('sup-auth-pass')?.value || '').trim();
      const errEl = document.getElementById('sup-auth-err');
      let matchedSup = null;
      let matchedOwnerKey = (activeSessionUser && (activeSessionUser.ownerKey || activeSessionUser.username) || 'ctkcobros').toLowerCase();
      const workspaces = state.userWorkspaces || {};
      // 1) Buscar en workspaces locales
      for (const [oKey, ws] of Object.entries(workspaces)) {
        if (ws && ws.supervisor && String(ws.supervisor.username || '').toLowerCase() === u.toLowerCase() && ws.supervisor.password === p) {
          matchedSup = ws.supervisor;
          matchedOwnerKey = oKey;
          break;
        }
      }
      // 2) Buscar en el registro maestro state.users[i].supervisor (respaldo de Supabase)
      if (!matchedSup) {
        for (const usr of (state.users || [])) {
          if (usr && usr.supervisor && String(usr.supervisor.username || '').toLowerCase() === u.toLowerCase() && usr.supervisor.password === p) {
            matchedSup = usr.supervisor;
            matchedOwnerKey = String(usr.username || '').toLowerCase();
            break;
          }
        }
      }
      // 3) Solo Tienda Master (Srt01 / supervisorAuth)
      if (!matchedSup) {
        const sup = state.supervisorAuth || { username: 'Srt01', password: '', email: 'ctkcobros.aplicacion@gmail.com', name: 'Supervisor / Coordinador', role: 'Supervisor' };
        if (u.toLowerCase() === String(sup.username || '').toLowerCase() && p === sup.password) {
          matchedSup = sup;
          matchedOwnerKey = 'ctkcobros';
        }
      }
      if (matchedSup) {
        const ownerUserObj = (state.users || []).find(usr => usr.username.toLowerCase() === matchedOwnerKey);
        if (typeof activateUserWorkspace === 'function') activateUserWorkspace(matchedOwnerKey, ownerUserObj);
        adminUnlocked = false;
        supervisorUnlocked = true;
        activeSessionUser = { username: matchedSup.username, password: matchedSup.password, name: matchedSup.name || 'Supervisor / Coordinador', role: 'Supervisor', email: matchedSup.email, ownerKey: matchedOwnerKey, licenseKey: (ownerUserObj && ownerUserObj.licenseKey) || '' };
        state.profile.name = activeSessionUser.name;
        state.profile.role = 'Supervisor';
        saveState();
        saveActiveSession(activeTab || 'home');
        document.getElementById('modal-supervisor-auth')?.classList.replace('flex', 'hidden');
        if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
        if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
        if (typeof renderInventory === 'function') renderInventory();
        showToast('Modo Supervisor activado: ' + activeSessionUser.name);
      } else if (errEl) {
        errEl.textContent = 'Usuario o clave de Supervisor incorrectos.';
        errEl.classList.remove('hidden');
      }
    });

    function renderDrawerMenu() {
      if (state.uiConfig && Array.isArray(state.uiConfig.menuItems)) {
        state.uiConfig.menuItems = state.uiConfig.menuItems.filter(it => it && it.id !== 'add-product' && it.id !== 'edit-products');
      }
      if (state.uiConfig && Array.isArray(state.uiConfig.menuItems)) {
        if (!state.uiConfig.menuItems.some(it => it && it.id === 'credit')) {
          const iTx = state.uiConfig.menuItems.findIndex(it => it && it.id === 'transactions');
          const cItem = { id: 'credit', label: 'Crédito', icon: 'hand-coins', type: 'builtin' };
          if (iTx !== -1) state.uiConfig.menuItems.splice(iTx + 1, 0, cItem);
          else state.uiConfig.menuItems.push(cItem);
        }
        if (!state.uiConfig.menuItems.some(it => it && it.id === 'cashconfig')) {
          const iSl = state.uiConfig.menuItems.findIndex(it => it && it.id === 'sales');
          const ccItem = { id: 'cashconfig', label: 'Ajustes de Caja', icon: 'wallet', type: 'builtin' };
          if (iSl !== -1) state.uiConfig.menuItems.splice(iSl + 1, 0, ccItem);
          else state.uiConfig.menuItems.push(ccItem);
        }
        if (!state.uiConfig.menuItems.some(it => it && it.id === 'proveedores')) {
          const iCr = state.uiConfig.menuItems.findIndex(it => it && it.id === 'credit');
          const pItem = { id: 'proveedores', label: 'Proveedores y Contactos', icon: 'truck', type: 'builtin', visibility: 'todos' };
          if (iCr !== -1) state.uiConfig.menuItems.splice(iCr + 1, 0, pItem);
          else state.uiConfig.menuItems.push(pItem);
        }
      }
      const allItems = (state.uiConfig && state.uiConfig.menuItems) || [];
      const items = allItems.filter(it => {
        if (!it) return false;
        const vis = it.visibility || '';
        if (vis === 'admin') return !!adminUnlocked;
        if (vis === 'supervisor_admin') return isAdminOrSupervisor();
        if (vis === 'todos') return true;
        return isAdminOrSupervisor() ? true : !MANAGER_ONLY_TABS.has(it.id);
      });
      const style = (state.uiConfig && state.uiConfig.menuStyle) || 'drawer-dark';

      // Apply drawer theme (dark vs light vs cards)
      const aside = document.getElementById('side-drawer');
      const isLight = style === 'drawer-light';
      aside.className = `fixed top-0 left-0 h-full ${style === 'drawer-cards' ? 'w-80' : 'w-72'} ${
        isLight ? 'bg-white text-slate-800 border-r border-slate-200' : 'bg-[#1e2433] text-slate-200 border-r border-slate-700/60'
      } z-50 transform -translate-x-full transition-transform duration-200 ease-out flex flex-col shadow-2xl`;

      const nav = document.getElementById('drawer-nav');
      nav.className = style === 'drawer-cards'
        ? 'flex-1 overflow-y-auto p-3 grid grid-cols-2 gap-2 content-start scrollbar-thin'
        : 'flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin';

      nav.innerHTML = items.map(item => {
        const isCurrent = activeTab === item.id;
        if (style === 'drawer-cards') {
          return `
            <button data-menu-id="${item.id}" class="drawer-menu-item p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 text-xs font-semibold transition ${
              isCurrent ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800/70 text-slate-200 border-slate-700 hover:bg-slate-700'
            }">
              ${renderIconHtml(item, 'w-5 h-5')}
              <span class="line-clamp-2">${item.label}</span>
            </button>
          `;
        }
        return `
          <button data-menu-id="${item.id}" class="drawer-menu-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
            isCurrent
              ? (isLight ? 'bg-blue-600 text-white' : 'bg-blue-600/25 text-white border border-blue-500/40')
              : (isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-300 hover:bg-slate-700/50 hover:text-white')
          }">
            ${renderIconHtml(item, 'w-4 h-4')}
            <span class="truncate">${item.label}</span>
          </button>
        `;
      }).join('') + `
        <div class="${style === 'drawer-cards' ? 'col-span-2' : ''} pt-2 mt-2 border-t ${isLight ? 'border-slate-200' : 'border-slate-700/60'} space-y-1">
          ${supervisorUnlocked ? `
          <button id="drawer-close-supervisor" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition ${isLight ? 'text-rose-700 bg-rose-50 hover:bg-rose-100' : 'text-rose-200 bg-rose-500/15 hover:bg-rose-500/25'}">
            <i data-lucide="log-out" class="w-4 h-4 text-rose-500"></i>
            <span>Cerrar Sesión Supervisor</span>
          </button>
          ` : `
          <button id="drawer-open-supervisor" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isLight ? 'text-indigo-700 hover:bg-indigo-50' : 'text-indigo-300 hover:bg-indigo-500/15 hover:text-indigo-200'}">
            <i data-lucide="user-check" class="w-4 h-4 text-indigo-500"></i>
            <span>Entrar como Supervisor</span>
          </button>
          `}
          ${adminUnlocked ? `
          <button id="drawer-open-admin-dyn" type="button" onclick="switchTab('admin'); if(typeof closeDrawer==='function') closeDrawer();" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition ${isLight ? 'text-rose-700 bg-rose-50 hover:bg-rose-100' : 'text-rose-200 bg-rose-500/15 hover:bg-rose-500/25'}">
            <i data-lucide="shield-check" class="w-4 h-4 text-rose-500"></i>
            <span>Panel Administrador</span>
          </button>
          ` : ''}
          <button id="drawer-tickets-btn-dyn" type="button" onclick="window.openSupTicketsModal && window.openSupTicketsModal(); if(typeof closeDrawer==='function') closeDrawer();" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isLight ? 'text-amber-700 hover:bg-amber-50' : 'text-amber-300 hover:bg-amber-500/15 hover:text-amber-200'}">
            <i data-lucide="ticket" class="w-4 h-4 text-amber-500"></i>
            <span>Tickets de Soporte</span>
          </button>
          <button id="drawer-support-bot-btn-dyn" type="button" onclick="window.openCtkSoporteBot && window.openCtkSoporteBot(); if(typeof closeDrawer==='function') closeDrawer();" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isLight ? 'text-sky-700 hover:bg-sky-50' : 'text-sky-300 hover:bg-sky-500/15 hover:text-sky-200'}">
            <i data-lucide="message-circle-question" class="w-4 h-4 text-sky-500"></i>
            <span>Asistente / Reportar Error</span>
          </button>
          <a id="drawer-whatsapp-link" href="https://wa.me/584145884114" target="_blank" rel="noopener noreferrer" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isLight ? 'text-emerald-700 hover:bg-emerald-50' : 'text-emerald-300 hover:bg-emerald-500/15 hover:text-emerald-200'}">
            <svg class="w-4 h-4 text-emerald-500 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.88 11.88 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.89-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>
            <span>WhatsApp</span>
          </a>
        </div>
      `;

      // Toggle alternative navigation styles (top-bar, bottom-dock, compact-rail)
      const topNav = document.getElementById('top-horizontal-nav');
      const dockNav = document.getElementById('bottom-dock-nav');
      const railNav = document.getElementById('compact-rail-nav');
      const mainEl = document.querySelector('main');

      topNav.classList.add('hidden');
      dockNav.classList.add('hidden');
      railNav.classList.add('hidden');
      mainEl.classList.remove('pl-20', 'pb-20');

      dockNav.className = 'hidden fixed bottom-2 left-1/2 -translate-x-1/2 max-w-[96vw] bg-slate-900/95 backdrop-blur-md text-white px-2 py-1.5 rounded-2xl shadow-2xl border border-slate-700 z-30 flex items-center gap-1 overflow-x-auto';
      if (style === 'top-bar') {
        topNav.classList.remove('hidden');
        topNav.innerHTML = items.map(item => `
          <button data-menu-id="${item.id}" class="alt-menu-item px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${activeTab === item.id ? 'bg-blue-600 text-white' : 'bg-blue-900/60 text-blue-100 hover:bg-blue-800'}">
            ${renderIconHtml(item, 'w-3.5 h-3.5')}
            <span>${item.label}</span>
          </button>
        `).join('');
      } else if (style === 'bottom-dock') {
        dockNav.classList.remove('hidden');
        mainEl.classList.add('pb-20');
        dockNav.innerHTML = items.slice(0, 7).map(item => `
          <button data-menu-id="${item.id}" class="alt-menu-item px-2.5 py-1.5 rounded-xl text-[10px] font-semibold flex flex-col items-center gap-0.5 whitespace-nowrap transition ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'}">
            ${renderIconHtml(item, 'w-4 h-4')}
            <span class="max-w-[60px] truncate">${item.label.split(' ')[0]}</span>
          </button>
        `).join('');
      } else if (style === 'ios-glass') {
        dockNav.classList.remove('hidden');
        dockNav.className = 'fixed bottom-3 left-1/2 -translate-x-1/2 max-w-[96vw] bg-white/80 backdrop-blur-xl text-slate-800 px-3 py-2 rounded-3xl shadow-xl border border-white/60 z-30 flex items-center gap-2 overflow-x-auto';
        mainEl.classList.add('pb-24');
        dockNav.innerHTML = items.slice(0, 7).map(item => `
          <button data-menu-id="${item.id}" class="alt-menu-item px-3 py-1.5 rounded-2xl text-[10px] font-semibold flex flex-col items-center gap-0.5 whitespace-nowrap transition ${activeTab === item.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/60'}">
            ${renderIconHtml(item, 'w-4 h-4')}
            <span class="max-w-[64px] truncate">${item.label.split(' ')[0]}</span>
          </button>
        `).join('');
      } else if (style === 'win11-fluent') {
        dockNav.classList.remove('hidden');
        dockNav.className = 'fixed bottom-0 left-0 right-0 bg-slate-100/90 backdrop-blur-lg text-slate-800 px-4 py-1.5 border-t border-slate-300 shadow-lg z-30 flex items-center justify-center gap-1.5 overflow-x-auto';
        mainEl.classList.add('pb-20');
        dockNav.innerHTML = items.map(item => `
          <button data-menu-id="${item.id}" title="${item.label}" class="alt-menu-item px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition ${activeTab === item.id ? 'bg-white text-blue-700 shadow-xs border-b-2 border-blue-600' : 'text-slate-700 hover:bg-white/70'}">
            ${renderIconHtml(item, 'w-4 h-4')}
            <span class="hidden sm:inline">${item.label.split(' ')[0]}</span>
          </button>
        `).join('');
      } else if (style === 'compact-rail') {
        railNav.classList.remove('hidden');
        mainEl.classList.add('pl-20');
        railNav.innerHTML = items.map(item => `
          <button data-menu-id="${item.id}" title="${item.label}" class="alt-menu-item w-11 h-11 rounded-xl flex items-center justify-center transition ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}">
            ${renderIconHtml(item, 'w-5 h-5')}
          </button>
        `).join('');
      }

      document.querySelectorAll('.drawer-menu-item, .alt-menu-item').forEach(btn => {
        btn.addEventListener('click', () => handleMenuClick(items.find(i => i.id === btn.dataset.menuId)));
      });
      document.getElementById('drawer-open-supervisor')?.addEventListener('click', triggerSupervisorGate);
      document.getElementById('drawer-close-supervisor')?.addEventListener('click', () => { closeDrawer(); closeSupervisorSession(); });
      if (typeof updateSupervisorBannerUI === 'function') updateSupervisorBannerUI();
      document.getElementById('drawer-open-admin')?.addEventListener('click', triggerAdminGate);
      document.querySelectorAll('.alt-admin-btn').forEach(btn => btn.addEventListener('click', triggerAdminGate));

      lucide.createIcons();
    }

    function openCustomSection(item) {
      activeTab = item.id;
      closeDrawer();
      document.querySelectorAll('.tab-view').forEach(el => el.classList.add('hidden'));
      document.getElementById('view-custom').classList.remove('hidden');
      document.getElementById('header-active-section').textContent = item.label;
      document.getElementById('custom-view-title').textContent = item.label;
      const bodyEl = document.getElementById('custom-view-body');
      if (item.customHtmlOverride) {
        bodyEl.innerHTML = item.customHtmlOverride;
      } else {
        bodyEl.textContent = item.content || 'Apartado personalizado creado desde Administración.';
      }
      item.entries = item.entries || [];

      const box = document.getElementById('custom-view-interactive');
      const kind = item.customType || 'notes';
      const placeholder = kind === 'expenses' ? 'Concepto del gasto y monto ($)...'
        : kind === 'contacts' ? 'Nombre del proveedor y teléfono...'
        : kind === 'checklist' ? 'Nueva tarea por hacer...'
        : 'Agregar nota o registro...';

      box.innerHTML = `
        <div class="flex gap-2">
          <input id="custom-entry-input" type="text" placeholder="${placeholder}" class="flex-1 px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl" />
          <button id="btn-custom-add-entry" type="button" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl">+ Agregar</button>
        </div>
        <div id="custom-entries-list" class="space-y-1.5">
          ${item.entries.length === 0 ? '<p class="text-xs text-slate-400">Sin registros aún.</p>' : item.entries.map((ent, i) => `
            <div class="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              <label class="flex items-center gap-2 cursor-pointer">
                ${kind === 'checklist' ? `<input data-toggle-entry="${i}" type="checkbox" ${ent.done ? 'checked' : ''} class="chk-custom-entry rounded text-blue-600" />` : ''}
                <span class="${ent.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}">${ent.text}</span>
              </label>
              <button data-del-entry="${i}" class="btn-del-custom-entry text-rose-500 hover:text-rose-700 font-bold">Eliminar</button>
            </div>
          `).join('')}
        </div>
      `;

      document.getElementById('btn-custom-add-entry').addEventListener('click', () => {
        const val = document.getElementById('custom-entry-input').value.trim();
        if (!val) return;
        item.entries.unshift({ text: val, done: false });
        saveState();
        openCustomSection(item);
      });
      box.querySelectorAll('.chk-custom-entry').forEach(chk => {
        chk.addEventListener('change', () => {
          item.entries[Number(chk.dataset.toggleEntry)].done = chk.checked;
          saveState();
          openCustomSection(item);
        });
      });
      box.querySelectorAll('.btn-del-custom-entry').forEach(btn => {
        btn.addEventListener('click', () => {
          item.entries.splice(Number(btn.dataset.delEntry), 1);
          saveState();
          openCustomSection(item);
        });
      });

      renderDrawerMenu();
    }

    // Panel de Administración (Truki2005 / 2005%)
    function renderAdmin() {
      if (typeof window.ctkRenderAdminPro === 'function') window.ctkRenderAdminPro();
      if (typeof window.ctkRenderAdminSuite === 'function') window.ctkRenderAdminSuite();
      if (typeof window.ctkRenderDeviceSessions === 'function') window.ctkRenderDeviceSessions();
      if (typeof renderSupabaseSettingsUI === 'function') renderSupabaseSettingsUI();
      const bizList = state.businesses || [];
      const usersList = state.users || [];
      document.getElementById('admin-kpi-biz').textContent = bizList.length;
      document.getElementById('admin-kpi-users').textContent = usersList.length;
      document.getElementById('admin-kpi-sales').textContent = state.sales.length;

      document.getElementById('admin-biz-list').innerHTML = bizList.map(b => {
        const _ownerU = (state.users || []).find(u =>
          (b.ownerUsername && String(u.username || '').toLowerCase() === String(b.ownerUsername).toLowerCase()) ||
          (b.licenseKey && u.licenseKey === b.licenseKey) ||
          (b.name && String(u.username || '').toLowerCase() === String(b.name).toLowerCase())
        );
        const _bizTitle = b.bizName || (_ownerU && _ownerU.bizName) || b.name || 'Comercio sin nombre';
        const _ownerLbl = (_ownerU && _ownerU.name) || b.ownerName || b.assignedTo || '';
        const _licKey = b.licenseKey || (_ownerU && _ownerU.licenseKey) || '';
        const _licObj = _licKey ? (state.licenses || []).find(l => l && l.key === _licKey) : null;
        const _actDate = b.activatedAt || b.createdAt || (_licObj && (_licObj.activatedAt || _licObj.createdAt)) || '';
        const _rifTxt = b.bizRif || (_ownerU && _ownerU.bizRif) || b.info || 'Sin RIF';
        return `
        <div class="flex flex-wrap items-start justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div class="space-y-0.5 min-w-0">
            <p class="font-extrabold text-slate-900">🏪 ${_bizTitle}</p>
            ${_ownerLbl ? `<p class="text-[11px] text-slate-700">👤 <strong>Usuario:</strong> ${_ownerLbl}${_ownerU && _ownerU.username ? ' (' + _ownerU.username + ')' : ''}</p>` : ''}
            <p class="text-[11px] text-slate-600">🪪 ${_rifTxt}${b.plan ? ' • ' + b.plan : ''}</p>
            ${(_ownerU && (_ownerU.phone || (_ownerU.supervisor && _ownerU.supervisor.phone))) ? `<p class="text-[11px] text-slate-700">📞 ${_ownerU.phone ? 'Vendedor: <strong>' + _ownerU.phone + '</strong>' : ''}${(_ownerU.phone && _ownerU.supervisor && _ownerU.supervisor.phone) ? ' • ' : ''}${(_ownerU.supervisor && _ownerU.supervisor.phone) ? 'Sup: <strong>' + _ownerU.supervisor.phone + '</strong>' : ''}</p>` : ''}
            ${_licKey ? `<p class="text-[11px] font-mono font-bold text-emerald-700">🔑 Licencia: ${_licKey}</p>` : ''}
            ${_actDate ? `<p class="text-[10px] text-slate-500">📅 Activada el: ${_actDate}</p>` : ''}
          </div>
          <button data-del-biz="${b.id}" class="btn-del-biz px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold cursor-pointer">Quitar</button>
        </div>`;
      }).join('');

      document.querySelectorAll('.btn-del-biz').forEach(btn => {
        btn.addEventListener('click', () => {
          state.businesses = state.businesses.filter(b => b.id !== btn.dataset.delBiz);
          saveState();
          renderAdmin();
        });
      });

      document.getElementById('admin-users-list').innerHTML = usersList.map((u, idx) => {
        const licKey = u.licenseKey || '';
        const licActive = licKey && (state.licenses || []).some(l => l.key === licKey && l.active);
        return `
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 hover:bg-blue-50/40 rounded-xl border border-slate-200 transition">
          <button type="button" data-inspect-user="${u.username}" class="btn-inspect-user text-left flex-1 min-w-[160px]">
            <p class="font-bold text-slate-800">
              ${u.name || u.username}
              <span class="font-mono text-blue-600">(${u.username})</span>
              ${u.bizName ? `<span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold">🏪 ${u.bizName}</span>` : ''}
              <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-700 font-semibold">${u.countryCode || 'VE'}</span>
              <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${u.syncedToSupabase ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${u.syncedToSupabase ? 'Supabase' : 'Local'}</span>
              <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${licActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">${licActive ? 'Lic. Activa' : 'Sin Lic.'}</span>
            </p>
            <p class="text-[11px] text-slate-500">${u.email || ''}${(u.phone) ? ' • Tel: <span class="font-semibold text-slate-700">' + u.phone + '</span>' : ''}${(u.supervisor && u.supervisor.phone) ? ' • Sup Tel: <span class="font-semibold text-indigo-700">' + u.supervisor.phone + '</span>' : ''} • ${u.role || 'Cajero'} • Clave: <span class="font-mono font-bold text-slate-800">${u.password || 'Sin clave'}</span> • PIN: <span class="font-mono font-bold ${u.quickPin ? 'text-indigo-700' : 'text-slate-400'}">${u.quickPin || 'Sin PIN'}</span> • Lic: <span class="font-mono font-semibold text-slate-700">${licKey || 'Sin licencia'}</span></p>
          </button>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" data-ql-user="${u.username}" class="btn-ql-user px-2.5 py-1 rounded-lg ${licActive ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} text-[11px] font-bold">
              ${licActive ? 'Gestionar Lic.' : 'Activar Licencia'}
            </button>
            <button type="button" data-inspect-user="${u.username}" class="btn-inspect-user px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold">
              Acceder / Ventas
            </button>
            <button type="button" data-push-supa-user="${u.username}" class="btn-push-supa-user px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
              Subir
            </button>
            ${idx > 0 ? `<button type="button" data-del-user="${u.username}" class="btn-del-user px-2 py-1 text-rose-600 hover:text-rose-800 font-semibold text-[11px]">Eliminar</button>` : '<span class="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-bold">Principal</span>'}
          </div>
        </div>
      `;
      }).join('');

      document.querySelectorAll('.btn-inspect-user').forEach(btn => {
        btn.addEventListener('click', () => openInspectUserModal(btn.dataset.inspectUser));
      });
      document.querySelectorAll('.btn-ql-user').forEach(btn => {
        btn.addEventListener('click', () => {
          if (typeof openQuickActivateLicenseModal === 'function') openQuickActivateLicenseModal(btn.dataset.qlUser);
        });
      });
      document.querySelectorAll('.btn-push-supa-user').forEach(btn => {
        btn.addEventListener('click', () => {
          const usr = (state.users || []).find(u => u.username === btn.dataset.pushSupaUser);
          if (usr) usr.syncedToSupabase = false;
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
        });
      });
      document.querySelectorAll('.btn-del-user').forEach(btn => {
        btn.addEventListener('click', () => openDeleteUserCountdownModal(btn.dataset.delUser));
      });

      const admObj = state.adminAuth || { username: 'Truki2005', password: '', email: '' };
      const elAdmBadge = document.getElementById('adm-cfg-cur-badge');
      if (elAdmBadge) elAdmBadge.textContent = `Usuario: ${admObj.username || ''}`;
      const elAdmUser = document.getElementById('adm-cfg-user');
      if (elAdmUser) elAdmUser.value = admObj.username || '';
      const elAdmEmail = document.getElementById('adm-cfg-email');
      if (elAdmEmail) elAdmEmail.value = admObj.email || '';
      const elAdmCurPass = document.getElementById('adm-cfg-cur-pass');
      if (elAdmCurPass) elAdmCurPass.value = admObj.password || '';
      const elAdmCount = document.getElementById('adm-cfg-users-count');
      if (elAdmCount) elAdmCount.textContent = `${usersList.length} usuario${usersList.length === 1 ? '' : 's'}`;
      const elAdmOverview = document.getElementById('adm-cfg-users-overview');
      if (elAdmOverview) {
        elAdmOverview.innerHTML = usersList.map(u => {
          const uk = String(u.username || '').toLowerCase();
          const activeKey = String(state.activeWorkspaceOwner || 'ctkcobros').toLowerCase();
          const ws = uk === activeKey ? state : ((state.userWorkspaces && state.userWorkspaces[uk]) || {});
          const prodCount = Array.isArray(ws.products) ? ws.products.length : 0;
          const catCount = Array.isArray(ws.categories) && ws.categories.length ? ws.categories.length : (state.categories || []).length;
          const saleCount = Array.isArray(ws.sales) ? ws.sales.length : 0;
          const licKey = u.licenseKey || '';
          const licActive = licKey && (state.licenses || []).some(l => l.key === licKey && l.active);
          const sc = u.storeCode || (typeof getUserStoreCode === 'function' ? getUserStoreCode(u.username) : ('CTK-TIENDA-' + String(u.username || '').toUpperCase()));
          return `
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <div class="min-w-[180px] flex-1">
                <p class="font-bold text-slate-800">
                  ${u.name || u.username} <span class="font-mono text-indigo-600">(${u.username})</span>
                  <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${licActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">${licActive ? 'Activa' : 'Sin Lic.'}</span>
                </p>
                <p class="text-[11px] text-slate-500">${u.email || 'Sin correo'} • ${sc} • Clave: <span class="font-mono font-bold text-slate-800">${u.password || 'Sin clave'}</span> • PIN: <span class="font-mono font-bold ${u.quickPin ? 'text-indigo-700' : 'text-slate-400'}">${u.quickPin || 'Sin PIN'}</span> • Lic: <span class="font-mono font-semibold text-slate-700">${licKey || 'Sin licencia'}</span></p>
                <p class="text-[10px] font-semibold text-emerald-700 mt-0.5">${catCount} categorías • ${prodCount} productos • ${saleCount} ventas (independientes)</p>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" data-ql-user="${u.username}" class="btn-adm-cfg-ql px-2.5 py-1 rounded-lg ${licActive ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} text-[11px] font-bold">${licActive ? 'Cambiar Lic.' : 'Activar Licencia'}</button>
                <button type="button" data-inspect-user="${u.username}" class="btn-adm-cfg-inspect px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold">Gestionar</button>
              </div>
            </div>
          `;
        }).join('') || '<p class="text-xs text-slate-400 text-center py-2">Sin usuarios registrados.</p>';
        elAdmOverview.querySelectorAll('.btn-adm-cfg-inspect').forEach(btn => {
          btn.addEventListener('click', () => openInspectUserModal(btn.dataset.inspectUser));
        });
        elAdmOverview.querySelectorAll('.btn-adm-cfg-ql').forEach(btn => {
          btn.addEventListener('click', () => {
            if (typeof openQuickActivateLicenseModal === 'function') openQuickActivateLicenseModal(btn.dataset.qlUser);
          });
        });
      }

      const tbody = document.getElementById('admin-sales-body');
      if (state.sales.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="px-4 py-6 text-center text-xs text-slate-400">No hay facturas registradas.</td></tr>`;
      } else {
        tbody.innerHTML = state.sales.map(s => {
          const d = new Date(s.date);
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-2.5 font-mono font-bold text-slate-800">#${s.number}</td>
              <td class="px-4 py-2.5 text-xs text-slate-500">${d.toLocaleDateString('es-VE')} ${d.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}</td>
              <td class="px-4 py-2.5 text-xs text-slate-700">${s.client ? s.client.name : 'Consumidor Final'}</td>
              <td class="px-4 py-2.5 text-right font-bold text-blue-600">${fmtUsd(s.totalUsd)}</td>
              <td class="px-4 py-2.5 text-right space-x-2">
                <button data-edit-sale="${s.id}" class="btn-admin-edit-sale text-xs font-semibold text-blue-600 hover:text-blue-800">Editar</button>
                <button data-void-sale="${s.id}" class="btn-admin-void-sale text-xs font-semibold text-rose-600 hover:text-rose-800">Anular</button>
              </td>
            </tr>
          `;
        }).join('');

        tbody.querySelectorAll('.btn-admin-edit-sale').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!isAdminOrSupervisor()) {
              showToast('Solo el Supervisor o Administrador puede editar ventas.', 'warn');
              return;
            }
            const s = state.sales.find(x => x.id === btn.dataset.editSale);
            if (!s) return;
            document.getElementById('edit-sale-id').value = s.id;
            document.getElementById('edit-sale-num').textContent = '#' + s.number;
            document.getElementById('edit-sale-client').value = s.client ? s.client.name : 'Consumidor Final';
            document.getElementById('edit-sale-total').value = s.totalUsd.toFixed(2);
            document.getElementById('modal-edit-sale').classList.replace('hidden', 'flex');
          });
        });

        tbody.querySelectorAll('.btn-admin-void-sale').forEach(btn => {
          btn.addEventListener('click', () => {
            if (!isAdminOrSupervisor()) {
              showToast('Solo el Supervisor o Administrador puede anular ventas.', 'warn');
              return;
            }
            const idx = state.sales.findIndex(x => x.id === btn.dataset.voidSale);
            if (idx === -1) return;
            const sale = state.sales[idx];
            if (!confirm(`¿Seguro que deseas anular la factura #${sale.number}? Esta acción restaurará el stock.`)) return;
            // Devolver stock al inventario
            (sale.items || []).forEach(it => {
              const p = state.products.find(x => x.id === it.productId);
              if (p) p.stock += it.qty;
            });
            state.sales.splice(idx, 1);
            saveState();
            renderAdmin();
            showToast(`Factura #${sale.number} anulada y stock restaurado`);
          });
        });
      }
      // Populate Import Target Scope dynamically with ALL menu items (including custom ones!)
      const scopeSel = document.getElementById('import-target-scope');
      if (scopeSel) {
        const prevScope = scopeSel.value;
        const baseOpts = [
          { val: 'css', label: 'Solo Colores / CSS Global' },
          { val: 'header', label: 'Solo Barra Superior' },
          { val: 'menu', label: 'Solo Menú Lateral' },
          { val: 'js', label: 'Solo Script / Funciones JS Extra' }
        ];
        const menuOpts = ((state.uiConfig && state.uiConfig.menuItems) || [])
          .filter(m => m.id !== 'edit-products')
          .map(m => ({ val: 'section:' + m.id, label: 'Solo Apartado: ' + m.label }));
        const allOpts = [...baseOpts, ...menuOpts, { val: 'full', label: 'Reemplazar Página Completa (HTML entero)' }];
        scopeSel.innerHTML = allOpts.map(o => `<option value="${o.val}">${o.label}</option>`).join('');
        if (allOpts.some(o => o.val === prevScope)) scopeSel.value = prevScope;
      }

      // Populate General Page Editor
      document.getElementById('admin-page-title').value = state.settings.bizName || 'CTK Cobros';
      document.getElementById('admin-page-login-sub').value = (state.uiConfig && state.uiConfig.loginSubtitle) || 'Inicia sesión para acceder a la caja';
      document.getElementById('admin-page-receipt-foot').value = (state.uiConfig && state.uiConfig.receiptFooter) || '¡Gracias por su compra!';
      document.getElementById('admin-page-bg').value = (state.uiConfig && state.uiConfig.pageBg) || '#f1f5f9';

      // Populate Fiscal SENIAT API settings in Admin
      const fMode = state.settings.fiscalMode || 'off';
      document.getElementById('admin-fiscal-mode').value = fMode;
      document.getElementById('admin-fiscal-provider').value = state.settings.fiscalProvider || 'The Factory (Imprenta Digital)';
      document.getElementById('admin-fiscal-url').value = state.settings.fiscalApiUrl || '';
      document.getElementById('admin-fiscal-token').value = state.settings.fiscalApiToken || '';
      const fBadge = document.getElementById('admin-fiscal-badge');
      fBadge.textContent = fMode === 'api' ? 'API Imprenta Conectada' : fMode === 'test' ? 'Modo Prueba Activo' : 'Solo Control Interno';
      fBadge.className = fMode === 'api'
        ? 'px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700'
        : fMode === 'test'
        ? 'px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800'
        : 'px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600';

      // Sync Admin Excel registered users dropdown
      if (typeof syncExcelUserDropdowns === 'function') syncExcelUserDropdowns();

      // Populate USD Cash Discount in Admin (solo si el bloque existe en el DOM)
      const usdSelEl = document.getElementById('admin-usd-discount-pct');
      const usdBadgeEl = document.getElementById('admin-usd-disc-badge');
      if (usdSelEl && usdBadgeEl) {
        const usdPct = Number(state.settings.usdCashDiscountPct || 0);
        usdSelEl.value = String(usdPct);
        usdBadgeEl.textContent = usdPct > 0 ? `${usdPct}% Activo` : '0% (Desactivado)';
        usdBadgeEl.className = usdPct > 0
          ? 'px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700'
          : 'px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700';
      }

      // Populate User Creds & Fiscal Data in Admin
      document.getElementById('cfg-auth-user').value = state.auth.username;
      document.getElementById('cfg-auth-pass').value = state.auth.password;
      document.getElementById('cfg-auth-email').value = state.auth.email || 'josemolinaseijas05@gmail.com';
      document.getElementById('admin-biz-name').value = state.settings.bizName;
      document.getElementById('admin-biz-rif').value = state.settings.bizRif;
      document.getElementById('admin-iva-rate').value = state.settings.ivaRate;

      // Render Usuarios en el Sistema (Editar Nombre, RIF e IVA)
      const fUsersEl = document.getElementById('admin-fiscal-users-list');
      if (fUsersEl) {
        fUsersEl.innerHTML = (state.users || []).map((u, idx) => `
          <div class="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="font-mono font-bold text-blue-700">${u.username}</span>
              <span class="text-[10px] text-slate-500">${u.email || ''}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-1.5">
              <input data-fu-name="${idx}" type="text" value="${u.name || ''}" placeholder="Nombre" class="inp-fu-name sm:col-span-2 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs" />
              <input data-fu-rif="${idx}" type="text" value="${u.rif || state.settings.bizRif}" placeholder="RIF" class="inp-fu-rif px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs" />
              <div class="flex gap-1">
                <input data-fu-iva="${idx}" type="number" step="0.5" value="${u.ivaRate !== undefined ? u.ivaRate : state.settings.ivaRate}" placeholder="IVA%" class="inp-fu-iva w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs" />
                <button data-fu-save="${idx}" type="button" class="btn-fu-save px-2.5 py-1 bg-blue-600 text-white font-bold rounded-lg text-[11px]">OK</button>
              </div>
            </div>
          </div>
        `).join('');

        fUsersEl.querySelectorAll('.btn-fu-save').forEach(btn => {
          btn.addEventListener('click', () => {
            const i = Number(btn.dataset.fuSave);
            const u = state.users[i];
            if (!u) return;
            u.name = fUsersEl.querySelector(`[data-fu-name="${i}"]`).value.trim() || u.name;
            u.rif = fUsersEl.querySelector(`[data-fu-rif="${i}"]`).value.trim() || state.settings.bizRif;
            u.ivaRate = Math.max(0, Number(fUsersEl.querySelector(`[data-fu-iva="${i}"]`).value) || 0);
            saveState();
            renderAdmin();
            showToast(`Datos de ${u.username} actualizados`);
          });
        });
      }

      // Render Vendedores (solo si el bloque existe en el DOM)
      const admSellersListEl = document.getElementById('admin-sellers-list');
      if (admSellersListEl) {
        admSellersListEl.innerHTML = (state.sellers || []).map((s, idx) => `
          <div class="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
            <span class="font-semibold text-slate-800">${s}</span>
            ${(state.sellers || []).length > 1 ? `<button data-del-seller="${idx}" class="btn-del-seller text-rose-600 hover:text-rose-800 font-bold">Eliminar</button>` : '<span class="text-[10px] text-slate-400">Base</span>'}
          </div>
        `).join('');
        admSellersListEl.querySelectorAll('.btn-del-seller').forEach(btn => {
          btn.addEventListener('click', () => {
            state.sellers.splice(Number(btn.dataset.delSeller), 1);
            saveState();
            populateSellersSelects();
            renderAdmin();
          });
        });
      }

      // Render Métodos de Pago (solo si el bloque existe en el DOM)
      const admMethodsListEl = document.getElementById('admin-methods-list');
      if (admMethodsListEl) {
        admMethodsListEl.innerHTML = (state.paymentMethods || []).map((pm, idx) => `
          <div class="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
            <div>
              <span class="font-semibold text-slate-800">${pm.name}</span>
              <span class="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${pm.currency === 'BS' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}">${pm.currency === 'BS' ? 'VES Bs.' : 'USD $'}</span>
            </div>
            ${(state.paymentMethods || []).length > 1 ? `<button data-del-pm="${idx}" class="btn-del-pm text-rose-600 hover:text-rose-800 font-bold">Eliminar</button>` : ''}
          </div>
        `).join('');
        admMethodsListEl.querySelectorAll('.btn-del-pm').forEach(btn => {
          btn.addEventListener('click', () => {
            state.paymentMethods.splice(Number(btn.dataset.delPm), 1);
            saveState();
            populatePaymentMethodsUI();
            renderAdmin();
          });
        });
      }

      // Render Gestión de Licencias de Usuario
      const licList = state.licenses || [];
      document.getElementById('admin-licenses-list').innerHTML = licList.map((lic, idx) => `
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
          <div>
            <p class="font-mono font-bold text-slate-900">${lic.key} <span class="ml-1 px-2 py-0.5 rounded-full text-[10px] ${lic.active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${lic.active ? 'Activa' : 'Suspendida'}</span></p>
            <p class="text-[11px] text-slate-500">Para: ${lic.assignedTo || 'Sin asignar'} • Plan: ${lic.plan || 'Mensual'}${lic.expiresAt ? ' • Vence: ' + String(lic.expiresAt).slice(0, 10) : ''} • ${lic.createdAt ? String(lic.createdAt).slice(0, 10) : ''}</p>
          </div>
          <div class="flex items-center gap-2">
            <button data-copy-lic="${lic.key}" type="button" class="btn-copy-lic px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-semibold">Copiar</button>
            <button data-toggle-lic="${idx}" class="btn-toggle-lic px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold">${lic.active ? 'Suspender' : 'Activar'}</button>
            ${idx > 0 ? `<button data-del-lic="${idx}" class="btn-del-lic text-rose-600 font-bold">Eliminar</button>` : ''}
          </div>
        </div>
      `).join('');

      document.querySelectorAll('.btn-copy-lic').forEach(btn => {
        btn.addEventListener('click', () => {
          copyTextToClipboard(btn.dataset.copyLic, `Licencia copiada: ${btn.dataset.copyLic}`);
        });
      });

      document.querySelectorAll('.btn-toggle-lic').forEach(btn => {
        btn.addEventListener('click', () => {
          const l = state.licenses[Number(btn.dataset.toggleLic)];
          l.active = !l.active;
          saveState();
          renderAdmin();
        });
      });
      document.querySelectorAll('.btn-del-lic').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.delLic);
          const removed = state.licenses[idx];
          if (!removed) return;
          const remKey = String(removed.key || '').toUpperCase();
          state.deletedLicenses = Array.isArray(state.deletedLicenses) ? state.deletedLicenses : [];
          if (remKey && !state.deletedLicenses.includes(remKey)) state.deletedLicenses.push(remKey);
          state.licenses.splice(idx, 1);
          (state.users || []).forEach(u => {
            if (String(u.licenseKey || '').toUpperCase() === remKey) {
              u.licenseKey = '';
              u.syncedToSupabase = false;
            }
          });
          saveState();
          renderAdmin();
          if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
          if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          showToast(`Licencia ${remKey} eliminada permanentemente`);
        });
      });

      // Render Menu Themes (6 styles)
      const currentMenuStyle = (state.uiConfig && state.uiConfig.menuStyle) || 'drawer-dark';
      document.getElementById('admin-menu-themes').innerHTML = MENU_THEMES.map(t => `
        <button data-menu-theme="${t.id}" type="button" class="btn-menu-theme text-left p-2.5 rounded-xl border text-xs transition ${currentMenuStyle === t.id ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-200 bg-white hover:bg-slate-50'}">
          <p class="font-bold text-slate-800">${t.name}</p>
          <p class="text-[10px] text-slate-500">${t.desc}</p>
        </button>
      `).join('');
      document.querySelectorAll('.btn-menu-theme').forEach(btn => {
        btn.addEventListener('click', () => {
          state.uiConfig.menuStyle = btn.dataset.menuTheme;
          saveState();
          applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
          renderAdmin();
          showToast('Tema de menú aplicado a todo el sistema');
        });
      });

      // Render Menu Palette Presets & Pickers
      const mpCur = (state.uiConfig && state.uiConfig.menuPalette) || { bg: '#1e2433', accent: '#2563eb', text: '#e2e8f0' };
      document.getElementById('pick-menu-bg').value = mpCur.bg;
      document.getElementById('pick-menu-accent').value = mpCur.accent;
      document.getElementById('pick-menu-text').value = mpCur.text;
      document.getElementById('admin-menu-palette-presets').innerHTML = MENU_PALETTES_LIST.map((p, idx) => `
        <button data-mp-idx="${idx}" type="button" class="btn-mp-preset px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold flex items-center gap-1.5">
          <span class="w-3 h-3 rounded-full" style="background:${p.accent}"></span>
          <span>${p.name}</span>
        </button>
      `).join('');
      document.querySelectorAll('.btn-mp-preset').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = MENU_PALETTES_LIST[Number(btn.dataset.mpIdx)];
          state.uiConfig.menuPalette = { bg: p.bg, accent: p.accent, text: p.text };
          saveState();
          applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
          renderAdmin();
          showToast(`Paleta de menú: ${p.name}`);
        });
      });

      // Render Color Swatches
      const currentColor = (state.uiConfig && state.uiConfig.themeColor) || 'blue';
      document.getElementById('admin-color-swatches').innerHTML = Object.keys(THEME_PALETTES).map(k => {
        const p = THEME_PALETTES[k];
        const active = k === currentColor;
        return `
          <button data-theme-color="${k}" type="button" class="btn-theme-swatch px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition ${active ? 'border-slate-900 ring-2 ring-slate-300 bg-slate-50' : 'border-slate-200 bg-white hover:bg-slate-50'}">
            <span class="w-3.5 h-3.5 rounded-full" style="background:${p.main}"></span>
            <span>${p.name}</span>
          </button>
        `;
      }).join('');
      document.querySelectorAll('.btn-theme-swatch').forEach(btn => {
        btn.addEventListener('click', () => {
          state.uiConfig.themeColor = btn.dataset.themeColor;
          saveState();
          applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
          renderAdmin();
          showToast('Color del sistema actualizado');
        });
      });

      // Render Ícono del Sistema (selección + botón Aplicar Ícono)
      const iconsGrid = document.getElementById('admin-app-icons');
      if (iconsGrid) {
        const activeIcon = (state.uiConfig && state.uiConfig.appIcon) || 'azul-real';
        if (!window.__selectedAppIconPending) window.__selectedAppIconPending = activeIcon;
        const selIcon = window.__selectedAppIconPending;
        iconsGrid.innerHTML = APP_ICONS_LIST.map(ic => {
          const isActive = activeIcon === ic.id;
          const isSelected = selIcon === ic.id;
          return `
            <button data-app-icon="${ic.id}" type="button" class="btn-app-icon flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-center transition ${isSelected ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-300' : 'border-slate-200 bg-white hover:bg-slate-50'}">
              <img src="${ic.src}" alt="${ic.name}" class="w-12 h-12 object-contain rounded-xl shadow-sm" />
              <span class="text-[11px] font-bold text-slate-800 leading-tight">${ic.name}</span>
              ${isActive ? '<span class="text-[10px] font-bold text-emerald-600">Activo</span>' : (isSelected ? '<span class="text-[10px] font-bold text-blue-600">Seleccionado</span>' : '')}
            </button>
          `;
        }).join('');
        iconsGrid.querySelectorAll('.btn-app-icon').forEach(btn => {
          btn.addEventListener('click', () => {
            window.__selectedAppIconPending = btn.dataset.appIcon;
            renderAdmin();
            showToast('Toca "Aplicar Ícono" para actualizar todo el sistema');
          });
        });
      }
      const btnApplyIcon = document.getElementById('btn-apply-app-icon');
      if (btnApplyIcon && !btnApplyIcon.dataset.bound) {
        btnApplyIcon.dataset.bound = '1';
        btnApplyIcon.addEventListener('click', () => {
          const chosen = window.__selectedAppIconPending || (state.uiConfig && state.uiConfig.appIcon) || 'azul-real';
          state.uiConfig = state.uiConfig || {};
          state.uiConfig.appIcon = chosen;
          saveState();
          applyAppIcon(chosen);
          if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          renderAdmin();
          showToast('Ícono aplicado y actualizado en todo el sistema');
        });
      }
      const btnResetIcon = document.getElementById('btn-reset-app-icon');
      if (btnResetIcon && !btnResetIcon.dataset.bound) {
        btnResetIcon.dataset.bound = '1';
        btnResetIcon.addEventListener('click', () => {
          window.__selectedAppIconPending = 'azul-real';
          state.uiConfig = state.uiConfig || {};
          state.uiConfig.appIcon = 'azul-real';
          saveState();
          applyAppIcon('azul-real');
          if (typeof pushMasterUsersToSupabase === 'function') pushMasterUsersToSupabase();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          renderAdmin();
          showToast('Ícono restaurado al original');
        });
      }

      // Render Design Themes, Bar Styles, POS Layout & Blocks
      const curDesign = (state.uiConfig && state.uiConfig.designTheme) || 'modern';
      const DT_SWATCH = {
        'wink': ['#0f172a','#2563eb','#f8fafc'], 'modern': ['#172554','#2563eb','#f1f5f9'],
        'dark': ['#000000','#3b82f6','#1e293b'], 'ios': ['#334155','#007aff','#f2f2f7'],
        'windows': ['#1e293b','#2563eb','#f3f6fb'], 'corporate': ['#0f172a','#334155','#e2e8f0'],
        'minimal': ['#1e293b','#475569','#ffffff'], 'emerald': ['#064e3b','#059669','#ecfdf5'],
        'amber': ['#78350f','#d97706','#fffbeb'], 'rose': ['#881337','#e11d48','#fff1f2'],
        'ocean': ['#0c4a6e','#0284c7','#eff6ff'], 'telegram': ['#229ed9','#2aabee','#e8f4fc'],
        'telegram-dark': ['#0e1621','#5288c1','#17212b'], 'pastel': ['#7e22ce','#a855f7','#fdf4ff'],
        'neobrutal': ['#0f172a','#facc15','#fefce8'], 'nord': ['#2e3440','#5e81ac','#eceff4'],
        'cyber-slate': ['#020617','#38bdf8','#1e293b'], 'crimson-gold': ['#450a0a','#d97706','#fef2f2'],
        'mint-pro': ['#065f46','#10b981','#f0fdfa'], 'royal-purple': ['#3b0764','#9333ea','#faf5ff'],
        'coffee-warm': ['#292524','#b45309','#fafaf9'], 'sunset-coral': ['#7c2d12','#f97316','#fff7ed']
      };
      document.getElementById('admin-design-themes').innerHTML = DESIGN_THEMES.map(dt => {
        const sw = DT_SWATCH[dt.id] || ['#0f172a','#2563eb','#f8fafc'];
        return `
        <button data-design-theme="${dt.id}" type="button" class="btn-design-theme text-left p-2.5 rounded-xl border text-xs transition ${curDesign === dt.id ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-200 bg-white hover:bg-slate-50'}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <p class="font-bold text-slate-800">${dt.name}</p>
            <span class="flex items-center gap-0.5 shrink-0">${sw.map(c => `<span class="w-3 h-3 rounded-full border border-black/10" style="background:${c}"></span>`).join('')}</span>
          </div>
          <p class="text-[10px] text-slate-500">${dt.desc}</p>
        </button>`;
      }).join('');
      document.querySelectorAll('.btn-design-theme').forEach(btn => {
        btn.addEventListener('click', () => {
          state.uiConfig.designTheme = btn.dataset.designTheme;
          state.uiConfig.themeColor = 'blue';
          state.uiConfig.pageBg = '';
          state.uiConfig.menuPalette = null;
          saveState();
          applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
          renderAdmin();
          showToast('Tema de diseño aplicado a todo el sistema');
        });
      });

      const curBar = (state.uiConfig && state.uiConfig.barStyle) || 'solid-dark';
      document.getElementById('admin-bar-styles').innerHTML = BAR_STYLES.map(bs => `
        <button data-bar-style="${bs.id}" type="button" class="btn-bar-style text-left px-3 py-2 rounded-xl border text-xs font-bold transition ${curBar === bs.id ? 'border-blue-600 bg-blue-50 text-blue-800 ring-2 ring-blue-200' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}">
          ${bs.name}
        </button>
      `).join('');
      document.querySelectorAll('.btn-bar-style').forEach(btn => {
        btn.addEventListener('click', () => {
          state.uiConfig.barStyle = btn.dataset.barStyle;
          saveState();
          applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
          renderAdmin();
          showToast('Diseño de barra aplicado a todo el sistema');
        });
      });

      document.getElementById('admin-pos-layout').value = (state.uiConfig && state.uiConfig.posLayout) || 'cat-left';
      const blocks = (state.uiConfig && state.uiConfig.posBlockOrder) || ['pos-block-search', 'pos-block-cats', 'pos-product-grid'];
      document.getElementById('admin-pos-blocks-list').innerHTML = blocks.map((bid, idx) => `
        <div class="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-200">
          <span class="font-semibold text-slate-700">${POS_BLOCK_LABELS[bid] || bid}</span>
          <div class="flex gap-1">
            <button data-blk-idx="${idx}" data-blk-dir="-1" ${idx === 0 ? 'disabled' : ''} class="btn-move-blk px-2 py-0.5 bg-white border border-slate-200 rounded font-bold disabled:opacity-30">↑</button>
            <button data-blk-idx="${idx}" data-blk-dir="1" ${idx === blocks.length - 1 ? 'disabled' : ''} class="btn-move-blk px-2 py-0.5 bg-white border border-slate-200 rounded font-bold disabled:opacity-30">↓</button>
          </div>
        </div>
      `).join('');
      document.querySelectorAll('.btn-move-blk').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.blkIdx);
          const d = Number(btn.dataset.blkDir);
          const arr = state.uiConfig.posBlockOrder;
          if (i + d < 0 || i + d >= arr.length) return;
          [arr[i], arr[i + d]] = [arr[i + d], arr[i]];
          saveState();
          applyDesignAndLayout(); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
          renderAdmin();
        });
      });

      syncExcelCategoryDropdowns();
      // Render Product Categories (con botones ↑/↓ para mover posición)
      const catsArr = state.categories || [];
      document.getElementById('admin-cat-list').innerHTML = catsArr.map((c, idx) => `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
          <button data-cat-idx="${idx}" data-cat-dir="-1" ${idx === 0 ? 'disabled' : ''} class="btn-move-cat text-slate-500 hover:text-blue-700 font-bold disabled:opacity-30">←</button>
          <span>${c}</span>
          <button data-cat-idx="${idx}" data-cat-dir="1" ${idx === catsArr.length - 1 ? 'disabled' : ''} class="btn-move-cat text-slate-500 hover:text-blue-700 font-bold disabled:opacity-30">→</button>
          <button data-del-cat="${c}" type="button" class="btn-del-cat text-rose-500 hover:text-rose-700 font-bold ml-1">×</button>
        </span>
      `).join('');
      document.querySelectorAll('.btn-move-cat').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.catIdx);
          const d = Number(btn.dataset.catDir);
          if (i + d < 0 || i + d >= state.categories.length) return;
          [state.categories[i], state.categories[i + d]] = [state.categories[i + d], state.categories[i]];
          saveState();
          renderAdmin();
        });
      });
      document.querySelectorAll('.btn-del-cat').forEach(btn => {
        btn.addEventListener('click', () => {
          state.categories = (state.categories || []).filter(c => c !== btn.dataset.delCat);
          saveState();
          renderAdmin();
        });
      });

      // Render Menu Items Editor (Icon, Label, Position Up/Down, Delete Custom)
      const menuItems = (state.uiConfig && state.uiConfig.menuItems) || [];
      document.getElementById('admin-menu-list').innerHTML = menuItems.map((m, idx) => `
        <div class="flex flex-wrap items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div class="flex items-center gap-1">
            <button data-move-idx="${idx}" data-dir="-1" type="button" ${idx === 0 ? 'disabled' : ''} class="btn-move-menu px-2 py-1 bg-white border border-slate-200 rounded-lg font-bold disabled:opacity-30">↑</button>
            <button data-move-idx="${idx}" data-dir="1" type="button" ${idx === menuItems.length - 1 ? 'disabled' : ''} class="btn-move-menu px-2 py-1 bg-white border border-slate-200 rounded-lg font-bold disabled:opacity-30">↓</button>
          </div>
          <input data-menu-label="${idx}" type="text" value="${m.label}" class="inp-menu-label flex-1 min-w-[130px] px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-semibold" />
          <select data-menu-icon="${idx}" class="sel-menu-icon px-2 py-1 bg-white border border-slate-200 rounded-lg">
            ${ICON_OPTIONS.map(ic => `<option value="${ic.id}" ${m.icon === ic.id ? 'selected' : ''}>${ic.label}</option>`).join('')}
          </select>
          <label class="px-2 py-1 bg-white border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100 font-semibold">
            <span>PNG</span>
            <input data-menu-png="${idx}" type="file" accept="image/png" class="inp-menu-png hidden" />
          </label>
          <button data-del-menu="${idx}" type="button" class="btn-del-menu px-2 py-1 text-rose-600 font-bold hover:bg-rose-50 rounded-lg">Eliminar</button>
        </div>
      `).join('');

      document.querySelectorAll('.btn-move-menu').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.moveIdx);
          const dir = Number(btn.dataset.dir);
          const arr = state.uiConfig.menuItems;
          const target = i + dir;
          if (target < 0 || target >= arr.length) return;
          [arr[i], arr[target]] = [arr[target], arr[i]];
          saveState();
          renderDrawerMenu();
          renderAdmin();
        });
      });

      document.querySelectorAll('.inp-menu-label').forEach(inp => {
        inp.addEventListener('change', () => {
          const i = Number(inp.dataset.menuLabel);
          state.uiConfig.menuItems[i].label = inp.value.trim() || state.uiConfig.menuItems[i].label;
          saveState();
          renderDrawerMenu();
          showToast('Nombre de menú actualizado');
        });
      });

      document.querySelectorAll('.sel-menu-icon').forEach(sel => {
        sel.addEventListener('change', () => {
          const i = Number(sel.dataset.menuIcon);
          state.uiConfig.menuItems[i].icon = sel.value;
          saveState();
          renderDrawerMenu();
          showToast('Ícono actualizado');
        });
      });

      document.querySelectorAll('.inp-menu-png').forEach(inp => {
        inp.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const idx = Number(inp.dataset.menuPng);
          const reader = new FileReader();
          reader.onload = (ev) => {
            state.uiConfig.menuItems[idx].customIconPng = ev.target.result;
            saveState();
            renderDrawerMenu();
            showToast('Ícono PNG asignado al menú');
          };
          reader.readAsDataURL(file);
        });
      });

      document.querySelectorAll('.btn-del-menu').forEach(btn => {
        btn.addEventListener('click', () => {
          state.uiConfig.menuItems.splice(Number(btn.dataset.delMenu), 1);
          saveState();
          renderDrawerMenu();
          renderAdmin();
        });
      });

      lucide.createIcons();
    }

    document.getElementById('btn-admin-save-page').addEventListener('click', () => {
      state.settings.bizName = document.getElementById('admin-page-title').value.trim() || 'CTK Cobros';
      state.uiConfig.loginSubtitle = document.getElementById('admin-page-login-sub').value.trim() || 'Inicia sesión para acceder a la caja';
      state.uiConfig.receiptFooter = document.getElementById('admin-page-receipt-foot').value.trim() || '¡Gracias por su compra!';
      state.uiConfig.pageBg = document.getElementById('admin-page-bg').value || '#f1f5f9';
      saveState();
      applyPageVisuals(); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      showToast('Cambios aplicados a toda la página');
    });

    document.getElementById('admin-pos-layout').addEventListener('change', (e) => {
      state.uiConfig.posLayout = e.target.value;
      saveState();
      applyDesignAndLayout(); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      showToast('Posición de Caja actualizada');
    });

    document.getElementById('btn-admin-add-cat').addEventListener('click', () => {
      const val = document.getElementById('admin-new-cat').value.trim();
      if (!val) return;
      state.categories = state.categories || [];
      if (!state.categories.includes(val)) state.categories.push(val);
      document.getElementById('admin-new-cat').value = '';
      saveState();
      renderAdmin();
      showToast(`Categoría "${val}" agregada`);
    });

    let pendingNewMenuPng = '';
    document.getElementById('admin-menu-new-png').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      document.getElementById('admin-menu-png-name').textContent = file.name;
      const reader = new FileReader();
      reader.onload = (ev) => { pendingNewMenuPng = ev.target.result; };
      reader.readAsDataURL(file);
    });

    document.getElementById('btn-admin-add-menu').addEventListener('click', () => {
      const label = document.getElementById('admin-menu-new-label').value.trim();
      const icon = document.getElementById('admin-menu-new-icon').value;
      const customType = document.getElementById('admin-menu-new-type').value;
      const content = document.getElementById('admin-menu-new-content').value.trim();
      const visibility = (document.getElementById('admin-menu-new-roles') && document.getElementById('admin-menu-new-roles').value) || 'todos';
      if (!label) {
        showToast('Escribe un nombre para el apartado', 'warn');
        return;
      }
      state.uiConfig.menuItems.push({
        id: 'custom-' + Date.now(),
        label,
        icon,
        customIconPng: pendingNewMenuPng || '',
        type: 'custom',
        customType,
        visibility,
        content,
        entries: []
      });
      pendingNewMenuPng = '';
      document.getElementById('admin-menu-png-name').textContent = 'Sin PNG (usará ícono elegido)';
      document.getElementById('admin-menu-new-label').value = '';
      document.getElementById('admin-menu-new-content').value = '';
      saveState();
      renderDrawerMenu();
      renderAdmin();
      showToast(`Apartado "${label}" agregado al menú`);
    });

    ['pick-menu-bg', 'pick-menu-accent', 'pick-menu-text'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => {
        state.uiConfig.menuPalette = {
          bg: document.getElementById('pick-menu-bg').value,
          accent: document.getElementById('pick-menu-accent').value,
          text: document.getElementById('pick-menu-text').value
        };
        saveState();
        applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      });
    });

    document.getElementById('btn-apply-full-style-now')?.addEventListener('click', () => {
      saveState();
      applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      renderAdmin();
      showToast('Todos los estilos, colores, barra e íconos aplicados al sistema', 'success');
    });

    document.getElementById('btn-reset-menu-palette').addEventListener('click', () => {
      state.uiConfig.menuPalette = null;
      saveState();
      applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
      renderAdmin();
      showToast('Paleta global restaurada');
    });

    document.getElementById('admin-custom-color').addEventListener('input', (e) => {
      state.uiConfig.themeColor = 'custom';
      state.uiConfig.customColorHex = e.target.value;
      saveState();
      applyAllSystemDesign(true); if (typeof scheduleGlobalUiPush==='function') scheduleGlobalUiPush();
    });

    async function sendSaleToFiscalApi(sale) {
      // SEGURIDAD v10.7.4: prioriza el proxy serverless /api/fiscal-proxy (sin exponer tokens en el navegador)
      const url = (state.settings.fiscalApiUrl || '').trim();
      if (!url || (!url.startsWith('https://') && !url.startsWith('/api/'))) return;
      const payload = {
        proveedor: state.settings.fiscalProvider,
        emisor: { nombre: state.settings.bizName, rif: state.settings.bizRif },
        factura: { numero: sale.number, fecha: sale.date, tasaBCV: sale.rateBs },
        cliente: sale.client || { name: 'Consumidor Final', doc: 'N/A', phone: 'N/A' },
        items: sale.items,
        totales: {
          subtotalUsd: sale.subtotalUsd,
          ivaUsd: sale.ivaUsd,
          totalUsd: sale.totalUsd,
          totalBs: sale.totalBs
        },
        pagos: sale.payments
      };
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(state.settings.fiscalApiToken ? { 'Authorization': 'Bearer ' + state.settings.fiscalApiToken } : {})
          },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (data && data.controlNumber) {
          sale.controlNumber = data.controlNumber;
        }
        sale.fiscalStatus = 'Timbrada';
        saveState();
        showToast(`Factura #${sale.number} timbrada (${sale.controlNumber})`);
      } catch (err) {
        sale.fiscalStatus = 'Pendiente de envío';
        saveState();
        showToast('No se pudo conectar a la Imprenta Digital; factura guardada localmente', 'warn');
      }
    }

    document.getElementById('btn-admin-save-fiscal-api').addEventListener('click', () => {
      state.settings.fiscalMode = document.getElementById('admin-fiscal-mode').value;
      state.settings.fiscalProvider = document.getElementById('admin-fiscal-provider').value;
      state.settings.fiscalApiUrl = document.getElementById('admin-fiscal-url').value.trim();
      state.settings.fiscalApiToken = document.getElementById('admin-fiscal-token').value.trim();
      saveState();
      renderAdmin();
      showToast('Configuración fiscal SENIAT guardada');
    });

    document.getElementById('btn-admin-test-fiscal-api').addEventListener('click', async () => {
      const url = document.getElementById('admin-fiscal-url').value.trim();
      if (!url) {
        showToast('Ingresa una URL HTTPS de tu Imprenta Digital o usa Modo Prueba', 'warn');
        return;
      }
      try {
        const res = await fetch(url, { method: 'HEAD' });
        showToast(`Servidor respondió (${res.status})`);
      } catch (e) {
        showToast('No hay respuesta del servidor fiscal (verifica URL o CORS)', 'warn');
      }
    });

    document.getElementById('btn-admin-save-usd-disc')?.addEventListener('click', () => {
      state.settings.usdCashDiscountPct = Number(document.getElementById('admin-usd-discount-pct').value) || 0;
      saveState();
      renderAdmin();
      showToast(state.settings.usdCashDiscountPct > 0
        ? `Descuento automático en Efectivo USD: ${state.settings.usdCashDiscountPct}%`
        : 'Descuento automático en Efectivo USD desactivado');
    });

    document.getElementById('btn-admin-add-seller')?.addEventListener('click', () => {
      const name = document.getElementById('admin-new-seller').value.trim();
      if (!name) return;
      state.sellers = state.sellers || [];
      if (!state.sellers.includes(name)) state.sellers.push(name);
      document.getElementById('admin-new-seller').value = '';
      saveState();
      populateSellersSelects();
      renderAdmin();
      showToast(`Vendedor "${name}" agregado`);
    });

    document.getElementById('btn-admin-add-method')?.addEventListener('click', () => {
      const name = document.getElementById('admin-new-method-name').value.trim();
      const currency = document.getElementById('admin-new-method-cur').value;
      if (!name) return;
      state.paymentMethods = state.paymentMethods || [];
      if (!state.paymentMethods.some(m => m.name.toLowerCase() === name.toLowerCase())) {
        state.paymentMethods.push({ name, currency });
      }
      document.getElementById('admin-new-method-name').value = '';
      saveState();
      populatePaymentMethodsUI();
      renderAdmin();
      showToast(`Método "${name}" agregado a Caja y Cierre`);
    });

    document.getElementById('toggle-igtf').addEventListener('change', (e) => {
      state.settings.applyIgtf = e.target.checked;
      saveState();
      renderCart();
    });

    document.getElementById('pos-active-seller').addEventListener('change', renderCart);

    document.getElementById('btn-sel-minus').addEventListener('click', () => {
      const item = state.cart[selectedCartIndex];
      if (item) updateCartQty(item.productId, -1);
    });
    document.getElementById('btn-sel-plus').addEventListener('click', () => {
      const item = state.cart[selectedCartIndex];
      if (item) updateCartQty(item.productId, 1);
    });
    document.getElementById('btn-sel-delete').addEventListener('click', () => {
      if (state.cart[selectedCartIndex]) {
        state.cart.splice(selectedCartIndex, 1);
        saveState();
        renderCart();
      }
    });

    document.getElementById('btn-gen-license').addEventListener('click', () => {
      const assignedTo = document.getElementById('lic-assign-to').value.trim() || 'Negocio / Usuario';
      const plan = document.getElementById('lic-plan').value;
      const rand = () => Math.random().toString(36).substring(2, 6).toUpperCase();
      const key = `CTK-${rand()}-${rand()}`;
      state.licenses = state.licenses || [];
      state.licenses.unshift({
        key,
        assignedTo,
        plan,
        active: true,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      // Sincronizar automáticamente con Negocios / Licencias Activas
      state.businesses = Array.isArray(state.businesses) ? state.businesses : [];
      const _bizIdx = state.businesses.findIndex(b => String(b.name || '').toLowerCase() === assignedTo.toLowerCase());
      const _todayIso = new Date().toISOString().slice(0, 10);
      const _matchedU = (state.users || []).find(u =>
        String(u.username || '').toLowerCase() === assignedTo.toLowerCase() ||
        String(u.name || '').toLowerCase() === assignedTo.toLowerCase()
      );
      if (_bizIdx !== -1) {
        state.businesses[_bizIdx].plan = plan;
        state.businesses[_bizIdx].licenseKey = key;
        state.businesses[_bizIdx].activatedAt = _todayIso;
        state.businesses[_bizIdx].createdAt = state.businesses[_bizIdx].createdAt || _todayIso;
        state.businesses[_bizIdx].status = 'Activa';
        if (_matchedU) {
          state.businesses[_bizIdx].ownerUsername = _matchedU.username;
          state.businesses[_bizIdx].ownerName = _matchedU.name || _matchedU.username;
          if (_matchedU.bizName) state.businesses[_bizIdx].bizName = _matchedU.bizName;
          if (_matchedU.bizRif) state.businesses[_bizIdx].bizRif = _matchedU.bizRif;
        }
      } else {
        state.businesses.unshift({
          id: 'BIZ-' + Date.now(),
          name: (_matchedU && _matchedU.bizName) || assignedTo,
          bizName: (_matchedU && _matchedU.bizName) || assignedTo,
          bizRif: (_matchedU && _matchedU.bizRif) || '',
          ownerUsername: (_matchedU && _matchedU.username) || '',
          ownerName: (_matchedU && _matchedU.name) || assignedTo,
          info: (_matchedU && _matchedU.bizRif) || 'Sin RIF',
          plan,
          licenseKey: key,
          createdAt: _todayIso,
          activatedAt: _todayIso,
          status: 'Activa'
        });
      }
      document.getElementById('lic-assign-to').value = '';
      const genBox = document.getElementById('lic-generated-box');
      const genKeyEl = document.getElementById('lic-generated-key');
      if (genBox && genKeyEl) {
        genKeyEl.textContent = key;
        genBox.classList.remove('hidden');
      }
      saveState();
      renderAdmin();
      showToast(`Licencia generada: ${key}`);
    });

    document.getElementById('btn-copy-last-lic').addEventListener('click', () => {
      const k = (document.getElementById('lic-generated-key').textContent || '').trim();
      if (k) copyTextToClipboard(k, `Licencia copiada: ${k}`);
    });

    document.querySelectorAll('.admin-sec-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sec = btn.dataset.adminSec || 'all';
        document.querySelectorAll('.admin-sec-btn').forEach(b => {
          const isActive = b === btn;
          b.className = isActive
            ? 'admin-sec-btn shrink-0 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs transition cursor-pointer'
            : 'admin-sec-btn shrink-0 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer';
        });
        const GROUPS = {
          apis:     ['admin-sec-cloud', 'admin-sec-emailjs', 'admin-sec-fiscal-api', 'admin-sec-ai'],
          licenses: ['admin-sec-licenses', 'admin-sec-biz', 'admin-sec-users-config'],
          support:  ['admin-sec-suite', 'admin-sec-control'],
          system:   ['admin-sec-exe-update', 'admin-sec-system', 'admin-sec-creds-fiscal', 'admin-sec-admin-security', 'admin-sec-db-maint'],
          design:   ['admin-sec-page', 'admin-sec-layout', 'admin-sec-themes', 'admin-sec-colors', 'admin-sec-menu', 'admin-sec-categories', 'admin-sec-excel']
        };
        const ALL_IDS = Object.values(GROUPS).flat();
        const showAll = sec === 'all';
        const allowed = new Set(showAll ? ALL_IDS : (GROUPS[sec] || []));
        ALL_IDS.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.toggle('hidden', !allowed.has(id));
        });
        // Orden lógico limpio por pestaña (CSS flexbox order solo en #view-admin)
        const orderList = showAll
          ? [...GROUPS.apis, ...GROUPS.licenses, ...GROUPS.support, ...GROUPS.system, ...GROUPS.design]
          : (GROUPS[sec] || []);
        orderList.forEach((id, idx) => {
          const el = document.getElementById(id);
          if (el) el.style.order = String(idx + 10);
        });
      });
    });

    document.getElementById('btn-close-admin-auth').addEventListener('click', () => {
      document.getElementById('modal-admin-auth').classList.replace('flex', 'hidden');
    });

    document.getElementById('form-admin-auth').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('admin-auth-user').value.trim();
      const p = document.getElementById('admin-auth-pass').value.trim();
      const errEl = document.getElementById('admin-auth-err');
      const adm = state.adminAuth || { username: 'Truki2005', password: '' };
      if (u === adm.username && p === adm.password) {
        adminUnlocked = true;
        document.getElementById('modal-admin-auth').classList.replace('flex', 'hidden');
        switchTab('admin');
        showToast('Panel de administración desbloqueado');
      } else {
        errEl.textContent = 'Credenciales de administrador incorrectas.';
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('btn-supervisor-lock')?.addEventListener('click', closeSupervisorSession);

    document.getElementById('btn-admin-lock').addEventListener('click', () => {
      adminUnlocked = false;
      switchTab('pos');
      showToast('Panel de administración bloqueado');
    });

    document.getElementById('btn-admin-add-biz').addEventListener('click', () => {
      const name = document.getElementById('admin-new-biz-name').value.trim();
      const info = document.getElementById('admin-new-biz-rif').value.trim();
      if (!name) return;
      state.businesses = state.businesses || [];
      state.businesses.push({ id: 'b-' + Date.now(), name, info, createdAt: new Date().toISOString().slice(0, 10) });
      document.getElementById('admin-new-biz-name').value = '';
      document.getElementById('admin-new-biz-rif').value = '';
      saveState();
      renderAdmin();
      showToast('Negocio agregado');
    });

    document.getElementById('btn-close-edit-sale').addEventListener('click', () => {
      document.getElementById('modal-edit-sale').classList.replace('flex', 'hidden');
    });

    document.getElementById('form-edit-sale').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isAdminOrSupervisor()) {
        showToast('Solo el Supervisor o Administrador puede editar ventas.', 'warn');
        return;
      }
      const id = document.getElementById('edit-sale-id').value;
      const s = state.sales.find(x => x.id === id);
      if (!s) return;
      const newTotal = Math.max(0, Number(document.getElementById('edit-sale-total').value) || 0);
      if (!s.client) s.client = { name: 'Consumidor Final', doc: 'N/A', phone: 'N/A' };
      s.client.name = document.getElementById('edit-sale-client').value.trim() || 'Consumidor Final';
      s.totalUsd = newTotal;
      s.totalBs = newTotal * (s.rateBs || state.settings.rateBs);
      s.editedBy = (activeSessionUser && activeSessionUser.username) || (adminUnlocked ? 'admin' : 'supervisor');
      s.editedAt = new Date().toISOString();
      saveState();
      document.getElementById('modal-edit-sale').classList.replace('flex', 'hidden');
      renderAdmin();
      showToast(`Factura #${s.number} corregida`);
    });

    document.getElementById('btn-admin-export-db').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ctk_cobros_db_respaldo.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('input-admin-import-db').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (imported && imported.products) {
            state = { ...structuredClone(DEFAULT_STATE), ...imported };
            saveState();
            renderAdmin();
            showToast('Base de datos restaurada correctamente');
          }
        } catch (err) {
          showToast('Archivo JSON inválido', 'error');
        }
      };
      reader.readAsText(file);
    });

    // =========================================================================
    // IMPORTADOR PARCIAL DE CÓDIGO (SOLO EDITA EL APARTADO ELEGIDO)
    // =========================================================================
    const ROLLBACK_CODE_KEY = 'ctk_code_rollback_v1';
    const SCOPED_PATCHES_KEY = 'ctk_scoped_patches_v1';
    let stagedImportCode = '';
    let stagedImportScope = 'css';

    function loadScopedPatches() {
      try {
        const raw = localStorage.getItem(SCOPED_PATCHES_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }

    function applyScopedPatchToDom(scope, code) {
      if (scope === 'css') {
        let el = document.getElementById('ctk-custom-patch-css');
        if (!el) {
          el = document.createElement('style');
          el.id = 'ctk-custom-patch-css';
          document.head.appendChild(el);
        }
        // Extract <style> if full html or css file
        const m = code.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
        el.textContent = m ? m[1] : code;
      } else if (scope === 'header') {
        const hdr = document.getElementById('main-header');
        if (hdr) {
          const m = code.match(/<header[^>]*>([\s\S]*?)<\/header>/i);
          hdr.innerHTML = m ? m[1] : code;
          lucide.createIcons();
        }
      } else if (scope === 'menu') {
        const styleM = code.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
        if (styleM || !/<nav|<aside|<button/i.test(code)) {
          let el = document.getElementById('ctk-custom-patch-menu-css');
          if (!el) {
            el = document.createElement('style');
            el.id = 'ctk-custom-patch-menu-css';
            document.head.appendChild(el);
          }
          el.textContent = styleM ? styleM[1] : code;
        } else {
          const nav = document.getElementById('drawer-nav');
          if (nav) {
            nav.innerHTML = code;
            lucide.createIcons();
          }
        }
      } else if (scope.startsWith('section:')) {
        const secId = scope.slice(8);
        const SECTION_DOM_MAP = {
          pos: 'view-pos',
          inventory: 'view-inventory',
          'add-product': 'modal-product',
          annual: 'view-annual',
          transactions: 'view-transactions',
          sales: 'view-sales',
          returns: 'view-returns',
          calc: 'modal-calc',
          profile: 'view-profile',
          settings: 'view-settings'
        };

        // Extract any <style> or <script> inside the imported code
        const styleMatch = code.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
        if (styleMatch) {
          let stEl = document.getElementById('ctk-sec-style-' + secId);
          if (!stEl) {
            stEl = document.createElement('style');
            stEl.id = 'ctk-sec-style-' + secId;
            document.head.appendChild(stEl);
          }
          stEl.textContent = styleMatch[1];
        }

        const cleanHtml = code
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');

        const domId = SECTION_DOM_MAP[secId];
        if (domId && document.getElementById(domId)) {
          const targetEl = document.getElementById(domId);
          const secMatch = cleanHtml.match(/<section[^>]*>([\s\S]*?)<\/section>/i) || cleanHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
          targetEl.innerHTML = secMatch ? secMatch[1] : cleanHtml;
        } else {
          // Custom menu section created by user
          const customItem = ((state.uiConfig && state.uiConfig.menuItems) || []).find(m => m.id === secId);
          if (customItem) {
            customItem.customHtmlOverride = cleanHtml;
            saveState();
          }
        }

        // SEGURIDAD v10.7.4: ejecución dinámica de scripts (new Function) desactivada
        lucide.createIcons();
      } else if (scope === 'js') {
        console.warn('CTK Security v10.7.4: ejecución dinámica de JS desactivada.');
      }
    }

    function applyAllSavedPatches() {
      const patches = loadScopedPatches();
      Object.keys(patches).forEach(scope => {
        if (patches[scope]) applyScopedPatchToDom(scope, patches[scope]);
      });
    }

    function validateImportedHtml(codeText, scope) {
      const errors = [];
      if (!codeText || codeText.trim().length < 5) {
        errors.push('El archivo está vacío.');
      }
      if (scope === 'full' && !/<html/i.test(codeText) && !/<body/i.test(codeText)) {
        errors.push('Para reemplazo completo se requieren etiquetas <html> o <body>.');
      }
      if (scope === 'js' || scope === 'full' || /<script/i.test(codeText)) {
        errors.push('Por seguridad, la importación de archivos JS o HTML con scripts está desactivada en v10.7.4. Usa solo Excel (.xlsx, .xls, .csv) o imágenes válidas.');
      }
      return errors;
    }

    function buildScopedPreviewHtml(scope, codeText) {
      if (scope === 'full') return codeText;
      let baseHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
      if (scope === 'css' || scope === 'menu') {
        const styleM = codeText.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
        const cssBody = styleM ? styleM[1] : (!/<nav|<aside|<button/i.test(codeText) ? codeText : '');
        if (cssBody) {
          baseHtml = baseHtml.replace('</head>', `<style>${cssBody}</style></head>`);
        }
      }
      return baseHtml;
    }

    function loadImportedCodePreview(codeText, sourceName) {
      stagedImportCode = codeText;
      stagedImportScope = document.getElementById('import-target-scope').value;
      document.getElementById('import-code-filename').textContent = sourceName;
      const errors = validateImportedHtml(codeText, stagedImportScope);
      const statusEl = document.getElementById('import-code-status');
      statusEl.classList.remove('hidden');

      if (errors.length === 0) {
        statusEl.className = 'p-3 rounded-xl text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-800';
        statusEl.textContent = `Sin errores. Listo para aplicar solo en: ${stagedImportScope.toUpperCase()} (sin borrar el resto del sistema).`;
      } else {
        statusEl.className = 'p-3 rounded-xl text-xs font-semibold border bg-rose-50 border-rose-200 text-rose-800';
        statusEl.textContent = 'Errores detectados: ' + errors.join(' | ');
      }

      document.getElementById('import-preview-wrap').classList.remove('hidden');
      document.getElementById('btn-apply-imported-top').disabled = false;
      document.getElementById('import-preview-iframe').srcdoc = buildScopedPreviewHtml(stagedImportScope, codeText);
    }

    document.getElementById('input-import-code').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const nameLower = file.name.toLowerCase();

      if (nameLower.endsWith('.rar')) {
        const statusEl = document.getElementById('import-code-status');
        statusEl.classList.remove('hidden');
        statusEl.className = 'p-3 rounded-xl text-xs font-semibold border bg-amber-50 border-amber-200 text-amber-800';
        statusEl.textContent = 'El formato .rar no se puede descomprimir en el navegador; por favor súbelo en .zip, .txt, .css o .html.';
        document.getElementById('import-preview-wrap').classList.add('hidden');
        return;
      }

      if (nameLower.endsWith('.zip')) {
        if (typeof JSZip === 'undefined') {
          showToast('Librería ZIP no disponible sin internet', 'error');
          return;
        }
        try {
          const zip = await JSZip.loadAsync(file);
          const scope = document.getElementById('import-target-scope').value;
          const targetRegex = scope === 'css' ? /\.css$/i : scope === 'js' ? /\.js$/i : /index\.html?$|\.(html?|txt|css|js)$/i;
          const entry = Object.values(zip.files).find(f => !f.dir && targetRegex.test(f.name))
            || Object.values(zip.files).find(f => !f.dir && /\.(html?|txt|css|js)$/i.test(f.name));
          if (!entry) {
            showToast('No se encontró un archivo compatible dentro del .zip', 'error');
            return;
          }
          const content = await entry.async('string');
          loadImportedCodePreview(content, `${file.name} → ${entry.name}`);
        } catch (err) {
          showToast('Error al leer el archivo .zip', 'error');
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => loadImportedCodePreview(ev.target.result, file.name);
      reader.readAsText(file);
    });

    function applyStagedImportedCode() {
      if (!stagedImportCode) return;
      const scope = document.getElementById('import-target-scope').value;

      if (scope !== 'full') {
        try {
          const prevPatches = loadScopedPatches();
          localStorage.setItem(ROLLBACK_CODE_KEY, JSON.stringify({ type: 'scoped', patches: prevPatches }));
          prevPatches[scope] = stagedImportCode;
          localStorage.setItem(SCOPED_PATCHES_KEY, JSON.stringify(prevPatches));
        } catch (e) {}
        applyScopedPatchToDom(scope, stagedImportCode);
        showToast(`Apartado "${scope}" actualizado sin borrar el resto del código`);
        return;
      }

      try {
        localStorage.setItem(ROLLBACK_CODE_KEY, JSON.stringify({ type: 'full', html: '<!DOCTYPE html>\n' + document.documentElement.outerHTML }));
      } catch (e) {}

      const rollbackBanner = `
        <button id="ctk-floating-rollback" style="position:fixed;bottom:14px;left:14px;z-index:99999;background:#f59e0b;color:#0f172a;font-weight:700;font-size:12px;padding:8px 14px;border-radius:12px;border:2px solid #78350f;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;" onclick="alert('Restauración HTML desactivada por seguridad. Usa el respaldo JSON.')">↩ Retroceder Código Anterior</button>
      `;
      const finalHtml = stagedImportCode.includes('</body>')
        ? stagedImportCode.replace('</body>', rollbackBanner + '</body>')
        : stagedImportCode + rollbackBanner;

      showToast('Por seguridad, el reemplazo HTML con document.write está desactivado en v10.7.4.', 'warn');
    }
    document.getElementById('btn-apply-imported-code').addEventListener('click', applyStagedImportedCode);
    document.getElementById('btn-apply-imported-top').addEventListener('click', applyStagedImportedCode);

    document.getElementById('btn-code-rollback').addEventListener('click', () => {
      try {
        const raw = localStorage.getItem(ROLLBACK_CODE_KEY);
        if (!raw) {
          showToast('No hay una versión anterior guardada todavía', 'warn');
          return;
        }
        const parsed = JSON.parse(raw);
        if (parsed.type === 'scoped') {
          localStorage.setItem(SCOPED_PATCHES_KEY, JSON.stringify(parsed.patches || {}));
          ['ctk-custom-patch-css', 'ctk-custom-patch-menu-css'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.remove();
          });
          applyAllSavedPatches();
          showToast('Cambio parcial revertido al estado anterior');
          return;
        }
        if (parsed.html) {
          showToast('Por seguridad, la restauración HTML completa con document.write está desactivada.', 'warn');
        }
      } catch (e) {
        showToast('No se pudo restaurar la versión anterior', 'error');
      }
    });

    document.getElementById('btn-admin-clear-sales').addEventListener('click', () => {
      if (!adminUnlocked) { showToast('Solo el Administrador puede limpiar el historial de ventas.', 'warn'); return; }
      if (!confirm('¿Seguro que deseas vaciar las ventas actuales? Recomendamos exportar respaldo JSON primero.')) return;
      state.sales = [];
      saveState();
      renderAdmin();
      showToast('Historial de ventas limpiado');
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      if (state.activeWorkspaceOwner && typeof syncLiveWorkspaceToStore === 'function') {
        syncLiveWorkspaceToStore();
        saveState();
      }
      adminUnlocked = false;
      supervisorUnlocked = false;
      activeSessionUser = null;
      if (typeof clearLiveWorkspaceInMemory === 'function') clearLiveWorkspaceInMemory();
      clearActiveSession();
      closeDrawer();
      document.getElementById('login-pass').value = '';
      document.getElementById('login-error').classList.add('hidden');
      document.getElementById('login-screen').classList.remove('hidden');
      if (window.ctkQuickAccess && typeof window.ctkQuickAccess.showQuickUnlockIfRemembered === 'function') {
        setTimeout(() => window.ctkQuickAccess.showQuickUnlockIfRemembered(), 120);
      }
    });

    // Sincronización con Tasa Oficial BCV (ve.dolarapi.com)
    async function syncOfficialBcvRate(silent = false) {
      try {
        const res = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const rate = Number(data.promedio || data.venta || data.compra);
        if (rate > 0) {
          state.settings.rateBs = Number(rate.toFixed(2));
          saveState();
          document.getElementById('quick-rate-input').value = state.settings.rateBs;
          if (document.getElementById('cfg-rate-bs')) {
            document.getElementById('cfg-rate-bs').value = state.settings.rateBs;
          }
          switchTab(activeTab);
          if (!silent) showToast(`Tasa oficial BCV actualizada: ${state.settings.rateBs.toFixed(2)} Bs./$`);
          return true;
        }
      } catch (e) {
        if (!silent) showToast('Sin conexión para consultar BCV; usando tasa guardada', 'warn');
      }
      return false;
    }

    document.getElementById('btn-sync-bcv-modal').addEventListener('click', () => syncOfficialBcvRate(false));
    document.getElementById('btn-sync-bcv-cfg').addEventListener('click', () => syncOfficialBcvRate(false));

    // =========================================================================
    // DESCARGAR / INSTALAR APLICACIÓN (PWA + EJECUTABLE HTML)
    // =========================================================================
    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      showToast('¡CTK Cobros quedó instalada!');
    });

    async function handleDownloadAppAction() {
      if (deferredInstallPrompt) {
        try {
          deferredInstallPrompt.prompt();
          const choice = await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          if (choice && choice.outcome === 'accepted') {
            showToast('¡Aplicación agregada a tu pantalla de inicio!');
            return;
          }
        } catch (err) {}
      }
      document.getElementById('modal-install-app').classList.replace('hidden', 'flex');
      lucide.createIcons();
    }

    ['btn-install-login', 'btn-install-drawer', 'btn-install-settings'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', handleDownloadAppAction);
    });

    ['btn-close-install-modal', 'btn-close-install-bottom'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => {
        document.getElementById('modal-install-app').classList.replace('flex', 'hidden');
      });
    });

    document.getElementById('btn-download-html-app').addEventListener('click', () => {
      const installModal = document.getElementById('modal-install-app');
      installModal.classList.replace('flex', 'hidden');
      const fullHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
      const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CTK_Cobros_App.html';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Descargando CTK_Cobros_App.html');
    });



    // =========================================================================
    // CONTROL DE ACCESO PREMIUM (LICENCIA + CÓDIGO DE AUTORIZACIÓN)
    // =========================================================================
    function getLicensePlanDays(plan) {
      const p = String(plan || '').toLowerCase();
      if (p.includes('quincen')) return 15;
      if (p.includes('3 mes') || p.includes('trimest')) return 90;
      if (p.includes('anual') || p.includes('año')) return 365;
      if (p.includes('permanen')) return 36500;
      return 30;
    }

    function computeLicenseExpiry(plan) {
      const days = getLicensePlanDays(plan);
      return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }

    function getUserTrialDaysLeft(usr) {
      if (!usr || !usr.trialEndsAt) return 0;
      const diff = new Date(usr.trialEndsAt).getTime() - Date.now();
      return diff > 0 ? Math.ceil(diff / (24 * 60 * 60 * 1000)) : 0;
    }

    function hasActivePremiumLicense() {
      if (adminUnlocked) return true;
      if (!activeSessionUser) return false;
      const key = activeSessionUser.licenseKey || (state.auth && state.auth.username && activeSessionUser.username === state.auth.username ? 'CTK-MASTER-2026' : '');
      if (key) {
        const licOk = (state.licenses || []).some(l => {
          if (!l || l.key !== key || !l.active) return false;
          if (l.expiresAt && new Date(l.expiresAt).getTime() <= Date.now()) return false;
          return true;
        });
        if (licOk) return true;
      }
      const ownerUsr = (state.users || []).find(u => String(u.username || '').toLowerCase() === String(activeSessionUser.ownerKey || activeSessionUser.username || '').toLowerCase()) || activeSessionUser;
      if (getUserTrialDaysLeft(ownerUsr) > 0) return true;
      return false;
    }

    function openPremiumActivateModal() {
      document.getElementById('prem-activate-err').classList.add('hidden');
      document.getElementById('modal-activate-premium').classList.replace('hidden', 'flex');
      lucide.createIcons();
    }

    function getOwnerLicenseInfo() {
      if (adminUnlocked) {
        return { state: 'active', daysLeft: 9999, endsAt: null, plan: 'Acceso Administrativo', key: '' };
      }
      if (!activeSessionUser) {
        return { state: 'none', daysLeft: 0, endsAt: null, plan: '', key: '' };
      }
      const key = activeSessionUser.licenseKey || (state.auth && state.auth.username && activeSessionUser.username === state.auth.username ? 'CTK-MASTER-2026' : '');
      if (key) {
        const lic = (state.licenses || []).find(l => l && l.key === key && l.active);
        if (lic) {
          if (!lic.expiresAt) {
            return { state: 'active', daysLeft: 9999, endsAt: null, plan: lic.plan || 'Permanente / Master', key };
          }
          const diff = new Date(lic.expiresAt).getTime() - Date.now();
          if (diff > 0) {
            return { state: 'active', daysLeft: Math.ceil(diff / (24 * 60 * 60 * 1000)), endsAt: lic.expiresAt, plan: lic.plan || 'Licencia Activa', key };
          }
        }
      }
      const ownerUsr = (state.users || []).find(u => String(u.username || '').toLowerCase() === String(activeSessionUser.ownerKey || activeSessionUser.username || '').toLowerCase()) || activeSessionUser;
      const tLeft = getUserTrialDaysLeft(ownerUsr);
      if (tLeft > 0) {
        return { state: 'trial', daysLeft: tLeft, endsAt: ownerUsr.trialEndsAt || null, plan: 'Prueba Gratis (5 días)', key: '' };
      }
      return { state: 'expired', daysLeft: 0, endsAt: (ownerUsr && ownerUsr.trialEndsAt) || null, plan: '', key };
    }

    function renderTrialStatusCard() {
      const card = document.getElementById('cfg-trial-status-card');
      if (!card) return;
      const info = getOwnerLicenseInfo();
      const badge = document.getElementById('cfg-trial-badge');
      const title = document.getElementById('cfg-trial-title');
      const sub = document.getElementById('cfg-trial-subtitle');
      const daysEl = document.getElementById('cfg-trial-days-left');
      const endEl = document.getElementById('cfg-trial-end-date');
      const bar = document.getElementById('cfg-trial-bar');
      const progWrap = document.getElementById('cfg-trial-progress-wrap');

      if (info.state === 'active') {
        card.className = 'bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-3';
        if (title) title.textContent = 'Licencia Activa';
        if (sub) sub.textContent = info.plan || 'Acceso completo habilitado';
        if (badge) { badge.textContent = '✅ Activa'; badge.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-700'; }
        if (progWrap) progWrap.classList.toggle('hidden', !info.endsAt);
        if (info.endsAt) {
          if (daysEl) daysEl.textContent = `Te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}`;
          if (endEl) endEl.textContent = `Vence: ${new Date(info.endsAt).toLocaleDateString('es-VE')}`;
          if (bar) { bar.className = 'h-full bg-emerald-500 rounded-full transition-all'; bar.style.width = `${Math.min(100, Math.max(8, Math.round((info.daysLeft / 30) * 100)))}%`; }
        }
      } else if (info.state === 'trial') {
        const pct = Math.min(100, Math.max(10, Math.round((info.daysLeft / 5) * 100)));
        card.className = 'bg-white p-5 rounded-2xl border border-amber-300 shadow-sm space-y-3';
        if (title) title.textContent = 'Modo Prueba Gratis (5 días)';
        if (sub) sub.textContent = `Este es un modo prueba por 5 días. Te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}.`;
        if (badge) { badge.textContent = `⏳ ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}`; badge.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800'; }
        if (progWrap) progWrap.classList.remove('hidden');
        if (daysEl) daysEl.textContent = `${info.daysLeft} de 5 días restantes`;
        if (endEl) endEl.textContent = info.endsAt ? `Finaliza: ${new Date(info.endsAt).toLocaleDateString('es-VE')}` : '';
        if (bar) { bar.className = info.daysLeft <= 2 ? 'h-full bg-amber-500 rounded-full transition-all' : 'h-full bg-emerald-500 rounded-full transition-all'; bar.style.width = `${pct}%`; }
      } else {
        card.className = 'bg-rose-50 p-5 rounded-2xl border border-rose-300 shadow-sm space-y-3';
        if (title) title.textContent = '⚠️ Prueba o Licencia Vencida';
        if (sub) sub.textContent = 'Tu tiempo de prueba de 5 días o licencia ha terminado.';
        if (badge) { badge.textContent = '🔒 Bloqueada'; badge.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-rose-200 text-rose-800'; }
        if (progWrap) progWrap.classList.remove('hidden');
        if (daysEl) daysEl.textContent = '0 días restantes';
        if (endEl) endEl.textContent = 'Activa un plan para continuar';
        if (bar) { bar.className = 'h-full bg-rose-500 rounded-full'; bar.style.width = '0%'; }
      }

      // Sincronizar también el contador en Perfil de Usuario (#view-profile)
      const pCard = document.getElementById('prof-trial-status-card');
      if (pCard) {
        const pBadge = document.getElementById('prof-trial-badge');
        const pTitle = document.getElementById('prof-trial-title');
        const pSub = document.getElementById('prof-trial-subtitle');
        const pDays = document.getElementById('prof-trial-days-left');
        const pEnd = document.getElementById('prof-trial-end-date');
        const pBar = document.getElementById('prof-trial-bar');
        const pProg = document.getElementById('prof-trial-progress-wrap');
        if (info.state === 'active') {
          pCard.className = 'bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-3';
          if (pTitle) pTitle.textContent = 'Licencia Activa';
          if (pSub) pSub.textContent = info.plan || 'Acceso completo habilitado';
          if (pBadge) { pBadge.textContent = '✅ Activa'; pBadge.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-700'; }
          if (pProg) pProg.classList.toggle('hidden', !info.endsAt);
          if (info.endsAt) {
            if (pDays) pDays.textContent = `Te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}`;
            if (pEnd) pEnd.textContent = `Vence: ${new Date(info.endsAt).toLocaleDateString('es-VE')}`;
            if (pBar) { pBar.className = 'h-full bg-emerald-500 rounded-full transition-all'; pBar.style.width = `${Math.min(100, Math.max(8, Math.round((info.daysLeft / 30) * 100)))}%`; }
          }
        } else if (info.state === 'trial') {
          const pct = Math.min(100, Math.max(10, Math.round((info.daysLeft / 5) * 100)));
          pCard.className = 'bg-white p-5 rounded-2xl border border-amber-300 shadow-sm space-y-3';
          if (pTitle) pTitle.textContent = 'Modo Prueba Gratis (5 días)';
          if (pSub) pSub.textContent = `Este es un modo prueba por 5 días. Te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}.`;
          if (pBadge) { pBadge.textContent = `⏳ ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}`; pBadge.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800'; }
          if (pProg) pProg.classList.remove('hidden');
          if (pDays) pDays.textContent = `${info.daysLeft} de 5 días restantes`;
          if (pEnd) pEnd.textContent = info.endsAt ? `Finaliza: ${new Date(info.endsAt).toLocaleDateString('es-VE')}` : '';
          if (pBar) { pBar.className = info.daysLeft <= 2 ? 'h-full bg-amber-500 rounded-full transition-all' : 'h-full bg-emerald-500 rounded-full transition-all'; pBar.style.width = `${pct}%`; }
        } else {
          pCard.className = 'bg-rose-50 p-5 rounded-2xl border border-rose-300 shadow-sm space-y-3';
          if (pTitle) pTitle.textContent = '⚠️ Prueba o Licencia Vencida';
          if (pSub) pSub.textContent = 'Tu tiempo de prueba de 5 días o licencia ha terminado.';
          if (pBadge) { pBadge.textContent = '🔒 Bloqueada'; pBadge.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-rose-200 text-rose-800'; }
          if (pProg) pProg.classList.remove('hidden');
          if (pDays) pDays.textContent = '0 días restantes';
          if (pEnd) pEnd.textContent = 'Activa un plan para continuar';
          if (pBar) { pBar.className = 'h-full bg-rose-500 rounded-full'; pBar.style.width = '0%'; }
        }
      }

      // Sincronizar también el contador visible en la pantalla de Inicio (#view-home)
      const hCard = document.getElementById('home-trial-badge-card');
      if (hCard) {
        const hIcon = document.getElementById('home-trial-icon');
        const hTitle = document.getElementById('home-trial-title');
        const hSub = document.getElementById('home-trial-sub');
        const hBarWrap = document.getElementById('home-trial-bar-wrap');
        const hBar = document.getElementById('home-trial-bar');
        const hWa = document.getElementById('home-trial-wa-btn');

        if (info.state === 'trial') {
          const pct = Math.min(100, Math.max(10, Math.round((info.daysLeft / 5) * 100)));
          hCard.className = 'rounded-2xl border border-amber-300 bg-amber-50/90 p-3 sm:p-3.5 shadow-xs space-y-2';
          if (hIcon) hIcon.textContent = '⏳';
          if (hTitle) hTitle.textContent = `Modo Prueba Gratis: te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'}`;
          if (hSub) hSub.textContent = info.endsAt ? `${info.daysLeft} de 5 días • Vence el ${new Date(info.endsAt).toLocaleDateString('es-VE')}` : `${info.daysLeft} de 5 días restantes`;
          if (hBarWrap) hBarWrap.classList.remove('hidden');
          if (hBar) { hBar.className = info.daysLeft <= 2 ? 'h-full bg-amber-500 rounded-full transition-all' : 'h-full bg-emerald-500 rounded-full transition-all'; hBar.style.width = `${pct}%`; }
          if (hWa) hWa.classList.remove('hidden');
        } else if (info.state === 'active' && info.endsAt) {
          hCard.className = 'rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3 sm:p-3.5 shadow-xs space-y-1.5';
          if (hIcon) hIcon.textContent = '✅';
          if (hTitle) hTitle.textContent = `Licencia Activa (${info.plan || 'Plan'})`;
          if (hSub) hSub.textContent = `Te quedan ${info.daysLeft} día${info.daysLeft === 1 ? '' : 's'} • Vence el ${new Date(info.endsAt).toLocaleDateString('es-VE')}`;
          if (hBarWrap) hBarWrap.classList.add('hidden');
          if (hWa) hWa.classList.add('hidden');
        } else {
          hCard.classList.add('hidden');
        }
      }
    }

    function syncLicenseExpiredLockOverlay() {
      const overlay = document.getElementById('modal-license-expired-lock');
      if (!overlay) return;
      const loginScreen = document.getElementById('login-screen');
      const isLoggedIn = Boolean(activeSessionUser) && (!loginScreen || loginScreen.classList.contains('hidden'));
      const shouldLock = isLoggedIn && !adminUnlocked && !hasActivePremiumLicense();
      if (shouldLock) {
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        if (typeof closeDrawer === 'function') closeDrawer();
      } else {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
      }
    }

    function updatePremiumLockUI() {
      const unlocked = hasActivePremiumLicense();
      const banner = document.getElementById('premium-lock-banner');
      if (banner) {
        if (unlocked) banner.classList.add('hidden');
        else banner.classList.remove('hidden');
      }
      const chkBtn = document.getElementById('btn-checkout');
      if (chkBtn) {
        const span = chkBtn.querySelector('span');
        if (span) span.textContent = unlocked ? 'Procesar Cobro (F2)' : 'Procesar Cobro (Premium 🔒)';
      }
      renderTrialStatusCard();
      syncLicenseExpiredLockOverlay();
      lucide.createIcons();
    }

    document.addEventListener('click', (ev) => {
      if (ev.target.closest('#btn-expired-open-activate')) {
        openPremiumActivateModal();
        return;
      }
      if (ev.target.closest('#btn-expired-logout')) {
        const ov = document.getElementById('modal-license-expired-lock');
        if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
        if (state.activeWorkspaceOwner && typeof syncLiveWorkspaceToStore === 'function') {
          syncLiveWorkspaceToStore();
          saveState();
        }
        adminUnlocked = false;
        supervisorUnlocked = false;
        activeSessionUser = null;
        if (typeof clearLiveWorkspaceInMemory === 'function') clearLiveWorkspaceInMemory();
        if (typeof clearActiveSession === 'function') clearActiveSession();
        if (typeof closeDrawer === 'function') closeDrawer();
        const lp = document.getElementById('login-pass');
        const le = document.getElementById('login-error');
        const ls = document.getElementById('login-screen');
        if (lp) lp.value = '';
        if (le) le.classList.add('hidden');
        if (ls) ls.classList.remove('hidden');
      }
    });

    document.getElementById('btn-open-premium-modal').addEventListener('click', openPremiumActivateModal);
    document.getElementById('btn-close-premium-modal').addEventListener('click', () => {
      document.getElementById('modal-activate-premium').classList.replace('flex', 'hidden');
    });

    document.getElementById('form-activate-premium').addEventListener('submit', (e) => {
      e.preventDefault();
      const key = document.getElementById('prem-license-key').value.trim().toUpperCase();
      const code = document.getElementById('prem-auth-code').value.trim();
      const errEl = document.getElementById('prem-activate-err');

      const validLic = (state.licenses || []).find(l => l.key === key && l.active);
      if (!validLic) {
        errEl.textContent = 'Clave de licencia inválida o suspendida.';
        errEl.classList.remove('hidden');
        return;
      }
      if (code !== getSpecialAdminCode()) {
        errEl.textContent = 'Código de autorización incorrecto.';
        errEl.classList.remove('hidden');
        return;
      }
      if (activeSessionUser) {
        activeSessionUser.licenseKey = key;
        const usr = (state.users || []).find(u => u.username === activeSessionUser.username);
        if (usr) usr.licenseKey = key;
        saveState();
        saveActiveSession();
      }
      document.getElementById('form-activate-premium').reset();
      document.getElementById('modal-activate-premium').classList.replace('flex', 'hidden');
      updatePremiumLockUI();
      showToast('¡Licencia Premium activada! Ahora registra tu Supervisor y Vendedor independiente');
      if (typeof openUserTeamModal === 'function') openUserTeamModal();
    });

    let pendingDeleteUsername = null;
    let delUserTimer = null;

    function closeDeleteUserCountdownModal() {
      if (delUserTimer) { clearInterval(delUserTimer); delUserTimer = null; }
      pendingDeleteUsername = null;
      document.getElementById('modal-confirm-delete-user')?.classList.replace('flex', 'hidden');
    }

    function openDeleteUserCountdownModal(username) {
      const usr = (state.users || []).find(u => u.username === username);
      if (!usr) return;
      pendingDeleteUsername = usr.username;
      const storeCode = usr.storeCode || (typeof getUserStoreCode === 'function' ? getUserStoreCode(usr.username) : ('CTK-TIENDA-' + usr.username.toUpperCase()));
      document.getElementById('del-user-target-label').textContent = `${usr.name || usr.username} (${usr.username})`;
      document.getElementById('del-user-store-label').textContent = storeCode;

      const confirmBtn = document.getElementById('btn-confirm-del-user');
      const countText = document.getElementById('del-user-countdown-text');
      let secs = 8;
      confirmBtn.disabled = true;
      confirmBtn.textContent = `Eliminar (${secs}s)`;
      countText.textContent = `Límite de seguridad: espera ${secs} segundos para eliminar...`;

      if (delUserTimer) clearInterval(delUserTimer);
      document.getElementById('modal-confirm-delete-user').classList.replace('hidden', 'flex');

      delUserTimer = setInterval(() => {
        secs--;
        if (secs > 0) {
          confirmBtn.textContent = `Eliminar (${secs}s)`;
          countText.textContent = `Límite de seguridad: espera ${secs} segundos para eliminar...`;
        } else {
          clearInterval(delUserTimer);
          delUserTimer = null;
          confirmBtn.disabled = false;
          confirmBtn.textContent = 'Eliminar Todo';
          countText.textContent = 'Ya puedes confirmar la eliminación definitiva.';
        }
      }, 1000);
    }

    document.getElementById('btn-close-del-user-modal')?.addEventListener('click', closeDeleteUserCountdownModal);
    document.getElementById('btn-cancel-del-user')?.addEventListener('click', closeDeleteUserCountdownModal);
    document.getElementById('btn-confirm-del-user')?.addEventListener('click', () => {
      if (!pendingDeleteUsername) return;
      const usr = (state.users || []).find(u => u.username === pendingDeleteUsername);
      if (!usr) { closeDeleteUserCountdownModal(); return; }
      const ownerKey = usr.username.toLowerCase();
      const uStoreCode = usr.storeCode || (typeof getUserStoreCode === 'function' ? getUserStoreCode(usr.username) : ('CTK-TIENDA-' + usr.username.toUpperCase()));

      state.deletedUsers = Array.isArray(state.deletedUsers) ? state.deletedUsers : [];
      if (!state.deletedUsers.includes(ownerKey)) state.deletedUsers.push(ownerKey);
      state.users = (state.users || []).filter(u => u.username.toLowerCase() !== ownerKey);
      if (state.userWorkspaces && state.userWorkspaces[ownerKey]) {
        delete state.userWorkspaces[ownerKey];
      }
      if (Array.isArray(state.licenses)) {
        state.licenses = state.licenses.filter(l => {
          const sameKey = usr.licenseKey && l.key === usr.licenseKey;
          const sameOwner = l.assignedTo && (l.assignedTo.toLowerCase() === (usr.name || '').toLowerCase() || l.assignedTo.toLowerCase() === ownerKey);
          return !sameKey && !sameOwner;
        });
      }
      if (state.activeWorkspaceOwner === ownerKey && typeof activateUserWorkspace === 'function') {
        activateUserWorkspace('ctkcobros');
      }
      saveState();
      closeDeleteUserCountdownModal();
      renderAdmin();
      if (typeof syncExcelCategoryDropdowns === 'function') syncExcelCategoryDropdowns();
      if (typeof deleteSupabaseUserRow === 'function') deleteSupabaseUserRow(uStoreCode, ownerKey);
      showToast(`Usuario ${usr.username}, sus datos y su fila en Supabase eliminados`);
    });

    function openUserTeamModal() {
      const modal = document.getElementById('modal-register-user-team');
      if (!modal) return;
      const ownerKey = (activeSessionUser && activeSessionUser.ownerKey) || state.activeWorkspaceOwner || 'ctkcobros';
      state.userWorkspaces = state.userWorkspaces || {};
      const ws = state.userWorkspaces[ownerKey] || createBlankWorkspace(activeSessionUser);
      const sup = ws.supervisor || {};
      const ven = (Array.isArray(ws.vendors) && ws.vendors[0]) ? ws.vendors[0] : {};
      document.getElementById('team-sup-name').value = sup.name || '';
      document.getElementById('team-sup-user').value = sup.username || '';
      document.getElementById('team-sup-email').value = sup.email || '';
      document.getElementById('team-sup-pass').value = sup.password || '';
      document.getElementById('team-ven-name').value = ven.name || '';
      document.getElementById('team-ven-user').value = ven.username || '';
      document.getElementById('team-ven-pass').value = ven.password || '';
      document.getElementById('team-reg-err').classList.add('hidden');
      modal.classList.replace('hidden', 'flex');
    }

    document.getElementById('btn-open-user-team')?.addEventListener('click', openUserTeamModal);
    document.getElementById('btn-close-user-team')?.addEventListener('click', () => {
      document.getElementById('modal-register-user-team')?.classList.replace('flex', 'hidden');
    });
    document.getElementById('btn-skip-user-team')?.addEventListener('click', () => {
      document.getElementById('modal-register-user-team')?.classList.replace('flex', 'hidden');
    });

    document.getElementById('form-register-user-team')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const supName = document.getElementById('team-sup-name').value.trim();
      const supUser = document.getElementById('team-sup-user').value.trim();
      const supEmail = document.getElementById('team-sup-email').value.trim().toLowerCase();
      const supPass = document.getElementById('team-sup-pass').value.trim();
      const venName = document.getElementById('team-ven-name').value.trim();
      const venUser = document.getElementById('team-ven-user').value.trim();
      const venPass = document.getElementById('team-ven-pass').value.trim();
      const errEl = document.getElementById('team-reg-err');

      if (!supUser || !supPass || !venUser || !venPass) {
        errEl.textContent = 'Completa usuario y contraseña tanto para el Supervisor como para el Vendedor.';
        errEl.classList.remove('hidden');
        return;
      }
      if (supUser.toLowerCase() === venUser.toLowerCase()) {
        errEl.textContent = 'El usuario del Supervisor y el del Vendedor deben ser diferentes.';
        errEl.classList.remove('hidden');
        return;
      }

      const ownerKey = (activeSessionUser && activeSessionUser.ownerKey) || state.activeWorkspaceOwner || 'ctkcobros';
      state.userWorkspaces = state.userWorkspaces || {};
      if (!state.userWorkspaces[ownerKey]) state.userWorkspaces[ownerKey] = createBlankWorkspace(activeSessionUser);
      const ws = state.userWorkspaces[ownerKey];

      ws.supervisor = {
        name: supName || 'Supervisor',
        username: supUser,
        email: supEmail || '',
        password: supPass,
        role: 'Supervisor'
      };
      const vNameFinal = venName || venUser;
      ws.vendors = [{
        name: vNameFinal,
        username: venUser,
        password: venPass,
        role: 'Vendedor'
      }];
      state.sellers = state.sellers || [];
      if (!state.sellers.includes(vNameFinal)) state.sellers.push(vNameFinal);
      ws.sellers = state.sellers;

      saveState();
      if (typeof renderSellerSelectors === 'function') renderSellerSelectors();
      document.getElementById('modal-register-user-team').classList.replace('flex', 'hidden');
      showToast('Supervisor y Vendedor independientes guardados');
    });

    // Bloquea cualquier acción operativa en <main> si no hay licencia activa (solo deja navegar o activar)
    const mainAppEl = document.getElementById('main-app-content');
    if (mainAppEl) {
      mainAppEl.addEventListener('click', (e) => {
        if (hasActivePremiumLicense()) return;
        if (e.target.closest('#premium-lock-banner') || e.target.closest('#btn-open-premium-modal') || e.target.closest('#btn-home-open-menu')) return;
        const actionEl = e.target.closest('button, .pos-prod-card, [data-prod-id]');
        if (!actionEl) return;
        // Permitir solo botones de cambio de vista/categoría dentro de la navegación visual
        if (actionEl.classList.contains('pos-cat-pill') || actionEl.classList.contains('inv-cat-pill')) return;
        e.preventDefault();
        e.stopPropagation();
        showToast('Función Premium — Activa tu licencia y código para operar', 'warn');
        openPremiumActivateModal();
      }, true);

      mainAppEl.addEventListener('submit', (e) => {
        if (hasActivePremiumLicense()) return;
        e.preventDefault();
        e.stopPropagation();
        showToast('Función Premium — Activa tu licencia y código para operar', 'warn');
        openPremiumActivateModal();
      }, true);
    }

    // Init
    window.addEventListener('DOMContentLoaded', () => {
      const SYSTEM_OWNER = Object.freeze({ name: 'Jose Leando molina seijas', phone: '+58 414-588-4114', email: 'ctkcobros.aplicacion@gmail.com' });
      const WATERMARK_TEXT = 'CTK Cobros • ' + SYSTEM_OWNER.name + ' • ' + SYSTEM_OWNER.phone;
      let isEnforcingWm = false;

      const SETTINGS_WM_CARD_HTML = `
        <div class="ctk-settings-wm-overlay" aria-hidden="true">
          <span>CTK Cobros • Jose Leando molina seijas • +58 414-588-4114</span>
        </div>
        <div class="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 class="font-extrabold text-slate-900 text-sm">Marca de Agua y Registro de Propiedad del Sistema</h3>
            <p class="text-xs text-slate-500">Información oficial protegida contra borrado o modificación</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">Protección Anti-Borrado Activa</span>
        </div>
        <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="sm:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p class="text-[10px] font-bold uppercase text-blue-700">Sistema</p>
            <p class="font-bold text-slate-900 mt-0.5">CTK Cobros — Punto de Venta Multimoneda</p>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p class="text-[10px] font-bold uppercase text-blue-700">Propietario y Autor</p>
            <p id="settings-wm-owner" class="font-bold text-slate-900 mt-0.5">Jose Leando molina seijas</p>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p class="text-[10px] font-bold uppercase text-emerald-700">WhatsApp Oficial de Soporte</p>
            <p id="settings-wm-phone" class="font-mono font-bold text-slate-900 mt-0.5">+58 414-588-4114</p>
          </div>
          <div class="sm:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p class="text-[10px] font-bold uppercase text-blue-700">Correo Oficial</p>
            <a id="settings-wm-email" href="mailto:ctkcobros.aplicacion@gmail.com" class="font-mono font-bold text-blue-700 hover:underline mt-0.5 inline-block">ctkcobros.aplicacion@gmail.com</a>
          </div>
        </div>`;

      function enforceOwnerIntegrity() {
        if (isEnforcingWm) return;
        isEnforcingWm = true;
        try {
          const nameEl = document.getElementById('owner-name-lock');
          const phoneEl = document.getElementById('owner-phone-lock');
          if (nameEl && nameEl.textContent !== SYSTEM_OWNER.name) nameEl.textContent = SYSTEM_OWNER.name;
          if (phoneEl && phoneEl.textContent !== SYSTEM_OWNER.phone) phoneEl.textContent = SYSTEM_OWNER.phone;

          const settingsSec = document.getElementById('view-settings');
          if (settingsSec) {
            let wmCard = document.getElementById('ctk-settings-watermark-card');
            if (!wmCard) {
              wmCard = document.createElement('div');
              wmCard.id = 'ctk-settings-watermark-card';
              wmCard.className = 'ctk-settings-wm-bg bg-white p-5 rounded-2xl border-2 border-blue-200 shadow-sm space-y-3 select-none';
              wmCard.innerHTML = SETTINGS_WM_CARD_HTML;
              settingsSec.appendChild(wmCard);
            }
            const sOwner = document.getElementById('settings-wm-owner');
            const sPhone = document.getElementById('settings-wm-phone');
            if (!sOwner || !sPhone) {
              wmCard.innerHTML = SETTINGS_WM_CARD_HTML;
            } else {
              if (sOwner.textContent !== SYSTEM_OWNER.name) sOwner.textContent = SYSTEM_OWNER.name;
              if (sPhone.textContent !== SYSTEM_OWNER.phone) sPhone.textContent = SYSTEM_OWNER.phone;
            }
            if (wmCard.style.display && wmCard.style.display === 'none') wmCard.style.display = 'block';
            if (wmCard.style.visibility && wmCard.style.visibility === 'hidden') wmCard.style.visibility = 'visible';
            if (wmCard.style.opacity && Number(wmCard.style.opacity) < 0.5) wmCard.style.opacity = '1';
          }
        } finally {
          isEnforcingWm = false;
        }
      }

      enforceOwnerIntegrity();
      if (typeof MutationObserver !== 'undefined') {
        const wmObserver = new MutationObserver(() => enforceOwnerIntegrity());
        wmObserver.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
      }
      setInterval(enforceOwnerIntegrity, 2500);

      // Bloqueo básico anti-inspección y copia rápida (permite escribir/pegar en inputs)
      document.addEventListener('contextmenu', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag !== 'input' && tag !== 'textarea') e.preventDefault();
      });
      document.addEventListener('keydown', (e) => {
        const k = (e.key || '').toLowerCase();
        const ctrl = e.ctrlKey || e.metaKey;
        if (ctrl && e.shiftKey && k === 'r') return;
        if (
          e.key === 'F12' ||
          (ctrl && e.shiftKey && ['i', 'j', 'c'].includes(k)) ||
          (ctrl && !e.shiftKey && ['u', 's'].includes(k))
        ) {
          e.preventDefault();
        }
      });
      applyThemeColor((state.uiConfig && state.uiConfig.themeColor) || 'blue');
      applyAllSavedPatches();
      renderDrawerMenu();
      renderPOS();
      try {
        const savedSessRaw = localStorage.getItem(SESSION_STORAGE_KEY);
        if (savedSessRaw) {
          const savedSess = JSON.parse(savedSessRaw);
          if (savedSess && savedSess.user && savedSess.user.username) {
            const rOwner = savedSess.workspaceOwner || savedSess.user.ownerKey || (savedSess.adminUnlocked ? 'ctkcobros' : savedSess.user.username.toLowerCase());
            activateUserWorkspace(rOwner, savedSess.user);
            activeSessionUser = savedSess.user;
            adminUnlocked = !!savedSess.adminUnlocked;
            if (savedSess.adminUnlocked && !__ctkIsAdminPortal) {
              clearActiveSession();
              adminUnlocked = false;
              supervisorUnlocked = false;
              activeSessionUser = null;
              throw new Error('admin_session_isolated');
            }
            supervisorUnlocked = !!savedSess.supervisorUnlocked;
            if (savedSess.user.name && !adminUnlocked) state.profile.name = savedSess.user.name;
            if (savedSess.user.role && !adminUnlocked) state.profile.role = savedSess.user.role;
            document.getElementById('login-screen').classList.add('hidden');
            const targetTab = savedSess.tab && (savedSess.tab !== 'admin' || adminUnlocked) ? savedSess.tab : 'home';
            switchTab(targetTab);
            renderDrawerMenu();
            if (targetTab === 'home') openDrawer();
          }
        }
      } catch (e) {}
      updatePremiumLockUI();
      if (typeof initSupabaseCloudSync === 'function') initSupabaseCloudSync();
      syncOfficialBcvRate(true);
      if (window.location.hash && window.location.hash.startsWith('#ticket=')) {
        try {
          let b64 = window.location.hash.slice(8).replace(/-/g, '+').replace(/_/g, '/');
          while (b64.length % 4) b64 += '=';
          const data = JSON.parse(decodeURIComponent(escape(atob(b64))));
          const clObj = Array.isArray(data.cl)
            ? { name: data.cl[0] || 'Consumidor Final', doc: data.cl[1] || 'N/A', phone: 'N/A' }
            : (data.cl || { name: 'Consumidor Final', doc: 'N/A', phone: 'N/A' });
          const fakeSale = {
            number: data.n,
            controlNumber: data.c,
            date: data.d,
            rateBs: data.t,
            client: clObj,
            cashier: data.ca || '',
            seller: data.sl || 'Caja',
            totalUsd: data.tot,
            totalBs: data.bs,
            ivaUsd: data.iva,
            subtotalUsd: data.sub,
            discountUsd: data.dsc || 0,
            items: (data.it || []).map(x => Array.isArray(x) ? ({ qty: x[0], name: x[1], priceUsd: x[2] }) : ({ qty: x.q, name: x.n, priceUsd: x.p })),
            payments: []
          };
          document.getElementById('public-ticket-content').innerHTML = buildBancamigaStyleSaleHtml(fakeSale, { bizName: data.b, bizRif: data.r });
          document.getElementById('public-ticket-viewer').classList.replace('hidden', 'flex');
        } catch (e) {}
      }
    });



    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  


    // Toggle universal de ojito para mostrar/ocultar claves
    if (!window.__ctkEyeToggleBound) {
      window.__ctkEyeToggleBound = true;
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-toggle-eye]');
        if (!btn) return;
        const targetId = btn.getAttribute('data-toggle-eye');
        const inp = document.getElementById(targetId);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
      });
    }

    // =========================================================================
    // NAVEGACIÓN NATIVA: GESTO ATRÁS (APK / MÓVIL) Y TECLADO PC (ENTER / ESC)
    // =========================================================================
    document.querySelectorAll('.home-quick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.homeGo;
        if (target && typeof switchTab === 'function') switchTab(target);
      });
    });

    document.getElementById('btn-header-go-home')?.addEventListener('click', () => {
      const lockOv = document.getElementById('modal-license-expired-lock');
      if (lockOv && !lockOv.classList.contains('hidden')) return;
      const loginEl = document.getElementById('login-screen');
      if (loginEl && !loginEl.classList.contains('hidden')) return;
      if (typeof closeDrawer === 'function') closeDrawer();
      if (typeof switchTab === 'function') switchTab('home');
    });

    (function setupNativeNavigationAndKeyboard() {
      window.__ctkKeyboardV68Ready = true;
      const CLOSEABLE_MODALS = [
        { id: 'modal-admin-code-confirm', closeId: 'btn-cancel-acc' },
        { id: 'modal-admin-quick-license', closeId: 'btn-cancel-ql' },
        { id: 'modal-confirm-delete-user', closeId: 'btn-close-del-user-modal' },
        { id: 'modal-register-user-team', closeId: 'btn-close-user-team' },
        { id: 'modal-admin-inspect-user', closeId: 'btn-back-inspect-user' },
        { id: 'modal-calc', closeId: 'btn-close-calc' },
        { id: 'modal-scanner', closeId: 'btn-close-scanner' },
        { id: 'modal-receipt', closeId: 'btn-close-receipt' },
        { id: 'modal-rate', closeId: 'btn-cancel-rate' },
        { id: 'modal-cierre-auth', closeId: 'btn-close-cierre-auth' },
        { id: 'modal-supervisor-auth', closeId: 'btn-close-sup-auth' },
        { id: 'modal-admin-auth', closeId: 'btn-close-admin-auth' },
        { id: 'modal-edit-sale', closeId: 'btn-close-edit-sale' },
        { id: 'modal-product', closeId: 'btn-close-product' },
        { id: 'modal-checkout-client', closeId: 'btn-close-pre-client' },
        { id: 'modal-checkout', closeId: 'btn-close-checkout' },
        { id: 'modal-app-updates', closeId: 'btn-close-app-updates' },
        { id: 'modal-install-app', closeId: 'btn-close-install-modal' },
        { id: 'modal-activate-premium', closeId: 'btn-close-premium-modal' }
      ];

      function getTopOpenModal() {
        for (const m of CLOSEABLE_MODALS) {
          const el = document.getElementById(m.id);
          if (el && !el.classList.contains('hidden')) return { el, closeId: m.closeId, id: m.id };
        }
        return null;
      }

      function isDrawerOpen() {
        const d = document.getElementById('side-drawer');
        return d && !d.classList.contains('-translate-x-full');
      }

      function pushNavGuard(tag) {
        try {
          if (!history.state || history.state.ctkTag !== tag) {
            history.pushState({ ctkApp: true, ctkTag: tag }, '');
          }
        } catch (e) {}
      }

      // Base state so first back swipe stays inside the app
      try {
        history.replaceState({ ctkApp: true, ctkTag: 'root' }, '');
        history.pushState({ ctkApp: true, ctkTag: 'app' }, '');
      } catch (e) {}

      // Observe modals opening to push a history entry for Android/iOS back gesture
      try {
        const obs = new MutationObserver(() => {
          const top = getTopOpenModal();
          if (top) pushNavGuard(top.id);
        });
        CLOSEABLE_MODALS.forEach(m => {
          const el = document.getElementById(m.id);
          if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
        });
      } catch (e) {}

      // Phone back gesture / Android hardware back button
      window.addEventListener('popstate', () => {
        const top = getTopOpenModal();
        if (top) {
          const closeBtn = document.getElementById(top.closeId);
          if (closeBtn) closeBtn.click();
          else top.el.classList.replace('flex', 'hidden');
          pushNavGuard('app');
          return;
        }
        if (isDrawerOpen() && typeof closeDrawer === 'function') {
          closeDrawer();
          pushNavGuard('app');
          return;
        }
        if (typeof activeTab !== 'undefined' && activeTab && activeTab !== 'pos' && typeof switchTab === 'function') {
          switchTab('pos');
          pushNavGuard('app');
          return;
        }
        pushNavGuard('app');
      });

      // PC Keyboard: Enter shortcuts for standalone input+button pairs & Escape to close
      const ENTER_MAP = {
        'quick-rate-input': 'btn-apply-rate',
        'insp-new-cat-name': 'btn-insp-add-cat',
        'insp-new-seller-name': 'btn-insp-add-seller',
        'insp-new-method-name': 'btn-insp-add-method',
        'insp-u-lic': 'btn-insp-activate-lic',
        'insp-fiscal-url': 'btn-insp-save-fiscal',
        'insp-fiscal-token': 'btn-insp-save-fiscal',
        'inv-new-cat-name': 'btn-inv-add-cat',
        'adm-cfg-user': 'btn-adm-cfg-save',
        'adm-cfg-email': 'btn-adm-cfg-save',
        'adm-cfg-new-pass': 'btn-adm-cfg-save'
      };

      document.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
        const calcModal = document.getElementById('modal-calc');
        const calcOpen = calcModal && !calcModal.classList.contains('hidden');
        const lockOvGlobal = document.getElementById('modal-license-expired-lock');
        const isLocked = lockOvGlobal && !lockOvGlobal.classList.contains('hidden');
        const loginElGlobal = document.getElementById('login-screen');
        const isLoggedInGlobal = !loginElGlobal || loginElGlobal.classList.contains('hidden');

        // 1) Soporte completo de teclado PC dentro de la Calculadora Rápida
        if (calcOpen && !isLocked && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const k = e.key;
          if (k === 'Escape') {
            e.preventDefault();
            document.getElementById('btn-close-calc')?.click();
            return;
          }
          if (!isTyping) {
            if (/^[0-9]$/.test(k)) {
              e.preventDefault();
              handleCalcKey(k);
              return;
            }
            if (k === '.' || k === ',') {
              e.preventDefault();
              handleCalcKey('.');
              return;
            }
            if (k === '+' || k === '-' || k === '*' || k === '/' || k === '%' || k === '(' || k === ')') {
              e.preventDefault();
              handleCalcKey(k);
              return;
            }
            if (k === 'x' || k === 'X') {
              e.preventDefault();
              handleCalcKey('*');
              return;
            }
            if (k === 'Enter' || k === '=') {
              e.preventDefault();
              handleCalcKey('=');
              return;
            }
            if (k === 'Backspace') {
              e.preventDefault();
              handleCalcKey('DEL');
              return;
            }
            if (k === 'Delete' || k === 'c' || k === 'C') {
              e.preventDefault();
              handleCalcKey('C');
              return;
            }
          }
        }

        // 2) Atajos rápidos de teclado PC (cuando no se está escribiendo en un campo)
        if (isLoggedInGlobal && !isLocked && !isTyping) {
          if (e.key === 'F4' || (e.altKey && (e.key === 'c' || e.key === 'C'))) {
            e.preventDefault();
            if (calcOpen) document.getElementById('btn-close-calc')?.click();
            else openCalcModal();
            return;
          }
          if (e.key === 'F8' || (e.altKey && (e.key === 'e' || e.key === 'E'))) {
            e.preventDefault();
            const scanBtn = document.getElementById('btn-open-scanner');
            if (scanBtn) scanBtn.click();
            return;
          }
          if (e.altKey && (e.key === 'm' || e.key === 'M')) {
            e.preventDefault();
            if (isDrawerOpen() && typeof closeDrawer === 'function') closeDrawer();
            else if (typeof openDrawer === 'function') openDrawer();
            return;
          }
          if (e.altKey && ['1','2','3','4','5','6','7'].includes(e.key) && typeof switchTab === 'function') {
            const tabOrder = ['home', 'pos', 'inventory', 'transactions', 'accounting', 'profile', 'settings'];
            const idx = Number(e.key) - 1;
            if (tabOrder[idx]) {
              e.preventDefault();
              if (typeof closeDrawer === 'function') closeDrawer();
              switchTab(tabOrder[idx]);
              return;
            }
          }
          if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !calcOpen) {
            const targetSearch = (typeof activeTab !== 'undefined' && activeTab === 'inventory')
              ? document.getElementById('inv-search')
              : document.getElementById('pos-search');
            if (targetSearch && targetSearch.offsetParent !== null) {
              e.preventDefault();
              targetSearch.focus();
              targetSearch.select?.();
              return;
            }
          }
        }

        if (e.key === 'Escape') {
          const lockOv = document.getElementById('modal-license-expired-lock');
          if (lockOv && !lockOv.classList.contains('hidden')) {
            return;
          }
          const top = getTopOpenModal();
          if (top) {
            e.preventDefault();
            const closeBtn = document.getElementById(top.closeId);
            if (closeBtn) closeBtn.click();
            else top.el.classList.replace('flex', 'hidden');
            return;
          }
          if (isDrawerOpen() && typeof closeDrawer === 'function') {
            e.preventDefault();
            closeDrawer();
            return;
          }
          const loginEl = document.getElementById('login-screen');
          const isLoggedIn = !loginEl || loginEl.classList.contains('hidden');
          if (isLoggedIn && typeof switchTab === 'function' && activeTab !== 'home') {
            e.preventDefault();
            switchTab('home');
          }
          return;
        }

        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey) {
          const t = e.target;
          if (!t || t.tagName === 'TEXTAREA') return;
          const mappedBtnId = ENTER_MAP[t.id];
          if (mappedBtnId) {
            const btn = document.getElementById(mappedBtnId);
            if (btn) {
              e.preventDefault();
              btn.click();
              return;
            }
          }
          // If inside a form, Enter already triggers submit naturally.
          // If focused on a non-form input with a data-enter-click button, trigger it.
          if (t.tagName === 'INPUT' && t.dataset && t.dataset.enterClick) {
            const btn = document.getElementById(t.dataset.enterClick);
            if (btn) {
              e.preventDefault();
              btn.click();
            }
          }
        }
      });
    })();


    // =========================================================================
    // ACTUALIZADOR Y DESCARGAS (.EXE / .APK) — GITHUB RELEASES (v10.14.6)
    // =========================================================================
    (function setupAppUpdatesModal() {
      const LOCAL_VER = 'v10.14.6';
      const RELEASES_PAGE = 'https://github.com/CTKCobros/ctkcobrosaplicacion/releases/latest';
      const RELEASES_API = 'https://api.github.com/repos/CTKCobros/ctkcobrosaplicacion/releases/latest';

      function parseVer(tag) {
        const m = String(tag || '').match(/\d+/g);
        return m ? m.map(Number) : [0];
      }
      function isNewer(remote, local) {
        const a = parseVer(remote), b = parseVer(local);
        const len = Math.max(a.length, b.length);
        for (let i = 0; i < len; i++) {
          const av = a[i] || 0, bv = b[i] || 0;
          if (av !== bv) return av > bv;
        }
        return false;
      }

      async function checkGithubLatestRelease(showNotice = false) {
        const localEl = document.getElementById('upd-local-ver');
        const remoteEl = document.getElementById('upd-remote-ver');
        const statusEl = document.getElementById('upd-status-msg');
        const exeBtn = document.getElementById('btn-upd-download-exe');
        const apkBtn = document.getElementById('btn-upd-download-apk');
        const apkNote = document.getElementById('upd-apk-note');
        const refBtn = document.getElementById('btn-upd-refresh');

        if (localEl) localEl.textContent = LOCAL_VER;
        if (remoteEl) remoteEl.textContent = 'Buscando...';
        if (refBtn) refBtn.disabled = true;
        if (statusEl) {
          statusEl.textContent = 'Consultando última versión publicada en GitHub Releases...';
          statusEl.className = 'text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center';
        }
        if (showNotice && typeof showToast === 'function') {
          showToast('Buscando actualización en GitHub...');
        }
        if (exeBtn) exeBtn.href = RELEASES_PAGE;
        if (apkBtn) apkBtn.href = RELEASES_PAGE;

        try {
          const res = await fetch(`${RELEASES_API}?_=${Date.now()}`, {
            cache: 'no-store',
            headers: { 'Accept': 'application/vnd.github+json' }
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const data = await res.json();
          const tag = String(data.tag_name || '').trim() || 'Sin tag';
          const assets = Array.isArray(data.assets) ? data.assets : [];
          const exeAsset = assets.find(a => /instalador/i.test(a.name || '') && /\.exe$/i.test(a.name || ''))
            || assets.find(a => /\.exe$/i.test(a.name || ''));
          let apkAsset = assets.find(a => /\.apk$/i.test(a.name || ''));
          let apkTag = apkAsset ? tag : '';

          // Si el último Release solo trae los .exe, buscar la APK más reciente en los últimos 10 Releases
          if (!apkAsset) {
            try {
              const allRes = await fetch(`https://api.github.com/repos/CTKCobros/ctkcobrosaplicacion/releases?per_page=10&_=${Date.now()}`, {
                cache: 'no-store',
                headers: { 'Accept': 'application/vnd.github+json' }
              });
              if (allRes.ok) {
                const list = await allRes.json();
                if (Array.isArray(list)) {
                  for (const rel of list) {
                    const relAssets = Array.isArray(rel && rel.assets) ? rel.assets : [];
                    const found = relAssets.find(a => /\.apk$/i.test(a.name || ''));
                    if (found) {
                      apkAsset = found;
                      apkTag = String(rel.tag_name || '').trim();
                      break;
                    }
                  }
                }
              }
            } catch (_) {}
          }

          if (remoteEl) remoteEl.textContent = tag;
          if (exeBtn) exeBtn.href = (exeAsset && exeAsset.browser_download_url) || data.html_url || RELEASES_PAGE;
          if (apkBtn) apkBtn.href = (apkAsset && apkAsset.browser_download_url) || data.html_url || RELEASES_PAGE;

          if (statusEl) {
            if (isNewer(tag, LOCAL_VER)) {
              statusEl.textContent = `¡Hay una nueva versión disponible (${tag})! Descarga el instalador actualizado abajo.`;
              statusEl.className = 'text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-center';
              if (showNotice && typeof showToast === 'function') showToast(`Nueva versión disponible: ${tag}`);
            } else {
              statusEl.textContent = `Tienes la versión más reciente (${LOCAL_VER}). También puedes volver a descargar los instaladores abajo.`;
              statusEl.className = 'text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-center';
              if (showNotice && typeof showToast === 'function') showToast(`Ya tienes la última versión (${LOCAL_VER})`);
            }
          }
          if (apkNote) {
            apkNote.textContent = apkAsset
              ? `Archivo Android detectado: ${apkAsset.name}${apkTag ? ' (' + apkTag + ')' : ''}`
              : 'Cuando subas un .apk al Release en GitHub, este botón lo descargará directamente.';
          }
        } catch (err) {
          if (remoteEl) remoteEl.textContent = 'Ver Releases';
          if (statusEl) {
            statusEl.textContent = 'No se pudo consultar en automático. Toca cualquiera de los botones para abrir GitHub Releases.';
            statusEl.className = 'text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-center';
          }
          if (showNotice && typeof showToast === 'function') {
            showToast('No se pudo consultar GitHub Releases. Abre el enlace directo abajo.', 'warn');
          }
        } finally {
          if (refBtn) refBtn.disabled = false;
        }
      }

      window.checkGithubLatestRelease = checkGithubLatestRelease;

      window.openAppUpdatesModal = function() {
        const modal = document.getElementById('modal-app-updates');
        if (!modal) {
          if (typeof showToast === 'function') showToast('Abriendo GitHub Releases...');
          window.open(RELEASES_PAGE, '_blank', 'noopener');
          return;
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        if (typeof lucide !== 'undefined') lucide.createIcons();
        checkGithubLatestRelease(false);
      };

      window.closeAppUpdatesModal = function() {
        const modal = document.getElementById('modal-app-updates');
        if (!modal) return;
        modal.classList.remove('flex');
        modal.classList.add('hidden');
      };

      // Delegación global de eventos para garantizar que SIEMPRE responda el clic
      if (!window.__ctkUpdatesDelegated) {
        window.__ctkUpdatesDelegated = true;
        document.addEventListener('click', (e) => {
          const target = e.target && e.target.closest ? e.target.closest('#btn-login-open-updates, #btn-prof-open-updates, #btn-close-app-updates, #btn-upd-refresh') : null;
          if (!target) return;
          if (target.id === 'btn-login-open-updates' || target.id === 'btn-prof-open-updates') {
            e.preventDefault();
            window.openAppUpdatesModal();
          } else if (target.id === 'btn-close-app-updates') {
            e.preventDefault();
            window.closeAppUpdatesModal();
          } else if (target.id === 'btn-upd-refresh') {
            e.preventDefault();
            window.checkGithubLatestRelease(true);
          }
        });
      }
    })();

// =========================================================================
// v10.7.7 — CONTROL GENERAL, AUDITORÍA Y RESPALDO EN ADMINISTRADOR
// =========================================================================
function ctkLogAudit(action, detail) {
  try {
    if (!Array.isArray(state.auditLog)) state.auditLog = [];
    const who = (typeof activeSessionUser !== 'undefined' && activeSessionUser && activeSessionUser.username) || 'Sistema';
    state.auditLog.unshift({
      ts: new Date().toISOString(),
      user: who,
      action: String(action || 'Evento'),
      detail: String(detail || '')
    });
    if (state.auditLog.length > 80) state.auditLog.length = 80;
  } catch (_) {}
}
window.ctkLogAudit = ctkLogAudit;

function renderAdminControlPanel() {
  const kpiEl = document.getElementById('adm-control-kpis');
  const openListEl = document.getElementById('adm-cash-open-list');
  const closedListEl = document.getElementById('adm-cash-closed-list');
  const openCntEl = document.getElementById('adm-cash-open-count');
  const closedCntEl = document.getElementById('adm-cash-closed-count');
  const summaryBadgesEl = document.getElementById('adm-cash-summary-badges');
  const audEl = document.getElementById('adm-control-audit-list');
  if (!kpiEl || !audEl) return;

  const users = Array.isArray(state.users) ? state.users : [];
  const prods = Array.isArray(state.products) ? state.products : [];
  const sales = Array.isArray(state.sales) ? state.sales : [];
  const totalSalesUsd = sales.reduce((acc, s) => acc + Number(s.totalUsd || s.total || 0), 0);
  const wsMap = (state.userWorkspaces && typeof state.userWorkspaces === 'object') ? state.userWorkspaces : {};
  const activeOwnerKey = String(state.activeWorkspaceOwner || '').trim().toLowerCase();

  // Build unified list of every registered/synced user
  const seenKeys = new Set();
  const userRows = [];
  const pushUser = (keyRaw, userObj) => {
    const key = String(keyRaw || '').trim().toLowerCase();
    if (!key || seenKeys.has(key)) return;
    seenKeys.add(key);
    const ws = wsMap[key] || {};
    const isActive = (key === activeOwnerKey);
    const locked = isActive ? Boolean(state.cashRegisterLocked) : Boolean(ws.cashRegisterLocked);
    const closedAt = isActive ? (state.cashRegisterClosedAt || ws.cashRegisterClosedAt || null) : (ws.cashRegisterClosedAt || null);
    const closedBy = isActive ? (state.cashRegisterClosedBy || ws.cashRegisterClosedBy || '') : (ws.cashRegisterClosedBy || '');
    const displayName = (userObj && (userObj.name || userObj.fullName)) || (ws.profile && ws.profile.name) || key;
    const bizName = (userObj && (userObj.business || userObj.storeName || userObj.company)) || (ws.profile && ws.profile.business) || (ws.settings && ws.settings.storeName) || '';
    const role = (userObj && userObj.role) || (key === 'ctkcobros' ? 'Administrador' : 'Usuario');
    const wsSalesCount = isActive ? sales.length : (Array.isArray(ws.sales) ? ws.sales.length : 0);
    userRows.push({ key, displayName, bizName, role, locked, closedAt, closedBy, wsSalesCount, isActive });
  };

  users.forEach(u => {
    const uname = (u && (u.username || u.email || u.name)) || '';
    pushUser(uname, u);
  });
  Object.keys(wsMap).forEach(k => pushUser(k, null));

  const openUsers = userRows.filter(u => !u.locked);
  const closedUsers = userRows.filter(u => u.locked);

  kpiEl.innerHTML = `
    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><p class="text-[10px] text-slate-500 font-semibold">Usuarios en Base de Datos</p><p class="text-lg font-extrabold text-slate-800">${userRows.length}</p></div>
    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200"><p class="text-[10px] text-slate-500 font-semibold">Productos</p><p class="text-lg font-extrabold text-slate-800">${prods.length}</p></div>
    <div class="p-3 rounded-xl bg-blue-50 border border-blue-200"><p class="text-[10px] text-blue-600 font-semibold">Ventas (${sales.length})</p><p class="text-lg font-extrabold text-blue-900">$${totalSalesUsd.toFixed(2)}</p></div>
    <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200"><p class="text-[10px] text-emerald-700 font-semibold">Resumen de Cajas</p><p class="text-sm font-extrabold text-slate-800">🟢 ${openUsers.length} · 🔒 ${closedUsers.length}</p></div>
  `;

  if (openCntEl) openCntEl.textContent = String(openUsers.length);
  if (closedCntEl) closedCntEl.textContent = String(closedUsers.length);
  if (summaryBadgesEl) {
    summaryBadgesEl.innerHTML = `
      <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Abiertas: ${openUsers.length}</span>
      <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">Cerradas: ${closedUsers.length}</span>
    `;
  }

  const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const renderUserRow = (u) => {
    const dt = u.closedAt ? new Date(u.closedAt).toLocaleString('es-VE') : '';
    const sub = [
      `@${esc(u.key)}`,
      u.bizName ? esc(u.bizName) : '',
      u.role ? esc(u.role) : '',
      u.isActive ? 'En este equipo' : ''
    ].filter(Boolean).join(' · ');
    const meta = u.locked
      ? `<p class="text-[10px] text-rose-600 mt-0.5">${dt ? 'Cerrada: ' + esc(dt) : 'Caja cerrada'}${u.closedBy ? ' por ' + esc(u.closedBy) : ''}</p>`
      : `<p class="text-[10px] text-emerald-700 mt-0.5">Ventas registradas: ${u.wsSalesCount}</p>`;
    return `<div class="py-2 flex items-start justify-between gap-2">
      <div class="min-w-0">
        <p class="font-bold text-slate-800 truncate">${esc(u.displayName)}</p>
        <p class="text-[10px] text-slate-500 truncate">${sub}</p>
        ${meta}
      </div>
      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${u.locked ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">${u.locked ? 'Cerrada' : 'Abierta'}</span>
    </div>`;
  };

  if (openListEl) {
    openListEl.innerHTML = openUsers.length
      ? openUsers.map(renderUserRow).join('')
      : '<p class="text-slate-400 py-3 text-center">No hay usuarios con caja abierta en este momento.</p>';
  }
  if (closedListEl) {
    closedListEl.innerHTML = closedUsers.length
      ? closedUsers.map(renderUserRow).join('')
      : '<p class="text-slate-400 py-3 text-center">No hay usuarios con caja cerrada registrados.</p>';
  }

  const logs = Array.isArray(state.auditLog) ? state.auditLog : [];
  if (logs.length === 0) {
    audEl.innerHTML = '<p class="text-slate-400 py-3 text-center">Sin eventos registrados aún. Los cambios administrativos y cierres aparecerán aquí.</p>';
  } else {
    audEl.innerHTML = logs.slice(0, 30).map(l => {
      const dt = l.ts ? new Date(l.ts).toLocaleString('es-VE') : '';
      return `<div class="py-1.5 flex items-start justify-between gap-2"><div><span class="font-bold text-slate-800">${esc(l.action)}</span> <span class="text-slate-500">— ${esc(l.detail || '')}</span></div><span class="text-[10px] text-slate-400 shrink-0">${esc(l.user)} · ${esc(dt)}</span></div>`;
    }).join('');
  }
}
window.renderAdminControlPanel = renderAdminControlPanel;

setTimeout(() => {
  try { renderAdminControlPanel(); } catch (_) {}
  document.getElementById('btn-adm-refresh-control')?.addEventListener('click', () => {
    renderAdminControlPanel();
    if (typeof showToast === 'function') showToast('Panel de control actualizado', 'success');
  });
  document.getElementById('btn-adm-clear-audit')?.addEventListener('click', () => {
    if (!confirm('¿Limpiar el registro de actividad reciente?')) return;
    state.auditLog = [];
    if (typeof saveState === 'function') saveState();
    renderAdminControlPanel();
  });
  document.getElementById('btn-adm-export-json')?.addEventListener('click', () => {
    try {
      const copy = JSON.parse(JSON.stringify(state));
      const stripSecrets = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        for (const k of Object.keys(obj)) {
          if (['password', 'specialCode', 'accessToken', 'anonKey', 'syncKey', 'webVendorKey', 'publicKey'].includes(k)) {
            obj[k] = obj[k] ? '[PROTEGIDO]' : '';
          } else if (typeof obj[k] === 'object') {
            stripSecrets(obj[k]);
          }
        }
      };
      stripSecrets(copy);
      const blob = new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CTK_Cobros_Respaldo_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      ctkLogAudit('Respaldo JSON', 'Descarga manual desde Panel Admin');
      renderAdminControlPanel();
      if (typeof showToast === 'function') showToast('Respaldo seguro descargado (sin contraseñas ni tokens)', 'success');
    } catch (err) {
      if (typeof showToast === 'function') showToast('No se pudo exportar el respaldo', 'error');
    }
  });
  document.querySelectorAll('.admin-sec-btn').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.adminSec === 'control' || b.dataset.adminSec === 'all') {
        renderAdminControlPanel();
      }
    });
  });
}, 400);


// v10.8.0: Modal compacto de Ayuda y Soporte Oficial
window.openCtkHelpModal = function() {
  const modal = document.getElementById('modal-ctk-help');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();
};
window.closeCtkHelpModal = function() {
  const modal = document.getElementById('modal-ctk-help');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
};
document.addEventListener('click', (e) => {
  const modal = document.getElementById('modal-ctk-help');
  if (modal && e.target === modal) window.closeCtkHelpModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('modal-ctk-help');
    if (modal && !modal.classList.contains('hidden')) window.closeCtkHelpModal();
  }
});


// v10.8.2: Utilidad de hash SHA-256 (Web Crypto API) para no exponer claves en texto plano
window.ctkHashSecret = async function(raw) {
  const text = String(raw || '');
  if (!text) return '';
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode('ctk-cobros-v1:' + text);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return text;
};
