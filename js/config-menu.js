// =========================================================================
// CONFIGURACIÓN DE MENÚ, TEMAS Y PERMISOS (EDITABLE FUERA DE INDEX.HTML)
// =========================================================================
    const MANAGER_ONLY_TABS = new Set(['annual', 'returns', 'accounting', 'cashconfig', 'settings']);

    const SECTION_LABELS = {
      pos: 'Caja • Facturación Rápida',
      inventory: 'Productos e Inventario',
      annual: 'Ventas del Año',
      transactions: 'Transacciones • Biopago y Cashea',
      credit: 'Crédito',
      proveedores: 'Proveedores y Contactos',
      sales: 'Cierre de Caja y Factura',
      cashconfig: 'Ajustes de Caja',
      returns: 'Devoluciones',
      accounting: 'Libro de Contabilidad',
      profile: 'Perfil de Usuario',
      settings: 'Ajustes del Sistema',
      home: 'Menú Principal',
      admin: 'Panel de Administración'
    };

    const MENU_THEMES = [
      { id: 'drawer-dark',  name: '1. Lateral Oscuro',   desc: 'Menú deslizable clásico oscuro' },
      { id: 'drawer-light', name: '2. Lateral Claro',    desc: 'Menú deslizable blanco minimalista' },
      { id: 'top-bar',      name: '3. Barra Superior',   desc: 'Pestañas fijas debajo del encabezado' },
      { id: 'bottom-dock',  name: '4. Dock Inferior',    desc: 'Barra flotante estilo app móvil' },
      { id: 'compact-rail', name: '5. Rail Compacto',    desc: 'Barra lateral fija de íconos' },
      { id: 'drawer-cards', name: '6. Tarjetas Mosaico', desc: 'Menú en cuadrícula de tarjetas' },
      { id: 'ios-glass',    name: '7. Estilo iOS',       desc: 'Barra translúcida estilo iPhone/iPad' },
      { id: 'win11-fluent', name: '8. Estilo Windows',   desc: 'Barra de tareas centrada estilo Win 11' }
    ];
