// =========================================================================
// CTK COBROS v10.7.2 — ACCESO RÁPIDO (PIN ÚNICO POR USUARIO + HUELLA ANDROID + RESET SUPERVISOR)
// =========================================================================
(function () {
  // Persistencia doble (localStorage + IndexedDB) para PC y Android
  function openAuthIdb() {
    return new Promise((resolve) => {
      if (!window.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open('CTKCobrosAuthDB', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }

  async function persistAuthKV(key, val) {
    try {
      const db = await openAuthIdb();
      if (!db) return;
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
    } catch (_) {}
  }

  async function readAuthKV(key) {
    try {
      const db = await openAuthIdb();
      if (!db) return null;
      return await new Promise((resolve) => {
        const tx = db.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) { return null; }
  }

  async function removeAuthKV(key) {
    try {
      const db = await openAuthIdb();
      if (!db) return;
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').delete(key);
    } catch (_) {}
  }

  const REMEMBER_KEY = 'ctk_remembered_login_v1';
  const REMEMBER_MAP_KEY = 'ctk_remembered_users_v1';
  let bioAutoPrompted = false;

  function isAndroidOrMobile() {
    return /android|iphone|ipad|ipod/i.test(navigator.userAgent || '');
  }

  function isSecureWebAuthnContext() {
    if (!window.PublicKeyCredential || !navigator.credentials) return false;
    if (window.isSecureContext) return true;
    return location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  }

  function getRpId() {
    const h = String(location.hostname || '').trim();
    if (location.protocol === 'https:' && h && !/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
      return h;
    }
    return '';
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

  function getRememberedMap() {
    try {
      const raw = localStorage.getItem(REMEMBER_MAP_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (_) {
      return {};
    }
  }

  function saveRememberedMap(mapObj) {
    try { localStorage.setItem(REMEMBER_MAP_KEY, JSON.stringify(mapObj || {})); } catch (_) {}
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
    try {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify(data));
      persistAuthKV(REMEMBER_KEY, data);
      if (data && data.username) {
        const map = getRememberedMap();
        map[String(data.username).trim().toLowerCase()] = data;
        saveRememberedMap(map);
      }
    } catch (_) {}
  }

  function clearRemembered() {
    bioAutoPrompted = false;
    try { localStorage.removeItem(REMEMBER_KEY); removeAuthKV(REMEMBER_KEY); } catch (_) {}
  }

  function findUserRecord(username) {
    const uLow = String(username || '').trim().toLowerCase();
    if (!uLow || typeof state === 'undefined') return null;
    const match = (state.users || []).find(u => u && String(u.username || '').trim().toLowerCase() === uLow);
    if (match) return { kind: 'user', obj: match };
    if (state.supervisorAuth && String(state.supervisorAuth.username || '').trim().toLowerCase() === uLow) {
      return { kind: 'supervisor', obj: state.supervisorAuth };
    }
    return null;
  }

  function findOtherUserWithPin(pin, excludeUsername) {
    const p = String(pin || '').trim();
    const exLow = String(excludeUsername || '').trim().toLowerCase();
    if (!p || typeof state === 'undefined') return null;
    for (const u of (state.users || [])) {
      if (!u) continue;
      const uLow = String(u.username || '').trim().toLowerCase();
      if (uLow === exLow) continue;
      if (String(u.quickPin || '').trim() === p) return u.username;
    }
    if (state.supervisorAuth) {
      const sLow = String(state.supervisorAuth.username || '').trim().toLowerCase();
      if (sLow !== exLow && String(state.supervisorAuth.quickPin || '').trim() === p) {
        return state.supervisorAuth.username;
      }
    }
    return null;
  }

  function persistPinOnStateUser(username, pinPlain, pinHash) {
    const found = findUserRecord(username);
    if (!found || !found.obj) return false;
    found.obj.quickPin = String(pinPlain || '').trim();
    found.obj.quickPinHash = pinHash;
    found.obj.quickPinUpdatedAt = new Date().toISOString();
    if (typeof saveState === 'function') saveState();
    // Sincronizar con la nube si la sesión o el helper están disponibles
    try {
      if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(false);
    } catch (_) {}
    return true;
  }

  function verifySupervisorPassword(inputPass, targetUsername) {
    const clean = String(inputPass || '').trim();
    if (!clean || typeof state === 'undefined') return false;

    // 1. Supervisor principal global (state.supervisorAuth)
    const supAuth = state.supervisorAuth || { username: 'Srt01', password: 'Srt1234' };
    if (supAuth.password && String(supAuth.password).trim() === clean) return true;

    // 2. Clave de supervisor propia dentro del registro del usuario objetivo
    const found = findUserRecord(targetUsername);
    if (found && found.obj) {
      if (found.obj.supervisorPassword && String(found.obj.supervisorPassword).trim() === clean) return true;
      if (found.obj.supervisorPass && String(found.obj.supervisorPass).trim() === clean) return true;
    }

    // 3. Cualquier usuario registrado con rol Supervisor
    for (const u of (state.users || [])) {
      if (!u) continue;
      const roleLow = String(u.role || '').trim().toLowerCase();
      if (roleLow === 'supervisor' && u.password && String(u.password).trim() === clean) return true;
    }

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
    if (!isSecureWebAuthnContext()) {
      throw new Error('La huella requiere abrir la app por HTTPS (www.ctksistech.com) o el APK oficial.');
    }
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new TextEncoder().encode(String(username || 'user').slice(0, 32));
    const rp = { name: 'CTK Cobros' };
    const rpId = getRpId();
    if (rpId) rp.id = rpId;

    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp,
        user: { id: userId, name: username, displayName: displayName || username },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 }
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'discouraged'
        },
        timeout: 60000
      }
    });
    return cred && cred.rawId ? bufToB64Url(cred.rawId) : null;
  }

  async function verifyBiometricCredential(credIdB64) {
    if (!isSecureWebAuthnContext()) {
      throw new Error('La huella requiere abrir la app por HTTPS (www.ctksistech.com) o el APK oficial.');
    }
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const publicKey = {
      challenge,
      userVerification: 'required',
      timeout: 60000
    };
    const rpId = getRpId();
    if (rpId) publicKey.rpId = rpId;
    if (credIdB64) {
      publicKey.allowCredentials = [{
        type: 'public-key',
        id: b64UrlToBuf(credIdB64),
        transports: ['internal']
      }];
    }
    const assertion = await navigator.credentials.get({ publicKey });
    return !!assertion;
  }

  function formatBioError(err) {
    const name = String(err?.name || '');
    const msg = String(err?.message || '');
    if (name === 'NotAllowedError') {
      return 'Huella cancelada o bloqueada por el sistema. Verifica que tengas huella o bloqueo de pantalla activo en tu teléfono.';
    }
    if (name === 'NotSupportedError') {
      return 'Este navegador o versión del APK no soporta huella biométrica. Usa tu PIN de 4 números.';
    }
    if (name === 'SecurityError') {
      return 'La huella solo funciona en HTTPS (https://www.ctksistech.com) o el APK oficial.';
    }
    if (name === 'InvalidStateError') {
      return 'Esta huella ya estaba registrada. Intenta de nuevo para entrar.';
    }
    return msg || 'No se pudo activar la huella en este dispositivo. Usa tu PIN de 4 números.';
  }

  function updateBioButtonLabel(rec) {
    const bioBtn = document.getElementById('qa-btn-biometric');
    if (!bioBtn) return;
    if (!isAndroidOrMobile()) {
      bioBtn.classList.add('hidden');
      bioBtn.classList.remove('flex');
      return;
    }
    bioBtn.classList.remove('hidden');
    bioBtn.classList.add('flex');
    const hasBio = !!(rec && rec.biometricEnabled && rec.biometricCredId);
    const labelSpan = bioBtn.querySelectorAll('span')[1];
    if (labelSpan) {
      labelSpan.textContent = hasBio ? 'Entrar con mi huella' : 'Activar y entrar con mi huella';
    }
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
    const found = findUserRecord(rec.username);
    const liveOk = found && found.obj && (
      (found.obj.quickPin && String(found.obj.quickPin).trim() === pin) ||
      (found.obj.quickPinHash && found.obj.quickPinHash === h)
    );
    const localOk = (h === rec.pinHash);

    if (!liveOk && !localOk) {
      showQuickErr('PIN incorrecto. Intenta de nuevo.');
      clearPinBoxes('qa-pin');
      document.getElementById('qa-pin-1')?.focus();
      return;
    }
    await completeQuickUnlock(rec);
  }

  async function handleBiometricButtonClick() {
    const rec = getRemembered();
    if (!rec) return;
    showQuickErr('');
    if (!isSecureWebAuthnContext()) {
      showQuickErr('La huella requiere HTTPS (https://www.ctksistech.com) o el APK oficial.');
      return;
    }
    try {
      if (rec.biometricEnabled && rec.biometricCredId) {
        const ok = await verifyBiometricCredential(rec.biometricCredId);
        if (ok) {
          await completeQuickUnlock(rec);
          return;
        }
        showQuickErr('No se pudo validar tu huella. Usa tu PIN de 4 números.');
        return;
      }

      const newCredId = await registerBiometricCredential(rec.username, rec.name || rec.username);
      if (newCredId) {
        const updated = { ...rec, biometricEnabled: true, biometricCredId: newCredId, savedAt: new Date().toISOString() };
        saveRemembered(updated);
        updateBioButtonLabel(updated);
        if (typeof showToast === 'function') showToast('Huella activada para este teléfono', 'success');
        await completeQuickUnlock(updated);
      } else {
        showQuickErr('No se pudo registrar tu huella. Intenta con tu PIN de 4 números.');
      }
    } catch (e) {
      showQuickErr(formatBioError(e));
    }
  }

  async function showQuickUnlockIfRemembered() {
    const rec = getRemembered();
    const overlay = document.getElementById('ctk-quick-unlock-screen');
    if (!rec || !overlay) return false;
    if (typeof activeSessionUser !== 'undefined' && activeSessionUser && activeSessionUser.username) return false;

    const greetEl = document.getElementById('qa-unlock-greeting');
    if (greetEl) greetEl.textContent = `Hola, ${firstWordUpper(rec.name, rec.username)}`;
    clearPinBoxes('qa-pin');
    showQuickErr('');
    updateBioButtonLabel(rec);

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
    setTimeout(() => document.getElementById('qa-pin-1')?.focus(), 180);

    if (isAndroidOrMobile() && rec.biometricEnabled && rec.biometricCredId && isSecureWebAuthnContext() && !bioAutoPrompted) {
      bioAutoPrompted = true;
      setTimeout(() => {
        if (!overlay.classList.contains('hidden')) {
          verifyBiometricCredential(rec.biometricCredId)
            .then(ok => { if (ok) completeQuickUnlock(rec); })
            .catch(() => {});
        }
      }, 350);
    }
    return true;
  }

  async function getSavedPinMeta(username) {
    const uLow = String(username || '').trim().toLowerCase();
    if (!uLow) return null;
    const found = findUserRecord(username);
    const map = getRememberedMap();
    const cached = map[uLow] || null;
    const cur = getRemembered();
    const curMatch = (cur && String(cur.username || '').trim().toLowerCase() === uLow) ? cur : null;

    if (found && found.obj && (found.obj.quickPinHash || found.obj.quickPin)) {
      const pHash = found.obj.quickPinHash || (found.obj.quickPin ? await sha256Hex(`${uLow}:${String(found.obj.quickPin).trim()}`) : '');
      if (pHash) {
        return {
          pinHash: pHash,
          biometricEnabled: !!(curMatch?.biometricEnabled || cached?.biometricEnabled),
          biometricCredId: curMatch?.biometricCredId || cached?.biometricCredId || ''
        };
      }
    }
    if (curMatch && curMatch.pinHash) {
      return {
        pinHash: curMatch.pinHash,
        biometricEnabled: !!curMatch.biometricEnabled,
        biometricCredId: curMatch.biometricCredId || ''
      };
    }
    if (cached && cached.pinHash) {
      return {
        pinHash: cached.pinHash,
        biometricEnabled: !!cached.biometricEnabled,
        biometricCredId: cached.biometricCredId || ''
      };
    }
    return null;
  }

  async function syncRememberedForUser(userObj) {
    if (!userObj || !userObj.username) return false;
    const meta = await getSavedPinMeta(userObj.username);
    if (!meta || !meta.pinHash) return false;
    saveRemembered({
      username: userObj.username,
      ownerKey: String(userObj.ownerKey || userObj.username).toLowerCase(),
      name: userObj.name || userObj.username,
      role: userObj.role || 'Cajero',
      email: userObj.email || '',
      countryCode: userObj.countryCode || 'VE',
      pinHash: meta.pinHash,
      biometricEnabled: !!meta.biometricEnabled,
      biometricCredId: meta.biometricCredId || '',
      savedAt: new Date().toISOString()
    });
    return true;
  }

  async function openSetupPinModal(userObj, forceCreate = false) {
    const modal = document.getElementById('modal-setup-quick-pin');
    if (!modal || !userObj || !userObj.username) return false;

    // FIX v10.7.2: Si el usuario YA tiene un PIN guardado, NO volver a pedir que lo cree
    if (!forceCreate) {
      const synced = await syncRememberedForUser(userObj);
      if (synced) {
        if (typeof showToast === 'function') showToast('Acceso rápido activo con tu PIN guardado', 'info');
        return false;
      }
    }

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
      bioWrap.classList.toggle('hidden', !isAndroidOrMobile());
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
    if (bioChk && bioChk.checked && isAndroidOrMobile()) {
      if (!isSecureWebAuthnContext()) {
        if (typeof showToast === 'function') {
          showToast('PIN guardado. Para huella abre por HTTPS (www.ctksistech.com) o el APK.', 'warn');
        }
      } else {
        try {
          const cid = await registerBiometricCredential(u.username, u.name);
          if (cid) { bioCredId = cid; bioEnabled = true; }
        } catch (e) {
          if (typeof showToast === 'function') showToast(`PIN guardado. ${formatBioError(e)}`, 'warn');
        }
      }
    }

    // Guardar en el usuario de state.users / supervisorAuth (visible para el Administrador)
    persistPinOnStateUser(u.username, pin, pinHash);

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
      showToast(bioEnabled ? 'PIN guardado + Huella activada' : 'PIN de 4 dígitos guardado', 'success');
    }
  }

  function openResetPinSupervisorModal() {
    const modal = document.getElementById('modal-reset-pin-supervisor');
    const rec = getRemembered();
    if (!modal || !rec) return;
    const sub = document.getElementById('reset-pin-sup-subtitle');
    if (sub) sub.textContent = `Usuario: ${rec.name || rec.username} (${rec.username})`;
    const passInp = document.getElementById('reset-pin-sup-pass');
    if (passInp) passInp.value = '';
    clearPinBoxes('reset-pin');
    const errEl = document.getElementById('reset-pin-sup-err');
    if (errEl) { errEl.textContent = ''; errEl.classList.add('hidden'); }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => passInp?.focus(), 120);
  }

  function closeResetPinSupervisorModal() {
    const modal = document.getElementById('modal-reset-pin-supervisor');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
  }

  async function submitResetPinBySupervisor() {
    const rec = getRemembered();
    const errEl = document.getElementById('reset-pin-sup-err');
    const showErr = (m) => { if (errEl) { errEl.textContent = m; errEl.classList.remove('hidden'); } };
    if (!rec) return;

    const supPass = String(document.getElementById('reset-pin-sup-pass')?.value || '').trim();
    if (!supPass) {
      showErr('Escribe la contraseña del usuario supervisor.');
      return;
    }
    if (!verifySupervisorPassword(supPass, rec.username)) {
      showErr('Contraseña de supervisor incorrecta.');
      return;
    }

    const newPin = readPinBoxes('reset-pin');
    if (!/^\d{4}$/.test(newPin)) {
      showErr('Ingresa un nuevo PIN de exactamente 4 números.');
      return;
    }

    const newPinHash = await sha256Hex(`${rec.username.toLowerCase()}:${newPin}`);
    persistPinOnStateUser(rec.username, newPin, newPinHash);

    const updated = { ...rec, pinHash: newPinHash, savedAt: new Date().toISOString() };
    saveRemembered(updated);

    closeResetPinSupervisorModal();
    if (typeof showToast === 'function') showToast('PIN restablecido correctamente por el Supervisor', 'success');
    await completeQuickUnlock(updated);
  }

  function bindAll() {
    wirePinBoxes('qa-pin', () => tryPinUnlock());
    wirePinBoxes('setup-pin');
    wirePinBoxes('reset-pin');

    document.getElementById('qa-btn-unlock')?.addEventListener('click', () => tryPinUnlock());
    document.getElementById('qa-btn-biometric')?.addEventListener('click', () => handleBiometricButtonClick());

    const bypassToNormalLogin = () => {
      closeResetPinSupervisorModal();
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
      openResetPinSupervisorModal();
    });

    document.getElementById('btn-reset-pin-sup-cancel')?.addEventListener('click', () => closeResetPinSupervisorModal());
    document.getElementById('btn-reset-pin-sup-save')?.addEventListener('click', () => submitResetPinBySupervisor());
    document.getElementById('btn-reset-pin-normal-login')?.addEventListener('click', () => {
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
    syncRememberedForUser,
    getSavedPinMeta,
    showQuickUnlockIfRemembered,
    getRemembered,
    clearRemembered,
    openResetPinSupervisorModal,
    persistAuthKV,
    readAuthKV,
    removeAuthKV
  };

  async function hydrateAuthFromIdbAndPrefill() {
    try {
      if (!localStorage.getItem(REMEMBER_KEY)) {
        const savedRem = await readAuthKV(REMEMBER_KEY);
        if (savedRem && savedRem.username && savedRem.pinHash) {
          localStorage.setItem(REMEMBER_KEY, JSON.stringify(savedRem));
        }
      }
      const rec = getRemembered();
      if (rec && rec.username) {
        const uInp = document.getElementById('login-user');
        if (uInp && !uInp.value) uInp.value = rec.username;
        const chk = document.getElementById('login-remember-always');
        if (chk) chk.checked = true;
      }
      if (!localStorage.getItem('ctk_active_session_v1')) {
        const savedSess = await readAuthKV('ctk_active_session_v1');
        if (savedSess && savedSess.user && savedSess.user.username) {
          localStorage.setItem('ctk_active_session_v1', JSON.stringify(savedSess));
          if (typeof activeSessionUser !== 'undefined' && !activeSessionUser && typeof activateUserWorkspace === 'function') {
            const rOwner = savedSess.workspaceOwner || savedSess.user.ownerKey || savedSess.user.username.toLowerCase();
            activateUserWorkspace(rOwner, savedSess.user);
            activeSessionUser = savedSess.user;
            adminUnlocked = !!savedSess.adminUnlocked;
            supervisorUnlocked = !!savedSess.supervisorUnlocked;
            document.getElementById('login-screen')?.classList.add('hidden');
            if (typeof switchTab === 'function') switchTab(savedSess.tab || 'home');
            if (typeof renderDrawerMenu === 'function') renderDrawerMenu();
            return;
          }
        }
      }
    } catch (_) {}
    showQuickUnlockIfRemembered();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bindAll();
      setTimeout(() => hydrateAuthFromIdbAndPrefill(), 180);
    });
  } else {
    bindAll();
    setTimeout(() => hydrateAuthFromIdbAndPrefill(), 180);
  }
})();
