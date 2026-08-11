# 🌐 ESTADO MAESTRO — WEB PÚBLICA (ezemtech.com)

> **Documento único y vivo de la web pública.** Cualquier cambio en `web_publica/` se registra aquí (fecha + qué + cómo se publicó). Esta es la fuente de verdad del sitio; no re-auditar desde cero.
>
> 🔒 **Seguridad:** este documento describe estructura, características y conexiones **sin exponer claves ni secretos**. La web pública **no contiene** llaves de API, tokens ni contraseñas: todos los secretos viven del lado del servidor (ERP en ezemtech.us / `config.json` / `secrets.json`), nunca en `web_publica/`.

---

## 1. QUÉ ES Y CÓMO FUNCIONA

- **Sitio:** vitrina + tienda de EZEMTECH LLC (New Jersey, USA). Productos, soporte remoto, visitas técnicas, agenda, cuenta de cliente.
- **Tipo:** SPA (single-page app) en JavaScript vanilla. `index.html` es un cascarón que carga `assets/app.js` (lógica y vistas) + `assets/app.css` (estilos). Sin framework.
- **Hosting:** Cloudflare Pages, proyecto **`ezemtech-web`**, rama **production** → dominio **ezemtech.com** (y www).
- **Siempre en línea:** el sitio vive en Pages (gratis, 24/7), independiente de que la laptop esté encendida. El sistema interno (Sentinel/ERP) vive aparte en **ezemtech.us** por túnel.
- **Idioma:** bilingüe ES/EN (diccionario dentro de `app.js`). Público objetivo NJ.

## 2. ESTRUCTURA (archivos en `web_publica/`)

```
web_publica/
├─ index.html            ← cascarón SPA; fija la versión de caché (app.css?v=NN, app.js?v=NN)
├─ assets/
│  ├─ app.js             ← TODA la lógica + vistas (header, tienda, carrito, checkout, cuenta, PWA, i18n)
│  └─ app.css            ← TODOS los estilos (claro/oscuro, responsive, móvil)
├─ manifest.json         ← PWA (nombre, scope /, standalone, theme #075cff, íconos 192/512)
├─ service-worker.js     ← PWA offline; nombre de caché re-estampado por publicar_web.py
├─ _redirects            ← /*  /index.html  200  (todas las rutas → SPA)
├─ _headers              ← seguridad (X-Frame DENY, nosniff, Referrer-Policy, HSTS…)
├─ robots.txt / sitemap.xml   ← SEO/GEO
├─ legal.html · nosotros.html · servicios.html · recursos.html · soporte.html · offline.html
│                        ← páginas estáticas de respaldo (paridad con la SPA)
├─ data/
│  ├─ catalog.json           ← catálogo de muestra (fallback)
│  ├─ catalogo_publico.json  ← catálogo REAL del ERP (lo genera el build)
│  └─ cms.json               ← contenido/carrusel del CMS (lo genera el build)
├─ icons/ · images/ · Imagenes/ · LOGO.png   ← recursos gráficos
└─ AGENTS.md
```

## 3. CARACTERÍSTICAS

- **Tienda:** catálogo de productos con imágenes, precios, ofertas (precio tachado + %), stock, favoritos, buscador y filtros por categoría.
- **Servicios:** soporte remoto y visitas técnicas a domicilio (NJ); tarjetas con arte por servicio.
- **Carrito y checkout:** solicitud de compra (sin cobro automático) que se confirma por WhatsApp; pago en línea opcional (tarjeta/PayPal) cuando el ERP responde y hay pasarela configurada.
- **Agenda:** reserva de visita técnica con fecha/horario.
- **Cuenta de cliente:** registro/inicio de sesión (correo o teléfono) e inicio social; panel del cliente; recuperación de clave.
- **Seguimiento público:** `/v/<número>` (ticket / venta / entrega) sin exponer datos personales del cliente.
- **PWA:** instalable, offline (service worker), actualización controlada; botón "Instalar" cerrable (ver bitácora).
- **Bilingüe ES/EN**, temas claro/oscuro, diseño responsive (escritorio + móvil con barra inferior).
- **SEO/GEO:** robots + sitemap + canonical + Open Graph + JSON-LD `ProfessionalService`.
- **CMS:** carrusel/banners y contenido editables desde Sentinel → Web CMS; degrada a `data/cms.json` estático.

## 4. CONEXIONES E INTEGRACIONES  🔒 *(nombres de servicio y endpoints públicos — sin claves)*

**Con el sistema propio (ERP en `https://ezemtech.us`), solo endpoints públicos:**
- `GET /api/cms/publico` — contenido/carrusel del CMS.
- `GET /api/pago/disponible` — indica si hay pasarela de pago activa.
- `POST /api/pago/checkout` — genera el pago en línea del pedido.
- `POST /api/reserva/publica` — agenda visitas técnicas.
- `POST /api/cliente` — registro/gestión de cuenta del cliente.
- `/v/<número>` — página pública de seguimiento.

> Si ezemtech.us no responde (laptop apagada), el sitio **degrada con gracia**: usa el catálogo/CMS estáticos del último build y ofrece WhatsApp como canal de respaldo.

**Proveedores externos (integración de front; las llaves viven en el servidor):**
- **Cloudflare Pages** — hosting y CDN del sitio (deploy con `wrangler`).
- **WhatsApp** (`wa.me`) — canal de contacto y confirmación de pedidos.
- **Pagos:** Stripe y PayPal — enlaces/checkout generados por el ERP (el front solo abre el link; nunca toca las claves).
- **Envíos:** EasyPost con USPS / UPS / FedEx (gestionados desde el ERP).
- **Inicio de sesión social:** Google y Facebook (OAuth; el intercambio de tokens ocurre en el servidor).
- **Fuentes:** Google Fonts (Inter) por CDN.

**Dónde viven los secretos (NO en la web pública):** claves de Stripe/PayPal, credenciales SMTP, tokens OAuth y `admin_key` residen en `config.json` / `secrets.json` / variables del servidor del ERP. `web_publica/` se publica como estático y no incluye ninguno.

## 5. PUBLICAR (flujo oficial)

1. Editar archivos en `C:\EZEMTECH_AI\web_publica\`.
2. **Subir versión de caché** en `index.html` (bump `?v=NN` de css y js) para que los navegadores tomen lo nuevo.
3. Correr **`Publicar_Web.bat`** (raíz): construye `web_publica_build/` (copia limpia + CMS + catálogo del ERP) y lo sube a Cloudflare Pages con wrangler.
4. Recargar con **Ctrl+Shift+R**. La URL de preview aparece como `https://<hash>.ezemtech-web.pages.dev`; producción es ezemtech.com.

**Reglas de entorno (aprendidas):**
- No crear carpetas de build desde el sandbox sobre el mount (permisos que Windows no puede borrar). Deja que el `.bat` de Windows cree el build.
- Auditar `web_publica` solo con Read/Grep del disco real (el montaje puede mostrar versión vieja).
- Tras editar un archivo grande, verificar la cola con Read y validar JS con `node --check`.

## 6. ESTADO ACTUAL  ✅ TODO ACTIVADO EN PRODUCCIÓN (2026-08-03)

- **Versión de assets en producción:** `app.css?v=71`, `app.js?v=67`.
- **Backend ERP:** base de datos en **esquema 33** (migración de reseñas + carrito/favoritos por cuenta aplicada). Servidor reiniciado y web publicada por el dueño; recarga Ctrl+Shift+R hecha.
- **Errores A1–A6:** corregidos (SW sincronizado, imágenes con dimensiones/CLS, `X-XSS-Protection` fuera, **CSP completa**, sitemap con rutas reales + lastmod, `apiCliente` distingue error de servidor vs sin conexión).
- **SEO:** **JSON-LD de Producto + BreadcrumbList** en la ficha (rich results); `aggregateRating`/`review` solo con reseñas reales.
- **Analítica sin cookies:** Cloudflare Web Analytics preparado (beacon guardado; se activa con token o desde el Dashboard de Pages).
- **Reseñas reales:** activas — cliente verificado publica al instante; no verificado → moderación en Sentinel (menú ⭐ Reseñas). Endpoints `/api/cliente/resenas|resena` (público) y `/api/erp/resenas` + `/api/erp/resena/moderar` (interno).
- **Carrito y favoritos ligados a la cuenta:** activos (multi-dispositivo) vía `/api/cliente/estado`; localStorage de respaldo.
- **CMS:** activo. **PWA:** instalable, botón "Instalar" cerrable. **SEO/GEO:** completo.
- **Respaldos:** `backups/resenas_carrito_20260803/` (backend) y web pública versionada.

### Cabos sueltos / siguiente (opcional, NO bloquean)
- Estrellas reales también en las **tarjetas del catálogo** y visibles con la laptop apagada → hornear el resumen de reseñas en `catalogo_publico.json` del build (hoy las tarjetas muestran estrellas de relleno; la ficha ya usa reseñas reales).
- Token de Cloudflare Web Analytics (o activarlo en el Dashboard).
- Minificar app.js/app.css en el build; accesibilidad (foco/anuncio de ruta); e-commerce moderno (recomendados, urgencia de stock, cupones, recuperación de carrito, autocompletado, push, Apple/Google Pay).

## 7. PENDIENTES DEL DUEÑO (no bloquean)

- URLs reales de redes sociales (Facebook / Instagram / TikTok) en el footer (hoy placeholders).
- Enlaces reales de PayPal.me / tienda Amazon donde apliquen.
- Claves de Stripe/PayPal para activar el pago en línea real (hoy el checkout degrada a WhatsApp).
- Precios reales del catálogo (vía sync ERP → `catalogo_publico.json`).
- Google Search Console (verificación de dominio).

---

## 8. BITÁCORA DE CAMBIOS

### 2026-08-03 — Encabezado sin WhatsApp + instalador PWA cerrable
- **Encabezado (`app.js`, barra `utility`):** eliminado el bloque `WhatsApp: +1 (646) 842-2766` del encabezado de escritorio. El botón flotante verde de WhatsApp y los enlaces del footer/legal se conservan.
- **Instalador PWA (`app.js` + `app.css`):** el botón flotante "Instalar" dejó de ser fijo/permanente. Ahora:
  - Trae un botón **✕** para cerrarlo.
  - Al cerrarlo se guarda en `localStorage` (`ez_install_dismissed=1`) y **no vuelve a aparecer**.
  - Sigue oculto si la app ya está instalada (standalone) o en la vista de reserva.
  - Estructura nueva: `.install-float` (contenedor fijo) → `.install-float-btn` (píldora) + `.install-float-x` (cerrar). Handler `data-install-close`; helper `installDismissed()` gatea `canShowInstall()`.
- **Caché:** bump `index.html` a `app.css?v=71` / `app.js?v=64`.
- **Verificación:** `node --check app.js` OK.
- **Publicación:** `Publicar_Web.bat` → build 131 archivos → Cloudflare Pages (production). Deploy completo, LISTO en ezemtech.com.


### 2026-08-03 (2) — JSON-LD de producto + analítica + RESEÑAS reales + carrito ligado a la cuenta
- **JSON-LD de Producto + BreadcrumbList** en la ficha (`app.js`): rich results de Google (precio USD, disponibilidad, marca, SKU). aggregateRating/review SOLO cuando hay reseñas reales (sin rating inventado, política Google). app.js v67.
- **Analítica sin cookies** (`index.html`): beacon de Cloudflare Web Analytics, guardado (no carga hasta pegar el token o activarlo en el Dashboard de Pages). CSP ampliada para `static.cloudflareinsights.com`.
- **RESEÑAS reales** (backend ERP + web): migración 33 `product_reviews`; `clientes_web.resenas_listar/resena_crear/resenas_pendientes/resena_moderar`; endpoints públicos `/api/cliente/resenas` (GET) y `/api/cliente/resena` (POST, auth); internos `/api/erp/resenas` + `/api/erp/resena/moderar` (RBAC ventas). Cliente verificado → publica al instante; no verificado → pendiente de moderación. UI en la ficha (estrellas + lista + formulario) y **moderación en Sentinel** (menú ⭐ Reseñas). Reseñas en vivo desde ezemtech.us (si el sistema está apagado, se avisa honesto).
- **Carrito y favoritos ligados a la cuenta** (multi-dispositivo): migración 33 `web_client_state`; `clientes_web.estado_get/estado_set`; endpoint `/api/cliente/estado` (GET/POST, auth). El sitio sincroniza al iniciar sesión y al cambiar; localStorage sigue de respaldo. Favoritos = unión; carrito = adopta el del servidor si el local está vacío (sin duplicar).
- **Respaldo:** `backups/resenas_carrito_20260803/`. **Probado** en copia de la BD (migración v32→33 OK; carrito/favoritos y reseñas/moderación OK). Backend AST-válido.
- **ACTIVACIÓN (dueño):** 1) `Actualizar_y_Reiniciar.bat` (aplica migración 33 + endpoints + Sentinel) · 2) `Publicar_Web.bat` (web pública) · 3) Ctrl+Shift+R. Opcional: activar Cloudflare Web Analytics.
