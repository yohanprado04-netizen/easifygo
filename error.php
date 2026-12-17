<?php
declare(strict_types=1);
/* ChocoMarket · error.php — páginas de error propias (404, 403, 500…).
 * Apache llega aquí por las reglas de .htaccess (ErrorDocument y la regla de «no existe»).
 * No usa la base de datos ni config.php: debe poder mostrarse aunque lo demás esté fallando.
 * Nunca muestra rutas del servidor, versiones ni el detalle técnico del fallo. */

$known = [
  400 => ['La solicitud no se pudo leer', 'La dirección llegó incompleta o con datos que no entendimos. Vuelve al inicio e inténtalo de nuevo.'],
  401 => ['Necesitas iniciar sesión', 'Esta parte de ChocoMarket es solo para tu cuenta. Ingresa y vuelve a intentarlo.'],
  403 => ['Esta dirección es privada', 'No tienes permiso para abrirla. Si llegaste aquí desde un enlace, es probable que ya no esté disponible.'],
  404 => ['Esta página no existe', 'Puede que el enlace esté mal escrito o que el anuncio ya no esté publicado.'],
  405 => ['Esa acción no está permitida aquí', 'La dirección existe, pero no se abre de esta forma. Vuelve al inicio.'],
  408 => ['La conexión tardó demasiado', 'Revisa tu internet e inténtalo de nuevo.'],
  410 => ['Este contenido ya no está', 'Fue retirado y no va a volver a esta dirección.'],
  413 => ['El archivo es demasiado pesado', 'Prueba con una foto más liviana.'],
  429 => ['Vas muy rápido', 'Recibimos demasiadas solicitudes seguidas desde tu conexión. Espera un minuto e inténtalo de nuevo.'],
  500 => ['Algo falló de nuestro lado', 'No es por algo que hayas hecho. El fallo quedó registrado; inténtalo de nuevo en unos minutos.'],
  502 => ['El servidor no respondió', 'Estamos teniendo un problema de conexión interna. Inténtalo de nuevo en unos minutos.'],
  503 => ['Volvemos en unos minutos', 'ChocoMarket está en mantenimiento o con mucha demanda. Tus anuncios y mensajes están a salvo.'],
  504 => ['El servidor tardó demasiado', 'Inténtalo de nuevo en unos minutos.'],
];

/* ¿Qué error es? La regla de «no existe» lo indica en CM_ERR; ErrorDocument, en REDIRECT_STATUS. Abrir error.php a mano es un 404. */
$code = (int)($_SERVER['REDIRECT_CM_ERR'] ?? $_SERVER['CM_ERR'] ?? 0);
if (!$code) $code = (int)($_SERVER['REDIRECT_STATUS'] ?? 0);
$local = in_array((string)($_SERVER['REMOTE_ADDR'] ?? ''), ['127.0.0.1', '::1'], true);
if ($local && isset($_GET['ver']) && is_string($_GET['ver'])) $code = (int)$_GET['ver'];   // vista previa del diseño, solo desde el propio equipo
if (!isset($known[$code])) $code = 404;
[$title, $text] = $known[$code];

$base = rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
if (!preg_match('#^/[A-Za-z0-9_\-./~]*$#', $base)) $base = '/';

http_response_code($code);
header_remove('X-Powered-By');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');
if ($code === 503 || $code === 429) header('Retry-After: 120');

/* La app (peticiones con la cabecera X-CM o que piden JSON) recibe JSON, no una página. */
$accept = (string)($_SERVER['HTTP_ACCEPT'] ?? '');
if (isset($_SERVER['HTTP_X_CM']) || (str_contains($accept, 'application/json') && !str_contains($accept, 'text/html'))) {
  header('Content-Type: application/json; charset=utf-8');
  exit(json_encode(['ok' => false, 'error' => $title], JSON_UNESCAPED_UNICODE));
}

$e = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$server = $code >= 500;                    // fallo nuestro: se ofrece reintentar
$retry = $server || in_array($code, [408, 429], true);
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title><?= $e($title) ?> · ChocoMarket</title>
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#eceeed">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230d8540'/%3E%3Cpath d='M22.2 11.5A7.6 7.6 0 1 0 22.2 20.5' fill='none' stroke='%23fff' stroke-width='3.6' stroke-linecap='round'/%3E%3C/svg%3E">
<style>
@font-face{font-family:Inter;font-style:normal;font-weight:100 900;font-display:swap;src:url(<?= $e($base) ?>fonts/inter-latin-wght-normal.woff2) format("woff2")}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;background:#eceeed;color:#0a0a0a;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;overflow:hidden}
.pg{position:relative;min-height:100%;display:grid;place-items:center;padding:calc(24px + env(safe-area-inset-top,0px)) 20px calc(24px + env(safe-area-inset-bottom,0px))}
/* El número del error, enorme y gris, queda detrás del panel translúcido */
.num{position:absolute;left:50%;top:50%;transform:translate(-50%,-64%);margin:0;font-size:clamp(190px,44vw,560px);font-weight:800;letter-spacing:-.06em;line-height:.8;color:#0a0a0a;opacity:.085;white-space:nowrap;user-select:none;pointer-events:none}
.card{position:relative;width:100%;max-width:520px;padding:30px 30px 26px;border-radius:26px;background:rgba(255,255,255,.66);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);border:1px solid rgba(255,255,255,.78);box-shadow:0 28px 70px rgba(16,24,20,.14),0 2px 6px rgba(16,24,20,.05)}
.brand{display:inline-flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font-weight:800;font-size:17px;letter-spacing:-.02em;border-radius:10px}
.brand svg{width:34px;height:34px;flex:none}
h1{margin:26px 0 10px;font-size:clamp(28px,6.4vw,40px);line-height:1.04;letter-spacing:-.035em;font-weight:800;text-wrap:balance}
p{margin:0;font-size:16.5px;line-height:1.5;color:#3d4742;max-width:42ch}
.acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.btn{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:700;font-size:15.5px;line-height:1;padding:15px 22px;border-radius:14px;text-decoration:none;display:inline-flex;align-items:center;gap:8px;transition:transform .12s ease,background-color .15s ease}
.btn:active{transform:scale(.97)}
.b1{background:#0d8540;color:#fff}
.b1:hover{background:#0a6f35}
.b2{background:rgba(10,10,10,.07);color:#0a0a0a}
.b2:hover{background:rgba(10,10,10,.12)}
.btn:focus-visible,.brand:focus-visible{outline:3px solid #0d8540;outline-offset:3px}
.btn svg{width:17px;height:17px;flex:none}
.foot{margin-top:24px;font-size:13.5px;color:#5f6b64}
@media(max-width:520px){.card{padding:24px 22px 22px;border-radius:22px}.btn{flex:1 1 100%;justify-content:center}.num{transform:translate(-50%,-92%)}}
@media(prefers-reduced-motion:reduce){.btn{transition:none}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.card{background:rgba(255,255,255,.93)}}
</style>
</head>
<body>
<div class="pg">
  <p class="num" aria-hidden="true"><?= $code ?></p>
  <main class="card">
    <a class="brand" href="<?= $e($base) ?>" aria-label="ChocoMarket, ir al inicio">
      <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0d8540"/><path d="M22.2 11.5A7.6 7.6 0 1 0 22.2 20.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>
      ChocoMarket
    </a>
    <h1><?= $e($title) ?></h1>
    <p><?= $e($text) ?></p>
    <div class="acts">
<?php if ($retry): ?>
      <button class="btn b1" type="button" onclick="location.reload()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>Reintentar</button>
      <a class="btn b2" href="<?= $e($base) ?>">Ir al inicio</a>
<?php else: ?>
      <a class="btn b1" href="<?= $e($base) ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>Ir al inicio</a>
      <button class="btn b2" type="button" id="bk" hidden onclick="history.back()">Volver atrás</button>
<?php endif; ?>
    </div>
    <div class="foot">Código <?= $code ?> · ChocoMarket, clasificados para toda Colombia.</div>
  </main>
</div>
<script>
(function(){var b=document.getElementById('bk');if(b&&history.length>1&&document.referrer&&document.referrer.indexOf(location.origin)===0)b.hidden=false})();
</script>
</body>
</html>
