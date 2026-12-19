# Políticas de la tienda: base legal y respuestas pendientes
Leído por el ORQUESTADOR el 2026-12-08. No es asesoría legal: conviene que una persona abogada en Bolivia revise los textos finales.

## Lo que dice la norma (texto leído en lexivox.org)
| Norma | Qué exige | Efecto en la tienda |
|---|---|---|
| D.S. 1793, art. 56 | Consentimiento expreso para tratar datos personales. Antes hay que informar: finalidad, destinatarios, **identidad y domicilio del responsable** y derechos (acceso, rectificación, actualización, cancelación, objeción, revocación). Pasarlos a terceros también requiere consentimiento. | Página de privacidad y casilla obligatoria en `/pedido` |
| D.S. 1793, art. 57 | La publicidad por medios digitales debe identificar a quien la envía y permitir rechazarla | No usar el teléfono de un pedido para publicidad sin permiso aparte |
| Ley 453, art. 18 | Entregar lo ofrecido; si no se cumple, reparar o sustituir | Producto equivocado: se cambia siempre |
| D.S. 2130, art. 13 | Responder por los daños de vender productos defectuosos | Producto defectuoso: no se puede excluir |
| Ley 453, art. 22 | Son nulas las cláusulas que limitan derechos, impiden reclamar o exoneran al proveedor | No sirve un «no se aceptan devoluciones» total |
| Ley 453, art. 40 | Tener un medio para reclamos y proteger la información de las clientas | Canal de reclamos en la página |
| D.S. 2130, art. 14 | Informar el país de origen del producto | Se puede poner en las características |

- En esas tres normas no aparece un derecho a devolver por arrepentimiento en compras por internet: si se acepta, es decisión de la tienda. No se revisaron otras normas.
- Según la prensa, en septiembre de 2026 no había ley general de datos personales, pero sí proyectos en trámite.
- AGEMED recomienda no comprar cosméticos sin Notificación Sanitaria Obligatoria (NSO). Los requisitos para vender están sin verificar.

## Datos que guarda hoy la tienda
- **Pedido (Supabase, São Paulo):** nombre, teléfono, departamento, ciudad, barrio, dirección, nota, productos y huella de la conexión (hash de la IP, no la IP).
- **WhatsApp:** el mensaje del pedido lleva esos datos.
- **Navegador de la clienta:** el carrito (`localStorage`). Sin cookies de publicidad ni analítica.
- **Vercel:** aloja la página.
- No hay pagos ni datos de tarjetas. No hay borrado automático de pedidos.

## Decidido (Juan Pablo, 2026-12-09)
- Responsable, pago (QR y transferencia), envíos y devoluciones: los escribe Kristen en `/admin/policies`.
- Los datos de los pedidos no se borran.

## Por revisar
- **Derecho de cancelación:** el D.S. 1793 obliga a informarlo y el texto sugerido lo menciona, pero hoy no hay forma de borrar un pedido. Si una clienta lo pide, hay que decidir cómo atenderlo (por ejemplo, anonimizar nombre, teléfono y dirección).
- Una persona abogada en Bolivia revisa los textos finales.
