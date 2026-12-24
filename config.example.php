<?php
/* Easify Go · Configuración de EJEMPLO.
 * Copia este archivo como "config.php" en cada servidor (tu PC, staging, producción) y
 * edita los valores. config.php NUNCA se sube al repositorio (está en .gitignore).
 * Más detalles en docs/ENTORNOS.md */

// --- Entorno: 'development' (tu PC) | 'staging' (pruebas) | 'production' (público) ---
// Si falta, se asume 'production' (lo más seguro).
const APP_ENV = 'production';

// --- Base de datos: un usuario propio con permisos mínimos solo sobre esta base (NUNCA root ni clave vacía) ---
// En staging/production la app bloquea el arranque si DB_USER es 'root' o si DB_PASS está vacía.
// Permisos recomendados en uso normal: SELECT, INSERT, UPDATE, DELETE (y CREATE, ALTER, INDEX, REFERENCES al correr php bin/migrar.php).
const DB_HOST = 'localhost';
const DB_NAME = 'TU_BASE_DE_DATOS';
const DB_USER = 'TU_USUARIO';
const DB_PASS = 'TU_CONTRASENA_FUERTE';

// --- Proxy / Cloudflare y caché de límites (opcional) ---
// TRUST_CLOUDFLARE = true lee CF-Connecting-IP SOLO cuando la conexión viene de los rangos oficiales de Cloudflare.
const TRUST_CLOUDFLARE = true;
// const TRUSTED_PROXIES = [];          // IPs o CIDRs adicionales si tienes tu propio proxy inverso delante
// const REDIS_HOST      = '127.0.0.1'; // opcional: si activas Redis, los límites de frecuencia usan Redis en vez de APCu/disco
// const REDIS_PORT      = 6379;
// const REDIS_PASS      = '';

// --- General ---
const APP_NAME      = 'Easify Go';
const MAIL_FROM     = 'no-reply@easifygo.com';     // remitente de los códigos de recuperación
const VAPID_SUBJECT = 'mailto:easifygo@gmail.com';
const TIMEZONE      = 'America/Bogota';

// --- Registro de errores (opcional) ---
// Mejor fuera de la carpeta pública, por ejemplo: '/home/TU_USUARIO/logs/easifygo'
// Si lo omites se usa storage/logs (protegido por .htaccess).
// const LOG_DIR = '/home/TU_USUARIO/logs/easifygo';

// --- Iniciar sesión con Google (opcional). Deja '' para desactivarlo.
const GOOGLE_CLIENT_ID     = '';
const GOOGLE_CLIENT_SECRET = '';

// --- Límites de archivos ---
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;   // por imagen, ya decodificada
const MAX_IMAGE_SIDE  = 2048;              // las fotos se reducen a este lado máximo (el navegador ya las envía a 2000 px)

// --- Solo desarrollo: devuelve el código de recuperación en la respuesta (sin correo).
// En 'production' la app se niega a arrancar si esto está en true.
const DEBUG_RETURN_CODE = false;

// --- conexion-test.php: déjalo en false (y bórralo del servidor) ---
const ALLOW_TEST_PAGE = false;

// --- Super administrador (dueño del sistema). Se crea con:  php bin/superadmin.php
// Puede ingresar con su correo o con su usuario. La contraseña SOLO va aquí (este archivo no se sube al repositorio)
// y solo hace falta para crear la cuenta o restablecerla; después puedes dejarla vacía.
const SUPERADMIN_NAME  = '';
const SUPERADMIN_USER  = '';
const SUPERADMIN_EMAIL = '';
const SUPERADMIN_PASS  = '';