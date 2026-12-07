# settings
Datos de la tienda que Kristen edita desde el panel: marca (nombre, logo claro y oscuro, ícono de la pestaña), WhatsApp de pedidos, moneda, fotos de portada y «Sobre mí».
- **Recibe:** tabla `store_settings` (fila `main`) o memoria del servidor en modo simulado.
- **Entrega:** `getStoreSettings()` y `getStoreBrand()` (lectura pública, servidor, una consulta por petición con `cache`), `DEFAULT_BRAND` y `StoreSettingsForm` (panel; guardar exige admin).
- **Marca:** lo que Kristen deja vacío usa lo de siempre (`site.config.ts` y `public/`). Sin logo oscuro se usa el claro. El favicon por defecto vive en `public/favicon.ico` (no en `app/`, porque el de `app/` taparía el que se suba).
- **Cómo se prueba:** `/admin/settings` → guardar → abrir el carrito en la tienda.
