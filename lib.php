<?php
declare(strict_types=1);
/* Easify Go · lib.php — base de datos, sesión, seguridad, archivos y notificaciones. */
if (PHP_SAPI !== 'cli') ini_set('display_errors', '0');
if (!is_file(__DIR__ . '/config.php')) {
  error_log('[easifygo] Falta config.php');
  if (defined('CM_API')) {
    http_response_code(500); header('Content-Type: application/json; charset=utf-8');
    exit(json_encode(['ok' => false, 'error' => 'Configuración del servidor incompleta'], JSON_UNESCAPED_UNICODE));
  }
  http_response_code(500); exit('Falta config.php (copia config.example.php como config.php).');
}
require_once __DIR__ . '/config.php';
date_default_timezone_set(TIMEZONE);
mb_internal_encoding('UTF-8');

/* ------------------------------------------------------------ entorno y registro de errores */
if (!defined('APP_ENV')) define('APP_ENV', 'production');          // development | staging | production
if (!defined('LOG_DIR')) define('LOG_DIR', __DIR__ . '/storage/logs');
error_reporting(E_ALL);
// Nunca se muestran errores en pantalla en la web (romperían el JSON y filtrarían rutas); solo en consola y en desarrollo.
ini_set('display_errors', (APP_ENV === 'development' && PHP_SAPI === 'cli') ? '1' : '0');
ini_set('log_errors', '1');
if (!is_dir(LOG_DIR)) @mkdir(LOG_DIR, 0750, true);
if (is_dir(LOG_DIR) && is_writable(LOG_DIR)) ini_set('error_log', LOG_DIR . '/php-errors.log');
if (PHP_SAPI !== 'cli') header_remove('X-Powered-By');   // no anunciar la versión de PHP
// Con esto en true cualquiera podría leer el código de recuperación de otra cuenta: solo se admite en desarrollo
// (ni en pruebas ni en producción); en cualquier otro entorno el sitio no arranca.
if (APP_ENV !== 'development') {
  $unsafe = [];
  if (defined('DEBUG_RETURN_CODE') && DEBUG_RETURN_CODE) $unsafe[] = 'DEBUG_RETURN_CODE=true';
  if (defined('ALLOW_TEST_PAGE') && ALLOW_TEST_PAGE) $unsafe[] = 'ALLOW_TEST_PAGE=true';
  if (strtolower((string)DB_USER) === 'root') $unsafe[] = 'DB_USER=root';
  if ((string)DB_PASS === '' || DB_PASS === 'TU_CONTRASENA_FUERTE') $unsafe[] = 'DB_PASS vacía o de ejemplo';
  if ($unsafe) {
    error_log('[easifygo] CONFIGURACIÓN INSEGURA en ' . APP_ENV . ': ' . implode(', ', $unsafe) . '. Revisa config.php.');
    if (defined('CM_API')) {
      http_response_code(500); header('Content-Type: application/json; charset=utf-8');
      exit(json_encode(['ok' => false, 'error' => 'Configuración del servidor incompleta'], JSON_UNESCAPED_UNICODE));
    }
    http_response_code(500); exit('Configuración del servidor incompleta.');
  }
}

const ROOT = __DIR__;
const UPLOADS = ROOT . '/uploads';   // público (solo imágenes ya re-codificadas)
const STORAGE = ROOT . '/storage';   // PRIVADO (chat y verificación)
require_once __DIR__ . '/push.php';    // Web Push (se activa con generar_vapid.php)

/* ------------------------------------------------------------ respuesta JSON */
$GLOBALS['CM_NEW'] = [];   // imágenes guardadas durante esta petición; si la petición falla, se borran solas
function discard_new_files(): void {
  foreach ($GLOBALS['CM_NEW'] as [$b, $rel]) rm_file($b, $rel);
  $GLOBALS['CM_NEW'] = [];
}
function jok($data = null): never {
  $GLOBALS['CM_NEW'] = [];
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR);
  exit;
}
function jerr(string $msg, int $code = 400): never {
  discard_new_files();
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
  exit;
}

/* ------------------------------------------------------------ base de datos */
function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  try {
    $pdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");   // la base guarda UTC; PHP convierte al mostrar
  } catch (Throwable $e) {
    error_log('[easifygo] DB: ' . $e->getMessage());
    jerr('No se pudo conectar con la base de datos', 500);
  }
  return $pdo;
}
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function rows(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function row(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r ?: null; }
function val(string $sql, array $p = []) { $r = q($sql, $p)->fetch(PDO::FETCH_NUM); return $r ? $r[0] : null; }
function in_list(array $ids): string { return $ids ? implode(',', array_fill(0, count($ids), '?')) : 'NULL'; }
function now(): string { return gmdate('Y-m-d H:i:s'); }
function ms(?string $dt): int {   // fecha UTC de la base -> milisegundos (como Date.now() en JS)
  if (!$dt) return 0;
  try { $d = new DateTimeImmutable($dt, new DateTimeZone('UTC')); return $d->getTimestamp() * 1000 + (int)$d->format('v'); }
  catch (Throwable) { return 0; }
}
/* Plazos del chat (se pueden sobrescribir en config.php): tiempo máximo desde el envío para editar y para eliminar «para todos». */
if (!defined('CHAT_EDIT_MIN'))       define('CHAT_EDIT_MIN', 15);          // minutos
if (!defined('CHAT_DELETE_ALL_HRS')) define('CHAT_DELETE_ALL_HRS', 48);    // horas
function msg_age_ms(array $m): int { return max(0, (int)(microtime(true) * 1000) - ms($m['created_at'] ?? null)); }
function in_days(int $d): ?string { return $d > 0 ? gmdate('Y-m-d H:i:s', time() + $d * 86400) : null; }

/* ------------------------------------------------------------ sesión */
const SESSION_MAX  = 60 * 60 * 24 * 30;   // una sesión dura como máximo 30 días, se use o no
const SESSION_IDLE = 60 * 60 * 24 * 30;   // usuarios: se cierra tras 30 días sin entrar
const ADMIN_IDLE   = 60 * 60 * 24 * 3;    // administradores: se cierra tras 3 días sin usar el panel

function is_https(): bool {
  if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') return true;
  $ra = (string)($_SERVER['REMOTE_ADDR'] ?? '');
  return (is_trusted_proxy($ra) || in_array($ra, ['127.0.0.1', '::1'], true))
    && strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}
/** Carpeta de la app dentro del dominio, con / al final ("/" en la raíz, "/easifygo/" en una subcarpeta). */
function app_base(): string {
  return rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
}
function start_session(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  session_name('cm_sid');
  ini_set('session.use_strict_mode', '1');     // no se aceptan identificadores de sesión inventados por el visitante
  ini_set('session.use_only_cookies', '1');
  ini_set('session.use_trans_sid', '0');
  // La cookie solo viaja a esta app (no a otros sitios del mismo dominio), no la lee JavaScript y, con HTTPS, solo va cifrada.
  session_set_cookie_params(['lifetime' => SESSION_MAX, 'path' => app_base(), 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax']);
  ini_set('session.gc_maxlifetime', (string)SESSION_MAX);
  session_start();
}
/** Huella de la contraseña vigente: si la contraseña cambia, todas las sesiones abiertas con la anterior dejan de valer. */
function sess_pk(array $u): string { return substr(hash('sha256', $u['id'] . '|' . (string)$u['pass_hash'] . '|' . (string)($u['google_sub'] ?? '')), 0, 24); }
function session_drop(): void { $_SESSION = []; }

/** Garantiza que la tabla user_sessions exista aunque la migración 015 aún no se haya corrido manualmente. */
function sess_db_try(callable $fn) {
  static $ensured = false;
  try { return $fn(); }
  catch (PDOException $e) {
    if ($ensured || $e->getCode() !== '42S02') throw $e;
    $ensured = true;
    db()->exec("CREATE TABLE IF NOT EXISTS user_sessions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE,
      device VARCHAR(100) NOT NULL DEFAULT 'Navegador',
      ip VARCHAR(45) NOT NULL DEFAULT '',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY us_user_idx (user_id, last_seen_at),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    return $fn();
  }
}
/** Nombre legible del navegador y dispositivo según el User-Agent (sin librerías externas). */
function device_label(?string $ua = null): string {
  $ua = (string)($ua ?? ($_SERVER['HTTP_USER_AGENT'] ?? ''));
  if ($ua === '') return 'Dispositivo desconocido';
  $os = match (true) {
    (bool)preg_match('/iPhone/i', $ua) => 'iPhone',
    (bool)preg_match('/iPad/i', $ua) => 'iPad',
    (bool)preg_match('/Android/i', $ua) => 'Android',
    (bool)preg_match('/Windows/i', $ua) => 'Windows',
    (bool)preg_match('/Macintosh|Mac OS X/i', $ua) => 'Mac',
    (bool)preg_match('/CrOS/i', $ua) => 'Chromebook',
    (bool)preg_match('/Linux/i', $ua) => 'Linux',
    default => 'Dispositivo',
  };
  $br = match (true) {
    (bool)preg_match('/EdgA?\//i', $ua) => 'Edge',
    (bool)preg_match('/OPR\/|Opera/i', $ua) => 'Opera',
    (bool)preg_match('/SamsungBrowser\//i', $ua) => 'Samsung Internet',
    (bool)preg_match('/Firefox\/|FxiOS\//i', $ua) => 'Firefox',
    (bool)preg_match('/Chrome\/|CriOS\//i', $ua) => 'Chrome',
    (bool)preg_match('/Safari\//i', $ua) => 'Safari',
    default => 'Navegador',
  };
  return mb_substr($br . ' en ' . $os, 0, 100);
}
function sess_token_hash(): string {
  $t = (string)($_SESSION['st'] ?? '');
  return strlen($t) >= 32 ? hash('sha256', $t) : '';
}
function sess_register(int $uid): string {
  $tok = bin2hex(random_bytes(24));
  $hash = hash('sha256', $tok);
  $now = now();
  $ip = client_ip();
  $dev = device_label();
  sess_db_try(function () use ($uid, $hash, $dev, $ip, $now) {
    q('INSERT INTO user_sessions (user_id, token_hash, device, ip, created_at, last_seen_at) VALUES (?,?,?,?,?,?)', [$uid, $hash, $dev, $ip, $now, $now]);
    q('DELETE FROM user_sessions WHERE user_id = ? AND last_seen_at < ?', [$uid, gmdate('Y-m-d H:i:s', time() - SESSION_MAX)]);
  });
  return $tok;
}
function sess_revoke_current(): void {
  $h = sess_token_hash();
  if ($h !== '') sess_db_try(fn() => q('DELETE FROM user_sessions WHERE token_hash = ?', [$h]));
}
function sess_revoke_others(int $uid): int {
  $h = sess_token_hash();
  return (int)sess_db_try(fn() => $h !== ''
    ? q('DELETE FROM user_sessions WHERE user_id = ? AND token_hash <> ?', [$uid, $h])->rowCount()
    : q('DELETE FROM user_sessions WHERE user_id = ?', [$uid])->rowCount());
}

/** Usuario de la sesión (fila completa) o null. La sesión se cierra si bloquearon la cuenta, si cambió la contraseña, si fue revocada o si venció.
 *  R4: valida usuario + sesión activa en 1 sola consulta con LEFT JOIN a user_sessions. */
function me(): ?array {
  static $cache = false;
  if ($cache !== false) return $cache;
  start_session();
  $u = null;
  if (!empty($_SESSION['uid'])) {
    $h = sess_token_hash();
    if ($h !== '') {
      $u = sess_db_try(fn() => row('SELECT u.*, s.id AS _sess_alive FROM users u LEFT JOIN user_sessions s ON s.user_id = u.id AND s.token_hash = ? WHERE u.id = ?', [$h, $_SESSION['uid']]));
      $alive = !empty($u['_sess_alive']);
      if ($u) unset($u['_sess_alive']);
    } else {
      $u = row('SELECT * FROM users WHERE id = ?', [$_SESSION['uid']]);
      $alive = true;
    }
    $now = time();
    $dead = !$u
      || !$alive
      || ($u['blocked'] && $u['role'] !== 'admin')
      || !hash_equals(sess_pk($u), (string)($_SESSION['pk'] ?? ''))
      || $now - (int)($_SESSION['t0'] ?? 0) > SESSION_MAX
      || $now - (int)($_SESSION['ts'] ?? 0) > ($u['role'] === 'admin' ? ADMIN_IDLE : SESSION_IDLE);
    if (!$dead && $h === '') {
      // Sesión iniciada antes de existir el registro de dispositivos: se registra al vuelo sin desconectar a la persona
      $_SESSION['st'] = sess_register((int)$u['id']);
      $h = sess_token_hash();
    }
    if ($dead) { session_drop(); $u = null; }
    elseif ($now - (int)$_SESSION['ts'] > 300) {
      $_SESSION['ts'] = $now;   // última actividad (se anota cada 5 minutos, no en cada petición)
      if ($h !== '') sess_db_try(fn() => q('UPDATE user_sessions SET last_seen_at = ?, ip = ?, device = ? WHERE token_hash = ?', [now(), client_ip(), device_label(), $h]));
    }
  }
  return $cache = $u;
}
function need_user(): array { $u = me(); if (!$u) jerr('Debes iniciar sesión', 401); return $u; }
function need_admin(): array { $u = need_user(); if ($u['role'] !== 'admin') jerr('Solo administradores', 403); return $u; }
/** ¿La cuenta ya fue aprobada por un administrador? Las de administrador no pasan por revisión. */
function acc_ok(array $u): bool { return $u['role'] === 'admin' || ($u['acc_status'] ?? 'pend') === 'ok'; }
/** Exige una cuenta aprobada. Una cuenta pendiente o rechazada entra y explora, pero no conversa ni califica. */
function need_active(): array {
  $u = need_user();
  if (!acc_ok($u)) jerr($u['acc_status'] === 'rej' ? 'Tu cuenta no fue aprobada. Revisa tus datos en tu perfil y envíala otra vez.' : 'Tu cuenta está pendiente de verificación. Te avisaremos cuando un administrador la apruebe.', 403);
  return $u;
}
/** Exige una cuenta aprobada que pueda publicar: persona o empresa (el usuario limitado no publica). */
function need_seller(): array {
  $u = need_active();
  if ($u['role'] !== 'admin' && ($u['acc_type'] ?? 'persona') === 'limitado') jerr('Tu cuenta es de usuario limitado y no puede publicar. Cambia el tipo de cuenta desde tu perfil.', 403);
  return $u;
}
function is_admin_id(int $id): bool { return (bool)val("SELECT 1 FROM users WHERE id = ? AND role = 'admin' AND blocked = 0", [$id]); }
/** Abre la sesión de una cuenta: identificador nuevo (evita reutilizar uno fijado por otra persona) y datos limpios. */
function login_as(int $id): void {
  $u = row('SELECT * FROM users WHERE id = ?', [$id]);
  if (!$u) jerr('No se pudo iniciar la sesión', 500);
  start_session(); session_regenerate_id(true);
  $st = sess_register($id);
  $_SESSION = ['uid' => $id, 'pk' => sess_pk($u), 'st' => $st, 't0' => time(), 'ts' => time()];
}
/** Tras cambiar contraseña o vincular Google: la sesión actual sigue abierta; al cambiar contraseña se cierran las demás. */
function session_rebind(int $id, bool $dropOthers = false): void {
  $u = row('SELECT * FROM users WHERE id = ?', [$id]);
  if ($u && !empty($_SESSION['uid']) && (int)$_SESSION['uid'] === $id) {
    session_regenerate_id(true);
    $_SESSION['pk'] = sess_pk($u);
    if (empty($_SESSION['st'])) $_SESSION['st'] = sess_register($id);
    if ($dropOthers) sess_revoke_others($id);
  }
}

/* Rangos oficiales de Cloudflare (https://www.cloudflare.com/ips/): solo si REMOTE_ADDR cae aquí se confía en CF-Connecting-IP. */
const CF_CIDRS = [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22',
  '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20',
  '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
  '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32',
  '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32',
];
function ip_in_cidr(string $ip, string $cidr): bool {
  $ipBin = @inet_pton($ip);
  if ($ipBin === false) return false;
  if (!str_contains($cidr, '/')) { $n = @inet_pton($cidr); return $n !== false && $ipBin === $n; }
  [$net, $bits] = explode('/', $cidr, 2);
  $netBin = @inet_pton($net);
  $b = (int)$bits; $max = strlen($ipBin) * 8;
  if ($netBin === false || strlen($netBin) !== strlen($ipBin) || $b < 0 || $b > $max) return false;
  $full = intdiv($b, 8); $rem = $b % 8;
  if ($full > 0 && substr($ipBin, 0, $full) !== substr($netBin, 0, $full)) return false;
  if ($rem === 0) return true;
  $mask = (0xFF << (8 - $rem)) & 0xFF;
  return ((ord($ipBin[$full]) & $mask) === (ord($netBin[$full]) & $mask));
}
function is_cloudflare_ip(string $ip): bool {
  foreach (CF_CIDRS as $c) if (ip_in_cidr($ip, $c)) return true;
  return false;
}
function is_trusted_proxy(string $ip): bool {
  if ($ip === '') return false;
  if ((!defined('TRUST_CLOUDFLARE') || TRUST_CLOUDFLARE) && is_cloudflare_ip($ip)) return true;
  $extra = defined('TRUSTED_PROXIES') && is_array(TRUSTED_PROXIES) ? TRUSTED_PROXIES : [];
  foreach ($extra as $c) if (ip_in_cidr($ip, (string)$c)) return true;
  return false;
}
/** IP real del visitante: solo lee CF-Connecting-IP si la conexión TCP viene realmente de Cloudflare (evita falsificar cabeceras). */
function client_ip(): string {
  $ra = trim((string)($_SERVER['REMOTE_ADDR'] ?? ''));
  if ($ra !== '' && (!defined('TRUST_CLOUDFLARE') || TRUST_CLOUDFLARE) && is_cloudflare_ip($ra)) {
    $cf = trim((string)($_SERVER['HTTP_CF_CONNECTING_IP'] ?? ''));
    if (filter_var($cf, FILTER_VALIDATE_IP)) return substr($cf, 0, 45);
  }
  $extra = defined('TRUSTED_PROXIES') && is_array(TRUSTED_PROXIES) ? TRUSTED_PROXIES : [];
  if ($ra !== '' && $extra) {
    foreach ($extra as $c) if (ip_in_cidr($ra, (string)$c)) {
      $xff = trim(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''))[0] ?? '');
      if (filter_var($xff, FILTER_VALIDATE_IP)) return substr($xff, 0, 45);
      break;
    }
  }
  return filter_var($ra, FILTER_VALIDATE_IP) ? substr($ra, 0, 45) : '0.0.0.0';
}

/* ------------------------------------------------------------ límites de frecuencia (S3)
 * - Seguridad de cuentas (prefijos in|, pw|, tf|, tfe|, tfb|, tfmail|, emc|, emcv|, rst|, acc|): persiste en MySQL (login_attempts) para sobrevivir reinicios.
 * - Resto de acciones y ráfagas por IP (msg|, pub|, usrch|, catalog|, inip|, reg|, rec|, emcip|, order|, follow|…):
 *   usa Redis (si REDIS_HOST está definido) -> APCu en RAM -> archivos ligeros en storage/rate (cero INSERT/COUNT en MySQL). */
function rate_is_account_key(string $key): bool {
  $p = explode('|', $key, 2)[0];
  return in_array($p, ['in', 'pw', 'tf', 'tfe', 'tfb', 'tfmail', 'emc', 'emcv', 'rst', 'acc'], true);
}
function rate_redis(): ?object {
  static $r = false;
  if ($r !== false) return $r;
  if (!defined('REDIS_HOST') || REDIS_HOST === '' || !class_exists('Redis')) return $r = null;
  try {
    $c = new Redis();
    $port = defined('REDIS_PORT') ? (int)REDIS_PORT : 6379;
    if (!$c->connect((string)REDIS_HOST, $port, 0.5)) return $r = null;
    if (defined('REDIS_PASS') && REDIS_PASS !== '') $c->auth((string)REDIS_PASS);
    return $r = $c;
  } catch (Throwable) { return $r = null; }
}
function rate_apcu_ok(): bool {
  return function_exists('apcu_enabled') && apcu_enabled();
}
function rate_fast_list(string $key, int $windowSec, ?int $addTs = null, bool $clear = false): int {
  $h = hash('sha256', $key);
  $now = time(); $cut = $now - $windowSec;
  if ($rd = rate_redis()) {
    $rk = 'eg:rl:' . $h;
    try {
      if ($clear) { $rd->del($rk); return 0; }
      $rd->zRemRangeByScore($rk, '-inf', (string)$cut);
      if ($addTs !== null) {
        $rd->zAdd($rk, $addTs, $addTs . ':' . bin2hex(random_bytes(3)));
        $rd->expire($rk, max(60, $windowSec + 10));
      }
      return (int)$rd->zCard($rk);
    } catch (Throwable) { /* cae a APCu o archivo */ }
  }
  if (rate_apcu_ok()) {
    $ak = 'eg_rl_' . $h;
    if ($clear) { apcu_delete($ak); return 0; }
    $arr = apcu_fetch($ak, $ok);
    $list = ($ok && is_array($arr)) ? array_values(array_filter($arr, fn($t) => (int)$t > $cut)) : [];
    if ($addTs !== null) $list[] = $addTs;
    apcu_store($ak, $list, max(60, $windowSec + 10));
    return count($list);
  }
  $dir = STORAGE . '/rate';
  if (!is_dir($dir)) @mkdir($dir, 0750, true);
  $f = $dir . '/' . substr($h, 0, 32) . '.rl';
  if ($clear) { if (is_file($f)) @unlink($f); return 0; }
  $fp = @fopen($f, 'c+');
  if (!$fp) return 0;
  $cnt = 0;
  if (flock($fp, LOCK_EX)) {
    $raw = stream_get_contents($fp);
    $list = [];
    if ($raw !== false && $raw !== '') {
      foreach (explode("\n", trim($raw)) as $ln) {
        $t = (int)$ln;
        if ($t > $cut) $list[] = $t;
      }
    }
    if ($addTs !== null) $list[] = $addTs;
    $cnt = count($list);
    if ($addTs !== null || ($raw !== false && $raw !== '' && $cnt !== substr_count(trim($raw), "\n") + 1)) {
      ftruncate($fp, 0); rewind($fp);
      if ($list) fwrite($fp, implode("\n", $list));
    }
    flock($fp, LOCK_UN);
  }
  fclose($fp);
  if ($cnt === 0 && $addTs === null && is_file($f)) @unlink($f);
  return $cnt;
}

/* ------------------------------------------------------------ señal ligera de eventos de chat para SSE (Fase C)
 * Permite que el stream SSE (chat.stream) despierte al instante cuando llegan mensajes, reacciones o lecturas,
 * haciendo CERO consultas SQL mientras la conversación está en silencio. Usa Redis -> APCu -> archivo en storage/sse. */
function chat_bump(int ...$uids): void {
  $stamp = sprintf('%.6f', microtime(true));
  $rd = rate_redis();
  $apcu = rate_apcu_ok();
  $dir = STORAGE . '/sse';
  foreach (array_unique($uids) as $uid) {
    if ($uid <= 0) continue;
    if ($rd) {
      try { $rd->setEx('eg:cs:' . $uid, 3600, $stamp); continue; } catch (Throwable) {}
    }
    if ($apcu) {
      apcu_store('eg_cs_' . $uid, $stamp, 3600);
      continue;
    }
    if (!is_dir($dir)) @mkdir($dir, 0750, true);
    @file_put_contents($dir . '/u' . $uid . '.sig', $stamp, LOCK_EX);
  }
}
function chat_sig(int $uid): string {
  if ($uid <= 0) return '0';
  if ($rd = rate_redis()) {
    try { $v = $rd->get('eg:cs:' . $uid); if (is_string($v) && $v !== '') return $v; } catch (Throwable) {}
  }
  if (rate_apcu_ok()) {
    $v = apcu_fetch('eg_cs_' . $uid, $ok);
    if ($ok && is_string($v) && $v !== '') return $v;
  }
  $f = STORAGE . '/sse/u' . $uid . '.sig';
  return is_file($f) ? ((string)@file_get_contents($f) ?: '0') : '0';
}

/** Limita intentos. Usa MySQL solo para cuentas; el resto va en Redis/APCu/disco rápido. Lanza 429 si se pasa. */
function rate_check(string $key, int $max, int $minutes): void {
  $GLOBALS['CM_RL_WIN'][$key] = max(60, $minutes * 60);
  if (!rate_is_account_key($key)) {
    $n = rate_fast_list($key, $minutes * 60);
    if ($n >= $max) jerr('Demasiados intentos. Espera unos minutos e inténtalo de nuevo.', 429);
    return;
  }
  if (random_int(1, 60) === 1) q('DELETE FROM login_attempts WHERE created_at < ?', [gmdate('Y-m-d H:i:s', time() - 86400)]);
  $n = (int)val('SELECT COUNT(*) FROM login_attempts WHERE k = ? AND created_at > ?', [$key, gmdate('Y-m-d H:i:s', time() - $minutes * 60)]);
  if ($n >= $max) jerr('Demasiados intentos. Espera unos minutos e inténtalo de nuevo.', 429);
}
function rate_hit(string $key): void {
  if (!rate_is_account_key($key)) {
    rate_fast_list($key, (int)($GLOBALS['CM_RL_WIN'][$key] ?? 3600), time());
    return;
  }
  q('INSERT INTO login_attempts (k) VALUES (?)', [$key]);
}
function rate_clear(string $key): void {
  if (!rate_is_account_key($key)) { rate_fast_list($key, 60, null, true); return; }
  q('DELETE FROM login_attempts WHERE k = ?', [$key]);
}
/** Cuenta una acción y la frena si se repite demasiado (mensajes, reportes, publicaciones: evita el abuso automatizado). */
function rate_limit(string $key, int $max, int $minutes): void {
  if (!rate_is_account_key($key)) {
    $win = $minutes * 60;
    if (rate_fast_list($key, $win) >= $max) jerr('Demasiados intentos. Espera unos minutos e inténtalo de nuevo.', 429);
    rate_fast_list($key, $win, time());
    return;
  }
  rate_check($key, $max, $minutes); rate_hit($key);
}
/** Antes de una acción delicada (cambiar correo, borrar la cuenta, crear administradores, 2FA) se confirma la contraseña de quien tiene la sesión. */
function pass_confirm(array $u, string $pass): void {
  $key = 'pw|' . $u['id'];
  rate_check($key, 8, 15);
  if (!$u['pass_hash']) jerr('Primero crea una contraseña para tu cuenta en «Seguridad y contraseña».');
  if (!password_verify($pass, (string)$u['pass_hash'])) { rate_hit($key); jerr('La contraseña no es correcta'); }
}
/** Reglas de una contraseña nueva: mínimo 8 caracteres y que no sea de las más usadas. */
function pass_rule(string $p, string $what = 'La contraseña'): void {
  if (strlen($p) < 8) jerr($what . ' debe tener al menos 8 caracteres');
  if (strlen($p) > 200) jerr($what . ' es demasiado larga');
  $l = mb_strtolower($p);
  if (preg_match('/^(.)\1+$/u', $p) || in_array($l, ['12345678', '123456789', '1234567890', '87654321', 'password', 'contraseña', 'contrasena', 'admin123', 'qwertyui', 'qwerty123', 'abc12345', 'easifygo', 'easify', '11223344', 'iloveyou'], true))
    jerr('Esa contraseña es demasiado fácil de adivinar. Elige otra.');
}

/* ------------------------------------------------------------ segundo factor (códigos de 6 dígitos de una app de autenticación, RFC 6238) */
function b32_encode(string $bin): string {
  $abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; $bits = ''; $out = '';
  foreach (str_split($bin) as $c) $bits .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
  foreach (str_split($bits, 5) as $ch) $out .= $abc[bindec(str_pad($ch, 5, '0'))];
  return $out;
}
function b32_decode(string $s): string {
  $abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; $bits = ''; $out = '';
  foreach (str_split(strtoupper(preg_replace('/[^A-Za-z2-7]/', '', $s) ?? '')) as $c) $bits .= str_pad(decbin((int)strpos($abc, $c)), 5, '0', STR_PAD_LEFT);
  foreach (str_split($bits, 8) as $by) if (strlen($by) === 8) $out .= chr(bindec($by));
  return $out;
}
function totp_at(string $secret, int $step): string {
  $h = hash_hmac('sha1', pack('J', $step), b32_decode($secret), true);
  $o = ord($h[19]) & 0x0f;
  $n = ((ord($h[$o]) & 0x7f) << 24) | (ord($h[$o + 1]) << 16) | (ord($h[$o + 2]) << 8) | ord($h[$o + 3]);
  return str_pad((string)($n % 1000000), 6, '0', STR_PAD_LEFT);
}
/** Paso de tiempo (30 s) al que corresponde el código, o 0 si no coincide. $after evita aceptar dos veces el mismo código. */
function totp_match(string $secret, string $code, int $after = 0): int {
  $code = preg_replace('/\D/', '', $code) ?? '';
  if (strlen($code) !== 6 || $secret === '') return 0;
  $now = intdiv(time(), 30);
  foreach ([0, -1, 1] as $d) { $st = $now + $d; if ($st > $after && hash_equals(totp_at($secret, $st), $code)) return $st; }
  return 0;
}

/**
 * Generador local de códigos QR (ISO/IEC 18004, modo Byte, corrección L, versiones 1–12, hasta 367 bytes) en SVG data-URI.
 * Nunca envía la llave secreta 2FA a servidores externos y cumple la Content-Security-Policy (img-src 'self' data:).
 */
function qr_data_uri(string $text): string {
  // [ec_por_bloque, [[num_bloques, data_cw_por_bloque], ...], centros_alignment]
  static $SPEC = [
    1  => [7,  [[1, 19]],           []],
    2  => [10, [[1, 34]],           [6, 18]],
    3  => [15, [[1, 55]],           [6, 22]],
    4  => [20, [[1, 80]],           [6, 26]],
    5  => [26, [[1, 108]],          [6, 30]],
    6  => [18, [[2, 68]],           [6, 34]],
    7  => [20, [[2, 78]],           [6, 22, 38]],
    8  => [24, [[2, 97]],           [6, 24, 42]],
    9  => [30, [[2, 116]],          [6, 26, 46]],
    10 => [18, [[2, 68], [2, 69]],  [6, 28, 50]],
    11 => [20, [[4, 81]],           [6, 30, 54]],
    12 => [24, [[2, 92], [2, 93]],  [6, 32, 58]],
  ];
  $len = strlen($text);
  $ver = 0; $dcw = 0;
  foreach ($SPEC as $v => [, $grps]) {
    $cap = 0; foreach ($grps as [$nb, $nc]) $cap += $nb * $nc;
    $hdrBytes = $v < 10 ? 2 : 3; // 4 bits modo + (8 o 16 bits longitud) + 4 bits terminador = 2 o 3 bytes
    if ($len <= $cap - $hdrBytes) { $ver = $v; $dcw = $cap; break; }
  }
  if (!$ver) return '';
  [$ecLen, $grps, $ap] = $SPEC[$ver];

  /* 1) Flujo de bits en modo Byte (0100) + relleno 0xEC / 0x11 */
  $bits = '0100' . str_pad(decbin($len), $ver < 10 ? 8 : 16, '0', STR_PAD_LEFT);
  for ($i = 0; $i < $len; $i++) $bits .= str_pad(decbin(ord($text[$i])), 8, '0', STR_PAD_LEFT);
  $bits .= str_repeat('0', min(4, $dcw * 8 - strlen($bits)));
  if (strlen($bits) % 8 !== 0) $bits .= str_repeat('0', 8 - (strlen($bits) % 8));
  $data = [];
  foreach (str_split($bits, 8) as $b) if ($b !== '') $data[] = bindec($b);
  for ($p = 0; count($data) < $dcw; $p++) $data[] = ($p & 1) ? 0x11 : 0xEC;

  /* 2) Tablas GF(256) con polinomio 0x11D y Reed-Solomon por bloque */
  $exp = array_fill(0, 512, 0); $log = array_fill(0, 256, 0); $x = 1;
  for ($i = 0; $i < 255; $i++) { $exp[$i] = $x; $log[$x] = $i; $x <<= 1; if ($x & 0x100) $x ^= 0x11D; }
  for ($i = 255; $i < 512; $i++) $exp[$i] = $exp[$i - 255];
  $mul = fn(int $a, int $b): int => ($a && $b) ? $exp[$log[$a] + $log[$b]] : 0;

  $gen = [1];
  for ($i = 0; $i < $ecLen; $i++) {
    $nxt = array_fill(0, count($gen) + 1, 0);
    for ($j = 0, $gn = count($gen); $j < $gn; $j++) {
      $nxt[$j] ^= $gen[$j];
      $nxt[$j + 1] ^= $mul($gen[$j], $exp[$i]);
    }
    $gen = $nxt;
  }

  $dBlocks = []; $eBlocks = []; $off = 0; $maxD = 0;
  foreach ($grps as [$nb, $nc]) {
    for ($b = 0; $b < $nb; $b++) {
      $blk = array_slice($data, $off, $nc); $off += $nc;
      $maxD = max($maxD, $nc);
      $rem = array_fill(0, $ecLen, 0);
      foreach ($blk as $byte) {
        $f = $byte ^ array_shift($rem);
        $rem[] = 0;
        if ($f) for ($j = 0; $j < $ecLen; $j++) $rem[$j] ^= $mul($gen[$j + 1], $f);
      }
      $dBlocks[] = $blk; $eBlocks[] = $rem;
    }
  }
  $codewords = [];
  for ($i = 0; $i < $maxD; $i++) foreach ($dBlocks as $blk) if (isset($blk[$i])) $codewords[] = $blk[$i];
  for ($i = 0; $i < $ecLen; $i++) foreach ($eBlocks as $blk) $codewords[] = $blk[$i];

  /* 3) Matriz base y patrones fijos */
  $n = 17 + 4 * $ver;
  $mat = array_fill(0, $n, array_fill(0, $n, 0));
  $res = array_fill(0, $n, array_fill(0, $n, false));
  $set = function (int $r, int $c, int $v) use (&$mat, &$res, $n): void {
    if ($r >= 0 && $r < $n && $c >= 0 && $c < $n) { $mat[$r][$c] = $v; $res[$r][$c] = true; }
  };
  foreach ([[0, 0], [0, $n - 7], [$n - 7, 0]] as [$fr, $fc]) {
    for ($dr = -1; $dr <= 7; $dr++) for ($dc = -1; $dc <= 7; $dc++) {
      $in = $dr >= 0 && $dr <= 6 && $dc >= 0 && $dc <= 6;
      $on = $in && ($dr === 0 || $dr === 6 || $dc === 0 || $dc === 6 || ($dr >= 2 && $dr <= 4 && $dc >= 2 && $dc <= 4));
      $set($fr + $dr, $fc + $dc, $on ? 1 : 0);
    }
  }
  foreach ($ap as $ar) foreach ($ap as $ac) {
    if ($res[$ar][$ac]) continue;
    for ($dr = -2; $dr <= 2; $dr++) for ($dc = -2; $dc <= 2; $dc++)
      $set($ar + $dr, $ac + $dc, (max(abs($dr), abs($dc)) === 2 || ($dr === 0 && $dc === 0)) ? 1 : 0);
  }
  for ($i = 8; $i < $n - 8; $i++) {
    if (!$res[6][$i]) $set(6, $i, ($i + 1) & 1);
    if (!$res[$i][6]) $set($i, 6, ($i + 1) & 1);
  }
  $set(4 * $ver + 9, 8, 1); // dark module
  for ($i = 0; $i < 9; $i++) {
    if ($i !== 6) { if (!$res[8][$i]) $res[8][$i] = true; if (!$res[$i][8]) $res[$i][8] = true; }
  }
  for ($i = 0; $i < 8; $i++) { $res[8][$n - 1 - $i] = true; $res[$n - 1 - $i][8] = true; }
  if ($ver >= 7) {
    $vb = $ver << 12;
    for ($i = 17; $i >= 12; $i--) if (($vb >> $i) & 1) $vb ^= (0x1F25 << ($i - 12));
    $vinfo = ($ver << 12) | $vb;
    for ($i = 0; $i < 18; $i++) {
      $bit = ($vinfo >> $i) & 1;
      $r = intdiv($i, 3); $c = $n - 11 + ($i % 3);
      $set($r, $c, $bit); $set($c, $r, $bit);
    }
  }

  /* 4) Datos en zigzag */
  $stream = '';
  foreach ($codewords as $cw) $stream .= str_pad(decbin($cw), 8, '0', STR_PAD_LEFT);
  $bi = 0; $blen = strlen($stream); $up = true;
  for ($col = $n - 1; $col > 0; $col -= 2) {
    if ($col === 6) $col--;
    for ($step = 0; $step < $n; $step++) {
      $r = $up ? ($n - 1 - $step) : $step;
      for ($dx = 0; $dx < 2; $dx++) {
        $c = $col - $dx;
        if (!$res[$r][$c]) {
          $mat[$r][$c] = $bi < $blen ? (int)$stream[$bi] : 0;
          $bi++;
        }
      }
    }
    $up = !$up;
  }

  /* 5) Elección de la mejor máscara (0..7) + Format Info (ECC L = 01) */
  $putFmt = function (array &$g, int $mask) use ($n): void {
    $d = (0b01 << 3) | $mask; $rem = $d << 10;
    for ($i = 14; $i >= 10; $i--) if (($rem >> $i) & 1) $rem ^= (0x537 << ($i - 10));
    $fmt = (($d << 10) | $rem) ^ 0x5412;
    $p1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    for ($i = 0; $i < 15; $i++) {
      $bit = ($fmt >> (14 - $i)) & 1; // ISO 18004 Fig. 25: bit 14 (MSB) -> bit 0 (LSB)
      [$r1, $c1] = $p1[$i]; $g[$r1][$c1] = $bit;
      if ($i < 7) $g[$n - 1 - $i][8] = $bit; else $g[8][$n - 15 + $i] = $bit;
    }
  };
  $bestG = null; $bestScore = PHP_INT_MAX;
  for ($m = 0; $m < 8; $m++) {
    $g = $mat;
    for ($r = 0; $r < $n; $r++) for ($c = 0; $c < $n; $c++) {
      if ($res[$r][$c]) continue;
      $flip = match ($m) {
        0 => (($r + $c) % 2) === 0,
        1 => ($r % 2) === 0,
        2 => ($c % 3) === 0,
        3 => (($r + $c) % 3) === 0,
        4 => ((intdiv($r, 2) + intdiv($c, 3)) % 2) === 0,
        5 => ((($r * $c) % 2) + (($r * $c) % 3)) === 0,
        6 => (((($r * $c) % 2) + (($r * $c) % 3)) % 2) === 0,
        default => (((($r + $c) % 2) + (($r * $c) % 3)) % 2) === 0,
      };
      if ($flip) $g[$r][$c] ^= 1;
    }
    $putFmt($g, $m);
    $pen = 0; $dark = 0;
    for ($r = 0; $r < $n; $r++) {
      $runH = 1; $runV = 1;
      for ($c = 0; $c < $n; $c++) {
        $dark += $g[$r][$c];
        if ($c > 0) {
          if ($g[$r][$c] === $g[$r][$c - 1]) { $runH++; if ($runH === 5) $pen += 3; elseif ($runH > 5) $pen++; } else $runH = 1;
          if ($g[$c][$r] === $g[$c - 1][$r]) { $runV++; if ($runV === 5) $pen += 3; elseif ($runV > 5) $pen++; } else $runV = 1;
        }
        if ($r < $n - 1 && $c < $n - 1 && $g[$r][$c] === $g[$r][$c + 1] && $g[$r][$c] === $g[$r + 1][$c] && $g[$r][$c] === $g[$r + 1][$c + 1]) $pen += 3;
      }
    }
    $pen += (int)(abs($dark * 20 - $n * $n * 10) / ($n * $n)) * 10;
    if ($pen < $bestScore) { $bestScore = $pen; $bestG = $g; }
  }

  /* 6) SVG compacto con margen blanco (quiet zone = 3 módulos) */
  $q = 3; $sz = $n + $q * 2; $d = '';
  for ($r = 0; $r < $n; $r++) {
    $c = 0;
    while ($c < $n) {
      if (!$bestG[$r][$c]) { $c++; continue; }
      $w = 1; while ($c + $w < $n && $bestG[$r][$c + $w]) $w++;
      $d .= 'M' . ($c + $q) . ' ' . ($r + $q) . 'h' . $w . 'v1h-' . $w . 'z';
      $c += $w;
    }
  }
  $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' . $sz . ' ' . $sz . '" shape-rendering="crispEdges"><rect width="' . $sz . '" height="' . $sz . '" fill="#fff"/><path d="' . $d . '" fill="#0a0a0a"/></svg>';
  return 'data:image/svg+xml;base64,' . base64_encode($svg);
}

/* ------------------------------------------------------------ validación */
function s(array $in, string $k, int $max = 255): string { $v = $in[$k] ?? ''; return is_string($v) ? mb_substr(trim($v), 0, $max) : ''; }
function norm_email(string $e): string { return mb_strtolower(trim($e)); }
function valid_email(string $e): bool { return strlen($e) <= 190 && filter_var($e, FILTER_VALIDATE_EMAIL) !== false; }
function valid_uname(string $u): bool { return (bool)preg_match('/^[A-Za-z0-9_.]{3,20}$/', $u); }
function digits(string $t): string { return preg_replace('/\D/', '', $t) ?? ''; }

/* ------------------------------------------------------------ archivos */
function ensure_dirs(): void {
  foreach ([UPLOADS, STORAGE] as $d) if (!is_dir($d)) @mkdir($d, 0755, true);
  if (!is_file(UPLOADS . '/.htaccess')) @file_put_contents(UPLOADS . '/.htaccess',
    "# Solo imágenes: nunca ejecutar código aquí\nOptions -Indexes -ExecCGI\nRemoveHandler .php .phtml .php3 .php5 .phar\nRemoveType .php .phtml\n<FilesMatch \"\\.(php|phtml|phar|pl|py|cgi|sh)$\">\n  Require all denied\n</FilesMatch>\n");
  if (!is_file(STORAGE . '/.htaccess')) @file_put_contents(STORAGE . '/.htaccess', "Require all denied\nDeny from all\n");
  if (!is_file(UPLOADS . '/index.html')) @file_put_contents(UPLOADS . '/index.html', '');
  if (!is_file(STORAGE . '/index.html')) @file_put_contents(STORAGE . '/index.html', '');
}
/** bucket => [carpeta base, es público] */
function bucket(string $b): array {
  return match ($b) {
    'avatar'  => [UPLOADS . '/avatar',  true],
    'cover'   => [UPLOADS . '/cover',   true],   // portada del perfil
    'listing' => [UPLOADS . '/listing', true],
    'ad'      => [UPLOADS . '/ad',      true],
    'chat'    => [STORAGE . '/chat',    false],
    'vf'      => [STORAGE . '/vf',      false],
    'ldoc'    => [STORAGE . '/ldoc',    false],   // documentos de revisión de anuncios (privados)
    'bill'    => [STORAGE . '/bill',    false],   // comprobantes privados de pago de facturas (solo pagador, empresa y admin)
    default   => jerr('Bucket inválido', 500),
  };
}
/** ¿El valor entrante es una foto o archivo recién subido (multipart '@up:f0' o dataURL base64)? */
function is_new_upload(string $v): bool {
  return str_starts_with($v, '@up:') || str_starts_with($v, 'data:');
}
/** Lee los bytes crudos de un archivo subido por multipart/form-data ('@up:f0'). */
function read_multipart_bytes(string $token, int $maxBytes, string $tooBigMsg): string {
  $k = substr($token, 4);
  if (!preg_match('/^f\d{1,3}$/', $k) || empty($_FILES[$k]) || !is_array($_FILES[$k])) jerr('Falta un archivo adjunto en la solicitud');
  $up = $_FILES[$k];
  $err = (int)($up['error'] ?? UPLOAD_ERR_NO_FILE);
  if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) jerr($tooBigMsg, 413);
  if ($err !== UPLOAD_ERR_OK) jerr('No se pudo recibir el archivo subido');
  $tmp = (string)($up['tmp_name'] ?? '');
  if ($tmp === '' || (!is_uploaded_file($tmp) && !(PHP_SAPI === 'cli' && is_file($tmp)))) jerr('Archivo subido inválido');
  $sz = @filesize($tmp);
  if ($sz === false || $sz < 1) jerr('El archivo subido está vacío');
  if ($sz > $maxBytes) jerr($tooBigMsg, 413);
  $bin = @file_get_contents($tmp);
  if ($bin === false || $bin === '') jerr('No se pudo leer el archivo subido');
  return $bin;
}
/** Guarda una imagen (subida por multipart/form-data '@up:fN' o dataURL base64). Valida que SEA una imagen, la reduce y la re-codifica (elimina cualquier carga oculta). Devuelve la ruta relativa. */
function save_image(string $dataUrl, string $bucket, string $folder = ''): string {
  ensure_dirs();
  $maxMsg = 'La imagen es muy pesada (máx. ' . (int)(MAX_IMAGE_BYTES / 1048576) . ' MB)';
  if (str_starts_with($dataUrl, '@up:')) {
    $bin = read_multipart_bytes($dataUrl, (int)MAX_IMAGE_BYTES, $maxMsg);
  } else {
    if (!preg_match('#^data:image/(jpeg|png|webp);base64,(.+)$#s', $dataUrl, $m)) jerr('La imagen no es válida (usa JPG, PNG o WEBP)');
    $bin = base64_decode($m[2], true);
    if ($bin === false || $bin === '') jerr('La imagen está dañada');
    if (strlen($bin) > MAX_IMAGE_BYTES) jerr($maxMsg);
  }
  $info = @getimagesizefromstring($bin);
  if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) jerr('El archivo no es una imagen');
  [$w, $h] = $info;
  if ($w < 1 || $h < 1 || $w * $h > 40_000_000) jerr('Dimensiones de imagen no permitidas');

  $ext = $info[2] === IMAGETYPE_PNG ? 'png' : ($info[2] === IMAGETYPE_WEBP ? 'webp' : 'jpg');
  $out = $bin;
  if (function_exists('imagecreatefromstring')) {
    $im = @imagecreatefromstring($bin);
    if (!$im) jerr('No se pudo procesar la imagen');
    if (!imageistruecolor($im)) imagepalettetotruecolor($im);
    // Si la foto trae orientación EXIF (cámara sin pasar por el navegador), se endereza antes de re-codificar (el re-codificado borra el EXIF).
    if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
      $ex = @exif_read_data('data://image/jpeg;base64,' . base64_encode($bin));
      $o = (int)($ex['Orientation'] ?? 1);
      $deg = [3 => 180, 6 => 270, 8 => 90][$o] ?? 0;   // imagerotate gira en sentido antihorario
      if ($deg) { $rot = imagerotate($im, $deg, 0); if ($rot) { imagedestroy($im); $im = $rot; } }
    }
    $w = imagesx($im); $h = imagesy($im);
    $scale = min(1, ($bucket === 'cover' ? max((int)MAX_IMAGE_SIDE, 2000) : (int)MAX_IMAGE_SIDE) / max($w, $h));   // la portada guarda hasta 2000 px
    $nw = $scale < 1 ? max(1, (int)round($w * $scale)) : $w;
    $nh = $scale < 1 ? max(1, (int)round($h * $scale)) : $h;
    // Lienzo final con fondo blanco (por si trae transparencia). imagecopyresampled da mucha más nitidez que imagescale (bilineal).
    $bg = imagecreatetruecolor($nw, $nh);
    imagefill($bg, 0, 0, imagecolorallocate($bg, 255, 255, 255));
    if ($scale < 1) imagecopyresampled($bg, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
    else imagecopy($bg, $im, 0, 0, 0, 0, $w, $h);
    imageinterlace($bg, true);                                      // JPEG progresivo: carga "de borroso a nítido" en conexiones lentas
    // El navegador ya comprimió la foto una vez; aquí solo se re-codifica (para quitar cargas ocultas), así que va con calidad alta
    // para no comprimir dos veces con pérdida. Documentos y perfil, aún más.
    $q = match ($bucket) { 'avatar', 'vf', 'ldoc', 'bill' => 94, default => 92 };
    ob_start(); imagejpeg($bg, null, $q); $out = (string)ob_get_clean();
    imagedestroy($im); imagedestroy($bg); $ext = 'jpg';
    if ($out === '') jerr('No se pudo procesar la imagen', 500);
  }
  [$base] = bucket($bucket);
  $folder = preg_replace('/[^A-Za-z0-9_-]/', '', $folder) ?? '';
  $dir = $base . ($folder !== '' ? '/' . $folder : '');
  if (!is_dir($dir) && !@mkdir($dir, 0755, true)) jerr('No se pudo guardar el archivo', 500);
  $name = bin2hex(random_bytes(10)) . '.' . $ext;
  if (file_put_contents($dir . '/' . $name, $out) === false) jerr('No se pudo guardar el archivo', 500);
  $rel = ($folder !== '' ? $folder . '/' : '') . $name;
  $GLOBALS['CM_NEW'][] = [$bucket, $rel];
  return $rel;
}
function safe_rel(string $p): bool { return $p !== '' && strlen($p) < 200 && !str_contains($p, '..') && (bool)preg_match('#^[A-Za-z0-9_\-]+(/[A-Za-z0-9_\-]+)?\.(jpg|png|webp)$#', $p); }
function rm_file(string $bucket, ?string $rel): void {
  if (!$rel || !safe_rel($rel)) return;
  [$base] = bucket($bucket);
  $f = $base . '/' . $rel;
  if (is_file($f)) @unlink($f);
  if ($bucket === 'listing') {   // R6: borra también su miniatura en uploads/mini y en el legado storage/mini
    $mSub = preg_replace('/\.(?:jpe?g|png|webp)$/i', '.jpg', $rel) ?? ($rel . '.jpg');
    $mf = UPLOADS . '/mini/' . $mSub;
    if (is_file($mf)) @unlink($mf);
    $lf = STORAGE . '/mini/' . sha1($rel) . '.jpg';
    if (is_file($lf)) @unlink($lf);
  }
}
function rm_files(string $bucket, array $rels): void { foreach ($rels as $r) rm_file($bucket, is_string($r) ? $r : null); }
function img_url(string $bucket, ?string $rel): string {
  if (!$rel) return '';
  if (preg_match('#^(https?:|data:|/)#', $rel)) return $rel;
  [, $public] = bucket($bucket);
  $b = PHP_SAPI === 'cli' ? '' : app_base();
  return $b . ($public ? 'uploads/' . $bucket . '/' . $rel : 'api.php?a=file&b=' . $bucket . '&p=' . rawurlencode($rel));
}
/** Si el cliente devuelve una URL (de img_url), recupera la ruta relativa. */
function rel_of(string $bucket, string $v): string {
  $pre = 'uploads/' . $bucket . '/';
  $p = strpos($v, $pre);
  return $p !== false ? substr($v, $p + strlen($pre)) : $v;
}
/* Documentos para revisar un anuncio (privados: los ven quien publica y los administradores). categoría => [clave => [máx. fotos, obligatorio, nombre]] */
const LISTING_DOCS = [
  'veh' => ['tp' => [2, true, 'la tarjeta de propiedad'], 'pl' => [1, true, 'la foto de la placa'], 'soat' => [1, false, 'el SOAT'], 'tm' => [1, false, 'la revisión técnico-mecánica']],
  'sol' => ['ct' => [3, true, 'el certificado de tradición y libertad']],
];
function listing_docs_cfg(string $cat): array { return LISTING_DOCS[$cat] ?? []; }
/** Migración 025: listings.docs e items se aplican con php bin/migrar.php al desplegar (sin consultar information_schema en cada petición). */
function docs_col(): bool { return true; }
function docs_of(array $r): array {
  $a = json_decode((string)($r['docs'] ?? ''), true); $o = [];
  if (is_array($a)) foreach ($a as $k => $l) if (is_string($k) && is_array($l)) $o[$k] = array_values(array_filter($l, 'is_string'));
  return $o;
}
/** Ruta relativa de un documento a partir de la URL que devolvió el servidor (api.php?a=file&b=ldoc&p=...). */
function doc_rel(string $v): string {
  if (str_contains($v, 'a=file')) { parse_str((string)parse_url($v, PHP_URL_QUERY), $q); return (string)($q['p'] ?? ''); }
  return $v;
}
function docs_flat(array $d): array { return array_merge([], ...array_values($d)); }
function items_col(): bool { return true; }
/** Variedad: lista [{p, d}] (precio y descripción de cada foto), en el mismo orden que las fotos. */
function items_of(array $r): array {
  $a = json_decode((string)($r['items'] ?? ''), true); $o = [];
  if (is_array($a)) foreach ($a as $x) if (is_array($x)) $o[] = ['p' => max(0, (int)($x['p'] ?? 0)), 'd' => (string)($x['d'] ?? '')] + (isset($x['q']) ? ['q' => max(0, (int)$x['q'])] : []) + (!empty($x['b']) ? ['b' => 1] : []) + (!empty($x['o']) ? ['o' => min(99, max(0, (int)$x['o']))] : []);
  return $o;
}
/** Precio de un producto de Variedad ya con su descuento. */
function var_final(array $x): int { return max(1, (int)round($x['p'] * (100 - (int)($x['o'] ?? 0)) / 100)); }
/** Productos de Variedad como se muestran: el descuento solo aparece mientras está vigente. */
function var_items_view(array $r): array {
  $items = items_of($r);
  if (!promo_on($r)) foreach ($items as &$x) unset($x['o']);
  return $items;
}
function json_arr(?string $j): array { $a = json_decode((string)$j, true); return is_array($a) ? array_values($a) : []; }

/* ------------------------------------------------------------ notificaciones y bitácora */
function notify(?int $uid, string $title, string $body = '', array $data = []): void {
  if (!$uid) return;
  q('INSERT INTO notifications (user_id, title, body, data) VALUES (?,?,?,?)', [$uid, mb_substr($title, 0, 160), mb_substr($body, 0, 140), json_encode($data, JSON_UNESCAPED_UNICODE)]);
  push_queue((int)db()->lastInsertId());   // push al terminar la petición (si está activado)
}
function notify_admins(string $title, string $body = '', array $data = []): void {
  foreach (rows("SELECT id FROM users WHERE role = 'admin' AND blocked = 0") as $a) notify((int)$a['id'], $title, $body, $data);
}
function notify_all_users(string $title, string $body, array $data = []): void {
  $from = push_enabled() ? (int)val('SELECT COALESCE(MAX(id), 0) FROM notifications') : null;
  q("INSERT INTO notifications (user_id, title, body, data) SELECT id, ?, ?, ? FROM users WHERE role <> 'admin' AND blocked = 0",
    [mb_substr($title, 0, 160), mb_substr($body, 0, 140), json_encode($data, JSON_UNESCAPED_UNICODE)]);
  if ($from !== null) push_queue(null, $from);
}
function log_act(string $kind, string $text): void {
  $u = me();
  q('INSERT INTO activity_log (actor_id, actor_name, kind, text) VALUES (?,?,?,?)', [$u ? $u['id'] : null, $u ? $u['name'] : null, $kind, mb_substr($text, 0, 300)]);
}

/* ------------------------------------------------------------ bloqueos entre usuarios */
function blocked_pair(int $a, int $b): bool {
  if (is_admin_id($a) || is_admin_id($b)) return false;     // los admins nunca quedan bloqueados
  return (bool)val('SELECT 1 FROM user_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)', [$a, $b, $b, $a]);
}

/* ------------------------------------------------------------ DIVIPOLA (departamentos y municipios de Colombia) */
/** Municipio por código DIVIPOLA (5 dígitos) o, para clientes antiguos, por nombre. Un nombre repetido en el país
 *  no se adivina: solo vale si es único o si existe en el departamento $dep (2 dígitos). */
function divipola_find(string $v, string $dep = ''): ?array {
  $v = trim($v); if ($v === '') return null;
  $sql = 'SELECT cod_mpio, cod_dpto, municipio, departamento FROM divipola WHERE ';
  if (preg_match('/^\d{5}$/', $v)) return row($sql . 'cod_mpio = ?', [$v]);
  $rs = rows($sql . 'municipio = ? ORDER BY cod_mpio', [$v]);
  if (count($rs) === 1) return $rs[0];
  foreach ($rs as $r) if ($dep !== '' && $r['cod_dpto'] === $dep) return $r;
  return null;
}

/* ------------------------------------------------------------ mapeo a la forma que usa app.js */
/** Columnas públicas de users (R5): evita leer pass_hash, google_sub, totp_secret, totp_codes, email, nit ni contact al listar perfiles/vendedores. */
const USER_PUBLIC_COLS = 'id, name, uname, bio, avatar, cover, mun, mun_code, barrio, role, blocked, acc_type, vf, show_tel, tel, created_at';
/** Columnas necesarias para mapear anuncios (R5): excluye docs privados en listados públicos y columnas administrativas no usadas por tarjetas. */
const LISTING_PUBLIC_COLS = 'l.id, l.user_id, l.category_id, l.pub_sec, l.title, l.price, l.promo_price, l.promo_until, l.event_at, l.event_type, l.barrio, l.mun, l.mun_code, l.description, l.photos, l.items, l.status, l.paused, l.sold, l.view_count, l.chat_count, l.fav_count, l.created_at';
const LISTING_DETAIL_COLS = LISTING_PUBLIC_COLS . ', l.docs';

const ADMIN_BANNER_REL = 'fotos/admin-banner.jpg?v=2';
const ADMIN_AVATAR_REL = 'fotos/admin-avatar.png?v=2';
function admin_banner_url(): string { return (PHP_SAPI === 'cli' ? '' : app_base()) . ADMIN_BANNER_REL; }
function admin_avatar_url(): string { return (PHP_SAPI === 'cli' ? '' : app_base()) . ADMIN_AVATAR_REL; }

function m_user(array $u, bool $private = false): array {
  $isAdm = ($u['role'] ?? '') === 'admin';
  $vu = PHP_SAPI === 'cli' ? null : me();
  $canSeeAdm = $private || ($vu && ($vu['role'] ?? '') === 'admin');
  $hideAdm = $isAdm && !$canSeeAdm;
  return [
    'id' => (int)$u['id'],
    'name' => $hideAdm ? 'Administrador' : $u['name'],
    'uname' => $hideAdm ? '' : ($u['uname'] ?? ''),
    'bio' => $hideAdm ? '' : ($u['bio'] ?? ''),
    'av' => $hideAdm ? admin_avatar_url() : ($u['avatar'] ? img_url('avatar', $u['avatar']) : ''),
    'avPath' => $hideAdm ? '' : ($u['avatar'] ?? ''),
    'cv' => $isAdm ? admin_banner_url() : (!empty($u['cover']) ? img_url('cover', $u['cover']) : ''),     // portada (banner) del perfil
    'mun' => $hideAdm ? '' : $u['mun'], 'mc' => $hideAdm ? '' : ($u['mun_code'] ?? ''), 'barrio' => $hideAdm ? '' : ($u['barrio'] ?? ''), 'role' => $u['role'], 'blocked' => (bool)$u['blocked'],
    'tp' => $u['acc_type'] ?? 'persona',                                   // tipo de cuenta: persona, empresa o limitado (público)
    'acs' => $private ? (acc_ok($u) ? 'ok' : $u['acc_status']) : '',       // estado de la revisión de la cuenta: solo lo ven su dueño y el administrador
    'acsWhy' => $private ? ($u['acc_why'] ?? '') : '',
    'nit' => $private ? ($u['nit'] ?? '') : '', 'contact' => $private ? ($u['contact'] ?? '') : '',
    /* insignia de vendedor verificado: el público solo sabe si está aprobada; el trámite (pendiente, rechazada y su motivo) es privado */
    'vf' => $private ? ($u['vf'] === 'none' ? null : $u['vf']) : ($u['vf'] === 'ok' ? 'ok' : null), 'vfWhy' => $private ? ($u['vf_why'] ?? '') : '',
    'tf' => $private && !empty($u['totp_on']),                            // verificación en dos pasos activa
    'tfc' => ($private && !empty($u['totp_on'])) ? count(json_arr($u['totp_codes'] ?? null)) : 0, // códigos de respaldo restantes
    'sup' => $private && !empty($u['is_super']),                          // super administrador
    'showTel' => $hideAdm ? false : (bool)$u['show_tel'],
    'tel' => $hideAdm ? '' : (($private || $u['show_tel']) ? ($u['tel'] ?? '') : ''),      // el teléfono solo es público si la persona lo permite
    'mail' => $private ? $u['email'] : '',
    'ob' => $private ? (bool)$u['onboarding'] : false,
    'g' => $private && empty($u['pass_hash']),   // cuenta de Google que aún no tiene contraseña propia
    'gl' => $private && !empty($u['google_sub']), // cuenta conectada con Google
    'ts' => ms($u['created_at']),
  ];
}
/** Tipos de cuenta que se pueden elegir al registrarse. El nombre visible de cada uno está en app.js (ACT). */
const ACC_TYPES = ['persona', 'empresa', 'limitado'];
/** Tipos de evento admitidos (categoría 'evt'). El nombre visible de cada uno está en app.js (EVT). */
const EVENT_TYPES = ['con', 'fer', 'cul', 'dep', 'cur', 'gas', 'neg', 'otr'];
/** Secciones donde se puede publicar un anuncio ('emp' exige cuenta de empresa o administrador). */
const PUB_SECS = ['prod', 'srv', 'emp', 'evt'];
/** Devuelve la sección real de un anuncio (usa pub_sec si existe, o la deduce de category_id para registros anteriores). */
function listing_sec_of(array $r): string {
  $ps = (string)($r['pub_sec'] ?? '');
  if (in_array($ps, PUB_SECS, true)) return $ps;
  $c = (string)($r['category_id'] ?? '');
  if ($c === 'evt') return 'evt';
  if ($c === 'srv' || $c === 'emp') return 'srv';
  return 'prod';
}
/** ¿El anuncio está hoy en promoción? Precio de oferta menor al normal y fecha de cierre sin vencer (hora de TIMEZONE). */
function promo_on(array $r): bool {
  $pp = (int)($r['promo_price'] ?? 0);
  return $pp > 0 && $pp < (int)$r['price'] && !empty($r['promo_until']) && $r['promo_until'] >= date('Y-m-d');
}
function m_listing(array $r, array $sellers = [], array $stats = []): array {
  $photos = json_arr($r['photos']); $promo = promo_on($r);
  $s = $sellers[$r['user_id']] ?? null;
  $st = $stats[$r['user_id']] ?? null;
  $docs = null;   // documentos de revisión: solo los ve el dueño del anuncio y los administradores
  if (PHP_SAPI !== 'cli' && ($vu = me()) && ($vu['role'] === 'admin' || (int)$vu['id'] === (int)$r['user_id'])) {
    $docs = []; foreach (docs_of($r) as $k => $l) $docs[$k] = array_map(fn($p) => img_url('ldoc', $p), $l);
  }
  return [
    'id' => (int)$r['id'], 't' => $r['title'], 'c' => $r['category_id'], 'sec' => listing_sec_of($r),
    /* p = precio que se cobra hoy; en promoción, op = precio normal (tachado) y pu = último día de la oferta */
    'p' => $promo ? (int)$r['promo_price'] : (($r['category_id'] ?? '') === 'var' && items_of($r) ? min(array_column(items_of($r), 'p')) : (int)$r['price']), 'op' => $promo ? (int)$r['price'] : 0, 'pu' => $promo ? $r['promo_until'] : '', 'loc' => $r['barrio'], 'mun' => $r['mun'], 'mc' => $r['mun_code'] ?? '',
    /* eventos: ea = fecha y hora de inicio (AAAA-MM-DD HH:MM, hora de Colombia), et = tipo de evento */
    'ea' => !empty($r['event_at']) ? substr((string)$r['event_at'], 0, 16) : '', 'et' => $r['event_type'] ?? '',
    'd' => $r['description'], 'o' => $s['name'] ?? '', 'uid' => (int)$r['user_id'],
    'ph' => array_map(fn($p) => img_url('listing', $p), $photos), 'phPaths' => $photos, 'it' => ($r['category_id'] ?? '') === 'var' ? var_items_view($r) : [], 'docs' => $docs,
    /* pedir = Variedad de un negocio sin repartidor: se puede pedir desde Productos sin entrar al perfil */
    'pedir' => function_exists('dl_var_pedir') && dl_var_pedir($r),
    's' => $r['status'], 'paused' => (bool)$r['paused'], 'sold' => (bool)$r['sold'],
    'vw' => (int)$r['view_count'], 'ch' => (int)$r['chat_count'], 'fv' => (int)$r['fav_count'], 'ts' => ms($r['created_at']),
    'seller' => $s ? ['id' => $s['id'], 'name' => $s['name'], 'uname' => $s['uname'], 'av' => $s['av'], 'vf' => $s['vf']] : null,
    'rating' => $st ? ['n' => (int)$st['n'], 'a' => (float)$st['a']] : ['n' => 0, 'a' => 0],
  ];
}
/** Agrega vendedor y promedio a una lista de anuncios con 2 consultas proyectando solo columnas públicas (R5). */
function m_listings(array $rs): array {
  $ids = array_values(array_unique(array_map(fn($r) => (int)$r['user_id'], $rs)));
  if (!$ids) return [];
  $in = in_list($ids);
  $sellers = []; foreach (rows('SELECT ' . USER_PUBLIC_COLS . " FROM users WHERE id IN ($in)", $ids) as $u) $sellers[(int)$u['id']] = m_user($u);
  $stats = [];   foreach (rows("SELECT to_user, COUNT(*) n, AVG(stars) a FROM ratings WHERE to_user IN ($in) GROUP BY to_user", $ids) as $x) $stats[(int)$x['to_user']] = $x;
  return array_map(fn($r) => m_listing($r, $sellers, $stats), $rs);
}

/* ------------------------------------------------------------ correo */
const SUPPORT_EMAIL = 'easifygo@gmail.com';
function mail_e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/** Envía un correo en texto plano o, si viene $html, en multipart/alternative (texto + HTML) compatible con Gmail, Outlook y Apple Mail. */
function send_mail(string $to, string $subject, string $body, string $html = ''): bool {
  $from = filter_var(MAIL_FROM, FILTER_VALIDATE_EMAIL) ? MAIL_FROM : 'no-reply@easifygo.com';
  $fromHdr = '=?UTF-8?B?' . base64_encode(APP_NAME) . '?= <' . $from . '>';
  $subHdr  = '=?UTF-8?B?' . base64_encode($subject) . '?=';
  $headers = [
    'MIME-Version: 1.0',
    'From: ' . $fromHdr,
    'Reply-To: Easify Go <' . SUPPORT_EMAIL . '>',
    'X-Mailer: Easify Go',
  ];
  if ($html === '') {
    $headers[] = 'Content-Type: text/plain; charset=UTF-8';
    $headers[] = 'Content-Transfer-Encoding: base64';
    $payload = chunk_split(base64_encode(str_replace(["\r\n", "\r"], "\n", $body)), 76, "\r\n");
  } else {
    $bnd = '=_eg_' . bin2hex(random_bytes(12));
    $headers[] = 'Content-Type: multipart/alternative; boundary="' . $bnd . '"';
    $txt64  = chunk_split(base64_encode(str_replace(["\r\n", "\r"], "\n", $body)), 76, "\r\n");
    $html64 = chunk_split(base64_encode($html), 76, "\r\n");
    $payload = "--$bnd\r\n"
      . "Content-Type: text/plain; charset=UTF-8\r\n"
      . "Content-Transfer-Encoding: base64\r\n\r\n"
      . $txt64 . "\r\n"
      . "--$bnd\r\n"
      . "Content-Type: text/html; charset=UTF-8\r\n"
      . "Content-Transfer-Encoding: base64\r\n\r\n"
      . $html64 . "\r\n"
      . "--$bnd--\r\n";
  }
  $h = implode("\r\n", $headers);
  $ok = PHP_OS_FAMILY !== 'Windows' ? @mail($to, $subHdr, $payload, $h, '-f' . $from) : false;
  return $ok ?: @mail($to, $subHdr, $payload, $h);
}

/**
 * Construye y envía un correo transaccional con la identidad visual de Easify Go (HTML + respaldo en texto plano).
 * Claves de $m: preheader, tag, title, name, intro, code, codeLabel, expires, infoLabel, infoValue, note, alert (bool).
 */
function send_brand_mail(string $to, string $subject, array $m): bool {
  $e = 'mail_e';
  $first = trim(explode(' ', trim((string)($m['name'] ?? '')))[0] ?? '');
  $greetTxt  = $first !== '' ? "Hola, $first:" : 'Hola:';
  $greetHtml = $first !== '' ? 'Hola, <strong style="color:#0a0a0a">' . $e($first) . '</strong>:' : 'Hola:';
  $tag       = (string)($m['tag'] ?? 'Seguridad de la cuenta');
  $title     = (string)($m['title'] ?? APP_NAME);
  $intro     = (string)($m['intro'] ?? '');
  $code      = (string)($m['code'] ?? '');
  $codeLbl   = (string)($m['codeLabel'] ?? 'Tu código de verificación');
  $expires   = (string)($m['expires'] ?? '');
  $infoLbl   = (string)($m['infoLabel'] ?? '');
  $infoVal   = (string)($m['infoValue'] ?? '');
  $note      = (string)($m['note'] ?? '');
  $isAlert   = !empty($m['alert']);
  $pre       = (string)($m['preheader'] ?? $intro);
  $year      = date('Y');

  /* Respaldo limpio en texto plano para clientes que no abren HTML */
  $lines = [APP_NAME . ' — ' . $title, '', $greetTxt, '', $intro];
  if ($code !== '') {
    $lines[] = '';
    $lines[] = strtoupper($codeLbl) . ': ' . $code;
    if ($expires !== '') $lines[] = $expires;
  }
  if ($infoVal !== '') {
    $lines[] = '';
    $lines[] = ($infoLbl !== '' ? $infoLbl . ': ' : '') . $infoVal;
  }
  if ($note !== '') { $lines[] = ''; $lines[] = $note; }
  $lines[] = '';
  $lines[] = '— Equipo de ' . APP_NAME . ' (https://easifygo.com · ' . SUPPORT_EMAIL . ')';
  $plain = implode("\n", $lines);

  /* Bloque central: código grande fácil de copiar o recuadro informativo */
  $centerHtml = '';
  if ($code !== '') {
    $centerHtml = '<tr><td style="padding:20px 0 18px">'
      . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eef8f2;border:1.5px solid #bfe3cb;border-radius:16px">'
      . '<tr><td align="center" style="padding:20px 16px">'
      . '<div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#064d27;margin-bottom:8px">' . $e($codeLbl) . '</div>'
      . '<div style="font-family:SFMono-Regular,Consolas,\'Liberation Mono\',Menlo,monospace;font-size:34px;font-weight:800;letter-spacing:8px;color:#0a7d3c;line-height:1.2">' . $e($code) . '</div>'
      . ($expires !== '' ? '<div style="font-size:12.5px;color:#5f6b64;margin-top:10px">' . $e($expires) . '</div>' : '')
      . '</td></tr></table></td></tr>';
  } elseif ($infoVal !== '') {
    $centerHtml = '<tr><td style="padding:16px 0">'
      . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f4;border:1px solid #e2e8e4;border-radius:14px">'
      . '<tr><td style="padding:14px 16px">'
      . ($infoLbl !== '' ? '<div style="font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#5f6b64;margin-bottom:4px">' . $e($infoLbl) . '</div>' : '')
      . '<div style="font-size:15px;font-weight:700;color:#0a0a0a;word-break:break-all">' . $e($infoVal) . '</div>'
      . '</td></tr></table></td></tr>';
  }

  $noteBg  = $isAlert ? '#fff6f5' : '#f6f8f7';
  $noteBdr = $isAlert ? '#f3c7c2' : '#e4eae6';
  $noteClr = $isAlert ? '#7a271a' : '#536058';
  $noteHtml = $note !== ''
    ? '<tr><td style="padding-top:4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:' . $noteBg . ';border:1px solid ' . $noteBdr . ';border-radius:12px"><tr><td style="padding:13px 15px;font-size:13px;line-height:1.55;color:' . $noteClr . '">' . $e($note) . '</td></tr></table></td></tr>'
    : '';

  $padPre = str_repeat('&zwnj;&nbsp;', 45);
  $html = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    . '<title>' . $e($subject) . '</title></head>'
    . '<body style="margin:0;padding:0;background-color:#f4f6f4;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;color:#0a0a0a;-webkit-font-smoothing:antialiased">'
    . '<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">' . $e($pre) . $padPre . '</div>'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f4;padding:28px 14px">'
    . '<tr><td align="center">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:500px;width:100%">'
    /* Cabecera con marca */
    . '<tr><td align="left" style="padding:0 6px 16px">'
    . '<a href="https://easifygo.com" target="_blank" style="text-decoration:none;color:#0a0a0a;display:inline-block">'
    . '<table role="presentation" cellpadding="0" cellspacing="0"><tr>'
    . '<td style="padding-right:10px"><img src="https://easifygo.com/logo.png" width="36" height="36" alt="Easify Go" style="display:block;border:0;border-radius:10px"></td>'
    . '<td style="font-size:20px;font-weight:800;letter-spacing:-0.4px;color:#0a0a0a">Easify <span style="color:#0a7d3c">Go</span></td>'
    . '</tr></table></a></td></tr>'
    /* Tarjeta blanca principal */
    . '<tr><td style="background-color:#ffffff;border:1px solid #e2e8e4;border-radius:20px;padding:30px 26px;box-shadow:0 4px 16px rgba(10,20,14,0.05)">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'
    . '<tr><td style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#0a7d3c;padding-bottom:6px">' . $e($tag) . '</td></tr>'
    . '<tr><td style="font-size:22px;font-weight:800;line-height:1.28;color:#0a0a0a;padding-bottom:16px">' . $e($title) . '</td></tr>'
    . '<tr><td style="font-size:15px;line-height:1.6;color:#2c3530;padding-bottom:6px">' . $greetHtml . '</td></tr>'
    . '<tr><td style="font-size:15px;line-height:1.6;color:#3d4842">' . $e($intro) . '</td></tr>'
    . $centerHtml
    . $noteHtml
    . '</table></td></tr>'
    /* Pie institucional */
    . '<tr><td align="center" style="padding:18px 12px 4px;font-size:12px;line-height:1.6;color:#6e7b74">'
    . 'Clasificados gratis para comprar, vender y publicar servicios en toda Colombia.<br>'
    . '<a href="https://easifygo.com" style="color:#0a7d3c;text-decoration:none;font-weight:600">easifygo.com</a>'
    . ' &nbsp;·&nbsp; '
    . '<a href="mailto:' . SUPPORT_EMAIL . '" style="color:#6e7b74;text-decoration:none">' . $e(SUPPORT_EMAIL) . '</a><br>'
    . '<span style="color:#8d9992">© ' . $year . ' ' . $e(APP_NAME) . '. Este es un correo automático de seguridad.</span>'
    . '</td></tr>'
    . '</table></td></tr></table></body></html>';

  return send_mail($to, $subject, $plain, $html);
}