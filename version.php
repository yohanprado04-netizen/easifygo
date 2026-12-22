<?php
declare(strict_types=1);
/* Easify Go · version.php — la versión que está publicada en el servidor.
 * El número se calcula solo: cambia cada vez que se suben al servidor archivos nuevos de la app
 * (app.js, db.js, store.js, style.css, sw.js, index.php, seo.php). No hay que editarlo a mano.
 * Opcional: escribe en novedades.txt una frase corta y saldrá en el aviso de "versión nueva".
 * La app la consulta en /version.php y la compara con la versión con la que se abrió. */
function eg_version(): array {
  $sig = ''; $t = 0;
  foreach (['app.js', 'db.js', 'store.js', 'fase0.js', 'fase1.js', 'style.css', 'sw.js', 'index.php', 'seo.php'] as $f) {
    $p = __DIR__ . '/' . $f;
    if (!is_file($p)) continue;
    $m = (int)filemtime($p);
    $sig .= $f . ':' . filesize($p) . ':' . $m . ';';
    if ($m > $t) $t = $m;
  }
  $notas = '';
  $n = __DIR__ . '/novedades.txt';
  if (is_file($n)) $notas = trim(mb_substr((string)file_get_contents($n), 0, 200));
  return ['v' => substr(sha1($sig), 0, 10), 'fecha' => gmdate('c', $t), 'notas' => $notas];
}
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
  header('Content-Type: application/json; charset=UTF-8');
  header('Cache-Control: no-store, max-age=0');
  header_remove('X-Powered-By');
  echo json_encode(eg_version(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}