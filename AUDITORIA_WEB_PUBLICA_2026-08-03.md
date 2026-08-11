# 🔍 AUDITORÍA — WEB PÚBLICA (ezemtech.com)
**Fecha:** 2026-08-03 · **Alcance:** `web_publica/` (SPA `app.js` 202KB · `app.css` 130KB · PWA · `_headers` · SW) · **Versión auditada:** `app.js?v=64` / `app.css?v=71`

---

## ⭐ VEREDICTO GENERAL

El sitio está **bien construido y es seguro**. No se encontró ninguna vulnerabilidad crítica ni error que rompa producción. El código escapa datos con `esc()` y valida URLs con `safeUrl()` de forma consistente, no usa `eval`/`document.write`, todos los `target="_blank"` llevan `rel="noopener"` y no hay contenido mixto (`http://`). Tiene PWA con estados de carga (skeletons), soporte de `prefers-reduced-motion` y buena base SEO.

Las oportunidades reales están en **rendimiento (minificación), SEO de e‑commerce (datos estructurados de producto), medición (analítica) y features modernas de tienda** (reseñas, carrito ligado a la cuenta, recomendaciones). Abajo va todo **priorizado**.

Semáforo: 🔴 Crítico · 🟠 Alto · 🟡 Medio · 🟢 Bajo/Pulido · 🚀 Mejora moderna

---

## 1. ERRORES / PENDIENTES TÉCNICOS

### 🟠 A1 — Service Worker precachea versiones viejas de los assets
`service-worker.js` → `APP_SHELL` tiene fijo `/assets/app.css?v=70` y `/assets/app.js?v=63`, pero `index.html` ya carga `?v=71` / `?v=64`. En línea funciona (el SW baja la versión nueva por red y la cachea), pero:
- desperdicia una descarga de los assets viejos en cada instalación del SW;
- si el usuario queda **offline justo tras instalar**, el shell cacheado tendría el JS/CSS **viejo**.
**Arreglo:** que `publicar_web.py` reescriba también los `?v=NN` del `APP_SHELL` (además del nombre de caché), **o** quitar el `?v=` del SW y precachear `'/assets/app.css'` / `'/assets/app.js'` sin query (siempre coinciden).

### 🟡 A2 — Imágenes sin `width`/`height` → riesgo de CLS (salto de diseño)
Ninguna `<img>` declara dimensiones (`width=`/`height=`/`aspect-ratio`). Hoy se mitiga con alturas fijas en CSS (`.product-image`), pero es frágil y penaliza el Core Web Vital **CLS** (que Google usa para posicionar).
**Arreglo:** agregar `width`/`height` o `aspect-ratio` a las imágenes de tarjeta, carrusel y galería.

### 🟡 A3 — `X-XSS-Protection` está obsoleto
`_headers` incluye `X-XSS-Protection: 1; mode=block`. Ese header está **deprecado** y en navegadores viejos puede introducir problemas; los navegadores modernos lo ignoran. Se recomienda **quitarlo** (o ponerlo en `0`) y confiar en la CSP.

### 🟡 A4 — CSP incompleta (sin `default-src`/`script-src`/`connect-src`)
La CSP actual solo trae `object-src 'none'; base-uri 'self'; frame-ancestors 'none'`. Falta acotar de dónde pueden cargarse scripts, estilos, imágenes y a qué orígenes se conecta el sitio. No es una falla explotable hoy (no hay XSS), pero es la mejor capa de defensa a futuro.
**Arreglo sugerido (ajustar orígenes reales):**
```
Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' https://connect.facebook.net https://accounts.google.com; connect-src 'self' https://ezemtech.us; frame-ancestors 'none'; base-uri 'self'; object-src 'none'
```
> Nota: el sitio usa handlers inline (`onerror`) y JSON‑LD inline, por eso `script-src` necesita `'unsafe-inline'` salvo que se migre a nonces. Aun acotando orígenes ya se gana mucho.

### 🟢 A5 — Verificar que las URLs del `sitemap.xml` rendericen contenido real
El sitemap lista `/tienda`, `/agendar`, `/contacto`, `/soporte`, `/recursos`, `/legal`. Como `_redirects` manda todo a la SPA, hay que confirmar que cada una **pinta la vista correcta** (no la portada). Si alguna cae a home, Google la ve como *soft‑404* y perjudica el SEO. Añadir además `<lastmod>` a cada `<url>`.

### 🟢 A6 — `apiCliente` no valida `response.ok` antes de `response.json()`
Si el servidor responde un error con HTML, `json()` lanza y se trata como "offline" (mensaje genérico). Funciona, pero conviene distinguir *error del servidor* de *sin conexión* para dar mejores mensajes.

---

## 2. SEGURIDAD (lo que está BIEN — confirmado)

- ✅ **Anti‑XSS:** `esc()` (escapa `& < > ' "`) aplicado en todos los datos dinámicos (catálogo, CMS, cuenta, facturas); `safeUrl()` solo permite `https://` o `/` en `href`/`src` (bloquea `javascript:`).
- ✅ **Sin sinks peligrosos:** cero `eval`, `new Function`, `document.write`.
- ✅ **Enlaces externos:** todos con `target="_blank" rel="noopener"`.
- ✅ **Sin contenido mixto** (`http://`) ni secretos en el front (llaves viven en el ERP).
- ✅ **Pago server‑side:** el checkout manda `items` al ERP, que fija precios/stock (anti‑fraude); el front solo abre el link seguro con `noopener`.
- ✅ **Headers presentes:** HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.

**Endurecimiento recomendado (no urgente):**
- 🟡 El token Bearer se guarda en `localStorage` (`ezemtech-auth`). Sin XSS es seguro, pero un `localStorage` es robable si algún día se cuela un XSS. Ideal: cookie `HttpOnly`+`Secure`+`SameSite` emitida por el ERP. (Requiere cambio de backend.)

---

## 3. RENDIMIENTO Y FLUIDEZ

### 🟠 R1 — Assets sin minificar (mayor peso de descarga)
`app.js` (202KB) y `app.css` (130KB) están en líneas largas pero **con comentarios y nombres completos** (no minificados). Cloudflare aplica Brotli, pero una minificación real (terser + cssnano) recorta ~35‑50% adicional → menos bytes, mejor **LCP/TTI**, sobre todo en móvil 4G.
**Arreglo:** paso de minificado en `publicar_web.py`/`Publicar_Web.bat` que genere `app.min.js`/`app.min.css` para el build (el fuente queda legible).

### 🟡 R2 — Un solo bundle monolítico (sin *code‑splitting*)
Todo (tienda, cuenta, checkout, i18n) carga de una. Para una tienda es aceptable, pero separar rutas pesadas (área de cliente, checkout) en módulos cargados a demanda mejora el arranque.

### 🟡 R3 — Falta `preload` del hero y de los assets críticos
Agregar `<link rel="preload" as="image">` a la primera imagen del carrusel (ya es `loading="eager"`, bien) y `rel="preload"` a `app.css`/`app.js` acelera el primer render.

### 🟢 R4 — `decoding="async"` infrautilizado
Solo 1 uso. Añadirlo a las imágenes de catálogo/carrusel evita bloqueos de decodificación. (`loading="lazy"` ya está en 13 imágenes — bien.)

**Lo que ya está fluido y bien:** skeletons de carga, `scrollTo(top)` en cada navegación, `prefers-reduced-motion` respetado (7 reglas), View Transitions en navegación, tema claro/oscuro, responsive móvil con barra inferior.

---

## 4. ACCESIBILIDAD (a11y)

- ✅ `lang="es"`, `alt` en imágenes, `aria-label` en botones de icono, toast con `aria-live="polite"`.
- 🟡 **N1 — Navegación SPA no se anuncia a lectores de pantalla:** al cambiar de ruta solo se hace `scrollTo`; no se mueve el foco ni se anuncia el cambio. Sugerencia: enfocar el `<h1>` de la vista nueva o escribir el título en una región `aria-live`.
- 🟡 **N2 — Foco visible limitado:** pocas reglas `:focus`/`:focus-visible`. Verificar contorno de foco claro en enlaces/botones/inputs para navegación por teclado.
- 🟢 **N3 — Objetivo:** apuntar a Lighthouse a11y ≥ 95 (impacta SEO y usabilidad).

---

## 5. SEO / GEO

- ✅ Base sólida: `canonical`, Open Graph, JSON‑LD `ProfessionalService`, robots + sitemap, títulos/descripciones.
- 🟠 **S1 — Faltan datos estructurados de PRODUCTO (gran oportunidad e‑commerce):** no hay JSON‑LD `Product` + `Offer` (`price`, `priceCurrency`, `availability`) ni `AggregateRating`. Con esto los productos pueden salir en Google con **precio, disponibilidad y estrellas** (rich results) → mucho más clic. Recomendado inyectarlo por producto en la vista de detalle.
- 🟡 **S2 — `BreadcrumbList` JSON‑LD** en fichas de producto/servicio (ya hay migas visuales; falta el schema).
- 🟢 **S3 — `sitemap.xml` con `<lastmod>`** y confirmación de rutas (ver A5).
- 🟢 **S4 — Google Search Console:** verificar dominio y enviar sitemap (acción del dueño).

---

## 6. 🚀 MEJORAS BASADAS EN PLATAFORMAS DE E‑COMMERCE MODERNAS
*(Shopify / Amazon / Best Buy — todas de costo $0, respetando la regla de la casa)*

1. **Reseñas y estrellas reales.** Hoy cada tarjeta dice "Atención EZEMTECH" (placeholder). Un módulo simple de reseñas (guardadas en el ERP, moderadas) + estrellas + `AggregateRating` sube conversión y SEO. *(Impacto alto)*
2. **Carrito y favoritos ligados a la cuenta (multi‑dispositivo).** Hoy viven en `localStorage` (solo ese equipo). Sincronizarlos con la cuenta del cliente en el ERP = experiencia tipo Amazon. *(Impacto alto)*
3. **Recomendados / "También te puede interesar" / "Vistos recientemente".** Aumenta ticket promedio con lógica simple (misma categoría / recientes). *(Impacto alto)*
4. **Urgencia honesta de stock.** "Solo quedan 3" cuando el stock real del ERP sea bajo (nunca inventado). *(Medio)*
5. **Cupones / códigos de descuento** aplicables en el checkout (validados server‑side). *(Medio)*
6. **Analítica sin cookies (privacy‑first, gratis):** Cloudflare Web Analytics o Plausible/Umami self‑host para medir visitas, productos vistos y conversión — hoy **no hay ninguna medición**. Imposible optimizar lo que no se mide. *(Impacto alto, esfuerzo bajo)*
7. **Recuperación de carrito abandonado** por WhatsApp/correo (el ERP ya tiene Emily + SMTP). *(Medio)*
8. **Buscador con autocompletado (typeahead) e historial.** Ya hay buscador; añadir sugerencias en vivo mejora el hallazgo. *(Medio)*
9. **Wallets nativos** (Google Pay / Apple Pay vía Stripe) — solo cuando se activen las llaves de pago. *(Bajo, futuro)*
10. **Notificaciones push PWA** (ofertas, "tu equipo está listo") — la PWA ya está; falta el permiso + Web Push (VAPID gratis). *(Medio)*

---

## 7. PLAN SUGERIDO (orden de impacto/esfuerzo)

**Rápidos y de alto valor (esta semana):**
1. Corregir versiones del SW (A1) · quitar `X-XSS-Protection` (A3) · CSP acotada (A4).
2. JSON‑LD de Producto con precio/stock (S1) → rich results.
3. Analítica sin cookies (Mejora #6) → empezar a medir ya.
4. `width/height`/`aspect-ratio` en imágenes (A2) → mejor CLS.

**Siguiente fase (impacto de negocio):**
5. Minificación en el build (R1).
6. Reseñas + estrellas reales (Mejora #1) · Recomendados (#3).
7. Carrito/favoritos ligados a la cuenta (Mejora #2).

**Continuo:**
8. A11y (foco + anuncio de ruta) · Search Console · autocompletado del buscador.

---

*Auditoría de solo lectura. No se modificó código. Ninguna llave ni secreto se expone en este documento ni existe en `web_publica/`.*
