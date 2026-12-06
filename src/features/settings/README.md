# settings
Datos de la tienda que Kristen edita desde el panel (hoy: WhatsApp de pedidos).
- **Recibe:** tabla `store_settings` (fila `main`) o memoria del servidor en modo simulado.
- **Entrega:** `getStoreSettings()` (lectura pública, servidor) y `StoreSettingsForm` (panel; guardar exige admin).
- **Cómo se prueba:** `/admin/settings` → guardar → abrir el carrito en la tienda.
