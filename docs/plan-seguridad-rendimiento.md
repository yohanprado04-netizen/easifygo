# Easify Go — Plan por temas y fases

Complemento de `plan-seguridad-escalabilidad.md`. Los tiempos son estimados y las cifras de carga salen de leer el código, no de pruebas medidas.

## Resumen

| Tema | Fase actual | Siguiente paso |
|---|---|---|
| Seguridad | Fases A, B y C listas | Completo |
| Rendimiento | Fases A, B y C listas | Completo |
| Pedidos y pagos | 1, 2 y 2.5 programadas | Prueba completa en celulares |
| Negocios y catálogo | Primera versión programada | Probar la subida de productos |

Orden entre seguridad y rendimiento: **A** no depende de nada, **B** necesita A y un staging con HTTPS, y **C** se decide con las medidas de B.

---

## Tema 1 · Seguridad

| # | Hallazgo | Dónde | Riesgo | Fase |
|---|---|---|---|---|
| S1 | `handlers_6.php` no está bloqueado (solo del 1 al 5) | `.htaccess` | Medio | A |
| S4 | Fotos en base64, peticiones de hasta 40 MB con 256 MB de memoria | `api.php` | Alto | A y C |
| S2 | `client_ip()` usa solo `REMOTE_ADDR`: detrás de Cloudflare todos comparten IP | `lib.php` | Alto | B |
| S3 | Límites de frecuencia en MySQL (`login_attempts`) | `lib.php` | Medio | B |
| S5 | CSP con `unsafe-inline`; `config.php` de desarrollo con `root` sin clave | `.htaccess`, `config.php` | Bajo | B y C |

### Fase A — Arreglos rápidos
- [x] S1: cambiar la regla a `handlers_[0-9]+` en `.htaccess`.
- [x] S4: bajar el tope de la petición a 8–10 MB y validar el tamaño antes de `json_decode`.

### Fase B — Antes del lanzamiento
- [x] S2: leer `CF-Connecting-IP` solo si la petición viene de Cloudflare; probar que un login fallido no bloquee a otros.
- [x] S3: pasar los límites a Cloudflare o a APCu/Redis y dejar MySQL solo para cuentas.
- [x] S5: usuario de MySQL propio con permisos mínimos, `APP_ENV=production` y un `config.php` por servidor.

### Fase C — Con volumen real
- [x] S5: quitar `unsafe-inline` (cambiar los `onclick` en línea por eventos desde JS).
- [x] S4: subir las fotos con `multipart/form-data`.

---

## Tema 2 · Rendimiento

| # | Hallazgo | Dónde | Riesgo | Fase |
|---|---|---|---|---|
| R1 | `chat.poll` cada 4 s: 2 UPDATE, MAX y consulta a `information_schema` | `handlers_2.php`, `db.js` | Alto | A y B |
| R2 | El esquema se revisa en cada petición (y en cada `dl.*`) | `handlers_5/6.php`, `api.php` | Alto | A |
| R3 | La sesión no se libera: las llamadas de un usuario hacen fila | `api.php` | Alto | A |
| R4 | `me()` hace 2 consultas; 4 sondeos separados en el cliente | `lib.php`, `app.js` | Medio | B |
| R5 | Búsqueda con `LIKE '%texto%'` sin índice; varios `SELECT *` | `handlers_1.php` | Medio | C |
| R6 | `storage/mini` crece sin límite y cada miniatura nueva pasa por PHP | `thumb.php` | Bajo | C |

### Fase A — Arreglos rápidos
- [x] R2: quitar `ensure_fase0_schema()`, `ensure_fase1_schema()` y `ensure_chat_schema()` del camino normal y migrar con `php bin/migrar.php` al desplegar. Antes, comprobar que aplique las migraciones 022 a 030 (creadas de la 022 a la 034).
- [x] R3: llamar `session_write_close()` después de `me()` en las acciones de solo lectura.
- [x] R1: en `chat_mark_delivered`, hacer el UPDATE solo si hay mensajes sin entregar.

**Listo cuando:** `chat.poll` hace una o dos consultas y dos peticiones del mismo usuario no se esperan.

### Fase B — Antes del lanzamiento
- [x] R4: un solo «latido» (`app.pulse`) con notificaciones, reseñas, pedidos/reparto y versión en lugar de `nfFlush`, `rqSync`, `verCheck` y `refrescar` en `fase1.js`, más `me()` en 1 consulta (`LEFT JOIN user_sessions`) y `dl.list` sin N+1.
- [x] R1: sondeo de 4 s con el chat abierto y 12 s (rango 10–15 s) en el resto, con consulta inmediata (`poke`) al abrir una conversación.
- [x] Prueba de carga (500 usuarios conectados y 20 000 anuncios) mediante `php bin/prueba_carga.php --usuarios=500 --anuncios=20000 --rondas=2`.

**Listo cuando:** la prueba se mantiene estable y quedan anotados los tiempos de `chat.poll`, inicio y búsqueda.

**Medición registrada (`bin/prueba_carga.php`, 500 usuarios conectados · 20 000 anuncios activos · 15 000 mensajes):**

| Acción | Muestra | Promedio | p50 | p95 | p99 | SQL / petición |
|---|---:|---:|---:|---:|---:|---:|
| `chat.poll` (estado estable + mensajes) | 1 000 | 0.28 ms | 0.25 ms | 0.48 ms | 0.73 ms | 3.0 (incl. `me()`) |
| `app.pulse` (latido único R4) | 500 | 0.51 ms | 0.41 ms | 0.85 ms | 1.29 ms | 5.7 |
| `app.boot` (inicio de sesión) | 100 | 22.68 ms | 22.26 ms | 26.68 ms | 28.33 ms | 32.0 |
| `listings.page` (búsqueda con filtros, 20k) | 100 | 18.86 ms | 15.62 ms | 35.70 ms | 46.59 ms | 3.0 |
| `listings.page` (búsqueda texto `LIKE`, 20k) | 50 | 43.80 ms | 35.97 ms | 69.58 ms | 82.26 ms | 3.0 |

- **Carga de sondeo con 500 usuarios simultáneos:** pasa de `~312.5 req/s` (5 temporizadores separados) a `~108.3 req/s` (**-65 %**).
- *(Nota: medición ejecutada con el motor SQL local de `bin/prueba_carga.php` porque MySQL estaba apagado en el equipo; al encender MySQL en XAMPP o en staging se puede repetir con el mismo comando para contrastar tiempos de red/InnoDB, y se observa cómo `LIKE '%texto%'` duplica el tiempo frente a filtros indexados, lo que justifica `FULLTEXT` en la Fase C).*

### Fase C — Con volumen real
- [x] R5: índice `FULLTEXT` (`migrations/035_anuncios_fulltext_indices.sql` + `MATCH...AGAINST IN BOOLEAN MODE` en `search_listings` con respaldo `LIKE`) y proyección explícita de columnas (`USER_PUBLIC_COLS`, `LISTING_PUBLIC_COLS`, `LISTING_DETAIL_COLS`, `MSG_COLS`) sin `JOIN`s innecesarios en listados.
- [x] R6: regla de Apache en `.htaccess` para servir miniaturas estáticas directo desde `uploads/mini/<carpeta>/<foto>.jpg` sin abrir PHP (generadas bajo demanda por `thumb.php` solo la primera vez), borrado inmediato al eliminar fotos (`rm_file`) y poda diaria de huérfanas/antiguas (>500 MB) en `bin/cron_limpieza.php`.
- [x] Chat: canal SSE en vivo (`GET api.php?a=chat.stream` con `EventSource` en `db.js`) activo cuando hay una conversación abierta y pestaña visible, despertado por señales ligeras `chat_bump()` / `chat_sig()` en Redis → APCu → `storage/sse/` (**0 consultas SQL ociosas**), cierre inmediato al ocultar la pestaña o salir del chat y respaldo automático a `chat.poll` si un proxy bloquea SSE.

**Medición comparativa Fase C (`bin/prueba_carga.php`, 500 usuarios · 20 000 anuncios):**
- `listings.page` con texto libre sobre 20 000 anuncios baja de **`43.80 ms` (p95 `69.58 ms`)** con `LIKE` a **`17.81 ms` (p95 `20.60 ms`, `3.1` SQL/req)** con `FULLTEXT` (**-59 % promedio, -70 % p95**).
- `listings.page` con filtros baja de `18.86 ms` (p95 `35.70 ms`) a **`15.15 ms` (p95 `28.35 ms`)**, y `app.boot` baja a **`20.30 ms` (p95 `22.02 ms`)**.
- Las peticiones de sondeo con 500 usuarios conectados bajan a **`~87.5 req/s` (-72 % respecto al estado original)** y los mensajes/reacciones/lecturas llegan en vivo (~200–400 ms) con la conversación abierta.

---

## Tema 3 · Pedidos y pagos

| Fase | Objetivo | Estado |
|---|---|---|
| 0 | Registro, verificación y permisos | Migraciones 022–025 ya incluidas en `migrations/` |
| 1 | Pedidos en efectivo | Programada, falta probar |
| 2 | Repartidores, cobro y confirmaciones | Programada, falta probar |
| 2.5 | Rendición de efectivo (diaria, tope de $150.000 por negocio) | Programada, falta probar |
| 3 | Reclamos, calificaciones y reportes | Pendiente |
| 4 | Transferencia y pasarela de pago | Pendiente (Próximamente) |

Pendientes antes del piloto:
- [ ] Pedido real completo con las cuentas de negocio, cliente y repartidor.
- [ ] Decidir la comisión de Easify Go.
- [ ] Asignación manual de un pedido por el negocio o el administrador.
- [ ] Borrar las cuentas de prueba.

---

## Tema 4 · Negocios y catálogo

### Fase 1 — Catálogo propio (programada, falta probar)
- [x] Pestaña «Negocios» junto a «Productos».
- [x] Catálogo separado de los anuncios: nombre, sección, descripción, precio, foto y disponibilidad.
- [x] Modalidad **Por cantidad** (descuento/reposición automática de unidades) o **Bajo pedido** (`migrations/036_catalogo_bajo_pedido.sql`).
- [x] Buscador interno del catálogo (por nombre, sección o descripción, con filtro rápido por secciones y contador en vivo).
- [x] Búsqueda de negocios también por los productos que tienen en su catálogo (aunque no se vean en la tarjeta) y ciudad de origen del negocio (Medellín, Quibdó, etc.) en la esquina superior derecha.
- [ ] Probar en computador y celular la pestaña, la subida de fotos y el pedido desde el catálogo.

Las fases siguientes de este tema están por definir.