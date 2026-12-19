    // =========================================================================
    // IMPORTAR Y EXPORTAR INVENTARIO POR CATEGORÍAS EN EXCEL (.xlsx, .xls, .csv)
    // =========================================================================
    function syncExcelUserDropdowns() {
      const users = state.users || [];
      const activeOwner = String(state.activeWorkspaceOwner || 'ctkcobros').toLowerCase();
      const wrap = document.getElementById('inv-excel-user-wrap');
      if (wrap) wrap.classList.toggle('hidden', typeof adminUnlocked === 'undefined' || !adminUnlocked);
      ['inv-excel-user', 'admin-excel-user'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const prev = sel.value;
        const opts = users.map(u => {
          const key = String(u.username || '').toLowerCase();
          return `<option value="${key}">${u.name || u.username} (${u.username})</option>`;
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
        sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
        if (prev && cats.includes(prev)) sel.value = prev;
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

    function downloadWorkbookReliable(wb, filename) {
      try {
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([wbout], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 1800);
        return true;
      } catch (blobErr) {
        XLSX.writeFile(wb, filename);
        return true;
      }
    }

    function downloadExcelTemplate(userSelectId) {
      if (typeof XLSX === 'undefined') {
        showToast('Se requiere conexión a internet para descargar la plantilla Excel', 'warn');
        return;
      }
      try {
        const target = getTargetExcelWorkspace(userSelectId);
        const targetWs = target.ws || state;
        const products = Array.isArray(targetWs.products) ? targetWs.products : [];
        const cats = (targetWs.categories && targetWs.categories.length) ? targetWs.categories : ['Víveres', 'General'];
        const wb = XLSX.utils.book_new();
        const usedNames = new Set();

        // Hoja 1: Resumen de categorías registradas por el usuario
        const summaryRows = cats.map((c, i) => {
          const count = products.filter(p => String(p.category || '').toLowerCase() === String(c).toLowerCase()).length;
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
            p => String(p.category || '').toLowerCase() === String(cat).toLowerCase()
          );
          const rows = catProducts.length > 0
            ? catProducts.map(p => ({
                Codigo: p.sku || '',
                Nombre: p.name || '',
                Categoria: cat,
                Costo_USD: Number(p.costUsd || 0),
                Precio_USD: Number(p.priceUsd || 0),
                Cantidad: Number(p.stock || 0),
                Stock_Minimo: Number(p.minStock || 5)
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

        const usrTag = ((target.usr && target.usr.username) || target.ownerKey || 'Usuario').replace(/[^a-zA-Z0-9_-]/g, '_');
        downloadWorkbookReliable(wb, `Inventario_CTK_${usrTag}.xlsx`);
        showToast(`Plantilla Excel descargada (${cats.length} categoría(s))`);
      } catch (err) {
        console.error('Error al generar plantilla Excel:', err);
        showToast('No se pudo generar la plantilla Excel. Recarga la página e intenta de nuevo.', 'error');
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
      const defaultCat = (document.getElementById(catSelectId) && document.getElementById(catSelectId).value) || 'General';
      const mode = (document.getElementById(modeSelectId) && document.getElementById(modeSelectId).value) || 'upsert';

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
              const stock = Math.max(0, Math.round(parseNum(pickExcelField(norm, ['cantidad', 'stock', 'existencia', 'qty', 'unidades']), 0)));
              const minStock = Math.max(0, Math.round(parseNum(pickExcelField(norm, ['stockminimo', 'minstock', 'minimo']), 5)));

              const existing = targetWs.products.find(p => (skuRaw && p.sku.toLowerCase() === sku.toLowerCase()) || p.name.toLowerCase() === name.toLowerCase());
              if (existing && (mode === 'append' || mode === 'upsert')) {
                existing.name = name;
                existing.category = category;
                if (priceUsd > 0) existing.priceUsd = priceUsd;
                if (costUsd > 0) existing.costUsd = costUsd;
                existing.stock = mode === 'append' ? (Number(existing.stock || 0) + stock) : stock;
                existing.minStock = minStock;
                updated++;
              } else if (!existing) {
                targetWs.products.push({
                  id: 'p' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 999),
                  sku,
                  name,
                  category,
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
          fileInput.value = '';
          showToast(`Excel anexado a ${target.ownerKey}: ${added} nuevos, ${updated} actualizados`);
        } catch (err) {
          showToast('Error al leer Excel: verifica el formato del archivo', 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    }

    document.getElementById('btn-inv-excel-template').addEventListener('click', () => downloadExcelTemplate('inv-excel-user'));
    document.getElementById('btn-admin-excel-template').addEventListener('click', () => downloadExcelTemplate('admin-excel-user'));
    document.getElementById('btn-inv-excel-import').addEventListener('click', () => handleImportExcel('inv-excel-file', 'inv-excel-cat', 'inv-excel-mode', 'inv-excel-user'));
    document.getElementById('btn-admin-excel-import').addEventListener('click', () => handleImportExcel('admin-excel-file', 'admin-excel-cat', 'admin-excel-mode', 'admin-excel-user'));

    function exportFullInventoryExcel(userSelectId) {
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
      downloadWorkbookReliable(wb, `Inventario_Completo_CTK_${usrTag}_${dateStr}.xlsx`);
      showToast(`Inventario exportado (${products.length} productos en ${cats.length} categorías)`);
    }

    document.getElementById('btn-inv-excel-export-all')?.addEventListener('click', () => exportFullInventoryExcel('inv-excel-user'));
    document.getElementById('btn-admin-excel-export-all')?.addEventListener('click', () => exportFullInventoryExcel('admin-excel-user'));
