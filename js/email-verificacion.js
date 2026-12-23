    // =========================================================================
    // VERIFICACIÓN POR GMAIL (EMAILJS: REGISTRO + CAMBIO CLAVE ADMIN/SUPERVISOR)
    // =========================================================================
    const EMAILJS_DEFAULTS = {
      serviceId: 'service_nibyavf',
      templateId: 'template_y6td5vj',
      publicKey: 'fXDpVi6_3TMBs0D9_'
    };
    const pendingEmailOtps = {};

    function getEmailJsCfg() {
      const cfg = (state.settings && state.settings.emailJs) || {};
      return {
        serviceId: (cfg.serviceId || EMAILJS_DEFAULTS.serviceId || '').trim(),
        templateId: (cfg.templateId || EMAILJS_DEFAULTS.templateId || '').trim(),
        publicKey: (cfg.publicKey || EMAILJS_DEFAULTS.publicKey || '').trim()
      };
    }

    function renderEmailJsAdminUI() {
      const cfg = getEmailJsCfg();
      const s = document.getElementById('ejs-service-id');
      const t = document.getElementById('ejs-template-id');
      const k = document.getElementById('ejs-public-key');
      if (s) s.value = cfg.serviceId;
      if (t) t.value = cfg.templateId;
      if (k) k.value = cfg.publicKey;
    }

    async function sendEmailOtp(scope, toEmail, recipientName) {
      const cfg = getEmailJsCfg();
      if (!cfg.serviceId || !cfg.templateId || !cfg.publicKey) {
        return {
          ok: false,
          error: 'Configura Service ID, Template ID y Public Key de EmailJS en Administración (o en js/email-verificacion.js) para enviar códigos a Gmail.'
        };
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      pendingEmailOtps[scope] = { code, email: toEmail, createdAt: Date.now() };
      try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: cfg.serviceId,
            template_id: cfg.templateId,
            user_id: cfg.publicKey,
            template_params: {
              email: toEmail,
              to_email: toEmail,
              name: recipientName || 'Usuario CTK Cobros',
              code,
              otp_code: code,
              message: `Tu código de verificación de CTK Cobros es: ${code}`
            }
          })
        });
        if (!res.ok) {
          let detail = '';
          try { detail = (await res.text() || '').trim(); } catch (_) {}
          throw new Error(`HTTP ${res.status}${detail ? ': ' + detail : ''}`);
        }
        return { ok: true };
      } catch (err) {
        const msg = err && err.message ? err.message : 'sin conexión';
        return { ok: false, error: `Error EmailJS (${msg}). Verifica tu servicio/claves en EmailJS.` };
      }
    }

    function verifyEmailOtp(scope, enteredCode) {
      const rec = pendingEmailOtps[scope];
      if (!rec) return false;
      const valid = String(enteredCode || '').trim() === rec.code;
      if (valid) delete pendingEmailOtps[scope];
      return valid;
    }

    document.getElementById('btn-save-emailjs')?.addEventListener('click', () => {
      state.settings.emailJs = {
        serviceId: document.getElementById('ejs-service-id').value.trim(),
        templateId: document.getElementById('ejs-template-id').value.trim(),
        publicKey: document.getElementById('ejs-public-key').value.trim()
      };
      saveState();
      showToast('Configuración de EmailJS guardada');
    });

    document.getElementById('btn-reg-resend-otp')?.addEventListener('click', async () => {
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const name = document.getElementById('reg-name').value.trim();
      const res = await sendEmailOtp('register', email, name);
      if (res.ok) showToast('Nuevo código enviado a ' + email);
      else showToast(res.error, 'error');
    });

    document.getElementById('btn-adm-send-otp')?.addEventListener('click', async () => {
      const admEmail = (state.adminAuth && state.adminAuth.email) || 'josemolinaseijas05@gmail.com';
      const errEl = document.getElementById('adm-chg-err');
      errEl.classList.add('hidden');
      const res = await sendEmailOtp('admin', admEmail, 'Administrador CTK Cobros');
      if (res.ok) showToast('Código enviado a ' + admEmail);
      else {
        errEl.textContent = res.error;
        errEl.classList.remove('hidden');
      }
    });

    document.getElementById('btn-sup-send-otp')?.addEventListener('click', async () => {
      const sup = state.supervisorAuth || {};
      const supEmail = sup.email || 'ctkcobros.aplicacion@gmail.com';
      const errEl = document.getElementById('sup-reset-err');
      errEl.classList.add('hidden');
      const res = await sendEmailOtp('supervisor', supEmail, 'Supervisor CTK Cobros');
      if (res.ok) showToast('Código enviado a ' + supEmail);
      else {
        errEl.textContent = res.error;
        errEl.classList.remove('hidden');
      }
    });

    renderEmailJsAdminUI();

    document.getElementById('btn-reset-resend-otp')?.addEventListener('click', async () => {
      const email = document.getElementById('reset-email').value.trim().toLowerCase();
      const usr = (state.users || []).find(u => (u.email || '').toLowerCase() === email);
      const res = await sendEmailOtp('reset', email, (usr && (usr.name || usr.username)) || 'Usuario');
      if (res.ok) showToast('Nuevo código enviado a ' + email);
      else showToast(res.error, 'error');
    });
