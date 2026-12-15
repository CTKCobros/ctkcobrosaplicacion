    // =========================================================================
    // IMPORTAR INVENTARIO DESDE EXCEL (.xlsx, .xls, .csv)
    // =========================================================================
    function syncExcelCategoryDropdowns() {
      const cats = state.categories && state.categories.length ? state.categories : ['Víveres', 'General'];
      ['inv-excel-cat', 'admin-excel-cat'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const prev = sel.value;
        sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
        if (prev && cats.includes(prev)) sel.value = prev;
      });
    }

    function downloadExcelTemplate() {
      if (typeof XLSX === 'undefined') {
        showToast('Se requiere conexión para generar la plantilla Excel', 'warn');
        return;
      }
      const sampleRows = [
        { Codigo: '7591001', Nombre: 'Harina P.A.N. Blanca 1kg', Categoria: (state.categories && state.categories[0]) || 'Víveres', Costo_USD: 1.05, Precio_USD: 1.40, Cantidad: 48, Stock_Minimo: 10 },
        { Codigo: '7591099', Nombre: 'Producto Ejemplo', Categoria: (state.categories && state.categories[1]) || 'Bebidas', Costo_USD: 2.00, Precio_USD: 2.80, Cantidad: 20, Stock_Minimo: 5 }
      ];
      const ws = XLSX.utils.json_to_sheet(sampleRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Inventario');
      XLSX.writeFile(wb, 'Plantilla_Inventario_CTK.xlsx');
      showToast('Plantilla Excel descargada');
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

    function handleImportExcel(fileInputId, catSelectId, modeSelectId) {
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
          const firstSheet = wb.SheetNames[0];
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
          if (!rows || rows.length === 0) {
            showToast('El archivo Excel está vacío', 'warn');
            return;
          }

          let added = 0;
          let updated = 0;
          rows.forEach((rawRow, idx) => {
            const norm = {};
            Object.keys(rawRow).forEach(k => { norm[normalizeHeaderKey(k)] = rawRow[k]; });

            const toCleanTitle = (txt) => String(txt || '')
              .trim()
              .replace(/\s+/g, ' ')
              .split(' ')
              .map(w => w ? (w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) : '')
              .join(' ');
            const rawName = String(pickExcelField(norm, ['nombre', 'producto', 'descripcion', 'name', 'product', 'articulo'])).trim();
            if (!rawName) return;
            const name = toCleanTitle(rawName);

            const skuRaw = pickExcelField(norm, ['codigo', 'sku', 'cod', 'barras', 'codigobarras', 'code', 'barcode']);
            const sku = skuRaw ? String(skuRaw).trim().toUpperCase() : ('EX-' + Date.now().toString().slice(-5) + '-' + (idx + 1));
            const catRaw = String(pickExcelField(norm, ['categoria', 'category', 'rubro', 'departamento'])).trim();
            let category = catRaw ? toCleanTitle(catRaw) : defaultCat;

            if (!state.categories) state.categories = [];
            const stripAcc = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            const matchedCat = state.categories.find(c => stripAcc(c) === stripAcc(category));
            if (matchedCat) {
              category = matchedCat;
            } else if (category) {
              state.categories.push(category);
            }

            const priceNum = Number(String(pickExcelField(norm, ['preciousd', 'precio', 'venta', 'price', 'priceusd', 'pvp'])).replace(',', '.')) || 0;
            const costNum = Number(String(pickExcelField(norm, ['costousd', 'costo', 'cost', 'costusd'])).replace(',', '.')) || 0;
            const stockNum = parseInt(pickExcelField(norm, ['cantidad', 'stock', 'existencia', 'qty', 'cant', 'unidades']), 10);
            const minStockNum = parseInt(pickExcelField(norm, ['stockminimo', 'minimo', 'minstock', 'alerta']), 10);

            const stock = Number.isFinite(stockNum) ? Math.max(0, stockNum) : 0;
            const minStock = Number.isFinite(minStockNum) ? Math.max(0, minStockNum) : 5;

            const existingIdx = state.products.findIndex(p => (p.sku && p.sku.toLowerCase() === sku.toLowerCase()) || p.name.toLowerCase() === name.toLowerCase());
            if (existingIdx !== -1) {
              if (mode === 'upsert') {
                state.products[existingIdx] = {
                  ...state.products[existingIdx],
                  sku,
                  name,
                  category,
                  costUsd: costNum > 0 ? costNum : state.products[existingIdx].costUsd,
                  priceUsd: priceNum > 0 ? priceNum : state.products[existingIdx].priceUsd,
                  stock,
                  minStock
                };
                updated++;
              }
            } else {
              state.products.unshift({
                id: 'p-' + Date.now() + '-' + idx,
                sku,
                name,
                category,
                costUsd: costNum,
                priceUsd: priceNum,
                stock,
                minStock
              });
              added++;
            }
          });

          saveState();
          syncExcelCategoryDropdowns();
          renderInventory();
          renderPOS();
          if (typeof renderAdmin === 'function' && adminUnlocked) renderAdmin();
          fileInput.value = '';
          showToast(`Excel importado: ${added} nuevos, ${updated} actualizados`);
        } catch (err) {
          showToast('No se pudo leer el archivo Excel', 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    }

    document.getElementById('btn-inv-excel-template').addEventListener('click', downloadExcelTemplate);
    document.getElementById('btn-admin-excel-template').addEventListener('click', downloadExcelTemplate);
    document.getElementById('btn-inv-excel-import').addEventListener('click', () => handleImportExcel('inv-excel-file', 'inv-excel-cat', 'inv-excel-mode'));
    document.getElementById('btn-admin-excel-import').addEventListener('click', () => handleImportExcel('admin-excel-file', 'admin-excel-cat', 'admin-excel-mode'));
