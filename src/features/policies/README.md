# policies
Datos legales y políticas que Kristen edita en `/admin/policies`: responsable (nombre, NIT, domicilio), formas de pago (texto y QR), envíos, privacidad, términos y devoluciones.
- **Recibe:** tabla `store_policies` (fila `main`) o memoria del servidor en modo simulado.
- **Entrega:** `getStorePolicies()` (lectura pública; si la base falla devuelve `null` y la tienda sigue sin políticas), `PoliciesForm` (panel; guardar exige admin), `PolicyPage`, `publishedLinks`, `POLICY_PAGES`.
- **Páginas:** `/privacidad`, `/terminos` (con pago y envíos) y `/devoluciones`. Sin texto, la página da 404 y no sale en el pie.
- **Reglas** (`core/policies.ts`): no se publica un texto con `[COMPLETAR …]`; para publicar la privacidad hacen falta el nombre y el domicilio del responsable (D.S. 1793, art. 56). El QR solo se acepta desde `product-images/payments/`.
- **Textos sugeridos** (`core/templates.ts`): punto de partida con lo que pide la ley (ver `docs/POLITICAS.md`). No reemplazan a una persona abogada.
- **Formato** (`core/policy-text.ts`): párrafos separados por una línea en blanco, `## ` subtítulo y `- ` punto de lista.
- **Consentimiento:** la casilla de `/pedido` (CART) es obligatoria; el servidor la revisa en `validateOrderInput` (`acceptsPolicies`).
