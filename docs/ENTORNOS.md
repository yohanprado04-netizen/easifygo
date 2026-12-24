# Easify Go · Entornos, registros, migraciones y datos de prueba

## 1. Entornos

Hay tres, cada uno con **su propio `config.php`** (nunca se sube al repositorio; se parte de `config.example.php`).

| | development (tu PC) | staging (pruebas) | production (público) |
|---|---|---|---|
| `APP_ENV` | `'development'` | `'staging'` | `'production'` |
| Base de datos | local | propia, copia de producción sin datos reales | propia |
| Usuario de MySQL | propio o local | **uno propio** (`root` bloqueado) | **uno propio, contraseña fuerte** (`root` o clave vacía bloquean el arranque) |
| `DEBUG_RETURN_CODE` | puede ser `true` | **`false`** (si es `true` la app no arranca) | **`false`** (si es `true` la app no arranca) |
| `ALLOW_TEST_PAGE` | `false` | **`false`** (si es `true` la app no arranca) | **`false`** (si es `true` la app no arranca) |
| Datos de prueba (`bin/semilla.php`) | sí | sí | **nunca** (el script se niega) |

Si `APP_ENV` no está en `config.php`, se asume `production` (lo más seguro).

### Usuario de MySQL con permisos mínimos (S5)

En lugar de `ALL PRIVILEGES` o `root`, crea un usuario exclusivo para la base de Easify Go:

```sql
CREATE USER 'easifygo_app'@'localhost' IDENTIFIED BY 'UNA_CONTRASENA_LARGA_Y_UNICA';
-- En operación diaria solo necesita leer y escribir filas (ni DROP, ni GRANT, ni FILE):
GRANT SELECT, INSERT, UPDATE, DELETE ON easifygo_prod.* TO 'easifygo_app'@'localhost';
-- Si vas a ejecutar migraciones (php bin/migrar.php) con ese mismo usuario, añade solo DDL:
GRANT CREATE, ALTER, INDEX, REFERENCES ON easifygo_prod.* TO 'easifygo_app'@'localhost';
FLUSH PRIVILEGES;
```

En cPanel › *Bases de datos MySQL*, al asociar el usuario a la base marca únicamente **SELECT, INSERT, UPDATE, DELETE** (y **CREATE, ALTER, INDEX, REFERENCES** cuando apliques migraciones; nunca `DROP`, `ROUTINE`, `EVENT` ni `TRIGGER`).

### Cloudflare y límites de frecuencia (S2 y S3)

- `client_ip()` lee `CF-Connecting-IP` **únicamente** si `REMOTE_ADDR` pertenece a los rangos oficiales de Cloudflare (`TRUST_CLOUDFLARE = true` por defecto). Si un atacante envía `CF-Connecting-IP` directo al servidor de origen, se ignora.
- Los límites de seguridad sobre cuentas (`login_attempts`: contraseña, 2FA, verificación de correo) se guardan en MySQL; el resto de límites (mensajes, búsquedas, publicaciones, ráfagas por IP) usan **Redis** (si defines `REDIS_HOST`), **APCu** en memoria o archivos ligeros en `storage/rate/`, sin golpear MySQL.

## 2. Registro de errores

- Los errores de PHP **no se muestran en pantalla** en la web (romperían las respuestas y revelarían rutas); se guardan en un archivo.
- Por defecto: `storage/logs/php-errors.log` (esa carpeta está protegida por `storage/.htaccess`).
- Mejor aún, fuera de la carpeta pública: en `config.php` define `const LOG_DIR = '/home/TU_USUARIO/logs/easifygo';` (la carpeta debe poder escribirse).
- Ver el log en vivo: `tail -f storage/logs/php-errors.log`.
- `bin/cron_limpieza.php` (diario) archiva el log cuando pasa de 5 MB y conserva 3 copias.

## 3. Migraciones de base de datos

Ver [`migrations/README.md`](../migrations/README.md). Resumen: `php bin/migrar.php --nueva nombre`, editar, `php bin/migrar.php`.

## 4. Datos de prueba con volumen

Solo en `development` o `staging`:

```bash
php bin/semilla.php                                   # 200 usuarios, 2000 anuncios, 500 chats, 5000 mensajes
php bin/semilla.php --usuarios=1000 --anuncios=10000 --conversaciones=3000 --mensajes=100000
php bin/semilla.php --con-admin --clave=UnaClave123   # además crea un administrador de prueba
php bin/semilla.php --borrar                          # elimina todo lo que creó el script
```

**Cuentas de prueba** (las crea el script; la contraseña se muestra al terminar y no se guarda en ningún archivo):

| Cuenta | Rol |
|---|---|
| `semilla+1@easifygo.test`, `semilla+2@easifygo.test`, … | usuarios (compradores y vendedores) |
| `semilla+admin@easifygo.test` (solo con `--con-admin`) | administrador |

En un staging público no uses `--con-admin` con una contraseña simple. Los anuncios de semilla no tienen fotos.

## 5. Antes de subir al repositorio

`git status` no debe mostrar `config.php`, `uploads/` ni `storage/` (salvo sus `.htaccess` e `index.html`, que **sí** deben versionarse porque protegen esas carpetas).
