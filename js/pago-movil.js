// =========================================================================
// MÓDULO DE PAGO MÓVIL Y REFERENCIAS REGIONALES
// =========================================================================
    function updateCheckoutPmRefBox() {
      const method = document.getElementById('chk-method').value;
      const pmBox = document.getElementById('chk-pm-ref-box');
      if (pmBox) {
        const needsRef = method === 'Pago Móvil' || /Nequi|Daviplata|SPEI|Yape|Plin|PIX|SINPE|Yappy|ATH|Transfer|Mercado Pago|QR|Deuna|PayPhone/i.test(method);
        pmBox.classList.toggle('hidden', !needsRef);
        const lbl = pmBox.querySelector('label');
        if (lbl) {
          lbl.textContent = method === 'Pago Móvil'
            ? 'Referencia Pago Móvil (Obligatoria)'
            : `Referencia / Comprobante (${method})`;
        }
      }
    }

    function addPaymentToCheckout() {
      const method = document.getElementById('chk-method').value;
      const rawAmount = Number(document.getElementById('chk-amount').value);
      if (!rawAmount || rawAmount <= 0) {
        showToast('Ingresa un monto válido mayor a 0', 'warn');
        return;
      }
      const refInput = document.getElementById('chk-pm-ref');
      const pmBox = document.getElementById('chk-pm-ref-box');
      const isRefBoxVisible = pmBox ? !pmBox.classList.contains('hidden') : false;
      let ref = (refInput && (method === 'Pago Móvil' || isRefBoxVisible)) ? refInput.value.trim() : '';
      if (method === 'Pago Móvil') {
        if (!ref || ref.length < 4) {
          showToast('Ingresa la referencia del Pago Móvil (mínimo 4 caracteres)', 'warn');
          if (refInput) refInput.focus();
          return;
        }
      }
      const isBs = isBsMethod(method);
      const amountUsd = isBs ? rawAmount / state.settings.rateBs : rawAmount;
      checkoutPayments.push({
        method,
        currency: isBs ? 'BS' : 'USD',
        amountOriginal: rawAmount,
        amountUsd,
        ref
      });
      if (refInput) refInput.value = '';
      renderCheckoutPayments();

      // Pre-fill remaining in input
      const totals = getCheckoutTotals();
      const paidUsd = checkoutPayments.reduce((acc, p) => acc + p.amountUsd, 0);
      const remUsd = Math.max(0, totals.totalUsd - paidUsd);
      const nextMethod = document.getElementById('chk-method').value;
      document.getElementById('chk-amount').value = isBsMethod(nextMethod)
        ? toBs(remUsd).toFixed(2)
        : remUsd.toFixed(2);
    }
