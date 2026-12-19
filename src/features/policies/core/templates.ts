import type { PolicyPageKey } from "./policies";

// Textos sugeridos para empezar. Kristen los revisa y cambia en el panel: lo que dice
// [COMPLETAR …] lo decide ella y no se puede publicar sin cambiarlo.
// Base: Ley 453 y su reglamento (D.S. 2130), D.S. 1793 (datos personales). Ver docs/POLITICAS.md.
// No reemplazan la revisión de una persona abogada.

export const POLICY_TEMPLATES: Record<PolicyPageKey, string> = {
  privacyText: `## Qué datos te pedimos
Cuando haces un pedido te pedimos tu nombre, tu teléfono (WhatsApp), el departamento, la ciudad, el barrio o zona, la dirección de entrega y, si quieres, una nota. No te pedimos datos de tarjetas: en la página no se cobra nada.

## Para qué los usamos
- Registrar tu pedido y darte un número para seguirlo.
- Coordinar contigo el pago y la entrega por WhatsApp.
- Atender tus consultas, cambios y reclamos.
No los usamos para enviarte publicidad, salvo que nos des permiso aparte.

## Quién los recibe
- Kristen y quienes la ayudan a preparar y entregar tus pedidos.
- La empresa de transporte o la persona que hace la entrega, solo con los datos necesarios para llevar tu pedido.
- Los servicios donde funciona la tienda (alojamiento de la página y base de datos), que guardan la información por nosotros.
No vendemos tus datos ni los compartimos con otras empresas. Solo los entregaríamos por orden escrita de una autoridad judicial.

## Cuánto tiempo los guardamos
Guardamos el historial de pedidos mientras la tienda funcione, para atender cambios, reclamos y llevar nuestras cuentas.

## Seguridad
La página usa conexión cifrada (HTTPS). Los pedidos solo los ve la administración de la tienda, que entra con usuario y contraseña. Para evitar pedidos falsos guardamos una huella cifrada de tu conexión; nunca tu dirección IP.

## En tu navegador
Tu carrito se guarda en tu propio navegador para que no lo pierdas. No usamos cookies de publicidad ni de seguimiento.

## Tus derechos
Puedes pedirnos ver, corregir o actualizar tus datos, oponerte a que los usemos para algo distinto de tus pedidos, pedir su cancelación o retirar tu consentimiento (no afecta lo que ya se hizo). Escríbenos por WhatsApp y te respondemos.

## Tu consentimiento
Al marcar la casilla antes de hacer un pedido aceptas que usemos tus datos como se explica aquí. Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha.`,

  termsText: `## Cómo funciona un pedido
- Eliges tus productos y confirmas tus datos de entrega en la página.
- Tu pedido queda registrado con un número y en estado «Pendiente», y se abre WhatsApp para enviárnoslo.
- Te confirmamos por WhatsApp la disponibilidad, el total y el costo del envío. El pedido queda firme cuando lo confirmamos y recibimos tu pago.
- Mientras está pendiente, el producto no queda reservado: si se agota antes, te avisamos.

## Precios
Los precios publicados son el precio final de cada producto, en la moneda que se muestra en la tienda. El envío se cobra aparte y te lo informamos antes de que pagues. [COMPLETAR: ¿emites factura? Si sí, cómo se pide.]

## Productos
Los colores pueden verse un poco distintos según tu pantalla. En cada producto indicamos su descripción y características; si tienes dudas sobre un tono o un ingrediente, pregúntanos antes de comprar.

## Cambios, devoluciones y reclamos
Las condiciones de cambio están en la página «Cambios y devoluciones». Si algo no salió bien, escríbenos por WhatsApp. También puedes acudir al Viceministerio de Defensa de los Derechos del Usuario y del Consumidor.`,

  returnsText: `## Producto dañado, con defecto o equivocado
Si tu producto llega dañado, con un defecto o no es el que pediste, escríbenos por WhatsApp dentro de [COMPLETAR: número] días desde que lo recibes, con tu número de pedido y una foto. Te lo cambiamos por el mismo producto o, si no hay, te devolvemos lo que pagaste. En este caso el envío corre por nuestra cuenta.

## Cambio por otro motivo
[COMPLETAR: elige una opción y borra las demás]
- Por higiene, los productos abiertos o usados no tienen cambio. Si no abriste el producto y conserva su sello, puedes cambiarlo por otro dentro de [COMPLETAR: número] días. El envío del cambio lo pagas tú.
- No aceptamos cambios por gusto o por tono. Pregúntanos antes de comprar y te ayudamos a elegir.

## Cómo devolvemos el dinero
Por el mismo medio con el que pagaste (QR o transferencia), dentro de [COMPLETAR: número] días hábiles desde que recibimos el producto.

## Tus derechos
Estas condiciones no limitan los derechos que te da la Ley 453 de Defensa de los Derechos de las Usuarias y los Usuarios y de las Consumidoras y los Consumidores.`,
};
