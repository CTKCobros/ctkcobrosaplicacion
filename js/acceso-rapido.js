// =========================================================================
// CTK COBROS v10.5.3 — ACCESO RÁPIDO (RECORDAR SIEMPRE + PIN 4 DÍGITOS + HUELLA ANDROID)
// =========================================================================
(function () {
  const REMEMBER_KEY = 'ctk_remembered_login_v1';

  function isAndroidOrMobile() {
    return /android|iphone|ipad|ipod/i.test(navigator.userAgent || '');
  }

  function isAndroidDevice() {
    return /android/i.test(navigator.userAgent || '');
  }

  async function sha256Hex(text) {
    const str = String(text || '');
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback determinístico si no hay subtle crypto (HTTP local)
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fb_' + (h >>> 0).toString(16);
  }

  function getRemembered() {
    try {
      const raw = localStorage.getItem(REMEMBER_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return (obj && obj.username && obj.pinHash) ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function saveRemembered(data) {
    try { localStorage.setItem(REMEMBER_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function clearRemembered() {
    try { localStorage.removeItem(REMEMBER_KEY); } catch (_) {}
  }

  async function canUseBiometricOnDevice() {
    // En PC solo se usa PIN numérico; huella/biométrico se activa en Android / móvil compatible
    if (!isAndroidOrMobile()) return false;
    try {
      if (window.PublicKeyCredential && typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
        return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      }
    } catch (_) {}
    return false;
  }

  function bufToB64Url(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64UrlToBuf(b64url) {
    let b64 = String(b64url || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  async function registerBiometricCredential(username, displayName) {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new TextEncoder().encode(String(username || 'user').slice(0, 32));
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'CTK Cobros' },
        user: { id: userId, name: username, displayName: displayName || username },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred'
        },
        timeout: 60000
      }
    });
    return cred && cred.rawId ? bufToB64Url(cred.rawId) : null;
  }

  async function verifyBiometricCredential(credIdB64) {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const opts = {
      publicKey: {
        challenge,
        userVerification: 'required',
        timeout: 60000
      }
    };
    if (credIdB64) {
      opts.publicKey.allowCredentials = [{ type: 'public-key', id: b64UrlToBuf(credIdB64) }];
    }
    const assertion = await navigator.credentials.get(opts);
    return !!assertion;
  }

  function firstWordUpper(name, fallback) {
    const clean = String(name || fallback || 'USUARIO').trim().split(/\s+/)[0] || 'USUARIO';
    return clean.toUpperCase();
  }

  function showQuickErr(msg) {
    const el = document.getElementById('qa-unlock-err');
    if (!el) return;
    if (!msg) { el.textContent = ''; el.classList.add('hidden'); return; }
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function clearPinBoxes(prefix) {
    for (let i = 1; i <= 4; i++) {
      const inp = document.getElementById(`${prefix}-${i}`);
      if (inp) inp.value = '';
    }
  }

  function readPinBoxes(prefix) {
    let pin = '';
    for (let i = 1; i <= 4; i++) {
      const inp = document.getElementById(`${prefix}-${i}`);
      pin += inp ? String(inp.value || '').trim() : '';
    }
    return pin;
  }

  function wirePinBoxes(prefix, onComplete) {
    const boxes = [1, 2, 3, 4].map(i => document.getElementById(`${prefix}-${i}`)).filter(Boolean);
    boxes.forEach((box, idx) => {
      if (box.dataset.qaBound) return;
      box.dataset.qaBound = '1';
      box.addEventListener('input', () => {
        box.value = String(box.value || '').replace(/\D/g, '').slice(-1);
        if (box.value && idx < boxes.length - 1) boxes[idx + 1].focus();
        if (idx === boxes.length - 1 && box.value && typeof onComplete === 'function') {
          const full = readPinBoxes(prefix);
          if (full.length === 4) onComplete(full);
        }
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !box.value && idx > 0) {
          boxes[idx - 1].focus();
          boxes[idx - 1].value = '';
        } else if (e.key === 'Enter' && typeof onComplete === 'function') {
          const full = readPinBoxes(prefix);
          if (full.length === 4) onComplete(full);
        }
      });
    });
  }

  async function completeQuickUnlock(rec) {
    showQuickErr('');
    const uLow = String(rec.ownerKey || rec.username || '').trim().toLowerCase();
    if (!uLow) return;

    // 1. Traer datos más recientes de la nube para este usuario (protegido contra borrado)
    if (typeof pullLatestAuthFromSupabase === 'function') {
      try {
        await Promise.race([
          pullLatestAuthFromSupabase(uLow),
          new Promise(res => setTimeout(res, 4000))
        ]);
      } catch (_) {}
    }

    const matchedUsr = (state.users || []).find(u => u && String(u.username || '').toLowerCase() === uLow)
      || { username: rec.username, name: rec.name, role: rec.role || 'Cajero', email: rec.email || '', countryCode: rec.countryCode || 'VE' };

    adminUnlocked = false;
    supervisorUnlocked = String(rec.role || '').toLowerCase() === 'supervisor';
    if (typeof activateUserWorkspace === 'function') activateUserWorkspace(uLow, matchedUsr);
    activeSessionUser = { ...matchedUsr, ownerKey: uLow };
    if (rec.name) state.profile.name = rec.name;
    if (rec.role) state.profile.role = rec.role;
    if (typeof saveState === 'function') saveState();
    if (typeof saveActiveSession === 'function') saveActiveSession('home');

    const overlay = document.getElementById('ctk-quick-unlock-screen');
    if (overlay) { overlay.classList.add('hidden'); overlay.classList.remove('flex'); }
    const loginScreen = document.getElementById('login-screen');
    if (loginScreen) loginScreen.classList.add('hidden');
    if (typeof switchTab === 'function') switchTab('home');
    if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
    if (typeof openDrawer === 'function') openDrawer();
    if (typeof updatePremiumLockUI === 'function') updatePremiumLockUI();
    if (typeof showToast === 'function') showToast(`Bienvenido, ${rec.name || rec.username}`);
  }

  async function tryPinUnlock() {
    const rec = getRemembered();
    if (!rec) return;
    const pin = readPinBoxes('qa-pin');
    if (!/^\d{4}$/.test(pin)) {
      showQuickErr('Escribe los 4 dígitos de tu PIN.');
      return;
    }
    const h = await sha256Hex(`${rec.username.toLowerCase()}:${pin}`);
    if (h !== rec.pinHash) {
      showQuickErr('PIN incorrecto. Intenta de nuevo.');
      clearPinBoxes('qa-pin');
      document.getElementById('qa-pin-1')?.focus();
      return;
    }
    await completeQuickUnlock(rec);
  }

  async function showQuickUnlockIfRemembered() {
    const rec = getRemembered();
    const overlay = document.getElementById('ctk-quick-unlock-screen');
    if (!rec || !overlay) return false;
    // Solo mostrar si estamos en la pantalla de inicio de sesión (no con sesión ya abierta)
    if (typeof activeSessionUser !== 'undefined' && activeSessionUser && activeSessionUser.username) return false;

    const greetEl = document.getElementById('qa-unlock-greeting');
    if (greetEl) greetEl.textContent = `Hola, ${firstWordUpper(rec.name, rec.username)}`;
    clearPinBoxes('qa-pin');
    showQuickErr('');

    const bioBtn = document.getElementById('qa-btn-biometric');
    const bioOk = (isAndroidDevice() || isAndroidOrMobile()) && (await canUseBiometricOnDevice()) && !!rec.biometricEnabled;
    if (bioBtn) bioBtn.classList.toggle('hidden', !bioOk);

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
    setTimeout(() => document.getElementById('qa-pin-1')?.focus(), 180);
    return true;
  }

  function openSetupPinModal(userObj) {
    const modal = document.getElementById('modal-setup-quick-pin');
    if (!modal || !userObj || !userObj.username) return;
    window.__ctkPendingQuickUser = {
      username: userObj.username,
      ownerKey: String(userObj.ownerKey || userObj.username).toLowerCase(),
      name: userObj.name || userObj.username,
      role: userObj.role || 'Cajero',
      email: userObj.email || '',
      countryCode: userObj.countryCode || 'VE'
    };
    clearPinBoxes('setup-pin');
    const errEl = document.getElementById('setup-pin-err');
    if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
    const bioWrap = document.getElementById('setup-pin-bio-wrap');
    if (bioWrap) {
      canUseBiometricOnDevice().then(ok => {
        bioWrap.classList.toggle('hidden', !ok);
      });
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => document.getElementById('setup-pin-1')?.focus(), 150);
  }

  async function saveSetupPin() {
    const u = window.__ctkPendingQuickUser;
    const errEl = document.getElementById('setup-pin-err');
    if (!u) return;
    const pin = readPinBoxes('setup-pin');
    if (!/^\d{4}$/.test(pin)) {
      if (errEl) { errEl.textContent = 'Ingresa un PIN de exactamente 4 números.'; errEl.classList.remove('hidden'); }
      return;
    }
    const pinHash = await sha256Hex(`${u.username.toLowerCase()}:${pin}`);
    let bioCredId = '';
    let bioEnabled = false;
    const bioChk = document.getElementById('setup-pin-enable-bio');
    if (bioChk && bioChk.checked && (await canUseBiometricOnDevice())) {
      try {
        const cid = await registerBiometricCredential(u.username, u.name);
        if (cid) { bioCredId = cid; bioEnabled = true; }
      } catch (e) {
        if (typeof showToast === 'function') showToast('PIN guardado. No se pudo activar la huella en este navegador.', 'warn');
      }
    }
    saveRemembered({
      ...u,
      pinHash,
      biometricEnabled: bioEnabled,
      biometricCredId: bioCredId,
      savedAt: new Date().toISOString()
    });
    const modal = document.getElementById('modal-setup-quick-pin');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    if (typeof showToast === 'function') {
      showToast(bioEnabled ? 'Acceso rápido guardado (PIN + Huella)' : 'Acceso rápido guardado con tu PIN de 4 dígitos', 'success');
    }
  }

  function bindAll() {
    wirePinBoxes('qa-pin', () => tryPinUnlock());
    wirePinBoxes('setup-pin');

    document.getElementById('qa-btn-unlock')?.addEventListener('click', () => tryPinUnlock());

    document.getElementById('qa-btn-biometric')?.addEventListener('click', async () => {
      const rec = getRemembered();
      if (!rec) return;
      showQuickErr('');
      try {
        const ok = await verifyBiometricCredential(rec.biometricCredId || '');
        if (ok) await completeQuickUnlock(rec);
        else showQuickErr('No se pudo validar tu huella. Usa tu PIN de 4 números.');
      } catch (_) {
        showQuickErr('Huella cancelada o no disponible. Escribe tu PIN.');
      }
    });

    const bypassToNormalLogin = () => {
      const overlay = document.getElementById('ctk-quick-unlock-screen');
      if (overlay) { overlay.classList.add('hidden'); overlay.classList.remove('flex'); }
      const loginScreen = document.getElementById('login-screen');
      if (loginScreen) loginScreen.classList.remove('hidden');
      if (typeof showAuthView === 'function') showAuthView('login');
    };

    document.getElementById('qa-btn-other-account')?.addEventListener('click', () => {
      clearRemembered();
      bypassToNormalLogin();
    });

    document.getElementById('qa-btn-forgot-pin')?.addEventListener('click', () => {
      clearRemembered();
      bypassToNormalLogin();
      if (typeof showToast === 'function') showToast('Inicia sesión con tu usuario y clave para crear un PIN nuevo', 'info');
    });

    document.getElementById('btn-setup-pin-save')?.addEventListener('click', () => saveSetupPin());
    document.getElementById('btn-setup-pin-skip')?.addEventListener('click', () => {
      const modal = document.getElementById('modal-setup-quick-pin');
      if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    });
  }

  window.ctkQuickAccess = {
    openSetupPinModal,
    showQuickUnlockIfRemembered,
    getRemembered,
    clearRemembered
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bindAll();
      setTimeout(() => showQuickUnlockIfRemembered(), 180);
    });
  } else {
    bindAll();
    setTimeout(() => showQuickUnlockIfRemembered(), 180);
  }
})();
