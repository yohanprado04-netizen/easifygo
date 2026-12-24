# Easify Go · Instalación con PHP + MySQL (Hostinger / cPanel)

Funciona en **Hostinger**, **cPanel** o cualquier hosting con Apache / LiteSpeed, PHP 8.1+ y MySQL/MariaDB. No necesita Node, Composer ni servicios externos.

## Archivos principales en `public_html`

| Archivo | Para qué sirve |
|---|---|
| `index.php`, `seo.php`, `sitemap.php` | Entrada principal con SSR SEO dinámico, Open Graph, Schema.org y `/sitemap.xml` |
| `config.php` | **Tus datos en el servidor**: clave de MySQL, correo, Google (se crea a partir de `config.example.php`, no se sube a Git) |
| `api.php`, `lib.php`, `handlers_*.php` | API y lógica del servidor |
| `app.js`, `store.js`, `db.js`, `style.css` | Interfaz de usuario, estado y conexión con `api.php` |
| `.htaccess` | Seguridad, redirecciones 301 (`chocomarket.com` → `easifygo.com`), rutas limpias SEO y compresión Web Vitals |
| `sw.js`, `manifest.webmanifest` | PWA instalable y notificaciones push |
| `database.sql`, `migrations/` | Esquema inicial y migraciones numeradas (001 a 014) |
| `bin/superadmin.php`, `bin/crear_admin.php` | Creación del super administrador o administradores por consola |
| `bin/cron_limpieza.php` | Limpieza diaria y rotación de logs (solo consola / Cron) |
| `conexion-test.php` | Diagnóstico de instalación (mantener `ALLOW_TEST_PAGE = false` al terminar) |

## Pasos

1. **Base de datos** (cPanel › *Bases de datos MySQL*): crea una base y un usuario propio con contraseña fuerte, y asígnale **permisos mínimos**: `SELECT, INSERT, UPDATE, DELETE` (más `CREATE, ALTER, INDEX, REFERENCES` al correr migraciones; no marques `DROP` ni uses `root`).
2. **Importar**: cPanel › *phpMyAdmin* › elige tu base › pestaña **Importar** › sube `database.sql`.
   Después aplica las migraciones (traen la tabla `divipola` con los 1122 municipios del país y los códigos de municipio): por *Terminal* o SSH, `php bin/migrar.php`. Sin terminal, importa en phpMyAdmin los archivos de `migrations/` uno por uno, en orden numérico.
3. **Configurar**: edita `config.php` con el nombre de la base, usuario y clave (y `MAIL_FROM` con un correo de tu dominio).
4. **Subir** todos los archivos y renombrar `htaccess.txt` → `.htaccess`.
5. **Verificar**: abre `https://tudominio.com/conexion-test.php`. Todo debe salir ✓.
6. **Primer administrador**. En *Terminal* de cPanel o por SSH:
   ```
   php bin/crear_admin.php tu-correo@dominio.com UnaClaveSegura "Tu nombre"
   ```
   Si tu hosting no tiene terminal: regístrate normal en la app y, en phpMyAdmin, ejecuta
   `UPDATE users SET role='admin' WHERE email='tu-correo@dominio.com';`
7. **Borra `conexion-test.php`** (o pon `ALLOW_TEST_PAGE = false`).
8. **Tarea Cron** (cPanel › *Tareas Cron*, una vez al día):
   `/usr/local/bin/php /home/TU_USUARIO/public_html/bin/cron_limpieza.php`
   Rechaza verificaciones de más de 7 días **y borra las fotos de la cédula**.
9. Activa el **SSL gratuito** (AutoSSL) y descomenta la redirección a HTTPS en `.htaccess`.

## Seguridad (qué cambió frente al prototipo)

- Contraseñas con `password_hash()` (bcrypt). **No existe el admin `admin123`.**
- Sesión con cookie `HttpOnly` + `SameSite`; protección anti-CSRF; bloqueo tras 8 intentos fallidos.
- Nadie puede darse rol de admin, verificarse ni cambiar contadores: la API solo acepta campos permitidos.
- Todas las consultas usan sentencias preparadas (sin inyección SQL).
- Las fotos se validan, se **reducen y re-codifican** con GD (un archivo PHP disfrazado de imagen se rechaza), y `uploads/` no ejecuta código.
- Chat y cédulas viven en `storage/` (bloqueado desde la web) y solo se sirven con permiso: ni el admin lee chats ajenos.
- Calificaciones y reseñas de la app son anónimas también para el admin.
- Si una petición falla, las fotos que alcanzó a subir se borran solas.

## Usar `db.js` desde la app

```js
await DB.auth.signUp({email, password, name, uname, tel, mun, terms:true});
await DB.auth.signIn(email, password);
const items = await DB.listings.search({q:'casa', cat:'arr', mun:'Quibdó', ord:'menor'});
await DB.listings.create({c:'arr', t:'Casa', p:850000, loc:'Centro', d:'…', ph:[dataUrl]});
const th = await DB.chat.open(sellerId, listingId);  await DB.chat.send(th, 'Hola');
const stop = DB.chat.subscribe(msg => …);            // consulta cada 4 s
```
Módulos: `auth, catalog, profiles, listings, favorites, chat, ratings, reports, content, reviews, notifications, verification, admin, track`.

## Pendiente: conectar `app.js`

`app.js` **todavía lee y escribe localStorage**. Hay que migrarlo módulo por módulo (primero registro/ingreso, luego catálogo, anuncios, chat). Cosas a tener en cuenta:

- Los `id` ahora son números cortos: "Nuevo hoy" debe usar `x.ts` en lugar de `x.id > 1e12`.
- Contraseña mínima: 6 (el registro actual acepta 4).
- Las llamadas son `async`: las pantallas deben esperar los datos.
- La búsqueda ignora tildes y mayúsculas, pero **no** corrige errores de escritura ni usa el diccionario de sinónimos de la app (eso sigue siendo del cliente).

## Limitaciones conocidas

- **Tiempo real** = consulta cada 4–6 s (PHP clásico no mantiene conexiones abiertas).
- **Correo** usa `mail()` de PHP: si tu hosting lo restringe, los códigos de recuperación no llegarán (habría que usar SMTP). La recuperación por **SMS** no está incluida.
- **Notificaciones push con la app cerrada** requieren la librería `web-push` (Composer) y claves VAPID; la tabla `push_subscriptions` y `DB.notifications.savePush` ya están listas, falta el envío.
- **Entrar con Google**: pon tu `GOOGLE_CLIENT_ID` en `config.php`; el botón (Google Identity Services) debe agregarse en la pantalla de ingreso y llamar a `DB.auth.signInWithGoogle(credential)`.
- `htaccess.txt` es para **Apache**. En Nginx hay que bloquear a mano `storage/`, `config.php`, `lib.php`, `handlers_*.php` y `*.sql`.
