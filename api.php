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
  if (!in_array($b, ['chat', 'vf', 'ldoc', 'avatar', 'listing', 'ad'], true) || !(safe_rel($p) || ($b === 'vf' && preg_match('#^\d+/[a-f0-9]{20}\.pdf$#', $p)))) { http_response_code(404); exit; }
  [$base, $public] = bucket($b);
  if (!$public) {
    $u = me(); if (!$u) { http_response_code(401); exit; }
    $first = explode('/', $p)[0];
    if ($b === 'vf' || $b === 'ldoc') { if ($u['role'] !== 'admin' && (string)$u['id'] !== $first) { http_response_code(403); exit; } }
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

/* ---- validación de la petición ---- */
if ($a !== 'ping') {
  if (!preg_match('/^[a-zA-Z]+\.[a-zA-Z]+$/', $a)) jerr('Acción inválida', 404);
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') jerr('Método no permitido', 405);
  // Anti-CSRF: un sitio ajeno no puede enviar esta cabecera personalizada sin permiso CORS (que no damos)…
  if (($_SERVER['HTTP_X_CM'] ?? '') !== '1') jerr('Solicitud no autorizada', 403);
  // …y, como segunda barrera, se rechaza toda petición que el navegador marque como venida de otro sitio.
  if (!same_site_request()) jerr('Solicitud no autorizada', 403);
}
$raw = (string)file_get_contents('php://input');
if (strlen($raw) > 40 * 1024 * 1024) jerr('La solicitud es demasiado grande', 413);
$in = $raw !== '' ? json_decode($raw, true, 12) : [];
if (!is_array($in)) $in = [];

require_once __DIR__ . '/handlers_1.php';
require_once __DIR__ . '/handlers_2.php';
require_once __DIR__ . '/handlers_3.php';
require_once __DIR__ . '/handlers_4.php';
require_once __DIR__ . '/handlers_5.php';
require_once __DIR__ . '/handlers_6.php';
ensure_fase0_schema();
if (str_starts_with($a, 'dl.')) ensure_fase1_schema();

$fn = 'h_' . str_replace('.', '_', $a);
if (!function_exists($fn)) jerr('Acción no encontrada', 404);

try {
  jok($fn($in));
} catch (PDOException $e) {
  error_log('[easifygo] ' . $a . ' SQL: ' . $e->getMessage());
  jerr(($e->getCode() === '23000') ? 'Ese dato ya existe o está en uso' : 'Error del servidor', ($e->getCode() === '23000') ? 409 : 500);
} catch (Throwable $e) {
  error_log('[easifygo] ' . $a . ': ' . $e->getMessage());
  jerr('Error del servidor', 500);
}