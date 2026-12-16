    // =========================================================================
    // REGIONES DE LATINOAMÉRICA (MONEDA, TASA, MÉTODOS DE PAGO Y DATOS FISCALES)
    // =========================================================================
    const LATAM_REGIONS = [
      {
        code: 'VE', name: 'Venezuela', flag: '🇻🇪',
        currencyCode: 'VES', symbol: 'Bs.', locale: 'es-VE', decimals: 2,
        defaultRate: 936.35, rateLabel: 'Tasa BCV',
        taxName: 'IVA', taxRate: 16, hasIgtf: false,
        fiscalDocLabel: 'RIF / Cédula', sampleTaxId: 'J-50123456-7',
        fiscalProvider: 'SENIAT / The Factory (Imprenta Digital)',
        paymentMethods: [
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Efectivo Bs.', currency: 'BS' },
          { name: 'Pago Móvil', currency: 'BS' },
          { name: 'Punto de Venta', currency: 'BS' },
          { name: 'Biopago', currency: 'BS' },
          { name: 'Cashea (Financiamiento)', currency: 'USD' },
          { name: 'Zelle', currency: 'USD' },
          { name: 'Binance / USDT', currency: 'USD' }
        ]
      },
      {
        code: 'CO', name: 'Colombia', flag: '🇨🇴',
        currencyCode: 'COP', symbol: 'COP $', locale: 'es-CO', decimals: 0,
        defaultRate: 4200, rateLabel: 'Tasa TRM',
        taxName: 'IVA', taxRate: 19, hasIgtf: false,
        fiscalDocLabel: 'NIT / Cédula', sampleTaxId: '900.123.456-7',
        fiscalProvider: 'DIAN (Facturación Electrónica)',
        paymentMethods: [
          { name: 'Efectivo COP', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Nequi', currency: 'BS' },
          { name: 'Daviplata', currency: 'BS' },
          { name: 'PSE / Bre-B', currency: 'BS' },
          { name: 'Transferencia Bancolombia', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' },
          { name: 'Binance / USDT', currency: 'USD' }
        ]
      },
      {
        code: 'MX', name: 'México', flag: '🇲🇽',
        currencyCode: 'MXN', symbol: 'MXN $', locale: 'es-MX', decimals: 2,
        defaultRate: 20.20, rateLabel: 'Tipo de Cambio',
        taxName: 'IVA', taxRate: 16, hasIgtf: false,
        fiscalDocLabel: 'RFC / CURP', sampleTaxId: 'XAXX010101000',
        fiscalProvider: 'SAT (CFDI 4.0)',
        paymentMethods: [
          { name: 'Efectivo MXN', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Transferencia SPEI', currency: 'BS' },
          { name: 'CoDi / DiMo', currency: 'BS' },
          { name: 'Mercado Pago', currency: 'BS' },
          { name: 'OXXO Pay', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'AR', name: 'Argentina', flag: '🇦🇷',
        currencyCode: 'ARS', symbol: 'ARS $', locale: 'es-AR', decimals: 2,
        defaultRate: 1050, rateLabel: 'Cotización USD',
        taxName: 'IVA', taxRate: 21, hasIgtf: false,
        fiscalDocLabel: 'CUIT / DNI', sampleTaxId: '30-71234567-9',
        fiscalProvider: 'ARCA / AFIP (Factura Electrónica)',
        paymentMethods: [
          { name: 'Efectivo ARS', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Mercado Pago', currency: 'BS' },
          { name: 'Transferencia Alias/CBU', currency: 'BS' },
          { name: 'MODO', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' },
          { name: 'Binance / USDT', currency: 'USD' }
        ]
      },
      {
        code: 'CL', name: 'Chile', flag: '🇨🇱',
        currencyCode: 'CLP', symbol: 'CLP $', locale: 'es-CL', decimals: 0,
        defaultRate: 980, rateLabel: 'Dólar Observado',
        taxName: 'IVA', taxRate: 19, hasIgtf: false,
        fiscalDocLabel: 'RUT', sampleTaxId: '76.123.456-7',
        fiscalProvider: 'SII (Boleta / Factura Electrónica)',
        paymentMethods: [
          { name: 'Efectivo CLP', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Webpay / Transbank', currency: 'BS' },
          { name: 'Transferencia / CuentaRUT', currency: 'BS' },
          { name: 'Mach', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'PE', name: 'Perú', flag: '🇵🇪',
        currencyCode: 'PEN', symbol: 'S/', locale: 'es-PE', decimals: 2,
        defaultRate: 3.75, rateLabel: 'Tipo de Cambio',
        taxName: 'IGV', taxRate: 18, hasIgtf: false,
        fiscalDocLabel: 'RUC / DNI', sampleTaxId: '20123456789',
        fiscalProvider: 'SUNAT (Comprobante Electrónico)',
        paymentMethods: [
          { name: 'Efectivo Soles (PEN)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Yape', currency: 'BS' },
          { name: 'Plin', currency: 'BS' },
          { name: 'Transferencia BCP/Interbank', currency: 'BS' },
          { name: 'Tarjeta POS', currency: 'BS' }
        ]
      },
      {
        code: 'EC', name: 'Ecuador', flag: '🇪🇨',
        currencyCode: 'USD', symbol: '$', locale: 'es-EC', decimals: 2,
        defaultRate: 1, rateLabel: 'Dolarizado',
        taxName: 'IVA', taxRate: 15, hasIgtf: false,
        fiscalDocLabel: 'RUC / Cédula', sampleTaxId: '1790012345001',
        fiscalProvider: 'SRI (Facturación Electrónica)',
        paymentMethods: [
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Deuna! (Pichincha)', currency: 'USD' },
          { name: 'PayPhone', currency: 'USD' },
          { name: 'Transferencia Bancaria', currency: 'USD' },
          { name: 'Tarjeta Datafast / Medianet', currency: 'USD' }
        ]
      },
      {
        code: 'PA', name: 'Panamá', flag: '🇵🇦',
        currencyCode: 'USD', symbol: 'B/.', locale: 'es-PA', decimals: 2,
        defaultRate: 1, rateLabel: 'Paridad USD/PAB',
        taxName: 'ITBMS', taxRate: 7, hasIgtf: false,
        fiscalDocLabel: 'RUC / Cédula', sampleTaxId: '155612345-2-2023',
        fiscalProvider: 'DGI (Factura Electrónica Panamá)',
        paymentMethods: [
          { name: 'Efectivo USD / Balboa', currency: 'USD' },
          { name: 'Yappy', currency: 'USD' },
          { name: 'ACH / Transferencia', currency: 'USD' },
          { name: 'Tarjeta Clave / Visa / MC', currency: 'USD' }
        ]
      },
      {
        code: 'DO', name: 'República Dominicana', flag: '🇩🇴',
        currencyCode: 'DOP', symbol: 'RD$', locale: 'es-DO', decimals: 2,
        defaultRate: 60.50, rateLabel: 'Tasa Dólar',
        taxName: 'ITBIS', taxRate: 18, hasIgtf: false,
        fiscalDocLabel: 'RNC / Cédula', sampleTaxId: '1-31-12345-6',
        fiscalProvider: 'DGII (e-CF Comprobante Fiscal)',
        paymentMethods: [
          { name: 'Efectivo DOP', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Pago al Instante / Transferencia', currency: 'BS' },
          { name: 'Azul / CardNet', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'BR', name: 'Brasil', flag: '🇧🇷',
        currencyCode: 'BRL', symbol: 'R$', locale: 'pt-BR', decimals: 2,
        defaultRate: 5.80, rateLabel: 'Câmbio USD',
        taxName: 'ICMS/ISS', taxRate: 17, hasIgtf: false,
        fiscalDocLabel: 'CNPJ / CPF', sampleTaxId: '12.345.678/0001-90',
        fiscalProvider: 'Receita Federal (NF-e / NFC-e)',
        paymentMethods: [
          { name: 'Efectivo BRL', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'PIX', currency: 'BS' },
          { name: 'Cartão Crédito/Débito', currency: 'BS' },
          { name: 'Boleto Bancário', currency: 'BS' }
        ]
      },
      {
        code: 'CR', name: 'Costa Rica', flag: '🇨🇷',
        currencyCode: 'CRC', symbol: '₡', locale: 'es-CR', decimals: 2,
        defaultRate: 515, rateLabel: 'Tipo de Cambio',
        taxName: 'IVA', taxRate: 13, hasIgtf: false,
        fiscalDocLabel: 'Cédula Jurídica/Física', sampleTaxId: '3-101-123456',
        fiscalProvider: 'Ministerio de Hacienda (Factura Electrónica)',
        paymentMethods: [
          { name: 'Efectivo Colones (CRC)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'SINPE Móvil', currency: 'BS' },
          { name: 'Transferencia IBAN', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'GT', name: 'Guatemala', flag: '🇬🇹',
        currencyCode: 'GTQ', symbol: 'Q', locale: 'es-GT', decimals: 2,
        defaultRate: 7.75, rateLabel: 'Tasa Banguat',
        taxName: 'IVA', taxRate: 12, hasIgtf: false,
        fiscalDocLabel: 'NIT / DPI', sampleTaxId: '1234567-8',
        fiscalProvider: 'SAT Guatemala (FEL)',
        paymentMethods: [
          { name: 'Efectivo Quetzales (GTQ)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Transferencia ACH', currency: 'BS' },
          { name: 'Visanet / Credomatic', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'HN', name: 'Honduras', flag: '🇭🇳',
        currencyCode: 'HNL', symbol: 'L', locale: 'es-HN', decimals: 2,
        defaultRate: 25.30, rateLabel: 'Tasa BCH',
        taxName: 'ISV', taxRate: 15, hasIgtf: false,
        fiscalDocLabel: 'RTN / DNI', sampleTaxId: '08019012345678',
        fiscalProvider: 'SAR Honduras (CAI / Facturación)',
        paymentMethods: [
          { name: 'Efectivo Lempiras (HNL)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Transferencia ACH', currency: 'BS' },
          { name: 'Tengo / Kash', currency: 'BS' },
          { name: 'Tarjeta POS', currency: 'BS' }
        ]
      },
      {
        code: 'SV', name: 'El Salvador', flag: '🇸🇻',
        currencyCode: 'USD', symbol: '$', locale: 'es-SV', decimals: 2,
        defaultRate: 1, rateLabel: 'Dolarizado',
        taxName: 'IVA', taxRate: 13, hasIgtf: false,
        fiscalDocLabel: 'NIT / DUI', sampleTaxId: '0614-123456-101-2',
        fiscalProvider: 'Ministerio de Hacienda (DTE)',
        paymentMethods: [
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Transferencia365', currency: 'USD' },
          { name: 'Chivo Wallet / Bitcoin', currency: 'USD' },
          { name: 'Tarjeta Débito/Crédito', currency: 'USD' }
        ]
      },
      {
        code: 'NI', name: 'Nicaragua', flag: '🇳🇮',
        currencyCode: 'NIO', symbol: 'C$', locale: 'es-NI', decimals: 2,
        defaultRate: 36.62, rateLabel: 'Tasa BCN',
        taxName: 'IVA', taxRate: 15, hasIgtf: false,
        fiscalDocLabel: 'RUC / Cédula', sampleTaxId: 'J0310000123456',
        fiscalProvider: 'DGI Nicaragua',
        paymentMethods: [
          { name: 'Efectivo Córdobas (NIO)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Transferencia ACH', currency: 'BS' },
          { name: 'Tarjeta POS', currency: 'BS' }
        ]
      },
      {
        code: 'BO', name: 'Bolivia', flag: '🇧🇴',
        currencyCode: 'BOB', symbol: 'Bs.', locale: 'es-BO', decimals: 2,
        defaultRate: 6.96, rateLabel: 'Tasa BCB',
        taxName: 'IVA', taxRate: 13, hasIgtf: false,
        fiscalDocLabel: 'NIT / CI', sampleTaxId: '1020304050',
        fiscalProvider: 'SIN Bolivia (Facturación en Línea)',
        paymentMethods: [
          { name: 'Efectivo Bolivianos (BOB)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'QR Simple (Bancos)', currency: 'BS' },
          { name: 'Tigo Money', currency: 'BS' },
          { name: 'Transferencia Bancaria', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'PY', name: 'Paraguay', flag: '🇵🇾',
        currencyCode: 'PYG', symbol: '₲', locale: 'es-PY', decimals: 0,
        defaultRate: 7800, rateLabel: 'Tasa BCP',
        taxName: 'IVA', taxRate: 10, hasIgtf: false,
        fiscalDocLabel: 'RUC / CI', sampleTaxId: '80012345-6',
        fiscalProvider: 'DNIT / SIFEN (KuDE)',
        paymentMethods: [
          { name: 'Efectivo Guaraníes (PYG)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'SIPAP / Transferencia', currency: 'BS' },
          { name: 'Tigo Money / Billetera Personal', currency: 'BS' },
          { name: 'Bancard / QR', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'UY', name: 'Uruguay', flag: '🇺🇾',
        currencyCode: 'UYU', symbol: '$U', locale: 'es-UY', decimals: 2,
        defaultRate: 42.50, rateLabel: 'Tasa BCU',
        taxName: 'IVA', taxRate: 22, hasIgtf: false,
        fiscalDocLabel: 'RUT / CI', sampleTaxId: '211234560018',
        fiscalProvider: 'DGI Uruguay (CFE)',
        paymentMethods: [
          { name: 'Efectivo Pesos (UYU)', currency: 'BS' },
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'Transferencia Bancaria', currency: 'BS' },
          { name: 'Mercado Pago', currency: 'BS' },
          { name: 'Prex / OCA', currency: 'BS' },
          { name: 'Tarjeta Débito/Crédito', currency: 'BS' }
        ]
      },
      {
        code: 'CU', name: 'Cuba', flag: '🇨🇺',
        currencyCode: 'CUP', symbol: 'CUP $', locale: 'es-CU', decimals: 2,
        defaultRate: 320, rateLabel: 'Tasa Cambio',
        taxName: 'Impuesto Ventas', taxRate: 10, hasIgtf: false,
        fiscalDocLabel: 'NIT / CI', sampleTaxId: '85010112345',
        fiscalProvider: 'ONAT',
        paymentMethods: [
          { name: 'Efectivo CUP', currency: 'BS' },
          { name: 'Efectivo USD / MLC', currency: 'USD' },
          { name: 'Transfermóvil', currency: 'BS' },
          { name: 'EnZona', currency: 'BS' },
          { name: 'Tarjeta MLC', currency: 'USD' }
        ]
      },
      {
        code: 'PR', name: 'Puerto Rico', flag: '🇵🇷',
        currencyCode: 'USD', symbol: '$', locale: 'es-PR', decimals: 2,
        defaultRate: 1, rateLabel: 'Dolarizado',
        taxName: 'IVU', taxRate: 11.5, hasIgtf: false,
        fiscalDocLabel: 'EIN / SSN', sampleTaxId: '66-1234567',
        fiscalProvider: 'Departamento de Hacienda (SURI)',
        paymentMethods: [
          { name: 'Efectivo USD', currency: 'USD' },
          { name: 'ATH Móvil', currency: 'USD' },
          { name: 'Tarjeta Débito/Crédito', currency: 'USD' },
          { name: 'Zelle', currency: 'USD' }
        ]
      }
    ];

    function getRegionByCode(code) {
      const c = String(code || (typeof state !== 'undefined' && state.settings && state.settings.countryCode) || 'VE').toUpperCase();
      return LATAM_REGIONS.find(r => r.code === c) || LATAM_REGIONS[0];
    }

    function getActiveRegion() {
      return getRegionByCode((typeof state !== 'undefined' && state.settings && state.settings.countryCode) || 'VE');
    }

    function renderRegionPreviewCard(code) {
      const box = document.getElementById('reg-region-preview');
      if (!box) return;
      const r = getRegionByCode(code);
      const rateTxt = r.currencyCode === 'USD'
        ? `Moneda USD ($)`
        : `1 USD = ${r.defaultRate} ${r.symbol} (${r.currencyCode})`;
      const methodsTxt = r.paymentMethods.map(m => m.name).join(' • ');
      box.innerHTML = `
        <p class="font-bold text-slate-800">${r.flag} ${r.name} • ${r.currencyCode} (${r.symbol})</p>
        <p><strong>${r.rateLabel}:</strong> ${rateTxt} | <strong>Impuesto:</strong> ${r.taxName} ${r.taxRate}%</p>
        <p><strong>Fiscal (${r.fiscalDocLabel}):</strong> ${r.fiscalProvider}</p>
        <p class="text-[10px] text-slate-500"><strong>Métodos de pago:</strong> ${methodsTxt}</p>
      `;
    }

    function applyCountryRegion(code, resetRateAndTax = true) {
      const r = getRegionByCode(code);
      state.settings.countryCode = r.code;
      if (resetRateAndTax) {
        state.settings.rateBs = r.defaultRate;
        state.settings.ivaRate = r.taxRate;
        state.settings.applyIgtf = !!r.hasIgtf;
        state.settings.fiscalProvider = r.fiscalProvider;
        if (!state.settings.bizRif || state.settings.bizRif === 'J-50123456-7') {
          state.settings.bizRif = r.sampleTaxId;
        }
      }
      state.paymentMethods = r.paymentMethods.map(m => ({ ...m }));
      saveState();
      const posCurSel = document.getElementById('pos-currency-view');
      if (posCurSel) {
        const optBoth = posCurSel.querySelector('option[value="BOTH"]');
        const optBs = posCurSel.querySelector('option[value="BS"]');
        if (optBoth) optBoth.textContent = `Ver $ y ${r.symbol}`;
        if (optBs) optBs.textContent = r.currencyCode === 'USD' ? 'Solo USD ($)' : `Solo ${r.currencyCode} (${r.symbol})`;
      }
      if (typeof populatePaymentMethodsUI === 'function') populatePaymentMethodsUI();
      if (typeof renderHeaderAndTotals === 'function') renderHeaderAndTotals();
      if (typeof renderProducts === 'function') renderProducts();
      if (typeof renderInventory === 'function') renderInventory();
      if (typeof renderSales === 'function') renderSales();
      if (typeof renderSettings === 'function') renderSettings();
      const cfgSel = document.getElementById('cfg-country-select');
      if (cfgSel) cfgSel.value = r.code;
      const sumEl = document.getElementById('cfg-region-summary');
      if (sumEl) {
        sumEl.textContent = `${r.flag} ${r.name} • ${r.currencyCode} (${r.symbol}) • ${r.taxName} ${r.taxRate}% • ${r.fiscalDocLabel} • ${r.fiscalProvider}`;
      }
    }

    function initLatamRegionsUI() {
      const optionsHtml = LATAM_REGIONS.map(r => `<option value="${r.code}">${r.flag} ${r.name} (${r.currencyCode} / ${r.taxName} ${r.taxRate}%)</option>`).join('');
      const regSel = document.getElementById('reg-country');
      if (regSel) {
        regSel.innerHTML = optionsHtml;
        regSel.value = (typeof state !== 'undefined' && state.settings && state.settings.countryCode) || 'VE';
        renderRegionPreviewCard(regSel.value);
        regSel.addEventListener('change', () => {
          renderRegionPreviewCard(regSel.value);
          if (typeof state !== 'undefined') applyCountryRegion(regSel.value, true);
        });
      }
      const cfgSel = document.getElementById('cfg-country-select');
      if (cfgSel) {
        cfgSel.innerHTML = optionsHtml;
        cfgSel.value = (typeof state !== 'undefined' && state.settings && state.settings.countryCode) || 'VE';
      }
      const r = getActiveRegion();
      const sumEl = document.getElementById('cfg-region-summary');
      if (sumEl) {
        sumEl.textContent = `${r.flag} ${r.name} • ${r.currencyCode} (${r.symbol}) • ${r.taxName} ${r.taxRate}% • ${r.fiscalDocLabel} • ${r.fiscalProvider}`;
      }
    }

    document.getElementById('btn-apply-country-region')?.addEventListener('click', () => {
      const code = document.getElementById('cfg-country-select')?.value || 'VE';
      applyCountryRegion(code, true);
      const r = getRegionByCode(code);
      showToast(`Región actualizada a ${r.flag} ${r.name} (${r.currencyCode}, ${r.taxName} ${r.taxRate}%)`);
    });

    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initLatamRegionsUI); } else { initLatamRegionsUI(); }
