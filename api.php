<?php
declare(strict_types=1);
/* Easify Go · api.php — punto de entrada único de la API.
 * POST api.php?a=grupo.accion   (cuerpo JSON, cabecera X-CM: 1)  ->  { ok:true, data } | { ok:false, error }
 * GET  api.php?a=file&b=chat|vf&p=ruta   (archivos privados, con permiso)
 * GET  api.php?a=ping */
define('CM_API', 1);
require __DIR__ . '/lib.php';
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cross-Origin-Resource-Policy: same-origin');               // otros sitios no pueden incrustar sus respuestas ni los archivos privados
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");   // la API nunca se muestra dentro de un marco ni carga nada

/* Un fallo grave de PHP (memoria, error de código) también responde JSON limpio: nunca una página en blanco ni rutas del servidor. */
register_shutdown_function(function () {
  $e = error_get_last();
  if (!$e || !in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR], true) || headers_sent()) return;
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
  echo json_encode(['ok' => false, 'error' => 'Error del servidor'], JSON_UNESCAPED_UNICODE);
});

/** ¿La petición viene de esta misma web? Un sitio ajeno delata su origen en las cabeceras Origin o Sec-Fetch-Site. */
function same_site_request(): bool {
  $sf = strtolower((string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
  if ($sf !== '' && !in_array($sf, ['same-origin', 'none'], true)) return false;
  $o = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
  if ($o === '') return true;                                      // navegadores antiguos y clientes sin navegador no la envían
  $h = strtolower((string)parse_url($o, PHP_URL_HOST)); $p = parse_url($o, PHP_URL_PORT);
  $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
  return $h !== '' && ($h . ($p ? ':' . $p : '')) === $host;
}

$a = (string)($_GET['a'] ?? '');

/* ---- archivos privados / públicos servidos con control de permisos ---- */
function serve_file(): never {
  $b = (string)($_GET['b'] ?? ''); $p = (string)($_GET['p'] ?? '');
  $isPdf = ($b === 'vf' || $b === 'bill') && preg_match('#^\d+/[a-f0-9]{20}\.pdf$#', $p);
  if (!in_array($b, ['chat', 'vf', 'ldoc', 'bill', 'avatar', 'listing', 'ad'], true) || !(safe_rel($p) || $isPdf)) { http_response_code(404); exit; }
  [$base, $public] = bucket($b);
  if (!$public) {
    $u = me();
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();   // R3: libera la sesión antes de servir el archivo o consultar permisos
    if (!$u) { http_response_code(401); exit; }
    $first = explode('/', $p)[0];
    if ($b === 'vf' || $b === 'ldoc') { if ($u['role'] !== 'admin' && (string)$u['id'] !== $first) { http_response_code(403); exit; } }
    elseif ($b === 'bill') {   // bill: carpeta = id del pago de factura; visible solo para quien pagó, la empresa receptora o un admin
      $ok = $u['role'] === 'admin' || (ctype_digit($first) && val('SELECT 1 FROM bill_payments WHERE id = ? AND (payer_id = ? OR biz_id = ?)', [(int)$first, $u['id'], $u['id']]));
      if (!$ok) { http_response_code(403); exit; }
    }
    else {   // chat: carpeta = id de la conversación; solo sus dos participantes (los admin NO leen chats ajenos)
      $ok = ctype_digit($first) && val('SELECT 1 FROM conversations WHERE id = ? AND (user_a = ? OR user_b = ?)', [(int)$first, $u['id'], $u['id']]);
      if (!$ok) { http_response_code(403); exit; }
    }
  }
  $f = $base . '/' . $p;
  if (!is_file($f)) { http_response_code(404); exit; }
  $ext = strtolower(pathinfo($f, PATHINFO_EXTENSION));
  header('Content-Type: ' . ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'pdf' => 'application/pdf'][$ext]);
  header('X-Content-Type-Options: nosniff');
  if (!empty($_GET['dl']) || $ext === 'pdf') {
    header('Content-Disposition: attachment; filename="easifygo-' . basename($f) . '"');
  }
  header('Cache-Control: ' . ($public ? 'public, max-age=31536000, immutable' : 'private, max-age=3600'));
  header('Content-Length: ' . filesize($f));
  readfile($f); exit;
}
if ($a === 'file') serve_file();
if ($a === 'payproof') { require_once __DIR__ . '/handlers_6.php'; serve_pay_proof(); }   // comprobantes de transferencia de pedidos

/* ---- canal en vivo SSE del chat (Fase C): GET api.php?a=chat.stream&since=...&usince=... ----
 * Cierra la sesión al instante (sin bloqueo), entrega el estado inicial y espera señales chat_sig() en memoria/archivo
 * (0 consultas SQL ociosas) durante ciclos cortos de 24 s para no retener procesos de Apache/PHP-FPM indefinidamente. */
function serve_chat_stream(): never {
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') jerr('Método no permitido', 405);
  if (!same_site_request()) jerr('Solicitud no autorizada', 403);
  if (defined('CHAT_SSE') && !CHAT_SSE) { http_response_code(204); exit; }
  $u = !empty($_COOKIE['cm_sid']) ? me() : null;
  if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
  if (!$u) { http_response_code(401); exit; }

  require_once __DIR__ . '/handlers_1.php';
  require_once __DIR__ . '/handlers_2.php';

  @ini_set('zlib.output_compression', '0');
  @ini_set('implicit_flush', '1');
  while (ob_get_level() > 0) @ob_end_clean();
  @set_time_limit(40);
  ignore_user_abort(false);

  header('Content-Type: text/event-stream; charset=utf-8');
  header('Cache-Control: no-cache, no-store, must-revalidate');
  header('X-Accel-Buffering: no');

  $uid = (int)$u['id'];
  $rawSince = $_GET['since'] ?? ($_SERVER['HTTP_LAST_EVENT_ID'] ?? null);
  $since = ($rawSince !== null && $rawSince !== '' && is_numeric($rawSince)) ? (int)$rawSince : null;
  $usince = isset($_GET['usince']) && is_numeric($_GET['usince']) ? (int)$_GET['usince'] : 0;

  $emit = static function (string $event, array $payload, int $id): void {
    echo 'id: ' . $id . "\n";
    echo 'event: ' . $event . "\n";
    echo 'data: ' . json_encode($payload, JSON_UNESCAPED_UNICODE) . "\n\n";
    @ob_flush();
    flush();
  };

  echo "retry: 2500\n\n";
  $lastSig = chat_sig($uid);
  $r = h_chat_poll($since === null ? [] : ['since' => $since, 'usince' => $usince]);
  $since = (int)$r['last'];
  $usince = (int)$r['ulast'];
  $lastReads = json_encode($r['reads']);
  $emit('chat', $r, $since);

  $maxSec = !empty($_GET['once']) ? 0 : 24;
  $t0 = microtime(true);
  $lastPing = $t0;
  $lastSqlFallback = $t0;

  while ((microtime(true) - $t0) < $maxSec) {
    if (connection_aborted()) break;
    usleep(400_000);   // 400 ms: respuesta en vivo sin consumir CPU ni tocar MySQL
    if (connection_aborted()) break;
    $nowT = microtime(true);
    $sig = chat_sig($uid);
    $dueFallback = ($nowT - $lastSqlFallback) >= 15.0;   // red de seguridad si hubiera varios nodos sin Redis compartido
    if ($sig !== $lastSig || $dueFallback) {
      $lastSig = $sig;
      $lastSqlFallback = $nowT;
      $r = h_chat_poll(['since' => $since, 'usince' => $usince]);
      $readsJson = json_encode($r['reads']);
      if (!empty($r['items']) || !empty($r['updates']) || $readsJson !== $lastReads) {
        $since = (int)$r['last'];
        $usince = (int)$r['ulast'];
        $lastReads = $readsJson;
        $lastPing = $nowT;
        $emit('chat', $r, $since);
        continue;
      }
      $usince = (int)$r['ulast'];
    }
    if (($nowT - $lastPing) >= 12.0) {
      $lastPing = $nowT;
      echo ": ping\n\n";
      @ob_flush();
      flush();
    }
  }
  echo ": reconnect\n\n";
  @ob_flush();
  flush();
  exit;
}
if ($a === 'chat.stream') serve_chat_stream();

/* ---- validación de la petición ---- */
if ($a !== 'ping') {
  if (!preg_match('/^[a-zA-Z]+\.[a-zA-Z]+$/', $a)) jerr('Acción inválida', 404);
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') jerr('Método no permitido', 405);
  // Anti-CSRF: un sitio ajeno no puede enviar esta cabecera personalizada sin permiso CORS (que no damos)…
  if (($_SERVER['HTTP_X_CM'] ?? '') !== '1') jerr('Solicitud no autorizada', 403);
  // …y, como segunda barrera, se rechaza toda petición que el navegador marque como venida de otro sitio.
  if (!same_site_request()) jerr('Solicitud no autorizada', 403);
}
const MAX_REQ_BYTES = 10 * 1024 * 1024;
const MAX_JSON_BYTES = 2 * 1024 * 1024;
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_REQ_BYTES) jerr('Las fotos pesan demasiado. Prueba con menos fotos o más livianas.', 413);
$ct = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (str_starts_with($ct, 'multipart/form-data')) {
  if (empty($_POST) && empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) jerr('Las fotos pesan demasiado. Prueba con menos fotos o más livianas.', 413);
  $jraw = (string)($_POST['__json'] ?? '');
  if (strlen($jraw) > MAX_JSON_BYTES) jerr('La solicitud es demasiado grande', 413);
  $in = $jraw !== '' ? json_decode($jraw, true, 12) : [];
} else {
  $raw = (string)file_get_contents('php://input', false, null, 0, MAX_REQ_BYTES + 1);
  if (strlen($raw) > MAX_REQ_BYTES) jerr('Las fotos pesan demasiado. Prueba con menos fotos o más livianas.', 413);
  $in = $raw !== '' ? json_decode($raw, true, 12) : [];
}
if (!is_array($in)) $in = [];

require_once __DIR__ . '/handlers_1.php';
require_once __DIR__ . '/handlers_2.php';
require_once __DIR__ . '/handlers_3.php';
require_once __DIR__ . '/handlers_4.php';
require_once __DIR__ . '/handlers_5.php';
require_once __DIR__ . '/handlers_6.php';

$fn = 'h_' . str_replace('.', '_', $a);
if (!function_exists($fn)) jerr('Acción no encontrada', 404);

/* R3: solo las acciones de autenticación que escriben en $_SESSION mantienen el bloqueo; en el resto se resuelve me() y se libera
 * de inmediato con session_write_close() para que sondeos (chat.poll, notificaciones, pedidos) y navegación corran en paralelo. */
const SESSION_WRITE_ACTIONS = [
  'auth.signUp', 'auth.signIn', 'auth.signOut', 'auth.twofaVerify', 'auth.twofaEmail',
  'auth.twofaSetup', 'auth.twofaEnable', 'auth.google', 'auth.googleLinkStart',
  'auth.googleLink', 'auth.googleUnlink', 'auth.changePassword', 'auth.requestEmailChange',
  'auth.confirmEmailChange', 'auth.deleteAccount',
];
if ($a !== 'ping' && !in_array($a, SESSION_WRITE_ACTIONS, true)) {
  if (!empty($_COOKIE['cm_sid'])) me();
  if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
}

try {
  jok($fn($in));
} catch (PDOException $e) {
  error_log('[easifygo] ' . $a . ' SQL: ' . $e->getMessage());
  jerr(($e->getCode() === '23000') ? 'Ese dato ya existe o está en uso' : 'Error del servidor', ($e->getCode() === '23000') ? 409 : 500);
} catch (Throwable $e) {
  error_log('[easifygo] ' . $a . ': ' . $e->getMessage());
  jerr('Error del servidor', 500);
}