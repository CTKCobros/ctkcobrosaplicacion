// =========================================================================
// CTK COBROS v10.4.10 — IMPORTADOR / EXPORTADOR DE INVENTARIO (REESCRITO)
// Compatible con Inventario_CTK_Plantilla_Maestra (.xlsx, .xls y .csv)
// =========================================================================
(function () {
  'use strict';

  let _isImporting = false;

  function normKey(txt) {
    return String(txt || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
  }

  function normCmp(txt) {
    return String(txt || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function toCleanTitle(txt) {
    const s = String(txt || '').trim().replace(/\s+/g, ' ');
    if (!s) return '';
    return s.split(' ').map(w => w ? (w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()) : '').join(' ');
  }

  function parseNum(v, fallback = 0) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
    const raw = String(v == null ? '' : v).trim();
    if (!raw) return fallback;
    let cleaned = raw.replace(/[^0-9.,-]/g, '');
    if (cleaned.includes(',') && cleaned.includes('.')) {
      cleaned = cleaned.replace(/,/g, '');
    } else if (cleaned.includes(',')) {
      cleaned = cleaned.replace(',', '.');
    }
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : fallback;
  }

  function pickField(rowNorm, candidates) {
    for (const c of candidates) {
      if (rowNorm[c] !== undefined && rowNorm[c] !== null && String(rowNorm[c]).trim() !== '') {
        return rowNorm[c];
      }
    }
    return '';
  }

  function isBulkCategory(cat) {
    if (typeof window.isWeightCategory === 'function') {
      try { return !!window.isWeightCategory(cat); } catch (_) {}
    }
    return /(charcuter|verdul|carnic|carne|queso|embutid|choriz|fruta|granel)/i.test(String(cat || ''));
  }

  function toast(msg, type) {
    if (typeof showToast === 'function') showToast(msg, type || 'info');
    else alert(msg);
  }

  function getActiveOwnerKey() {
    if (typeof state !== 'undefined' && state && state.activeWorkspaceOwner) {
      return String(state.activeWorkspaceOwner).trim().toLowerCase();
    }
    if (typeof activeSessionUser !== 'undefined' && activeSessionUser) {
      return String(activeSessionUser.ownerKey || activeSessionUser.username || 'ctkcobros').trim().toLowerCase();
    }
    return 'ctkcobros';
  }

  function getTargetWorkspace(userSelectId) {
    const activeOwner = getActiveOwnerKey();
    // Desde Inventario SIEMPRE se importa/exporta al inventario activo en vivo (state)
    if (!userSelectId || userSelectId === 'inv-excel-user') {
      const usr = ((state && state.users) || []).find(u => String(u.username || '').toLowerCase() === activeOwner);
      return { ownerKey: activeOwner, isLive: true, ws: state, usr };
    }
    const sel = document.getElementById(userSelectId);
    const targetKey = (sel && sel.value) ? sel.value.trim().toLowerCase() : activeOwner;
    const usr = ((state && state.users) || []).find(u => String(u.username || '').toLowerCase() === targetKey);
    if (targetKey === activeOwner) {
      return { ownerKey: targetKey, isLive: true, ws: state, usr };
    }
    state.userWorkspaces = state.userWorkspaces || {};
    if (!state.userWorkspaces[targetKey] && typeof createBlankWorkspace === 'function') {
      state.userWorkspaces[targetKey] = createBlankWorkspace(usr || { username: targetKey });
    }
    return { ownerKey: targetKey, isLive: false, ws: state.userWorkspaces[targetKey] || state, usr };
  }

  function syncExcelUserDropdowns() {
    if (typeof state === 'undefined' || !state) return;
    const users = Array.isArray(state.users) ? state.users : [];
    const activeOwner = getActiveOwnerKey();
    const wrap = document.getElementById('inv-excel-user-wrap');
    if (wrap) wrap.classList.add('hidden');
    const countBadge = document.getElementById('admin-excel-user-count');
    if (countBadge) countBadge.textContent = `${users.length} ${users.length === 1 ? 'usuario' : 'usuarios'}`;
    ['inv-excel-user', 'admin-excel-user'].forEach(id => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      const opts = users.map(u => {
        const key = String(u.username || '').toLowerCase();
        const ws = (state.userWorkspaces && state.userWorkspaces[key]) || (key === activeOwner ? state : null);
        const count = ws && Array.isArray(ws.products) ? ws.products.length : 0;
        return `<option value="${key}">${u.name || u.username} (@${u.username}) — ${count} prod.</option>`;
      }).join('');
      sel.innerHTML = opts || `<option value="${activeOwner}">${activeOwner}</option>`;
      if (prev && Array.from(sel.options).some(o => o.value === prev)) sel.value = prev;
      else if (Array.from(sel.options).some(o => o.value === activeOwner)) sel.value = activeOwner;
    });
  }

  function syncExcelCategoryDropdowns() {
    if (typeof state === 'undefined' || !state) return;
    syncExcelUserDropdowns();
    const cats = (Array.isArray(state.categories) && state.categories.length)
      ? state.categories
      : ['Víveres', 'Bebidas', 'Charcutería', 'Verdulería', 'Electrónica', 'Limpieza'];
    ['inv-excel-cat', 'admin-excel-cat'].forEach(id => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      const allOpt = `<option value="__ALL__">Importar todo el Excel (todas las hojas)</option>`;
      sel.innerHTML = allOpt + cats.map(c => `<option value="${String(c).replace(/"/g, '&quot;')}">${c}</option>`).join('');
      if (prev === '__ALL__' || (prev && cats.includes(prev))) sel.value = prev;
      else sel.value = '__ALL__';
    });
  }

  // Parser CSV nativo (cero dependencias externas)
  function parseCsvToRows(arrayBuffer) {
    const text = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer)).replace(/^\uFEFF/, '');
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return [];
    const headerLine = lines[0];
    const sep = (headerLine.split(';').length > headerLine.split(',').length) ? ';' : ',';
    const splitLine = (line) => {
      const out = [];
      let cur = '';
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
          else inQ = !inQ;
        } else if (ch === sep && !inQ) {
          out.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      out.push(cur.trim());
      return out;
    };
    const headers = splitLine(headerLine);
    return lines.slice(1).map(ln => {
      const vals = splitLine(ln);
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] !== undefined ? vals[i] : ''; });
      return obj;
    });
  }

  // =========================================================================
  // IMPORTAR INVENTARIO (.xlsx, .xls, .csv) — FLUJO LIMPIO Y DIRECTO
  // =========================================================================
  function handleImportExcel(fileInputId, catSelectId, modeSelectId, userSelectId) {
    if (_isImporting) return;
    const fileInput = document.getElementById(fileInputId);
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) {
      toast('Selecciona primero un archivo Excel (.xlsx, .xls o .csv)', 'warn');
      return;
    }

    const isCsv = /\.csv$/i.test(file.name);
    if (!isCsv && typeof XLSX === 'undefined') {
      toast('No cargó la librería Excel. Usa el archivo .csv o recarga con internet.', 'error');
      return;
    }

    const catSel = document.getElementById(catSelectId);
    const rawSelectedCat = (catSel && catSel.value) ? catSel.value : '__ALL__';
    const defaultCat = (rawSelectedCat === '__ALL__' || !rawSelectedCat) ? 'General' : rawSelectedCat;
    const modeSel = document.getElementById(modeSelectId);
    const mode = (modeSel && modeSel.value) ? modeSel.value : 'upsert';

    const target = getTargetWorkspace(userSelectId);
    const targetWs = target.ws;
    if (!Array.isArray(targetWs.categories)) targetWs.categories = [];
    if (!Array.isArray(targetWs.products)) targetWs.products = [];

    _isImporting = true;
    toast(`Leyendo "${file.name}"...`, 'info');

    const reader = new FileReader();
    reader.onerror = () => {
      _isImporting = false;
      toast('No se pudo leer el archivo. Intenta seleccionarlo de nuevo.', 'error');
    };
    reader.onload = (ev) => {
      try {
        const buffer = ev.target.result;
        const sheetList = [];

        if (isCsv) {
          sheetList.push({ name: 'Inventario', rows: parseCsvToRows(buffer) });
        } else {
          const wb = XLSX.read(new Uint8Array(buffer), { type: 'array' });
          const names = (wb.SheetNames || []).filter(n => {
            const k = normKey(n);
            return k !== 'resumencategorias' && k !== 'resumen' && k !== 'instrucciones';
          });
          // Si existe una hoja principal llamada 'Inventario', leer SOLO esa para evitar duplicados
          const mainInv = names.find(n => normKey(n) === 'inventario' || normKey(n) === 'inventariocompleto');
          const picked = mainInv ? [mainInv] : names;
          picked.forEach(sn => {
            const wsObj = wb.Sheets[sn];
            if (!wsObj) return;
            const rows = XLSX.utils.sheet_to_json(wsObj, { defval: '' });
            sheetList.push({ name: sn, rows });
          });
        }

        if (!sheetList.length) {
          _isImporting = false;
          toast('El archivo no contiene hojas válidas de inventario.', 'warn');
          return;
        }

        const wsRate = Number((targetWs.settings && targetWs.settings.rateBs) || (state.settings && state.settings.rateBs) || 1);
        let added = 0;
        let updated = 0;
        const newCats = [];

        if (mode === 'replace') {
          targetWs.products = [];
        }

        sheetList.forEach(({ name: sheetName, rows }, sIdx) => {
          const sheetFallbackCat = (sheetList.length > 1 && normKey(sheetName) !== 'inventario') ? sheetName : defaultCat;
          rows.forEach((rawRow, rIdx) => {
            if (!rawRow || typeof rawRow !== 'object') return;
            const norm = {};
            Object.keys(rawRow).forEach(k => { norm[normKey(k)] = rawRow[k]; });

            const name = String(pickField(norm, ['nombre', 'producto', 'descripcion', 'item', 'name', 'title', 'articulo'])).trim();
            if (!name) return;

            const skuRaw = String(pickField(norm, ['codigo', 'sku', 'cod', 'codigosku', 'barcode', 'codigobarra', 'id'])).trim().toUpperCase();
            const sku = skuRaw || (`IMP-${Date.now().toString().slice(-4)}-${sIdx + 1}-${rIdx + 1}`);

            const rawCat = String(pickField(norm, ['categoria', 'category', 'rubro', 'grupo', 'departamento']) || sheetFallbackCat).trim();
            const foundCat = targetWs.categories.find(c => normCmp(c) === normCmp(rawCat));
            const category = foundCat || toCleanTitle(rawCat) || defaultCat;
            if (category && !targetWs.categories.some(c => normCmp(c) === normCmp(category))) {
              targetWs.categories.push(category);
              newCats.push(category);
            }

            let priceUsd = parseNum(pickField(norm, ['preciousd', 'precio', 'price', 'pvp', 'valor', 'precioventa']), 0);
            const priceBs = parseNum(pickField(norm, ['preciobs', 'preciolocal', 'bs', 'bolivares']), 0);
            if (priceUsd <= 0 && priceBs > 0 && wsRate > 0) {
              priceUsd = Math.round((priceBs / wsRate) * 100) / 100;
            }
            const costUsd = parseNum(pickField(norm, ['costousd', 'costo', 'cost', 'preciocompra']), 0);
            const isBulk = isBulkCategory(category);
            const rawStock = parseNum(pickField(norm, ['cantidad', 'stock', 'existencia', 'qty', 'unidades']), 0);
            const rawMin = parseNum(pickField(norm, ['stockminimo', 'minstock', 'minimo']), 5);
            const stock = isBulk ? Math.max(0, Math.round(rawStock * 1000) / 1000) : Math.max(0, Math.round(rawStock));
            const minStock = isBulk ? Math.max(0, Math.round(rawMin * 1000) / 1000) : Math.max(0, Math.round(rawMin));

            const existing = targetWs.products.find(p =>
              p && ((skuRaw && String(p.sku || '').toLowerCase() === sku.toLowerCase()) || normCmp(p.name) === normCmp(name))
            );

            if (existing && (mode === 'append' || mode === 'upsert')) {
              existing.name = name;
              existing.category = category;
              if (priceUsd > 0) existing.priceUsd = priceUsd;
              if (costUsd > 0) existing.costUsd = costUsd;
              existing.stock = mode === 'append'
                ? Math.round((Number(existing.stock || 0) + stock) * 1000) / 1000
                : stock;
              existing.minStock = minStock;
              existing.unitType = isBulk ? 'bulk' : (existing.unitType || 'unit');
              updated++;
            } else if (!existing) {
              targetWs.products.push({
                id: `p_${Date.now()}_${sIdx}_${rIdx}_${Math.floor(Math.random() * 99999)}`,
                sku,
                name,
                category,
                unitType: isBulk ? 'bulk' : 'unit',
                costUsd: costUsd > 0 ? costUsd : Math.round(priceUsd * 0.7 * 100) / 100,
                priceUsd: priceUsd > 0 ? priceUsd : 1.00,
                stock,
                minStock
              });
              added++;
            }
          });
        });

        if (added === 0 && updated === 0) {
          _isImporting = false;
          toast('No se encontraron filas de productos válidas (verifica columnas Codigo, Nombre, Categoria, Precio_USD).', 'warn');
          return;
        }

        // Restablecer filtros si fue al inventario activo en vivo
        if (target.isLive) {
          try { if (typeof invCategory !== 'undefined') invCategory = 'Todas'; } catch (_) {}
          const sEl = document.getElementById('inv-search');
          if (sEl) sEl.value = '';
          const lEl = document.getElementById('inv-filter-low');
          if (lEl) lEl.checked = false;
        }

        if (typeof saveState === 'function') saveState();
        syncExcelCategoryDropdowns();
        if (typeof renderInventory === 'function') renderInventory();
        if (typeof renderPOS === 'function') renderPOS();
        if (typeof renderAdmin === 'function' && typeof activeTab !== 'undefined' && activeTab === 'admin') renderAdmin();
        // Respaldo físico en carpetas PC (.exe / pywebview)
        if (window.pywebview && window.pywebview.api && typeof window.pywebview.api.save_inventory_backup === 'function') {
          try {
            const bytes = new Uint8Array(buffer);
            let binary = '';
            for (let i = 0; i < bytes.length; i += 0x8000) {
              binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
            }
            const b64File = btoa(binary);
            const prodJson = JSON.stringify(targetWs.products || []);
            const label = `Importación ${file.name} (${added} nuevos, ${updated} actualizados)`;
            window.pywebview.api.save_inventory_backup(file.name, b64File, prodJson, label)
              .then((res) => {
                if (res && res.ok) toast(`✓ Respaldo PC guardado en CTKCobros/${res.dayFolder || ''}`, 'info');
              })
              .catch(() => {});
          } catch (bkErr) {
            console.warn('Backup PC falló:', bkErr);
          }
        }
        if (typeof forcePushActiveWorkspaceToSupabase === 'function') {
          forcePushActiveWorkspaceToSupabase(true).catch(() => {});
        } else if (typeof syncWithSupabaseCloud === 'function') {
          try { syncWithSupabaseCloud(true); } catch (_) {}
        }

        fileInput.value = '';
        _isImporting = false;
        const catMsg = newCats.length ? ` • +${newCats.length} cat. nuevas (${newCats.join(', ')})` : '';
        toast(`✓ Listo: ${added} nuevos, ${updated} actualizados${catMsg} (Total: ${targetWs.products.length})`, 'success');
      } catch (err) {
        _isImporting = false;
        console.error('Error importando inventario:', err);
        toast('Error al importar: ' + (err && err.message ? err.message : 'archivo inválido'), 'error');
      }
    };

    reader.readAsArrayBuffer(file);
  }

  // =========================================================================
  // DESCARGAR PLANTILLA MAESTRA (.xlsx con fórmulas sencillas + Resumen)
  // =========================================================================
  function downloadBytes(bytes, filename, mime) {
    const blob = new Blob([bytes], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try { document.body.removeChild(a); } catch (_) {}
      try { URL.revokeObjectURL(url); } catch (_) {}
    }, 2000);
  }

  function downloadExcelTemplate(userSelectId) {
    const target = getTargetWorkspace(userSelectId);
    const targetWs = target.ws || state;
    const products = Array.isArray(targetWs.products) ? targetWs.products : [];
    const cats = (Array.isArray(targetWs.categories) && targetWs.categories.length)
      ? targetWs.categories
      : ['Víveres', 'Bebidas', 'Charcutería', 'Verdulería', 'Electrónica', 'Limpieza'];

    const rows = products.length
      ? products.map((p, i) => ({
          Codigo: String(p.sku || ''),
          Nombre: String(p.name || ''),
          Categoria: String(p.category || cats[0] || 'General'),
          Costo_USD: Number(p.costUsd || 0),
          Precio_USD: Number(p.priceUsd || 0),
          Cantidad: Number(p.stock || 0),
          Stock_Minimo: Number(p.minStock || 5),
          Ganancia_USD: Number(((Number(p.priceUsd || 0)) - (Number(p.costUsd || 0))).toFixed(2)),
          Valor_Stock_USD: Number(((Number(p.priceUsd || 0)) * (Number(p.stock || 0))).toFixed(2))
        }))
      : [{
          Codigo: '7591001',
          Nombre: 'Producto Ejemplo',
          Categoria: cats[0] || 'Víveres',
          Costo_USD: 1.00,
          Precio_USD: 1.50,
          Cantidad: 10,
          Stock_Minimo: 3,
          Ganancia_USD: 0.50,
          Valor_Stock_USD: 15.00
        }];

    if (typeof XLSX === 'undefined') {
      const headers = ['Codigo', 'Nombre', 'Categoria', 'Costo_USD', 'Precio_USD', 'Cantidad', 'Stock_Minimo'];
      const esc = v => /[",\n\r;]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
      const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\r\n');
      downloadBytes(new TextEncoder().encode(csv), 'Inventario_CTK_Plantilla_Maestra.csv', 'text/csv;charset=utf-8;');
      toast('Plantilla CSV descargada');
      return;
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Inventario');

    const resRows = cats.map(c => {
      const inCat = products.filter(p => normCmp(p.category) === normCmp(c));
      return {
        Categoria: c,
        Productos: inCat.length,
        Unidades_o_Kg: Number(inCat.reduce((a, p) => a + Number(p.stock || 0), 0).toFixed(3)),
        Valor_Total_USD: Number(inCat.reduce((a, p) => a + (Number(p.priceUsd || 0) * Number(p.stock || 0)), 0).toFixed(2))
      };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resRows), 'Resumen_Categorias');

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array', compression: true });
    downloadBytes(wbout, 'Inventario_CTK_Plantilla_Maestra.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    toast('✓ Plantilla maestra descargada');
  }

  function exportFullInventoryExcel(userSelectId) {
    downloadExcelTemplate(userSelectId);
  }

  // Exponer funciones globalmente
  window.handleImportExcel = handleImportExcel;
  window.downloadExcelTemplate = downloadExcelTemplate;
  window.exportFullInventoryExcel = exportFullInventoryExcel;
  window.syncExcelCategoryDropdowns = syncExcelCategoryDropdowns;
  window.syncExcelUserDropdowns = syncExcelUserDropdowns;

  // Delegación global infalible (nunca falla aunque se redibuje el DOM)
  if (!window.__ctkExcelGlobalBound) {
    window.__ctkExcelGlobalBound = true;
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-inv-excel-import')) {
        e.preventDefault();
        handleImportExcel('inv-excel-file', 'inv-excel-cat', 'inv-excel-mode', 'inv-excel-user');
      } else if (t.closest('#btn-admin-excel-import')) {
        e.preventDefault();
        handleImportExcel('admin-excel-file', 'admin-excel-cat', 'admin-excel-mode', 'admin-excel-user');
      } else if (t.closest('#btn-inv-excel-template')) {
        e.preventDefault();
        downloadExcelTemplate('inv-excel-user');
      } else if (t.closest('#btn-admin-excel-template')) {
        e.preventDefault();
        downloadExcelTemplate('admin-excel-user');
      } else if (t.closest('#btn-inv-excel-export-all')) {
        e.preventDefault();
        exportFullInventoryExcel('inv-excel-user');
      } else if (t.closest('#btn-admin-excel-export-all')) {
        e.preventDefault();
        exportFullInventoryExcel('admin-excel-user');
      }
    });

    document.addEventListener('focusin', (e) => {
      const t = e.target;
      if (t && (t.id === 'inv-excel-cat' || t.id === 'admin-excel-cat')) {
        syncExcelCategoryDropdowns();
      }
    });

    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t && t.id === 'admin-excel-user') {
        syncExcelCategoryDropdowns();
      }
    });
  }

  try { syncExcelCategoryDropdowns(); } catch (_) {}
  setTimeout(() => { try { syncExcelCategoryDropdowns(); } catch (_) {} }, 500);
})();
