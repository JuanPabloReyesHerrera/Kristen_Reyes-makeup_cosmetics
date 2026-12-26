# LANDING

## 1. Resumen para el proyecto
- Portada de la marca Kristen Reyes y navegación global (`landing/` + `navigation/`).
- **Estado actual (2026-12-07):** portada a pantalla completa (`min-h-section`): Novedades → `Hero` («Ver productos» y «Catálogo completo», ventana a las fotos quietas de `HeroBackdrop`) → Categorías → Ofertas → «Sobre mí» (`AboutTeaser`); `/nosotros` y `/contacto`. `AutoScroll` eliminado. Footer hecho (`navigation/components/footer.tsx`). Navbar con desplegable «Categorías» desde la base y logo/nombre de `getStoreBrand()` (Datos de la tienda). Solo tokens del tema. Ver `README.md` de `landing/` y `navigation/`. Lo que sigue en esta sección es histórico (Tanda 1).
- **Estado (2026-12-05):** hero con `AutoScroll`, slideshow de fondo `BackGroundImage`, navbar de escritorio (`NavigationMenu`) y móvil (`Sheet`). El footer **no existe en el repo** (no se encontró en otro lado; hay que hacerlo de nuevo).
- **Cambió:** antes estaba en `features/home/`, `features/layout/` y `components/shared/background-image.tsx`.
- **Deben saber los demás:** la navbar usa `BuyBotton` de `@/features/cart`. La portada muestra `ProductCarousel` de `@/features/catalog`.

## 2. Contrato
- `landing/index.ts` → `HeroBackdrop({ images, name, priority? })` (dentro de un `<main>` `relative isolate`; nunca en algo que recorte, o Safari corta la foto), `Hero({ productsAnchor, hasBackdrop, eyebrow, title, subtitle, text, consultationPhone })` (presentación y, si hay número, la tarjeta de asesoría `ConsultationCard`: lado a lado en computadora, apiladas y centradas en celular; «Ver productos» con desplazamiento suave), `BackGroundImage({ imageSrcs, alt, className?, interval?, priority? })`, `SectionHeading`, `AboutTeaser({ text, image, name })`, `AboutPage({ name, text, image })`, `ContactPage({ whatsapp, socials })`.
- `navigation/index.ts` → `Navbar({ categories?, brand })`, `Footer({ whatsapp, name })`, tipo `NavSubLink`. El logo del menú se limita a 40 px de alto y 160 px de ancho; sin logo, escribe el nombre.

## 3. Independencia
Presentacional. Depende solo de `@/shared/ui`, `@/shared/lib/utils`, `@/shared/config` y, por su `index.ts`, de `cart` (botón) y `catalog` (carrusel, desde `app/page.tsx`).

## 4. Lo que necesita de otros chats y decisiones respondidas
- La marca visible es **«Kristen Reyes»** (Juan Pablo, 2026-12-05).
- Necesita de CART: el botón abre el drawer cuando exista.

## 5. Estado y pendientes
- Probado en chrome-headless-shell (escritorio, móvil, claro y oscuro) y publicado en Vercel (2026-12-07).
- Pendiente (preguntar antes): textos reales, páginas legales, si el título del hero debe ser editable.

## 6. Instrucciones del orquestador (pendientes)
### Tanda 1 (2026-12-05) — sin esperas
- [x] Metadata en `src/app/layout.tsx` (ruta fina; tienes permiso de editarla): título «Kristen Reyes — Makeup & Beauty», template `%s | Kristen Reyes` (hoy dice «LUXÉ», que es de otro proyecto), `lang="es"`. Quita el código comentado de Geist.
- [x] Erratas en `src/shared/config/site.config.ts` (autorizado solo para esto): `socialsMdeia` → `socials`, `instagra` → `instagram`, `kistenreyes_` → `kristenreyes_`. Actualiza los usos.
- [x] `navConfig`: quita el enlace «Docs» a `docs.acme.com`. Los enlaces a páginas que no existen (`/productos/*`, `/nosotros`, `/blog`, `/contacto`) **no los borres**: lístalos como pregunta para Juan Pablo (¿qué páginas habrá?).
- [x] Limpia el error y los avisos de lint de `navigation/`.
- [x] `pnpm check` sin errores en tus carpetas. Escribe el Informe.
### Siguiente (no empezar aún)
- [x] Footer en `navigation/` (hecho; ver `navigation/components/footer.tsx`) (presentacional, con props desde `siteConfig`). Espera la aprobación del diseño por Juan Pablo.

## 7. Informe para el orquestador
### Tanda 1 — 2026-12-05 (subagente LANDING)
**Qué hice**
- `src/app/layout.tsx`: título `default` «Kristen Reyes — Makeup & Beauty» (antes «Kriste Reyes»), `template` «%s | Kristen Reyes» (antes «LUXÉ»), `lang="es"`. Quité el import comentado de Geist y los bloques comentados (`geistSans`, `geistMono` y la metadata vieja de create-next-app). La `description` y los `icons` no se tocaron.
- `src/shared/config/site.config.ts`: `socialsMdeia` → `socials` (tipo y valor), `"instagra"` → `"instagram"`, `"kistenreyes_"` → `"kristenreyes_"`. `grep` en todo `src/`: **no había usos** de `socialsMdeia` fuera de este archivo, así que no hubo que actualizar nada más. El nombre del tipo interno `socialsMedia` no se cambió (no estaba en la lista).
- `navigation/core/types.ts`: quité el enlace «Docs» (`https://docs.acme.com`). El resto de enlaces sigue igual.
- `navigation/components/desktop-navbar.tsx`: quité `type DesktopNavbarProps = {}` (el error `no-empty-object-type`), el import sin usar de `Button` y `cta` sin usar.
- `navigation/components/mobile-navbar.tsx`: quité el icono `X` y `cta` sin usar.
- `navigation/components/nav-bar.tsx`: quité el import sin usar de `navConfig`.
- `landing/components/background-image.tsx` (aviso extra que salió en mi carpeta): dependencias del `useEffect` → `[imageSrcs.length, interval]` (antes `[]`) y quité un `console.log("PrevIndex", …)` de depuración que se ejecutaba en cada render. El comportamiento del slideshow no cambia mientras el array y el intervalo no cambien.

**Cómo lo probé**
- `tsc --noEmit --incremental false -p .`: 0 errores en `landing/`, `navigation/`, `layout.tsx` y `shared/config/`.
- `eslint src/features/landing src/features/navigation src/app/layout.tsx src/shared/config`: 0 errores, 0 avisos.

**Qué no probé**
- Render en navegador (`pnpm dev`) ni `next build`: no se pueden correr en la VM. Falta ver la navbar sin «Docs» y el título de la pestaña en el Mac.

**Avisos (fuera de mi alcance, no tocados)**
- `tsc` del proyecto: 31 errores, todos fuera de mis carpetas: 23 en `features/admin/` (componentes shadcn que faltan: `alert-dialog`, `input`, `textarea`, `switch`, `select`, `badge`, `table`, y `any` implícitos derivados) y 8 en `features/catalog/` (`characteristics` en `ProductFull`). Dependen de DATA (paso 1).
- `eslint src`: 3 errores y 3 avisos, todos en `features/admin/` y `features/catalog/`.
- En la navbar el `BuyBotton` se pinta dos veces en móvil (uno en `nav-bar.tsx` y otro dentro del `Sheet`). No lo cambié (sería diseño).

**Preguntas para Juan Pablo**
1. Enlaces de la navbar a páginas que **no existen** hoy: `/productos` (padre del desplegable), `/productos/catalogo` (CATALOG la crea en el paso 5), `/productos/novedades`, `/productos/ofertas`, `/nosotros`, `/blog`, `/contacto`. ¿Qué páginas va a haber? Opciones por enlace: mantenerlo y crear la página, quitarlo, o apuntarlo a otra cosa (por ejemplo «Contacto» → WhatsApp o Instagram; «Novedades»/«Ofertas» → el catálogo con un filtro).
2. Metadata: la `description` sigue siendo «Fórmulas luminosas para cada tono de piel. Descubre nuestra colección de makeup premium.» (texto heredado). ¿Se queda o Kristen da otro texto? Y `siteConfig.description` aún dice «Descripción corta de Kristen Reyes y su marca.» (placeholder).
3. `siteConfig.url` es `https://www.kristenreyes.com`: ¿es el dominio real? (Si lo es, se podría poner `metadataBase` en el layout.)

## 8. Registro de cambios
| Fecha | Cambio | Archivos | Cómo se probó |
|---|---|---|---|
| 2026-12-05 | ORQUESTADOR: movido desde `home/`, `layout/` y `components/shared/`; creado `index.ts` | `landing/**`, `navigation/**` | `tsc --noEmit` sin errores de rutas |
| 2026-12-05 | Metadata «Kristen Reyes» (título y template), `lang="es"`, quitado código comentado de Geist | `src/app/layout.tsx` | `tsc` + `eslint` sin errores |
| 2026-12-05 | Erratas: `socialsMdeia`→`socials`, `instagra`→`instagram`, `kistenreyes_`→`kristenreyes_` (sin usos en otros archivos) | `src/shared/config/site.config.ts` | `grep` en `src/` + `tsc` |
| 2026-12-05 | Quitado enlace «Docs» (docs.acme.com) | `navigation/core/types.ts` | `tsc` + `eslint` |
| 2026-12-05 | Lint de navigation: quitados `DesktopNavbarProps`, `Button`, `X`, `cta`, `navConfig` sin usar | `navigation/components/*.tsx` | `eslint` 0 errores, 0 avisos |
| 2026-12-05 | Dependencias de `useEffect` en el slideshow y quitado `console.log` de depuración | `landing/components/background-image.tsx` | `eslint` + `tsc` |
| 2026-12-06 | ORQUESTADOR: footer, menú con categorías de la base, `/nosotros` y `/contacto` | `navigation/**`, `landing/components/about-page.tsx`, `contact-page.tsx` | chrome-headless-shell (simulado) |
| 2026-12-06 | ORQUESTADOR: portada nueva (hero compacto, `SectionHeading`, `AboutTeaser`), `AutoScroll` eliminado, colores fijos → tokens | `landing/components/**` | chrome-headless-shell (escritorio y móvil), `next build` |
| 2026-12-06 | ORQUESTADOR: `Navbar` recibe `brand` (nombre y logos) y `Footer` recibe `name`, desde Datos de la tienda | `navigation/components/nav-bar.tsx`, `footer.tsx` | chrome-headless-shell (claro y oscuro) |
| 2026-12-07 | ORQUESTADOR: tamaño máximo del logo en el menú (40 × 160 px) | `navigation/components/nav-bar.tsx` | chrome-headless-shell (120×40) |
| 2026-12-07 | ORQUESTADOR: secciones a pantalla completa, `HeroBackdrop` (fotos quietas sin recorte, por Safari), rotación con fotos precargadas, menú con nombre si no hay logo, áreas seguras del iPhone | `landing/components/hero.tsx`, `background-image.tsx`, `navigation/components/nav-bar.tsx`, `footer.tsx` | chrome-headless-shell, WebKit de macOS y iPhone (Juan Pablo) |
| 2026-12-07 | ORQUESTADOR: carrito junto al menú ☰ en móvil (quitado del panel del menú); menú en `z-40` para no tapar los paneles; el panel muestra el nombre de la marca | `navigation/components/nav-bar.tsx`, `mobile-navbar.tsx` | chrome-headless-shell (móvil y escritorio) |
| 2026-12-26 | ORQUESTADOR: `Hero` recibe las filas como `children` (más vendidos y novedades) y un `title` que va como `h1` oculto; ya no muestra etiqueta, subtítulo, texto ni botones | `components/hero.tsx`, `app/(store)/page.tsx` | Chromium simulado (escritorio e iPhone 13) |
| 2026-12-26 | ORQUESTADOR: la portada ya no lleva la cuadrícula de Novedades encima del hero (opción A de Juan Pablo); el hero va primero y sus fotos cargan con prioridad | `app/(store)/page.tsx` | `pnpm check`, Chromium simulado (escritorio e iPhone 13) |
| 2026-12-26 | ORQUESTADOR: la portada ya no usa `Hero` ni `HeroBackdrop` (las filas tienen su propio fondo); los componentes siguen exportados | `app/(store)/page.tsx` | Chromium simulado |
| 2026-12-26 | ORQUESTADOR: `Hero` vuelve a la versión de `707deed` (fotos, textos del panel, botones); la portada lo pone primero y las filas de productos después | `components/hero.tsx`, `app/(store)/page.tsx` | `pnpm check`, `next build`, Chromium simulado (escritorio e iPhone 13) con textos guardados desde el panel |
| 2026-12-26 | ORQUESTADOR: presentación del hero arriba y `AppointmentForm` abajo (nombre + fecha → WhatsApp al número de citas); lógica pura en `core/appointment.ts` | `components/hero.tsx`, `components/appointment-form.tsx`, `core/appointment.ts`, `app/(store)/page.tsx` | 7 casos de la lógica, Chromium simulado (escritorio e iPhone 13): errores, enlace `wa.me` con el mensaje, `next build` |
| 2026-12-26 | ORQUESTADOR: la portada pone el hero debajo de las filas de productos (Juan Pablo); `HeroBackdrop` con prioridad solo si no hay filas | `app/(store)/page.tsx` | `pnpm check`, `next build`, Chromium simulado (escritorio e iPhone 13) |
| 2026-12-26 | ORQUESTADOR: «Ver productos» con desplazamiento suave (`SmoothAnchor`); el formulario de cita sale del hero y lo reemplaza `ConsultationSection` (ocasión y nombre opcionales, sin fecha) debajo de Categorías; borrados `appointment-form.tsx` y `core/appointment.ts` | `components/smooth-anchor.tsx`, `components/consultation-section.tsx`, `core/consultation.ts`, `components/hero.tsx`, `index.ts`, `app/(store)/page.tsx` | `pnpm check`, `next build`, mensajes con jiti, Chromium simulado (escritorio e iPhone 13, también con menos movimiento) |
| 2026-12-26 | ORQUESTADOR: la tarjeta de asesoría pasa dentro del hero (`ConsultationCard`, antes `ConsultationSection`; ya no se exporta); hero en dos columnas en computadora, apilado y centrado en celular | `components/consultation-card.tsx`, `components/hero.tsx`, `index.ts`, `app/(store)/page.tsx` | `pnpm check`, `next build`, Chromium simulado (1280 px, iPhone 13 y 320 px: sin desborde, enlace `wa.me` correcto, sin errores) |
