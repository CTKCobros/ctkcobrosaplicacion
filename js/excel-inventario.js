    // =========================================================================
    // IMPORTAR Y EXPORTAR INVENTARIO POR CATEGORÍAS EN EXCEL (.xlsx, .xls, .csv)
    // =========================================================================
    function syncExcelUserDropdowns() {
      const users = state.users || [];
      const activeOwner = String(state.activeWorkspaceOwner || 'ctkcobros').toLowerCase();
      const wrap = document.getElementById('inv-excel-user-wrap');
      if (wrap) wrap.classList.toggle('hidden', true);
      const countBadge = document.getElementById('admin-excel-user-count');
      if (countBadge) {
        countBadge.textContent = `${users.length} ${users.length === 1 ? 'usuario' : 'usuarios'}`;
      }
      ['inv-excel-user', 'admin-excel-user'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const prev = sel.value;
        const opts = users.map(u => {
          const key = String(u.username || '').toLowerCase();
          const ws = (state.userWorkspaces && state.userWorkspaces[key]) || (key === activeOwner ? state : null);
          const prodCount = ws && Array.isArray(ws.products) ? ws.products.length : 0;
          return `<option value="${key}">${u.name || u.username} (@${u.username}) — ${prodCount} prod.</option>`;
        }).join('');
        sel.innerHTML = opts || `<option value="${activeOwner}">${activeOwner}</option>`;
        if (prev && Array.from(sel.options).some(o => o.value === prev)) sel.value = prev;
        else if (Array.from(sel.options).some(o => o.value === activeOwner)) sel.value = activeOwner;
      });
    }

    function getTargetExcelWorkspace(userSelectId) {
      const sel = userSelectId ? document.getElementById(userSelectId) : null;
      const activeOwner = String(state.activeWorkspaceOwner || 'ctkcobros').toLowerCase();
      const targetKey = (sel && sel.value) ? sel.value.trim().toLowerCase() : activeOwner;
      const usr = (state.users || []).find(u => String(u.username || '').toLowerCase() === targetKey);
      if (targetKey === activeOwner) {
        return { ownerKey: targetKey, isLive: true, ws: state, usr };
      }
      state.userWorkspaces = state.userWorkspaces || {};
      if (!state.userWorkspaces[targetKey] && typeof createBlankWorkspace === 'function') {
        state.userWorkspaces[targetKey] = createBlankWorkspace(usr || { username: targetKey });
      }
      return { ownerKey: targetKey, isLive: false, ws: state.userWorkspaces[targetKey] || state, usr };
    }

    function syncExcelCategoryDropdowns() {
      syncExcelUserDropdowns();
      const cats = state.categories && state.categories.length ? state.categories : ['Víveres', 'General'];
      ['inv-excel-cat', 'admin-excel-cat'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const prev = sel.value;
        const allOpt = `<option value="__ALL__">Importar todo el Excel (todas las hojas)</option>`;
        sel.innerHTML = allOpt + cats.map(c => `<option value="${c}">${c}</option>`).join('');
        if (prev === '__ALL__' || (prev && cats.includes(prev))) sel.value = prev;
        else sel.value = '__ALL__';
      });
    }

    function sanitizeExcelSheetName(name, usedNames) {
      let clean = String(name || 'General').replace(/[\\/?*[\]:]/g, ' ').trim() || 'General';
      clean = clean.slice(0, 31);
      let candidate = clean;
      let idx = 2;
      while (usedNames.has(candidate.toLowerCase())) {
        const suffix = `_${idx++}`;
        candidate = clean.slice(0, 31 - suffix.length) + suffix;
      }
      usedNames.add(candidate.toLowerCase());
      return candidate;
    }

    function arrayBufferToBase64(buf) {
      const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      return btoa(binary);
    }

    function utf8ToBase64(str) {
      try {
        return btoa(unescape(encodeURIComponent(str)));
      } catch (_) {
        const enc = new TextEncoder().encode(str);
        return arrayBufferToBase64(enc);
      }
    }

    function hasDesktopSaveDialog() {
      return Boolean(window.pywebview && window.pywebview.api && typeof window.pywebview.api.save_file_with_dialog === 'function');
    }

    function waitForDesktopSaveDialog(timeoutMs = 700) {
      if (hasDesktopSaveDialog()) return Promise.resolve(true);
      if (!window.pywebview) return Promise.resolve(false);
      return new Promise((resolve) => {
        let done = false;
        const finish = (val) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(val);
        };
        const timer = setTimeout(() => finish(hasDesktopSaveDialog()), timeoutMs);
        window.addEventListener('pywebviewready', () => finish(hasDesktopSaveDialog()), { once: true });
      });
    }

    function hasDesktopApi() {
      return Boolean(window.pywebview && window.pywebview.api && typeof window.pywebview.api.save_download_file === 'function');
    }

    async function saveBytesWithPicker(bytes, filename, mimeType, desc) {
      const ext = filename.toLowerCase().endsWith('.csv') ? '.csv' : '.xlsx';
      // 1) Windows .exe (pywebview): explorador nativo Guardar como...
      const desktopReady = await waitForDesktopSaveDialog(700);
      if (desktopReady) {
        try {
          const b64 = arrayBufferToBase64(bytes);
          const res = await window.pywebview.api.save_file_with_dialog(filename, b64);
          if (res && res.cancelled) {
            if (typeof showToast === 'function') showToast('Guardado cancelado', 'warn');
            return { ok: false, cancelled: true };
          }
          if (res && res.ok && res.saved) {
            if (typeof showToast === 'function') {
              showToast(res.fallbackDirect ? `✓ Guardado en Descargas: ${res.path}` : `✓ Guardado en: ${res.path}`);
            }
            return { ok: true, path: res.path };
          }
          // Si falló el diálogo, intentar guardado directo en Descargas / CTKCobros
          if (hasDesktopApi()) {
            const dlRes = await window.pywebview.api.save_download_file(filename, b64);
            if (dlRes && dlRes.ok) {
              if (typeof showToast === 'function') showToast(`✓ Guardado en Descargas: ${dlRes.path}`);
              return { ok: true, path: dlRes.path };
            }
          }
          if (typeof showToast === 'function') showToast('No se pudo guardar: ' + ((res && res.error) || 'error desconocido'), 'error');
          return { ok: false };
        } catch (err) {
          console.warn('Error save_file_with_dialog:', err);
          if (typeof showToast === 'function') showToast('Error al abrir el explorador de archivos', 'error');
          return { ok: false };
        }
      }

      // 2) Navegador Chrome / Edge moderno: File System Access API (abre Guardar como...)
      if (typeof window.showSaveFilePicker === 'function') {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: filename,
            types: [{ description: desc, accept: { [mimeType]: [ext] } }]
          });
          const writable = await handle.createWritable();
          await writable.write(bytes);
          await writable.close();
          if (typeof showToast === 'function') showToast(`✓ Guardado: ${handle.name || filename}`);
          return { ok: true, path: handle.name || filename };
        } catch (pickerErr) {
          if (pickerErr && pickerErr.name === 'AbortError') {
            if (typeof showToast === 'function') showToast('Guardado cancelado', 'warn');
            return { ok: false, cancelled: true };
          }
          console.warn('showSaveFilePicker fallback a Blob:', pickerErr);
        }
      }

      // 3) Fallback Safari / Firefox / móvil
      try {
        const blob = new Blob([bytes], { type: mimeType });
        if (window.navigator && typeof window.navigator.msSaveOrOpenBlob === 'function') {
          window.navigator.msSaveOrOpenBlob(blob, filename);
          return { ok: true, fallback: true };
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          try { document.body.removeChild(a); } catch (e) {}
          try { URL.revokeObjectURL(url); } catch (e) {}
        }, 2500);
        return { ok: true, fallback: true };
      } catch (blobErr) {
        console.warn('Blob fallback falló:', blobErr);
        return { ok: false };
      }
    }

    async function downloadCsvFallback(filename, headers, rows) {
      const esc = (v) => {
        const s = String(v === undefined || v === null ? '' : v);
        return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const lines = [headers.map(esc).join(',')];
      rows.forEach(r => lines.push(headers.map(h => esc(r[h])).join(',')));
      const csvText = '\uFEFF' + lines.join('\r\n');
      const csvName = filename.replace(/\.xlsx$/i, '.csv');
      const bytes = new TextEncoder().encode(csvText);
      const res = await saveBytesWithPicker(bytes, csvName, 'text/csv;charset=utf-8;', 'Archivo CSV (Excel)');
      if (res.ok && res.fallback && typeof showToast === 'function') {
        showToast(`Descargando plantilla CSV: ${csvName}`);
      }
      return res;
    }

    async function downloadWorkbookReliable(wb, filename, fallbackMsg) {
      const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      try {
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array', compression: true });
        const bytes = wbout instanceof Uint8Array ? wbout : new Uint8Array(wbout);
        const res = await saveBytesWithPicker(bytes, filename, mime, 'Archivo Excel (.xlsx)');
        if (res.ok && res.fallback && fallbackMsg && typeof showToast === 'function') {
          showToast(fallbackMsg);
        }
        return res;
      } catch (err) {
        console.warn('Error generando XLSX, intentando XLSX.writeFile:', err);
        try {
          XLSX.writeFile(wb, filename);
          if (fallbackMsg && typeof showToast === 'function') showToast(fallbackMsg);
          return { ok: true, fallback: true };
        } catch (wfErr) {
          console.error('XLSX.writeFile falló:', wfErr);
          if (typeof showToast === 'function') showToast('No se pudo generar el archivo Excel', 'error');
          return { ok: false };
        }
      }
    }

    async function downloadExcelTemplate(userSelectId) {
      let target;
      try {
        target = getTargetExcelWorkspace(userSelectId);
      } catch (e) {
        target = { ownerKey: 'usuario', isLive: true, ws: state || {}, usr: null };
      }
      const targetWs = (target && target.ws) ? target.ws : (state || {});
      const products = Array.isArray(targetWs.products) ? targetWs.products : [];
      const rawCats = Array.isArray(targetWs.categories) && targetWs.categories.length
        ? targetWs.categories
        : (typeof state !== 'undefined' && Array.isArray(state.categories) && state.categories.length ? state.categories : ['Víveres', 'General']);
      const seenCat = new Set();
      const cats = [];
      rawCats.forEach(c => {
        const s = String(c || '').trim();
        if (s && !seenCat.has(s.toLowerCase())) {
          seenCat.add(s.toLowerCase());
          cats.push(s);
        }
      });
      if (!cats.length) cats.push('General');

      const usrTag = String((target.usr && target.usr.username) || target.ownerKey || 'Usuario')
        .replace(/[^a-zA-Z0-9_-]/g, '_') || 'Usuario';
      const filename = `Inventario_CTK_${usrTag}.xlsx`;

      const buildFlatTemplateRows = () => {
        const all = [];
        cats.forEach(cat => {
          const catProducts = products.filter(
            p => p && String(p.category || '').trim().toLowerCase() === cat.toLowerCase()
          );
          if (catProducts.length > 0) {
            catProducts.forEach(p => all.push({
              Codigo: String(p.sku || ''),
              Nombre: String(p.name || ''),
              Categoria: cat,
              Costo_USD: Number(p.costUsd || 0) || 0,
              Precio_USD: Number(p.priceUsd || 0) || 0,
              Cantidad: Number(p.stock || 0) || 0,
              Stock_Minimo: Number(p.minStock || 5) || 5
            }));
          } else {
            all.push({
              Codigo: '',
              Nombre: '',
              Categoria: cat,
              Costo_USD: 0,
              Precio_USD: 0,
              Cantidad: 0,
              Stock_Minimo: 5
            });
          }
        });
        return all;
      };

      // Si SheetJS no cargó (sin internet / CDN bloqueado), descarga CSV compatible con Excel al instante
      if (typeof XLSX === 'undefined' || !XLSX.utils) {
        try {
          await downloadCsvFallback(
            filename,
            ['Codigo', 'Nombre', 'Categoria', 'Costo_USD', 'Precio_USD', 'Cantidad', 'Stock_Minimo'],
            buildFlatTemplateRows()
          );
        } catch (csvErr) {
          console.error('Error CSV fallback:', csvErr);
          showToast('Error al descargar plantilla: ' + (csvErr && csvErr.message ? csvErr.message : 'verifica permisos del navegador'), 'error');
        }
        return;
      }

      try {
        const wb = XLSX.utils.book_new();
        const usedNames = new Set();

        // Hoja 1: Resumen de categorías registradas por el usuario
        const summaryRows = cats.map((c, i) => {
          const count = products.filter(p => p && String(p.category || '').trim().toLowerCase() === c.toLowerCase()).length;
          return {
            Nro: i + 1,
            Categoria: c,
            Productos_Registrados: count,
            Hoja_Asignada: c.slice(0, 31)
          };
        });
        const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
        XLSX.utils.book_append_sheet(wb, wsSummary, sanitizeExcelSheetName('Resumen_Categorias', usedNames));

        // Una hoja automática por cada categoría registrada
        cats.forEach((cat) => {
          const catProducts = products.filter(
            p => p && String(p.category || '').trim().toLowerCase() === cat.toLowerCase()
          );
          const rows = catProducts.length > 0
            ? catProducts.map(p => ({
                Codigo: String(p.sku || ''),
                Nombre: String(p.name || ''),
                Categoria: cat,
                Costo_USD: Number(p.costUsd || 0) || 0,
                Precio_USD: Number(p.priceUsd || 0) || 0,
                Cantidad: Number(p.stock || 0) || 0,
                Stock_Minimo: Number(p.minStock || 5) || 5
              }))
            : [{
                Codigo: '',
                Nombre: '',
                Categoria: cat,
                Costo_USD: 0,
                Precio_USD: 0,
                Cantidad: 0,
                Stock_Minimo: 5
              }];
          const ws = XLSX.utils.json_to_sheet(rows);
          XLSX.utils.book_append_sheet(wb, ws, sanitizeExcelSheetName(cat, usedNames));
        });

        await downloadWorkbookReliable(wb, filename, `Plantilla Excel descargada (${cats.length} categoría(s))`);
      } catch (err) {
        console.error('Error al generar plantilla Excel (.xlsx), probando CSV:', err);
        try {
          await downloadCsvFallback(
            filename,
            ['Codigo', 'Nombre', 'Categoria', 'Costo_USD', 'Precio_USD', 'Cantidad', 'Stock_Minimo'],
            buildFlatTemplateRows()
          );
        } catch (csvErr) {
          showToast('No se pudo generar la plantilla: ' + (err && err.message ? err.message : 'error desconocido'), 'error');
        }
      }
    }

    function normalizeHeaderKey(k) {
      return String(k || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
    }

    function pickExcelField(rowNorm, candidates) {
      for (const c of candidates) {
        if (rowNorm[c] !== undefined && rowNorm[c] !== null && String(rowNorm[c]).trim() !== '') {
          return rowNorm[c];
        }
      }
      return '';
    }

    function handleImportExcel(fileInputId, catSelectId, modeSelectId, userSelectId) {
      if (typeof XLSX === 'undefined') {
        showToast('Librería Excel no disponible sin conexión', 'error');
        return;
      }
      const fileInput = document.getElementById(fileInputId);
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) {
        showToast('Selecciona primero un archivo Excel (.xlsx, .xls o .csv)', 'warn');
        return;
      }
      const rawSelectedCat = (document.getElementById(catSelectId) && document.getElementById(catSelectId).value) || '__ALL__';
      const importAllExcel = rawSelectedCat === '__ALL__';
      const defaultCat = importAllExcel ? 'General' : rawSelectedCat;
      const mode = (document.getElementById(modeSelectId) && document.getElementById(modeSelectId).value) || 'upsert';

      let target;
      try {
        target = getTargetExcelWorkspace(userSelectId);
      } catch (e) {
        target = { ownerKey: 'usuario', isLive: true, ws: state || {}, usr: null };
      }
      const targetWs = (target && target.ws) ? target.ws : (state || {});
      if (!Array.isArray(targetWs.categories)) targetWs.categories = [];
      if (!Array.isArray(targetWs.products)) targetWs.products = [];

      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = new Uint8Array(ev.target.result);
          const wb = XLSX.read(data, { type: 'array' });
          const sheetsToRead = wb.SheetNames.filter(n => normalizeHeaderKey(n) !== 'resumencategorias');
          if (!sheetsToRead.length) {
            showToast('El archivo Excel está vacío', 'warn');
            return;
          }

          let added = 0;
          let updated = 0;
          const toCleanTitle = (txt) => String(txt || '')
            .trim()
            .replace(/\s+/g, ' ')
            .split(' ')
            .map(w => w ? (w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) : '')
            .join(' ');
          const normCatCmp = (txt) => String(txt || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

          sheetsToRead.forEach((sheetName) => {
            const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });
            const sheetFallbackCat = (wb.SheetNames.length > 1 && normalizeHeaderKey(sheetName) !== 'inventario') ? sheetName : defaultCat;

            rows.forEach((rawRow, idx) => {
              const norm = {};
              Object.keys(rawRow).forEach(k => { norm[normalizeHeaderKey(k)] = rawRow[k]; });

              const name = toCleanTitle(pickExcelField(norm, ['nombre', 'producto', 'descripcion', 'item', 'name', 'title', 'articulo']));
              if (!name) return;

              const skuRaw = String(pickExcelField(norm, ['codigo', 'sku', 'cod', 'barcode', 'codigobarra', 'id'])).trim().toUpperCase();
              const sku = skuRaw || ('IMP-' + Date.now().toString().slice(-4) + '-' + (idx + 1));
              const rawCat = String(pickExcelField(norm, ['categoria', 'category', 'rubro', 'grupo', 'departamento']) || sheetFallbackCat).trim();
              const existingCat = (targetWs.categories || []).find(c => normCatCmp(c) === normCatCmp(rawCat));
              const category = existingCat || toCleanTitle(rawCat) || defaultCat;
              if (category && !(targetWs.categories || []).some(c => normCatCmp(c) === normCatCmp(category))) {
                targetWs.categories.push(category);
              }

              const parseNum = (v, fallback = 0) => {
                if (typeof v === 'number') return v;
                const cleaned = String(v || '').replace(/[^0-9.,-]/g, '').replace(',', '.');
                const n = Number(cleaned);
                return Number.isFinite(n) ? n : fallback;
              };

              let priceUsd = parseNum(pickExcelField(norm, ['preciousd', 'precio', 'price', 'pvp', 'valor', 'precioventa']), 0);
              const priceBs = parseNum(pickExcelField(norm, ['preciobs', 'bs', 'bolivares']), 0);
              const wsRate = (targetWs.settings && targetWs.settings.rateBs) || state.settings.rateBs;
              if (priceUsd <= 0 && priceBs > 0 && wsRate > 0) {
                priceUsd = Number((priceBs / wsRate).toFixed(2));
              }
              const costUsd = parseNum(pickExcelField(norm, ['costousd', 'costo', 'cost', 'preciocompra']), 0);
              const isBulkCat = (typeof window.isWeightCategory === 'function')
                ? window.isWeightCategory(category)
                : /(charcuter|verdul|carnic|carne|queso|embutid|choriz|fruta|verdur|granel)/i.test(category);
              const rawStock = parseNum(pickExcelField(norm, ['cantidad', 'stock', 'existencia', 'qty', 'unidades']), 0);
              const rawMin = parseNum(pickExcelField(norm, ['stockminimo', 'minstock', 'minimo']), 5);
              const stock = isBulkCat ? Math.max(0, Math.round(rawStock * 1000) / 1000) : Math.max(0, Math.round(rawStock));
              const minStock = isBulkCat ? Math.max(0, Math.round(rawMin * 1000) / 1000) : Math.max(0, Math.round(rawMin));

              const existing = targetWs.products.find(p => (skuRaw && p.sku.toLowerCase() === sku.toLowerCase()) || p.name.toLowerCase() === name.toLowerCase());
              if (existing && (mode === 'append' || mode === 'upsert')) {
                existing.name = name;
                existing.category = category;
                if (priceUsd > 0) existing.priceUsd = priceUsd;
                if (costUsd > 0) existing.costUsd = costUsd;
                existing.stock = mode === 'append' ? Math.round((Number(existing.stock || 0) + stock) * 1000) / 1000 : stock;
                existing.minStock = minStock;
                if (isBulkCat) existing.unitType = 'bulk';
                updated++;
              } else if (!existing) {
                targetWs.products.push({
                  id: 'p' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 999),
                  sku,
                  name,
                  category,
                  unitType: isBulkCat ? 'bulk' : 'unit',
                  costUsd: costUsd || Number((priceUsd * 0.7).toFixed(2)),
                  priceUsd: priceUsd || 1.00,
                  stock,
                  minStock
                });
                added++;
              }
            });
          });

          saveState();
          syncExcelCategoryDropdowns();
          renderProducts();
          renderInventory();
          if (typeof renderAdmin === 'function' && activeTab === 'admin') renderAdmin();
          if (typeof syncWithSupabaseCloud === 'function') syncWithSupabaseCloud(true);
          if (window.pywebview && window.pywebview.api && typeof window.pywebview.api.save_inventory_backup === 'function') {
            try {
              const b64File = arrayBufferToBase64(ev.target.result);
              const prodJson = JSON.stringify(targetWs.products || []);
              const label = `Importación ${file.name} (${added} nuevos, ${updated} actualizados)`;
              window.pywebview.api.save_inventory_backup(file.name, b64File, prodJson, label)
                .then((res) => {
                  if (res && res.ok && typeof showToast === 'function') {
                    showToast(`Respaldo físico creado en CTKCobros/${res.dayFolder}`);
                  }
                })
                .catch(() => {});
            } catch (bkErr) {
              console.warn('No se pudo crear respaldo físico:', bkErr);
            }
          }
          fileInput.value = '';
          showToast(`Excel anexado a ${target.ownerKey}: ${added} nuevos, ${updated} actualizados`);
        } catch (err) {
          console.error('Error importando Excel:', err);
          showToast('Error al leer Excel: ' + (err && err.message ? err.message : 'verifica el formato del archivo'), 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    }


    // Asegurar que las categorías y "Importar todo el Excel" siempre estén cargadas
    ['inv-excel-cat', 'admin-excel-cat'].forEach(id => {
      const sel = document.getElementById(id);
      if (sel && !sel.dataset.syncBound) {
        sel.dataset.syncBound = '1';
        sel.addEventListener('focus', syncExcelCategoryDropdowns);
        sel.addEventListener('mousedown', syncExcelCategoryDropdowns);
      }
    });
    try { syncExcelCategoryDropdowns(); } catch (e) {}
    setTimeout(() => { try { syncExcelCategoryDropdowns(); } catch (e) {} }, 500);

    document.getElementById('btn-inv-excel-template').addEventListener('click', () => downloadExcelTemplate('inv-excel-user'));
    document.getElementById('btn-admin-excel-template').addEventListener('click', () => downloadExcelTemplate('admin-excel-user'));
    document.getElementById('btn-inv-excel-import').addEventListener('click', () => handleImportExcel('inv-excel-file', 'inv-excel-cat', 'inv-excel-mode', 'inv-excel-user'));
    document.getElementById('btn-admin-excel-import').addEventListener('click', () => handleImportExcel('admin-excel-file', 'admin-excel-cat', 'admin-excel-mode', 'admin-excel-user'));

    async function exportFullInventoryExcel(userSelectId) {
      if (typeof XLSX === 'undefined') {
        showToast('Se requiere conexión para exportar a Excel', 'warn');
        return;
      }
      const wb = XLSX.utils.book_new();
      const usedNames = new Set();
      const target = getTargetExcelWorkspace(userSelectId);
      const targetWs = target.ws;
      const rate = Number((targetWs.settings && targetWs.settings.rateBs) || (state.settings && state.settings.rateBs) || 1);
      const products = (targetWs.products || []).slice().sort((a, b) =>
        String(a.category || '').localeCompare(String(b.category || '')) ||
        String(a.name || '').localeCompare(String(b.name || ''))
      );

      const allRows = products.map(p => ({
        Codigo_SKU: p.sku || '',
        Nombre: p.name || '',
        Marca: p.brand || '',
        Modelo: p.model || '',
        Categoria: p.category || 'General',
        Costo_USD: Number(p.costUsd || 0),
        Precio_USD: Number(p.priceUsd || 0),
        Precio_Local: Number((Number(p.priceUsd || 0) * rate).toFixed(2)),
        Stock: Number(p.stock || 0),
        Stock_Minimo: Number(p.minStock || 5),
        Valor_Inventario_USD: Number((Number(p.priceUsd || 0) * Number(p.stock || 0)).toFixed(2))
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(allRows.length ? allRows : [{ Mensaje: 'Sin productos registrados aún' }]),
        sanitizeExcelSheetName('Inventario_Completo', usedNames)
      );

      const cats = (targetWs.categories && targetWs.categories.length) ? targetWs.categories : ['General'];
      cats.forEach(cat => {
        const catRows = allRows.filter(r => String(r.Categoria).toLowerCase() === String(cat).toLowerCase());
        XLSX.utils.book_append_sheet(
          wb,
          XLSX.utils.json_to_sheet(catRows.length ? catRows : [{ Codigo_SKU: '', Nombre: '', Categoria: cat, Costo_USD: 0, Precio_USD: 0, Precio_Local: 0, Stock: 0, Stock_Minimo: 5, Valor_Inventario_USD: 0 }]),
          sanitizeExcelSheetName(cat, usedNames)
        );
      });

      const usrTag = ((target.usr && target.usr.username) || target.ownerKey || (typeof activeSessionUser !== 'undefined' && activeSessionUser && activeSessionUser.username) || 'Usuario').replace(/[^a-zA-Z0-9_-]/g, '_');
      const dateStr = new Date().toISOString().slice(0, 10);
      await downloadWorkbookReliable(
        wb,
        `Inventario_Completo_CTK_${usrTag}_${dateStr}.xlsx`,
        `Inventario exportado (${products.length} productos en ${cats.length} categorías)`
      );
    }

    document.getElementById('btn-inv-excel-export-all')?.addEventListener('click', () => exportFullInventoryExcel('inv-excel-user'));
    document.getElementById('btn-admin-excel-export-all')?.addEventListener('click', () => exportFullInventoryExcel('admin-excel-user'));


    document.getElementById('admin-excel-user')?.addEventListener('change', () => {
      const target = getTargetExcelWorkspace('admin-excel-user');
      const selCat = document.getElementById('admin-excel-cat');
      if (selCat && target && target.ws) {
        const cats = (Array.isArray(target.ws.categories) && target.ws.categories.length)
          ? target.ws.categories
          : (state.categories && state.categories.length ? state.categories : ['Víveres', 'General']);
        selCat.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
      }
    });
