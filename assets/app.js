(() => {
  'use strict';

  const app = document.getElementById('app');
  if (!app) return;

  const defaults = {
    brand_name: 'EZEMTECH',
    tagline: 'Tecnología, soporte y soluciones',
    whatsapp: '16468422766',
    email: 'info@ezemtech.com'
  };
  const state = { config: { ...defaults }, cms: {}, products: [], services: [], loaded: false, canInstall: false, updateAvailable: false, pagoOnline: false };
  let deferredInstall = null;
  let toastTimer = null;
  let reloadForUpdate = false;

  const categories = [
    ['laptops', '💻', 'Laptops'], ['computadoras', '🖥️', 'Computadoras'], ['gaming', '🎮', 'Gaming'], ['componentes', '🧩', 'Componentes'],
    ['impresoras', '🖨️', 'Impresoras'], ['redes', '📡', 'Redes'], ['accesorios', '🎧', 'Accesorios'], ['smartphones', '📱', 'Smartphones']
  ];
  const serviceFallback = [
    { id: 'remoto', title: 'Soporte remoto', description: 'Conexión segura y rápida para resolver tu problema.', icon: 'monitor' },
    { id: 'visita', title: 'Visitas técnicas', description: 'Atención en tu hogar, oficina o negocio en New Jersey.', icon: 'map' },
    { id: 'reparacion', title: 'Reparación de PC', description: 'Hardware y software con diagnóstico profesional.', icon: 'tool' },
    { id: 'virus', title: 'Eliminación de virus', description: 'Protección, limpieza y optimización completa.', icon: 'shield' },
    { id: 'windows', title: 'Instalación de Windows', description: 'Sistema y controladores listos para trabajar.', icon: 'monitor' },
    { id: 'wifi', title: 'Redes y Wi‑Fi', description: 'Configuración de redes estables y seguras.', icon: 'wifi' },
    { id: 'impresoras', title: 'Instalación de impresoras', description: 'Conectamos y dejamos tu impresora funcionando.', icon: 'printer' },
    { id: 'negocios', title: 'Soporte a negocios', description: 'Mantenimiento y asistencia para equipos de trabajo.', icon: 'briefcase' }
  ];

  const iconPaths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    tool: '<path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-2.7-.7-.7-2.7Z"/>',
    heart: '<path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 6l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cart: '<path d="M3 4h2l2.1 11.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5L21 8H6.2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    bell: '<path d="M18 9a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 22h4"/>',
    monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    map: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    shield: '<path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6Z"/><path d="m9 12 2 2 4-4"/>',
    wifi: '<path d="M2.5 8.5a14 14 0 0 1 19 0M5.5 12a9.5 9.5 0 0 1 13 0M8.7 15.5a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19" r="1"/>',
    printer: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    back: '<path d="M19 12H5m6 6-6-6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M9 7l1-3h4l1 3m-9 0 1 14h10l1-14"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    package: '<path d="m3 7 9-4 9 4-9 4Z"/><path d="M3 7v10l9 4 9-4V7m-9 4v10"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.2 2.2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-3.2v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2.2-2.2.1-.1A1.7 1.7 0 0 0 6.6 15a1.7 1.7 0 0 0-1.5-1H5v-3.2h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.2-2.2.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h3.2v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.2 2.2-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.4 1Z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 1 1 4.4 2.1c-1.2.9-1.9 1.4-1.9 3.1M12 17.5h.01"/>',
    phone: '<path d="M7 3h3l1.2 4-2 1.3a15 15 0 0 0 6.5 6.5l1.3-2 4 1.2v3a2 2 0 0 1-2 2C10.2 19 5 13.8 5 5a2 2 0 0 1 2-2Z"/>',
    download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    share: '<circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5m-8 7 8 5"/>'
  };

  const esc = (value) => String(value == null ? '' : value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
  const safeUrl = (value, fallback = '#') => /^(https?:\/\/|\/)/i.test(String(value || '')) ? String(value) : fallback;
  const icon = (name, className = '') => `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.help}</svg>`;
  const storageGet = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (_) { return fallback; } };
  const storageSet = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} };
  /* ===== RECUPERACIÓN DE CARRITO (2026-08-09) ==========================
     Antes, un carrito hecho sin sesión se perdía entero: syncPush() sólo actúa
     si isLogged(). Ahora el cliente puede enviarse a sí mismo el carrito por
     WhatsApp con un enlace `/carrito?r=<...>` que lo reconstruye en cualquier
     dispositivo. Sin SaaS, sin email marketing, sin coste, sin recoger datos:
     el enlace lo genera y lo guarda el propio cliente. */
  function cartCodificar(cart) {
    try {
      const min = cart.map((i) => [i.id, Number(i.quantity || 1), i.color || '']);
      return btoa(unescape(encodeURIComponent(JSON.stringify(min)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }
  function cartDecodificar(code) {
    try {
      const b = String(code).replace(/-/g, '+').replace(/_/g, '/');
      const arr = JSON.parse(decodeURIComponent(escape(atob(b))));
      if (!Array.isArray(arr)) return null;
      return arr.map((x) => ({ id: String(x[0]), quantity: Math.max(1, Math.min(99, Number(x[1]) || 1)), color: String(x[2] || '') }))
                .filter((x) => x.id).slice(0, 50);
    } catch (e) { return null; }
  }
  const getCart = () => storageGet('ezemtech-cart', []);
  const setCart = (cart) => { storageSet('ezemtech-cart', cart); if (typeof syncPush === 'function') syncPush(); };
  const getFavorites = () => storageGet('ezemtech-favorites', []);
  const setFavorites = (items) => { storageSet('ezemtech-favorites', items); if (typeof syncPush === 'function') syncPush(); };
  const getCustomerProfile = () => storageGet('ezemtech-customer-profile', { name: '', email: '', phone: '', address: '', notifications: 'email', updates: false });
  const setCustomerProfile = (profile) => storageSet('ezemtech-customer-profile', profile);
  const getOrders = () => storageGet('ezemtech-customer-orders', []);
  const setOrders = (orders) => storageSet('ezemtech-customer-orders', orders);
  const cartCount = () => getCart().reduce((total, item) => total + Number(item.quantity || 0), 0);
  const money = (value) => value !== undefined && value !== null && value !== '' && !Number.isNaN(Number(value)) ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value)) : 'Consultar';
  const slug = (value) => String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  function rawPath() {
    const filePath = location.pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
    const aliases = { '/tienda': '/productos', '/agendar': '/calendario', '/contacto': '/ayuda', '/soporte': '/ayuda', '/inicio': '/', '/index': '/' };
    return aliases[filePath] || filePath;
  }
  function query() { return new URLSearchParams(location.search); }
  function go(path) {
    /* FLUIDO-PRO (2026-07-16): navegación con transición de página.
       Usa View Transitions API si el navegador la soporta; si no, render directo.
       Solo aplica en NAVEGACIÓN (no en re-renders de estado) para no perder toasts. */
    const target = path.startsWith('/') ? path : `/${path}`;
    history.pushState({}, '', target);
    fxNav = true;
    const paint = () => { render(); window.scrollTo({ top: 0, behavior: 'instant' }); };
    if (document.startViewTransition && !fxReduce()) document.startViewTransition(paint);
    else paint();
  }
  function activeGroup(path) {
    if (['/categorias', '/productos', '/producto', '/busqueda', '/ofertas'].includes(path)) return 'catalog';
    if (['/servicios', '/servicio', '/calendario', '/soporte-remoto', '/mis-servicios'].includes(path)) return 'services';
    if (['/favoritos'].includes(path)) return 'favorites';
    if (['/cuenta', '/facturas', '/login', '/registro', '/recuperar', '/pedidos', '/pedido', '/compras', '/perfil', '/seguimiento', '/direcciones', '/pagos', '/notificaciones', '/configuracion'].includes(path)) return 'account';
    return 'home';
  }
  function findProduct(id) { return state.products.find((product) => product.id === id) || null; }
  function findService(id) { return state.services.find((service) => service.id === id) || null; }
  function imageMarkup(item, type = 'product') {
    if (item && item.image_url) return `<img src="${esc(safeUrl(item.image_url, ''))}" alt="${esc(item.title)}" width="400" height="400" loading="lazy" decoding="async" data-onerr="remove">`;
    return `<span class="product-fallback" aria-hidden="true">${type === 'service' ? '🛠️' : '💻'}</span>`;
  }
  function productImages(product) {
    const candidates = [product && product.image_url].concat(product && Array.isArray(product.images) ? product.images : []);
    return candidates.map((image) => {
      const source = typeof image === 'string' ? image : (image && (image.file_path || image.image_path || image.src));
      return safeUrl(source, '');
    }).filter(Boolean).filter((source, index, all) => all.indexOf(source) === index).slice(0, 5);
  }
  function productColors(product) {
    const raw = product && product.color_options;
    const values = Array.isArray(raw) ? raw : String(raw || '').replace(/;/g, ',').replace(/\n/g, ',').split(',');
    return values.map((value) => String(value || '').trim()).filter(Boolean).filter((value, index, all) => all.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index);
  }
  function cartItemKey(item) { return String(item.cart_key || `${item.id}::${item.color || ''}`); }
  function colorHex(name) {
    const nn = String(name || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const map = { azul: '#2563eb', rojo: '#dc2626', rosa: '#ec4899', rosado: '#ec4899', verde: '#16a34a', negro: '#111827', blanco: '#e5e7eb', gris: '#6b7280', morado: '#7c3aed', purpura: '#7c3aed', amarillo: '#f59e0b', naranja: '#f97316', dorado: '#d4af37', plata: '#c0c0c0', plateado: '#c0c0c0', celeste: '#38bdf8', cafe: '#8b5e34', marron: '#8b5e34' };
    for (const k in map) { if (nn.includes(k)) return map[k]; }
    return '#94a3b8';
  }
  /* ===== CUMPLIMIENTO 2026-08-09 — FTC Rule on Consumer Reviews and Testimonials
     (16 CFR Part 465) + FTC Act §5 + NJ Consumer Fraud Act (N.J.S.A. 56:8-2).
     ELIMINADO pseudoRating(): fabricaba una calificación (4.6–5.0) y un conteo de
     reseñas (14–133) a partir de un hash del id del producto, y las mostraba en la
     ficha junto al bloque de reseñas REALES que decía "Aún no hay reseñas".
     Única fuente de verdad de la reputación: mountReviews() -> /api/.../resenas. */
  function starsMarkup() { return ''; }

  /* ===== COMPARTIR PRODUCTO (2026-08-09) ==============================
     El bloque anterior ofrecía botones de "Instagram" y "TikTok" que en
     realidad NO compartían ahí: ninguna de esas dos redes admite compartir
     desde una web por URL. Lo que hacían era abrir el menú del sistema o
     copiar el enlace. Prometer una cosa y hacer otra es justo lo que hemos
     estado quitando de este sitio, así que aquí sólo aparecen las redes que
     de verdad reciben el enlace, más "Copiar enlace" — que es lo que se usa
     para pegarlo en Instagram o TikTok.
     En móvil, si el navegador tiene menú de compartir nativo, se ofrece
     primero: es un toque en vez de tres. ==================================*/
  function compartirProducto(product, purl) {
    const t = product.title || 'EZEMTECH';
    const txt = encodeURIComponent(`${t} — ${purl}`);
    const u = encodeURIComponent(purl);
    const b = (cls, href, etiqueta, svg) => `<a class="share-btn ${cls}" href="${href}" target="_blank" rel="noopener" aria-label="Compartir en ${etiqueta}">${svg}<span>${etiqueta}</span></a>`;
    const sv = {
      wa: icon('whatsapp', 'sm'),
      fb: `<svg viewBox="0 0 24 24" class="sh-svg" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.5-1.5H16.7V3.6c-.28-.04-1.25-.12-2.38-.12-2.36 0-3.97 1.44-3.97 4.08v2.32H7.6V13h2.75v8z"/></svg>`,
      x:  `<svg viewBox="0 0 24 24" class="sh-svg" aria-hidden="true"><path d="M17.5 3h3.1l-6.77 7.74L21.75 21h-5.9l-4.63-6.05L5.93 21H2.83l7.24-8.28L2.5 3h6.05l4.18 5.53zm-1.09 16.1h1.72L7.67 4.8H5.83z"/></svg>`,
      tg: `<svg viewBox="0 0 24 24" class="sh-svg" aria-hidden="true"><path d="M21.9 4.3 18.9 19c-.2 1-.8 1.2-1.6.75l-4.5-3.3-2.2 2.1c-.24.24-.44.44-.9.44l.32-4.6 8.3-7.5c.36-.32-.08-.5-.56-.18L7.5 13.1 3 11.7c-1-.3-1-1 .2-1.45l17.4-6.7c.8-.3 1.5.2 1.3 1z"/></svg>`,
      mail:`<svg viewBox="0 0 24 24" class="sh-svg" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.2-8 5-8-5V6l8 5 8-5z"/></svg>`,
      link:`<svg viewBox="0 0 24 24" class="sh-svg" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l1.4-1.4a3 3 0 0 1 4.2 4.2l-2 2a3 3 0 0 1-4.2 0 1 1 0 0 1 1.4-1.4 1 1 0 0 0 1.4 0l2-2a1 1 0 0 0-1.4-1.4L12 13a1 1 0 0 1-1.4.4zm2.8-2.8a1 1 0 0 1 0 1.4l-1.4 1.4a3 3 0 0 1-4.2-4.2l2-2a3 3 0 0 1 4.2 0 1 1 0 1 1-1.4 1.4 1 1 0 0 0-1.4 0l-2 2a1 1 0 0 0 1.4 1.4l1.4-1.4a1 1 0 0 1 1.4 0z"/></svg>`
    };
    return `<div class="share-block"><b>Compartir este producto</b>
      <div class="share-row">
        <button class="share-btn nativo" type="button" data-compartir="${esc(t)}" data-url="${esc(purl)}" hidden aria-label="Compartir">${sv.link}<span>Compartir</span></button>
        ${b('wa', `https://wa.me/?text=${txt}`, 'WhatsApp', sv.wa)}
        ${b('fb', `https://www.facebook.com/sharer/sharer.php?u=${u}`, 'Facebook', sv.fb)}
        ${b('x',  `https://twitter.com/intent/tweet?text=${txt}`, 'X', sv.x)}
        ${b('tg', `https://t.me/share/url?url=${u}&text=${encodeURIComponent(t)}`, 'Telegram', sv.tg)}
        ${b('mail', `mailto:?subject=${encodeURIComponent(t)}&body=${txt}`, 'Correo', sv.mail)}
        <button class="share-btn copiar" type="button" data-copiar="${esc(purl)}" aria-label="Copiar el enlace del producto">${sv.link}<span>Copiar enlace</span></button>
      </div>
      <small class="share-nota">Para Instagram o TikTok, copia el enlace y pégalo en tu publicación: esas redes no permiten compartir desde una web.</small></div>`;
  }

  /* ===== DISEÑO DE LA TIENDA, ADMINISTRABLE DESDE SENTINEL (2026-08-09) =====
     El dueño elige en SENTINEL → Diseño de tienda cómo se ve la portada, y
     `Publicar_Web.bat` lo lleva a producción por el mismo camino que el
     catálogo: cms_web.json -> data/cms.json -> state.cms.diseno.
     Todo tiene valor por defecto: si el CMS no trae nada, la web se ve como
     hasta hoy. Nunca se rompe por un campo que falte. */
  const DISENO_DEF = { preset:'clasico', hero:'imagen', hero_video_url:'', hero_video_poster:'',
                       columnas:4, carrusel:true, carrusel_auto:true, carrusel_ms:5000,
                       /* Tema: el panel de SENTINEL guarda ya calculadas las variantes
                          legibles (…_fg), para que cambiar de color no rompa el contraste. */
                       paleta:'ezemtech', acento:'#0344cf', acento_fg:'#0344cf', acento_fg_osc:'#8ab4ff',
                       acento2:'#c40656', acento2_fg:'#c9074f', acento2_fg_osc:'#ff9ec1',
                       tipo:'inter', escala:'normal',
                       /* Relleno de los botones: degradado entre los dos colores de
                          marca, o color plano. El ángulo es configurable. */
                       relleno:'degradado', grad_angulo:120 };
  function diseno() {
    const d = (state.cms && state.cms.diseno) || {};
    const out = { ...DISENO_DEF, ...d };
    if (!['imagen','ninguno','video'].includes(out.hero)) out.hero = 'imagen';
    out.columnas = Math.min(6, Math.max(2, parseInt(out.columnas, 10) || 4));
    /* Entre 2 y 20 s. Por debajo de 2 s nadie alcanza a leer un banner y
       además incumpliría WCAG 2.2.2 aunque se pueda pausar. */
    out.carrusel_ms = Math.min(20000, Math.max(2000, parseInt(out.carrusel_ms, 10) || 5000));
    /* Nunca aceptamos un color que no sea un hex válido: un valor suelto en el
       CMS no puede colarse en una hoja de estilo. */
    ['acento','acento_fg','acento_fg_osc','acento2','acento2_fg','acento2_fg_osc'].forEach((k) => {
      if (!/^#[0-9a-f]{6}$/i.test(String(out[k] || ''))) out[k] = DISENO_DEF[k];
    });
    if (!['inter','sistema','serif','redonda'].includes(out.tipo)) out.tipo = 'inter';
    if (!['compacta','normal','grande'].includes(out.escala)) out.escala = 'normal';
    if (!['degradado','solido'].includes(out.relleno)) out.relleno = 'degradado';
    out.grad_angulo = Math.min(360, Math.max(0, parseInt(out.grad_angulo, 10) || 120));
    return out;
  }

  /* Portada: hero de imagen, sin hero, o hero de vídeo. */
  function heroBloque() {
    const d = diseno();
    if (d.hero === 'ninguno') return '';
    const contenido = `<div class="hero-inner"><div class="hero-content"><p class="eyebrow"><em>Tecnología.</em> Soporte y soluciones</p><h1>Soluciones<br><span>sin límites</span></h1><p>Venta de equipos, accesorios y componentes con el mejor <b>soporte técnico remoto</b> y visitas técnicas a domicilio.</p><div class="hero-actions"><a class="btn" data-route href="/productos">${icon('cart', 'sm')} Comprar ahora</a><a class="btn light pink-outline" data-route href="/calendario">${icon('tool', 'sm')} Solicitar servicio</a></div><div class="hero-trust"><span>${icon('shield', 'sm')} Garantía</span><span>${icon('package', 'sm')} Envíos rápidos</span><span>${icon('user', 'sm')} Soporte experto</span><span>${icon('lock', 'sm')} Atención segura</span></div></div><aside class="hero-support-card"><h3>¿Necesitas ayuda ahora?</h3><p>Soporte remoto inmediato</p><ul><li>Conexión segura</li><li>Diagnóstico rápido</li><li>Solución efectiva</li></ul><a class="btn pink block" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} Conectarme ahora</a><small>Atención inmediata por WhatsApp</small></aside></div>`;
    if (d.hero === 'video' && d.hero_video_url) {
      /* Vídeo de fondo: SIEMPRE mudo (autoplay con sonido lo bloquean los
         navegadores y es hostil), con póster para la primera pintura, y con
         botón de pausa visible — WCAG 2.2.2 lo exige para cualquier
         movimiento automático de más de 5 segundos. Si el visitante pidió
         menos animación en su sistema, el vídeo no se reproduce: se queda el
         póster. */
      const poster = d.hero_video_poster ? ` poster="${esc(safeUrl(d.hero_video_poster, '/images/lab-1.jpg'))}"` : '';
      return `<section class="hero reference-hero hero-video"><div class="hero-media"><video class="hero-vid" ${poster} muted playsinline loop preload="metadata" aria-hidden="true" data-hero-video><source src="${esc(safeUrl(d.hero_video_url, ''))}"></video><button type="button" class="hero-vid-toggle" data-hero-toggle aria-label="Pausar el vídeo de portada">❚❚</button></div>${contenido}</section>`;
    }
    return `<section class="hero reference-hero">${HERO_MEDIA_IMG}</div>${contenido}</section>`;
  }
  const HERO_MEDIA_IMG = `<div class="hero-media hero-rotate" role="img" aria-label="Soluciones tecnológicas EZEMTECH"><i class="hs" style="background-image:url('/images/lab-1.jpg')"></i><i class="hs" style="background-image:url('/images/lab-2.jpg')"></i><i class="hs" style="background-image:url('/images/lab-3.jpg')"></i>`;

  /* CONVERSIÓN 2026-08-09 — cero resultados era un callejón sin salida: mandaba
     a /ayuda y tiraba a la basura el término buscado, que es demanda declarada
     y gratis. Ahora ese término viaja a WhatsApp, el canal donde el equipo cierra. */
  function busquedaSinResultados(term) {
    const limpio = String(term || '').trim();
    if (!limpio) return emptyState('search', 'No encontramos productos', 'Prueba con otra búsqueda o explora el catálogo completo.', '/productos', 'Ver catálogo');
    const texto = `Hola EZEMTECH, busqué "${limpio}" en la web y no aparece. ¿Lo consiguen?`;
    const wa = `https://wa.me/${encodeURIComponent(state.config.whatsapp)}?text=${encodeURIComponent(texto)}`;
    return `<div class="empty-state"><div><div class="empty-icon">${icon('search', 'lg')}</div>
      <h2>No tenemos «${esc(limpio)}» publicado</h2>
      <p>Trabajamos con más proveedores de los que caben en la web. Pregúntanos y te decimos si lo conseguimos y a qué precio.</p>
      <div class="empty-acciones">
        <a class="btn pink" href="${esc(wa)}" target="_blank" rel="noopener">${icon('whatsapp', 'sm')} Preguntar por «${esc(limpio)}»</a>
        <a class="btn light" data-route href="/productos">Ver todo el catálogo</a>
      </div></div></div>`;
  }

  /* Cotización por WhatsApp desde la ficha, con el contexto que el equipo necesita
     para responder "confirmado" en vez de "déjame revisar": producto, color,
     cantidad y el enlace de la ficha. */
  function cotizarWhatsApp(product) {
    const purl = `https://ezemtech.com/producto?id=${encodeURIComponent(product.id)}`;
    const texto = `Hola EZEMTECH, quiero cotizar:\n• ${product.title || ''}\n${purl}\n\nCantidad: 1`;
    return `https://wa.me/${encodeURIComponent(state.config.whatsapp)}?text=${encodeURIComponent(texto)}`;
  }

  /* ===== SIN MANEJADORES EN LÍNEA (2026-08-09) =============================
     Había 14 atributos `onerror="..."` en las plantillas. Cada uno es un script
     en línea: obligan a mantener 'unsafe-inline' en la CSP y son la vía por la
     que un XSS se ejecuta pese a la política. Se sustituyen por atributos de
     datos (`data-fallback`, `data-onerr`) y UN listener delegado en fase de
     captura — los eventos `error` de <img> no burbujean, por eso `true`. */
  document.addEventListener('error', (event) => {
    const el = event.target;
    if (!el || el.tagName !== 'IMG') return;
    const alt = el.getAttribute('data-fallback');
    if (alt && el.getAttribute('src') !== alt) { el.removeAttribute('data-fallback'); el.src = alt; return; }
    const modo = el.getAttribute('data-onerr');
    if (modo === 'remove') el.remove();
    else if (modo === 'hide') el.style.display = 'none';
  }, true);

  /* ===== CLICKWRAP (2026-08-09) ===========================================
     Hasta hoy los Terminos solo se enlazaban desde el pie: browsewrap puro.
     En New Jersey eso no vincula al consumidor - Hoffman v. Supplements Togo
     Mgmt., 419 N.J. Super. 596 (App. Div. 2011); linea federal Specht v.
     Netscape, 306 F.3d 17 (2d Cir. 2002) y Nguyen v. Barnes & Noble, 763 F.3d
     1171 (9th Cir. 2014). Sin esto, la limitacion de responsabilidad, el
     limite al monto pagado y el foro en NJ que YA estan escritos en /terminos
     son papel mojado. La casilla va SIN marcar y bloquea el envio. */
  const TERMS_VERSION = '2026-08-09';
  function aceptaLegal(id) {
    return `<label class="legal-accept" for="${id}"><input type="checkbox" id="${id}" name="acepta" required><span>He leído y acepto los <a data-route href="/terminos">Términos y Condiciones</a> y la <a data-route href="/privacidad">Política de Privacidad</a>, y confirmo que soy mayor de 18 años.</span></label>`;
  }
  function legalOk(form) {
    const box = form && form.querySelector('input[name="acepta"]');
    if (box && !box.checked) {
      notify('Para continuar, acepta los Términos y la Política de Privacidad.');
      try { box.focus(); } catch (e) {}
      return false;
    }
    return true;
  }

  /* ===== VERACIDAD DE DISPONIBILIDAD Y PLAZOS (16 CFR 435.2 · N.J.A.C. 13:45A-9.2)
     Antes se cableaba "Disponible", "En stock · Listo para envío" y "Entrega
     estimada: 1–3 días" en TODA ficha, sin consultar inventario. Ahora sólo se
     afirma lo que el ERP confirma; si no hay dato, no se afirma nada. */
  function stockNum(product) {
    const raw = [product.stock, product.stock_quantity, product.qty, product.quantity, product.existencia].find((v) => v !== undefined && v !== null && v !== '');
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  }
  function stockBadge(product) {
    const q = stockNum(product);
    if (q === null) return `<span class="avail-dot avail-ask">Consultar disponibilidad</span>`;
    if (q > 0) return `<span class="avail-dot">Disponible</span>`;
    return `<span class="avail-dot avail-out">Bajo pedido</span>`;
  }
  function stockLine(product) {
    const q = stockNum(product);
    if (q === null) return `<div class="instock-line muted">${icon('info', 'sm')} Confirmamos disponibilidad y plazo de entrega antes de cerrar tu pedido.</div>`;
    if (q > 0) return `<div class="instock-line">${icon('check', 'sm')} Disponible en tienda · Confirmamos el plazo de envío al cerrar el pedido</div>`;
    return `<div class="instock-line muted">${icon('info', 'sm')} Bajo pedido · Te confirmamos el plazo antes de cobrar nada</div>`;
  }
  /* Magnuson-Moss 15 U.S.C. §2302 + 16 CFR §702.3: la garantía debe estar
     disponible ANTES de la venta. El ERP manda warranty_days, pero el dato
     viene sucio en algunos productos ("15 DIAS", "5 dias"), así que se extrae
     el número y, si no hay número, no se afirma nada. */
  function garantiaTexto(product) {
    const m = String(product.warranty_days === undefined || product.warranty_days === null ? '' : product.warranty_days).match(/\d+/);
    if (!m) return '';
    const d = parseInt(m[0], 10);
    if (!d) return '';
    if (d % 365 === 0) return `${d / 365} año${d / 365 > 1 ? 's' : ''} de garantía`;
    if (d % 30 === 0 && d >= 30) return `${d / 30} meses de garantía`;
    return `${d} días de garantía`;
  }
  /* FTC Endorsement Guides 16 CFR §255.5: divulgación clara y ADYACENTE al enlace. */
  function afiliadoAviso(product) {
    if (!/amazon\./i.test(String(product.link || ''))) return '';
    return `<p class="afiliado-aviso">Enlace de afiliado: si compras en Amazon a través de este botón, EZEMTECH LLC puede recibir una comisión <b>sin costo adicional para ti</b>. Como Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.</p>`;
  }
  function productColorSelector(product) {
    const colors = productColors(product);
    if (!colors.length) return '';
    return `<div class="color-field"><label>Selecciona un color</label><input type="hidden" id="product-color" value="${esc(colors[0])}"><div class="color-swatches" role="radiogroup">${colors.map((color, i) => `<button type="button" class="color-swatch${i === 0 ? ' active' : ''}" role="radio" aria-checked="${i === 0 ? 'true' : 'false'}" data-color-pick="${esc(color)}"><span class="color-dot" style="background:${colorHex(color)}"></span><b>${esc(color)}</b></button>`).join('')}</div></div>`;
  }
  function productGalleryMarkup(product) {
    const images = productImages(product);
    if (!images.length) return `<div class="gallery-main">${imageMarkup(product)}</div>`;
    return `<div class="gallery-main"><img id="product-gallery-main" src="${esc(images[0])}" alt="${esc(product.title)}" loading="eager" data-onerr="remove"></div>${images.length > 1 ? `<div class="gallery-thumbs" aria-label="Más imágenes de ${esc(product.title)}">${images.map((source, index) => `<button class="gallery-thumb ${index === 0 ? 'active' : ''}" type="button" data-gallery-src="${esc(source)}" aria-label="Ver imagen ${index + 1} de ${images.length}"><img src="${esc(source)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}`;
  }
  function productCard(product, index = 0) {
    const favorites = getFavorites();
    const favorite = favorites.includes(product.id);
    const price = money(product.price);
    const priceLabel = price === 'Consultar' ? 'Disponible por consulta' : price;
    /* FLUIDO-PRO v14: precio anterior tachado + % de descuento — SOLO si el dato existe (nada simulado) */
    const hasOff = Number(product.old_price) > Number(product.price) && Number(product.price) > 0;
    const offPct = hasOff ? Math.round((1 - Number(product.price) / Number(product.old_price)) * 100) : 0;
    /* data-images (2026-07-15): lista de fotos del producto para la rotación automática */
    const rotation = productImages(product);
    const rotationAttr = rotation.length > 1 ? ` data-images="${esc(JSON.stringify(rotation))}" data-idx="0"` : '';
    return `<article class="product-card">
      <span class="discount${hasOff || isPromo(product) ? ' off' : ''}">${hasOff ? `-${offPct}%` : (isPromo(product) ? 'PROMO' : (product.price ? 'Disponible' : 'Consulta'))}</span>
      <button class="fav ${favorite ? 'selected' : ''}" data-favorite="${esc(product.id)}" aria-label="${favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}">${icon('heart', 'sm')}</button>
      <a class="product-image" data-route href="/producto?id=${encodeURIComponent(product.id)}" aria-label="Ver ${esc(product.title)}"${rotationAttr}>${imageMarkup(product)}</a>
      <h3>${esc(product.title)}</h3>
      <div class="product-meta">${esc(product.description || 'Producto disponible mediante nuestro catálogo.')}</div>
      <div class="product-rating"><span class="muted">Atención EZEMTECH</span></div>
      <div class="product-price">${priceLabel}${hasOff ? `<del>${money(product.old_price)}</del>` : ''}</div>
      <div class="product-actions"><button class="btn light add2" type="button" data-add="${esc(product.id)}" aria-label="Agregar ${esc(product.title)} al carrito">${icon('cart', 'sm')} Añadir al carrito</button><button class="btn buy-now" type="button" data-buy-now="${esc(product.id)}" aria-label="Comprar ${esc(product.title)} ahora">Comprar ahora</button></div>
    </article>`;
  }
  /* FLUIDO-PRO (2026-07-16): arte/icono por servicio. Los servicios del ERP llegan
     con icon:'tool' fijo, así que el TÍTULO decide el arte (imagen SVG de marca). */
  /* v26 (2026-07-16): CANAL por servicio — categorización CONFIRMADA por el dueño.
     REMOTO: soporte remoto, virus/malware. AMBOS: diagnóstico, impresoras,
     sistema operativo/Windows, recuperación de archivos, soporte a negocios.
     VISITA: todo lo físico (RAM, batería, pantalla, SSD, limpieza, redes,
     mantenimiento, visita técnica). Si el ERP manda service.channel, manda él. */
  function serviceChannel(service) {
    if (service.channel === 'remoto' || service.channel === 'visita' || service.channel === 'ambos') return service.channel;
    const key = slug(`${service.id} ${service.title}`);
    if (/soporte-remoto|virus|malware/.test(key)) return 'remoto';
    if (/diagnostico|impresora|sistema-operativo|windows|recuperacion|negocio/.test(key)) return 'ambos';
    return 'visita';
  }
  function serviceIconName(service) {
    /* El valor se usa como NOMBRE DE ARCHIVO en <img src="/images/services/NN.jpg">.
       Se limita a caracteres seguros (no puede romper el atributo ni la ruta). */
    if (service.icon && service.icon !== 'tool') return String(service.icon).replace(/[^a-z0-9_-]/gi, '');
    const key = slug(`${service.id} ${service.title} ${service.description || ''}`);
    if (/virus|malware|antivir|segur/.test(key)) return 'shield';
    if (/red|wifi|internet|router/.test(key)) return 'wifi';
    if (/impres|printer|escan|scanner/.test(key)) return 'printer';
    if (/visita|domicilio|onsite|hogar/.test(key)) return 'map';
    if (/negocio|empresa|oficina|comercial/.test(key)) return 'briefcase';
    if (/remoto|windows|software|sistema|formateo|respaldo|datos|optimiz/.test(key)) return 'monitor';
    return 'tool';
  }
  function serviceIcon(service) { return icon(serviceIconName(service), 'lg'); }
  /* ===== Características y opciones por servicio (migración 19, 2026-07-18) =====
     El ERP manda services.features como TEXTO PLANO, una entrada por línea:
       "Incluye respaldo de datos"            -> característica (lista con ✓)
       "Opción: Sistema | Windows 11 | Linux" -> grupo de opciones elegibles
     Un solo parser para el catálogo del ERP y el estático (catalog.json). */
  function parseServiceFeatures(service) {
    const feats = []; const opts = [];
    String(service && service.features || '').split(/\r?\n/).forEach((line) => {
      const clean = line.trim();
      if (!clean) return;
      const match = clean.match(/^opci[oó]n\s*:\s*(.+)$/i);
      if (match) {
        const parts = match[1].split('|').map((part) => part.trim()).filter(Boolean);
        if (parts.length >= 2) { opts.push({ name: parts[0], values: parts.slice(1) }); return; }
      }
      feats.push(clean.replace(/^[-•*]\s*/, ''));
    });
    return { feats, opts };
  }
  function serviceFeatureList(feats, limit) {
    if (!feats.length) return '';
    return `<ul class="svc-feats">${feats.slice(0, limit || feats.length).map((feat) => `<li>${icon('check', 'sm')} ${esc(feat)}</li>`).join('')}</ul>`;
  }
  function serviceOptionsMarkup(opts) {
    if (!opts.length) return '';
    return `<div class="svc-opts" id="svc-opts"><h3>${'Elige tus opciones'}</h3>${opts.map((group) => `<div class="opt-group" data-opt-name="${esc(group.name)}"><b>${esc(group.name)}</b><div class="opt-values">${group.values.map((value) => `<button class="opt-chip" type="button" data-opt-group="${esc(group.name)}" data-opt-value="${esc(value)}">${esc(value)}</button>`).join('')}</div></div>`).join('')}<p class="muted" style="font-size:12px;margin:6px 0 0">Tu selección viaja con la solicitud para preparar el servicio.</p></div>`;
  }
  /* Tarjeta de servicio con IMAGEN que vende (SVG de marca, costo cero) + texto corto */
  function serviceCard(service) {
    const artName = serviceIconName(service);
    const { feats } = parseServiceFeatures(service);
    return `<article class="service-card has-art"><div class="service-art"><img src="/images/services/${artName}.jpg" alt="${esc(service.title)}" loading="lazy" data-fallback="/images/services/${artName}.svg"><div class="service-icon">${serviceIcon(service)}</div></div><div class="service-body"><h3>${esc(service.title)}</h3>${Number(service.price) > 0 ? `<div class="service-price">${money(service.price)}</div>` : ''}<p>${esc(String(service.description || 'Servicio profesional EZEMTECH.').slice(0, 96))}</p>${serviceFeatureList(feats, 2)}<a class="text-link" data-route href="/servicio?id=${encodeURIComponent(service.id)}">Ver servicio ${icon('arrow', 'sm')}</a></div></article>`;
  }
  /* FLUIDO-PRO (2026-07-16): tarjetas destacadas de los dos canales de servicio.
     Rutas reales existentes: /soporte-remoto y /calendario (bookingView). */
  /* Portada móvil = catálogo + servicios, dentro de UN SOLO <main> para no
     romper la estructura de regiones (WCAG 1.3.1) ni el destino del enlace
     "Saltar al contenido". */
  function movilHomeView() {
    const lista = productListView();
    const i = lista.indexOf('>');
    if (i < 0) return lista;
    /* Se inyecta justo detrás de la etiqueta <main ...> real, sea cual sea su
       clase (hoy "page shop-page"), para no depender de una cadena literal. */
    return lista.slice(0, i + 1) + `<div class="movil-servicios">${svcDuo()}</div>` + lista.slice(i + 1);
  }
  function svcDuo() {
    return `<section class="section svc-duo"><div class="section-heading centered"><div><h2>Dos formas de ayudarte</h2><p>Elige el canal que mejor se adapte a tu situación. Mismo equipo experto.</p></div></div><div class="svc-duo-grid"><article class="svc-duo-card remote"><img class="svc-duo-art" src="/images/services/monitor.jpg" alt="Soporte remoto EZEMTECH" loading="lazy" data-fallback="/images/services/monitor.svg"><div class="svc-duo-icon">${icon('monitor', 'lg')}</div><h3>Soporte remoto</h3><p>Nos conectamos a tu equipo de forma segura y resolvemos sin que salgas de casa.</p><ul><li>${icon('check', 'sm')} Conexión cifrada y supervisada</li><li>${icon('check', 'sm')} Diagnóstico en minutos</li><li>${icon('check', 'sm')} Ideal para software, virus y configuración</li></ul><a class="btn block" data-route href="/soporte-remoto">${icon('monitor', 'sm')} Iniciar soporte remoto</a></article><article class="svc-duo-card visit"><img class="svc-duo-art" src="/images/services/map.jpg" alt="Visita técnica EZEMTECH" loading="lazy" data-fallback="/images/services/map.svg"><div class="svc-duo-icon">${icon('map', 'lg')}</div><h3>Visita técnica</h3><p>Un técnico profesional llega a tu hogar, oficina o negocio en New Jersey.</p><ul><li>${icon('check', 'sm')} Agenda con fecha y horario</li><li>${icon('check', 'sm')} Hardware, redes e instalaciones</li><li>${icon('check', 'sm')} Servicio para hogares y empresas</li></ul><a class="btn pink block" data-route href="/calendario">${icon('calendar', 'sm')} Agendar visita técnica</a></article></div></section>`;
  }
  function emptyState(iconName, title, text, route = '/', button = 'Volver al inicio') {
    return `<div class="empty-state"><div><div class="empty-icon">${icon(iconName, 'lg')}</div><h2>${esc(title)}</h2><p>${esc(text)}</p><a class="btn" data-route href="${route}">${esc(button)}</a></div></div>`;
  }
  function loadingGrid() { return `<div class="product-grid">${Array.from({ length: 4 }, () => '<div class="skeleton" style="height:330px"></div>').join('')}</div>`; }
  function breadcrumbs(items) { return `<div class="breadcrumbs">${items.map((item, index) => index === items.length - 1 ? `<span>${esc(item.label)}</span>` : `<button data-route data-route-path="${esc(item.path)}">${esc(item.label)}</button>${icon('chevron', 'sm')}`).join('')}</div>`; }

  function desktopHeader(path) {
    const group = activeGroup(path);
    const cartItems = cartCount();
    return `<header class="desktop-header">
      <div class="utility"><div class="utility-inner"><div class="utility-list"><span>📍 New Jersey, USA</span><span>◷ Lun–Vie: 9:00 AM – 7:00 PM · Sáb: 10:00 AM – 4:00 PM</span><span>${icon('tool', 'sm')} Soporte técnico profesional para hogares y empresas</span></div></div></div>
      <div class="app-header"><div class="head-main"><a class="brand" data-route href="/" aria-label="Inicio EZEMTECH"><img src="/images/logo.png" alt="EZEMTECH"></a>
        <form class="search-form" data-search-form><label class="sr-only" for="desktop-search">Buscar en EZEMTECH</label><input id="desktop-search" name="q" type="search" placeholder="Buscar productos, marcas y más..." value="${esc(query().get('q') || '')}"><label class="sr-only" for="desktop-cat">Categoría</label><select id="desktop-cat" name="categoria"><option value="">Todas las categorías</option>${categories.map(([slug, , label]) => `<option value="${esc(slug)}"${query().get('categoria') === slug ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select><button aria-label="Buscar">${icon('search', 'sm')}</button></form>
        <div class="header-actions">
          
          <button class="header-action icon-only" type="button" data-theme-toggle aria-label="Tema claro u oscuro">${themeIcon()}</button>
          <button class="header-action icon-only" type="button" data-lang-toggle aria-label="Idioma"><span class="flag">${langFlag()}</span></button>
          <a class="header-action" data-route href="/favoritos">${icon('heart')}<span>Favoritos<small>Guardados</small></span></a>
          <a class="header-action" data-route href="/cuenta">${icon('user')}<span>Mi cuenta<small>Área del cliente</small></span></a>
          <a class="header-action" data-route href="/carrito">${icon('cart')}<b class="cart-count">${cartItems}</b><span>Carrito<small>${cartItems ? `${cartItems} artículo${cartItems === 1 ? '' : 's'}` : 'Vacío'}</small></span></a>
        </div></div><nav class="primary-nav"><div class="primary-nav-inner">
          <a class="all-categories ${group === 'catalog' ? 'active' : ''}" data-route href="/productos">${icon('menu', 'sm')} Todos los productos</a><a data-route href="/productos?categoria=computadoras">Computadoras</a><a data-route href="/productos?categoria=laptops">Laptops</a><a data-route href="/productos?categoria=gaming">Gaming</a><a data-route href="/productos?categoria=componentes">Componentes</a><a data-route href="/productos?categoria=impresoras">Impresoras</a><a data-route href="/productos?categoria=redes">Redes</a><a data-route href="/productos?categoria=accesorios">Accesorios</a><a class="nav-offer" data-route href="/ofertas">Destacados</a>
        </div></nav></div></header>`;
  }
  function mobileHeader() {
    const count = cartCount();
    return `<header class="mobile-header"><div class="mobile-top"><div class="top-tools"><button type="button" class="tt-btn" data-theme-toggle aria-label="Tema">${themeIcon()}</button><button type="button" class="tt-btn" data-lang-toggle aria-label="Idioma"><span class="flag">${langFlag()}</span></button></div><a class="brand" data-route href="/" aria-label="Inicio EZEMTECH"><img src="/images/logo.png" alt="EZEMTECH"></a><a class="mobile-cart" data-route href="/carrito" aria-label="Abrir carrito">${icon('cart')}<span>Carrito</span><b class="cart-count">${count}</b></a></div><form class="mobile-search" data-search-form><label class="sr-only" for="mobile-search">Buscar</label><input id="mobile-search" name="q" type="search" value="${esc(query().get('q') || '')}" placeholder="Buscar productos, marcas y más..."><button aria-label="Buscar">${icon('search', 'sm')}</button><button type="button" class="search-cats" data-cats-toggle aria-label="Categorías de la tienda">${icon('menu', 'sm')}</button><div class="cats-drop" id="cats-drop" hidden>${categories.map(([id, , title]) => `<a data-route href="/productos?categoria=${encodeURIComponent(id)}"><img src="/images/categories/${id}.jpg" alt="" loading="lazy" data-onerr="remove"><b>${title}</b></a>`).join('')}<a class="all" data-route href="/productos"><b>Ver todos los productos ›</b></a></div></form></header>`;
  }
  function bottomNav(path) {
    const group = activeGroup(path);
    const item = (route, label, iconName, active) => `<button class="${active ? 'active' : ''}" data-route data-route-path="${route}">${icon(iconName)}<span>${label}</span></button>`;
    /* MOVIL-PRO v18 (2026-07-16, pedido del dueño): barra baja = Tienda,
       Soporte remoto, Visitas técnicas y Mi cuenta (Favoritos vive en Mi cuenta). */
    /* MOVIL-PRO v20: 4 pestañas (sin Inicio; la marca/Tienda cumplen ese rol). */
    return `<nav class="bottom-nav nav4" aria-label="Navegación principal">${item('/productos', 'Tienda', 'cart', group === 'catalog' || group === 'home')}${item('/soporte-remoto', 'Servicio remoto', 'monitor', path === '/soporte-remoto')}${item('/calendario', 'Visita técnica', 'map', path === '/calendario')}${item('/cuenta', 'Mi cuenta', 'user', group === 'account')}</nav>`;
  }
  /* PWA fuera de la vista del cliente (2026-07-15, regla del dueño): nunca
     mostrar "Instalar". installBanner() devolvía '' pero se seguía invocando en
     cada render, e installFloat() contradecía la regla pintando un botón
     flotante "Instalar" que en móvil competía en píxeles con el de WhatsApp —
     que es el canal que factura. Ambos eliminados. El navegador sigue ofreciendo
     la instalación de la PWA por su cuenta cuando corresponde. */
  function whatsappButton() { return `<a class="wa-float" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener" aria-label="Escribir a EZEMTECH por WhatsApp">${icon('phone', 'lg')}</a>`; }

  /* FLUIDO-PRO v14 (2026-07-16): franja de promos estilo marketplace — 3 accesos que venden */
  function promoStrip() {
    return `<section class="section promo-strip"><a class="promo-card blue" data-route href="/ofertas"><div class="promo-ic">${icon('star', 'lg')}</div><div class="promo-tx"><b>Ofertas de tecnología</b><span>Equipos y accesorios al mejor precio</span></div>${icon('arrow', 'sm')}</a><a class="promo-card violet" data-route href="/soporte-remoto"><div class="promo-ic">${icon('monitor', 'lg')}</div><div class="promo-tx"><b>Soporte remoto HOY</b><span>Te atendemos sin salir de casa</span></div>${icon('arrow', 'sm')}</a><a class="promo-card pink" data-route href="/calendario"><div class="promo-ic">${icon('map', 'lg')}</div><div class="promo-tx"><b>Visita técnica en NJ</b><span>Agenda fecha y hora en 1 minuto</span></div>${icon('arrow', 'sm')}</a></section>`;
  }
  function motionGallery() {
    if (!state.loaded) return '<section class="section tech-gallery tech-gallery-loading" aria-hidden="true"><div class="skeleton"></div></section>';
    const products = promoFirst(state.products).filter((product) => productImages(product).length).slice(0, 5);
    if (products.length < 3) return '';
    const tiles = products.map((product, index) => {
      const image = productImages(product)[0];
      return `<a class="tech-tile tech-tile-${index + 1}${index === 0 ? ' is-focus' : ''}" data-route href="/producto?id=${encodeURIComponent(product.id)}" aria-label="Ver ${esc(product.title)}"><img src="${esc(image)}" alt="${esc(product.title)}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async"><span class="tech-tile-shade"></span><span class="tech-tile-copy"><small>${index === 0 ? 'Selección EZEMTECH' : 'Tecnología disponible'}</small><b>${esc(product.title)}</b><em>${money(product.price)}</em></span></a>`;
    }).join('');
    return `<section class="section tech-gallery" aria-labelledby="tech-gallery-title"><div class="section-heading tech-gallery-head"><div><p class="eyebrow">Explora en movimiento</p><h2 id="tech-gallery-title">Galería tecnológica</h2><p>Una selección visual de equipos y accesorios disponibles.</p></div><a class="text-link" data-route href="/productos">Explorar catálogo ${icon('arrow', 'sm')}</a></div><div class="tech-mosaic">${tiles}</div><div class="gallery-swipe-hint" aria-hidden="true">Desliza para descubrir más ${icon('arrow', 'sm')}</div></section>`;
  }
  function homeView() {
    /* FLUIDO-PRO (2026-07-16): la portada muestra los productos como CARRUSEL con
       scroll-snap y flechas (estilo marketplace); en móvil se desliza con el dedo. */
    const productSection = state.loaded ? (state.products.length ? `<div class="carr-x"><button class="carr-nav prev" type="button" data-carr="-1" aria-label="Anterior">${icon('chevron', 'sm')}</button><div class="carr-track product-grid home-product-grid">${promoFirst(state.products).slice(0, 12).map(productCard).join('')}</div><button class="carr-nav next" type="button" data-carr="1" aria-label="Siguiente">${icon('chevron', 'sm')}</button></div>` : emptyState('package', 'Catálogo en actualización', 'Estamos preparando los productos disponibles.')) : loadingGrid();
    const services = state.services.slice(0, 6);
    return `<main class="reference-home">${heroBloque()}${carruselCMS()}
      <div class="page reference-page">${promoStrip()}${motionGallery()}<section class="section home-offers"><div class="section-heading centered"><div><h2>Ofertas destacadas</h2><p>Productos y ofertas disponibles en nuestra tienda.</p></div><a class="text-link" data-route href="/productos">Ver todas las ofertas ${icon('arrow', 'sm')}</a></div>${productSection}</section>
      <section class="section home-category-section"><div class="section-heading"><div><h2>Compra por categoría</h2></div><a class="text-link" data-route href="/categorias">Ver todas ${icon('arrow', 'sm')}</a></div><div class="category-grid">${categories.map(([id, emoji, title]) => `<a class="category-card" data-route href="/productos?categoria=${encodeURIComponent(id)}"><div class="category-icon cat-photo"><span>${emoji}</span><img src="/images/categories/${id}.jpg" alt="${title}" loading="lazy" data-onerr="remove"></div><b>${title}</b><span>Ver productos</span></a>`).join('')}</div></section>
      <section class="section home-split"><article class="trust-panel"><h2>¿Por qué elegir EZEMTECH?</h2><div class="trust-points"><span>${icon('tool', 'sm')} Experiencia</span><span>${icon('shield', 'sm')} Garantía total</span><span>${icon('monitor', 'sm')} Soporte remoto y a domicilio</span><span>${icon('user', 'sm')} Atención en español e inglés</span></div><div class="trust-stats"><div><b>NJ</b><span>Servicio técnico en New Jersey</span></div><div><b>Lun–Sáb</b><span>Lun–Vie 9:00–19:00 · Sáb 10:00–16:00</span></div><div><b>30 días</b><span>Devoluciones según nuestra política</span></div><div><b>WhatsApp</b><span>Respuesta directa con una persona</span></div></div></article><article class="booking-panel"><div><h2>Agenda tu servicio técnico</h2><p>Visitas técnicas o soporte remoto.</p><div class="booking-types"><span>${icon('monitor', 'sm')} Soporte remoto</span><span>${icon('map', 'sm')} Visita técnica</span></div><div class="booking-preview"><span>${icon('calendar', 'sm')} Selecciona fecha y hora</span><a class="btn pink small" data-route href="/calendario">Agendar ahora</a></div></div><div class="booking-photo" role="img" aria-label="Técnico EZEMTECH"></div></article></section>
      <section class="section assurance-bar"><span>${icon('package', 'sm')}<b>Envíos coordinados</b><small>En New Jersey</small></span><span>${icon('arrow', 'sm')}<b>Atención clara</b><small>Antes de confirmar</small></span><span>${icon('lock', 'sm')}<b>Datos protegidos</b><small>Solo información necesaria</small></span><span>${icon('shield', 'sm')}<b>Garantía informada</b><small>Según producto o servicio</small></span><span>${icon('user', 'sm')}<b>Soporte continuo</b><small>Siempre disponible</small></span></section>
      <section class="section brands-section"><div class="section-heading"><div><h2>Marcas que trabajamos</h2></div></div><div class="brand-row"><b>HP</b><b>DELL</b><b>Lenovo</b><b>ASUS</b><b>msi</b><b>intel</b><b>AMD</b><b>SAMSUNG</b><b>Canon</b></div></section>
      <section class="section resources-section"><div class="section-heading"><div><h2>Conocimiento que te ayuda</h2></div><a class="text-link" data-route href="/recursos">Ver todos los artículos ${icon('arrow', 'sm')}</a></div><div class="resource-grid">${ARTICLES.slice(0, 3).map((a) => `<a data-route href="/recurso?id=${a.slug}"><img src="${a.img}" alt="${esc(a.title)}" loading="lazy"><span>${a.cat}</span><h3>${a.title}</h3><b>Leer más →</b></a>`).join('')}</div></section>
      <section class="section home-services"><div class="section-heading centered"><div><h2>Servicios técnicos</h2><p>Soluciones profesionales para hogares y empresas.</p></div><a class="text-link" data-route href="/servicios">Ver todos los servicios ${icon('arrow', 'sm')}</a></div><div class="services-ribbon">${services.map((service) => `<a class="ribbon-service" data-route href="/servicio?id=${encodeURIComponent(service.id)}"><img class="ribbon-art" src="/images/services/${serviceIconName(service)}.jpg" alt="" loading="lazy" data-fallback="/images/services/${serviceIconName(service)}.svg"><span>${serviceIcon(service)}</span><b>${esc(service.title)}</b><small>${esc((service.description || 'Servicio profesional').slice(0, 42))}</small></a>`).join('')}<a class="btn light small" data-route href="/servicios">Ver todos<br>los servicios</a></div></section></div></main>`;
  }

  function socialLinks() {
    const c = state.config;
    const fb = `<svg viewBox="0 0 24 24" class="soc-svg"><path fill="#fff" d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.5-1.5H16.7V3.6c-.28-.04-1.25-.12-2.38-.12-2.36 0-3.97 1.44-3.97 4.08v2.32H7.6V13h2.75v8z"/></svg>`;
    const ig = `<svg viewBox="0 0 24 24" class="soc-svg"><path fill="#fff" d="M12 8.1a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8zm0 6.4a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zM16 6.9a.92.92 0 1 0 0 1.84.92.92 0 0 0 0-1.84zM19.3 8.7c-.03-.7-.15-1.2-.3-1.6a3 3 0 0 0-.75-1.13 3 3 0 0 0-1.13-.75c-.4-.15-.9-.27-1.6-.3C14.8 4.9 14.6 4.9 12 4.9s-2.8 0-3.5.03c-.7.03-1.2.15-1.6.3-.43.17-.78.4-1.13.75-.35.35-.58.7-.75 1.13-.15.4-.27.9-.3 1.6C4.9 9.4 4.9 9.6 4.9 12s0 2.6.03 3.3c.03.7.15 1.2.3 1.6.17.43.4.78.75 1.13.35.35.7.58 1.13.75.4.15.9.27 1.6.3.7.03.9.03 3.5.03s2.8 0 3.5-.03c.7-.03 1.2-.15 1.6-.3.43-.17.78-.4 1.13-.75.35-.35.58-.7.75-1.13.15-.4.27-.9.3-1.6.03-.7.03-.9.03-3.3s0-2.6-.03-3.3zm-1.44 6.5c-.03.65-.14 1-.23 1.23-.24.62-.73 1.1-1.35 1.35-.24.09-.58.2-1.23.23-.7.03-.9.04-3.05.04s-2.35-.01-3.05-.04c-.65-.03-1-.14-1.23-.23a2.24 2.24 0 0 1-1.35-1.35c-.09-.24-.2-.58-.23-1.23-.03-.7-.04-.9-.04-3.05s.01-2.35.04-3.05c.03-.65.14-1 .23-1.23.24-.62.73-1.11 1.35-1.35.24-.09.58-.2 1.23-.23.7-.03.9-.04 3.05-.04s2.35.01 3.05.04c.65.03 1 .14 1.23.23.62.24 1.11.73 1.35 1.35.09.24.2.58.23 1.23.03.7.04.9.04 3.05s-.01 2.35-.04 3.05z"/></svg>`;
    const tk = `<svg viewBox="0 0 24 24" class="soc-svg"><path fill="#fff" d="M16.6 5.8c-.9-.6-1.5-1.5-1.7-2.6h-2.6v10.9c0 1.3-1 2.3-2.3 2.3a2.3 2.3 0 0 1-2.3-2.3 2.3 2.3 0 0 1 3-2.2V9.3a4.9 4.9 0 0 0-.68-.05 4.85 4.85 0 1 0 4.85 4.85V8.7c.97.7 2.16 1.1 3.45 1.1V7.3c-.7 0-1.35-.2-1.9-.55z"/></svg>`;
    /* FIX 2026-08-02: solo se publican las redes con URL real (http/https). Las que aun
       no existen (placeholder '#' o vacio) NO se muestran, para evitar enlaces rotos.
       WhatsApp es un enlace real y siempre se muestra. No se inventan URLs. */
    const realUrl = (u) => { const s = String(u || '').trim(); return /^https?:\/\//i.test(s) ? s : ''; };
    const soc = (cls, url, svg, label) => realUrl(url) ? `<a class="soc ${cls}" href="${esc(realUrl(url))}" target="_blank" rel="noopener" aria-label="${label}">${svg}<span>${label}</span></a>` : '';
    const yt = `<svg viewBox="0 0 24 24" class="soc-svg"><path fill="#fff" d="M21.6 7.2s-.2-1.4-.8-2c-.75-.8-1.6-.8-2-.85C16 4.2 12 4.2 12 4.2h-.01s-4 0-6.8.2c-.4.05-1.24.05-2 .85-.6.6-.8 2-.8 2S2.2 8.8 2.2 10.5v1.6c0 1.65.2 3.3.2 3.3s.2 1.4.8 2c.76.8 1.76.78 2.2.86 1.6.15 6.8.2 6.8.2s4 0 6.8-.2c.4-.06 1.25-.06 2-.86.6-.6.8-2 .8-2s.2-1.65.2-3.3v-1.6c0-1.65-.2-3.3-.2-3.3zM9.95 14.4V8.9l5.15 2.76z"/></svg>`;
    const xt = `<svg viewBox="0 0 24 24" class="soc-svg"><path fill="#fff" d="M17.5 3h3.1l-6.77 7.74L21.75 21h-5.9l-4.63-6.05L5.93 21H2.83l7.24-8.28L2.5 3h6.05l4.18 5.53zm-1.09 16.1h1.72L7.67 4.8H5.83z"/></svg>`;
    return soc('fb', c.facebook, fb, 'Facebook')
         + soc('ig', c.instagram, ig, 'Instagram')
         + soc('tk', c.tiktok, tk, 'TikTok')
         + soc('yt', c.youtube, yt, 'YouTube')
         + soc('xt', c.x_twitter, xt, 'X')
         + `<a class="soc wa" href="https://wa.me/${encodeURIComponent(c.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('whatsapp', 'sm')}<span>WhatsApp</span></a>`;
  }
  function siteFooter() {
    return `<footer class="site-footer"><div class="footer-inner"><div class="footer-brand"><a class="brand" data-route href="/" aria-label="Inicio EZEMTECH"><img src="/images/logo.png" alt="EZEMTECH"></a><p>Soluciones tecnológicas completas para hogares y empresas.</p></div><div><b>Compra</b><a data-route href="/productos">Todos los productos</a><a data-route href="/ofertas">Ofertas</a><a data-route href="/categorias">Categorías</a></div><div><b>Servicios</b><a data-route href="/servicios">Soporte remoto</a><a data-route href="/calendario">Visitas técnicas</a><a data-route href="/servicios">Reparación de PC</a></div><div><b>Información</b><a data-route href="/nosotros">Nosotros</a><a data-route href="/terminos">Términos y Condiciones</a><a data-route href="/privacidad">Política de Privacidad</a><a data-route href="/devoluciones">Política de Devoluciones</a><a data-route href="/accesibilidad">Accesibilidad</a><a data-route href="/resenas">Autenticidad de reseñas</a><a data-route href="/aviso-legal">Aviso legal</a></div><div><b>Servicio al cliente</b><a data-route href="/ayuda">Centro de ayuda</a><a data-route href="/faq">Preguntas frecuentes</a><a data-route href="/garantias">Garantías</a><a data-route href="/envios">Envíos</a><a data-route href="/facturas">Mis facturas</a></div><div><b>Contacto</b><span>+1 (646) 842-2766</span><span>${esc(state.config.email)}</span><span>New Jersey, USA</span></div><div class="footer-soc"><b>Síguenos</b><div class="soc-row">${socialLinks()}</div></div></div><div class="footer-bottom">© 2026 EZEMTECH LLC. Todos los derechos reservados.</div></footer>`;
  }
  function categoriesView() {
    return `<main class="page"><div class="page-title"><div><p class="eyebrow">Explora EZEMTECH</p><h1>Categorías</h1><p>Compra productos tecnológicos o encuentra el soporte adecuado para tus equipos.</p></div></div><div class="category-grid">${categories.concat([['audio', '🎙️', 'Audio'], ['cables', '🔌', 'Cables y adaptadores'], ['camaras', '📷', 'Cámaras'], ['hogar', '⌂', 'Smart Home']]).map(([id, emoji, title]) => `<a class="category-card" data-route href="/productos?categoria=${encodeURIComponent(id)}"><div class="category-icon cat-photo"><span>${emoji}</span><img src="/images/categories/${id}.jpg" alt="${title}" loading="lazy" data-onerr="remove"></div><b>${title}</b><span>Explorar</span></a>`).join('')}</div><section class="section"><div class="section-heading"><div><h2>Navegación rápida</h2><p>Accesos para las tareas más frecuentes.</p></div></div><div class="service-grid"><a class="booking-option" data-route href="/ofertas"><div class="service-icon">${icon('star')}</div><div><b>Ofertas</b><span>Consulta productos del catálogo.</span></div>${icon('chevron')}</a><a class="booking-option" data-route href="/productos"><div class="service-icon">${icon('package')}</div><div><b>Productos</b><span>Todos los productos disponibles.</span></div>${icon('chevron')}</a><a class="booking-option" data-route href="/servicios"><div class="service-icon">${icon('tool')}</div><div><b>Servicios</b><span>Soporte remoto y presencial.</span></div>${icon('chevron')}</a></div></section></main>`;
  }
  function productListView(mode = 'products') {
    const term = query().get('q') || '';
    const category = query().get('categoria') || '';
    const normal = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const filtered = state.products.filter((product) => {
      const searchable = normal(`${product.title} ${product.description} ${product.brand || ''} ${product.category || ''}`);
      const matchesTerm = !term || searchable.includes(normal(term));
      const matchesCategory = !category || searchable.includes(normal(category.replace(/-/g, ' ')));
      return matchesTerm && matchesCategory;
    });
    const title = mode === 'search' ? `Resultados para “${term}”` : mode === 'offers' ? 'Productos destacados' : 'Productos';
    const intro = mode === 'search' ? `${filtered.length} resultado${filtered.length === 1 ? '' : 's'} encontrado${filtered.length === 1 ? '' : 's'} en el catálogo actual.` : category ? `Explora opciones relacionadas con ${category.replace(/-/g, ' ')}.` : 'Descubre productos disponibles desde nuestras fuentes actuales.';
    let content = !state.loaded ? loadingGrid() : filtered.length ? `<div class="product-grid">${filtered.map(productCard).join('')}</div>` : busquedaSinResultados(term);
    /* MOVIL-PRO v20: chips de categorías pegados a la búsqueda (solo se ven en móvil vía CSS) */
    /* FILTRO POR CATEGORÍAS REALES (2026-07-28): los chips se generan desde las categorías que existen de verdad en el catálogo (case-insensitive), así clicar SIEMPRE devuelve productos. */
    const _catNorm = (v) => String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const _realCats = []; const _seenCat = {};
    state.products.forEach((p) => { const c = String(p.category || '').trim(); const k = _catNorm(c); if (c && !_seenCat[k]) { _seenCat[k] = 1; _realCats.push(c); } });
    _realCats.sort((a, b) => a.localeCompare(b));
    const chips = `<div class="cat-chips" aria-label="Categorías">${[['', 'Todos']].concat(_realCats.map((c) => [_catNorm(c), c])).map(([id, title]) => `<button type="button" class="chip-cat${(id ? _catNorm(category) === id : !category) ? ' on' : ''}" data-route data-route-path="${id ? `/productos?categoria=${encodeURIComponent(id)}` : '/productos'}">${esc(title)}</button>`).join('')}</div>`;
    const mobileGallery = mode === 'products' && !term && !category ? `<div class="mobile-shop-gallery">${motionGallery()}</div>` : '';
    return `<main class="page shop-page">${mobileGallery}${chips}${mode === 'search' ? `<div class="page-title" style="margin:6px 0 14px"><div><h1>${esc(title)}</h1><p>${esc(intro)}</p></div></div>` : ''}${content}<section class="section"><div class="notice-strip">${icon('help', 'lg')}<div><b>¿Quieres una recomendación?</b><p>Te ayudamos a elegir el producto que se adapte a tu necesidad.</p></div><a class="btn pink small" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">Consultar</a></div></section></main>`;
  }
  function productDetailView() {
    const product = findProduct(query().get('id'));
    if (!product) return `<main class="page">${emptyState('package', 'Producto no disponible', 'Actualiza el catálogo o vuelve a explorar los productos.', '/productos', 'Ver catálogo')}</main>`;
    const purl = `https://ezemtech.com/producto?id=${encodeURIComponent(product.id)}`;
    const buyBtn = state.pagoOnline && /^erp-\d+$/.test(String(product.id))
      ? `<button class="btn-buy" type="button" data-buy-now="${esc(product.id)}">Comprar ahora</button>`
      /* CONVERSIÓN 2026-08-09: el mensaje llevaba sólo el título del producto.
         Ahora viaja también el enlace de la ficha, para que el equipo sepa de
         qué producto exacto se habla sin tener que preguntarlo. */
      : `<a class="btn-buy" href="${esc(safeUrl(product.link, cotizarWhatsApp(product)))}" target="_blank" rel="noopener">${/amazon\./i.test(String(product.link || '')) ? 'Comprar en Amazon' : 'Comprar ahora'}</a>`;
    return `<main class="page">${breadcrumbs([{ label: 'Inicio', path: '/' }, { label: 'Productos', path: '/productos' }, { label: product.title }])}<div class="detail-layout"><div class="gallery">${productGalleryMarkup(product)}</div><div class="detail-info detail-buy"><div class="dbadges">${stockBadge(product)}</div><h1>${esc(product.title)}</h1>${starsMarkup(product)}<p>${esc(product.description || 'Conoce los detalles del producto y recibe orientación de nuestro equipo antes de comprar.')}</p><div class="detail-price">${money(product.price)}</div>${productColorSelector(product)}${stockLine(product)}<div class="qty-row"><div class="qty-stepper"><button type="button" data-detailqty="-1" aria-label="Menos">−</button><span id="detail-qty">1</span><button type="button" data-detailqty="1" aria-label="Más">+</button></div></div><div class="buy-actions"><button class="btn-cart" type="button" data-add="${esc(product.id)}">${icon('cart', 'sm')} Añadir al carrito</button>${buyBtn}</div><div class="deliver-box">${icon('package', 'sm')}<div class="dl-txt">Entrega en New Jersey y alrededores<span>El plazo exacto se confirma al cerrar el pedido, antes de cualquier cobro.</span></div></div>${afiliadoAviso(product)}<div class="trust-row">${state.pagoOnline ? `<div class="trust-item">${icon('lock', 'sm')}<b>Pago seguro</b><span>Procesado por Stripe / PayPal</span></div>` : `<div class="trust-item">${icon('phone', 'sm')}<b>Confirmas por WhatsApp</b><span>Sin cobros automáticos en la web</span></div>`}<div class="trust-item">${icon('shield', 'sm')}<b>${garantiaTexto(product) || 'Garantía del fabricante'}</b><span><a data-route href="/garantias">Ver cobertura</a></span></div><div class="trust-item">${icon('phone', 'sm')}<b>Soporte técnico</b><span>Asistencia especializada</span></div><div class="trust-item">${icon('package', 'sm')}<b>Devoluciones 30 días</b><span><a data-route href="/devoluciones">Ver condiciones</a></span></div></div><div class="wa-help">¿Necesitas ayuda? <a href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">Habla con un asesor por WhatsApp</a></div>${compartirProducto(product, purl)}</div></div><section class="reviews" id="rev-box" data-pid="${esc(product.id)}"><div class="rev-load muted">Cargando reseñas…</div></section></main>`;
  }
  function servicesView() {
    return `<main class="page"><div class="service-hero"><div class="service-hero-copy"><p class="eyebrow">Servicios técnicos</p><h1>Soluciones claras para cada necesidad.</h1><p>Recibe soporte remoto, agenda una visita o consulta una reparación. Conservamos la atención por WhatsApp y las opciones de servicio existentes.</p><div class="hero-actions"><a class="btn" data-route href="/calendario">${icon('calendar', 'sm')} Agendar servicio</a><a class="btn pink" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} WhatsApp</a></div></div><div class="service-hero-art"></div></div>${svcDuo()}<section class="section"><div class="section-heading"><div><h2>Elige cómo te ayudamos</h2><p>Servicio profesional para hogares y empresas.</p></div></div><div class="service-grid">${state.services.map(serviceCard).join('')}</div></section><section class="section"><div class="stat-grid"><div class="stat-card">${icon('tool', 'lg')}<b>Soporte experto</b><span>Atención técnica especializada</span></div><div class="stat-card">${icon('map', 'lg')}<b>En New Jersey</b><span>Visitas en hogar y oficina</span></div><div class="stat-card">${icon('monitor', 'lg')}<b>Remoto</b><span>Resolvemos sin esperas</span></div><div class="stat-card">${icon('shield', 'lg')}<b>Con confianza</b><span>Proceso transparente</span></div></div></section></main>`;
  }
  function serviceDetailView() {
    const service = findService(query().get('id'));
    if (!service) return `<main class="page">${emptyState('tool', 'Servicio no encontrado', 'Vuelve a la lista de servicios para elegir cómo podemos ayudarte.', '/servicios', 'Ver servicios')}</main>`;
    /* v39 (2026-07-18): características (✓) y opciones elegibles del ERP.
       Los enlaces de reserva llevan data-svc-base: al elegir chips, el
       manejador global les añade &opciones=... para que viajen al formulario. */
    const { feats, opts } = parseServiceFeatures(service);
    const featsBlock = feats.length ? `<div class="svc-feats-block"><h3>Características</h3>${serviceFeatureList(feats)}</div>` : '';
    const baseRemote = `/soporte-remoto?servicio=${encodeURIComponent(service.id)}`;
    const baseVisit = `/calendario?servicio=${encodeURIComponent(service.id)}`;
    return `<main class="page">${breadcrumbs([{ label: 'Inicio', path: '/' }, { label: 'Servicios', path: '/servicios' }, { label: service.title }])}<div class="two-column"><section class="panel"><div class="service-icon">${serviceIcon(service)}</div><h1 style="font-size:31px;letter-spacing:-1px;margin:14px 0 8px">${esc(service.title)}</h1>${Number(service.price) > 0 ? `<div class="detail-price">${money(service.price)}</div>` : ''}<p class="muted" style="font-size:14px;line-height:1.7">${esc(service.description || 'Nuestro equipo revisará tu caso y te guiará con la mejor alternativa.')}</p>${featsBlock}${serviceOptionsMarkup(opts)}<div class="spec-list"><div class="spec">${icon('check', 'sm')}<div><b>Diagnóstico claro</b><span>Antes de intervenir</span></div></div><div class="spec">${icon('lock', 'sm')}<div><b>Proceso seguro</b><span>Atención profesional</span></div></div><div class="spec">${icon('phone', 'sm')}<div><b>Confirmación</b><span>Por WhatsApp</span></div></div><div class="spec">${icon('calendar', 'sm')}<div><b>Agenda flexible</b><span>Según disponibilidad</span></div></div></div>${serviceVideoEmbed(service)}</section><aside class="panel"><h2>¿Cómo prefieres recibir ayuda?</h2><div class="menu-list"><a class="booking-option" data-route data-svc-base="${esc(baseRemote)}" href="${esc(baseRemote)}"><div class="service-icon">${icon('monitor')}</div><div><b>Soporte remoto</b><span>Conexión segura y rápida.</span></div>${icon('chevron')}</a><a class="booking-option" data-route data-svc-base="${esc(baseVisit)}" href="${esc(baseVisit)}"><div class="service-icon">${icon('map')}</div><div><b>Visita técnica</b><span>Hogar, oficina o negocio.</span></div>${icon('chevron')}</a></div><a class="btn pink block" style="margin-top:16px" data-route data-svc-base="${esc(baseVisit)}" href="${esc(baseVisit)}">Agendar este servicio ${icon('arrow', 'sm')}</a><button class="btn light block" style="margin-top:10px" type="button" data-share="${esc(service.title)}">${icon('share', 'sm')} Compartir este servicio</button></aside></div></main>`;
  }
  function bookingView(remote = false) {
    const serviceId = query().get('servicio') || '';
    const currentService = findService(serviceId);
    /* v39: opciones elegidas en el detalle del servicio — viajan con la solicitud */
    const opcionesSel = query().get('opciones') || '';
    const now = new Date();
    const minDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    /* v26: solo los servicios del canal de esta página (+ los de ambos canales) */
    const disponibles = state.services.filter((service) => { const canal = serviceChannel(service); return canal === 'ambos' || canal === (remote ? 'remoto' : 'visita'); });
    const options = `<option value="Consulta general"${currentService ? '' : ' selected'}>Consulta general</option>${disponibles.map((service) => `<option value="${esc(service.title)}" ${service.id === serviceId ? 'selected' : ''}>${esc(service.title)}</option>`).join('')}`;
    /* MOVIL-PRO v22 (pedido del dueño): lista de servicios con foto bajo el formulario.
       El botón Reservar/Agendar recarga esta misma página con ?servicio= → el
       formulario queda preseleccionado y muestra la imagen de lo elegido. */
    const ruta = remote ? '/soporte-remoto' : '/calendario';
    const listaServicios = `<section class="section svc-pick-sec"><div class="section-heading centered"><div><h2>${remote ? 'Servicios remotos disponibles' : 'Servicios que ofrecemos en visita técnica'}</h2><p>Elige uno y el formulario quedará listo con tu selección.</p></div></div><div class="svc-pick-grid">${disponibles.map((service) => `<article class="svc-pick${service.id === serviceId ? ' sel' : ''}"><img src="/images/services/${serviceIconName(service)}.jpg" alt="${esc(service.title)}" loading="lazy" data-fallback="/images/services/${serviceIconName(service)}.svg"><div class="svc-pick-body"><h3>${esc(service.title)}</h3><p>${esc(String(service.description || 'Servicio profesional EZEMTECH.').slice(0, 80))}</p>${Number(service.price) > 0 ? `<div class="service-price">${money(service.price)}</div>` : ''}<button class="btn ${remote ? '' : 'pink'} block" type="button" data-route data-route-path="${ruta}?servicio=${encodeURIComponent(service.id)}">${service.id === serviceId ? '✓ Seleccionado' : (remote ? 'Reservar' : 'Agendar')}</button></div></article>`).join('')}</div></section>`;
    return `<main class="page"><div class="two-column"><section><div class="page-title"><div><p class="eyebrow">Reserva tu atención</p><h1>${remote ? 'Reserva tu soporte remoto' : 'Agenda tu visita técnica'}</h1><p>${remote ? 'Cuéntanos qué ocurre y coordinaremos una conexión segura para ayudarte.' : 'Selecciona una fecha preferida y confirmaremos el servicio por WhatsApp.'}</p></div></div><form class="panel" data-booking-form>${currentService ? `<div class="booking-sel"><img src="/images/services/${serviceIconName(currentService)}.jpg" alt="" data-fallback="/images/services/${serviceIconName(currentService)}.svg"><div><b>${esc(currentService.title)}</b><span>${Number(currentService.price) > 0 ? money(currentService.price) : 'Precio a confirmar'}</span>${opcionesSel ? `<span class="booking-opts">${icon('check', 'sm')} ${esc(opcionesSel)}</span>` : ''}</div><em>${icon('check', 'sm')} Seleccionado</em></div>` : ''}<input type="hidden" name="mode" value="${remote ? 'Soporte remoto' : 'Visita técnica'}"><input type="hidden" name="opciones" value="${esc(opcionesSel)}"><input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none"><div class="form-row"><div class="field"><label for="name">Nombre</label><input id="name" name="name" required autocomplete="name" placeholder="Tu nombre"></div><div class="field"><label for="phone">Teléfono / WhatsApp</label><input id="phone" name="phone" required inputmode="tel" autocomplete="tel" placeholder="(000) 000-0000"></div></div><div class="field"><label for="service">Servicio</label><select id="service" name="service" required>${options}</select></div>${remote ? '<div class="field"><label for="issue">¿Qué sucede con tu equipo?</label><textarea id="issue" name="issue" required placeholder="Describe el problema para preparar el soporte."></textarea></div>' : `<div class="form-row"><div class="field"><label for="date">Fecha preferida</label><input id="date" name="date" type="date" min="${minDate}" required></div><div class="field"><label for="time">Horario preferido</label><select id="time" name="time" required><option>9:00 AM – 12:00 PM</option><option>12:00 PM – 4:00 PM</option><option>4:00 PM – 7:00 PM</option></select></div></div><div class="field"><label for="address">Dirección o zona de servicio</label><input id="address" name="address" required autocomplete="street-address" placeholder="Ciudad, dirección o referencia"></div>`}<button class="btn pink block" type="submit">${icon('calendar', 'sm')} Enviar solicitud de reserva</button></form></section><aside class="panel"><h2>Cómo funciona</h2><div class="timeline"><div class="timeline-item active">Eliges el tipo de ayuda y nos compartes tu necesidad.</div><div class="timeline-item">Enviamos tu solicitud a nuestro equipo (o por WhatsApp si prefieres).</div><div class="timeline-item">Confirmamos disponibilidad, costo y siguiente paso por WhatsApp o correo.</div></div><div class="notice-strip" style="margin-top:18px">${icon('shield', 'sm')}<div><b>Sin pagos en este formulario</b><p>No pedimos contraseñas ni realizamos cobros automáticos.</p></div></div></aside></div>${listaServicios}</main>`;
  }
  function getSaved() { return storageGet('ezemtech-saved', []); }
  function setSaved(list) { storageSet('ezemtech-saved', list); }
  function cartSteps(active) {
    const s = (n, label) => `<div class="step${n <= active ? ' active' : ''}"><b>${n}</b> ${label}</div>`;
    return `<div class="stepper cart-steps">${s(1, 'Carrito')}<div class="step-line${active > 1 ? ' on' : ''}"></div>${s(2, 'Entrega')}<div class="step-line${active > 2 ? ' on' : ''}"></div>${s(3, 'Pago')}</div>`;
  }
  function payBadges() {
    const box = (svg) => `<span class="paybadge">${svg}</span>`;
    const visa = `<svg viewBox="0 0 50 16" class="pb-svg"><text x="1" y="13" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="15" fill="#1a1f71">VISA</text></svg>`;
    const mc = `<svg viewBox="0 0 40 24" class="pb-svg"><circle cx="15" cy="12" r="9.5" fill="#eb001b"/><circle cx="25" cy="12" r="9.5" fill="#f79e1b"/><path d="M20 5a9.5 9.5 0 0 0 0 14 9.5 9.5 0 0 0 0-14z" fill="#ff5f00"/></svg>`;
    const amex = `<svg viewBox="0 0 50 20" class="pb-svg"><rect width="50" height="20" rx="3" fill="#1f72cd"/><text x="25" y="14" text-anchor="middle" font-family="Arial" font-weight="800" font-size="8.5" fill="#fff">AMEX</text></svg>`;
    const pp = `<svg viewBox="0 0 62 16" class="pb-svg"><text x="1" y="13" font-family="Arial" font-weight="800" font-style="italic" font-size="14" fill="#003087">Pay</text><text x="28" y="13" font-family="Arial" font-weight="800" font-style="italic" font-size="14" fill="#0091d0">Pal</text></svg>`;
    const apay = `<svg viewBox="0 0 54 18" class="pb-svg"><path d="M9.4 4.2c.5-.7.9-1.6.8-2.6-.9 0-1.9.6-2.5 1.2-.5.6-1 1.6-.8 2.5 1 .1 1.9-.4 2.5-1.1z" fill="#000"/><path d="M10.2 5.4c-1.3-.1-2.4.7-3 .7s-1.5-.7-2.5-.7c-1.3 0-2.5.7-3.2 1.9-1.4 2.3-.4 5.8 1 7.6.7.9 1.4 1.8 2.4 1.8s1.3-.6 2.5-.6 1.5.6 2.5.6 1.7-.8 2.4-1.7c.5-.7.7-1.3.9-1.4-1.8-.7-2.1-3.4-.1-4.5-.6-.8-1.6-1.4-2.7-1.5z" fill="#000"/><text x="17" y="14" font-family="Arial" font-weight="600" font-size="12" fill="#000">Pay</text></svg>`;
    const gpay = `<svg viewBox="0 0 56 18" class="pb-svg"><text x="1" y="14" font-family="Arial" font-weight="500" font-size="13"><tspan fill="#4285f4">G</tspan><tspan fill="#5f6368"> Pay</tspan></text></svg>`;
    return box(visa) + box(mc) + box(amex) + box(pp) + box(apay) + box(gpay);
  }
  /* Si llega /carrito?r=<código>, se reconstruye el carrito y se limpia la URL
     para que no quede el parámetro colgando ni se repita al recargar. */
  function cartRestaurar() {
    const code = query().get('r');
    if (!code) return;
    const items = cartDecodificar(code);
    history.replaceState({}, '', '/carrito');
    if (!items || !items.length) { notify('Ese enlace de carrito no es válido.'); return; }
    const actual = getCart();
    const mapa = new Map(actual.map((i) => [cartItemKey(i), i]));
    items.forEach((it) => {
      const p = state.products.find((x) => String(x.id) === it.id);
      const nuevo = { id: it.id, title: p ? p.title : it.id, price: p ? p.price : '', image_url: p ? p.image_url : '', color: it.color, quantity: it.quantity };
      const k = cartItemKey(nuevo);
      if (mapa.has(k)) mapa.get(k).quantity = Math.max(mapa.get(k).quantity, it.quantity);
      else mapa.set(k, nuevo);
    });
    setCart([...mapa.values()]);
    notify('Carrito restaurado.');
  }
  function cartView() {
    try { cartRestaurar(); } catch (e) {}
    const cart = getCart(); const saved = getSaved(); const count = cartCount();
    const subtotal = cart.reduce((sum, it) => sum + (Number(it.price) || 0) * Number(it.quantity || 1), 0);
    if (!cart.length && !saved.length) return `<main class="page cart2"><nav class="crumbs"><a data-route href="/">Inicio</a> ${icon('chevron', 'sm')} <span>Carrito</span></nav>${cartSteps(1)}${emptyState('cart', 'Tu carrito está vacío', 'Agrega productos del catálogo para continuar con tu compra.', '/productos', 'Ir a la tienda')}</main>`;
    const row = (item) => {
      const line = (Number(item.price) || 0) * Number(item.quantity || 1); const key = cartItemKey(item);
      return `<article class="cart2-item"><div class="cart2-thumb">${imageMarkup(item)}</div><div class="cart2-body"><h3>${esc(item.title)}</h3><span class="cart2-stock">${icon('check', 'sm')} En stock</span>${item.color ? `<div class="cart2-color">Color: ${esc(item.color)} <span class="color-dot sm" style="background:${colorHex(item.color)}"></span></div>` : ''}<div class="cart2-actions"><button type="button" data-save="${esc(key)}">${icon('heart', 'sm')} Guardar para después</button><button type="button" data-remove="${esc(key)}">${icon('trash', 'sm')} Eliminar</button></div></div><div class="cart2-num"><span class="cart2-lbl">Precio unitario</span><b class="cart2-price">${item.price ? money(item.price) : 'Consultar'}</b></div><div class="cart2-num"><span class="cart2-lbl">Cantidad</span><div class="qty-stepper"><button type="button" data-qty="${esc(key)}" data-delta="-1" aria-label="Menos">−</button><span>${item.quantity}</span><button type="button" data-qty="${esc(key)}" data-delta="1" aria-label="Más">+</button></div></div><div class="cart2-num"><span class="cart2-lbl">Subtotal</span><b class="cart2-price">${line ? money(line) : '—'}</b></div></article>`;
    };
    const cartCol = cart.length ? `<div class="cart2-list">${cart.map(row).join('')}</div><div class="cart2-below"><a class="btn light" data-route href="/productos">${icon('arrow', 'sm')} Seguir comprando</a></div><div class="deliver-box"><span class="icon-wrap">${icon('package', 'sm')}</span><div class="dl-txt"><b>Entrega estimada: 1–3 días hábiles</b><span>Envío calculado con tu código postal</span></div></div><div class="cart2-clear"><button type="button" data-clear-cart>${icon('trash', 'sm')} Vaciar carrito</button></div>` : '<p class="cart2-sub">No hay productos en el carrito. Revisa tus guardados abajo.</p>';
    const savedBlock = saved.length ? `<section class="cart2-saved"><h2>Guardados para después (${saved.length})</h2>${saved.map((item) => `<article class="cart2-item saved"><div class="cart2-thumb">${imageMarkup(item)}</div><div class="cart2-body"><h3>${esc(item.title)}</h3><b class="cart2-price">${item.price ? money(item.price) : 'Consultar'}</b></div><div class="cart2-actions right"><button type="button" data-unsave="${esc(cartItemKey(item))}">${icon('cart', 'sm')} Mover al carrito</button><button type="button" data-remove-saved="${esc(cartItemKey(item))}">${icon('trash', 'sm')} Quitar</button></div></article>`).join('')}</section>` : '';
    const summary = `<aside class="cart2-summary"><h2>Resumen de compra</h2><div class="sum-row"><span>Subtotal (${count} producto${count === 1 ? '' : 's'})</span><b>${subtotal ? money(subtotal) : 'A confirmar'}</b></div><div class="sum-row"><span>Envío</span><b class="muted">A calcular</b></div><div class="sum-row"><span>Impuestos</span><b class="muted">Calculados al finalizar</b></div><div class="sum-total"><span>Total estimado</span><b>${subtotal ? money(subtotal) : 'Consultar'}</b></div><button class="btn-cart" type="button" ${cart.length ? 'data-route data-route-path="/checkout"' : 'disabled'}>${icon('lock', 'sm')} ${state.pagoOnline ? 'Continuar al pago' : 'Continuar y confirmar por WhatsApp'}</button><div class="sum-secure">${icon('shield', 'sm')} ${state.pagoOnline ? 'Compra protegida y pago seguro' : 'Impuestos y envío se confirman antes de cualquier cobro'}</div>${cart.length ? `<button class="btn ghost block guardar-carrito" type="button" data-guardar-carrito style="margin-top:10px">${icon('whatsapp', 'sm')} Guardarme este carrito por WhatsApp</button>` : ''}${state.pagoOnline ? `<div class="pay-badges">${payBadges()}</div>` : ''}<div class="cart2-trust"><span>${icon('shield', 'sm')} Pago seguro</span><span>${icon('check', 'sm')} Garantía EZEMTECH</span><span>${icon('phone', 'sm')} Soporte técnico</span></div></aside>`;
    return `<main class="page cart2"><nav class="crumbs"><a data-route href="/">Inicio</a> ${icon('chevron', 'sm')} <span>Carrito</span></nav>${cartSteps(1)}<div class="cart2-grid"><div class="cart2-main"><h1>Tu carrito</h1><p class="cart2-sub">Revisa tus productos antes de continuar</p>${cartCol}${savedBlock}</div>${summary}</div></main>`;
  }
  function checkoutView() {
    const cart = getCart();
    if (!cart.length) return `<main class="page">${emptyState('cart', 'No hay productos para confirmar', 'Añade productos al carrito para continuar con la consulta de compra.', '/productos', 'Ir al catálogo')}</main>`;
    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0);
    return `<main class="page">${breadcrumbs([{ label: 'Carrito', path: '/carrito' }, { label: 'Confirmar solicitud' }])}<div class="page-title"><div><p class="eyebrow">Solicitud de compra</p><h1>Confirmar productos</h1><p>${state.pagoOnline ? 'Completa tus datos y paga en línea de forma segura — tarjeta, Google Pay, Apple Pay o PayPal. También puedes enviar tu pedido por WhatsApp.' : 'Envía tu selección por WhatsApp. El equipo confirmará disponibilidad, entrega y total antes de cualquier pago.'}</p></div></div><div class="stepper"><div class="step active"><b>1</b> Selección</div><div class="step-line"></div><div class="step active"><b>2</b> Datos</div><div class="step-line"></div><div class="step"><b>3</b> Confirmación</div></div><div class="two-column"><form class="panel" data-checkout-form><h2>Datos de contacto</h2><div class="form-row"><div class="field"><label for="checkout-name">Nombre completo</label><input id="checkout-name" name="name" required autocomplete="name" placeholder="Nombre y apellido"></div><div class="field"><label for="checkout-phone">Teléfono</label><input id="checkout-phone" name="phone" required inputmode="tel"></div></div><div class="field"><label for="checkout-email">Correo electrónico</label><input id="checkout-email" name="email" type="email" required autocomplete="email" placeholder="tu@correo.com"></div><div class="field"><label for="checkout-address">Dirección de entrega</label><input id="checkout-address" name="address" required autocomplete="street-address" placeholder="Calle, ciudad y código postal (New Jersey)"></div><div class="field"><label for="checkout-notes">Nota para el equipo</label><textarea id="checkout-notes" name="notes" placeholder="Producto, entrega o instalación que necesitas."></textarea></div><div class="notice-strip" style="margin-top:18px">${icon('phone', 'sm')}<div><b>${state.pagoOnline ? 'Pago seguro en línea' : 'Confirmación por WhatsApp'}</b><p>${state.pagoOnline ? 'Paga con tarjeta, Google Pay, Apple Pay o PayPal — tus datos viajan cifrados. O envía tu pedido por WhatsApp.' : 'Esta solicitud no realiza ningún cobro. Recibirás la forma de pago después de confirmar el pedido.'}</p></div></div>${aceptaLegal('checkout-acepta')}<button class="btn ${state.pagoOnline ? 'ghost' : 'pink'} block" type="submit" style="margin-top:15px">Enviar por WhatsApp ${icon('arrow', 'sm')}</button></form><aside class="panel summary"><h2>Resumen de la solicitud</h2>${cart.map((item) => `<div class="summary-row"><span>${esc(item.title)}${item.color ? ` · ${esc(item.color)}` : ''} × ${item.quantity}</span><span>${item.price ? money(item.price) : 'Consultar'}</span></div>`).join('')}<div class="summary-row total"><span>Total estimado</span><span>${total ? money(total) : 'A confirmar'}</span></div>${state.pagoOnline ? payMethodsHTML() : ''}<div class="notice-strip" style="margin-top:16px">${icon('shield', 'sm')}<div><b>${state.pagoOnline ? 'Pago 100% seguro' : 'Sin cobros automáticos'}</b><p>${state.pagoOnline ? 'Procesado por Stripe y PayPal. No guardamos los datos de tu tarjeta.' : 'Los pagos en línea quedan pendientes para una siguiente etapa.'}</p></div></div></aside></div></main>`;
  }
  function confirmationView() {
    const service = query().get('tipo') === 'servicio';
    return `<main class="page"><div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><div class="service-icon" style="width:66px;height:66px;border-radius:20px">${icon('check', 'lg')}</div></div><h1>Solicitud preparada</h1><p>WhatsApp debe quedar abierto con tu mensaje. Para completar la solicitud, revisa el contenido y pulsa Enviar dentro de WhatsApp.</p><a class="btn pink block" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">Abrir WhatsApp</a>${service ? '<a class="btn light block" style="margin-top:9px" data-route href="/servicios">Ver servicios</a>' : '<a class="btn light block" style="margin-top:9px" data-route href="/pedidos">Ver borradores</a>'}<a class="btn ghost block" style="margin-top:9px" data-route href="/">Volver al inicio</a></div></div></main>`;
  }
  /* CUENTA LOCAL v23: pantallas reales de iniciar sesión / registrarse. */
  function authView(kind) {
    const next = query().get('next') || '';
    const nq = next ? `?next=${encodeURIComponent(next)}` : '';
    if (kind === 'register') {
      return `<main class="page"><div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><img src="/images/logo.png" alt="EZEMTECH"></div><h1>Crear cuenta</h1><p>Regístrate con tu correo o teléfono para agendar servicios y ver tu panel.</p><form data-register-form><div class="field"><label for="reg-name">Nombre</label><input id="reg-name" name="name" required autocomplete="name" placeholder="Tu nombre"></div><div class="field"><label for="reg-user">Correo o teléfono</label><input id="reg-user" name="user" required autocomplete="username" autocapitalize="none" placeholder="tu@correo.com o 6460000000"></div><div class="form-row"><div class="field"><label for="reg-pass">Clave</label><input id="reg-pass" name="pass" type="password" required minlength="6" autocomplete="new-password"></div><div class="field"><label for="reg-pass2">Repite la clave</label><input id="reg-pass2" name="pass2" type="password" required minlength="6" autocomplete="new-password"></div></div>${aceptaLegal('reg-acepta')}<button class="btn pink block" type="submit">Crear cuenta ${icon('arrow', 'sm')}</button></form><div class="divider">¿Ya tienes cuenta?</div><a class="btn light block" data-route href="/login${nq}">Iniciar sesión</a><div id="oauth-zone"></div><p class="customer-privacy-note">Tu cuenta se guarda protegida en los servidores de EZEMTECH y funciona en todos tus dispositivos.</p></div></div></main>`;
    }
    if (kind === 'recover') {
      const rtoken = query().get('token') || '';
      if (rtoken) {
        return `<main class="page"><div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><img src="/images/logo.png" alt="EZEMTECH"></div><h1>Crea tu clave nueva</h1><p>El enlace es válido 30 minutos y solo funciona una vez.</p><form data-resetnew-form><div class="field"><label for="rn-pass">Clave nueva</label><input id="rn-pass" name="nueva" type="password" required minlength="6" autocomplete="new-password"></div><div class="field"><label for="rn-pass2">Repite la clave</label><input id="rn-pass2" name="nueva2" type="password" required minlength="6" autocomplete="new-password"></div><button class="btn block" type="submit">${icon('lock', 'sm')} Guardar clave nueva</button></form><div class="divider">EZEMTECH</div><a class="btn light block" data-route href="/login">Volver a iniciar sesión</a></div></div></main>`;
      }
      return `<main class="page"><div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><img src="/images/logo.png" alt="EZEMTECH"></div><h1>Recuperar acceso</h1><p>Escribe el correo de tu cuenta y te enviamos un enlace para crear una clave nueva.</p><form data-recover-form><div class="field"><label for="rc-mail">Correo de tu cuenta</label><input id="rc-mail" name="email" type="email" required autocomplete="email" placeholder="tu@correo.com"></div><button class="btn block" type="submit">${icon('arrow', 'sm')} Enviarme el enlace</button></form><a class="btn pink block" style="margin-top:10px" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} Ayuda por WhatsApp</a><div class="divider">EZEMTECH</div><a class="btn light block" data-route href="/login">Volver a iniciar sesión</a></div></div></main>`;
    }
    return `<main class="page"><div class="auth-wrap"><div class="auth-card"><div class="auth-brand"><img src="/images/logo.png" alt="EZEMTECH"></div><h1>Iniciar sesión</h1><p>Entra con tu correo o teléfono para agendar y ver tu panel de cliente.</p><form data-login-form><div class="field"><label for="log-user">Correo o teléfono</label><input id="log-user" name="user" required autocomplete="username" autocapitalize="none" placeholder="tu@correo.com o 6460000000"></div><div class="field"><label for="log-pass">Clave</label><input id="log-pass" name="pass" type="password" required autocomplete="current-password"></div><button class="btn block" type="submit">${icon('user', 'sm')} Iniciar sesión</button></form><a class="text-link" data-route href="/recuperar" style="margin-top:10px;display:inline-flex">¿Olvidaste tu clave?</a><div class="divider">¿Nuevo en EZEMTECH?</div><a class="btn pink block" data-route href="/registro${nq}">Registrarme</a><div id="oauth-zone"></div><p class="customer-privacy-note">Tu cuenta funciona en todos tus dispositivos.</p></div></div></main>`;
  }
  function accountView() {
    /* CUENTA LOCAL v23: el panel NO es de visión libre — sin sesión → iniciar sesión. */
    if (!isLogged()) return authView('login');
    const row = (iconName, title, caption, path) => `<a class="menu-row" data-route href="${path}">${icon(iconName)}<div><b>${title}</b><span>${caption}</span></div>${icon('chevron', 'sm')}</a>`;
    const profile = getCustomerProfile();
    const orders = getOrders();
    const initials = (profile.name || 'Cliente EZEMTECH').split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
    return `<main class="page customer-area"><div class="page-title"><div><p class="eyebrow">Área del cliente</p><h1>Mi cuenta</h1><p>Tu cuenta EZEMTECH: compras, servicios, citas y pedidos en tiempo real.</p></div><a class="btn light" data-route href="/perfil">${icon('user', 'sm')} Editar perfil</a></div><div class="customer-summary"><div><b>${orders.length}</b><span>Solicitudes guardadas</span></div><div><b>${getFavorites().length}</b><span>Favoritos</span></div><div><b>${cartCount()}</b><span>En el carrito</span></div></div><div class="two-column"><section><div class="account-card"><div class="avatar">${esc(initials || 'EZ')}</div><div><h2>${esc(profile.name || 'Cliente EZEMTECH')}</h2><p>${profile.email ? esc(profile.email) : 'Completa tu perfil para agilizar compras y reservas.'}</p></div></div><div class="acct-live" id="acct-live" style="margin-top:16px"><p class="muted" style="font-size:13px">Cargando tu información…</p></div><div class="menu-list" style="margin-top:16px">${row('package', 'Mis pedidos', 'Solicitudes y pedidos de este dispositivo', '/pedidos')}${row('search', 'Mis facturas', 'Ver, imprimir, descargar o enviar por WhatsApp', '/facturas')}${row('lock', 'Formas de pago', 'Tarjeta, PayPal, Google Pay y WhatsApp', '/pagos')}${row('cart', 'Historial de compras', 'Compras guardadas en este dispositivo', '/compras')}${row('tool', 'Servicios contratados', 'Reservas y atenciones técnicas', '/mis-servicios')}${row('user', 'Mi perfil', 'Datos de contacto y dirección', '/perfil')}${row('heart', 'Favoritos', 'Productos guardados', '/favoritos')}</div></section><aside class="panel"><h2>Web pública EZEMTECH</h2><p class="muted" style="font-size:13px;line-height:1.6">Tu cuenta vive protegida en los servidores de EZEMTECH: entra desde cualquier dispositivo con tu correo o teléfono.</p><a class="btn pink block" style="margin-top:15px" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} Ayuda con mi pedido</a><a class="btn ghost block" style="margin-top:9px" data-route href="/seguimiento">${icon('search', 'sm')} Seguir un pedido</a><form data-changepass-form style="margin-top:18px;text-align:left"><h3 style="margin:0 0 8px;font-size:14px">${'Cambiar clave'}</h3><div class="field"><label for="cp-actual">Clave actual</label><input id="cp-actual" name="actual" type="password" required autocomplete="current-password"></div><div class="field"><label for="cp-nueva">Clave nueva</label><input id="cp-nueva" name="nueva" type="password" required minlength="6" autocomplete="new-password"></div><button class="btn light block" type="submit">${icon('lock', 'sm')} Actualizar clave</button></form><button class="btn ghost block" style="margin-top:9px" type="button" data-logout>Cerrar sesión</button></aside></div></main>`;
  }
  function ordersView(purchasesOnly = false) {
    const orders = getOrders();
    const title = purchasesOnly ? 'Historial de solicitudes' : 'Mis borradores';
    const intro = 'Solicitudes preparadas en esta PWA. El estado real se confirma por WhatsApp o con el número oficial de seguimiento.';
    const content = orders.length ? `<div class="order-list">${orders.map((order) => `<article class="panel order-card"><div class="order-card-head"><div><span>${esc(order.id)}</span><h2>${esc(order.status || 'Borrador en este dispositivo')}</h2></div><b>${esc(order.date)}</b></div><div class="order-products">${(order.items || []).map((item) => `<div><span>${esc(item.title)} × ${Number(item.quantity || 1)}</span><b>${item.price ? money(Number(item.price) * Number(item.quantity || 1)) : 'A confirmar'}</b></div>`).join('')}</div><div class="summary-row total"><span>Total estimado</span><span>${order.total ? money(order.total) : 'A confirmar'}</span></div><a class="text-link" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">Confirmar por WhatsApp ${icon('arrow', 'sm')}</a></article>`).join('')}</div>` : emptyState('package', 'Aún no tienes borradores', 'Las solicitudes que prepares desde esta web aparecerán aquí.', '/productos', 'Ir a la tienda');
    return `<main class="page customer-area">${breadcrumbs([{ label: 'Mi cuenta', path: '/cuenta' }, { label: title }])}<div class="page-title"><div><p class="eyebrow">Área del cliente</p><h1>${title}</h1><p>${intro}</p></div><a class="btn light" data-route href="/cuenta">Volver a Mi cuenta</a></div>${content}</main>`;
  }
  function trackingView() {
    const current = query().get('numero') || '';
    return `<main class="page customer-area">${breadcrumbs([{ label: 'Mi cuenta', path: '/cuenta' }, { label: 'Seguimiento' }])}<div class="page-title"><div><p class="eyebrow">Consulta segura</p><h1>Seguir pedido o envío</h1><p>Escribe el número que aparece en tu comprobante, factura, orden de servicio o entrega.</p></div></div><div class="two-column tracking-layout"><form class="panel tracking-form" data-tracking-form><div class="service-icon">${icon('search', 'lg')}</div><h2>Número de seguimiento</h2><p class="muted">Ejemplo: EZT-DL-2026-00001. La consulta abre el seguimiento público protegido de EZEMTECH.</p><div class="field"><label for="tracking-number">Número del documento</label><input id="tracking-number" name="number" value="${esc(current)}" required maxlength="40" autocomplete="off" placeholder="Escribe el número completo"></div><button class="btn block" type="submit">Consultar estado ${icon('arrow', 'sm')}</button></form><aside class="panel"><h2>¿Dónde encuentro el número?</h2><div class="spec-list"><div class="spec">${icon('package', 'sm')}<div><b>Pedido o entrega</b><span>En el mensaje o comprobante de confirmación.</span></div></div><div class="spec">${icon('tool', 'sm')}<div><b>Servicio técnico</b><span>En la orden recibida al dejar tu equipo.</span></div></div><div class="spec">${icon('shield', 'sm')}<div><b>Información protegida</b><span>El seguimiento público no muestra datos personales.</span></div></div></div><a class="btn pink block" style="margin-top:16px" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} Pedir ayuda</a></aside></div></main>`;
  }
  function profileView(settingsOnly = false) {
    const profile = getCustomerProfile();
    const emailSelected = profile.notifications !== 'whatsapp' ? ' selected' : '';
    const whatsappSelected = profile.notifications === 'whatsapp' ? ' selected' : '';
    return `<main class="page customer-area">${breadcrumbs([{ label: 'Mi cuenta', path: '/cuenta' }, { label: settingsOnly ? 'Ajustes' : 'Mi perfil' }])}<div class="page-title"><div><p class="eyebrow">Datos en este dispositivo</p><h1>${settingsOnly ? 'Ajustes del perfil' : 'Mi perfil'}</h1><p>Información local usada para completar solicitudes y reservas más rápido.</p></div></div><form class="panel customer-profile-form" data-customer-profile><h2>Datos de contacto</h2><div class="form-row"><div class="field"><label for="profile-name">Nombre completo</label><input id="profile-name" name="name" value="${esc(profile.name)}" autocomplete="name"></div><div class="field"><label for="profile-email">Correo electrónico</label><input id="profile-email" name="email" type="email" value="${esc(profile.email)}" autocomplete="email"></div></div><div class="form-row"><div class="field"><label for="profile-phone">Teléfono</label><input id="profile-phone" name="phone" value="${esc(profile.phone)}" inputmode="tel" autocomplete="tel"></div><div class="field"><label for="profile-address">Dirección o zona</label><input id="profile-address" name="address" value="${esc(profile.address)}" autocomplete="street-address"></div></div><h2>Preferencias</h2><div class="field"><label for="profile-notifications">Canal preferido de contacto</label><select id="profile-notifications" name="notifications"><option value="email"${emailSelected}>Correo electrónico</option><option value="whatsapp"${whatsappSelected}>WhatsApp</option></select></div><label class="profile-check"><input type="checkbox" name="updates"${profile.updates === true ? ' checked' : ''}> <span class="consent-txt">Acepto recibir mensajes de marketing de EZEMTECH LLC por <b>WhatsApp, SMS y correo electrónico</b> al número y correo que he facilitado, incluidos mensajes enviados con sistemas automatizados. <b>Este consentimiento no es condición para comprar ningún producto ni contratar ningún servicio.</b> Hasta 4 mensajes al mes; pueden aplicarse tarifas de tu operador. Puedes darte de baja respondiendo <b>BAJA</b> o <b>STOP</b>, o escribiendo a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a>.</span></label><div class="profile-actions"><button class="btn" type="submit">Guardar cambios</button><a class="btn ghost" data-route href="/cuenta">Cancelar</a></div><button class="text-danger" type="button" data-clear-customer>Borrar perfil e historial de este dispositivo</button><p class="customer-privacy-note">Estos datos aún no se sincronizan con una cuenta en línea.</p></form></main>`;
  }
  function favoritesView() {
    const favorites = getFavorites();
    const products = state.products.filter((product) => favorites.includes(product.id));
    return `<main class="page"><div class="page-title"><div><p class="eyebrow">Guardados</p><h1>Favoritos</h1><p>Productos que guardaste para revisar más tarde.</p></div></div>${products.length ? `<div class="product-grid">${products.map(productCard).join('')}</div>` : emptyState('heart', 'Aún no tienes favoritos', 'Guarda productos del catálogo para encontrarlos fácilmente aquí.', '/productos', 'Ver productos')}</main>`;
  }
  function simpleInfoView(type) {
    const pages = {
      pedidos: ['Mis pedidos', 'Consulta las solicitudes realizadas desde la web pública.', 'package'],
      pedido: ['Seguimiento de pedido', 'Consulta el estado y las actualizaciones de tu solicitud.', 'package'],
      'mis-servicios': ['Mis servicios técnicos', 'Consulta tus solicitudes guardadas y confirma cada reserva con nuestro equipo.', 'tool'],
      direcciones: ['Direcciones', 'Gestiona en este dispositivo la información necesaria para visitas técnicas.', 'map'],
      pagos: ['Pagos en línea', 'Stripe, Google Pay y PayPal se conectarán en una siguiente etapa. Por ahora no realizamos cobros automáticos desde esta web.', 'cart'],
      notificaciones: ['Notificaciones', 'Mantente al tanto de pedidos, servicios y novedades.', 'bell'],
      configuracion: ['Configuración', 'Ajusta las preferencias de tu perfil de cliente.', 'settings'],
      recursos: ['Recursos y guías', 'Consejos prácticos para cuidar y aprovechar mejor tu tecnología.', 'help'],
      nosotros: ['Acerca de EZEMTECH', 'Tecnología y soporte profesional para hogares, oficinas y negocios.', 'briefcase'],
      legal: ['Legal y políticas', 'Información de términos, privacidad, envío y devoluciones.', 'lock'],
      ayuda: ['Centro de ayuda', 'Elige el canal que prefieras y nuestro equipo te atenderá rápido.', 'help']
    };
    const [title, intro, iconName] = pages[type] || pages.ayuda;
    if (type === 'legal') return `<main class="page"><section class="info-hero"><p class="eyebrow" >EZEMTECH LLC</p><h1>${title}</h1><p>${intro}</p></section><section class="section legal-content"><p style="color:#64748b">Última actualización: 23 de julio de 2026 · EZEMTECH LLC, New Jersey, EE. UU.</p><h2>Política de Privacidad</h2><p>El responsable del tratamiento es EZEMTECH LLC (New Jersey, EE. UU.). Contacto de privacidad: <a href="mailto:support@ezemtech.com">support@ezemtech.com</a>.</p><p><b>Datos que recopilamos:</b> nombre, teléfono, correo, dirección (para visitas o envíos), detalles del equipo y de tus pedidos. <b>Hoy no procesamos pagos en línea en este sitio:</b> los pedidos se confirman contigo por WhatsApp o correo. Cuando activemos el pago con tarjeta lo procesarán Stripe y PayPal, nunca EZEMTECH, y actualizaremos esta política antes de hacerlo.</p><p><b>Uso y base legal (GDPR art. 6):</b> prestar el servicio o cumplir el contrato, interés legítimo (seguridad y mejora), consentimiento (marketing) y obligaciones legales. No vendemos ni alquilamos tu información personal.</p><p><b>Con quién la compartimos:</b> solo proveedores necesarios — Stripe y PayPal (pagos), EasyPost y los transportistas USPS/UPS/FedEx (envíos), Cloudflare (entrega y seguridad) y, si usas el inicio de sesión social, Google o Facebook.</p><p><b>Dónde están tus datos:</b> nuestros servidores y proveedores están en Estados Unidos. EZEMTECH LLC vende y presta servicio únicamente dentro de EE. UU.: no dirigimos nuestra oferta comercial a la Unión Europea ni al Reino Unido y no realizamos envíos fuera de EE. UU.</p><p><b>Seguridad y retención:</b> todo el tráfico del sitio viaja cifrado (HTTPS/TLS) y el acceso a los sistemas internos está restringido y auditado; conservamos los datos solo el tiempo necesario y para cumplir obligaciones legales. Ningún sistema es infalible: si detectamos una brecha que afecte a tus datos personales, te lo notificaremos conforme a N.J.S.A. 56:8-163.</p><h2>Tus derechos</h2><p>Con independencia de dónde vivas, y aunque no estemos legalmente obligados a ello, te concedemos voluntariamente estos derechos:</p><p><b>Estilo GDPR (UE / Reino Unido):</b> acceso, rectificación, supresión, limitación, oposición y portabilidad; puedes retirar tu consentimiento y reclamar ante tu autoridad de control.</p><p><b>CCPA / CPRA (California y estados similares):</b> saber qué datos recopilamos, acceder a ellos, corregirlos y eliminarlos, sin recibir un trato discriminatorio. No vendemos ni "compartimos" tu información personal.</p><h2>Cómo ejercer tus derechos</h2><p>Escríbenos a <a href="mailto:support@ezemtech.com?subject=Solicitud%20sobre%20mis%20datos%20personales&amp;body=Tipo%20de%20solicitud%20(acceso%20%2F%20correcci%C3%B3n%20%2F%20eliminaci%C3%B3n%20%2F%20copia%20de%20mis%20datos)%3A%0A%0ANombre%20completo%3A%0ACorreo%20o%20tel%C3%A9fono%20con%20el%20que%20nos%20contactaste%3A%0A%0A">support@ezemtech.com</a> o por WhatsApp al +1 (646) 842-2766, indicando qué quieres (acceso, corrección, eliminación o copia de tus datos) y el correo o teléfono con el que nos contactaste, para poder verificar que eres tú.</p><p><b>Plazos que cumplimos:</b> acusamos recibo en <b>10 días hábiles</b> y resolvemos en un máximo de <b>45 días naturales</b>. Si necesitamos más tiempo por complejidad, te lo comunicamos antes de que venza ese plazo y no excederemos 90 días en total. <b>No cobramos por ello</b> y no te trataremos de forma distinta por ejercer tus derechos.</p><p>Si tienes una cuenta, puedes además borrar tu perfil y tu historial de este dispositivo desde <a data-route href="/perfil">Mi perfil</a> en cualquier momento.</p><h2>Términos y Condiciones</h2><p>Al usar ezemtech.com o contratar nuestros servicios aceptas estos términos. Los precios pueden variar según el diagnóstico; te informamos el costo antes de empezar. Los servicios incluyen garantía sobre el trabajo; los productos siguen la garantía del fabricante. Recomendamos respaldar tus archivos antes de cualquier servicio; en la medida permitida por la ley, EZEMTECH LLC no responde por pérdida de datos previa ni daños indirectos, y su responsabilidad total se limita al monto pagado. Estos términos se rigen por las leyes del Estado de New Jersey y las leyes federales de EE. UU.</p><p><b>Nada en estos Términos limita ni excluye la responsabilidad de EZEMTECH LLC por dolo, negligencia grave, muerte o lesiones personales, ni ningún derecho que la legislación de New Jersey o federal conceda al consumidor y que no pueda excluirse ni limitarse.</b> Si alguna disposición resultara inválida o inaplicable, el resto seguirá en vigor.</p><h2>Cookies</h2><p>Usamos únicamente cookies estrictamente necesarias (sesión, idioma y seguridad). No usamos cookies de publicidad ni vendemos datos de navegación.</p><h2>Envío y Devoluciones</h2><p>Los envíos se realizan por USPS, UPS y FedEx (vía EasyPost). Las compras en Amazon u otras plataformas se rigen por sus políticas. Para cambios o devoluciones, escríbenos a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a> o por WhatsApp al +1 646 842 2766.</p><h2>Registro de la empresa</h2><p>EZEMTECH LLC es una sociedad de responsabilidad limitada (<i>Limited Liability Company</i>) constituida y registrada en el <b>Estado de New Jersey, Estados Unidos</b>. Prestamos servicios técnicos en New Jersey y sus alrededores, y vendemos productos con envío dentro de EE. UU.</p><h2>Garantías</h2><p><b>Servicios técnicos:</b> la mano de obra tiene una garantía limitada de <b>30 días</b> sobre la misma falla reparada, siempre que no exista manipulación de terceros ni daño posterior. <b>Productos:</b> se rigen por la garantía del fabricante; los plazos y coberturas los define cada marca. Conserva tu factura o comprobante como prueba de compra.</p><h2>Devoluciones y reembolsos</h2><p>Aceptamos devoluciones de productos dentro de los <b>30 días</b> posteriores a la entrega, sin usar, en su empaque original y con su comprobante. Algunos artículos no son retornables por higiene o seguridad (por ejemplo, audífonos abiertos, software activado o artículos personalizados). Los reembolsos se emiten al mismo método de pago dentro de <b>5–10 días hábiles</b> tras recibir y revisar el producto; los costos de envío no se reembolsan salvo error nuestro. Los servicios técnicos ya prestados no son reembolsables, pero corregimos sin costo cualquier falla cubierta por la garantía de mano de obra.</p><h2>Servicios técnicos y soporte remoto</h2><p>Al solicitar soporte remoto <b>autorizas</b> a un técnico de EZEMTECH a conectarse a tu equipo mediante software seguro y supervisado, únicamente para el diagnóstico o servicio acordado; puedes finalizar la sesión en cualquier momento. <b>Respaldo de datos:</b> es tu responsabilidad respaldar tu información antes de cualquier servicio. En la medida permitida por la ley, EZEMTECH LLC no responde por pérdida de datos previa al servicio. No accedemos a tu equipo sin tu autorización.</p><h2>Impuestos</h2><p>Los precios mostrados no incluyen impuestos salvo indicación en contrario. Cuando corresponde, se aplica el impuesto sobre las ventas del Estado de New Jersey (<i>New Jersey Sales Tax</i>) u otros impuestos aplicables según tu jurisdicción, reflejados en el total antes de pagar.</p><h2>Uso aceptable del sitio</h2><p>Te comprometes a usar ezemtech.com de forma lícita: sin vulnerar su seguridad, sin compras fraudulentas y sin suplantar a otras personas. Podemos suspender el acceso ante un uso indebido.</p><h2>Garantía de satisfacción</h2><p>Queremos que compres con confianza. Si un producto llega defectuoso, dañado o no coincide con su descripción, contáctanos dentro de los <b>30 días</b> y lo resolvemos con reemplazo, reparación o reembolso, sin costo de envío para ti cuando el error sea nuestro. En servicios técnicos, si la falla reparada reaparece dentro de la garantía de mano de obra, la corregimos sin costo.</p><h2>Precios, disponibilidad y pedidos</h2><p>Nos esforzamos por mostrar precios y existencias exactos, pero pueden cambiar sin previo aviso. Si detectamos un error evidente de precio o falta de stock después de tu pedido, te avisamos y podrás confirmar el nuevo precio o cancelar sin cargo. La confirmación de un pedido no implica su aceptación hasta verificar disponibilidad y pago.</p><h2>Compras a través de Amazon y otras plataformas</h2><p>Algunos productos se ofrecen mediante enlaces a Amazon u otros comercios. Cuando completas la compra en esas plataformas, la transacción, el envío, la garantía y las devoluciones se rigen por las <b>políticas de esa plataforma</b>, no por las de EZEMTECH. Las compras realizadas directamente en ezemtech.com se rigen por estas políticas.</p><h2>Propiedad intelectual</h2><p>El nombre, el logotipo, los textos, las imágenes y el diseño de EZEMTECH son propiedad de EZEMTECH LLC o de sus titulares y están protegidos por las leyes de EE. UU.; no los reproduzcas sin autorización. Las marcas de terceros (fabricantes, Amazon, etc.) pertenecen a sus respectivos dueños.</p><h2>Privacidad de menores</h2><p>Nuestros servicios están dirigidos a personas mayores de 18 años. No recopilamos a sabiendas datos de menores de 13 años (COPPA). Si crees que un menor nos proporcionó datos, escríbenos y los eliminaremos.</p><h2>Resolución de disputas y ley aplicable</h2><p>Estos términos y cualquier disputa relacionada se rigen por las leyes del <b>Estado de New Jersey</b> y las leyes federales de EE. UU., sin aplicar normas de conflicto de leyes. Antes de cualquier acción formal, ambas partes intentarán resolver el asunto de buena fe escribiendo a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a>. Las controversias no resueltas se someterán a los tribunales estatales o federales ubicados en New Jersey, salvo que la ley aplicable disponga otra cosa.</p><h2>Contacto</h2><p>EZEMTECH LLC — New Jersey, EE. UU. · <a href="mailto:support@ezemtech.com">support@ezemtech.com</a> · WhatsApp +1 646 842 2766. Usa estos mismos canales para ejercer tus derechos de privacidad o solicitar cambios y devoluciones.</p></section></main>`;
    const links = type === 'ayuda' ? `<a class="btn pink" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} WhatsApp</a><a class="btn light" href="mailto:${esc(state.config.email)}">${icon('share', 'sm')} Enviar correo</a>` : `<a class="btn" data-route href="/cuenta">${icon('user', 'sm')} Ir a Mi cuenta</a><a class="btn pink" href="https://wa.me/${encodeURIComponent(state.config.whatsapp)}" target="_blank" rel="noopener">${icon('phone', 'sm')} Hablar con soporte</a>`;
    return `<main class="page"><section class="info-hero"><p class="eyebrow" >EZEMTECH</p><h1>${title}</h1><p>${intro}</p><div class="hero-actions" style="margin-top:20px">${links}</div></section><section class="section"><div class="info-grid"><article class="info-card">${icon(iconName, 'lg')}<h2>Atención personalizada</h2><p>Recibe orientación para encontrar la mejor alternativa sin interrumpir tus canales habituales.</p></article><article class="info-card">${icon('shield', 'lg')}<h2>Información protegida</h2><p>La gestión de cuenta y datos sensibles se mantiene en los portales y procesos seguros existentes.</p></article><article class="info-card">${icon('calendar', 'lg')}<h2>Respuesta organizada</h2><p>Agenda una visita o soporte remoto y confirma directamente con el equipo.</p></article></div></section></main>`;
  }
  const INFO_PAGES = {
    nosotros: { title: 'Sobre EZEMTECH', intro: 'Tecnología y soporte profesional para hogares y negocios en New Jersey.', body: `<p>EZEMTECH LLC es una empresa registrada en el Estado de New Jersey, EE. UU., dedicada al soporte técnico y la venta de tecnología. Ayudamos a hogares, oficinas y negocios a mantener sus equipos funcionando.</p><p>Ofrecemos <b>soporte técnico remoto</b> seguro, <b>visitas técnicas a domicilio</b> en New Jersey, y <b>venta de equipos, accesorios y componentes</b> con envío dentro de EE. UU.</p><p>Nuestro compromiso: atención cercana, diagnósticos claros con el precio por adelantado y garantía sobre nuestro trabajo.</p>` },
    terminos: { title: 'Términos y Condiciones', intro: 'Las condiciones que rigen la compra de productos, la contratación de servicios y el uso de ezemtech.com.', body: `<p>EZEMTECH LLC es una sociedad de responsabilidad limitada (LLC) registrada en el Estado de New Jersey, EE. UU. Al comprar o contratar nuestros servicios aceptas estas condiciones.</p><p>Los precios pueden variar según el diagnóstico; te informamos el costo antes de empezar. Recomendamos respaldar tus archivos antes de cualquier servicio; en la medida permitida por la ley, EZEMTECH LLC no responde por pérdida de datos previa ni daños indirectos, y su responsabilidad total se limita al monto pagado.</p><p>El nombre, el logotipo y el contenido de EZEMTECH son propiedad de EZEMTECH LLC; las marcas de terceros pertenecen a sus dueños.</p><p>Estos términos se rigen por las leyes del Estado de New Jersey y de EE. UU. Las controversias se intentan resolver de buena fe escribiendo a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a> y, en su caso, ante los tribunales de New Jersey.</p>` },
    privacidad: { title: 'Política de Privacidad', intro: 'Cómo cuidamos y usamos tus datos personales.', body: `<p>Recopilamos nombre, teléfono, correo, dirección y detalles de tus pedidos o equipo. Los pagos con tarjeta los procesan Stripe y PayPal; <b>no guardamos el número de tu tarjeta</b>.</p><p>Usamos tus datos solo para prestarte el servicio, mejorar la seguridad y cumplir la ley. <b>No vendemos ni alquilamos tu información.</b> La compartimos únicamente con proveedores necesarios (pagos, envíos y Cloudflare).</p><p>Tienes derecho a acceder, corregir o eliminar tus datos (GDPR y CCPA/CPRA). Escríbenos a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a>.</p><p>Usamos solo cookies necesarias (sesión, idioma y seguridad) y no recopilamos a sabiendas datos de menores de 13 años (COPPA).</p>` },
    devoluciones: { title: 'Política de Devoluciones', intro: 'Cómo devolver un producto y recibir tu reembolso.', body: `<p>Aceptamos devoluciones dentro de <b>30 días</b> de la entrega, sin usar, en su empaque original y con su comprobante.</p><p>El reembolso se emite al mismo método de pago en <b>5–10 días hábiles</b> tras recibir y revisar el producto. El costo de envío no se reembolsa salvo error nuestro.</p><p>Algunos artículos no son retornables por higiene o seguridad (audífonos abiertos, software activado o artículos personalizados).</p><p><b>Garantía de satisfacción:</b> si un producto llega defectuoso, dañado o no coincide con su descripción, lo resolvemos con reemplazo, reparación o reembolso.</p>` },
    garantias: { title: 'Garantías', intro: 'Qué cubre la garantía de tus productos y servicios.', body: `<p><b>Servicios técnicos:</b> la mano de obra tiene una garantía de <b>30 días</b> sobre la misma falla reparada, siempre que no exista manipulación de terceros ni daño posterior.</p><p><b>Productos:</b> se rigen por la garantía del fabricante; conserva tu factura como prueba de compra.</p>` },
    envios: { title: 'Envíos', intro: 'Cómo y cuándo enviamos tus productos.', body: `<p>Enviamos dentro de EE. UU. por <b>USPS, UPS y FedEx</b>. El tiempo depende del transportista y el destino; te damos el estimado al confirmar el pedido.</p><p><b>Impuestos:</b> cuando corresponde, se aplica el impuesto sobre las ventas del Estado de New Jersey, reflejado en el total antes de pagar.</p>` },
    accesibilidad: { title: 'Accesibilidad', intro: 'Queremos que cualquier persona pueda usar ezemtech.com.', body: `<p>EZEMTECH LLC trabaja para que este sitio sea utilizable por todas las personas, incluidas las que navegan con lector de pantalla, sólo con teclado o con herramientas de ampliación.</p><h2>Norma de referencia</h2><p>Nos ajustamos a las <b>Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA</b>.</p><h2>Estado actual</h2><p>Revisamos el sitio de forma periódica con herramientas automáticas y con pruebas manuales de teclado. Sabemos que puede haber áreas que aún no cumplan del todo y las corregimos de forma continua.</p><h2>Si encuentras una barrera</h2><p>Escríbenos y te atenderemos por otro canal mientras lo resolvemos. Nos comprometemos a responder en un plazo de <b>5 días hábiles</b>.</p><p>Correo: <a href="mailto:support@ezemtech.com">support@ezemtech.com</a> · WhatsApp: +1 (646) 842-2766</p><h2>Vías alternativas</h2><p>Puedes completar cualquier compra, consulta o reserva de servicio por teléfono o WhatsApp, sin usar el sitio web.</p><p class="muted">Última revisión: agosto de 2026.</p>` },
    resenas: { title: 'Autenticidad de las reseñas', intro: 'Cómo tratamos las opiniones publicadas en este sitio.', body: `<p>Todas las calificaciones y reseñas que ves en ezemtech.com provienen de personas que compraron el producto o contrataron el servicio en EZEMTECH. <b>No generamos, compramos ni solicitamos reseñas a cambio de compensación, y no publicamos reseñas ficticias.</b></p><p>No filtramos ni ocultamos reseñas por ser negativas. Sólo retiramos contenido ilegal, ofensivo, ajeno al producto o que revele datos personales de terceros, con el mismo criterio para reseñas positivas y negativas.</p><p>Ni los empleados ni las personas vinculadas a EZEMTECH LLC publican reseñas sin identificar esa relación.</p><p><b>Cuando un producto todavía no tiene reseñas, lo decimos:</b> no mostramos ninguna calificación estimada, promediada ni provisional.</p><p>¿Crees que una reseña es falsa? Escríbenos a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a> y la revisaremos.</p>` },
    /* Los datos de identificación NO se escriben aquí: se leen del CMS
       (state.config) mediante los marcadores {{...}} que resuelve infoPageView().
       Así el dueño los rellena UNA vez en el ERP y nunca se publica un aviso
       legal con corchetes sin sustituir, que es peor que no tenerlo.
       La mención al Programa de Afiliados de Amazon se retiró: el catálogo
       público no contiene ni un solo enlace a Amazon (verificado el 2026-08-09
       sobre /data/catalogo_publico.json), así que declararla sería otra
       afirmación no sustanciada. La divulgación vuelve sola en cuanto un
       producto traiga un enlace a amazon.* — la genera afiliadoAviso(). */
    'aviso-legal': { title: 'Aviso legal', intro: 'Identificación del prestador y ámbito de la oferta.', body: `<p><b>Denominación:</b> EZEMTECH LLC</p><p><b>Forma jurídica:</b> Limited Liability Company constituida conforme a la legislación del Estado de New Jersey, Estados Unidos de América.</p><p><b>Domicilio:</b> {{DIRECCION}}</p><p><b>Registro:</b> New Jersey Division of Revenue and Enterprise Services{{ENTIDAD}}</p><p><b>Correo:</b> <a href="mailto:support@ezemtech.com">support@ezemtech.com</a> · <b>Teléfono / WhatsApp:</b> +1 (646) 842-2766</p><p><b>Ámbito de la oferta:</b> EZEMTECH LLC vende y presta servicio únicamente dentro de los Estados Unidos. No dirigimos nuestra oferta comercial a la Unión Europea ni al Reino Unido y no realizamos envíos fuera de EE. UU.</p>` }
  };
  /* Sustituye los marcadores de identificación por los datos reales del CMS.
     Si el dato no está configurado, se emite una frase honesta en vez de un
     corchete: un aviso legal con marcadores sin rellenar es peor que ninguno. */
  function datosPrestador(html) {
    const dir = String((state.config && state.config.address) || '').trim();
    const ent = String((state.config && (state.config.nj_entity_id || state.config.entity_id)) || '').trim();
    return String(html)
      .replace('{{DIRECCION}}', dir && !/^new jersey,?\s*(usa)?$/i.test(dir)
        ? esc(dir)
        : 'New Jersey, Estados Unidos. Puedes solicitar la dirección postal completa escribiendo a <a href="mailto:support@ezemtech.com">support@ezemtech.com</a>.')
      .replace('{{ENTIDAD}}', ent ? ` · <b>Número de entidad:</b> ${esc(ent)}` : '');
  }
  function infoPageView(slug) {
    const p = INFO_PAGES[slug];
    if (!p) return `<main class="page">${emptyState('help', 'Página no encontrada', 'La ruta solicitada no está disponible. Puedes volver al inicio.', '/', 'Ir al inicio')}</main>`;
    const related = Object.keys(INFO_PAGES).filter((k) => k !== slug).map((k) => `<a class="btn light" data-route href="/${k}" style="font-size:13px">${INFO_PAGES[k].title}</a>`).join('');
    return `<main class="page"><section class="info-hero"><p class="eyebrow" >EZEMTECH LLC · New Jersey, EE. UU.</p><h1>${p.title}</h1><p>${p.intro}</p></section><section class="section"><div style="max-width:820px;margin:0 auto;line-height:1.65">${datosPrestador(p.body)}<div style="margin-top:28px;padding-top:18px;border-top:1px solid rgba(130,150,190,.2)"><p style="opacity:.7;font-size:13px;margin-bottom:10px">Otros temas relacionados</p><div style="display:flex;gap:8px;flex-wrap:wrap">${related}</div></div></div></section></main>`;
  }
  const ARTICLES = [
    { slug: 'acelerar-pc', cat: 'Consejos', img: '/images/lab-1.jpg', read: '4 min', title: 'Cómo acelerar tu PC al máximo', excerpt: 'Recupera la velocidad de tu computadora con pasos simples que sí funcionan.', body: `<p>Con el tiempo toda computadora se siente más lenta. La buena noticia: casi siempre se puede recuperar gran parte de su velocidad sin gastar mucho. Estos son los pasos que aplicamos en EZEMTECH.</p><h3>1. Reinicia y controla el arranque</h3><p>Reiniciar cierra procesos atascados y libera memoria. Revisa los programas que se abren solos al encender (Administrador de tareas → Inicio) y desactiva los que no uses; son la causa más común de un arranque lento.</p><h3>2. Libera espacio en disco</h3><p>Un disco casi lleno frena todo el sistema. Deja al menos un 15% libre: borra temporales, vacía la papelera y desinstala programas que ya no usas.</p><h3>3. Cambia a un SSD (el mayor salto)</h3><p>Si tu equipo todavía usa disco mecánico (HDD), pasar a una unidad de estado sólido (SSD) es la mejora que más se nota: el sistema arranca en segundos y los programas abren al instante.</p><h3>4. Suma memoria RAM</h3><p>Si trabajas con muchas pestañas o programas a la vez, subir de 8 a 16 GB de RAM elimina los tirones.</p><h3>5. Revisa virus y el navegador</h3><p>El malware y el exceso de extensiones consumen recursos en segundo plano. Un análisis y una limpieza del navegador suelen devolver fluidez.</p><h3>6. Mantén todo actualizado</h3><p>Windows y los controladores actualizados corrigen fallos y mejoran el rendimiento y la seguridad.</p>` },
    { slug: 'elegir-laptop', cat: 'Guías', img: '/images/lab-2.jpg', read: '5 min', title: '¿Qué laptop es mejor para ti?', excerpt: 'Elige el equipo correcto según tu uso y presupuesto, sin pagar de más.', body: `<p>Elegir laptop es más fácil cuando partes de tu uso real, no de la ficha técnica. Esta guía te ayuda a decidir sin pagar de más.</p><h3>Primero: ¿para qué la vas a usar?</h3><p><b>Oficina y estudio:</b> navegar, documentos, videollamadas. <b>Creación:</b> diseño, edición de foto o video. <b>Gaming:</b> juegos exigentes. Cada uso pide componentes distintos.</p><h3>Procesador</h3><p>Para uso general, un Intel Core i5 o AMD Ryzen 5 recientes sobran. Para creación o gaming, apunta a i7 o Ryzen 7.</p><h3>Memoria RAM</h3><p><b>8 GB</b> es el mínimo cómodo hoy; <b>16 GB</b> es lo ideal si abres muchas cosas a la vez.</p><h3>Almacenamiento</h3><p>Elige siempre <b>SSD</b> (no HDD). 256 GB alcanza para lo básico; 512 GB da tranquilidad.</p><h3>Pantalla y batería</h3><p>Full HD (1920×1080) para ver bien; si viajas, prioriza peso ligero y buena autonomía.</p><h3>¿No sabes cuál elegir?</h3><p>Cuéntanos tu uso y tu presupuesto y te recomendamos el equipo justo, sin venderte de más.</p>` },
    { slug: 'senales-virus', cat: 'Seguridad', img: '/images/lab-3.jpg', read: '3 min', title: 'Señales de que tu computadora tiene un virus', excerpt: 'Reconoce a tiempo si tu equipo está infectado y qué hacer.', body: `<p>Un equipo infectado suele avisar. Reconocer las señales a tiempo evita pérdida de datos y fraudes.</p><h3>Señales típicas</h3><p>Lentitud repentina sin motivo, ventanas emergentes con publicidad, programas o barras que no instalaste, la página de inicio del navegador que cambia sola, el ventilador a máxima velocidad estando inactivo, o archivos que desaparecen o se cifran.</p><h3>Qué hacer de inmediato</h3><p>Desconéctate de internet para frenar la propagación, <b>no ingreses contraseñas ni datos bancarios</b>, y no pagues ningún "rescate" ni llames a números que aparezcan en ventanas de alerta (suelen ser estafas).</p><h3>Cómo limpiarlo</h3><p>Ejecuta un análisis con un antivirus confiable y actualizado. Si el equipo no arranca bien o el problema persiste, es mejor una limpieza profesional para no perder tus archivos.</p><h3>Cómo prevenir</h3><p>Mantén Windows actualizado, no abras adjuntos ni enlaces sospechosos, descarga solo de sitios oficiales y respalda tus datos con frecuencia.</p><p>En EZEMTECH hacemos eliminación de virus y puesta a punto, en remoto o a domicilio, cuidando tu información.</p>` },
    { slug: 'reparar-o-reemplazar', cat: 'Consejos', img: '/images/lab-1.jpg', read: '3 min', title: '¿Reparar o reemplazar tu equipo?', excerpt: 'Una regla simple para decidir entre arreglar o cambiar tu equipo.', body: `<p>¿Vale la pena reparar tu equipo o es momento de cambiarlo? Esta regla rápida te orienta.</p><h3>La regla del 50%</h3><p>Si la reparación cuesta más de la mitad de un equipo nuevo equivalente, normalmente conviene reemplazar. Si cuesta menos y el equipo no es muy viejo, repararlo es la opción inteligente.</p><h3>Considera la edad</h3><p>Menos de 4–5 años: casi siempre vale repararlo. Más viejo: evalúa si las piezas siguen disponibles y si el rendimiento te seguirá sirviendo.</p><h3>El tipo de falla importa</h3><p>Cambiar una batería, un disco por SSD o sumar RAM son inversiones que alargan años la vida útil. Una placa madre dañada, en cambio, suele inclinar la balanza a reemplazar.</p><p>¿No estás seguro? Te damos un diagnóstico honesto y el costo por adelantado, sin compromiso.</p>` }
  ];
  function articlesListView() {
    const styles = '<style>.art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:22px}.art-card{border:1px solid rgba(130,150,190,.18);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;background:rgba(130,150,190,.04);transition:.22s;display:flex;flex-direction:column}.art-card:hover{transform:translateY(-5px);box-shadow:0 16px 34px rgba(15,23,42,.14)}.art-card img{width:100%;height:170px;object-fit:cover}.art-b{padding:16px 18px}.art-chip{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#4f7bff;background:rgba(79,123,255,.12);padding:4px 10px;border-radius:999px;margin-bottom:8px}.art-card h3{margin:0 0 6px;font-size:17px}.art-card p{margin:0 0 10px;opacity:.72;font-size:13.5px;line-height:1.5}.art-more{color:#4f7bff;font-weight:700;font-size:13.5px}</style>';
    const grid = ARTICLES.map((a) => `<a class="art-card" data-route href="/recurso?id=${a.slug}"><img src="${a.img}" alt="${esc(a.title)}" loading="lazy" data-onerr="hide"><div class="art-b"><span class="art-chip">${a.cat}</span><h3>${a.title}</h3><p>${a.excerpt}</p><span class="art-more">Leer más →</span></div></a>`).join('');
    return `<main class="page">${styles}<section class="info-hero"><p class="eyebrow" >EZEMTECH</p><h1>Recursos y guías</h1><p>Consejos prácticos para cuidar y aprovechar mejor tu tecnología.</p></section><section class="section"><div class="art-grid">${grid}</div></section></main>`;
  }
  function articleView() {
    const id = query().get('id');
    const a = ARTICLES.find((x) => x.slug === id);
    if (!a) return articlesListView();
    const wa = `https://wa.me/${encodeURIComponent(state.config.whatsapp)}`;
    const otras = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3).map((x) => `<a class="art-card" data-route href="/recurso?id=${x.slug}"><img src="${x.img}" alt="${esc(x.title)}" loading="lazy" data-onerr="hide"><div class="art-b"><span class="art-chip">${x.cat}</span><h3>${x.title}</h3></div></a>`).join('');
    const styles = '<style>.art-hero-img{width:100%;max-height:340px;object-fit:cover;border-radius:20px;margin-bottom:10px}.art-chip{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#4f7bff;background:rgba(79,123,255,.12);padding:4px 10px;border-radius:999px}.art-read{max-width:760px;margin:0 auto;line-height:1.75;font-size:15.5px}.art-read h3{margin:26px 0 8px;font-size:19px}.art-cta{margin:34px auto 0;max-width:760px;text-align:center;padding:28px;border-radius:20px;background:linear-gradient(135deg,rgba(79,123,255,.12),rgba(168,85,247,.12));border:1px solid rgba(130,150,190,.2)}.art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px}.art-card{border:1px solid rgba(130,150,190,.18);border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;background:rgba(130,150,190,.04);transition:.2s}.art-card:hover{transform:translateY(-4px);box-shadow:0 12px 26px rgba(15,23,42,.12)}.art-card img{width:100%;height:120px;object-fit:cover}.art-b{padding:12px 14px}.art-card h3{margin:0;font-size:14.5px}</style>';
    return `<main class="page">${styles}<section class="section"><div style="max-width:760px;margin:0 auto">${breadcrumbs([{ label: 'Inicio', path: '/' }, { label: 'Recursos', path: '/recursos' }, { label: a.title }])}<img class="art-hero-img" src="${a.img}" alt="${esc(a.title)}" data-onerr="hide"><span class="art-chip">${a.cat}</span><h1 style="margin:12px 0 6px">${a.title}</h1><p style="opacity:.6;font-size:13px;margin:0 0 18px">Lectura de ${a.read} · EZEMTECH</p></div><div class="art-read">${a.body}</div><div class="art-cta"><h3 style="margin:0 0 6px">¿Quieres que lo hagamos por ti?</h3><p style="opacity:.8;margin:0 0 16px">Nuestro equipo te ayuda en remoto o a domicilio en New Jersey.</p><div class="hero-actions" style="justify-content:center"><a class="btn pink" href="${wa}" target="_blank" rel="noopener">${icon('phone', 'sm')} WhatsApp</a><a class="btn light" data-route href="/calendario">${icon('calendar', 'sm')} Agendar servicio</a></div></div><div style="max-width:900px;margin:40px auto 0"><h2 style="margin:0 0 16px">Más recursos</h2><div class="art-grid">${otras}</div></div></section></main>`;
  }
  function helpCenterView() {
    const wa = `https://wa.me/${encodeURIComponent(state.config.whatsapp)}`;
    const cards = [
      ['/productos', 'cart', 'Comprar productos', 'Explora el catálogo de equipos y accesorios con envío en EE. UU.', 'linear-gradient(135deg,#3b82f6,#2563eb)'],
      ['/calendario', 'calendar', 'Agendar visita técnica', 'Reserva la visita de un técnico en New Jersey.', 'linear-gradient(135deg,#ec4899,#db2777)'],
      ['/soporte-remoto', 'monitor', 'Soporte remoto', 'Nos conectamos de forma segura y resolvemos a distancia.', 'linear-gradient(135deg,#8b5cf6,#7c3aed)'],
      ['/seguimiento', 'package', 'Seguir mi pedido', 'Consulta el estado de tu pedido o servicio.', 'linear-gradient(135deg,#06b6d4,#0891b2)'],
      ['/facturas', 'user', 'Mis facturas', 'Ver, imprimir o descargar tus comprobantes.', 'linear-gradient(135deg,#6366f1,#4f46e5)'],
      ['/faq', 'help', 'Preguntas frecuentes', 'Las dudas más comunes, respondidas.', 'linear-gradient(135deg,#f59e0b,#ea580c)'],
      ['/terminos', 'lock', 'Términos y Condiciones', 'Compra, servicio, privacidad y uso del sitio.', 'linear-gradient(135deg,#10b981,#059669)'],
      ['/nosotros', 'shield', 'Sobre EZEMTECH', 'Quiénes somos y cómo te ayudamos.', 'linear-gradient(135deg,#0ea5e9,#0284c7)']
    ];
    const grid = cards.map((c) => `<a class="help-card" data-route href="${c[0]}"><div class="help-art" style="background:${c[4]}">${icon(c[1], 'lg')}</div><div class="help-body"><h3>${c[2]}</h3><p>${c[3]}</p></div></a>`).join('');
    const styles = '<style>'
      + '.help-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px}'
      + '.help-card{border:1px solid rgba(130,150,190,.18);border-radius:18px;overflow:hidden;text-decoration:none;color:inherit;background:rgba(130,150,190,.04);transition:.22s;display:flex;flex-direction:column}'
      + '.help-card:hover{transform:translateY(-5px);box-shadow:0 16px 34px rgba(15,23,42,.14);border-color:transparent}'
      + '.help-art{height:118px;display:flex;align-items:center;justify-content:center;color:#fff}'
      + '.help-art svg{width:46px;height:46px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.25))}'
      + '.help-body{padding:15px 18px 18px}'
      + '.help-body h3{margin:0 0 5px;font-size:16px;font-weight:800}'
      + '.help-body p{margin:0;opacity:.72;font-size:13.5px;line-height:1.5}'
      + '</style>';
    return `<main class="page">${styles}<section class="info-hero"><p class="eyebrow" >EZEMTECH</p><h1>Centro de ayuda</h1><p>Encuentra respuestas rápidas o habla con nuestro equipo. Estamos para ayudarte con tus compras y con tu tecnología.</p><div class="hero-actions" style="margin-top:20px"><a class="btn pink" href="${wa}" target="_blank" rel="noopener">${icon('phone', 'sm')} WhatsApp</a><a class="btn light" href="mailto:${esc(state.config.email)}">${icon('share', 'sm')} Enviar correo</a></div></section><section class="section"><div class="section-heading"><div><h2>¿Con qué necesitas ayuda?</h2></div></div><div class="help-grid">${grid}</div></section></main>`;
  }
  function faqView() {
    const wa = `https://wa.me/${encodeURIComponent(state.config.whatsapp)}`;
    const CATS = [
      { id: 'servicios', ic: 'tool', label: 'Servicios', qs: [
        ['¿Qué ofrece EZEMTECH?', 'Soporte técnico remoto y visitas técnicas a domicilio en New Jersey, además de venta de equipos, accesorios y componentes con envío dentro de EE. UU.'],
        ['¿En qué zona dan servicio?', 'Las visitas técnicas se realizan en New Jersey y sus alrededores. El soporte remoto está disponible en cualquier lugar de EE. UU. con conexión a internet.'],
        ['¿Cómo agendo una visita técnica?', 'Entra a “Agendar servicio”, elige el servicio y una fecha; confirmamos disponibilidad y el costo por WhatsApp antes de la visita.']
      ] },
      { id: 'soporte', ic: 'monitor', label: 'Soporte remoto', qs: [
        ['¿Cómo funciona el soporte remoto?', 'Autorizas a un técnico a conectarse a tu equipo con software seguro y supervisado, solo para el servicio acordado. Puedes terminar la sesión cuando quieras. Recomendamos respaldar tus datos antes.']
      ] },
      { id: 'compras', ic: 'cart', label: 'Compras y pagos', qs: [
        ['¿Qué métodos de pago aceptan?', 'Pago con tarjeta y PayPal en el checkout cuando está habilitado, o coordinando por WhatsApp. Los productos ofrecidos a través de Amazon se pagan directamente en Amazon.'],
        ['¿Puedo devolver un producto?', 'Sí. Aceptamos devoluciones dentro de 30 días de la entrega, sin usar, en su empaque original y con comprobante. El detalle está en “Política de Devoluciones”.']
      ] },
      { id: 'envios', ic: 'package', label: 'Envíos', qs: [
        ['¿Hacen envíos y cuánto tardan?', 'Sí, enviamos dentro de EE. UU. por USPS, UPS y FedEx. El tiempo depende del transportista y el destino; te damos el estimado al confirmar el pedido.']
      ] },
      { id: 'garantias', ic: 'shield', label: 'Garantías', qs: [
        ['¿Los productos tienen garantía?', 'La mano de obra de nuestros servicios tiene 30 días de garantía sobre la misma falla. Los productos se rigen por la garantía del fabricante.']
      ] },
      { id: 'cuenta', ic: 'user', label: 'Tu cuenta', qs: [
        ['¿Cómo sigo mi pedido o servicio?', 'Usa “Seguimiento” con tu número de pedido o servicio, o entra a “Mi cuenta” para ver tu historial y estado.'],
        ['¿Cómo obtengo mi factura?', 'En “Mi cuenta → Mis facturas” puedes verla, imprimirla, descargarla en PDF o enviarla por WhatsApp.']
      ] }
    ];
    const chips = CATS.map((c) => `<a class="faq-cat" href="#faq-${c.id}">${icon(c.ic, 'sm')} ${c.label}</a>`).join('');
    const groups = CATS.map((c) => `<div class="faq-group" id="faq-${c.id}"><h3 class="faq-gtitle"><span class="faq-badge">${icon(c.ic, 'sm')}</span>${c.label}</h3>${c.qs.map((q) => `<details class="faq-q"><summary>${q[0]}<span class="faq-chev">${icon('chevron', 'sm')}</span></summary><div class="faq-a">${q[1]}</div></details>`).join('')}</div>`).join('');
    const styles = '<style>'
      + '.faq-wrap{max-width:920px;margin:0 auto}'
      + '.faq-cats{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:4px 0 30px}'
      + '.faq-cat{display:inline-flex;align-items:center;gap:7px;padding:9px 15px;border-radius:999px;border:1px solid rgba(130,150,190,.28);font-weight:600;font-size:13px;text-decoration:none;color:inherit;background:rgba(130,150,190,.06);transition:.2s}'
      + '.faq-cat:hover{border-color:transparent;background:linear-gradient(135deg,#4f7bff,#a855f7);color:#fff;transform:translateY(-2px);box-shadow:0 8px 20px rgba(79,123,255,.32)}'
      + '.faq-cat svg{width:16px;height:16px}'
      + '.faq-group{margin:30px 0;scroll-margin-top:96px}'
      + '.faq-gtitle{display:flex;align-items:center;gap:12px;font-size:19px;font-weight:800;margin:0 0 14px}'
      + '.faq-badge{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:13px;background:linear-gradient(135deg,#4f7bff,#a855f7);color:#fff;flex:none;box-shadow:0 6px 16px rgba(79,123,255,.35)}'
      + '.faq-badge svg{width:20px;height:20px}'
      + '.faq-q{border:1px solid rgba(130,150,190,.24);border-radius:14px;margin:10px 0;overflow:hidden;background:rgba(130,150,190,.04);transition:.2s}'
      + '.faq-q:hover{border-color:rgba(79,123,255,.45);box-shadow:0 8px 22px rgba(15,23,42,.07);transform:translateY(-1px)}'
      + '.faq-q[open]{border-color:rgba(79,123,255,.6);background:rgba(79,123,255,.06)}'
      + '.faq-q summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;padding:16px 18px;font-weight:700;font-size:15px}'
      + '.faq-q summary::-webkit-details-marker{display:none}'
      + '.faq-chev{margin-left:auto;flex:none;opacity:.55;transition:transform .25s}'
      + '.faq-chev svg{width:18px;height:18px}'
      + '.faq-q[open] .faq-chev{transform:rotate(180deg)}'
      + '.faq-a{padding:2px 18px 18px 18px;line-height:1.66;opacity:.85;font-size:14px}'
      + '</style>';
    return `<main class="page">${styles}<section class="info-hero"><p class="eyebrow" >Centro de ayuda</p><h1>Preguntas frecuentes</h1><p>Elige un tema o abre la pregunta que buscas. Respuestas cortas y al grano.</p></section><section class="section"><div class="faq-wrap"><div class="faq-cats">${chips}</div>${groups}<div style="text-align:center;margin-top:34px;padding:26px;border-radius:18px;background:linear-gradient(135deg,rgba(79,123,255,.1),rgba(168,85,247,.1));border:1px solid rgba(130,150,190,.2)"><h3 style="margin:0 0 6px">¿No encontraste tu respuesta?</h3><p style="opacity:.8;margin:0 0 16px">Escríbenos y te ayudamos al instante.</p><div class="hero-actions" style="justify-content:center"><a class="btn pink" href="${wa}" target="_blank" rel="noopener">${icon('phone', 'sm')} WhatsApp</a><a class="btn light" data-route href="/ayuda">${icon('help', 'sm')} Centro de ayuda</a></div></div></div></section></main>`;
  }
  function facturasView() {
    return `<main class="page customer-area">${breadcrumbs([{ label: 'Mi cuenta', path: '/cuenta' }, { label: 'Mis facturas' }])}<div class="page-title"><div><p class="eyebrow">Área del cliente</p><h1>Mis facturas y comprobantes</h1><p>Tus facturas de EZEMTECH: visualiza, imprime, descarga en PDF o envía por WhatsApp.</p></div><a class="btn light" data-route href="/cuenta">${icon('user', 'sm')} Volver a Mi cuenta</a></div><div class="acct-live" id="acct-live"><p class="muted" style="font-size:13px">Cargando tus facturas…</p></div></main>`;
  }
  function viewFor(path) {
    /* MOVIL-PRO v20 (pedido del dueño): en el teléfono NO hay página de inicio —
       entrar al sitio abre directo la TIENDA. El escritorio conserva su portada. */
    /* CONVERSIÓN 2026-08-09: en móvil la portada seguía siendo el catálogo, así que
       el negocio de mayor margen y sin logística (reparación, soporte remoto, visita
       técnica) era INVISIBLE en el dispositivo dominante. Se antepone el dúo de
       servicios, que ya existía y estaba sin usar en móvil. */
    if (path === '/') return (window.matchMedia && window.matchMedia('(max-width: 767px)').matches) ? movilHomeView() : homeView();
    if (path === '/categorias') return categoriesView();
    if (path === '/productos') return productListView();
    if (path === '/ofertas') return productListView('offers');
    if (path === '/busqueda') return productListView('search');
    if (path === '/producto') return productDetailView();
    if (path === '/servicios') return servicesView();
    if (path === '/servicio') return serviceDetailView();
    if (path === '/calendario') return bookingView(false);
    if (path === '/soporte-remoto') return bookingView(true);
    if (path === '/carrito') return cartView();
    if (path === '/checkout') return checkoutView();
    if (path === '/confirmacion') return confirmationView();
    if (path === '/favoritos') return favoritesView();
    if (path === '/cuenta') return accountView();
    if (path === '/facturas') return facturasView();
    if (path === '/pedidos') return ordersView(false);
    if (path === '/pedido' || path === '/seguimiento') return trackingView();
    if (path === '/compras') return ordersView(true);
    if (path === '/perfil') return profileView(false);
    if (path === '/configuracion') return profileView(true);
    if (path === '/login') return authView('login');
    if (path === '/registro') return authView('register');
    if (path === '/recuperar') return authView('recover');
    if (path === '/legal') return infoPageView('terminos');
    if (INFO_PAGES[path.slice(1)]) return infoPageView(path.slice(1));
    if (path === '/recursos') return articlesListView();
    if (path === '/recurso') return articleView();
    if (path === '/ayuda') return helpCenterView();
    if (path === '/faq' || path === '/preguntas-frecuentes') return faqView();
    const informational = path.replace(/^\//, '');
    if (['mis-servicios', 'direcciones', 'pagos', 'notificaciones'].includes(informational)) return simpleInfoView(informational);
    return `<main class="page">${emptyState('help', 'Página no encontrada', 'La ruta solicitada no está disponible. Puedes volver al inicio.', '/', 'Ir al inicio')}</main>`;
  }
  function titleFor(path) {
    const titles = { '/': 'EZEMTECH — Tecnología y soporte', '/productos': 'Productos', '/servicios': 'Servicios técnicos', '/carrito': 'Carrito', '/checkout': 'Confirmar solicitud', '/cuenta': 'Mi cuenta', '/pedidos': 'Mis solicitudes', '/pedido': 'Seguimiento', '/seguimiento': 'Seguimiento', '/compras': 'Mis compras', '/facturas': 'Mis facturas', '/perfil': 'Mi perfil', '/configuracion': 'Ajustes del perfil', '/calendario': 'Agendar servicio', '/ayuda': 'Centro de ayuda', '/faq': 'Preguntas frecuentes', '/terminos': 'Términos y Condiciones', '/legal': 'Términos y Condiciones', '/privacidad': 'Política de Privacidad', '/devoluciones': 'Política de Devoluciones', '/garantias': 'Garantías', '/envios': 'Envíos', '/nosotros': 'Sobre EZEMTECH', '/recursos': 'Recursos y guías', '/recurso': 'Recurso' };
    return `${titles[path] || 'EZEMTECH'} | EZEMTECH`;
  }
  /* ===== Carrusel de portada editable desde el CMS del ERP (contrato EZEMTECH) =====
     El dueño edita banners en Sentinel → Web CMS (línea: imagen|título|texto|botón|enlace).
     Si hay banners publicados, aparecen bajo el hero de la portada; sin banners, no
     se pinta nada. DOM construido con esc()/safeUrl() (sin XSS). */
  function carruselCMS() {
    if (!diseno().carrusel) return '';   /* la plantilla puede prescindir del carrusel */
    const slides = (state.cms && Array.isArray(state.cms.carrusel)) ? state.cms.carrusel.filter((s) => s && (s.img || s.titulo)) : [];
    if (!slides.length) return '';
    const items = slides.map((s, i) => `<div class="carr-sl${i === 0 ? ' on' : ''}">${s.img ? `<img src="${esc(safeUrl(s.img, '/images/logo-banner.jpg'))}" alt="${esc(s.titulo || 'EZEMTECH')}" width="1200" height="340" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">` : ''}<div class="carr-cap">${s.titulo ? `<b>${esc(s.titulo)}</b>` : ''}${s.texto ? `<p>${esc(s.texto)}</p>` : ''}${(s.boton && s.enlace) ? `<a class="btn pink small" data-route href="${esc(safeUrl(s.enlace, '/'))}">${esc(s.boton)}</a>` : ''}</div></div>`).join('');
    const dots = slides.length > 1 ? `<div class="carr-dots">${slides.map((_, i) => `<button type="button" class="carr-dot${i === 0 ? ' on' : ''}" data-dot="${i}" aria-label="Banner ${i + 1}"></button>`).join('')}</div>` : '';
    return `<section class="carr" id="cmsCarr" aria-label="Promociones EZEMTECH">${items}${dots}</section>`;
  }
  function carrGo(i) {
    const c = document.getElementById('cmsCarr');
    if (!c) return;
    const sl = c.querySelectorAll('.carr-sl');
    if (!sl.length) return;
    window._carrIdx = ((i % sl.length) + sl.length) % sl.length;
    sl.forEach((el, k) => el.classList.toggle('on', k === window._carrIdx));
    c.querySelectorAll('.carr-dot').forEach((el, k) => el.classList.toggle('on', k === window._carrIdx));
  }
  window._carrIdx = 0;
  /* WCAG 2.2 SC 2.2.2 (Pause, Stop, Hide): el carrusel avanzaba cada 5 s sin
     forma de detenerlo y sin respetar prefers-reduced-motion (los otros tres
     temporizadores del archivo sí lo respetan). Ahora se detiene con la pestaña
     oculta, con reduced-motion, y mientras el puntero o el foco están dentro. */
  /* El avance automático y su ritmo se configuran en SENTINEL. El temporizador
     late cada segundo y decide, para que un cambio de ritmo se note sin recargar. */
  window._carrT = 0;
  setInterval(() => {
    const c = document.getElementById('cmsCarr');
    if (!c || document.hidden) return;
    let d;
    try { d = diseno(); } catch (e) { return; }
    if (!d.carrusel_auto) return;
    try { if (fxReduce()) return; } catch (e) {}
    if (c.matches(':hover') || c.contains(document.activeElement)) return;
    window._carrT += 1000;
    if (window._carrT < d.carrusel_ms) return;
    window._carrT = 0;
    carrGo((window._carrIdx || 0) + 1);
  }, 1000);
  document.addEventListener('click', (event) => {
    const dot = event.target.closest('.carr-dot');
    if (dot) carrGo(parseInt(dot.getAttribute('data-dot') || '0', 10));
  });
  /* ===== FLUIDO-PRO (2026-07-16): efectos de fluidez — capa ADITIVA, cero cambios de lógica =====
     fxNav: true cuando el próximo render es una NAVEGACIÓN (carga inicial, go(), popstate).
     En re-renders de estado (carrito/favoritos) NO se anima, para evitar parpadeos. */
  let fxNav = true;
  const fxReduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ===== IDIOMA + TEMA v28 (2026-07-16, pedido del dueño) =====
     Tema oscuro/blanco como Sentinel (html.dark + localStorage) y selector de
     idioma con banderas: la AUTO-TRADUCCIÓN usa el widget gratuito de Google
     Translate (se carga SOLO si el visitante elige otro idioma; costo cero). */
  const LANGS = [['es', '🇪🇸', 'Español'], ['en', '🇺🇸', 'English'], ['zh-CN', '🇨🇳', '中文'], ['ko', '🇰🇷', '한국어'], ['ja', '🇯🇵', '日本語'], ['ru', '🇷🇺', 'Русский'], ['it', '🇮🇹', 'Italiano'], ['fr', '🇫🇷', 'Français'], ['de', '🇩🇪', 'Deutsch'], ['ar', '🇸🇦', 'العربية'], ['ht', '🇭🇹', 'Kreyòl ayisyen'], ['bn', '🇧🇩', 'বাংলা'], ['pl', '🇵🇱', 'Polski'], ['hi', '🇮🇳', 'हिन्दी'], ['pt', '🇧🇷', 'Português'], ['yi', '🕎', 'ייִדיש']];
  const langFlag = () => { const code = storageGet('ezemtech-lang', 'es'); const found = LANGS.find((l) => l[0] === code); return found ? found[1] : '🌐'; };
  const themeIcon = () => icon(document.documentElement.classList.contains('dark') ? 'sun' : 'moon');
  function langPanel() {
    return `<div class="lang-drop" id="lang-drop" hidden style="display:none"><b class="lang-title">Idioma / Language</b>${LANGS.map(([code, flag, name]) => `<button type="button" data-lang="${code}"><span>${flag}</span>${name}</button>`).join('')}</div>`;
  }
  /* INGLÉS CURADO v28: diccionario ES→EN escrito a mano (cortés, claro, sin
     palabras rebuscadas — regla del dueño). Se aplica al elegir English; los
     nombres de productos/servicios del catálogo se conservan tal cual.
     Google Translate solo se usa para los DEMÁS idiomas. */
  const EN = {
    'Inicio': 'Home', 'Tienda': 'Store', 'Servicios': 'Services', 'Favoritos': 'Favorites', 'Mi cuenta': 'My account', 'Carrito': 'Cart', 'Buscar': 'Search', 'Categorías': 'Categories', 'Ofertas': 'Deals', 'Destacados': 'Featured', 'Todas las categorías': 'All categories', 'Todos los productos': 'All products', 'Ver todos los productos ›': 'See all products ›', 'Computadoras': 'Desktops', 'Componentes': 'Components', 'Impresoras': 'Printers', 'Redes': 'Networking', 'Accesorios': 'Accessories', 'Servicio remoto': 'Remote support', 'Visita técnica': 'On-site visit', 'Todos': 'All', 'Audio': 'Audio', 'Cables y adaptadores': 'Cables & adapters', 'Cámaras': 'Cameras', 'Smart Home': 'Smart Home', 'Explorar': 'Browse',
    'New Jersey, USA': 'New Jersey, USA', 'Soporte técnico profesional para hogares y empresas': 'Professional tech support for homes and businesses', 'Buscar productos, marcas y más...': 'Search products, brands and more...', 'Área del cliente': 'Customer area', 'Guardados': 'Saved', 'Instalar app': 'Install app',
    'Tecnología.': 'Technology.', 'Soporte y soluciones': 'Support & solutions', 'Soluciones': 'Solutions', 'sin límites': 'without limits', 'Venta de equipos, accesorios y componentes con el mejor': 'Computers, accessories and components, backed by the best', 'soporte técnico remoto': 'remote tech support', 'y visitas técnicas a domicilio.': 'and on-site visits at your place.', 'Comprar ahora': 'Buy now', 'Solicitar servicio': 'Request service', 'Garantía': 'Warranty', 'Envíos rápidos': 'Fast delivery', 'Soporte experto': 'Expert support', 'Atención segura': 'Safe service', '¿Necesitas ayuda ahora?': 'Need help right now?', 'Soporte remoto inmediato': 'Immediate remote support', 'Conexión segura': 'Secure connection', 'Diagnóstico rápido': 'Fast diagnosis', 'Solución efectiva': 'Effective solutions', 'Conectarme ahora': 'Connect me now', 'Atención inmediata por WhatsApp': 'Immediate help on WhatsApp',
    'Ofertas de tecnología': 'Tech deals', 'Equipos y accesorios al mejor precio': 'Devices and accessories at great prices', 'Soporte remoto HOY': 'Remote support TODAY', 'Te atendemos sin salir de casa': 'We help you without leaving home', 'Visita técnica en NJ': 'On-site visits in NJ', 'Agenda fecha y hora en 1 minuto': 'Book a date and time in 1 minute',
    'Ofertas destacadas': 'Featured deals', 'Productos y ofertas disponibles en nuestra tienda.': 'Products and deals available in our store.', 'Ver todas las ofertas': 'See all deals', 'Compra por categoría': 'Shop by category', 'Ver todas': 'See all', 'Ver productos': 'View products', '¿Por qué elegir EZEMTECH?': 'Why choose EZEMTECH?', 'Experiencia': 'Experience', 'Garantía total': 'Full warranty', 'Clientes felices': 'Happy clients', 'Servicio técnico en New Jersey': 'Tech service in New Jersey', 'Devoluciones según nuestra política': 'Returns under our policy', 'Respuesta directa con una persona': 'Talk directly to a person', 'Soporte remoto y a domicilio': 'Remote and on-site support', 'Atención en español e inglés': 'Service in Spanish and English', 'Agenda tu servicio técnico': 'Book your tech service', 'Visitas técnicas o soporte remoto.': 'On-site visits or remote support.', 'Soporte remoto': 'Remote support', 'Selecciona fecha y hora': 'Pick a date and time', 'Agendar ahora': 'Book now', 'Marcas que trabajamos': 'Brands we work with', 'Conocimiento que te ayuda': 'Knowledge that helps you', 'Ver todos los artículos': 'See all articles', 'Servicios técnicos': 'Tech services', 'Soluciones profesionales para hogares y empresas.': 'Professional solutions for homes and businesses.', 'Ver todos los servicios': 'See all services', 'Ver todos': 'See all', 'los servicios': 'services',
    'Envíos coordinados': 'Coordinated delivery', 'En New Jersey': 'In New Jersey', 'Atención clara': 'Clear communication', 'Antes de confirmar': 'Before you confirm', 'Datos protegidos': 'Protected data', 'Solo información necesaria': 'Only the information we need', 'Garantía informada': 'Clear warranty terms', 'Según producto o servicio': 'Per product or service', 'Soporte continuo': 'Ongoing support', 'Siempre disponible': 'Always available',
    'Catálogo EZEMTECH': 'EZEMTECH catalog', 'Productos': 'Products', 'Ver detalle': 'View details', 'Añadir al carrito': 'Add to cart', 'Disponible': 'Available', 'Consulta': 'Ask us', 'Consultar': 'Ask us', 'Disponible por consulta': 'Available on request', 'Atención EZEMTECH': 'EZEMTECH service', 'No encontramos productos': "We couldn't find any products", 'Prueba otra búsqueda o consulta con nuestro equipo.': 'Try another search or ask our team.', 'Solicitar ayuda': 'Get help', '¿Quieres una recomendación?': 'Would you like a recommendation?', 'Te ayudamos a elegir el producto que se adapte a tu necesidad.': "We'll help you choose the right product for your needs.", 'Búsqueda': 'Search', 'Producto de catálogo': 'Catalog product', 'Añadir a solicitud': 'Add to request', 'Comprar en Amazon': 'Buy on Amazon', 'Ver canal de compra': 'See where to buy', 'Pagar aquí (tarjeta / PayPal)': 'Pay here (card / PayPal)',
    'Elige cómo te ayudamos': 'Choose how we can help', 'Servicio profesional para hogares y empresas.': 'Professional service for homes and businesses.', 'Ver servicio': 'View service', 'Dos formas de ayudarte': 'Two ways to help you', 'Elige el canal que mejor se adapte a tu situación. Mismo equipo experto.': 'Choose the option that fits you best. Same expert team.', 'Nos conectamos a tu equipo de forma segura y resolvemos sin que salgas de casa.': 'We connect to your device securely and fix it while you stay home.', 'Un técnico profesional llega a tu hogar, oficina o negocio en New Jersey.': 'A professional technician comes to your home, office or business in New Jersey.', 'Conexión cifrada y supervisada': 'Encrypted, supervised connection', 'Diagnóstico en minutos': 'Diagnosis in minutes', 'Ideal para software, virus y configuración': 'Great for software, viruses and setup', 'Agenda con fecha y horario': 'Book a date and time', 'Hardware, redes e instalaciones': 'Hardware, networks and installations', 'Servicio para hogares y empresas': 'Service for homes and businesses', 'Iniciar soporte remoto': 'Start remote support', 'Agendar visita técnica': 'Book an on-site visit',
    'Reserva tu atención': 'Book your service', 'Reserva tu soporte remoto': 'Book your remote support', 'Agenda tu visita técnica': 'Book your on-site visit', 'Cuéntanos qué ocurre y coordinaremos una conexión segura para ayudarte.': "Tell us what's going on and we'll set up a secure connection to help you.", 'Selecciona una fecha preferida y confirmaremos el servicio por WhatsApp.': "Choose your preferred date and we'll confirm the visit on WhatsApp.", 'Nombre': 'Name', 'Teléfono / WhatsApp': 'Phone / WhatsApp', 'Tu nombre': 'Your name', 'Servicio': 'Service', 'Consulta general': 'General inquiry', '¿Qué sucede con tu equipo?': "What's going on with your device?", 'Describe el problema para preparar el soporte.': 'Describe the problem so we can get ready to help.', 'Fecha preferida': 'Preferred date', 'Horario preferido': 'Preferred time', 'Dirección o zona de servicio': 'Address or service area', 'Ciudad, dirección o referencia': 'City, address or landmark', 'Preparar solicitud en WhatsApp': 'Prepare request on WhatsApp', 'Cómo funciona': 'How it works', 'Eliges el tipo de ayuda y nos compartes tu necesidad.': 'Choose the type of help and tell us what you need.', 'Se abre WhatsApp con el mensaje preparado.': 'WhatsApp opens with your message ready to send.', 'Al enviarlo, confirmamos disponibilidad, costo y siguiente paso.': "Once you send it, we'll confirm availability, cost and next steps.", 'Sin pagos en este formulario': 'No payments on this form', 'No pedimos contraseñas ni realizamos cobros automáticos.': 'We never ask for passwords or charge automatically.', 'Servicios remotos disponibles': 'Available remote services', 'Servicios que ofrecemos en visita técnica': 'Services we offer on-site', 'Elige uno y el formulario quedará listo con tu selección.': 'Pick one and the form will be ready with your choice.', 'Reservar': 'Book', 'Agendar': 'Schedule', '✓ Seleccionado': '✓ Selected', 'Seleccionado': 'Selected', 'Precio a confirmar': 'Price to be confirmed', 'Compartir este servicio': 'Share this service', 'Agendar este servicio': 'Book this service', 'Agendar servicio': 'Book a service', 'Servicio profesional EZEMTECH.': 'Professional EZEMTECH service.', 'Características': 'Features', 'Elige tus opciones': 'Choose your options', 'Tu selección viaja con la solicitud para preparar el servicio.': 'Your selection travels with the request so we can prepare the service.',
    'Iniciar sesión': 'Sign in', 'Registrarme': 'Create account', 'Crear cuenta': 'Create account', 'Regístrate con tu correo o teléfono para agendar servicios y ver tu panel.': 'Sign up with your email or phone to book services and see your dashboard.', 'Entra con tu correo o teléfono para agendar y ver tu panel de cliente.': 'Sign in with your email or phone to book services and see your dashboard.', 'Correo o teléfono': 'Email or phone', 'Clave': 'Password', 'Repite la clave': 'Repeat password', '¿Olvidaste tu clave?': 'Forgot your password?', '¿Ya tienes cuenta?': 'Already have an account?', '¿Nuevo en EZEMTECH?': 'New to EZEMTECH?', 'Recuperar acceso': 'Recover access', 'Ayuda por WhatsApp': 'Help on WhatsApp', 'Crear una cuenta nueva': 'Create a new account', 'Cerrar sesión': 'Sign out', 'Cambiar clave': 'Change password', 'Clave actual': 'Current password', 'Clave nueva': 'New password', 'Actualizar clave': 'Update password', 'Mis pedidos': 'My orders', 'Solicitudes y pedidos de este dispositivo': 'Requests and orders from this device', 'Facturas y seguimiento': 'Invoices & tracking', 'Con tu número EZT ves y descargas tu factura': 'Use your EZT number to view and download your invoice', 'Formas de pago': 'Payment methods', 'Tarjeta, PayPal, Google Pay y WhatsApp': 'Card, PayPal, Google Pay and WhatsApp', 'Historial de compras': 'Purchase history', 'Compras guardadas en este dispositivo': 'Purchases saved on this device', 'Servicios contratados': 'My services', 'Reservas y atenciones técnicas': 'Bookings and service visits', 'Mi perfil': 'My profile', 'Datos de contacto y dirección': 'Contact details and address', 'Productos guardados': 'Saved products', 'Ajustes': 'Settings', 'Editar perfil': 'Edit profile', 'Ayuda con mi pedido': 'Help with my order', 'Seguir un pedido': 'Track an order', 'Seguir pedido o envío': 'Track order or delivery',
    'Confirmar productos': 'Confirm your order', 'Solicitud de compra': 'Purchase request', 'Datos de contacto': 'Contact details', 'Correo electrónico': 'Email address', 'Dirección de entrega': 'Delivery address', 'Calle, ciudad y código postal (New Jersey)': 'Street, city and ZIP code (New Jersey)', 'Nota para el equipo': 'Note for our team', 'Producto, entrega o instalación que necesitas.': 'Product, delivery or installation you need.', 'Confirmación por WhatsApp': 'Confirmation on WhatsApp', 'Esta solicitud no realiza ningún cobro. Recibirás la forma de pago después de confirmar el pedido.': "This request doesn't charge anything. You'll receive payment options after we confirm your order.", 'Enviar solicitud por WhatsApp': 'Send request on WhatsApp', 'Pagar aquí con tarjeta o PayPal': 'Pay here with card or PayPal', 'Resumen de la solicitud': 'Order summary', 'Total estimado': 'Estimated total', 'A confirmar': 'To be confirmed', 'Sin cobros automáticos': 'No automatic charges', 'Los pagos en línea quedan pendientes para una siguiente etapa.': 'Online payments will be enabled in a future stage.', 'Selección': 'Selection', 'Datos': 'Details', 'Confirmación': 'Confirmation',
    'Compra': 'Shop', 'Todos los productos': 'All products', 'Reparación de PC': 'PC repair', 'Visitas técnicas': 'On-site visits', 'Ayuda': 'Help', 'Centro de ayuda': 'Help center', 'Garantías y políticas': 'Warranty & policies', 'Preguntas frecuentes': 'FAQs', 'Contacto': 'Contact', 'Soluciones tecnológicas completas para hogares y empresas.': 'Complete technology solutions for homes and businesses.', '© 2026 EZEMTECH LLC. Todos los derechos reservados.': '© 2026 EZEMTECH LLC. All rights reserved.',
    'EZEMTECH — Tecnología y soporte': 'EZEMTECH — Technology & support',
    'Carrito vaciado.': 'Cart cleared.', 'Guardado en favoritos.': 'Saved to favorites.', 'Quitado de favoritos.': 'Removed from favorites.', 'Sesión iniciada.': 'Signed in.', 'Sesión cerrada.': 'Signed out.', 'Cuenta creada. ¡Bienvenido a EZEMTECH!': 'Account created. Welcome to EZEMTECH!', 'Inicia sesión o regístrate para agendar.': 'Please sign in or create an account to book.', 'Clave incorrecta.': 'Incorrect password.', 'Clave actualizada correctamente.': 'Password updated.', 'Enlace copiado para compartir.': 'Link copied, ready to share.', 'Tema oscuro activado.': 'Dark mode on.', 'Tema claro activado.': 'Light mode on.', 'Las claves no coinciden.': "The passwords don't match.", 'La clave debe tener al menos 6 caracteres.': 'The password must be at least 6 characters.', 'La clave nueva debe tener al menos 6 caracteres.': 'The new password must be at least 6 characters.', 'La clave actual no es correcta.': 'The current password is not correct.', 'No hay una cuenta con ese usuario en este dispositivo. Regístrate.': 'There is no account with that user on this device. Please sign up.', 'Escribe tu correo o teléfono.': 'Please enter your email or phone.', 'Sesión iniciada. Por seguridad cambia tu clave temporal ahora.': 'Signed in. For your security, please change your temporary password now.', 'Clave nueva guardada. Sesión iniciada.': 'New password saved. Signed in.', 'Tu sesión venció. Inicia sesión de nuevo.': 'Your session expired. Please sign in again.', 'Usuario o clave incorrectos.': 'Incorrect user or password.', 'Recuperar acceso': 'Recover access', 'Crea tu clave nueva': 'Create your new password', 'Cargando tu información…': 'Loading your information…', 'El enlace ya venció o ya fue usado. Pide uno nuevo.': 'The link expired or was already used. Please request a new one.',
    /* --- CATÁLOGO v30: servicios del ERP (nombres) --- */
    'Ampliación RAM': 'RAM upgrade', 'Cambio de batería': 'Battery replacement', 'Cambio de pantalla': 'Screen replacement', 'Configuración de impresoras': 'Printer setup', 'Diagnóstico completo': 'Full diagnosis', 'Eliminación de virus y malware': 'Virus & malware removal', 'Instalación de SSD': 'SSD installation', 'Instalación de sistema operativo': 'Operating system installation', 'Instalación red de oficina': 'Office network installation', 'Limpieza interna': 'Internal cleaning', 'Mantenimiento preventivo trimestral': 'Quarterly preventive maintenance', 'Recuperación de archivos': 'File recovery',
    /* servicios de respaldo estáticos (descripciones) */
    'Conexión segura y rápida para resolver tu problema.': 'A fast, secure connection to solve your problem.', 'Atención en tu hogar, oficina o negocio en New Jersey.': 'Service at your home, office or business in New Jersey.', 'Hardware y software con diagnóstico profesional.': 'Hardware and software with professional diagnosis.', 'Protección, limpieza y optimización completa.': 'Full protection, cleanup and optimization.', 'Instalación de Windows': 'Windows installation', 'Sistema y controladores listos para trabajar.': 'System and drivers ready for work.', 'Redes y Wi‑Fi': 'Networks & Wi‑Fi', 'Configuración de redes estables y seguras.': 'Stable, secure network setup.', 'Instalación de impresoras': 'Printer installation', 'Conectamos y dejamos tu impresora funcionando.': 'We connect your printer and leave it working.', 'Soporte a negocios': 'Business support', 'Mantenimiento y asistencia para equipos de trabajo.': 'Maintenance and support for work teams.', 'Reparación de PC': 'PC repair',
    /* --- CATÁLOGO v30: productos de muestra (títulos y descripciones) --- */
    'SSD NVMe 1TB instalado': '1TB NVMe SSD installed', 'Tu PC hasta 10× más rápida. Incluye instalación y clonado de datos.': 'Up to 10× faster PC. Installation and data cloning included.', 'Memoria RAM 16GB DDR4': '16GB DDR4 RAM', 'Multitarea fluida para trabajo, estudio y gaming. Instalación incluida.': 'Smooth multitasking for work, school and gaming. Installation included.', 'Batería nueva para laptop': 'New laptop battery', 'Recupera horas de autonomía. Diagnóstico y cambio profesional.': 'Get back hours of battery life. Professional diagnosis and replacement.', 'Cámara de seguridad WiFi 2K': '2K WiFi security camera', 'Vigila tu casa o negocio desde el teléfono. Configuración incluida.': 'Watch your home or business from your phone. Setup included.', 'Fuente de poder 650W 80+': '650W 80+ power supply', 'Energía estable y silenciosa para tu PC o setup gamer.': 'Stable, quiet power for your PC or gaming setup.', 'Windows 11 Pro instalado': 'Windows 11 Pro installed', 'Sistema original, actualizado y con tus programas listos para trabajar.': 'Genuine system, fully updated, with your programs ready for work.', 'Protección antivirus 1 año': '1-year antivirus protection', 'Blindaje completo contra virus y estafas. Instalado y configurado.': 'Full protection against viruses and scams. Installed and configured.', 'Diagnóstico completo de equipo': 'Full device diagnosis', 'Informe claro del estado real de tu PC o laptop y qué conviene hacer.': "A clear report on your device's real condition and what to do next.", 'SSD 500GB con clonado': '500GB SSD with data cloning', 'El salto de velocidad esencial para equipos lentos. Sin perder tus datos.': 'The essential speed upgrade for slow computers. Without losing your data.', 'Memoria RAM 8GB DDR4': '8GB DDR4 RAM', 'Mejora inmediata y económica para equipos básicos. Instalada.': 'An instant, affordable upgrade for basic computers. Installed.', 'Producto disponible mediante nuestro catálogo.': 'Product available through our catalog.', 'Conoce los detalles del producto y recibe orientación de nuestro equipo antes de comprar.': 'See the product details and get guidance from our team before you buy.'
  };
  /* Traduce la interfaz al inglés curado (nodos de texto + placeholders + aria).
     Los textos que no están en el diccionario (nombres de catálogo) se conservan. */
  function fxTranslate() {
    if (storageGet('ezemtech-lang', 'es') !== 'en') return;
    const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const clean = node.nodeValue.trim();
      if (clean && Object.prototype.hasOwnProperty.call(EN, clean)) { node.nodeValue = node.nodeValue.replace(clean, EN[clean]); return; }
      /* v30: las descripciones del ERP "X — servicio EZEMTECH" se traducen solas */
      if (clean && clean.indexOf('— servicio EZEMTECH') !== -1) {
        const base = clean.replace(/\s*— servicio EZEMTECH\s*$/, '').trim();
        node.nodeValue = node.nodeValue.replace(clean, (EN[base] || base) + ' — EZEMTECH service');
      }
    });
    app.querySelectorAll('[placeholder]').forEach((el) => { const val = el.getAttribute('placeholder'); if (EN[val]) el.setAttribute('placeholder', EN[val]); });
    app.querySelectorAll('[aria-label]').forEach((el) => { const val = el.getAttribute('aria-label'); if (EN[val]) el.setAttribute('aria-label', EN[val]); });
    if (EN[document.title]) document.title = EN[document.title];
  }
  function loadGoogleTranslate() {
    if (window._gtLoaded) return; window._gtLoaded = true;
    if (!document.getElementById('gt-holder')) { const holder = document.createElement('div'); holder.id = 'gt-holder'; document.body.appendChild(holder); }
    window.googleTranslateElementInit = function () { try { new window.google.translate.TranslateElement({ pageLanguage: 'es', autoDisplay: false }, 'gt-holder'); } catch (error) {} };
    const script = document.createElement('script'); script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'; document.head.appendChild(script);
  }
  function setLang(code) {
    const drop = document.getElementById('lang-drop');
    if (drop) { drop.hidden = true; drop.style.display = 'none'; } /* v31/v36 */
    storageSet('ezemtech-lang', code);
    /* WCAG 2.2 SC 3.1.1 (Language of Page): el documento declaraba lang="es"
       aunque el visitante tradujera. Los lectores de pantalla leían inglés con
       fonética española. Se declara el idioma real antes de recargar. */
    try { document.documentElement.setAttribute('lang', code); } catch (e) {}
    const base = location.hostname.split('.').slice(-2).join('.');
    if (code === 'es' || code === 'en') {
      /* español = original; inglés = diccionario curado propio (sin Google) */
      document.cookie = 'googtrans=;path=/;max-age=0';
      document.cookie = `googtrans=;path=/;domain=.${base};max-age=0`;
    } else {
      document.cookie = `googtrans=/es/${code};path=/`;
      document.cookie = `googtrans=/es/${code};path=/;domain=.${base}`;
    }
    location.reload();
  }

  /* ===== CUENTA LOCAL v23 (2026-07-16, pedido del dueño): candado de sesión =====
     Modelo de acceso: VER libre (tienda/servicios) — AGENDAR y MI CUENTA solo
     con sesión. La cuenta vive protegida EN ESTE DISPOSITIVO (clave con hash
     SHA-256, nunca en texto plano). La cuenta sincronizada multi-dispositivo
     con Google/Facebook es la fase backend aprobada siguiente: estos mismos
     datos se migrarán a ella. Aplica a ambas versiones (mismo motor SPA). */
  /* CUENTA REAL v37 (2026-07-17): la cuenta vive en el SERVIDOR EZEMTECH
     (web_clients + tokens Bearer revocables; la clave se guarda con PBKDF2 en
     el backend, jamás en texto plano ni en este dispositivo). Si el sistema
     está fuera de línea se avisa honesto y queda el flujo por número EZT. */
  const getAuth = () => storageGet('ezemtech-auth', null);
  const setAuth = (value) => storageSet('ezemtech-auth', value);
  const isLogged = () => { const auth = getAuth(); return !!(auth && auth.logged && auth.token); };
  const API_CLIENTE = 'https://ezemtech.us/api/cliente';
  const AVISO_OFFLINE = 'El sistema EZEMTECH está fuera de línea en este momento. Tu cuenta estará disponible cuando vuelva a estar en línea; mientras tanto puedes seguir tu pedido con tu número EZT o escribirnos por WhatsApp.';
  async function apiCliente(path, options) {
    const opts = options || {};
    const headers = { 'Content-Type': 'application/json' };
    const auth = getAuth();
    if (auth && auth.token) headers.Authorization = 'Bearer ' + auth.token;
    try {
      const response = await fetch(API_CLIENTE + path, { method: opts.method || (opts.body ? 'POST' : 'GET'), headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
      if (!response.ok) { try { return await response.json(); } catch (_) { return { ok: false, error: 'servidor' }; } }
      return await response.json();
    } catch (error) { return { ok: false, offline: true }; }
  }
  function guardarSesion(r) {
    setAuth({ token: r.token, user: r.usuario, name: r.nombre || '', role: r.role || 'cliente', must: !!r.must_change_password, logged: true, created: Date.now() });
    try { syncPull(); } catch (e) {} /* trae carrito/favoritos de la cuenta (multi-dispositivo) */
  }
  async function submitRegister(form) {
    if (!legalOk(form)) return;
    const data = new FormData(form);
    const user = String(data.get('user') || '').trim().toLowerCase();
    const name = String(data.get('name') || '').trim();
    const pass = String(data.get('pass') || '');
    if (!user) { notify('Escribe tu correo o teléfono.'); return; }
    if (pass.length < 6) { notify('La clave debe tener al menos 6 caracteres.'); return; }
    if (pass !== String(data.get('pass2') || '')) { notify('Las claves no coinciden.'); return; }
    const r = await apiCliente('/registro', { body: { nombre: name, usuario: user, clave: pass } });
    if (r.offline) { notify(AVISO_OFFLINE); return; }
    if (!r.ok) { notify(r.mensaje || 'No se pudo crear la cuenta. Revisa los datos.'); return; }
    guardarSesion(r);
    const profile = getCustomerProfile();
    const isMail = user.includes('@');
    setCustomerProfile({ ...profile, name: name || profile.name || '', email: isMail ? user : (profile.email || ''), phone: !isMail ? user : (profile.phone || '') });
    notify('Cuenta creada. ¡Bienvenido a EZEMTECH!');
    go(query().get('next') || '/cuenta');
  }
  async function submitLogin(form) {
    const data = new FormData(form);
    const r = await apiCliente('/login', { body: { usuario: String(data.get('user') || '').trim().toLowerCase(), clave: String(data.get('pass') || '') } });
    if (r.offline) { notify(AVISO_OFFLINE); return; }
    if (!r.ok) { notify(r.mensaje || 'Usuario o clave incorrectos.'); return; }
    guardarSesion(r);
    notify(r.must_change_password ? 'Sesión iniciada. Por seguridad cambia tu clave temporal ahora.' : 'Sesión iniciada.');
    go(query().get('next') || '/cuenta');
  }
  function logoutCliente() {
    try { apiCliente('/logout', { method: 'POST', body: {} }); } catch (error) { /* revocación best-effort */ }
    setAuth(null);
    fxNav = true; render(); notify('Sesión cerrada.');
    go('/login');
  }
  async function submitChangePass(form) {
    const data = new FormData(form);
    const nueva = String(data.get('nueva') || '');
    if (nueva.length < 6) { notify('La clave nueva debe tener al menos 6 caracteres.'); return; }
    const r = await apiCliente('/clave', { body: { actual: String(data.get('actual') || ''), nueva } });
    if (r.offline) { notify(AVISO_OFFLINE); return; }
    if (!r.ok) { notify(r.mensaje || 'La clave actual no es correcta.'); return; }
    const auth = getAuth(); if (auth) setAuth({ ...auth, must: false });
    form.reset();
    notify('Clave actualizada correctamente.');
    cargarPanelCliente();
  }
  async function submitRecover(form) {
    const data = new FormData(form);
    const r = await apiCliente('/reset', { body: { email: String(data.get('email') || '').trim().toLowerCase() } });
    if (r.offline) { notify(AVISO_OFFLINE); return; }
    notify(r.mensaje || 'Si existe una cuenta con ese correo, enviamos un enlace de recuperación.');
  }
  async function submitResetNew(form) {
    const data = new FormData(form);
    const nueva = String(data.get('nueva') || '');
    if (nueva.length < 6) { notify('La clave nueva debe tener al menos 6 caracteres.'); return; }
    if (nueva !== String(data.get('nueva2') || '')) { notify('Las claves no coinciden.'); return; }
    const r = await apiCliente('/reset_confirmar', { body: { token: query().get('token') || '', nueva } });
    if (r.offline) { notify(AVISO_OFFLINE); return; }
    if (!r.ok) { notify(r.mensaje || 'El enlace ya venció o ya fue usado. Pide uno nuevo.'); return; }
    guardarSesion(r);
    notify('Clave nueva guardada. Sesión iniciada.');
    go('/cuenta');
  }
  /* Google/Facebook: los botones aparecen SOLO si el dueño configuró los
     CLIENT IDs (Configuración → clientes_web). Verificación server-side. */
  let clienteDisp = null;
  async function cargarDisponibleCliente() {
    if (clienteDisp) return clienteDisp;
    const r = await apiCliente('/disponible');
    clienteDisp = (r && r.ok) ? r : null;
    return clienteDisp;
  }
  async function oauthEntrar(provider, credencial) {
    const r = await apiCliente('/oauth', { body: { provider, credencial } });
    if (r.offline) { notify(AVISO_OFFLINE); return; }
    if (!r.ok) { notify('No se pudo validar el acceso. Intenta con tu correo y clave.'); return; }
    guardarSesion(r);
    notify('Sesión iniciada.');
    go(query().get('next') || '/cuenta');
  }
  function montarOauth() {
    const zona = document.getElementById('oauth-zone');
    if (!zona) return;
    cargarDisponibleCliente().then((disp) => {
      if (!disp) return;
      const partes = [];
      if (disp.google_client_id) partes.push('<div id="gsi-btn" style="display:flex;justify-content:center;margin-top:10px"></div>');
      if (disp.facebook_app_id) partes.push('<button class="btn light block" type="button" data-fb-login style="margin-top:9px">Continuar con Facebook</button>');
      if (!partes.length) return;
      zona.innerHTML = '<div class="divider">O continúa con</div>' + partes.join('');
      if (disp.google_client_id) {
        const listo = () => {
          try {
            window.google.accounts.id.initialize({ client_id: disp.google_client_id, callback: (resp) => oauthEntrar('google', resp.credential) });
            window.google.accounts.id.renderButton(document.getElementById('gsi-btn'), { theme: 'outline', size: 'large', shape: 'pill', width: 280 });
          } catch (error) { /* sin bloqueo */ }
        };
        if (window.google && window.google.accounts) listo();
        else { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = listo; document.head.appendChild(s); }
      }
      const fbBtn = zona.querySelector('[data-fb-login]');
      if (fbBtn) fbBtn.addEventListener('click', () => {
        const abrir = () => window.FB.login((resp) => { if (resp.authResponse && resp.authResponse.accessToken) oauthEntrar('facebook', resp.authResponse.accessToken); }, { scope: 'public_profile,email' });
        if (window.FB) { abrir(); return; }
        const s = document.createElement('script'); s.src = 'https://connect.facebook.net/es_LA/sdk.js'; s.async = true;
        s.onload = () => { window.FB.init({ appId: disp.facebook_app_id, version: 'v19.0' }); abrir(); };
        document.head.appendChild(s);
      });
    });
  }
  /* Panel vivo de Mi cuenta: datos REALES del servidor (facturas con enlace
     /v/ tokenizado, tickets, citas, pedidos web; el maestro ve cuentas). */
  function cargarPanelCliente() {
    const caja = document.getElementById('acct-live');
    if (!caja) return;
    const verCliente = query().get('cliente') || '';
    apiCliente('/mi-cuenta' + (verCliente ? ('?cliente=' + encodeURIComponent(verCliente)) : '')).then((r) => {
      if (r.offline) { caja.innerHTML = '<p class="muted" style="font-size:13px">' + esc(AVISO_OFFLINE) + '</p>'; return; }
      if (!r.ok) {
        if (r.error === 'sesion_invalida') { setAuth(null); fxNav = true; render(); notify('Tu sesión venció. Inicia sesión de nuevo.'); return; }
        caja.innerHTML = '<p class="muted" style="font-size:13px">No se pudo cargar tu información en este momento.</p>';
        return;
      }
      const filas = [];
      if (r.perfil && r.perfil.must_change_password) filas.push('<div class="acct-warn">🔐 Por seguridad, cambia tu clave temporal ahora en “Cambiar clave”.</div>');
      if (verCliente && r.maestro) filas.push('<div class="acct-warn">👑 Viendo el panel de <b>' + esc(r.perfil.usuario || '') + '</b> (solo lectura, auditado). <a class="text-link" data-route href="/cuenta">Volver a mi panel</a></div>');
      const lista = (titulo, items, fn) => { if (items && items.length) filas.push('<h3 class="acct-h">' + titulo + '</h3>' + items.map(fn).join('')); };
      lista('Facturas y compras', r.facturas, (x) => {
        var v = String(x.url || '');
        var d = v.replace('?t=', '/doc?t=');
        var grupo = (idioma, lang, ver, imprimir) => '<span class="acct-lang-group"><b>' + idioma + '</b>'
          + '<a class="acct-btn v" href="' + esc(d) + '&lang=' + lang + '" target="_blank" rel="noopener">' + ver + '</a>'
          + '<a class="acct-btn p" href="' + esc(d) + '&lang=' + lang + '&print=1" target="_blank" rel="noopener">' + imprimir + '</a>'
          + '<a class="acct-btn g" href="' + esc(d) + '&lang=' + lang + '&download=pdf" target="_blank" rel="noopener">PDF</a></span>';
        var acc = v ? ('<span class="acct-acts">'
          + grupo('Español', 'es', 'Ver', 'Imprimir')
          + grupo('English', 'en', 'View', 'Print')
          + '<a class="acct-btn w" href="https://wa.me/?text=' + encodeURIComponent('Factura ' + (x.sale_number || '') + ' EZEMTECH: ' + v) + '" target="_blank" rel="noopener">WhatsApp</a>'
          + '</span>') : '';
        return '<div class="acct-row"><b>' + esc(x.sale_number || '') + '</b><span>' + esc(x.created_at || '') + ' · $' + Number(x.total || 0).toFixed(2) + ' · ' + esc(x.payment_status || '') + '</span>' + acc + '</div>';
      });
      lista('Servicios y reparaciones', r.tickets, (x) => '<div class="acct-row"><b>' + esc(x.ticket_number || '') + '</b><span>' + esc([x.device_type, x.device_brand, x.device_model].filter(Boolean).join(' ')) + ' · ' + esc(x.status || '') + '</span>' + (x.url ? '<a class="text-link" href="' + esc(x.url) + '" target="_blank" rel="noopener">Seguimiento</a>' : '') + '</div>');
      lista('Citas agendadas', r.citas, (x) => '<div class="acct-row"><b>' + esc(x.title || x.appointment_number || '') + '</b><span>' + esc((x.appointment_date || '') + ' ' + (x.start_time || '')) + ' · ' + esc(x.status || '') + '</span></div>');
      lista('Pedidos web', r.pedidos_web, (x) => '<div class="acct-row"><b>' + esc(x.order_number || '') + '</b><span>' + esc(x.created_at || '') + ' · $' + Number(x.total || 0).toFixed(2) + ' · ' + esc(x.status || '') + '</span></div>');
      if (r.maestro && !verCliente && r.clientes_web && r.clientes_web.length) {
        filas.push('<h3 class="acct-h">👑 Cuentas de clientes (solo lectura, auditado)</h3>' + r.clientes_web.map((x) => '<div class="acct-row"><b>' + esc(x.identifier || '') + '</b><span>' + esc(x.name || '') + ' · alta ' + esc(x.created_at || '') + '</span><a class="text-link" data-route href="/cuenta?cliente=' + encodeURIComponent(x.id) + '">Ver panel</a></div>').join(''));
      }
      caja.innerHTML = filas.length ? filas.join('') : '<p class="muted" style="font-size:13px">Aún no hay movimientos ligados a tu cuenta. Cuando compres o agendes con este correo o teléfono, aparecerán aquí.</p>';
    });
  }

  /* FLUIDO-PRO v15 (2026-07-16): PROMOS elegidas en Sentinel→Web CMS (cms.promos).
     Coincidencia por nombre o ID, sin acentos. Nada simulado: sin lista no hay insignias. */
  function isPromo(product) {
    const list = (state.cms && Array.isArray(state.cms.promos)) ? state.cms.promos : [];
    if (!list.length) return false;
    const key = slug(`${product.id} ${product.title}`);
    return list.some((entry) => { const e = slug(entry); return !!e && key.includes(e); });
  }
  function promoFirst(products) {
    return products.slice().sort((a, b) => (isPromo(b) ? 1 : 0) - (isPromo(a) ? 1 : 0));
  }
  /* FLUIDO-PRO v15: video del servicio administrado desde Sentinel→Web CMS
     (líneas "servicio | url-de-youtube" en cms.videos_servicio). */
  function serviceVideoEmbed(service) {
    const lines = (state.cms && Array.isArray(state.cms.videos_servicio)) ? state.cms.videos_servicio : [];
    const key = slug(service.title);
    let url = '';
    lines.forEach((line) => {
      const parts = String(line).split('|').map((part) => part.trim());
      if (parts.length >= 2 && parts[1] && parts[0] && key.includes(slug(parts[0]))) url = parts[1];
    });
    const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,20})/);
    if (!m) return '';
    return `<div class="svc-video"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="Video: ${esc(service.title)}" loading="lazy" allowfullscreen frameborder="0" allow="accelerometer; encrypted-media; picture-in-picture"></iframe></div>`;
  }
  /* 2026-08-09: ELIMINADO fxCounters(). Animaba en cuenta ascendente las cifras
     de `.trust-stats b` («+3,500 clientes», «+8,900 servicios», «4.9 ★»). Esas
     cifras se retiraron por no estar sustanciadas (FTC Act §5 + FTC Policy
     Statement Regarding Advertising Substantiation), así que la animación se
     quedó sin nada que contar: hoy ahí pone «NJ», «Lun–Sáb», «30 días» y
     «WhatsApp». Se borra el observer, el requestAnimationFrame y el formateador
     en vez de dejarlos corriendo sobre texto. */
  function fxReveal() {
    if (!fxNav) return;
    fxNav = false;
    if (fxReduce() || !('IntersectionObserver' in window)) return;
    const nodes = app.querySelectorAll('.section-heading, .product-card, .service-card, .category-card, .stat-card, .ribbon-service, .resource-grid a, .panel, .trust-panel, .booking-panel, .assurance-bar span, .svc-duo-card, .tech-tile, .promo-card');
    if (!nodes.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('fx-in'); io.unobserve(entry.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    const seen = new Map();
    nodes.forEach((node) => {
      const parent = node.parentElement;
      const order = seen.get(parent) || 0;
      seen.set(parent, order + 1);
      node.classList.add('fx-r');
      node.style.transitionDelay = `${Math.min(order * 60, 420)}ms`;
      io.observe(node);
    });
  }

  /* FIX 2026-08-02: marca las vistas de reserva/agenda (/calendario y /soporte-remoto)
     para que el CSS movil oculte los botones flotantes y el CTA principal de reserva
     quede 100% visible y tocable. */
  function isReservaPath(path) { return path === '/calendario' || path === '/soporte-remoto'; }
  /* SEO 2026-08-03: datos estructurados (rich results de Google). Se inyecta un
     bloque JSON-LD de Producto + BreadcrumbList SOLO en la ficha de producto y se
     retira en el resto de rutas. Sin aggregateRating: no se declaran estrellas
     hasta que existan reseñas reales (política de Google contra rating inventado). */
  function setJsonLd(obj) {
    let el = document.getElementById('ld-dyn');
    if (!obj) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'ld-dyn'; document.head.appendChild(el); }
    el.textContent = JSON.stringify(obj);
  }
  function absUrl(u) { const s = String(u || ''); if (!s) return ''; if (/^https?:\/\//i.test(s)) return s; return 'https://ezemtech.com' + (s.charAt(0) === '/' ? s : '/' + s); }
  function productJsonLd(product) {
    if (!product) return null;
    const url = 'https://ezemtech.com/producto?id=' + encodeURIComponent(product.id);
    const imgs = productImages(product).map(absUrl).filter(Boolean);
    const node = { '@context': 'https://schema.org', '@type': 'Product', name: product.title || 'Producto EZEMTECH', description: String(product.description || 'Producto disponible en el catálogo de EZEMTECH.').slice(0, 400), brand: { '@type': 'Brand', name: product.brand || 'EZEMTECH' }, url };
    if (imgs.length) node.image = imgs;
    node.sku = String(product.sku || product.id);
    const price = Number(product.price);
    if (price > 0) node.offers = { '@type': 'Offer', price: price.toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', url, seller: { '@type': 'Organization', name: 'EZEMTECH LLC' } };
    return node;
  }
  function breadcrumbJsonLd(items) {
    return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => { const e = { '@type': 'ListItem', position: i + 1, name: it.name }; if (it.url) e.item = it.url; return e; }) };
  }
  function syncSeo(path) {
    if (path === '/producto') {
      const p = findProduct(query().get('id'));
      const pj = productJsonLd(p);
      if (pj) { setJsonLd([pj, breadcrumbJsonLd([{ name: 'Inicio', url: 'https://ezemtech.com/' }, { name: 'Productos', url: 'https://ezemtech.com/productos' }, { name: p.title }])]); return; }
    }
    setJsonLd(null);
  }
  /* ===== Carrito/favoritos ligados a la cuenta (2026-08-03, multi-dispositivo) =====
     Con sesión iniciada, el carrito y los favoritos se sincronizan con el ERP para
     estar en todos los dispositivos. localStorage sigue siendo el respaldo local. */
  let _syncTimer = null; let _syncing = false;
  function syncPush() {
    if (!isLogged() || _syncing) return;
    clearTimeout(_syncTimer);
    _syncTimer = setTimeout(() => { try { apiCliente('/estado', { body: { cart: getCart(), favorites: getFavorites() } }); } catch (e) {} }, 900);
  }
  async function syncPull() {
    if (!isLogged()) return;
    const r = await apiCliente('/estado');
    if (!r || !r.ok) return;
    _syncing = true;
    try {
      const favs = Array.from(new Set(getFavorites().concat(Array.isArray(r.favorites) ? r.favorites : [])));
      setFavorites(favs);
      if (!getCart().length && Array.isArray(r.cart) && r.cart.length) setCart(r.cart);
    } finally { _syncing = false; }
    try { apiCliente('/estado', { body: { cart: getCart(), favorites: getFavorites() } }); } catch (e) {}
    render();
  }
  /* ===== Reseñas reales de producto (2026-08-03) ===== */
  function ensureReviewCss() {
    if (document.getElementById('rev-css')) return;
    const st = document.createElement('style'); st.id = 'rev-css';
    st.textContent = '.reviews{margin-top:26px;border-top:1px solid #e8edf4;padding-top:20px}.rev-h{font-size:20px;margin:0 0 12px}.rev-summary{display:flex;align-items:center;gap:8px;margin-bottom:14px;font-size:15px}.rv-stars{letter-spacing:1px;color:#d0d7e2;white-space:nowrap}.rv-stars .rv-star.on{color:#f5a623}.rev-item{padding:12px 0;border-bottom:1px solid #eef2f7}.rev-item b{margin-left:8px;font-size:13px}.rev-date{margin-left:8px;font-size:11px}.rev-item p{margin:6px 0 0;font-size:13px;color:#53627c;line-height:1.6}.rev-form{margin-top:18px;background:#f7faff;border:1px solid #e4ecf7;border-radius:14px;padding:16px}.rev-form h3{margin:0 0 10px;font-size:15px}.rev-rate{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:13px}.rev-rate select{padding:8px 10px;border:1px solid #d5deea;border-radius:9px;font-size:14px}.rev-form textarea{width:100%;min-height:80px;border:1px solid #d5deea;border-radius:10px;padding:10px;font:inherit;font-size:14px;resize:vertical;box-sizing:border-box}.rev-form .btn{margin-top:10px}.rev-login{margin-top:16px}html.dark .rev-form{background:#101a30;border-color:#22314e}html.dark .rev-item,html.dark .reviews{border-color:#1c2740}';
    document.head.appendChild(st);
  }
  function starRow(n, cls) {
    const full = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    let s = '';
    for (let i = 1; i <= 5; i++) s += `<span class="rv-star${i <= full ? ' on' : ''}">★</span>`;
    return `<span class="rv-stars ${cls || ''}">${s}</span>`;
  }
  async function mountReviews() {
    const box = document.getElementById('rev-box');
    if (!box) return;
    ensureReviewCss();
    const pid = box.getAttribute('data-pid') || '';
    const r = await apiCliente('/resenas?product_id=' + encodeURIComponent(pid));
    if (!r || !r.ok) { box.innerHTML = '<h2 class="rev-h">Reseñas de clientes</h2><p class="muted" style="font-size:13px">Las reseñas estarán disponibles cuando el sistema esté en línea.</p>'; return; }
    const res = r.resumen || { promedio: 0, conteo: 0 };
    const items = Array.isArray(r.items) ? r.items : [];
    const resumen = res.conteo
      ? `<div class="rev-summary">${starRow(res.promedio)}<b>${Number(res.promedio).toFixed(1)}</b><span class="muted">· ${res.conteo} ${res.conteo === 1 ? 'reseña' : 'reseñas'}</span></div>`
      : '<p class="muted" style="font-size:13px">Aún no hay reseñas. ¡Sé el primero en opinar!</p>';
    const lista = items.map((it) => `<div class="rev-item">${starRow(it.rating)}<b>${esc(it.autor)}</b><span class="rev-date muted">${esc(String(it.fecha).slice(0, 10))}</span>${it.comentario ? `<p>${esc(it.comentario)}</p>` : ''}</div>`).join('');
    const form = isLogged()
      ? `<form class="rev-form" data-review-form><h3>Deja tu reseña</h3><div class="rev-rate"><label for="rev-rating">Tu calificación</label><select id="rev-rating" name="rating" required><option value="5">★★★★★ Excelente</option><option value="4">★★★★ Muy bueno</option><option value="3">★★★ Bueno</option><option value="2">★★ Regular</option><option value="1">★ Malo</option></select></div><textarea name="comment" maxlength="1000" placeholder="Cuenta tu experiencia con este producto (opcional)"></textarea><button class="btn pink" type="submit">Publicar reseña</button></form>`
      : `<div class="rev-login"><a class="btn light" data-route href="/login?next=${encodeURIComponent('/producto?id=' + pid)}">Inicia sesión para dejar tu reseña</a></div>`;
    box.innerHTML = `<h2 class="rev-h">Reseñas de clientes</h2>${resumen}${lista}${form}`;
    if (res.conteo && rawPath() === '/producto') {
      const p = findProduct(pid); const pj = productJsonLd(p);
      if (pj) {
        pj.aggregateRating = { '@type': 'AggregateRating', ratingValue: Number(res.promedio).toFixed(1), reviewCount: res.conteo, bestRating: 5, worstRating: 1 };
        if (items.length) pj.review = items.slice(0, 5).map((it) => ({ '@type': 'Review', author: { '@type': 'Person', name: it.autor }, reviewRating: { '@type': 'Rating', ratingValue: it.rating, bestRating: 5, worstRating: 1 }, reviewBody: it.comentario || '' }));
        setJsonLd([pj, breadcrumbJsonLd([{ name: 'Inicio', url: 'https://ezemtech.com/' }, { name: 'Productos', url: 'https://ezemtech.com/productos' }, { name: p.title }])]);
      }
    }
  }
  async function submitReview(form) {
    const data = new FormData(form);
    const box = document.getElementById('rev-box');
    const pid = box ? (box.getAttribute('data-pid') || '') : '';
    const r = await apiCliente('/resena', { body: { product_id: pid, rating: data.get('rating'), comment: String(data.get('comment') || '') } });
    if (r && r.offline) { notify(AVISO_OFFLINE); return; }
    if (!r || !r.ok) { notify((r && r.mensaje) || 'No se pudo enviar tu reseña.'); return; }
    notify(r.mensaje || '¡Gracias por tu reseña!');
    mountReviews();
  }
  function render() {
    const path = rawPath();
    document.title = titleFor(path);
    try { syncSeo(path); } catch (e) {}
    const dis = diseno();
    /* La plantilla y las columnas viajan como atributos del contenedor: el CSS
       decide la rejilla sin que haya que re-escribir ninguna vista. */
    app.innerHTML = `<div class="app-shell${isReservaPath(path) ? ' is-reserva' : ''}" data-plantilla="${esc(dis.preset)}" data-cols="${dis.columnas}">${desktopHeader(path)}${mobileHeader()}${viewFor(path)}${siteFooter()}${bottomNav(path)}${whatsappButton()}${langPanel()}${state.updateAvailable ? `<div class="update-banner"><div>${icon('download', 'lg')}</div><p><b>Hay una nueva versión disponible.</b><br>Actualiza para usar los últimos cambios.</p><button class="btn" data-update>Actualizar</button></div>` : ''}<div class="toast" id="toast" role="status" aria-live="polite"></div></div>`;
    fxTranslate(); /* v28: inglés curado si el visitante eligió English */
    fxReveal(); /* FLUIDO-PRO: revelado suave de secciones al navegar */
    montarOauth(); /* CUENTA REAL v37: botones Google/Facebook si hay CLIENT IDs */
    cargarPanelCliente(); /* CUENTA REAL v37: panel vivo de Mi cuenta */
    try { mountReviews(); } catch (e) {} /* reseñas reales en la ficha de producto */
    a11yRuta(path); /* WCAG 2.4.1 / 2.4.3 / 4.1.3 */
    try { montarHeroVideo(); } catch (e) {}
    try { aplicarTema(); } catch (e) {}
    try { montarCompartir(); } catch (e) {}
  }
  /* ===== ACCESIBILIDAD DE NAVEGACIÓN (2026-08-09) ==========================
     render() reescribe TODO #app con innerHTML. Antes de este bloque:
       · el foco del teclado caía al <body> tras cada navegación y había que
         re-tabular el header entero (9 enlaces) en cada página — SC 2.4.3;
       · el lector de pantalla nunca era informado del cambio de página — SC 4.1.3;
       · no existía enlace "saltar al contenido" — SC 2.4.1.
     Exposición: ADA Título III + NJ LAD (N.J.S.A. 10:5-27.1 concede daños y
     honorarios, a diferencia del ADA). ========================================= */
  let _a11yPrimera = true;
  function a11yRuta(path) {
    if (!document.getElementById('skip-link')) {
      const salto = document.createElement('a');
      salto.id = 'skip-link'; salto.className = 'skip-link'; salto.href = '#contenido';
      salto.textContent = 'Saltar al contenido principal';
      salto.addEventListener('click', (e) => {
        e.preventDefault();
        const m = document.querySelector('main');
        if (m) { m.setAttribute('tabindex', '-1'); m.focus(); }
      });
      document.body.insertBefore(salto, document.body.firstChild);
    }
    let vivo = document.getElementById('route-live');
    if (!vivo) {
      vivo = document.createElement('div');
      vivo.id = 'route-live'; vivo.className = 'sr-only';
      vivo.setAttribute('aria-live', 'polite'); vivo.setAttribute('aria-atomic', 'true');
      document.body.appendChild(vivo);
    }
    const main = document.querySelector('main');
    if (main) { main.id = 'contenido'; main.setAttribute('tabindex', '-1'); }
    if (_a11yPrimera) { _a11yPrimera = false; return; } /* no robar el foco al cargar */
    if (main) main.focus({ preventScroll: true });
    vivo.textContent = String(document.title || '').split('|')[0].trim();
  }
  /* Vídeo de portada. Reglas: mudo siempre, no arranca si el visitante pidió
     menos animación en su sistema, y con botón de pausa visible — WCAG 2.2.2
     exige poder detener cualquier movimiento automático de más de 5 s. */
  function montarHeroVideo() {
    const v = document.querySelector('[data-hero-video]');
    if (!v) return;
    const btn = document.querySelector('[data-hero-toggle]');
    let reduce = false;
    try { reduce = fxReduce(); } catch (e) {}
    const pintar = (reproduciendo) => {
      if (!btn) return;
      btn.textContent = reproduciendo ? '❚❚' : '▶';
      btn.setAttribute('aria-label', reproduciendo ? 'Pausar el vídeo de portada' : 'Reproducir el vídeo de portada');
    };
    if (reduce) { v.pause(); pintar(false); }
    else { const pr = v.play(); if (pr && pr.catch) pr.catch(() => pintar(false)); pintar(true); }
    if (btn && !btn._ez) {
      btn._ez = true;
      btn.addEventListener('click', () => {
        if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); pintar(true); }
        else { v.pause(); pintar(false); }
      });
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) v.pause(); }, { once: true });
  }
  /* Inyecta el tema como variables CSS en <html>. Un solo <style>, reutilizado:
     nada de recrear nodos en cada render. */
  const TIPOGRAFIAS = {
    inter:    "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
    sistema:  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif",
    serif:    "Georgia,'Times New Roman',Times,'Liberation Serif',serif",
    redonda:  "'Trebuchet MS','Segoe UI',Verdana,'DejaVu Sans',sans-serif"
  };
  function aplicarTema() {
    const d = diseno();
    let el = document.getElementById('ez-tema');
    if (!el) { el = document.createElement('style'); el.id = 'ez-tema'; document.head.appendChild(el); }
    /* Un solo par de variables decide TODO el relleno de los CTA: así el CSS no
       tiene que saber si el dueño eligió degradado o color plano. */
    const g = d.grad_angulo;
    const relleno  = d.relleno === 'solido' ? d.acento
      : `linear-gradient(${g}deg,${d.acento2},${d.acento})`;
    const relleno2 = d.relleno === 'solido' ? d.acento2
      : `linear-gradient(${g}deg,${d.acento},${d.acento2})`;
    const hover    = d.relleno === 'solido' ? `color-mix(in srgb,${d.acento} 84%,#000)`
      : `linear-gradient(${g}deg,color-mix(in srgb,${d.acento2} 84%,#000),color-mix(in srgb,${d.acento} 84%,#000))`;
    const css = `:root{--acento:${d.acento};--acento-fg:${d.acento_fg};--acento-fg-osc:${d.acento_fg_osc};` +
                `--acento2:${d.acento2};--acento2-fg:${d.acento2_fg};--acento2-fg-osc:${d.acento2_fg_osc};` +
                `--relleno:${relleno};--relleno2:${relleno2};--relleno-hover:${hover};--grad-ang:${g}deg;` +
                `--blue:${d.acento};--pink:${d.acento2};--tipo:${TIPOGRAFIAS[d.tipo]}}`;
    if (el.textContent !== css) el.textContent = css;
    document.documentElement.setAttribute('data-escala', d.escala);
  }
  function copiarRespaldo(texto, alTerminar) {
    try {
      const ta = document.createElement('textarea');
      ta.value = texto; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      alTerminar();
    } catch (e) { notify('Copia el enlace desde la barra del navegador.'); }
  }
  /* El botón de compartir del teléfono sólo aparece si el navegador lo tiene:
     en escritorio no existe y un botón que no hace nada es peor que ninguno. */
  function montarCompartir() {
    const b = document.querySelector('[data-compartir]');
    if (b && navigator.share) b.hidden = false;
  }
  function notify(message) {
    const element = document.getElementById('toast');
    if (!element) return;
    element.textContent = (storageGet('ezemtech-lang', 'es') === 'en' && EN[message]) ? EN[message] : message;
    element.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('show'), 2800);
  }
  function addToCart(id) {
    const product = findProduct(id);
    if (!product) return false;
    const colors = productColors(product);
    const selector = document.getElementById('product-color');
    if (colors.length && !selector) {
      go(`/producto?id=${encodeURIComponent(product.id)}`);
      notify('Elige el color antes de añadir el producto.');
      return false;
    }
    const color = colors.length ? String(selector && selector.value || '').trim() : '';
    if (colors.length && !color) { notify('Elige un color.'); return false; }
    const cart = getCart();
    const key = `${product.id}::${color}`;
    const match = cart.find((item) => cartItemKey(item) === key);
    const _qEl = document.getElementById('detail-qty');
    const _qty = _qEl ? Math.max(1, parseInt(String(_qEl.textContent).replace(/\D/g, ''), 10) || 1) : 1;
    if (match) match.quantity += _qty;
    else cart.push({ id: product.id, cart_key: key, color, title: product.title, description: product.description, image_url: product.image_url || '', price: product.price, link: product.link || '', quantity: _qty });
    setCart(cart);
    render();
    notify(color ? `Producto añadido · ${color}.` : 'Producto añadido al carrito.');
    return true;
  }
  function updateQuantity(key, amount) {
    const cart = getCart().map((item) => cartItemKey(item) === key ? { ...item, quantity: item.quantity + amount } : item).filter((item) => item.quantity > 0);
    setCart(cart); render();
  }
  function toggleFavorite(id) {
    const favorites = getFavorites();
    const next = favorites.includes(id) ? favorites.filter((value) => value !== id) : favorites.concat(id);
    setFavorites(next); render(); notify(next.includes(id) ? 'Guardado en favoritos.' : 'Quitado de favoritos.');
  }
  async function submitBooking(form) {
    /* CONVERSIÓN 2026-08-09 — eliminado el muro de registro previo.
       Antes: el cliente rellenaba nombre, teléfono, servicio, fecha, horario y
       dirección, pulsaba enviar y go('/registro') re-renderizaba la SPA
       BORRANDO todo lo escrito. Era la mayor fuga del sitio, y justo en la
       línea de negocio de más margen (visita técnica). El nombre y el teléfono
       del propio formulario ya identifican al cliente; la cuenta se ofrece
       DESPUÉS, cuando la reserva ya está registrada y crearla tiene sentido. */
    const formData = new FormData(form);
    const modeLabel = String(formData.get('mode') || '');
    const mode = /remot/i.test(modeLabel) ? 'remote' : 'onsite';
    /* Respaldo WhatsApp: si el sistema (ezemtech.us) no responde, el cliente
       nunca queda varado — se abre WhatsApp con el mensaje ya preparado. */
    const message = [`Hola EZEMTECH, quiero solicitar ${modeLabel || 'un servicio'}.`, `Nombre: ${formData.get('name')}`, `Teléfono: ${formData.get('phone')}`, `Servicio: ${formData.get('service')}`];
    if (formData.get('opciones')) message.push(`Opciones: ${formData.get('opciones')}`);
    if (formData.get('date')) message.push(`Fecha preferida: ${formData.get('date')}`, `Horario: ${formData.get('time')}`);
    if (formData.get('address')) message.push(`Dirección/zona: ${formData.get('address')}`);
    if (formData.get('issue')) message.push(`Detalle: ${formData.get('issue')}`);
    const goWhatsApp = () => { window.open(`https://wa.me/${encodeURIComponent(state.config.whatsapp)}?text=${encodeURIComponent(message.join('\n'))}`, '_blank', 'noopener'); go('/confirmacion?tipo=servicio'); };
    /* Honeypot relleno => bot: no molestamos al servidor. */
    if (String(formData.get('website') || '').trim()) { goWhatsApp(); return; }
    /* Reserva REAL: la solicitud queda registrada y el personal la confirma.
       El sitio (Cloudflare Pages) llama al sistema por CORS; el endpoint tiene
       su propio anti-spam (rate-limit + honeypot + validación server-side). */
    const payload = {
      service_mode: mode,
      name: formData.get('name') || '',
      phone: formData.get('phone') || '',
      issue: formData.get('issue') || formData.get('service') || '',
      service: formData.get('service') || '',
      date: formData.get('date') || '',
      time: formData.get('time') || '',
      address: formData.get('address') || '',
      platform: '',
      website: ''
    };
    notify('Enviando tu solicitud…');
    try {
      const resp = await fetch('https://ezemtech.us/api/reserva/publica', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const r = await resp.json();
      if (r && r.ok && r.request_number) {
        notify('¡Solicitud recibida! (' + r.request_number + ') Te confirmaremos por WhatsApp o correo.');
        go('/');
      } else {
        notify((r && (r.mensaje || r.error)) || 'Te enviamos por WhatsApp para confirmar.');
        goWhatsApp();
      }
    } catch (_) {
      goWhatsApp();
    }
  }
  /* ===== Pagos F1: pago en línea con links Stripe/PayPal del ERP =====
     El navegador manda SOLO {tipo:'p', id, qty}: el ERP valida precios y stock
     contra la BD y devuelve la URL de pago. Sin webhooks todavía: el pedido
     queda como "Link de pago generado" y el dueño verifica el cobro en el
     panel de Stripe/PayPal (Fase 2 = webhooks). */
  function payMethodsHTML() {
    const m = state.payMethods || { stripe: true, paypal: true };
    let out = '<div class="pay-methods" style="margin-top:14px"><p class="eyebrow" style="margin:0 0 8px">Pagar en línea</p>';
    if (m.stripe) out += '<button class="btn block" type="button" data-pay-online data-prov="stripe">' + icon('lock', 'sm') + ' Tarjeta · Google Pay · Apple Pay</button>';
    if (m.paypal) out += '<button class="btn light block" type="button" data-pay-online data-prov="paypal" style="margin-top:9px">PayPal</button>';
    if (!m.stripe && !m.paypal) out += '<button class="btn block" type="button" data-pay-online data-prov="auto">' + icon('lock', 'sm') + ' Pagar en línea</button>';
    out += '<p style="color:#98a2b3;font-size:12.5px;margin-top:8px">Pago seguro. Google Pay y Apple Pay aparecen dentro del pago con tarjeta (Stripe).</p></div>';
    return out;
  }
  async function submitCheckoutOnline(prov) {
    const name = ((document.getElementById('checkout-name') || {}).value || '').trim();
    const phone = ((document.getElementById('checkout-phone') || {}).value || '').trim();
    const email = ((document.getElementById('checkout-email') || {}).value || '').trim();
    const address = ((document.getElementById('checkout-address') || {}).value || '').trim();
    if (!name || name.indexOf(' ') < 1) { notify('Escribe tu nombre completo (nombre y apellido).'); return; }
    if (!phone) { notify('Escribe tu teléfono.'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { notify('Escribe un correo válido para la factura.'); return; }
    if (!address) { notify('Escribe la dirección de entrega para facturar.'); return; }
    const cart = getCart();
    const erpItems = cart.filter((item) => /^erp-\d+$/.test(String(item.id))).map((item) => ({ tipo: 'p', id: parseInt(String(item.id).slice(4), 10), qty: Number(item.quantity || 1), color: item.color || '' }));
    if (!erpItems.length || erpItems.length !== cart.length) { notify('Para este pedido, envíalo por WhatsApp y te confirmamos el pago. El pago en línea con tarjeta está disponible para los productos del catálogo de EZEMTECH.'); return; }
    notify('Generando tu link de pago seguro…');
    try {
      const response = await fetch('https://ezemtech.us/api/pago/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: name, telefono: phone, email, direccion: address, items: erpItems, proveedor: prov || 'auto' }) });
      const result = await response.json();
      if (result && result.ok && result.url_pago) {
        setOrders([{ id: result.numero, date: new Intl.DateTimeFormat('es-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date()), status: 'Link de pago generado', items: cart.map((item) => ({ id: item.id, title: item.title, color: item.color || '', price: item.price, quantity: item.quantity })), total: result.total, method: 'Pago en línea' }].concat(getOrders()).slice(0, 30));
        window.open(result.url_pago, '_blank', 'noopener');
        notify('Pedido ' + result.numero + ' creado. Completa el pago en la ventana segura.');
        go('/pedidos');
      } else {
        notify('No se pudo generar el pago (' + ((result && (result.mensaje || result.error)) || 'sin conexión') + '). Envía tu solicitud por WhatsApp.');
      }
    } catch (_) {
      notify('La tienda no está disponible ahora para pago en línea. Envía tu solicitud por WhatsApp.');
    }
  }
  function submitCheckout(form) {
    if (!legalOk(form)) return;
    const data = new FormData(form);
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * Number(item.quantity || 1), 0);
    /* CONVERSIÓN 2026-08-09 — el mensaje llevaba sólo título y cantidad, así que
       el equipo tenía que re-cotizar a mano cada pedido: la primera respuesta era
       "déjame revisar" en vez de "confirmado". Ahora viaja precio unitario,
       subtotal por línea, total estimado y el enlace de cada producto. */
    const products = cart.map((item) => {
      const qty = Number(item.quantity || 1);
      const unit = Number(item.price) || 0;
      const url = `https://ezemtech.com/producto?id=${encodeURIComponent(item.id)}`;
      const linea = unit ? `${money(unit)} c/u = ${money(unit * qty)}` : 'precio a cotizar';
      return `• ${item.title}${item.color ? ` · Color: ${item.color}` : ''} × ${qty} — ${linea}\n  ${url}`;
    }).join('\n');
    const totalLinea = total
      ? `Total estimado: ${money(total)} — no incluye impuestos ni envío; el equipo confirma el total final antes de cualquier cobro.`
      : 'Total: a cotizar por el equipo.';
    const aceptaLinea = `Acepto los Términos y la Política de Privacidad (versión ${TERMS_VERSION}).`;
    const order = {
      id: `EZ-${Date.now().toString().slice(-8)}`,
      date: new Intl.DateTimeFormat('es-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date()),
      status: 'Borrador en este dispositivo',
      items: cart.map((item) => ({ id: item.id, title: item.title, color: item.color || '', price: item.price, quantity: item.quantity })),
      total,
      method: 'WhatsApp'
    };
    setOrders([order].concat(getOrders()).slice(0, 30));
    const profile = getCustomerProfile();
    setCustomerProfile({ ...profile, name: String(data.get('name') || profile.name || ''), phone: String(data.get('phone') || profile.phone || ''), email: String(data.get('email') || profile.email || ''), address: String(data.get('address') || profile.address || '') });
    window.open(`https://wa.me/${encodeURIComponent(state.config.whatsapp)}?text=${encodeURIComponent(`Hola EZEMTECH, quiero confirmar esta solicitud de compra.\nReferencia: ${order.id}\nNombre: ${data.get('name')}\nTeléfono: ${data.get('phone')}\nCorreo: ${data.get('email') || 'No indicado'}\nDirección de entrega: ${data.get('address')}\n\nProductos:\n${products}\n\n${totalLinea}\n\nNota: ${data.get('notes') || 'Sin nota'}\n${aceptaLinea}`)}`, '_blank', 'noopener');
    go('/confirmacion?tipo=compra');
  }
  function submitTracking(form) {
    const number = String(new FormData(form).get('number') || '').trim();
    if (!/^[A-Za-z0-9-]{4,40}$/.test(number)) return notify('Revisa el número de seguimiento.');
    window.open(`https://ezemtech.us/v/${encodeURIComponent(number)}`, '_blank', 'noopener');
  }
  function saveCustomerProfile(form) {
    const data = new FormData(form);
    setCustomerProfile({
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      address: String(data.get('address') || '').trim(),
      notifications: String(data.get('notifications') || 'email'),
      updates: data.get('updates') === 'on'
    });
    render();
    notify('Perfil actualizado correctamente.');
  }
  function clearCustomerData() {
    if (!window.confirm('¿Borrar el perfil y los borradores guardados en este dispositivo?')) return;
    try {
      localStorage.removeItem('ezemtech-customer-profile');
      localStorage.removeItem('ezemtech-customer-orders');
    } catch (_) {}
    go('/cuenta');
    notify('Datos locales eliminados.');
  }
  function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
  function isIOS() { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  /* Muestra "Instalar" cuando el navegador lo permite (Android/escritorio via
     beforeinstallprompt) o en iPhone/iPad (Safari nunca dispara el evento -> guia manual). */
  /* Botón SIEMPRE visible salvo si la app ya corre instalada (standalone). No dependemos
     de que el navegador haya disparado beforeinstallprompt: si no hay prompt nativo, damos guía. */
  function installDismissed() { try { return localStorage.getItem('ez_install_dismissed') === '1'; } catch (e) { return false; } }
  function canShowInstall() { return !isStandalone() && !installDismissed(); }
  async function installApp() {
    if (deferredInstall) {
      deferredInstall.prompt();
      await deferredInstall.userChoice;
      deferredInstall = null; state.canInstall = false; render();
      return;
    }
    if (isIOS()) { notify('Para instalar EZEMTECH: toca Compartir y luego \u201cAgregar a inicio\u201d.'); return; }
    notify('Para instalar: abre el menú del navegador (⋮ o \u22ee) y elige \u201cInstalar app\u201d o \u201cAgregar a pantalla de inicio\u201d.');
  }
  function updateApp() {
    reloadForUpdate = true;
    navigator.serviceWorker?.getRegistration().then((registration) => {
      if (registration?.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      else { reloadForUpdate = false; notify('La actualización todavía se está preparando.'); }
    });
  }

  document.addEventListener('click', (event) => {
    /* v28: tema oscuro/claro + selector de idioma */
    const themeBtn = event.target.closest('[data-theme-toggle]');
    if (themeBtn) {
      const dark = document.documentElement.classList.toggle('dark');
      storageSet('ezemtech-theme', dark ? 'oscuro' : 'claro');
      render();
      notify(dark ? 'Tema oscuro activado.' : 'Tema claro activado.');
      return;
    }
    const langBtn = event.target.closest('[data-lang-toggle]');
    const langDrop = document.getElementById('lang-drop');
    if (langBtn && langDrop) {
      /* v36: abrir/cerrar con estilo INLINE — funciona aunque el teléfono tenga CSS viejo */
      const abrir = langDrop.hidden;
      langDrop.hidden = !abrir;
      langDrop.style.display = abrir ? 'grid' : 'none';
      return;
    }
    const langOpt = event.target.closest('[data-lang]');
    if (langOpt) {
      if (langDrop) { langDrop.hidden = true; langDrop.style.display = 'none'; } /* v31/v36 */
      setLang(langOpt.dataset.lang);
      return;
    }
    if (langDrop && !langDrop.hidden && !event.target.closest('#lang-drop')) { langDrop.hidden = true; langDrop.style.display = 'none'; }
    /* v27: desplegable de categorías dentro de la barra de búsqueda (móvil) */
    const catsToggle = event.target.closest('[data-cats-toggle]');
    const catsDrop = document.getElementById('cats-drop');
    if (catsToggle && catsDrop) { catsDrop.hidden = !catsDrop.hidden; return; }
    if (catsDrop && !catsDrop.hidden && !event.target.closest('#cats-drop')) catsDrop.hidden = true;
    /* FLUIDO-PRO v15: compartir servicio/página (Web Share API → copiar → WhatsApp) */
    const share = event.target.closest('[data-share]');
    if (share) {
      const url = location.origin + location.pathname + location.search;
      const title = share.dataset.share || 'EZEMTECH';
      if (navigator.share) navigator.share({ title, url }).catch(() => {});
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => notify('Enlace copiado para compartir.')).catch(() => window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`, '_blank', 'noopener'));
      else window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`, '_blank', 'noopener');
      return;
    }
    /* v39: opciones elegibles del servicio — un chip por grupo; la selección
       se refleja en los enlaces de reserva (data-svc-base) como &opciones=. */
    const optChip = event.target.closest('[data-opt-group]');
    if (optChip) {
      const group = optChip.closest('.opt-group');
      if (group) group.querySelectorAll('.opt-chip').forEach((chip) => { if (chip !== optChip) chip.classList.remove('sel'); });
      optChip.classList.toggle('sel');
      const chosen = Array.from(document.querySelectorAll('.opt-chip.sel')).map((chip) => `${chip.dataset.optGroup}: ${chip.dataset.optValue}`);
      const suffix = chosen.length ? `&opciones=${encodeURIComponent(chosen.join(' · '))}` : '';
      document.querySelectorAll('[data-svc-base]').forEach((anchor) => { anchor.setAttribute('href', anchor.dataset.svcBase + suffix); });
      return;
    }
    /* FLUIDO-PRO: flechas del carrusel de productos */
    const carrBtn = event.target.closest('[data-carr]');
    if (carrBtn) {
      const track = carrBtn.parentElement && carrBtn.parentElement.querySelector('.carr-track');
      if (track) track.scrollBy({ left: (Number(carrBtn.dataset.carr) || 1) * Math.max(track.clientWidth * 0.85, 250), behavior: 'smooth' });
      return;
    }
    const galleryThumb = event.target.closest('[data-gallery-src]');
    if (galleryThumb) {
      const main = document.getElementById('product-gallery-main');
      if (main) main.src = galleryThumb.dataset.gallerySrc;
      document.querySelectorAll('.gallery-thumb').forEach((thumb) => thumb.classList.toggle('active', thumb === galleryThumb));
      return;
    }
    const routeElement = event.target.closest('[data-route]');
    if (routeElement) {
      const target = routeElement.dataset.routePath || routeElement.getAttribute('href');
      if (target && !target.startsWith('http') && !target.startsWith('mailto:')) { event.preventDefault(); go(target); return; }
    }
    const cpick = event.target.closest('[data-color-pick]');
    if (cpick) { const hid = document.getElementById('product-color'); if (hid) hid.value = cpick.dataset.colorPick; document.querySelectorAll('.color-swatch').forEach((el) => { const on = el === cpick; el.classList.toggle('active', on); el.setAttribute('aria-checked', on ? 'true' : 'false'); }); return; }
    const dqb = event.target.closest('[data-detailqty]');
    if (dqb) { const el = document.getElementById('detail-qty'); if (el) { el.textContent = Math.max(1, (parseInt(el.textContent, 10) || 1) + Number(dqb.dataset.detailqty)); } return; }
    const sv = event.target.closest('[data-save]');
    if (sv) { const key = sv.dataset.save; const cart = getCart(); const it = cart.find((x) => cartItemKey(x) === key); if (it) { const saved = getSaved(); if (!saved.find((x) => cartItemKey(x) === key)) saved.push(it); setSaved(saved); setCart(cart.filter((x) => cartItemKey(x) !== key)); render(); notify('Guardado para después.'); } return; }
    const usv = event.target.closest('[data-unsave]');
    if (usv) { const key = usv.dataset.unsave; const saved = getSaved(); const it = saved.find((x) => cartItemKey(x) === key); if (it) { const cart = getCart(); const m = cart.find((x) => cartItemKey(x) === key); if (m) m.quantity += Number(it.quantity || 1); else cart.push(it); setCart(cart); setSaved(saved.filter((x) => cartItemKey(x) !== key)); render(); notify('Movido al carrito.'); } return; }
    const rsv = event.target.closest('[data-remove-saved]');
    if (rsv) { const key = rsv.dataset.removeSaved; setSaved(getSaved().filter((x) => cartItemKey(x) !== key)); render(); return; }
    const gc = event.target.closest('[data-guardar-carrito]');
    if (gc) {
      const cart = getCart();
      if (!cart.length) { notify('Tu carrito está vacío.'); return; }
      const enlace = `https://ezemtech.com/carrito?r=${cartCodificar(cart)}`;
      const total = cart.reduce((a, i) => a + (Number(i.price) || 0) * Number(i.quantity || 1), 0);
      const lineas = cart.map((i) => `• ${i.title}${i.color ? ` · ${i.color}` : ''} × ${i.quantity}${Number(i.price) ? ` — ${money(Number(i.price) * Number(i.quantity || 1))}` : ''}`).join('\n');
      const texto = `Mi carrito en EZEMTECH:\n${lineas}\n${total ? `\nTotal estimado: ${money(total)} (sin impuestos ni envío)` : ''}\n\nAbrir mi carrito: ${enlace}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
      return;
    }
    /* Copiar enlace: con respaldo para navegadores sin portapapeles seguro. */
    const cp = event.target.closest('[data-copiar]');
    if (cp) {
      const url = cp.dataset.copiar || location.href;
      const listo = () => notify('Enlace copiado. Pégalo donde quieras compartirlo.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(listo).catch(() => copiarRespaldo(url, listo));
      else copiarRespaldo(url, listo);
      return;
    }
    /* Menú de compartir del propio teléfono: un toque en vez de tres. */
    const nv = event.target.closest('[data-compartir]');
    if (nv) {
      const datos = { title: nv.dataset.compartir || 'EZEMTECH', url: nv.dataset.url || location.href };
      if (navigator.share) navigator.share(datos).catch(() => {});
      return;
    }
    const add = event.target.closest('[data-add]'); if (add) { addToCart(add.dataset.add); return; }
    const payEl = event.target.closest('[data-pay-online]'); if (payEl) { submitCheckoutOnline(payEl.dataset.prov); return; }
    const buy = event.target.closest('[data-buy-now]'); if (buy) { if (addToCart(buy.dataset.buyNow)) go('/checkout'); return; }
    const favorite = event.target.closest('[data-favorite]'); if (favorite) { toggleFavorite(favorite.dataset.favorite); return; }
    const quantity = event.target.closest('[data-qty]'); if (quantity) { updateQuantity(quantity.dataset.qty, Number(quantity.dataset.delta)); return; }
    const remove = event.target.closest('[data-remove]'); if (remove) { updateQuantity(remove.dataset.remove, -999); return; }
    if (event.target.closest('[data-clear-cart]')) { setCart([]); render(); notify('Carrito vaciado.'); return; }
    if (event.target.closest('[data-install-close]')) { try { localStorage.setItem('ez_install_dismissed', '1'); } catch (e) {} state.canInstall = false; const _f = document.querySelector('.install-float'); if (_f) _f.remove(); return; }
    if (event.target.closest('[data-install]')) { installApp(); return; }
    if (event.target.closest('[data-clear-customer]')) { clearCustomerData(); return; }
    if (event.target.closest('[data-logout]')) { logoutCliente(); return; }
    if (event.target.closest('[data-update]')) { updateApp(); }
  });
  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.matches('[data-search-form]')) {
      event.preventDefault();
      const datos = new FormData(form);
      const term = String(datos.get('q') || '').trim();
      const cat = String(datos.get('categoria') || '');
      /* El selector de categoría se leía a ninguna parte: el handler sólo miraba `q`.
         Ahora filtra de verdad, y sin término se navega al listado de la categoría. */
      const qs = [term ? `q=${encodeURIComponent(term)}` : '', cat ? `categoria=${encodeURIComponent(cat)}` : ''].filter(Boolean).join('&');
      go(term ? `/busqueda?${qs}` : (cat ? `/productos?${qs}` : '/productos'));
    }
    if (form.matches('[data-booking-form]')) { event.preventDefault(); submitBooking(form); }
    if (form.matches('[data-checkout-form]')) { event.preventDefault(); submitCheckout(form); }
    if (form.matches('[data-customer-profile]')) { event.preventDefault(); saveCustomerProfile(form); }
    if (form.matches('[data-tracking-form]')) { event.preventDefault(); submitTracking(form); }
    if (form.matches('[data-register-form]')) { event.preventDefault(); submitRegister(form); }
    if (form.matches('[data-login-form]')) { event.preventDefault(); submitLogin(form); }
    if (form.matches('[data-review-form]')) { event.preventDefault(); submitReview(form); }
    if (form.matches('[data-changepass-form]')) { event.preventDefault(); submitChangePass(form); }
    if (form.matches('[data-recover-form]')) { event.preventDefault(); submitRecover(form); }
    if (form.matches('[data-resetnew-form]')) { event.preventDefault(); submitResetNew(form); }
  });
  window.addEventListener('popstate', () => { fxNav = true; render(); }); /* FLUIDO-PRO: atrás/adelante también revela */
  window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); deferredInstall = event; state.canInstall = true; render(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; state.canInstall = false; render(); notify('EZEMTECH se instaló correctamente.'); });
  if ('serviceWorker' in navigator) {
    const _hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      /* Auto-actualización: si YA había un SW controlando (es una actualización,
         no la primera instalación), aplica la versión nueva recargando una sola
         vez, sin depender del clic manual. Así el móvil también se actualiza. */
      if (window._ezReloaded) return;
      if (reloadForUpdate || _hadCtrl) { window._ezReloaded = true; window.location.reload(); }
    });
  }

  function normalizeErp(data) {
    if (!data || typeof data !== 'object') return { products: [], services: [] };
    const products = (data.productos || []).map((product) => {
      const images = Array.isArray(product.images) ? product.images.map((image) => ({ file_path: typeof image === 'string' ? image : image && (image.file_path || image.image_path || image.src) })).filter((image) => image.file_path) : [];
      const primary = /^(https?:\/\/|\/)/.test(String(product.image_path || '')) ? product.image_path : (images[0] && images[0].file_path) || '';
      return {
        id: `erp-${product.product_id || product.id || slug(product.product_name)}`,
        title: product.product_name || '', price: product.sale_price, old_price: product.regular_price || product.old_price || product.list_price || '', image_url: primary, images,
        brand: product.brand || '', model: product.model || '', category: product.category || '', color_options: product.color_options || '',
        /* 2026-08-09: stock_quantity y warranty_days LLEGABAN del ERP y se
           descartaban aquí. Por eso la ficha tenía que inventarse "En stock" y
           "Garantía EZEMTECH". Ahora se propagan y la ficha dice la verdad. */
        stock: product.stock_quantity, warranty_days: product.warranty_days,
        description: product.description || [product.brand, product.model, product.category].filter(Boolean).join(' · '), link: `https://wa.me/${state.config.whatsapp}?text=${encodeURIComponent(`Hola EZEMTECH, me interesa: ${product.product_name || ''}`)}`
      };
    }).filter((product) => product.title);
    const services = (data.servicios || []).map((service) => ({
      id: `erp-${service.service_id || service.id || slug(service.service_name)}`,
      title: service.service_name || '', price: service.base_price, description: service.description || '', icon: 'tool', channel: service.channel || '', features: service.features || ''
    })).filter((service) => service.title);
    return { products, services };
  }
  function normalizeStatic(data) {
    return {
      products: (data?.products || []).map((product) => ({ id: product.id || slug(product.title), title: product.title || '', price: product.price || product.sale_price || product.base_price, old_price: product.old_price || product.regular_price || '', image_url: product.image_url || '', images: product.images || [], brand: product.brand || '', category: product.category || '', color_options: product.color_options || '', stock: product.stock ?? product.stock_quantity, warranty_days: product.warranty_days, description: product.description || '', link: product.link || '' })).filter((product) => product.title),
      services: (data?.services || []).map((service) => ({ id: service.id || slug(service.title), title: service.title || '', price: service.base_price, image_url: service.image_url || '', description: service.description || '', cta_link: service.cta_link || '', icon: 'tool', features: service.features || '' })).filter((service) => service.title)
    };
  }
  const uniqueByTitle = (items) => items.filter((item, index, all) => all.findIndex((candidate) => candidate.title.toLowerCase() === item.title.toLowerCase()) === index);
  async function fetchJSON(url) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !/application\/(?:json|[\w.+-]+\+json)/i.test(contentType)) return null;
      return await response.json();
    } catch (_) { return null; }
  }
  async function loadData() {
    try {
      const [cms, erp, catalog] = await Promise.all([fetchJSON('/api/cms/publico'), fetchJSON('/data/catalogo_publico.json'), fetchJSON('/data/catalog.json')]);
      /* Contrato EZEMTECH: CMS con fallback estático — en ezemtech.us responde
         /api/cms/publico (en vivo); en Cloudflare Pages ese endpoint no existe y
         se usa /data/cms.json (copiado por Publicar_Web desde cms_web.json). */
      const cmsData = (cms && typeof cms === 'object') ? cms : ((await fetchJSON('/data/cms.json')) || {});
      state.cms = cmsData;
      if (cmsData && typeof cmsData === 'object') state.config = { ...state.config, ...Object.fromEntries(Object.entries(cmsData).filter(([, value]) => typeof value === 'string' && value.trim())) };
      const remote = normalizeErp(erp); const local = normalizeStatic(catalog);
      state.products = uniqueByTitle(remote.products.concat(local.products));
      state.services = uniqueByTitle(remote.services.length ? remote.services.concat(local.services, serviceFallback) : local.services.concat(serviceFallback));
      /* Pagos F1: sondeo no bloqueante — si el ERP responde y hay pasarela
         configurada, el checkout muestra "Pagar aquí". Laptop apagada -> null
         y la web sigue con el flujo WhatsApp de siempre (degradación honesta). */
      fetchJSON('https://ezemtech.us/api/pago/disponible').then((pago) => {
        if (pago && pago.ok && pago.disponible) { state.pagoOnline = true; state.payMethods = { stripe: !!pago.stripe, paypal: !!pago.paypal }; render(); }
      }).catch(() => {});
    } catch (_) {
      state.products = state.products || [];
      state.services = state.services.length ? state.services : serviceFallback;
    } finally {
      state.loaded = true;
      render();
    }
  }
  /* PWA silenciosa: mantiene el sitio instalable y disponible sin conexion,
     sin interrumpir al cliente con un aviso de instalacion. */
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js', { scope: '/' }).then((registration) => {
        registration.update().catch(() => {});
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              state.updateAvailable = true;
              render();
            }
          });
        });
      }).catch(() => {});
    });
  }

  /* Fotos que cambian solas (v2 2026-07-22): cada tarjeta rota EN SU PROPIO
     momento (escalonada) y con un efecto DISTINTO — desvanecer, subir, zoom,
     persiana o de lado — para que NO cambien todas a la vez ni con el mismo
     efecto. Aditivo, GPU-friendly (opacity/transform/clip-path), se pausa con la
     pestaña oculta o con prefers-reduced-motion. Un solo timer que consulta el
     DOM (sobrevive a los re-render de la SPA). */
  const CARD_FX = ['desvanecer', 'subir', 'zoom', 'persiana', 'lado'];
  
  
  /* v28: tema guardado + retomar auto-traducción si el visitante la eligió */
  if (storageGet('ezemtech-theme', 'claro') === 'oscuro') document.documentElement.classList.add('dark');
  if (/(^|; )googtrans=/.test(document.cookie) || storageGet('ezemtech-lang', 'es') !== 'es') loadGoogleTranslate();
  render();
  loadData();
  try { syncPull(); } catch (e) {} /* al abrir: trae carrito/favoritos de la cuenta si hay sesión */
  registerServiceWorker();
  /* 2026-08-09 — ELIMINADOS tres temporizadores perpetuos:
       startCardPhotoRotation()  cada 800 ms, con JSON.parse por tarjeta, cambiaba
                                 la foto del producto BAJO el cursor: el cliente
                                 hacía clic sobre algo que ya no estaba ahí.
       startGalleryAutoScroll()  desplazaba solo el carrusel de portada cada 4,2 s.
       startShowcaseMotion()     rotaba el resalte del mosaico cada 4,8 s.
     Los tres corrían en TODAS las rutas, incluidas /checkout y /login, y movían
     contenido mientras el cliente leía (WCAG 2.2.2). Ninguno movía la aguja de
     negocio; el primero la movía en contra. */
})();
