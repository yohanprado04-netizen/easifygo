<?php
declare(strict_types=1);
defined('CM_API') or exit;
/* Easify Go · handlers_5.php — Fase 0: registro de empresas y negocios, verificación (nivel 2) y permisos de pago.
 *
 *   biz.flags          {}                          (público) mi tipo de negocio y eventos con pago habilitado
 *   biz.mine           {}                          mis datos de empresa/negocio y mi permiso de pago
 *   biz.requestVerify  { cert } | { cedula, selfie }  pedir el nivel «Verificado»
 *   biz.adminList      {}                          (admin) datos, archivos, repetidos e historial de cada negocio
 *   biz.verifyDecide   { id, ok, reason }          (admin) aprobar o rechazar el nivel «Verificado»
 *   biz.setPay         { id, on }                  (admin) interruptor «Pagos en línea» de un negocio
 *   biz.setEventPay    { id, on }                  (admin) «Habilitar pago» de un evento
 *   biz.eventInfo      { id }                      (admin) historial del permiso de un evento
 * Las fotos y documentos van a storage/vf/<id de usuario>: la carpeta privada de verificación que ya existía.
 */

const BIZ_CATEGORIES = [
  'rapidas' => 'Comidas rápidas', 'restaurante' => 'Restaurante', 'bebidas' => 'Bebidas y granizados',
  'panaderia' => 'Panadería y galletas', 'mercado' => 'Tienda y mercado', 'ropa' => 'Ropa y accesorios',
  'belleza' => 'Belleza y cuidado', 'tecnologia' => 'Tecnología', 'hogar' => 'Ferretería, muebles y hogar',
  'telecom' => 'Internet, TV y telecomunicaciones', 'educacion' => 'Colegio, academia o cursos',
  'salud' => 'Salud, bienestar o gimnasio', 'finanzas' => 'Cooperativa, créditos o seguros',
  'turismo' => 'Hotel, turismo o transporte', 'servicios' => 'Servicios profesionales y técnicos', 'otro' => 'Otro',
];
const BIZ_DELIVERY_MODES = ['courier', 'own', 'pickup'];
const BIZ_PDF_MAX = 5 * 1024 * 1024;

/* ------------------------------------------------------------ esquema (aplicado con php bin/migrar.php: 022 a 037) */
function ensure_fase0_schema(): void {}
/** Respaldo único si aún no se ejecutó migrations/037_empresas_modulos.sql en un entorno local. */
function ensure_biz_modules_cols(): void {
  static $done = false;
  if ($done) return;
  $done = true;
  foreach ([
    "ALTER TABLE business_profiles ADD COLUMN has_catalog TINYINT(1) NOT NULL DEFAULT 1 AFTER link",
    "ALTER TABLE business_profiles ADD COLUMN has_billing TINYINT(1) NOT NULL DEFAULT 0 AFTER has_catalog",
    "ALTER TABLE business_profiles ADD COLUMN has_quotes TINYINT(1) NOT NULL DEFAULT 0 AFTER has_billing",
    "ALTER TABLE business_profiles ADD COLUMN delivery_mode ENUM('courier','own','pickup') NOT NULL DEFAULT 'courier' AFTER has_quotes",
  ] as $sql) {
    try { q($sql); } catch (Throwable) {}
  }
}

/* ------------------------------------------------------------ validación */
/** Dígito de verificación de un NIT (algoritmo de la DIAN). */
function nit_dv(string $num): int {
  $w = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]; $sum = 0;
  foreach (array_reverse(str_split($num)) as $i => $d) $sum += (int)$d * $w[$i];
  $r = $sum % 11;
  return $r > 1 ? 11 - $r : $r;
}
function biz_files_of(int $uid): array {
  $o = [];
  foreach (rows('SELECT kind, path FROM business_files WHERE user_id = ? ORDER BY id', [$uid]) as $f) $o[$f['kind']][] = $f['path'];
  return $o;
}
/** Valida los datos de una empresa o negocio. $uid > 0: se aceptan los archivos que ya estaban guardados. */
function biz_input(array $in, int $uid = 0): array {
  $b = is_array($in['biz'] ?? null) ? $in['biz'] : null;
  if (!$b) jerr('Completa los datos de tu empresa o negocio. Si no ves los campos, recarga la página.');
  $kind = s($b, 'kind', 10);
  if (!in_array($kind, ['empresa', 'negocio'], true)) jerr('Elige si es Empresa o Negocio');
  $emp = $kind === 'empresa';

  $nit = preg_replace('/[\s.]/', '', s($b, 'nit', 30)) ?? '';
  if ($emp && $nit === '') jerr('Escribe el NIT con su dígito de verificación');
  if ($nit !== '') {
    if (!preg_match('/^(\d{6,10})-(\d)$/', $nit, $m)) jerr('NIT no válido. Escríbelo con el dígito de verificación: 900123456-8');
    if (nit_dv($m[1]) !== (int)$m[2]) jerr('El dígito de verificación no corresponde a ese NIT. Revísalo.');
  }
  // E2: módulos elegidos por la empresa (si viene de un cliente anterior sin flags, por defecto activa catálogo)
  $sentMods = array_key_exists('hasCatalog', $b) || array_key_exists('hasBilling', $b) || array_key_exists('hasQuotes', $b);
  $hasCatalog = $sentMods ? (empty($b['hasCatalog']) ? 0 : 1) : 1;
  $hasBilling = !empty($b['hasBilling']) ? 1 : 0;
  $hasQuotes  = !empty($b['hasQuotes']) ? 1 : 0;
  if (!$hasCatalog && !$hasBilling && !$hasQuotes) jerr('Elige al menos una opción de lo que ofrece tu empresa (catálogo, pago de facturas o servicios)');
  $dMode = s($b, 'deliveryMode', 10);
  if (!in_array($dMode, BIZ_DELIVERY_MODES, true)) $dMode = 'courier';

  $d = [
    'kind'          => $kind,
    'razon'         => s($b, 'razon', 120),
    'nit'           => $nit ?: null,
    'rep_name'      => $emp ? s($b, 'repName', 60) : '',
    'rep_doc'       => $emp ? (preg_replace('/[\s.]/', '', s($b, 'repDoc', 20)) ?? '') : '',
    'owner_name'    => $emp ? '' : s($b, 'ownerName', 60),
    'category'      => s($b, 'category', 20),
    'barrio'        => s($b, 'barrio', 80),
    'address'       => s($b, 'address', 160),
    'delivery_only' => empty($b['deliveryOnly']) ? 0 : 1,
    'whatsapp'      => s($b, 'whatsapp', 30),
    'link'          => s($b, 'link', 200),
    'has_catalog'   => $hasCatalog,
    'has_billing'   => $hasBilling,
    'has_quotes'    => $hasQuotes,
    'delivery_mode' => $dMode,
  ];
  if ($emp) {
    if (mb_strlen($d['razon']) < 3) jerr('Escribe la razón social');
    if (mb_strlen($d['rep_name']) < 3) jerr('Escribe el nombre del representante legal');
    if (!preg_match('/^\d{5,12}$/', $d['rep_doc'])) jerr('Escribe la cédula del representante legal (solo números)');
  } elseif (mb_strlen($d['owner_name']) < 3) jerr('Escribe el nombre del dueño, como sale en la cédula');
  if (!isset(BIZ_CATEGORIES[$d['category']])) jerr('Elige la categoría del negocio');
  if (mb_strlen($d['barrio']) < 2) jerr('Escribe el barrio');
  if (!$d['delivery_only'] && mb_strlen($d['address']) < 4) jerr('Escribe la dirección o una referencia del local, o marca «Sin atención al público en local»');
  if (strlen(digits($d['whatsapp'])) < 7) jerr('Escribe el WhatsApp o teléfono de contacto');
  if ($d['link'] !== '') {
    if (!preg_match('#^https?://#i', $d['link'])) $d['link'] = 'https://' . $d['link'];
    if (!filter_var($d['link'], FILTER_VALIDATE_URL) || !preg_match('#^https?://[^/\s]+\.[^/\s]+#i', $d['link'])) jerr('El enlace no es válido');
  }
  if (empty($b['consent'])) jerr('Autoriza el tratamiento de tus datos para continuar');

  $photos = array_values(array_filter(is_array($b['photos'] ?? null) ? $b['photos'] : [], 'is_string'));
  if (count($photos) > 3) jerr('Máximo 3 fotos del negocio');
  // E3: en el registro inicial ($uid === 0) las fotos del local son opcionales para no frenar la creación de la cuenta; se pueden subir luego en Mi perfil.
  $d['files'] = $photos ? ['foto' => $photos] : [];
  if (is_string($b['sheet'] ?? null) && $b['sheet'] !== '') $d['files']['hoja'] = [$b['sheet']];
  if (!$emp && is_string($b['reg'] ?? null) && $b['reg'] !== '') $d['files']['registro'] = [$b['reg']];   // matrícula mercantil o RUT, si la tiene
  return $d;
}

/* ------------------------------------------------------------ guardar */
/** Guarda un documento privado: imagen (se re-codifica) o PDF (por multipart/form-data '@up:fN' o dataURL). */
function biz_store(string $dataUrl, int $uid, bool $pdfOk): string {
  $bin = null;
  if (str_starts_with($dataUrl, '@up:')) {
    $peek = read_multipart_bytes($dataUrl, max((int)MAX_IMAGE_BYTES, BIZ_PDF_MAX), 'El archivo es muy pesado (máx. 5 MB)');
    if (!str_starts_with($peek, '%PDF-')) return save_image($dataUrl, 'vf', (string)$uid);
    $bin = $peek;
  } elseif (!str_starts_with($dataUrl, 'data:application/pdf;base64,')) {
    return save_image($dataUrl, 'vf', (string)$uid);
  } else {
    $bin = base64_decode(substr($dataUrl, 28), true);
  }
  if (!$pdfOk) jerr('Aquí solo se admiten fotos');
  if ($bin === false || !str_starts_with($bin, '%PDF-')) jerr('El PDF está dañado o no es un PDF');
  if (strlen($bin) > BIZ_PDF_MAX) jerr('El PDF es muy pesado (máx. 5 MB)');
  ensure_dirs();
  [$base] = bucket('vf'); $dir = $base . '/' . $uid;
  if (!is_dir($dir) && !@mkdir($dir, 0755, true)) jerr('No se pudo guardar el archivo', 500);
  $rel = $uid . '/' . bin2hex(random_bytes(10)) . '.pdf';
  if (file_put_contents($base . '/' . $rel, $bin) === false) jerr('No se pudo guardar el archivo', 500);
  $GLOBALS['CM_NEW'][] = ['vf', $rel];
  return $rel;
}
/** Borra archivos del negocio. Los PDF se borran aquí porque rm_file solo trata imágenes. */
function biz_rm(array $paths): void {
  [$base] = bucket('vf');
  foreach ($paths as $p) {
    if (preg_match('#^\d+/[a-f0-9]{20}\.pdf$#', (string)$p)) { if (is_file("$base/$p")) @unlink("$base/$p"); }
    else rm_file('vf', (string)$p);
  }
}
/** Borra los registros de archivos de esos tipos y devuelve sus rutas, para borrarlas del disco al final. */
function biz_drop_files(int $uid, array $kinds): array {
  $p = array_merge([$uid], $kinds);
  $old = array_column(rows('SELECT path FROM business_files WHERE user_id = ? AND kind IN (' . in_list($kinds) . ')', $p), 'path');
  q('DELETE FROM business_files WHERE user_id = ? AND kind IN (' . in_list($kinds) . ')', $p);
  return $old;
}
function biz_add_files(int $uid, string $kind, array $list): array {
  $old = biz_drop_files($uid, [$kind]);
  foreach ($list as $data) q('INSERT INTO business_files (user_id, kind, path) VALUES (?,?,?)', [$uid, $kind, biz_store($data, $uid, $kind === 'registro' || $kind === 'certificado')]);
  return $old;
}
/** ¿Lo que llega en identidad/ubicación es distinto a lo guardado? (cambiar solo los módulos no devuelve la cuenta a revisión) */
function biz_changed(int $uid, array $d): bool {
  $r = row('SELECT * FROM business_profiles WHERE user_id = ?', [$uid]);
  if (!$r || array_filter($d['files'])) return true;
  foreach (['kind', 'razon', 'nit', 'rep_name', 'rep_doc', 'owner_name', 'category', 'barrio', 'address', 'delivery_only', 'whatsapp', 'link'] as $k)
    if ((string)($r[$k] ?? '') !== (string)$d[$k]) return true;
  return false;
}
/** Guarda (o borra, si $d es null) los datos del negocio. Devuelve las rutas que ya se pueden borrar del disco. */
function biz_apply(int $uid, ?array $d): array {
  $cur = row('SELECT * FROM business_profiles WHERE user_id = ?', [$uid]);
  if ($d === null) {
    if (!$cur) return [];
    $old = array_column(rows('SELECT path FROM business_files WHERE user_id = ?', [$uid]), 'path');
    q('DELETE FROM business_files WHERE user_id = ?', [$uid]);
    q('DELETE FROM business_profiles WHERE user_id = ?', [$uid]);
    q("UPDATE users SET biz_kind = NULL, vf = IF(? = 'ok', 'none', vf) WHERE id = ?", [(string)$cur['v2'], $uid]);
    return $old;
  }
  $cols = ['kind', 'razon', 'nit', 'rep_name', 'rep_doc', 'owner_name', 'category', 'barrio', 'address', 'delivery_only', 'whatsapp', 'link', 'has_catalog', 'has_billing', 'has_quotes', 'delivery_mode'];
  $vals = array_map(fn($k) => $d[$k], $cols);
  $upsert = function () use ($cols, $uid, $vals): void {
    q('INSERT INTO business_profiles (user_id, ' . implode(', ', $cols) . ', consent_at) VALUES (?,' . implode(',', array_fill(0, count($cols), '?')) . ',?)
       ON DUPLICATE KEY UPDATE ' . implode(', ', array_map(fn($c) => "$c = VALUES($c)", $cols)) . ', consent_at = VALUES(consent_at)',
      array_merge([$uid], $vals, [now()]));
  };
  try {
    $upsert();
  } catch (PDOException $e) {
    if ($e->getCode() === '42S22' || str_contains($e->getMessage(), 'has_catalog')) {
      ensure_biz_modules_cols();
      $upsert();
    } else {
      throw $e;
    }
  }
  if (!empty($d['has_catalog'])) {
    try { q('REPLACE INTO dl_modes VALUES (?,?)', [$uid, $d['delivery_mode'] === 'courier' ? 1 : 0]); } catch (Throwable) {}
  }
  $old = [];
  foreach ($d['files'] as $kind => $list) if ($list) $old = array_merge($old, biz_add_files($uid, $kind, $list));
  if ($d['kind'] !== 'negocio') $old = array_merge($old, biz_drop_files($uid, ['registro']));
  // Si cambió quién es el negocio, el «Verificado» anterior ya no respalda estos datos.
  if ($cur && array_filter(['kind', 'razon', 'nit', 'rep_name', 'rep_doc', 'owner_name'], fn($k) => (string)$cur[$k] !== (string)$d[$k])) {
    $old = array_merge($old, biz_drop_files($uid, ['certificado', 'cedula', 'selfie']));
    q("UPDATE business_profiles SET v2 = 'none', v2_why = NULL WHERE user_id = ?", [$uid]);
    q("UPDATE users SET vf = 'none', vf_why = NULL WHERE id = ?", [$uid]);
  }
  q('UPDATE users SET biz_kind = ? WHERE id = ?', [$d['kind'], $uid]);
  return $old;
}

/* ------------------------------------------------------------ permisos de pago */
/** Enciende o apaga el permiso y deja quién y cuándo. $type: 'user' (negocio) | 'listing' (evento). */
function pay_set(string $type, int $id, bool $on, ?array $by, string $note = ''): bool {
  $table = $type === 'user' ? 'users' : 'listings';
  $st = q("UPDATE $table SET pay_on = ? WHERE id = ? AND pay_on <> ?", [$on ? 1 : 0, $id, $on ? 1 : 0]);
  if (!$st->rowCount()) return false;
  q('INSERT INTO payment_grants (target_type, target_id, enabled, by_id, by_name, note, created_at) VALUES (?,?,?,?,?,?,?)',
    [$type, $id, $on ? 1 : 0, $by['id'] ?? null, $by['name'] ?? 'Sistema', $note ?: null, now()]);
  return true;
}
/** Un evento editado, rechazado o movido de sección pierde el permiso: se vuelve a decidir al revisarlo. */
function pay_sync_listing(int $id): void {
  $r = row('SELECT * FROM listings WHERE id = ?', [$id]);
  if ($r && !empty($r['pay_on']) && ($r['status'] !== 'ok' || listing_sec_of($r) !== 'evt'))
    pay_set('listing', $id, false, me(), 'El evento cambió y volvió a revisión');
}
function pay_history(string $type, int $id): array {
  return array_map(fn($h) => ['on' => (bool)$h['enabled'], 'by' => (string)$h['by_name'], 'note' => (string)$h['note'], 'ts' => ms($h['created_at'])],
    rows('SELECT * FROM payment_grants WHERE target_type = ? AND target_id = ? ORDER BY id DESC LIMIT 30', [$type, $id]));
}

/* ------------------------------------------------------------ lectura */
function biz_modules_of(?array $r): array {
  if (!$r) return ['hasCatalog' => true, 'hasBilling' => false, 'hasQuotes' => false, 'deliveryMode' => 'courier'];
  return [
    'hasCatalog'   => array_key_exists('has_catalog', $r) ? (bool)$r['has_catalog'] : true,
    'hasBilling'   => !empty($r['has_billing']),
    'hasQuotes'    => !empty($r['has_quotes']),
    'deliveryMode' => in_array((string)($r['delivery_mode'] ?? ''), BIZ_DELIVERY_MODES, true) ? (string)$r['delivery_mode'] : 'courier',
  ];
}
function biz_view(array $r, array $files): array {
  $fs = [];
  foreach ($files as $kind => $list) foreach ($list as $p) $fs[] = ['kind' => $kind, 'url' => img_url('vf', $p), 'pdf' => str_ends_with($p, '.pdf')];
  return [
    'kind' => $r['kind'], 'razon' => $r['razon'], 'nit' => $r['nit'] ?? '', 'repName' => $r['rep_name'], 'repDoc' => $r['rep_doc'],
    'ownerName' => $r['owner_name'], 'category' => $r['category'], 'categoryName' => BIZ_CATEGORIES[$r['category']] ?? $r['category'],
    'barrio' => $r['barrio'], 'address' => $r['address'], 'deliveryOnly' => (bool)$r['delivery_only'], 'whatsapp' => $r['whatsapp'],
    'link' => $r['link'], 'v2' => $r['v2'], 'v2Why' => $r['v2_why'] ?? '', 'files' => $fs,
  ] + biz_modules_of($r);
}
/** Lo que la pantalla necesita saber al cargar: mi tipo de negocio, mis módulos activos, permiso de pago y eventos con pago habilitado. */
function h_biz_flags(array $in) {
  $u = me();
  $meFlags = null;
  if ($u) {
    $bp = ($u['acc_type'] ?? '') === 'empresa' ? row('SELECT * FROM business_profiles WHERE user_id = ?', [$u['id']]) : null;
    $meFlags = ['kind' => (string)($u['biz_kind'] ?? ($bp['kind'] ?? '')), 'pay' => !empty($u['pay_on']) && acc_ok($u)] + biz_modules_of($bp);
  }
  return [
    'me'     => $meFlags,
    'events' => array_map('intval', array_column(rows("SELECT id FROM listings WHERE pay_on = 1 AND status = 'ok' ORDER BY id DESC LIMIT 500"), 'id')),
  ];
}
function h_biz_mine(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  $r = row('SELECT * FROM business_profiles WHERE user_id = ?', [$id]);
  return ['profile' => $r ? biz_view($r, biz_files_of($id)) : null, 'pay' => !empty($u['pay_on']) && acc_ok($u)];
}
/** E3: actualiza en vivo los módulos activos de la empresa (catálogo, pago de facturas, servicios, modo de entrega)
 *  y opcionalmente sube fotos del local desde Mi perfil sin devolver la cuenta aprobada a estado pendiente. */
function h_biz_saveModules(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  if (($u['acc_type'] ?? '') !== 'empresa') jerr('Solo disponible para cuentas de empresa o negocio', 403);
  $r = row('SELECT * FROM business_profiles WHERE user_id = ?', [$id]);
  if (!$r) jerr('Primero completa los datos básicos de tu empresa o negocio');
  rate_limit('bizm|' . $id, 20, 60);
  $cat = !empty($in['hasCatalog']) ? 1 : 0;
  $bil = !empty($in['hasBilling']) ? 1 : 0;
  $quo = !empty($in['hasQuotes']) ? 1 : 0;
  if (!$cat && !$bil && !$quo) jerr('Activa al menos una opción (catálogo, pago de facturas o servicios)');
  $dm = s($in, 'deliveryMode', 10);
  if (!in_array($dm, BIZ_DELIVERY_MODES, true)) $dm = (string)($r['delivery_mode'] ?? 'courier');
  if (!in_array($dm, BIZ_DELIVERY_MODES, true)) $dm = 'courier';

  $upd = fn() => q('UPDATE business_profiles SET has_catalog = ?, has_billing = ?, has_quotes = ?, delivery_mode = ? WHERE user_id = ?', [$cat, $bil, $quo, $dm, $id]);
  try {
    $upd();
  } catch (PDOException $e) {
    if ($e->getCode() === '42S22' || str_contains($e->getMessage(), 'has_catalog')) {
      ensure_biz_modules_cols();
      $upd();
    } else {
      throw $e;
    }
  }
  if ($cat) {
    try { q('REPLACE INTO dl_modes VALUES (?,?)', [$id, $dm === 'courier' ? 1 : 0]); } catch (Throwable) {}
  }
  $photos = array_values(array_filter(is_array($in['photos'] ?? null) ? $in['photos'] : [], 'is_string'));
  if ($photos) {
    if (count($photos) > 3) jerr('Máximo 3 fotos del negocio');
    $old = biz_add_files($id, 'foto', $photos);
    biz_rm($old);
  }
  return h_biz_mine([]);
}
/** Nivel 2: empresa envía su certificado de Cámara de Comercio o RUT; negocio, cédula (frente) y selfie. */
function h_biz_requestVerify(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  $r = row('SELECT * FROM business_profiles WHERE user_id = ?', [$id]);
  if (!$r) jerr('Primero completa los datos de tu empresa o negocio');
  if (!acc_ok($u)) jerr('Primero un administrador debe aprobar tu cuenta', 403);
  if ($r['v2'] === 'pend') jerr('Tu verificación ya está en revisión');
  if ($u['vf'] === 'ok') jerr('Tu negocio ya está verificado');
  rate_limit('biz2|' . $id, 5, 60);
  $need = $r['kind'] === 'empresa' ? ['certificado' => 'cert'] : ['cedula' => 'cedula', 'selfie' => 'selfie'];
  foreach ($need as $k) if (!is_string($in[$k] ?? null) || $in[$k] === '') jerr($r['kind'] === 'empresa' ? 'Sube el certificado de Cámara de Comercio o el RUT' : 'Sube la foto de la cédula y la selfie');
  if (empty($in['consent'])) jerr('Autoriza el tratamiento de tus datos para continuar');
  db()->beginTransaction();
  $old = [];
  foreach ($need as $kind => $k) $old = array_merge($old, biz_add_files($id, $kind, [$in[$k]]));
  q("UPDATE business_profiles SET v2 = 'pend', v2_why = NULL, consent_at = ? WHERE user_id = ?", [now(), $id]);
  db()->commit();
  biz_rm($old);
  notify_admins('Negocio por verificar', $u['name'] . ' envió sus documentos', ['tab' => 'admin']);
  return h_biz_mine([]);
}
function h_biz_verifyDecide(array $in) {
  $a = need_admin(); $id = (int)($in['id'] ?? 0); $ok = !empty($in['ok']); $why = s($in, 'reason', 255);
  if (!$ok && $why === '') jerr('Escribe el motivo del rechazo');
  $u = row('SELECT * FROM users WHERE id = ?', [$id]);
  if (!$u || !val("SELECT 1 FROM business_profiles WHERE user_id = ? AND v2 = 'pend'", [$id])) jerr('No hay una verificación pendiente', 404);
  if ($ok && !acc_ok($u)) jerr('Primero aprueba la cuenta');
  db()->beginTransaction();
  q('UPDATE business_profiles SET v2 = ?, v2_why = ?, v2_by = ?, v2_at = ? WHERE user_id = ?', [$ok ? 'ok' : 'rej', $ok ? null : $why, $a['id'], now(), $id]);
  if ($ok) q("UPDATE users SET vf = 'ok', vf_why = NULL WHERE id = ?", [$id]);
  $old = biz_drop_files($id, ['certificado', 'cedula', 'selfie']);   // ya se revisaron: no se conservan
  db()->commit();
  biz_rm($old);
  notify($id, $ok ? '¡Negocio verificado!' : 'Verificación no aprobada', $ok ? 'Tus anuncios ahora muestran la insignia de verificado.' : $why, ['tab' => 'profile']);
  log_act($ok ? 'vf' : 'vfr', ($ok ? 'Verificó a ' : 'Rechazó la verificación de ') . $u['name']);
  return true;
}
function h_biz_adminList(array $in) {
  need_admin();
  $us = rows("SELECT * FROM users WHERE role <> 'admin' AND acc_type = 'empresa'");
  $profiles = []; foreach (rows('SELECT * FROM business_profiles') as $r) $profiles[(int)$r['user_id']] = $r;
  // teléfonos, NIT y cédulas de todas las cuentas, para avisar de repetidos
  $seen = ['tel' => [], 'nit' => [], 'doc' => []];
  $add = function (string $k, string $v, array $u) use (&$seen) { if ($v !== '') $seen[$k][$v][(int)$u['id']] = $u['name']; };
  foreach (rows('SELECT id, name, tel, nit FROM users') as $u) {
    $add('tel', substr(digits((string)$u['tel']), -10), $u);
    $add('nit', explode('-', (string)$u['nit'])[0], $u);
    if ($p = $profiles[(int)$u['id']] ?? null) { $add('tel', substr(digits($p['whatsapp']), -10), $u); $add('doc', $p['rep_doc'], $u); }
  }
  $out = [];
  foreach ($us as $u) {
    $id = (int)$u['id']; $p = $profiles[$id] ?? null;
    $keys = ['NIT' => ['nit', explode('-', (string)$u['nit'])[0]]];
    if ($p) $keys += ['WhatsApp' => ['tel', substr(digits($p['whatsapp']), -10)], 'Cédula del representante' => ['doc', $p['rep_doc']]];
    if ($u['tel']) $keys['Celular de la cuenta'] = ['tel', substr(digits((string)$u['tel']), -10)];
    $dupes = [];
    foreach ($keys as $label => [$k, $v]) {
      $others = $seen[$k][$v] ?? []; unset($others[$id]);
      if ($others) $dupes[] = $label . ' también en: ' . implode(', ', array_slice($others, 0, 3));
    }
    $out[$id] = ['profile' => $p ? biz_view($p, biz_files_of($id)) : null, 'dupes' => $dupes, 'pay' => !empty($u['pay_on']), 'history' => pay_history('user', $id)];
  }
  return (object)$out;
}
function h_biz_setPay(array $in) {
  $a = need_admin(); $id = (int)($in['id'] ?? 0); $on = !empty($in['on']);
  $u = row('SELECT * FROM users WHERE id = ?', [$id]);
  if (!$u || $u['role'] === 'admin' || $u['acc_type'] !== 'empresa') jerr('El pago solo se habilita a empresas y negocios', 400);
  if ($on && (!acc_ok($u) || $u['blocked'])) jerr('La cuenta debe estar aprobada y sin bloqueo', 400);
  if (pay_set('user', $id, $on, $a)) {
    log_act($on ? 'aok' : 'arej', ($on ? 'Habilitó' : 'Deshabilitó') . ' los pagos en línea de ' . $u['name']);
    notify($id, $on ? 'Pagos en línea habilitados' : 'Pagos en línea deshabilitados', $on ? 'Próximamente podrás recibir pagos en línea.' : 'Un administrador desactivó esta opción.', ['tab' => 'profile']);
  }
  return ['pay' => $on, 'history' => pay_history('user', $id)];
}
function h_biz_setEventPay(array $in) {
  $a = need_admin(); $id = (int)($in['id'] ?? 0); $on = !empty($in['on']);
  $r = row('SELECT * FROM listings WHERE id = ?', [$id]);
  if (!$r || listing_sec_of($r) !== 'evt') jerr('El pago solo se habilita en eventos', 400);
  if ($on && $r['status'] !== 'ok') jerr('Primero aprueba el evento');
  if (pay_set('listing', $id, $on, $a)) log_act($on ? 'ok' : 'rej', ($on ? 'Habilitó' : 'Deshabilitó') . ' el pago del evento «' . $r['title'] . '»');
  return ['pay' => $on, 'history' => pay_history('listing', $id)];
}
function h_biz_eventInfo(array $in) {
  need_admin(); $id = (int)($in['id'] ?? 0);
  return ['pay' => (bool)val('SELECT pay_on FROM listings WHERE id = ?', [$id]), 'history' => pay_history('listing', $id)];
}
