# Easify Go — Plan de Empresas: Login, Módulos, Publicación y Pago de Facturas

Complemento del **Tema 3 (Pedidos y pagos)** y **Tema 4 (Negocios y catálogo)** de `docs/plan-seguridad-rendimiento.md`.

## Resumen

| Fase | Objetivo | Estado |
|---|---|---|
| Fase A | Login con NIT/correo/usuario + elección de módulos (*Catálogo*, *Facturas*, *Servicios*) | Lista |
| Fase B | Panel «Mi empresa», directorio de Negocios y publicación adaptada según módulos | Lista |
| Fase C | Módulo «Pagar factura / plan / cuota» con referencia, comprobante y recibo | Lista |
| Fase D | Cobro automático con pasarela en línea (`pay_on = 1`, PSE / Nequi / Tarjeta) | Pendiente |

---

## Matriz por tipo de empresa

| Módulos activos | Qué ve el cliente en su perfil / tarjeta | Qué ve la empresa en su panel | Qué puede publicar |
|---|---|---|---|
| **Con Catálogo** | Catálogo con buscador, *Por cantidad* o *Bajo pedido*, carrito y botón **Pedir**. | Catálogo, Pedidos, Horario/barrios, Cuentas e Historial. | Catálogo + anuncios en **Empresas**, **Productos** (*Variedad*), **Ofertas**, **Empleos** y **Eventos**. |
| **Pago de facturas (sin catálogo)** | Botón principal **«Pagar factura o plan»** + insignia *Pago de facturas*. | Recaudos, Configurar referencia/planes e Historial de pagos. | Planes/tarifas en **Empresas** y **Servicios**, **Ofertas**, **Empleos** y **Eventos**. |
| **Servicios y cotizaciones** | Botón **«Cotizar / Agendar»** directo al chat con plantilla. | Solicitudes en chat, Mis anuncios y Perfil comercial. | Servicios en **Servicios** y **Empresas**, **Ofertas**, **Empleos** y **Eventos**. |
| **Mixta** | Botón **«Pagar factura»** + **Catálogo** debajo. | Pedidos y Facturas unificados en *Mi empresa*. | Todo lo anterior. |

---

## Fase A — Login empresarial con NIT y registro modular ligero
- [x] E1: Permitir login con **NIT** (con o sin guion), correo o `@usuario` en `find_account()` (`handlers_1.php`) y `app.js`.
- [x] E2: Migración `migrations/037_empresas_modulos.sql` en `business_profiles` (`has_catalog`, `has_billing`, `has_quotes`, `delivery_mode`) y nuevas categorías empresariales (*Telecomunicaciones*, *Educación*, *Salud/Gimnasio*, *Cooperativas/Finanzas*, *Hogar/Ferretería*, *Turismo/Transporte*).
- [x] E3: Pregunta de selección múltiple en registro y perfil (*«¿Qué ofrece tu empresa?»*), mostrando opciones de repartidor solo si `has_catalog = 1`, fotos iniciales opcionales y permitiendo activar/desactivar módulos después desde *Mi perfil* (`biz.saveModules`).

## Fase B — Panel «Mi empresa», directorio y publicación adaptada
- [x] E4: Adaptar el panel `Mi empresa` / `Mi negocio` (`fase1.js`) para mostrar solo las herramientas de los módulos activos.
- [x] E5: Mostrar en la pestaña **Negocios** también las empresas verificadas de *Pago de facturas* y *Servicios* (con su insignia de módulo y su ciudad arriba a la derecha), y guiar la pantalla **Publicar** según sus módulos.

## Fase C — Módulo «Pagar factura / plan / cuota»
- [x] E6: Migración `migrations/038_empresas_facturas.sql` (`billing_settings` y `bill_payments`) + almacenamiento privado de comprobantes en `storage/bill/<id>/` con control de permisos en `api.php`.
- [x] E7: Flujo de pago/reporte de factura desde la tarjeta y el perfil de la empresa (planes sugeridos o valor libre, referencia/contrato, titular y comprobante imagen/PDF), notificación en `app.pulse` + chat, confirmación/rechazo desde `Mi empresa` y recibo con código único (`EG-...`).

## Fase D — Pasarela en línea (Tema 3 · Fase 4)
- [ ] E8: Conectar `bill_payments` y `orders` con pasarela (PSE / Nequi / Tarjetas) para empresas con `pay_on = 1` en `payment_grants`.
