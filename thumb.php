<?php
declare(strict_types=1);
/* Easify Go · thumb.php — generador bajo demanda de miniaturas (R6).
 * Las tarjetas piden uploads/mini/<carpeta>/<foto>.jpg:
 *   - Si ya existe en disco, Apache / LiteSpeed / Cloudflare la entrega directo sin abrir PHP.
 *   - Si aún no existe, .htaccess redirige internamente a thumb.php?f=<ruta> (también mantiene compatibilidad con URLs antiguas thumb.php?f=...). */
const LADO = 640;
$f = is_string($_GET['f'] ?? null) ? $_GET['f'] : '';
if (!preg_match('#^(?:[A-Za-z0-9_-]+/)?[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$#D', $f)) { http_response_code(404); exit; }
$src = __DIR__ . '/uploads/listing/' . $f;
if (!is_file($src)) { http_response_code(404); exit; }

$sub = preg_replace('/\.(?:jpe?g|png|webp)$/i', '.jpg', $f) ?? ($f . '.jpg');
$dst = __DIR__ . '/uploads/mini/' . $sub;

if (!is_file($dst)) {
  // Si existía en la carpeta legado storage/mini/<sha1>.jpg, se promueve sin recomprimir.
  $legacy = __DIR__ . '/storage/mini/' . sha1($f) . '.jpg';
  if (is_file($legacy)) {
    if (!is_dir(dirname($dst))) @mkdir(dirname($dst), 0755, true);
    if (!@rename($legacy, $dst)) @copy($legacy, $dst);
  } elseif (function_exists('imagecreatefromstring')) {
    $im = @imagecreatefromstring((string)file_get_contents($src));
    if ($im) {
      $w = imagesx($im); $h = imagesy($im); $s = min(1, LADO / max($w, $h));
      $nw = max(1, (int)round($w * $s)); $nh = max(1, (int)round($h * $s));
      $out = imagecreatetruecolor($nw, $nh);
      imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255));
      imagecopyresampled($out, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
      imageinterlace($out, true);
      if (!is_dir(dirname($dst))) @mkdir(dirname($dst), 0755, true);
      $tmp = $dst . '.' . bin2hex(random_bytes(4));
      if (@imagejpeg($out, $tmp, 78)) @rename($tmp, $dst);
      imagedestroy($im);
      imagedestroy($out);
    }
  }
}

// Sin GD o sin permiso de escritura: se entrega la foto original.
if (!is_file($dst)) {
  $base = rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
  header('Location: ' . $base . 'uploads/listing/' . $f, true, 302);
  exit;
}
header('Content-Type: image/jpeg');
header('Content-Length: ' . filesize($dst));
header('Cache-Control: public, max-age=31536000, immutable');
readfile($dst);
