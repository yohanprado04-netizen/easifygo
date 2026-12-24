<?php
declare(strict_types=1);
/* Limpieza diaria. SOLO por consola. En cPanel > "Tareas Cron" (una vez al día):
 *     /usr/local/bin/php /home/TU_USUARIO/public_html/bin/cron_limpieza.php
 *
 *  - Verificaciones pendientes por más de 7 días: se rechazan y SE BORRAN las fotos de la cédula.
 *  - Códigos de recuperación vencidos, intentos de acceso viejos y notificaciones entregadas de +60 días.
 *  - Rota el log de errores (storage/logs/php-errors.log o LOG_DIR) cuando pasa de 5 MB. */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Solo por consola.'); }
require dirname(__DIR__) . '/lib.php';

$why = 'La solicitud venció sin revisión y tus fotos se eliminaron. Puedes enviarla de nuevo';
$n = 0;
foreach (rows("SELECT * FROM verification_requests WHERE status = 'pend' AND created_at < ?", [gmdate('Y-m-d H:i:s', time() - 7 * 86400)]) as $r) {
  q("UPDATE verification_requests SET status = 'rej', reason = ?, doc_path = NULL, selfie_path = NULL, reviewed_at = ? WHERE id = ?", [$why, now(), $r['id']]);
  q("UPDATE users SET vf = 'rej', vf_why = ? WHERE id = ?", [$why, $r['user_id']]);
  rm_file('vf', $r['doc_path']); rm_file('vf', $r['selfie_path']);
  notify((int)$r['user_id'], 'Verificación vencida', $why, ['tab' => 'profile']);
  $n++;
}
q('DELETE FROM password_resets WHERE expires_at < ?', [now()]);
q('DELETE FROM login_attempts WHERE created_at < ?', [gmdate('Y-m-d H:i:s', time() - 86400)]);
// Limpia contadores de frecuencia en archivo (storage/rate) y señales SSE (storage/sse) sin actividad en las últimas 24 h.
if (is_dir(STORAGE . '/rate')) {
  $cut = time() - 86400;
  foreach (glob(STORAGE . '/rate/*.rl') ?: [] as $rf) if (@filemtime($rf) < $cut) @unlink($rf);
}
if (is_dir(STORAGE . '/sse')) {
  $cut = time() - 86400;
  foreach (glob(STORAGE . '/sse/*.sig') ?: [] as $sf) if (@filemtime($sf) < $cut) @unlink($sf);
}
q('DELETE FROM notifications WHERE delivered = 1 AND created_at < ?', [gmdate('Y-m-d H:i:s', time() - 60 * 86400)]);
try { q('DELETE FROM user_sessions WHERE last_seen_at < ?', [gmdate('Y-m-d H:i:s', time() - SESSION_MAX)]); } catch (Throwable) {}
// Rotación del log de errores: si pasa de 5 MB se archiva y se conservan las 3 últimas copias.
$log = LOG_DIR . '/php-errors.log';
if (is_file($log) && filesize($log) > 5 * 1024 * 1024) {
  @unlink($log . '.3');
  foreach ([2, 1] as $i) if (is_file($log . '.' . $i)) @rename($log . '.' . $i, $log . '.' . ($i + 1));
  @rename($log, $log . '.1');
}

/* R6: limpieza periódica de miniaturas (uploads/mini y carpeta legado storage/mini):
 *  1) Elimina cualquier miniatura huérfana cuya foto original en uploads/listing ya no exista.
 *  2) Elimina miniaturas en storage/mini de +30 días (las activas se sirven desde uploads/mini directo por Apache).
 *  3) Si uploads/mini supera 500 MB, poda las miniaturas más antiguas (+45 días) que se regeneran solas si alguien vuelve a abrirlas. */
$miniClean = 0;
if (is_dir(STORAGE . '/mini')) {
  $cutLegacy = time() - 30 * 86400;
  foreach (glob(STORAGE . '/mini/*.jpg') ?: [] as $lf) {
    if (@filemtime($lf) < $cutLegacy && @unlink($lf)) $miniClean++;
  }
}
$miniDir = UPLOADS . '/mini';
if (is_dir($miniDir)) {
  $files = [];
  $totBytes = 0;
  $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($miniDir, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
  foreach ($it as $fi) {
    if ($fi->isDir()) {
      @rmdir($fi->getPathname());   // limpia subcarpetas que hayan quedado vacías
      continue;
    }
    $path = $fi->getPathname();
    $rel = ltrim(str_replace('\\', '/', substr($path, strlen($miniDir))), '/');
    $baseNoExt = preg_replace('/\.jpg$/i', '', $rel) ?? $rel;
    $hasOrig = is_file(UPLOADS . '/listing/' . $baseNoExt . '.jpg')
            || is_file(UPLOADS . '/listing/' . $baseNoExt . '.jpeg')
            || is_file(UPLOADS . '/listing/' . $baseNoExt . '.png')
            || is_file(UPLOADS . '/listing/' . $baseNoExt . '.webp');
    if (!$hasOrig) {
      if (@unlink($path)) $miniClean++;
      continue;
    }
    $sz = (int)@$fi->getSize();
    $totBytes += $sz;
    $files[] = [$path, (int)@$fi->getMTime(), $sz];
  }
  $maxBytes = 500 * 1024 * 1024;
  if ($totBytes > $maxBytes) {
    usort($files, fn($a, $b) => $a[1] <=> $b[1]);
    $cutOld = time() - 45 * 86400;
    foreach ($files as [$p, $mt, $sz]) {
      if ($totBytes <= $maxBytes && $mt >= $cutOld) break;
      if (@unlink($p)) { $totBytes -= $sz; $miniClean++; }
    }
  }
}
echo date('Y-m-d H:i') . " · verificaciones vencidas: $n · miniaturas limpiadas: $miniClean\n";