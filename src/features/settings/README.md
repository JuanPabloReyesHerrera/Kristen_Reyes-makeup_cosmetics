# settings
Datos de la tienda que Kristen edita desde el panel: marca (nombre, logo claro y oscuro, ícono de la pestaña), WhatsApp de pedidos, moneda, fotos de portada y «Sobre mí».
- **Recibe:** tabla `store_settings` (fila `main`) o memoria del servidor en modo simulado.
- **Entrega:** `getStoreSettings()` y `getStoreBrand()` (lectura pública, servidor, una consulta por petición con `cache`), `DEFAULT_BRAND` y `StoreSettingsForm` (panel; guardar exige admin).
- **Reglas de logos e ícono** (`core/brand-image-rules.ts`): formato PNG/WebP, peso, ancho mínimo y proporción; aviso si el logo no tiene fondo transparente. El servidor solo acepta imágenes de marca nuevas que vengan de `product-images/brand/` en PNG/WebP.
- **Marca:** las imágenes salen solo de la base; no hay archivos por defecto en el código. Sin logo, el menú escribe el nombre; sin logo oscuro se usa el claro; sin nombre, el de `site.config.ts`; sin fotos de portada, fondo oscuro. No pongas `app/favicon.ico`: taparía el que se suba.
- **Cómo se prueba:** `/admin/settings` → guardar → abrir el carrito en la tienda.
