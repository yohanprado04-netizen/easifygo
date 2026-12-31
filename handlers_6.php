<?php
declare(strict_types=1);
defined('CM_API') or exit;
/* Easify Go · Fase 1: pedidos a domicilio con pago en efectivo (esquema en migrations/026 a 033). */
function ensure_fase1_schema(): void {}
function dl_biz_ok(array $u): bool { return $u['acc_type'] === 'empresa' && acc_ok($u) && !$u['blocked'] && $u['vf'] === 'ok'; }
function dl_courier_on(int $id): bool { $r = row('SELECT courier FROM dl_modes WHERE user_id = ?', [$id]); return !$r || (bool)$r['courier']; }
function dl_cfg(int $id): array {
  $rep = dl_courier_on($id);
  $c = row('SELECT * FROM delivery_settings WHERE user_id = ?', [$id]) ?? ['active'=>$rep ? 0 : 1,'open_now'=>1,'open_time'=>$rep ? '08:00' : '00:00','close_time'=>$rep ? '20:00' : '23:59','min_order'=>0,'zones'=>'[]','off_items'=>'[]'];
  return ['courier'=>$rep, 'active'=>(bool)$c['active'], 'openNow'=>(bool)$c['open_now'], 'from'=>$c['open_time'], 'to'=>$c['close_time'], 'min'=>(int)$c['min_order'],
    'zones'=>json_decode($c['zones'], true) ?: [], 'off'=>json_decode($c['off_items'], true) ?: []];
}
function dl_open(array $c): bool {
  $n = (new DateTime('now', new DateTimeZone('America/Bogota')))->format('H:i');
  return $c['openNow'] && ($c['from'] <= $c['to'] ? $n >= $c['from'] && $n < $c['to'] : $n >= $c['from'] || $n < $c['to']);
}
/** Municipio legible donde fue creado el negocio (ej. «Medellín», «Quibdó»). */
function dl_town_of(array $u): string {
  $t = trim((string)($u['town'] ?? ''));
  if ($t !== '') return $t;
  if (!empty($u['mun_code'])) {
    $m = val('SELECT COALESCE(NULLIF(municipio, \'\'), nom_mpio) FROM divipola WHERE cod_mpio = ?', [$u['mun_code']]);
    if (is_string($m) && trim($m) !== '') return trim($m);
  }
  return trim((string)($u['mun'] ?? ''));
}
/** Archivos de un producto: la portada primero y luego las demás fotos. */
function dl_files(int $item, ?string $cover): array {
  return array_merge($cover ? [$cover] : [], array_column(rows('SELECT file FROM catalog_photos WHERE item_id = ? ORDER BY id', [$item]), 'file'));
}
function dl_urls(int $item, ?string $cover): array { return array_map(fn($f) => img_url('listing', $f), dl_files($item, $cover)); }
function dl_products(int $id): array {
  $rs = rows('SELECT i.*, k.stock FROM catalog_items i LEFT JOIN catalog_stock k ON k.item_id = i.id WHERE i.biz_id = ? ORDER BY i.section, i.name', [$id]);
  if (!$rs) return [];
  $ids = array_map(fn($p) => (int)$p['id'], $rs);
  $phMap = [];
  foreach (rows('SELECT item_id, file FROM catalog_photos WHERE item_id IN (' . in_list($ids) . ') ORDER BY id', $ids) as $ph) {
    $phMap[(int)$ph['item_id']][] = $ph['file'];
  }
  return array_map(function ($p) use ($phMap) {
    $iid = (int)$p['id'];
    $files = array_merge($p['photo'] ? [$p['photo']] : [], $phMap[$iid] ?? []);
    $bajo = !empty($p['on_demand']);
    return [
      'id' => $iid,
      'title' => $p['name'],
      'desc' => $p['description'],
      'section' => $p['section'],
      'price' => (int)$p['price'],
      'photo' => $p['photo'] ? img_url('listing', $p['photo']) : '',
      'photos' => array_map(fn($f) => img_url('listing', $f), $files),
      'available' => (bool)$p['available'],
      'bajo' => $bajo,
      'stock' => ($bajo || $p['stock'] === null) ? null : (int)$p['stock'],
    ];
  }, $rs);
}
/* ---------- Variedad en Productos: pedir directo desde el anuncio (solo negocios sin repartidor). ---------- */
function dl_var_biz(?array $u): bool {
  try { return $u && dl_biz_ok($u) && !dl_courier_on((int)$u['id']); }
  catch (Throwable $e) { error_log('[easifygo] dl_var_biz: ' . $e->getMessage()); return false; }
}
/** El negocio dueño del anuncio, solo si el anuncio se puede pedir (Productos + Variedad, aprobado, sin repartidor). */
function dl_var_owner(array $r): ?array {
  static $cache = [];
  if ($r['category_id'] !== 'var' || listing_sec_of($r) !== 'prod' || $r['status'] !== 'ok' || $r['paused'] || $r['sold']) return null;
  $id = (int)$r['user_id'];
  if (!array_key_exists($id, $cache)) {
    $u = row('SELECT * FROM users WHERE id = ?', [$id]); $ok = dl_var_biz($u);
    try { $ok = $ok && dl_cfg($id)['active']; } catch (Throwable $e) { $ok = false; }
    $cache[$id] = $ok ? $u : null;
  }
  return $cache[$id];
}
/** Cada foto con descripción y cantidad es un producto que se puede pedir. La clave es la posición de la foto (desde 1). */
function dl_var_items(array $r): array {
  $photos = json_arr($r['photos']); $out = [];
  foreach (var_items_view($r) as $i => $x) {
    $bajo = !empty($x['b']);
    if (!isset($photos[$i]) || (!$bajo && !isset($x['q'])) || $x['d'] === '' || $x['p'] <= 0) continue;
    $url = img_url('listing', $photos[$i]); $corto = mb_substr($x['d'], 0, 60);
    $out[] = ['id'=>$i + 1, 'title'=>$corto, 'desc'=>$x['d'] === $corto ? '' : $x['d'], 'price'=>var_final($x), 'before'=>empty($x['o']) ? 0 : $x['p'], 'off'=>$x['o'] ?? 0, 'photo'=>$url, 'photos'=>[$url], 'stock'=>$bajo ? null : $x['q'], 'bajo'=>$bajo, 'file'=>$photos[$i]];
  }
  return $out;
}
function dl_var_pedir(array $r): bool {
  return dl_var_owner($r) !== null && (bool)array_filter(dl_var_items($r), fn($p) => $p['stock'] === null || $p['stock'] > 0);
}
function dl_var_menu(int $lid): ?array {
  $r = row('SELECT * FROM listings WHERE id = ?', [$lid]);
  if (!$r || !($u = dl_var_owner($r)) || !($items = dl_var_items($r))) return null;
  $c = dl_cfg((int)$u['id']);
  return ['direct'=>true, 'listing'=>$lid, 'biz'=>(int)$u['id'], 'name'=>$r['title'], 'open'=>dl_open($c), 'from'=>$c['from'], 'to'=>$c['to'], 'min'=>$c['min'], 'zones'=>[], 'items'=>$items];
}
/** Al confirmar el pedido se descuentan las unidades; si se cancela, vuelven. false = no alcanzan. */
function dl_var_stock(int $order, int $signo): bool {
  foreach (rows('SELECT * FROM order_var WHERE order_id = ?', [$order]) as $v) {
    $r = row('SELECT photos, items FROM listings WHERE id = ? FOR UPDATE', [$v['listing_id']]);
    $i = $r ? array_search($v['photo'], json_arr($r['photos']), true) : false;
    $items = $r ? items_of($r) : [];
    if ($i !== false && !empty($items[$i]['b'])) continue;   // bajo pedido: no hay unidades que descontar
    if ($i === false || !isset($items[$i]['q'])) { if ($signo < 0) return false; continue; }
    $queda = $items[$i]['q'] + $signo * (int)$v['qty'];
    if ($queda < 0) return false;
    $items[$i]['q'] = $queda;
    q('UPDATE listings SET items = ? WHERE id = ?', [json_encode($items, JSON_UNESCAPED_UNICODE), $v['listing_id']]);
  }
  return true;
}
/** «Yo lo recojo»: el pedido va como directo (sin repartidor ni domicilio) y con este texto en lugar del barrio. */
const DL_RECOGE = 'Recoge en el negocio';
function dl_loc_tables(): void {
  static $done = false; if ($done) return; $done = true;
  try { db()->query('SELECT 1 FROM biz_locations LIMIT 1'); db()->query('SELECT 1 FROM order_live_locs LIMIT 1'); return; } catch (PDOException $e) { if ($e->getCode() !== '42S02') throw $e; }
  db()->exec('CREATE TABLE IF NOT EXISTS biz_locations (biz_id BIGINT UNSIGNED NOT NULL PRIMARY KEY, lat DECIMAL(9,6) NULL, lng DECIMAL(9,6) NULL, live_lat DECIMAL(9,6) NULL, live_lng DECIMAL(9,6) NULL, live_at BIGINT UNSIGNED NOT NULL DEFAULT 0)');
  db()->exec("CREATE TABLE IF NOT EXISTS order_live_locs (order_id INT UNSIGNED NOT NULL PRIMARY KEY, actor VARCHAR(12) NOT NULL DEFAULT 'courier', lat DECIMAL(9,6) NOT NULL, lng DECIMAL(9,6) NOT NULL, updated_at BIGINT UNSIGNED NOT NULL DEFAULT 0)");
}
function dl_valid_coord($lat, $lng): bool {
  if (!is_numeric($lat) || !is_numeric($lng)) return false;
  $la = (float)$lat; $ln = (float)$lng;
  return abs($la) <= 90 && abs($ln) <= 180 && ($la != 0.0 || $ln != 0.0);
}
function dl_biz_loc_save(int $biz, float $lat, float $lng, bool $live = true, bool $savePin = false): void {
  dl_loc_tables();
  $la = round($lat, 6); $ln = round($lng, 6); $ts = time();
  if ($live && $savePin) {
    q('INSERT INTO biz_locations (biz_id, lat, lng, live_lat, live_lng, live_at) VALUES (?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE lat = VALUES(lat), lng = VALUES(lng), live_lat = VALUES(live_lat), live_lng = VALUES(live_lng), live_at = VALUES(live_at)',
      [$biz, $la, $ln, $la, $ln, $ts]);
  } elseif ($live) {
    q('INSERT INTO biz_locations (biz_id, lat, lng, live_lat, live_lng, live_at) VALUES (?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE lat = COALESCE(lat, VALUES(lat)), lng = COALESCE(lng, VALUES(lng)), live_lat = VALUES(live_lat), live_lng = VALUES(live_lng), live_at = VALUES(live_at)',
      [$biz, $la, $ln, $la, $ln, $ts]);
  } elseif ($savePin) {
    q('INSERT INTO biz_locations (biz_id, lat, lng) VALUES (?,?,?)
       ON DUPLICATE KEY UPDATE lat = VALUES(lat), lng = VALUES(lng)',
      [$biz, $la, $ln]);
  }
}
function dl_biz_loc(int $biz): array {
  dl_loc_tables();
  $u = row("SELECT u.name, u.mun, u.mun_code, u.barrio u_barrio, u.tel u_tel,
                   bp.address, bp.barrio bp_barrio, bp.whatsapp, bp.delivery_only,
                   COALESCE(NULLIF(d.municipio, ''), NULLIF(u.mun, ''), d.nom_mpio) town_name,
                   COALESCE(d.departamento, '') dep_name, d.latitud d_lat, d.longitud d_lng,
                   bl.lat, bl.lng, bl.live_lat, bl.live_lng, bl.live_at
            FROM users u
            LEFT JOIN business_profiles bp ON bp.user_id = u.id
            LEFT JOIN divipola d ON d.cod_mpio = u.mun_code
            LEFT JOIN biz_locations bl ON bl.biz_id = u.id
            WHERE u.id = ?", [$biz]);
  if (!$u) return ['biz'=>$biz, 'name'=>'Negocio', 'at'=>'', 'town'=>'', 'phone'=>'', 'lat'=>null, 'lng'=>null, 'hasCoords'=>false, 'live'=>false, 'liveAt'=>0, 'townLat'=>5.692, 'townLng'=>-76.658, 'mapUrl'=>'https://www.google.com/maps'];
  $now = time();
  $isLive = $u['live_lat'] !== null && $u['live_lng'] !== null && ((int)$u['live_at'] >= $now - 2700);
  $lat = $isLive ? (float)$u['live_lat'] : ($u['lat'] !== null ? (float)$u['lat'] : null);
  $lng = $isLive ? (float)$u['live_lng'] : ($u['lng'] !== null ? (float)$u['lng'] : null);
  $barrio = trim((string)(($u['bp_barrio'] ?? '') ?: ($u['u_barrio'] ?? '')));
  $addr = trim((string)($u['address'] ?? ''));
  $at = implode(', ', array_filter([$addr, $barrio]));
  $town = implode(', ', array_filter([trim((string)($u['town_name'] ?? '')), trim((string)($u['dep_name'] ?? ''))]));
  $tLat = is_numeric($u['d_lat'] ?? null) ? (float)$u['d_lat'] : 5.692;
  $tLng = is_numeric($u['d_lng'] ?? null) ? (float)$u['d_lng'] : -76.658;
  $mapUrl = ($lat !== null && $lng !== null)
    ? ('https://www.google.com/maps/dir/?api=1&destination=' . round($lat, 6) . ',' . round($lng, 6))
    : ('https://www.google.com/maps/search/?api=1&query=' . rawurlencode(implode(', ', array_filter([$u['name'] ?? '', $at, $town, 'Colombia']))));
  return [
    'biz' => $biz,
    'name' => (string)($u['name'] ?? 'Negocio'),
    'at' => $at,
    'barrio' => $barrio,
    'address' => $addr,
    'town' => $town,
    'phone' => trim((string)(($u['whatsapp'] ?? '') ?: ($u['u_tel'] ?? ''))),
    'lat' => $lat,
    'lng' => $lng,
    'hasCoords' => $lat !== null && $lng !== null,
    'savedLat' => $u['lat'] !== null ? (float)$u['lat'] : null,
    'savedLng' => $u['lng'] !== null ? (float)$u['lng'] : null,
    'live' => $isLive,
    'liveAt' => $isLive ? (int)$u['live_at'] : 0,
    'townLat' => $tLat,
    'townLng' => $tLng,
    'mapUrl' => $mapUrl,
  ];
}
function dl_peer_loc(int $orderId): ?array {
  dl_loc_tables();
  $r = row('SELECT actor, lat, lng, updated_at FROM order_live_locs WHERE order_id = ?', [$orderId]);
  if (!$r || (int)$r['updated_at'] < time() - 2700) return null;
  return ['actor' => (string)$r['actor'], 'lat' => (float)$r['lat'], 'lng' => (float)$r['lng'], 'liveAt' => (int)$r['updated_at']];
}
/** El negocio actualiza su ubicación fija o transmite su GPS en tiempo real para repartidores y clientes que recogen. */
function h_dl_bizLoc(array $in) {
  $u = need_active();
  if (!dl_biz_ok($u)) jerr('Solo para negocios verificados', 403);
  if (!dl_valid_coord($in['lat'] ?? null, $in['lng'] ?? null)) jerr('Ubicación GPS no válida');
  $bid = (int)$u['id'];
  $live = !array_key_exists('live', $in) || !empty($in['live']);
  $save = !empty($in['save']);
  dl_biz_loc_save($bid, (float)$in['lat'], (float)$in['lng'], $live, $save);
  if ($live && function_exists('chat_bump')) {
    $targets = [];
    foreach (rows("SELECT o.buyer_id, o.barrio, oc.courier_id FROM orders o LEFT JOIN order_courier oc ON oc.order_id = o.id WHERE o.biz_id = ? AND o.status IN ('listo','asignado')", [$bid]) as $ao) {
      if ($ao['barrio'] === DL_RECOGE) $targets[] = (int)$ao['buyer_id'];
      if (!empty($ao['courier_id'])) $targets[] = (int)$ao['courier_id'];
    }
    if ($targets) chat_bump(...array_values(array_unique($targets)));
  }
  return dl_biz_loc($bid);
}
/** Consulta y sincroniza en tiempo real la ubicación del pedido (entre negocio, repartidor y cliente). */
function h_dl_orderLoc(array $in) {
  $u = need_user(); $me = (int)$u['id']; $id = (int)($in['id'] ?? 0);
  dl_loc_tables();
  $o = row('SELECT o.*, oc.courier_id FROM orders o LEFT JOIN order_courier oc ON oc.order_id = o.id WHERE o.id = ?', [$id]);
  if (!$o) jerr('Pedido no encontrado', 404);
  $isBiz = (int)$o['biz_id'] === $me;
  $isCourier = !empty($o['courier_id']) && (int)$o['courier_id'] === $me && in_array($o['status'], ['asignado', 'recogido', 'en camino'], true);
  $isPickupBuyer = (int)$o['buyer_id'] === $me && $o['barrio'] === DL_RECOGE && in_array($o['status'], ['listo', 'entregado'], true);
  $isDeliveryBuyer = (int)$o['buyer_id'] === $me && $o['barrio'] !== DL_RECOGE && in_array($o['status'], ['asignado', 'recogido', 'en camino'], true);
  if (!$isBiz && !$isCourier && !$isPickupBuyer && !$isDeliveryBuyer) jerr('No autorizado', 403);

  if (dl_valid_coord($in['myLat'] ?? null, $in['myLng'] ?? null)) {
    $mla = round((float)$in['myLat'], 6); $mln = round((float)$in['myLng'], 6);
    if ($isBiz) {
      dl_biz_loc_save($me, $mla, $mln, true, false);
    } elseif ($isCourier || $isPickupBuyer) {
      $act = $isCourier ? 'courier' : 'buyer';
      q('INSERT INTO order_live_locs (order_id, actor, lat, lng, updated_at) VALUES (?,?,?,?,?)
         ON DUPLICATE KEY UPDATE actor = VALUES(actor), lat = VALUES(lat), lng = VALUES(lng), updated_at = VALUES(updated_at)',
        [$id, $act, $mla, $mln, time()]);
    }
  }

  return dl_day_info($id) + [
    'id' => $id,
    'status' => (string)$o['status'],
    'pickup' => $o['barrio'] === DL_RECOGE,
    'bizLoc' => ($isBiz || $isCourier || $isPickupBuyer) ? dl_biz_loc((int)$o['biz_id']) : null,
    'peerLoc' => dl_peer_loc($id),
    'clientLoc' => ($isBiz || $isCourier || $isDeliveryBuyer) && $o['lat'] !== null && $o['lng'] !== null
      ? ['lat' => (float)$o['lat'], 'lng' => (float)$o['lng'], 'barrio' => (string)$o['barrio'], 'ref' => (string)$o['ref']]
      : null,
  ];
}
function dl_local(int $biz): array {
  $p = row('SELECT address, barrio, delivery_only FROM business_profiles WHERE user_id = ?', [$biz]);
  return ['ok'=>!$p || !$p['delivery_only'], 'at'=>$p ? implode(', ', array_filter([$p['address'], $p['barrio']])) : ''];
}
/* ---------- Pago por transferencia: se paga DESPUÉS de que el negocio confirma; él revisa su banco antes de dar el pago por recibido. ---------- */
const DL_PAY_MIN = 20;   // minutos para enviar el comprobante
function dl_pay_tables(): void {
  static $done = false; if ($done) return; $done = true;
  try { db()->query('SELECT 1 FROM order_transfer LIMIT 1'); db()->query('SELECT 1 FROM biz_payinfo LIMIT 1'); return; } catch (PDOException $e) { if ($e->getCode() !== '42S02') throw $e; }
  db()->exec("CREATE TABLE IF NOT EXISTS biz_payinfo (biz_id INT UNSIGNED NOT NULL PRIMARY KEY, holder VARCHAR(80) NOT NULL, llave VARCHAR(80) NOT NULL DEFAULT '', nequi VARCHAR(20) NOT NULL DEFAULT '', bancolombia VARCHAR(40) NOT NULL DEFAULT '')");
  db()->exec("CREATE TABLE IF NOT EXISTS order_transfer (order_id INT UNSIGNED NOT NULL PRIMARY KEY, state VARCHAR(10) NOT NULL DEFAULT 'espera', proof VARCHAR(255) NULL, deadline BIGINT NULL)");
}
function dl_payinfo(int $biz): ?array { dl_pay_tables(); return row('SELECT holder, llave, nequi, bancolombia FROM biz_payinfo WHERE biz_id = ?', [$biz]) ?: null; }
function dl_transfer(int $order): ?array { dl_pay_tables(); return row('SELECT * FROM order_transfer WHERE order_id = ?', [$order]) ?: null; }
function dl_money(int $n): string { return '$' . number_format($n, 0, ',', '.'); }
function h_dl_payInfo(array $in) {
  $u = need_active();
  if (!dl_biz_ok($u)) jerr('Solo los negocios verificados pueden recibir transferencias', 403);
  return dl_payinfo((int)$u['id']) ?? ['holder'=>'', 'llave'=>'', 'nequi'=>'', 'bancolombia'=>''];
}
function h_dl_paySave(array $in) {
  $u = need_active();
  if (!dl_biz_ok($u)) jerr('Solo los negocios verificados pueden recibir transferencias', 403);
  dl_pay_tables();
  if (!empty($in['off'])) { q('DELETE FROM biz_payinfo WHERE biz_id = ?', [$u['id']]); return true; }
  $holder = s($in, 'holder', 80); $llave = s($in, 'llave', 80);
  $nequi = preg_replace('/[\s.-]+/', '', s($in, 'nequi', 30)); $banco = preg_replace('/[\s.-]+/', '', s($in, 'bancolombia', 40));
  if (mb_strlen($holder) < 3) jerr('Escribe el nombre del titular');
  if ($llave === '' && $nequi === '' && $banco === '') jerr('Llena al menos uno: llave, Nequi o Bancolombia');
  if ($nequi !== '' && !preg_match('/^3\d{9}$/', $nequi)) jerr('El número Nequi debe tener 10 dígitos y empezar por 3');
  if ($banco !== '' && !preg_match('/^\d{9,16}$/', $banco)) jerr('La cuenta Bancolombia debe tener solo números (9 a 16)');
  rate_limit('payinfo|' . $u['id'], 10, 60);
  q('REPLACE INTO biz_payinfo (biz_id, holder, llave, nequi, bancolombia) VALUES (?,?,?,?,?)', [$u['id'], $holder, $llave, $nequi, $banco]);
  notify((int)$u['id'], 'Cambiaron tus datos de transferencia', 'Si no fuiste tú, cambia tu contraseña y revisa los datos.', ['tab'=>'profile', 'dl'=>1]);
  return true;
}
/** Devuelve las unidades apartadas al confirmar (se usa al cancelar un pedido ya confirmado). */
function dl_restock(int $id, bool $direct): void {
  foreach (rows('SELECT item_id, qty FROM order_stock WHERE order_id = ?', [$id]) as $x) q('UPDATE catalog_stock SET stock = stock + ? WHERE item_id = ?', [$x['qty'], $x['item_id']]);
  if ($direct) dl_var_stock($id, 1);
}
/** Sin cron: los plazos vencidos se revisan cuando el cliente o el negocio abren sus pedidos. */
/** Numeración de pedidos: empieza en 1 cada día (hora de Colombia) para cada negocio. */
function dl_day_info(int $id): array {
  $r = row('SELECT COUNT(*) n, DATE(MAX(x.created_at) - INTERVAL 5 HOUR) d FROM orders o JOIN orders x ON x.id = ? AND o.biz_id = x.biz_id
            AND DATE(o.created_at - INTERVAL 5 HOUR) = DATE(x.created_at - INTERVAL 5 HOUR) AND o.id <= x.id', [$id]);
  return ['num'=>(int)($r['n'] ?? 0) ?: $id, 'day'=>(string)($r['d'] ?? '')];
}
/** Para avisos y chat: «3 (27/12)», así no se confunde con el 3 de otro día. */
function dl_num(int $id): string { $x = dl_day_info($id); return $x['num'] . ($x['day'] ? ' (' . date('d/m', strtotime($x['day'])) . ')' : ''); }
function dl_pay_expire(int $me): void {
  dl_pay_tables();
  $os = rows("SELECT o.id, o.buyer_id, o.biz_id FROM orders o JOIN order_transfer t ON t.order_id = o.id WHERE (o.buyer_id = ? OR o.biz_id = ?) AND o.status = 'aceptado' AND t.state = 'espera' AND t.deadline < ?", [$me, $me, time()]);
  foreach ($os as $o) {
    $id = (int)$o['id'];
    $direct = (bool)val('SELECT 1 FROM order_direct WHERE order_id = ?', [$id]);
    db()->beginTransaction();
    $t = row("SELECT order_id FROM order_transfer WHERE order_id = ? AND state = 'espera' AND deadline < ? FOR UPDATE", [$id, time()]);
    if (!$t || !q("UPDATE orders SET status = 'cancelado', reason = 'No se envió el comprobante a tiempo' WHERE id = ? AND status = 'aceptado'", [$id])->rowCount()) { db()->rollBack(); continue; }
    dl_restock($id, $direct);
    q('INSERT INTO order_history VALUES (?,?,?,?)', [$id, 'cancelado', $o['buyer_id'], now()]);
    db()->commit();
    dl_chat((int)$o['biz_id'], (int)$o['buyer_id'], "Pedido #" . dl_num($id) . " CANCELADO: no se envió el comprobante a tiempo. Si ya habías pagado, escríbenos por aquí.");
    foreach ([$o['buyer_id'], $o['biz_id']] as $to) notify((int)$to, "Pedido #" . dl_num($id) . " cancelado", 'No se envió el comprobante a tiempo', ['tab'=>'profile', 'dl'=>$id]);
  }
}
/** El cliente envía (o cambia) la captura de su transferencia. */
function h_dl_payProof(array $in) {
  $u = need_active(); $id = (int)($in['id'] ?? 0); $me = (int)$u['id'];
  dl_pay_expire($me);
  $o = row("SELECT o.* FROM orders o JOIN order_transfer t ON t.order_id = o.id WHERE o.id = ? AND o.buyer_id = ? AND o.status = 'aceptado' AND t.state <> 'pagado'", [$id, $me]);
  if (!$o) jerr('El pedido ya cambió. Actualiza la lista.', 409);
  rate_limit('proof|' . $me, 10, 60);
  $rel = dl_proof_store((string)($in['proof'] ?? ''), $id);
  $old = (string)val('SELECT proof FROM order_transfer WHERE order_id = ?', [$id]);
  if (!q("UPDATE order_transfer SET state = 'enviado', proof = ?, deadline = NULL WHERE order_id = ? AND state <> 'pagado'", [$rel, $id])->rowCount()) { @unlink(STORAGE . '/pay/' . $rel); jerr('El pedido ya cambió', 409); }
  if ($old !== '' && $old !== $rel) @unlink(STORAGE . '/pay/' . $old);
  dl_chat($me, (int)$o['biz_id'], "Pedido #" . dl_num($id) . ": ya pagué. Envié el comprobante; revísalo en Pedidos.");
  notify((int)$o['biz_id'], "Pedido #" . dl_num($id) . ": el cliente dice que ya pagó", 'Antes de confirmar, verifica en tu banco o Nequi que la plata llegó.', ['tab'=>'profile', 'dl'=>$id]);
  return true;
}
/** El negocio confirma que la plata llegó, o avisa que no. */
function h_dl_payCheck(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0); $ok = !empty($in['ok']); dl_pay_tables();
  $o = row("SELECT o.* FROM orders o JOIN order_transfer t ON t.order_id = o.id WHERE o.id = ? AND o.biz_id = ? AND o.status = 'aceptado' AND t.state = 'enviado'", [$id, $u['id']]);
  if (!$o) jerr('El pedido ya cambió. Actualiza la lista.', 409);
  $why = s($in, 'reason', 80);
  if (!$ok && $why === '') jerr('Escribe el motivo para que el cliente lo sepa');
  $done = $ok ? q("UPDATE order_transfer SET state = 'pagado', deadline = NULL WHERE order_id = ? AND state = 'enviado'", [$id])
              : q("UPDATE order_transfer SET state = 'espera', deadline = ? WHERE order_id = ? AND state = 'enviado'", [time() + DL_PAY_MIN * 60, $id]);
  if (!$done->rowCount()) jerr('El pedido ya cambió', 409);
  $txt = $ok ? 'Recibimos tu pago. ¡Gracias!' : 'Pago no aceptado. Motivo: ' . $why . '. Reenvía en ' . DL_PAY_MIN . ' min o se cancela.';
  dl_chat((int)$u['id'], (int)$o['buyer_id'], "Pedido #" . dl_num($id) . ": $txt");
  notify((int)$o['buyer_id'], "Pedido #" . dl_num($id) . ": " . ($ok ? 'pago recibido' : 'pago no aceptado'), $txt, ['tab'=>'profile', 'dl'=>$id]);
  return true;
}
/** La captura se guarda grande (hasta 2600 px) para que se puedan leer el valor, la fecha y la referencia. Se re-codifica para quitar metadatos. */
function dl_proof_store(string $v, int $order): string {
  $max = (int)MAX_IMAGE_BYTES; $msg = 'La imagen es muy pesada (máx. ' . (int)($max / 1048576) . ' MB)';
  if (str_starts_with($v, '@up:')) $bin = read_multipart_bytes($v, $max, $msg);
  elseif (preg_match('#^data:image/(?:jpeg|png|webp);base64,(.+)$#s', $v, $m)) $bin = (string)base64_decode($m[1], true);
  else jerr('Adjunta la captura del comprobante (JPG, PNG o WEBP)');
  if ($bin === '' || strlen($bin) > $max) jerr($msg);
  $info = @getimagesizefromstring($bin);
  if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) jerr('El archivo no es una imagen');
  [$w, $h] = $info;
  if ($w < 200 || $h < 200) jerr('La imagen es muy pequeña: sube la captura completa');
  if ($w * $h > 40_000_000) jerr('Dimensiones de imagen no permitidas');
  $im = @imagecreatefromstring($bin); if (!$im) jerr('No se pudo procesar la imagen');
  if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
    $ex = @exif_read_data('data://image/jpeg;base64,' . base64_encode($bin));
    $deg = [3 => 180, 6 => 270, 8 => 90][(int)($ex['Orientation'] ?? 1)] ?? 0;
    if ($deg && ($rot = imagerotate($im, $deg, 0))) $im = $rot;
  }
  $w = imagesx($im); $h = imagesy($im); $k = min(1, 2600 / max($w, $h));
  $nw = max(1, (int)round($w * $k)); $nh = max(1, (int)round($h * $k));
  $bg = imagecreatetruecolor($nw, $nh); imagefill($bg, 0, 0, imagecolorallocate($bg, 255, 255, 255));
  imagecopyresampled($bg, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
  $dir = STORAGE . '/pay/' . $order;
  if (!is_dir($dir) && !@mkdir($dir, 0750, true)) jerr('No se pudo guardar el comprobante', 500);
  $rel = $order . '/' . bin2hex(random_bytes(10)) . '.jpg';
  if (!imagejpeg($bg, STORAGE . '/pay/' . $rel, 94)) jerr('No se pudo guardar el comprobante', 500);
  return $rel;
}
function dl_proof_url(int $order, ?string $rel): string {
  return $rel ? (PHP_SAPI === 'cli' ? '' : app_base()) . 'api.php?a=payproof&o=' . $order . '&v=' . substr(basename($rel), 0, 8) : '';
}
/** GET api.php?a=payproof&o=ID — solo el cliente, el negocio del pedido o un administrador. */
function serve_pay_proof(): never {
  $u = me();
  if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
  if (!$u) { http_response_code(401); exit; }
  $id = (int)($_GET['o'] ?? 0);
  try { $o = row('SELECT o.buyer_id, o.biz_id, t.proof FROM orders o JOIN order_transfer t ON t.order_id = o.id WHERE o.id = ?', [$id]); } catch (PDOException) { $o = null; }
  if (!$o) { http_response_code(404); exit; }
  if ($u['role'] !== 'admin' && (int)$o['buyer_id'] !== (int)$u['id'] && (int)$o['biz_id'] !== (int)$u['id']) { http_response_code(403); exit; }
  $f = STORAGE . '/pay/' . $o['proof'];
  if (!preg_match('#^\d+/[a-f0-9]{20}\.jpg$#', (string)$o['proof']) || !is_file($f)) { http_response_code(404); exit; }
  header('Content-Type: image/jpeg'); header('X-Content-Type-Options: nosniff'); header('Cache-Control: private, max-age=3600'); header('Content-Length: ' . filesize($f));
  readfile($f); exit;
}

function h_dl_menu(array $in) {
  if (!empty($in['listing'])) return dl_var_menu((int)$in['listing']);
  $u = row('SELECT u.*, COALESCE(NULLIF(d.municipio, \'\'), NULLIF(u.mun, \'\'), d.nom_mpio) town FROM users u LEFT JOIN divipola d ON d.cod_mpio = u.mun_code WHERE u.id = ?', [(int)($in['biz'] ?? 0)]);
  if (!$u || !dl_biz_ok($u)) return null;
  $c = dl_cfg((int)$u['id']);
  if (!$c['active']) return null;
  $local = dl_local((int)$u['id']);
  return ['payInfo'=>dl_payinfo((int)$u['id']), 'transfer'=>(bool)dl_payinfo((int)$u['id']), 'pickup'=>$c['courier'] && $local['ok'], 'pickupAt'=>$local['at'], 'direct'=>!$c['courier'], 'biz'=>(int)$u['id'], 'name'=>$u['name'], 'town'=>dl_town_of($u), 'open'=>dl_open($c), 'from'=>$c['from'], 'to'=>$c['to'], 'min'=>$c['min'],
    'zones'=>dl_zonas_hora($c['zones'] ?: dl_base((string)($u['mun_code'] ?? '')), (string)($u['mun_code'] ?? '')),
    'turno'=>($u['mun_code'] ?? '') === '27001' ? (dl_es_dia() ? 'día' : 'noche') : '',
    'items'=>array_values(array_filter(dl_products((int)$u['id']), fn($p) => $p['available']))];
}
/** Inicio: últimos productos disponibles de los negocios que reciben pedidos. */
function h_dl_feed(array $in) {
  $out = []; $ok = [];
  foreach (rows('SELECT i.*, k.stock FROM catalog_items i JOIN delivery_settings s ON s.user_id = i.biz_id LEFT JOIN catalog_stock k ON k.item_id = i.id WHERE s.active = 1 AND i.available = 1 ORDER BY i.id DESC LIMIT 60') as $p) {
    $id = (int)$p['biz_id'];
    if (!array_key_exists($id, $ok)) {
      $b = row('SELECT u.*, COALESCE(NULLIF(d.municipio, \'\'), NULLIF(u.mun, \'\'), d.nom_mpio) town FROM users u LEFT JOIN divipola d ON d.cod_mpio = u.mun_code WHERE u.id = ?', [$id]);
      $ok[$id] = $b && dl_biz_ok($b) ? ['name' => $b['name'], 'town' => dl_town_of($b)] : null;
    }
    if ($ok[$id] === null) continue;
    $bajo = !empty($p['on_demand']);
    if (!$bajo && $p['stock'] !== null && (int)$p['stock'] <= 0) continue;
    $out[] = ['biz'=>$id, 'shop'=>$ok[$id]['name'], 'town'=>$ok[$id]['town'], 'title'=>$p['name'], 'price'=>(int)$p['price'], 'bajo'=>$bajo,
      'photo'=>$p['photo'] ? img_url('listing', $p['photo']) : '', 'photos'=>dl_urls((int)$p['id'], $p['photo'])];
    if (count($out) >= 12) break;
  }
  return $out;
}
/** Sección «Negocios»: empresas y negocios verificados (con catálogo, pago de facturas o servicios), primero los de mi municipio,
 *  con palabras clave ocultas de su catálogo y giro (kw), módulos activos y su ciudad de origen (town). */
function h_dl_shops(array $in) {
  $u = me(); $out = [];
  $fetch = fn(bool $withMods) => rows(
    "SELECT u.*, COALESCE(NULLIF(d.municipio, ''), NULLIF(u.mun, ''), d.nom_mpio) town, COALESCE(d.departamento, '') dep"
    . ($withMods
        ? ", bp.kind bp_kind, bp.category bp_cat, bp.barrio bp_barrio, bp.has_catalog, bp.has_billing, bp.has_quotes, bp.delivery_mode"
        : ", NULL bp_kind, NULL bp_cat, NULL bp_barrio, 1 has_catalog, 0 has_billing, 0 has_quotes, 'courier' delivery_mode")
    . " FROM users u LEFT JOIN divipola d ON d.cod_mpio = u.mun_code"
    . ($withMods ? " LEFT JOIN business_profiles bp ON bp.user_id = u.id" : "")
    . " WHERE u.acc_type = 'empresa'
        ORDER BY (u.mun_code = ?) DESC, u.name",
    [$u['mun_code'] ?? '']
  );
  try {
    $bs = $fetch(true);
  } catch (PDOException $e) {
    if ($e->getCode() === '42S22' && function_exists('ensure_biz_modules_cols')) {
      ensure_biz_modules_cols();
      try { $bs = $fetch(true); } catch (Throwable) { $bs = $fetch(false); }
    } else {
      $bs = $fetch(false);
    }
  }
  if (!$bs) return [];
  $valid = [];
  foreach ($bs as $b) if (dl_biz_ok($b)) $valid[(int)$b['id']] = $b;
  if (!$valid) return [];

  $bids = array_keys($valid);
  $kwMap = []; $cntMap = [];
  foreach (rows('SELECT biz_id, name, section, description FROM catalog_items WHERE biz_id IN (' . in_list($bids) . ') AND available = 1', $bids) as $ci) {
    $bid = (int)$ci['biz_id'];
    $cntMap[$bid] = ($cntMap[$bid] ?? 0) + 1;
    $kwMap[$bid][] = trim($ci['name'] . ' ' . $ci['section'] . ' ' . $ci['description']);
  }
  foreach (rows("SELECT user_id, title, description FROM listings WHERE status = 'ok' AND paused = 0 AND sold = 0 AND user_id IN (" . in_list($bids) . ')', $bids) as $l)
    $kwMap[(int)$l['user_id']][] = $l['title'] . ' ' . mb_substr((string)$l['description'], 0, 200);   // buscar también por lo publicado
  $cats = defined('BIZ_CATEGORIES') ? BIZ_CATEGORIES : [];
  foreach ($valid as $bid => $b) {
    $cnt = $cntMap[$bid] ?? 0;
    $hasCat = array_key_exists('has_catalog', $b) && $b['has_catalog'] !== null ? ((bool)$b['has_catalog'] || $cnt > 0) : ($cnt > 0);
    $hasBil = !empty($b['has_billing']);
    $hasQuo = !empty($b['has_quotes']);
    $catCode = (string)($b['bp_cat'] ?? '');
    $catName = $catCode !== '' ? ($cats[$catCode] ?? $catCode) : '';
    $c = $hasCat ? dl_cfg($bid) : ['active' => false];
    $mc = (string)($b['mun_code'] ?? '');
    $extraKw = array_filter([
      $catName,
      (string)($b['bp_barrio'] ?? ''),
      $hasBil ? 'facturas planes cuotas recaudo pagar mensualidad' : '',
      $hasQuo ? 'servicios citas cotizaciones agendar' : '',
    ]);
    $allKw = trim(implode(' ', array_merge($kwMap[$bid] ?? [], $extraKw)));
    $out[] = [
      'id' => $bid,
      'name' => $b['name'],
      'uname' => (string)($b['uname'] ?? ''),
      'kind' => (string)($b['biz_kind'] ?? ($b['bp_kind'] ?? 'empresa')),
      'category' => $catCode,
      'categoryName' => $catName,
      'town' => dl_town_of($b),
      'dep' => (string)($b['dep'] ?? ''),
      'mc' => $mc,
      'dc' => substr($mc, 0, 2),
      'open' => $hasCat ? ($c['active'] && dl_open($c)) : true,
      'hasCatalog' => $hasCat,
      'hasBilling' => $hasBil,
      'hasQuotes' => $hasQuo,
      'photo' => $b['avatar'] ? img_url('avatar', $b['avatar']) : '',
      'count' => $cnt,
      'kw' => $allKw,
    ];
  }
  return $out;
}
/** Catálogo y módulos activos que se muestran en el perfil público de la empresa o negocio. */
function h_dl_profile(array $in) {
  $bid = (int)($in['biz'] ?? 0);
  $u = row('SELECT u.*, COALESCE(NULLIF(d.municipio, \'\'), NULLIF(u.mun, \'\'), d.nom_mpio) town FROM users u LEFT JOIN divipola d ON d.cod_mpio = u.mun_code WHERE u.id = ?', [$bid]);
  if (!$u || !dl_biz_ok($u)) return null;
  $bp = null;
  try { $bp = row('SELECT * FROM business_profiles WHERE user_id = ?', [$bid]); } catch (Throwable) {}
  $mods = function_exists('biz_modules_of') ? biz_modules_of($bp) : ['hasCatalog' => true, 'hasBilling' => false, 'hasQuotes' => false, 'deliveryMode' => 'courier'];
  $cats = defined('BIZ_CATEGORIES') ? BIZ_CATEGORIES : [];
  $catCode = (string)($bp['category'] ?? '');
  $items = $mods['hasCatalog'] ? array_values(array_filter(dl_products($bid), fn($p) => $p['available'])) : [];
  return [
    'kind' => (string)($u['biz_kind'] ?? ($bp['kind'] ?? 'empresa')),
    'category' => $catCode,
    'categoryName' => $catCode !== '' ? ($cats[$catCode] ?? $catCode) : '',
    'direct' => !dl_courier_on($bid),
    'orders' => $mods['hasCatalog'] ? dl_cfg($bid)['active'] : false,
    'town' => dl_town_of($u),
    'items' => $items,
  ] + $mods;
}
function h_dl_role(array $in) {
  $u = need_user(); $c = dl_courier((int)$u['id']);
  return $u['role'] === 'admin' ? 'admin' : (($c['status'] ?? '') === 'ok' ? 'courier' : ($u['acc_type'] === 'empresa' ? 'biz' : 'client'));
}
function h_dl_itemSave(array $in) {
  $u = need_active(); $me = (int)$u['id']; $id = (int)($in['id'] ?? 0);
  if (!dl_biz_ok($u)) jerr('Solo los negocios verificados pueden subir catálogo', 403);
  $old = $id ? row('SELECT * FROM catalog_items WHERE id = ? AND biz_id = ?', [$id, $me]) : null;
  if ($id && !$old) jerr('Producto no encontrado', 404);
  if (!empty($in['remove']) && $old) { $files = dl_files($id, $old['photo']); q('DELETE FROM catalog_photos WHERE item_id = ?', [$id]); q('DELETE FROM catalog_items WHERE id = ?', [$id]); foreach ($files as $f) rm_file('listing', $f); return true; }
  $name = s($in, 'name', 80); $price = (int)($in['price'] ?? 0);
  if (mb_strlen($name) < 2 || $price < 100 || $price > DL_CAP) jerr('Escribe el nombre y un precio entre $100 y $150.000');
  if (!$old && (int)val('SELECT COUNT(*) FROM catalog_items WHERE biz_id = ?', [$me]) >= 100) jerr('Máximo 100 productos');
  rate_limit('catalog|' . $me, 60, 60);
  // «photos» trae, en orden, las fotos que quedan (URL) y las nuevas (data:). Sin «photos» no se tocan.
  $had = $old ? dl_files($id, $old['photo']) : []; $files = $had;
  if (isset($in['photos'])) {
    $list = array_values((array)$in['photos']);
    if (count($list) > 6) jerr('Máximo 6 fotos por producto');
    $known = []; foreach ($had as $f) $known[img_url('listing', $f)] = $f;
    $files = [];
    foreach ($list as $x) {
      $x = (string)$x;
      if (isset($known[$x])) $files[] = $known[$x];
      elseif (is_new_upload($x)) $files[] = save_image($x, 'listing', (string)$me);
    }
  }
  $bajo = !empty($in['bajo']) ? 1 : 0;
  $v = [$name, s($in, 'desc', 200), s($in, 'section', 40), $price, $files[0] ?? null, (int)!empty($in['available']), $bajo];
  $writeItem = function () use ($old, $v, $id, $me): int {
    if ($old) {
      q('UPDATE catalog_items SET name=?, description=?, section=?, price=?, photo=?, available=?, on_demand=? WHERE id=?', [...$v, $id]);
      return $id;
    }
    q('INSERT INTO catalog_items (name,description,section,price,photo,available,on_demand,biz_id) VALUES (?,?,?,?,?,?,?,?)', [...$v, $me]);
    return (int)db()->lastInsertId();
  };
  try {
    $id = $writeItem();
  } catch (PDOException $e) {
    if ($e->getCode() === '42S22' || str_contains($e->getMessage(), 'on_demand')) {
      q('ALTER TABLE catalog_items ADD COLUMN on_demand TINYINT(1) NOT NULL DEFAULT 0 AFTER available');
      $id = $writeItem();
    } else {
      throw $e;
    }
  }
  if ($bajo) {
    q('DELETE FROM catalog_stock WHERE item_id = ?', [$id]);
  } elseif (isset($in['stock'])) {
    if ((string)$in['stock'] === '') q('DELETE FROM catalog_stock WHERE item_id = ?', [$id]);
    else q('REPLACE INTO catalog_stock VALUES (?,?)', [$id, max(0, min(100000, (int)$in['stock']))]);
  }
  q('DELETE FROM catalog_photos WHERE item_id = ?', [$id]);
  foreach (array_slice($files, 1) as $f) q('INSERT INTO catalog_photos (item_id, file) VALUES (?,?)', [$id, $f]);
  foreach (array_diff($had, $files) as $f) rm_file('listing', $f);
  return true;
}
function dl_zones($list): array {
  $zones = [];
  foreach (array_slice((array)$list, 0, 80) as $z) {
    $n = s((array)$z, 'name', 80); $f = (int)($z['fee'] ?? -1);
    if ($n !== '' && $f >= 0 && $f <= 100000) $zones[] = ['name'=>$n, 'fee'=>$f];
  }
  return $zones;
}
/** Carga una sola vez los barrios de Quibdó (tarifa de NOCHE). Después el administrador los edita en el panel. */
function dl_seed_quibdo(): void {
  static $hecho = false; if ($hecho) return; $hecho = true;
  db()->exec('CREATE TABLE IF NOT EXISTS app_seeds (k VARCHAR(40) NOT NULL PRIMARY KEY)');
  if (val('SELECT 1 FROM app_seeds WHERE k = ?', ['barrios_quibdo_1'])) return;
  $lista = [
    7000 => 'Centro|Cristo Rey|César Conto|Roma|Alameda Reyes|El Silencio|Pandeyuca|Yesca Grande|Yesquita|García Gómez|Chambacú|Chamblún|Venecia',
    8000 => 'San Vicente|Valencia|San Martín|Pablo VI|Niño Jesús|Palenque|Kennedy|San José|Miraflores|Huapango|Monserrate|Subestación|Buenos Aires|Samper|Obrero|La Victoria|Santa Elena|La Unión|La Gloria|Álamos|Dos de Mayo|La Paz|Tomás Pérez|Julio Figueroa Villa|San Judas|Santa Ana|Porvenir|Santo Domingo|La Esmeralda',
    9000 => 'El Reposo 1|El Reposo 2|La Fe|Villa del Socorro|El Caraño|Paraíso|Las Américas|Los Ángeles|Cohimbra|La Virgen del Carmen|La Playita|Las Mercedes|La Aurora|Horizonte|Las Palmas|Simón Bolívar|Nicolás Medrano|Alfonso López|San Francisco de Medrano|Las Brisas|Viento Libre|El Jardín|Los Rosales',
    10000 => 'El Futuro|Mis Esfuerzos|Villa España|Obapo|Suba|Uribe Vélez|Piñal|Zona Minera|Las Margaritas|El Bosque|El Rocío|La Orquídea|Los Lirios|Las Dalias|Los Claveles',
  ];
  db()->beginTransaction();
  if (q('INSERT IGNORE INTO app_seeds (k) VALUES (?)', ['barrios_quibdo_1'])->rowCount()) {
    q('DELETE FROM delivery_mun_fees WHERE mun_code = ?', ['27001']);
    foreach ($lista as $fee => $nombres) foreach (explode('|', $nombres) as $n) q('REPLACE INTO delivery_mun_fees VALUES (?,?,?)', ['27001', $n, $fee]);
  }
  db()->commit();
}
/** En Quibdó la tarifa general es la de noche; de 6:00 a. m. a 6:00 p. m. baja $2.000. Un precio propio del negocio no se toca. */
function dl_es_dia(): bool { $h = (int)date('G'); return $h >= 6 && $h < 18; }
function dl_zonas_hora(array $zonas, string $mun): array {
  if ($mun !== '27001') return $zonas;
  $base = array_column(dl_base($mun), 'fee', 'name');
  if (!$zonas) foreach ($base as $n => $f) $zonas[] = ['name'=>(string)$n, 'fee'=>$f];
  if (!dl_es_dia()) return $zonas;
  return array_map(fn($z) => ($base[$z['name']] ?? null) === (int)$z['fee'] ? ['name'=>$z['name'], 'fee'=>max(0, (int)$z['fee'] - 2000)] : $z, $zonas);
}
function dl_base(string $mun): array { if ($mun === '27001') dl_seed_quibdo(); return array_map(fn($r) => ['name'=>$r['name'], 'fee'=>(int)$r['fee']], rows('SELECT name, fee FROM delivery_mun_fees WHERE mun_code = ? ORDER BY name', [$mun])); }
function h_dl_baseSave(array $in) {
  need_admin(); $z = dl_zones($in['zones'] ?? []); $mun = s($in, 'mun', 5);
  if (!val('SELECT 1 FROM divipola WHERE cod_mpio = ?', [$mun])) jerr('Elige el municipio');
  db()->beginTransaction(); q('DELETE FROM delivery_mun_fees WHERE mun_code = ?', [$mun]);
  foreach ($z as $x) q('REPLACE INTO delivery_mun_fees VALUES (?,?,?)', [$mun, $x['name'], $x['fee']]);
  db()->commit(); return true;
}
function h_dl_config(array $in) {
  $u = need_user();
  if ($u['role'] === 'admin' && ($m = s($in, 'mun', 5)) !== '' && !val('SELECT 1 FROM divipola WHERE cod_mpio = ?', [$m]))
    $in['mun'] = (string)val('SELECT cod_mpio FROM divipola WHERE cod_dpto = ? ORDER BY cod_mpio LIMIT 1', [substr($m, 0, 2)]);
  return ['allowed'=>dl_biz_ok($u), 'base'=>dl_base($u['role'] === 'admin' ? s($in, 'mun', 5) : (string)($u['mun_code'] ?? '')),
    'deps'=>$u['role'] === 'admin' ? rows('SELECT DISTINCT cod_dpto id, departamento name FROM divipola ORDER BY departamento') : [],
    'muns'=>$u['role'] === 'admin' ? rows('SELECT cod_mpio id, nom_mpio name FROM divipola WHERE cod_dpto = ? ORDER BY nom_mpio', [substr(s($in, 'mun', 5) ?: '27001', 0, 2)]) : [],
    'loc'=>$u['role'] === 'admin' ? null : dl_biz_loc((int)$u['id']),
    'cfg'=>dl_cfg((int)$u['id']), 'items'=>dl_products((int)$u['id'])];
}
function h_dl_save(array $in) {
  $u = need_active();
  if (!dl_biz_ok($u)) jerr('Solo los negocios verificados pueden hacer domicilios', 403);
  $zones = dl_zones($in['zones'] ?? []);
  $from = s($in, 'from', 5); $to = s($in, 'to', 5);
  foreach ([$from, $to] as $t) if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $t)) jerr('Horario no válido');
  if (isset($in['courier'])) q('REPLACE INTO dl_modes VALUES (?,?)', [$u['id'], (int)!empty($in['courier'])]);
  if (!empty($in['active']) && !$zones && !dl_base((string)($u['mun_code'] ?? '')) && dl_courier_on((int)$u['id'])) jerr('Agrega al menos un barrio con su tarifa');
  if (dl_valid_coord($in['lat'] ?? null, $in['lng'] ?? null)) dl_biz_loc_save((int)$u['id'], (float)$in['lat'], (float)$in['lng'], false, true);
  q('REPLACE INTO delivery_settings VALUES (?,?,?,?,?,?,?,?)', [$u['id'], (int)!empty($in['active']), (int)!empty($in['openNow']), $from, $to,
    max(0, min(1000000, (int)($in['min'] ?? 0))), json_encode($zones, JSON_UNESCAPED_UNICODE), json_encode(array_map('intval', (array)($in['off'] ?? [])))]);
  return h_dl_config([]);
}
function h_dl_order(array $in) {
  $u = need_active();
  if ($u['blocked']) jerr('Tu cuenta está bloqueada', 403);
  $m = h_dl_menu($in);
  if (!$m) jerr('Este negocio no recibe pedidos', 404);
  if ($m['biz'] === (int)$u['id']) jerr('No puedes pedirte a ti mismo');
  if (!$m['open']) jerr('El negocio está cerrado');
  $otro = !empty($in['otro']);   // barrio fuera de la lista: el negocio pone el precio del domicilio
  $pickup = !empty($in['pickup']);
  if ($pickup && empty($m['pickup'])) jerr('Este negocio no permite recoger el pedido');
  $direct = !empty($m['direct']) || $pickup; $otro = $otro && !$direct;
  $zone = $pickup ? ['name'=>DL_RECOGE, 'fee'=>0] : (($otro || $direct) ? ['name'=>s($in, 'barrio', 80), 'fee'=>0] : current(array_filter($m['zones'], fn($z) => $z['name'] === s($in, 'barrio', 80))));
  if (!$zone || mb_strlen($zone['name']) < 3) jerr($otro ? 'Escribe tu barrio' : 'Elige tu barrio');
  $ref = $pickup ? '' : s($in, 'ref', 160);
  if (mb_strlen($ref) < 4 && !$direct) jerr('Escribe una referencia para encontrarte');
  $sel = []; $sub = 0;
  foreach ($m['items'] as $p) {
    $n = min(20, max(0, (int)($in['qty'][$p['id']] ?? 0)));
    if ($n && $p['stock'] !== null && $n > $p['stock']) jerr('Solo quedan ' . $p['stock'] . ' de ' . $p['title']);
    if ($n) { $sel[] = [$p, $n]; $sub += $p['price'] * $n; }
  }
  if (!$sel) jerr('Agrega al menos un producto');
  if ($sub > DL_CAP) jerr('El pedido no puede pasar de $150.000 en productos');
  if ($sub < $m['min']) jerr('El pedido mínimo es $' . number_format($m['min'], 0, ',', '.'));
  foreach ($sel as &$x) if (!empty($x[0]['bajo'])) $x[0]['title'] .= ' (bajo pedido)';   // lo ven el negocio y el cliente en el pedido y el chat
  unset($x);
  $pay = $sub + $zone['fee'];   // el total sale de los precios del vendedor
  $transfer = ($in['method'] ?? '') === 'transfer';
  if ($transfer && empty($m['transfer'])) jerr('Este negocio no recibe transferencias');
  dl_pay_tables();
  rate_limit('order|' . $u['id'], 5, 60);
  $lat = !$pickup && is_numeric($in['lat'] ?? null) && abs((float)$in['lat']) <= 90 ? (float)$in['lat'] : null;
  $lng = !$pickup && is_numeric($in['lng'] ?? null) && abs((float)$in['lng']) <= 180 ? (float)$in['lng'] : null;
  db()->beginTransaction();
  q('INSERT INTO orders (buyer_id,biz_id,barrio,ref,lat,lng,subtotal,fee,pay_with,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)', [$u['id'], $m['biz'], $zone['name'], $ref, $lat, $lng, $sub, $zone['fee'], $pay, now()]);
  $id = (int)db()->lastInsertId();
  foreach ($sel as [$p, $n]) q('INSERT INTO order_items VALUES (?,?,?,?,?)', [$id, $p['id'], $p['title'], $p['price'], $n]);
  q('INSERT INTO order_history VALUES (?,?,?,?)', [$id, 'creado', $u['id'], now()]);
  if ($direct) {
    q('INSERT INTO order_direct VALUES (?)', [$id]);
    if (!empty($m['listing'])) {
      foreach ($sel as [$p, $n]) q('INSERT INTO order_var VALUES (?,?,?,?,?)', [$id, $p['id'], $m['listing'], $p['file'], $n]);
    }
  }
  if (empty($m['listing'])) {
    foreach ($sel as [$p, $n]) {
      if (empty($p['bajo']) && $p['stock'] !== null) q('INSERT INTO order_stock VALUES (?,?,?)', [$id, $p['id'], $n]);
    }
  }
  if ($otro) q('INSERT INTO order_quotes VALUES (?,?)', [$id, 'pendiente']);
  if ($transfer) q('INSERT INTO order_transfer (order_id) VALUES (?)', [$id]);
  db()->commit();
  dl_chat((int)$u['id'], $m['biz'], "Pedido #" . dl_num($id) . ": " . implode(', ', array_map(fn($x) => $x[1] . '× ' . $x[0]['title'], $sel)) . ($otro ? '. Productos: $' . number_format($sub, 0, ',', '.') . '. Falta el precio del domicilio' : ($pickup ? '. Total: $' . number_format($sub, 0, ',', '.') . '. ' . DL_RECOGE . '.' : '. Total con domicilio: $' . number_format($sub + $zone['fee'], 0, ',', '.') . '. Barrio: ' . $zone['name'] . '.')) . ($transfer ? ' Pago por transferencia.' : ''));
  notify($m['biz'], "Nuevo pedido #" . dl_num($id), $u['name'] . ' · ' . $zone['name'] . ($transfer ? ' · Transferencia' : ''), ['tab'=>'profile', 'dl'=>$id]);
  return ['id'=>$id];
}
function h_dl_list(array $in) {
  $u = need_user(); $me = (int)$u['id'];
  dl_pay_expire($me);
  $os = rows('SELECT o.*, b.name bname, c.name cname, (od.order_id IS NOT NULL) is_direct, oq.state quote_state
              FROM orders o
              JOIN users b ON b.id = o.biz_id
              JOIN users c ON c.id = o.buyer_id
              LEFT JOIN order_direct od ON od.order_id = o.id
              LEFT JOIN order_quotes oq ON oq.order_id = o.id
              WHERE o.buyer_id = ? OR o.biz_id = ? ORDER BY o.id DESC LIMIT 40', [$me, $me]);
  if (!$os) return [];
  $oids = array_map(fn($o) => (int)$o['id'], $os);
  $inO = in_list($oids);
  $itemsByOrder = [];
  foreach (rows("SELECT order_id, title, qty FROM order_items WHERE order_id IN ($inO)", $oids) as $it) {
    $itemsByOrder[(int)$it['order_id']][] = ['title' => $it['title'], 'qty' => $it['qty']];
  }
  $pays = [];
  foreach (rows("SELECT * FROM order_transfer WHERE order_id IN ($inO)", $oids) as $t) $pays[(int)$t['order_id']] = $t;
  $pago = function ($o) use ($pays, $me) {
    $t = $pays[(int)$o['id']] ?? null; if (!$t) return null;
    $ver = (int)$o['buyer_id'] === $me && $o['status'] === 'aceptado' && $t['state'] !== 'pagado';   // los datos de cobro solo se muestran cuando toca pagar
    return ['state'=>$t['state'], 'proof'=>dl_proof_url((int)$o['id'], $t['proof']), 'until'=>$t['state'] === 'espera' && $o['status'] === 'aceptado' ? (int)$t['deadline'] : 0, 'info'=>$ver ? dl_payinfo((int)$o['biz_id']) : null];
  };
  $bizLocCache = [];
  $getBizLoc = function (int $bid) use (&$bizLocCache): array {
    return $bizLocCache[$bid] ??= dl_biz_loc($bid);
  };
  return array_map(function ($o) use ($me, $pago, $itemsByOrder, $getBizLoc) {
    $oid = (int)$o['id'];
    $mine = (int)$o['buyer_id'] === $me;
    $isBiz = (int)$o['biz_id'] === $me;
    $isPickupReady = $mine && $o['barrio'] === DL_RECOGE && $o['status'] === 'listo';
    $bizActivePickup = $isBiz && in_array($o['status'], ['listo', 'asignado'], true);
    $showPeer = ($isBiz && in_array($o['status'], ['listo', 'asignado'], true)) || ($mine && in_array($o['status'], ['asignado', 'recogido', 'en camino'], true));
    return dl_day_info($oid) + [
      'id'=>$oid, 'mine'=>$mine, 'bizId'=>(int)$o['biz_id'], 'status'=>$o['status'], 'who'=>$mine ? $o['bname'] : $o['cname'],
      'barrio'=>$o['barrio'], 'ref'=>$o['ref'], 'lat'=>$o['lat'], 'lng'=>$o['lng'], 'sub'=>(int)$o['subtotal'], 'fee'=>(int)$o['fee'], 'payWith'=>(int)$o['pay_with'], 'reason'=>$o['reason'],
      'direct'=>(bool)$o['is_direct'], 'pay'=>$pago($o),
      'bizLoc'=>($isPickupReady || $bizActivePickup) ? $getBizLoc((int)$o['biz_id']) : null,
      'peerLoc'=>$showPeer ? dl_peer_loc($oid) : null,
      'quote'=>$o['status'] === 'creado' ? (string)($o['quote_state'] ?? '') : '',
      'code'=>$o['is_direct'] ? '' : ($mine
        ? (in_array($o['status'], ['asignado', 'recogido', 'en camino'], true) ? dl_codes($oid)['delivery'] : '')
        : (in_array($o['status'], ['aceptado', 'preparando', 'listo', 'asignado'], true) ? dl_codes($oid)['pickup'] : '')),
      'items'=>$itemsByOrder[$oid] ?? []
    ];
  }, $os);
}
/** Historial del negocio: pedidos confirmados, repartidor y total ganado (solo entregados, sin domicilio). */
function h_dl_history(array $in) {
  $u = need_user(); $me = (int)$u['id'];
  dl_pay_tables();
  $list = rows("SELECT o.*, c.name cname, r.name rname, t.state tstate, t.proof tproof FROM orders o JOIN users c ON c.id = o.buyer_id LEFT JOIN order_transfer t ON t.order_id = o.id LEFT JOIN order_courier oc ON oc.order_id = o.id LEFT JOIN users r ON r.id = oc.courier_id WHERE o.biz_id = ? AND o.status NOT IN ('creado', 'rechazado', 'cancelado') ORDER BY o.id DESC LIMIT 100", [$me]);
  return ['total'=>(int)val("SELECT COALESCE(SUM(subtotal), 0) FROM orders WHERE biz_id = ? AND status = 'entregado'", [$me]),
    'orders'=>array_map(fn($o) => dl_day_info((int)$o['id']) + ['id'=>(int)$o['id'], 'status'=>$o['status'], 'who'=>$o['cname'], 'barrio'=>$o['barrio'], 'ref'=>$o['ref'], 'date'=>$o['created_at'],
      'sub'=>(int)$o['subtotal'], 'fee'=>(int)$o['fee'], 'courier'=>$o['rname'], 'transfer'=>$o['tstate'] !== null, 'proof'=>dl_proof_url((int)$o['id'], $o['tproof']), 'items'=>rows('SELECT title, qty FROM order_items WHERE order_id = ?', [$o['id']])], $list)];
}
function h_dl_status(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0); $to = s($in, 'status', 12); $why = s($in, 'reason', 160);
  $o = row('SELECT * FROM orders WHERE id = ?', [$id]);
  $biz = $o && (int)$o['biz_id'] === (int)$u['id'];
  if (!$o || (!$biz && (int)$o['buyer_id'] !== (int)$u['id'])) jerr('Pedido no encontrado', 404);
  $next = $biz ? ['creado'=>['aceptado','rechazado'], 'aceptado'=>['listo','preparando','cancelado'], 'preparando'=>['listo','cancelado']] : ['creado'=>['cancelado']];
  $tr = dl_transfer($id);
  if ($tr && !$biz && $tr['state'] === 'espera') $next['aceptado'] = ['cancelado'];   // todavía no ha pagado: puede desistir
  if ($tr && $biz && $tr['state'] !== 'pagado' && in_array($to, ['preparando','listo','entregado'], true)) jerr('Primero confirma que recibiste el pago', 409);
  if ($to === 'aceptado' && val('SELECT 1 FROM order_quotes WHERE order_id = ?', [$id])) jerr('Primero envía el precio del domicilio y espera la confirmación del cliente', 409);
  $direct = (bool)val('SELECT 1 FROM order_direct WHERE order_id = ?', [$id]);
  if ($direct && $biz) $next['listo'] = ['entregado','cancelado'];
  if (!in_array($to, $next[$o['status']] ?? [], true)) jerr('El pedido ya cambió. Actualiza la lista.', 409);
  if (in_array($to, ['rechazado','cancelado'], true) && $biz && $why === '') jerr('Escribe el motivo');
  if ($biz && dl_valid_coord($in['lat'] ?? null, $in['lng'] ?? null)) {
    dl_biz_loc_save((int)$u['id'], (float)$in['lat'], (float)$in['lng'], true, false);
  }
  $pocos = [];
  db()->beginTransaction();
  if (!q('UPDATE orders SET status = ?, reason = ? WHERE id = ? AND status = ?', [$to, $why ?: null, $id, $o['status']])->rowCount()) { db()->rollBack(); jerr('El pedido ya cambió', 409); }
  foreach (rows('SELECT s.item_id, s.qty, i.name, k.stock FROM order_stock s JOIN catalog_items i ON i.id = s.item_id JOIN catalog_stock k ON k.item_id = s.item_id WHERE s.order_id = ?', [$id]) as $x) {
    if ($to === 'aceptado') {
      if (!q('UPDATE catalog_stock SET stock = stock - ? WHERE item_id = ? AND stock >= ?', [$x['qty'], $x['item_id'], $x['qty']])->rowCount()) { db()->rollBack(); jerr('No hay suficientes unidades de ' . $x['name'], 409); }
      $queda = (int)$x['stock'] - (int)$x['qty'];
      if ($queda <= 3) $pocos[] = $x['name'] . ': quedan ' . $queda;
    } elseif ($to === 'cancelado' && $o['status'] !== 'creado') q('UPDATE catalog_stock SET stock = stock + ? WHERE item_id = ?', [$x['qty'], $x['item_id']]);
  }
  if ($direct && $to === 'aceptado' && !dl_var_stock($id, -1)) { db()->rollBack(); jerr('No hay suficientes unidades en el anuncio', 409); }
  if ($direct && $to === 'cancelado' && $o['status'] !== 'creado') dl_var_stock($id, 1);
  q('INSERT INTO order_history VALUES (?,?,?,?)', [$id, $to, $u['id'], now()]);
  if ($tr && $to === 'aceptado') q('UPDATE order_transfer SET deadline = ? WHERE order_id = ?', [time() + DL_PAY_MIN * 60, $id]);
  db()->commit();
  if ($tr && $to === 'aceptado') {
    $txt = 'CONFIRMADO. Transfiere ' . dl_money((int)$o['subtotal'] + (int)$o['fee']) . ' y sube el comprobante en Pedidos antes de ' . DL_PAY_MIN . ' minutos.';
    dl_chat((int)$u['id'], (int)$o['buyer_id'], "Pedido #" . dl_num($id) . " $txt");
    notify((int)$o['buyer_id'], "Pedido #" . dl_num($id) . ": ya puedes pagar", $txt, ['tab'=>'profile', 'dl'=>$id]);
    if ($pocos) notify((int)$o['biz_id'], 'Te quedan pocas unidades', implode(' · ', $pocos), ['tab'=>'profile', 'dl'=>1]);
    return true;
  }
  if ($tr && $biz && $to === 'cancelado' && $tr['state'] !== 'espera') $why .= '. Si ya pagaste, el negocio debe devolverte el dinero';
  if ($pocos) notify((int)$o['biz_id'], 'Te quedan pocas unidades', implode(' · ', $pocos), ['tab'=>'profile', 'dl'=>1]);
  if ($to === 'listo' && !$direct) dl_notify_couriers_ready($id, 0, false);
  // Sin domiciliario (recoge en el punto o el negocio no usa repartidores): aviso claro al cliente + ubicación en tiempo real.
  if ($direct && $biz && $to === 'listo') {
    $recoge = $o['barrio'] === DL_RECOGE;
    $loc = dl_biz_loc((int)$u['id']);
    $at = $loc['at'];
    $titulo = $recoge ? 'listo para recoger' : 'listo para recibir';
    $txt = $recoge ? 'Ya puedes pasar a recogerlo en ' . $u['name'] . ($at !== '' ? " ($at)" : '') . '.'
      : 'Tu pedido en ' . $u['name'] . ' ya está listo para recibir.' . ($at !== '' ? " Punto: $at." : '');
    $chatMsg = "Pedido #" . dl_num($id) . " LISTO. $txt" . ($recoge ? ' Ubicación en tiempo real para abrir en el mapa: ' . $loc['mapUrl'] : '');
    dl_chat((int)$u['id'], (int)$o['buyer_id'], $chatMsg);
    notify((int)$o['buyer_id'], "Pedido #" . dl_num($id) . " $titulo", $recoge ? ($txt . ' Toca para abrir la ubicación en tiempo real.') : $txt, ['tab'=>'profile', 'dl'=>$id, 'openBizMap'=>$recoge ? $id : 0]);
    return ['ok'=>true, 'bizLoc'=>$loc];
  }
  if ($biz) dl_chat((int)$u['id'], (int)$o['buyer_id'], "Pedido #" . dl_num($id) . " " . (['aceptado'=>'CONFIRMADO', 'rechazado'=>'RECHAZADO', 'preparando'=>'en preparación', 'listo'=>'listo para recoger', 'cancelado'=>'CANCELADO', 'entregado'=>'entregado'][$to]) . ($why ? ": $why" : '.'));
  notify((int)($biz ? $o['buyer_id'] : $o['biz_id']), "Pedido #" . dl_num($id) . ": $to", $why, ['tab'=>'profile', 'dl'=>$id]);
  return true;
}

/** Barrio fuera de la lista: el negocio envía el precio del domicilio. */
function h_dl_quote(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0); $fee = (int)($in['fee'] ?? -1);
  $o = row('SELECT o.* FROM orders o JOIN order_quotes k ON k.order_id = o.id WHERE o.id = ? AND o.biz_id = ? AND o.status = ?', [$id, $u['id'], 'creado']);
  if (!$o) jerr('El pedido ya cambió. Actualiza la lista.', 409);
  if ($fee < 0 || $fee > 100000) jerr('Escribe un precio de domicilio entre $0 y $100.000');
  q('UPDATE orders SET fee = ? WHERE id = ?', [$fee, $id]);
  q('UPDATE order_quotes SET state = ? WHERE order_id = ?', ['enviado', $id]);
  $txt = 'El domicilio cuesta $' . number_format($fee, 0, ',', '.') . '. Total: $' . number_format((int)$o['subtotal'] + $fee, 0, ',', '.') . '. Confírmalo en Pedidos.';
  dl_chat((int)$u['id'], (int)$o['buyer_id'], "Pedido #" . dl_num($id) . ": $txt");
  notify((int)$o['buyer_id'], "Pedido #" . dl_num($id) . ": precio del domicilio", $txt, ['tab'=>'profile', 'dl'=>$id]);
  return true;
}
/** El cliente acepta el precio: el pedido sigue el camino normal. */
function h_dl_confirm(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0);
  $o = row('SELECT o.* FROM orders o JOIN order_quotes k ON k.order_id = o.id WHERE o.id = ? AND o.buyer_id = ? AND o.status = ? AND k.state = ?', [$id, $u['id'], 'creado', 'enviado']);
  if (!$o) jerr('El pedido ya cambió. Actualiza la lista.', 409);
  q('DELETE FROM order_quotes WHERE order_id = ?', [$id]);
  dl_chat((int)$u['id'], (int)$o['biz_id'], "Pedido #" . dl_num($id) . ": acepto el precio del domicilio.");
  notify((int)$o['biz_id'], "Pedido #" . dl_num($id) . " confirmado por el cliente", $u['name'], ['tab'=>'profile', 'dl'=>$id]);
  return true;
}

/* ---------- Fase 2: repartidores. «Cerca» = mismo municipio del negocio. ---------- */
/** Repartidores a los que el administrador les bloqueó los pedidos: ni avisos ni pedidos nuevos. */
function dl_block_table(): void {
  static $done = false; if ($done) return; $done = true;
  try { db()->query('SELECT 1 FROM courier_block LIMIT 1'); return; } catch (PDOException $e) { if ($e->getCode() !== '42S02') throw $e; }
  db()->exec('CREATE TABLE IF NOT EXISTS courier_block (courier_id INT UNSIGNED NOT NULL PRIMARY KEY)');
}
function dl_blocked(int $id): bool { dl_block_table(); return (bool)val('SELECT 1 FROM courier_block WHERE courier_id = ?', [$id]); }
function h_dl_courierBlock(array $in) {
  need_admin(); dl_block_table(); dl_own_table(); $id = (int)($in['id'] ?? 0);
  if (!val("SELECT 1 FROM couriers WHERE user_id = ? AND status = 'ok'", [$id])) jerr('Repartidor no encontrado', 404);
  if (!empty($in['block'])) q('INSERT IGNORE INTO courier_block (courier_id) VALUES (?)', [$id]);
  else q('DELETE FROM courier_block WHERE courier_id = ?', [$id]);
  return true;
}
/* ---------- Repartidor propio de un negocio: solo ve y recibe los pedidos de ese negocio. ---------- */
function dl_own_table(): void {
  static $ok = false; if ($ok) return;
  db()->exec('CREATE TABLE IF NOT EXISTS courier_own (courier_id INT UNSIGNED NOT NULL PRIMARY KEY, biz_id INT UNSIGNED NOT NULL, created_at DATETIME NOT NULL, KEY (biz_id))'); $ok = true;
}
function dl_owner(int $courier): int { dl_own_table(); return (int)val('SELECT biz_id FROM courier_own WHERE courier_id = ?', [$courier]); }
function dl_can_take(array $u, array $o): bool {
  $own = dl_owner((int)$u['id']);
  return $own ? $own === (int)$o['biz_id'] : $o['mun'] === $u['mun_code'];
}
function h_dl_ownList(array $in) {
  $u = need_user(); dl_own_table();
  return rows("SELECT c.user_id id, c.full_name name, c.doc, r.email, c.status, c.active FROM courier_own w JOIN couriers c ON c.user_id = w.courier_id JOIN users r ON r.id = w.courier_id WHERE w.biz_id = ? ORDER BY c.full_name", [$u['id']]);
}
function h_dl_ownCreate(array $in) {
  $u = need_active();
  if (!dl_biz_ok($u)) jerr('Solo los negocios verificados pueden crear repartidores', 403);
  $first = s($in, 'first', 40); $last = s($in, 'last', 40); $doc = s($in, 'doc', 20); $email = norm_email(s($in, 'email')); $pass = (string)($in['password'] ?? '');
  if (mb_strlen($first) < 2 || mb_strlen($last) < 2) jerr('Escribe nombre y apellido');
  if (!preg_match('/^[0-9A-Za-z-]{5,20}$/', $doc)) jerr('Identificación no válida');
  if (!valid_email($email)) jerr('Correo no válido');
  pass_rule($pass);
  $veh = s($in, 'vehicle', 10);
  if (!in_array($veh, ['moto', 'bicicleta', 'a pie'], true)) jerr('Elige cómo reparte');
  if (empty($in['consent'])) jerr('Confirma que el repartidor autorizó registrar sus datos');
  rate_limit('own|' . $u['id'], 10, 60);
  dl_own_table();
  if (val('SELECT 1 FROM users WHERE email = ?', [$email])) jerr('Ese correo ya existe');
  if (val('SELECT 1 FROM couriers WHERE doc = ?', [$doc])) jerr('Esa identificación ya está registrada');
  $full = trim("$first $last");
  db()->beginTransaction();
  q('INSERT INTO users (email, pass_hash, name, uname, mun, mun_code, acc_type, acc_status) VALUES (?,?,?,?,?,?,?,?)',
    [$email, password_hash($pass, PASSWORD_DEFAULT), mb_substr($full, 0, 40), free_uname(explode('@', $email)[0]), $u['mun'], $u['mun_code'], 'persona', 'ok']);
  $id = (int)db()->lastInsertId();
  q("INSERT INTO couriers VALUES (?,?,?,'','',?,'','','','{}','ok',NULL,1,?)", [$id, $full, $doc, $veh, now()]);
  q('INSERT INTO courier_own VALUES (?,?,?)', [$id, $u['id'], now()]);
  db()->commit();
  notify_admins('Nuevo repartidor de un negocio', $full . ' · ' . $u['name'], ['tab'=>'admin']);
  return true;
}
function h_dl_ownToggle(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0); $on = !empty($in['on']);
  if (dl_owner($id) !== (int)$u['id']) jerr('Repartidor no encontrado', 404);
  if (!$on && val("SELECT 1 FROM orders o JOIN order_courier oc ON oc.order_id = o.id WHERE oc.courier_id = ? AND o.status IN ('asignado','recogido','en camino')", [$id])) jerr('Tiene un pedido en curso');
  q('UPDATE couriers SET status = ?, active = ? WHERE user_id = ?', [$on ? 'ok' : 'rej', (int)$on, $id]);
  return true;
}
function dl_courier(int $id): ?array { return row('SELECT * FROM couriers WHERE user_id = ?', [$id]); }
function dl_ready_courier(array $u): array {
  $c = dl_courier((int)$u['id']);
  if (!$c || $c['status'] !== 'ok' || !$c['active'] || $u['blocked']) jerr('Debes ser un repartidor aprobado y estar Activo', 403);
  if (dl_blocked((int)$u['id'])) jerr('El administrador bloqueó tus pedidos', 403);
  return $c;
}
function h_dl_courier(array $in) {
  $u = need_user(); $me = (int)$u['id']; $c = dl_courier($me);
  dl_pay_tables();
  $sel = 'SELECT (SELECT COUNT(*) FROM order_transfer t WHERE t.order_id = o.id) paid, o.id, o.biz_id, o.status, o.barrio, o.ref, o.lat, o.lng, o.subtotal, o.fee, o.pay_with, o.created_at, b.name biz, c.name client FROM orders o JOIN users b ON b.id = o.biz_id JOIN users c ON c.id = o.buyer_id';
  $bloq = $c && dl_blocked($me);
  $own = dl_owner($me);
  $free = $c && !$bloq && $c['status'] === 'ok' && $c['active'] && !$u['blocked']
    ? rows("$sel WHERE o.status = 'listo' AND o.id NOT IN (SELECT order_id FROM order_direct) AND " . ($own ? 'o.biz_id' : 'b.mun_code') . " = ? AND o.buyer_id <> ? AND o.biz_id <> ? ORDER BY o.id", [$own ?: $u['mun_code'], $me, $me]) : [];
  // Antes de aceptar no se muestran los datos del cliente ni la ubicación exacta del negocio.
  $free = array_map(fn($o) => array_diff_key($o, ['ref'=>1, 'lat'=>1, 'lng'=>1, 'client'=>1, 'biz_id'=>1]), $free);
  $mine = rows("$sel JOIN order_courier oc ON oc.order_id = o.id WHERE oc.courier_id = ? ORDER BY o.id DESC LIMIT 30", [$me]);
  $cBizCache = [];
  foreach ($mine as &$m) {
    $m['items'] = rows('SELECT title, qty FROM order_items WHERE order_id = ?', [$m['id']]);
    $bid = (int)$m['biz_id'];
    $m['bizLoc'] = in_array($m['status'], ['asignado', 'recogido', 'en camino'], true)
      ? ($cBizCache[$bid] ??= dl_biz_loc($bid))
      : null;
  }
  unset($m);
  $gan = "SELECT COALESCE(SUM(o.fee), 0) FROM orders o JOIN order_courier oc ON oc.order_id = o.id WHERE oc.courier_id = ? AND o.status = 'entregado'";
  $hoy = (new DateTime('now', new DateTimeZone('America/Bogota')))->format('Y-m-d');
  $conNum = fn($l) => array_map(fn($o) => $o + dl_day_info((int)$o['id']), $l);
  $free = $conNum($free); $mine = $conNum($mine);
  return ['ownBiz'=>$own ? (string)val('SELECT name FROM users WHERE id = ?', [$own]) : '', 'blocked'=>$bloq, 'status'=>$c['status'] ?? '', 'why'=>$c['why'] ?? '', 'active'=>!empty($c['active']), 'free'=>$free, 'mine'=>$mine, 'me'=>$me,
    'won'=>['total'=>(int)val($gan, [$me]), 'today'=>(int)val("$gan AND EXISTS (SELECT 1 FROM order_history h WHERE h.order_id = o.id AND h.status = 'entregado' AND DATE(h.at - INTERVAL 5 HOUR) = ?)", [$me, $hoy])]];
}
function h_dl_apply(array $in) {
  $u = need_user(); $id = (int)$u['id']; $c = dl_courier($id);
  if (dl_owner($id)) jerr('Eres repartidor de un negocio');
  if ($c && $c['status'] !== 'rej') jerr('Ya enviaste tu registro');
  if (empty($u['mun_code'])) jerr('Primero elige tu municipio en tu perfil');
  $d = [];
  foreach (['name'=>80, 'doc'=>20, 'phone'=>20, 'barrio'=>80, 'refName'=>80, 'refPhone'=>20] as $k => $n) { $d[$k] = s($in, $k, $n); if (mb_strlen($d[$k]) < 3) jerr('Completa todos los campos'); }
  $veh = s($in, 'vehicle', 10); $plate = strtoupper(s($in, 'plate', 10));
  if (!in_array($veh, ['moto', 'bicicleta', 'a pie'], true)) jerr('Elige cómo repartes');
  if ($veh === 'moto' && strlen($plate) < 5) jerr('Escribe la placa');
  if (val('SELECT 1 FROM couriers WHERE user_id <> ? AND (doc = ? OR phone = ?)', [$id, $d['doc'], $d['phone']])) jerr('Esa cédula o teléfono ya está en otra cuenta');
  $need = ['cedula', 'selfie']; if ($veh !== 'a pie') $need[] = 'vehiculo';
  foreach ($need as $k) if (!is_string($in[$k] ?? null) || $in[$k] === '') jerr('Sube la cédula, la selfie y la foto del vehículo');
  if (empty($in['consent'])) jerr('Acepta las condiciones para continuar');
  rate_limit('courier|' . $id, 5, 60);
  $files = []; foreach ($need as $k) $files[$k] = biz_store($in[$k], $id, false);
  q("REPLACE INTO couriers VALUES (?,?,?,?,?,?,?,?,?,?,'pend',NULL,0,?)", [$id, $d['name'], $d['doc'], $d['phone'], $d['barrio'], $veh, $plate, $d['refName'], $d['refPhone'], json_encode($files), now()]);
  notify_admins('Repartidor por aprobar', $d['name'], ['tab'=>'admin']);
  return true;
}
function h_dl_active(array $in) {
  $u = need_user();
  q("UPDATE couriers SET active = ? WHERE user_id = ? AND status = 'ok'", [(int)!empty($in['on']), $u['id']]);
  return true;
}
function dl_notify_couriers_ready(int $id, int $excludeCourier = 0, bool $reopened = false): int {
  dl_block_table(); dl_own_table();
  $o = row('SELECT o.id, o.biz_id, o.buyer_id, o.barrio, o.status, b.name biz_name, b.mun_code FROM orders o JOIN users b ON b.id = o.biz_id WHERE o.id = ?', [$id]);
  if (!$o || $o['status'] !== 'listo') return 0;
  if (val('SELECT 1 FROM order_direct WHERE order_id = ?', [$id])) return 0;
  $loc = dl_biz_loc((int)$o['biz_id']);
  $wherePickup = $loc['at'] !== '' ? ($o['biz_name'] . ' (' . $loc['at'] . ')') : (string)$o['biz_name'];
  $title = $reopened
    ? ('Pedido #' . dl_num($id) . ' disponible para recoger')
    : ('Pedido #' . dl_num($id) . ' listo para recoger');
  $body = 'Recoger en ' . $wherePickup . ' · Entregar en ' . $o['barrio'];
  $cBump = [];
  foreach (rows(
    "SELECT c.user_id
     FROM couriers c
     JOIN users r ON r.id = c.user_id
     LEFT JOIN courier_own w ON w.courier_id = c.user_id
     WHERE c.status = 'ok' AND c.active = 1 AND r.blocked = 0
       AND (w.biz_id = ? OR (w.biz_id IS NULL AND r.mun_code = ?))
       AND r.id NOT IN (?, ?)
       AND c.user_id NOT IN (SELECT courier_id FROM courier_block)",
    [$o['biz_id'], $o['mun_code'], $o['buyer_id'], $o['biz_id']]
  ) as $c) {
    $cid = (int)$c['user_id'];
    if ($excludeCourier > 0 && $cid === $excludeCourier) continue;
    $cBump[] = $cid;
    notify($cid, $title, $body, ['tab' => 'profile', 'dl' => $id, 'rep' => 1]);
  }
  if ($cBump && function_exists('chat_bump')) chat_bump(...$cBump);
  return count($cBump);
}
function dl_holds_table(): void {}
function h_dl_hold(array $in) {
  $u = need_active(); dl_ready_courier($u); $me = (int)$u['id']; $id = (int)($in['id'] ?? 0); $t = time();
  dl_pay_tables();
  $o = row('SELECT o.status, o.buyer_id, o.biz_id, o.barrio, o.subtotal, o.fee, b.name biz_name, b.mun_code mun, (SELECT COUNT(*) FROM order_transfer tr WHERE tr.order_id = o.id) paid FROM orders o JOIN users b ON b.id = o.biz_id WHERE o.id = ?', [$id]);
  if (!$o || !dl_can_take($u, $o) || (int)$o['buyer_id'] === $me || (int)$o['biz_id'] === $me) jerr('Pedido no disponible', 404);
  if ($o['status'] !== 'listo') return ['gone'=>true];
  dl_holds_table();
  q('DELETE FROM order_holds WHERE until_ts <= ?', [$t]);
  q('INSERT IGNORE INTO order_holds VALUES (?,?,?)', [$id, $me, $t + 90]);
  $k = row('SELECT * FROM order_holds WHERE order_id = ?', [$id]);
  $mine = $k && (int)$k['courier_id'] === $me;
  return dl_day_info($id) + [
    'wait' => !$mine,
    'secs' => $mine ? max(1, (int)$k['until_ts'] - $t) : 0,
    'biz' => (string)$o['biz_name'],
    'barrio' => (string)$o['barrio'],
    'subtotal' => (int)$o['subtotal'],
    'fee' => (int)$o['fee'],
    'paid' => (int)$o['paid'],
    'bizLoc' => dl_biz_loc((int)$o['biz_id']),
  ];
}
function h_dl_release(array $in) {
  $u = need_user(); dl_holds_table();
  $id = (int)($in['id'] ?? 0); $me = (int)$u['id'];
  $removed = q('DELETE FROM order_holds WHERE order_id = ? AND courier_id = ?', [$id, $me])->rowCount();
  $notified = 0;
  if (!empty($in['reject']) && $removed > 0 && $id > 0) {
    $rlKey = 'rep_rej|' . $me . '|' . $id;
    if (!function_exists('rate_fast_list') || rate_fast_list($rlKey, 90) < 2) {
      if (function_exists('rate_fast_list')) rate_fast_list($rlKey, 90, time());
      $notified = dl_notify_couriers_ready($id, $me, true);
    }
  }
  return ['ok' => true, 'notified' => $notified];
}
/** Deja el pedido escrito en el chat entre cliente y negocio (el aviso ya lo manda notify). */
function dl_chat(int $from, int $to, string $text): void {
  try {
    $sql = 'SELECT id FROM conversations WHERE (user_a = ? AND user_b = ?) OR (user_a = ? AND user_b = ?) ORDER BY id DESC LIMIT 1';
    $c = row($sql, [$from, $to, $to, $from]);
    if (!$c) { q('INSERT IGNORE INTO conversations (pair_key, listing_id, user_a, user_b) VALUES (?,?,?,?)', ['0-' . min($from, $to) . '-' . max($from, $to), null, $from, $to]); $c = row($sql, [$from, $to, $to, $from]); }
    q('INSERT INTO messages (conversation_id, sender_id, body) VALUES (?,?,?)', [$c['id'], $from, $text]);
    q('UPDATE conversations SET last_message_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [$c['id']]);
    try { q('UPDATE conversation_prefs SET hidden = 0 WHERE conversation_id = ?', [$c['id']]); } catch (Throwable) {}
    if (function_exists('chat_bump')) chat_bump($from, $to);
  } catch (Throwable $x) { error_log('dl_chat: ' . $x->getMessage()); }
}
function h_dl_claim(array $in) {
  $u = need_active(); $c = dl_ready_courier($u); $id = (int)($in['id'] ?? 0); $me = (int)$u['id'];
  $o = row('SELECT o.*, b.mun_code mun FROM orders o JOIN users b ON b.id = o.biz_id WHERE o.id = ?', [$id]);
  if (!$o || !dl_can_take($u, $o) || (int)$o['buyer_id'] === $me || (int)$o['biz_id'] === $me) jerr('Pedido no disponible', 404);
  dl_holds_table();
  $prepago = (bool)dl_transfer($id);   // pagado por transferencia: no maneja efectivo del negocio
  db()->beginTransaction();
  if (row('SELECT order_id FROM order_holds WHERE order_id = ? AND courier_id <> ? AND until_ts > ? FOR UPDATE', [$id, $me, time()])) { db()->rollBack(); jerr('En espera: otro repartidor lo está confirmando', 409); }
  row('SELECT user_id FROM couriers WHERE user_id = ? FOR UPDATE', [$me]);   // dos aceptaciones a la vez no pueden saltarse el tope
  $d = dl_debt($me, (int)$o['biz_id']);
  if ($d['late']) { db()->rollBack(); jerr('Tienes dinero de días anteriores sin rendir a este negocio'); }
  if (!$prepago && $d['total'] + (int)$o['subtotal'] > DL_CAP) { db()->rollBack(); jerr('Con este pedido pasarías el tope de $150.000 con este negocio. Rinde primero.'); }
  if (!q("UPDATE orders SET status = 'asignado' WHERE id = ? AND status = 'listo' AND id NOT IN (SELECT order_id FROM order_direct)", [$id])->rowCount()) { db()->rollBack(); jerr('Otro repartidor ya tomó este pedido', 409); }
  q('INSERT INTO order_courier VALUES (?,?)', [$id, $me]);
  q('INSERT INTO order_history VALUES (?,?,?,?)', [$id, 'asignado', $me, now()]);
  db()->commit();
  foreach ([$o['biz_id'], $o['buyer_id']] as $to) notify((int)$to, "Pedido #" . dl_num($id) . ": ya tiene repartidor", rtrim($c['full_name'] . ' · ' . $c['phone'], ' ·'), ['tab'=>'profile', 'dl'=>$id]);
  if (function_exists('chat_bump')) chat_bump((int)$o['biz_id'], (int)$o['buyer_id']);
  return dl_day_info($id) + ['ok'=>true, 'id'=>$id, 'bizLoc'=>dl_biz_loc((int)$o['biz_id'])];
}
function h_dl_courierList(array $in) {
  need_admin(); dl_block_table(); dl_own_table();
  return array_map(function ($c) {
    $f = []; foreach (json_decode($c['files'], true) ?: [] as $k => $p) $f[$k] = img_url('vf', $p);
    return ['id'=>(int)$c['user_id'], 'files'=>$f, 'blocked'=>(bool)$c['bloqueado']] + array_intersect_key($c, array_flip(['full_name','doc','phone','barrio','vehicle','plate','ref_name','ref_phone','status','active','mun','email','negocio']));
  }, rows("SELECT c.*, u.email, n.name negocio, d.nom_mpio mun, (cb.courier_id IS NOT NULL) bloqueado FROM couriers c JOIN users u ON u.id = c.user_id LEFT JOIN courier_own w ON w.courier_id = c.user_id LEFT JOIN users n ON n.id = w.biz_id LEFT JOIN divipola d ON d.cod_mpio = u.mun_code LEFT JOIN courier_block cb ON cb.courier_id = c.user_id WHERE c.status <> 'rej' ORDER BY c.status DESC"));
}
function h_dl_courierDecide(array $in) {
  need_admin(); $id = (int)($in['id'] ?? 0); $ok = !empty($in['ok']); $why = s($in, 'reason', 160);
  if (!$ok && $why === '') jerr('Escribe el motivo');
  $c = dl_courier($id); if (!$c) jerr('No encontrado', 404);
  $f = json_decode($c['files'], true) ?: [];
  $drop = $ok ? array_intersect_key($f, ['cedula'=>1]) : $f;   // la cédula no se conserva una vez revisada
  q('UPDATE couriers SET status = ?, why = ?, active = 0, files = ? WHERE user_id = ?', [$ok ? 'ok' : 'rej', $ok ? null : $why, json_encode(array_diff_key($f, $drop)), $id]);
  biz_rm(array_values($drop));
  notify($id, $ok ? '¡Ya eres repartidor!' : 'Registro no aprobado', $ok ? 'Ponte Activo para recibir pedidos.' : $why, ['tab'=>'profile', 'dl'=>1, 'rep'=>1]);
  return true;
}


/* ---------- Fase 2 (b): códigos, cobro y domiciliarios. ---------- */
function dl_codes(int $id): array {
  q('INSERT IGNORE INTO order_codes (order_id, pickup, delivery) VALUES (?,?,?)', [$id, (string)random_int(1000, 9999), (string)random_int(1000, 9999)]);
  return row('SELECT * FROM order_codes WHERE order_id = ?', [$id]);
}
/** El repartidor avanza SU pedido: asignado → recogido → en camino → entregado (o no entregado). */
function h_dl_advance(array $in) {
  $u = need_user(); $me = (int)$u['id']; $id = (int)($in['id'] ?? 0); $to = s($in, 'status', 12); $why = s($in, 'reason', 160);
  $o = row('SELECT o.* FROM orders o JOIN order_courier oc ON oc.order_id = o.id WHERE o.id = ? AND oc.courier_id = ?', [$id, $me]);
  if (!$o) jerr('Pedido no encontrado', 404);
  $from = ['recogido'=>['asignado'], 'en camino'=>['recogido'], 'entregado'=>['en camino'], 'no entregado'=>['recogido', 'en camino']];
  if (!in_array($o['status'], $from[$to] ?? [], true)) jerr('El pedido ya cambió. Actualiza la lista.', 409);
  $k = dl_codes($id); $money = null; $prepago = (bool)dl_transfer($id);
  if ($to === 'recogido' || $to === 'entregado') {
    rate_limit('code|' . $me . '|' . $id, 6, 15);
    if (s($in, 'code', 4) !== $k[$to === 'recogido' ? 'pickup' : 'delivery']) jerr('Código incorrecto');
  }
  if ($to === 'entregado') {
    $money = (int)($in['amount'] ?? 0);
    if ($money !== ($prepago ? 0 : (int)$o['subtotal'] + (int)$o['fee'])) jerr('El monto cobrado debe ser igual al total del pedido');
  }
  if ($to === 'no entregado' && $why === '') jerr('Escribe el motivo');
  if (!q('UPDATE orders SET status = ?, reason = ? WHERE id = ? AND status = ?', [$to, $why ?: null, $id, $o['status']])->rowCount()) jerr('El pedido ya cambió', 409);
  if ($money !== null) q('UPDATE order_codes SET collected = ? WHERE order_id = ?', [$money, $id]);
  q('INSERT INTO order_history VALUES (?,?,?,?)', [$id, $to, $me, now()]);
  if ($to === 'entregado' && dl_debt($me, (int)$o['biz_id'])['owed'] >= DL_CAP * 0.8) notify($me, 'Estás cerca del tope de efectivo', 'Rinde al negocio para seguir tomando sus pedidos.', ['tab'=>'profile', 'dl'=>1]);
  foreach ([$o['biz_id'], $o['buyer_id']] as $who) {
    $body = $why;
    if ($to === 'en camino' && (int)$who === (int)$o['buyer_id']) {   // el código de entrega solo va al cliente: aviso y chat
      $body = "Tu código de entrega es {$k['delivery']}. Dáselo al repartidor cuando recibas el pedido.";
      dl_chat((int)$o['biz_id'], (int)$o['buyer_id'], "Pedido #" . dl_num($id) . " va en camino. $body");
    }
    notify((int)$who, "Pedido #" . dl_num($id) . ": $to", $body, ['tab'=>'profile', 'dl'=>$id]);
  }
  return true;
}
/** Lista pública: solo nombre, medio, barrio y municipio. Sin teléfono ni documentos. */
function h_dl_couriers(array $in) {
  dl_own_table();
  return rows("SELECT c.full_name name, c.vehicle, c.barrio, d.nom_mpio mun, c.active FROM couriers c JOIN users u ON u.id = c.user_id LEFT JOIN divipola d ON d.cod_mpio = u.mun_code WHERE c.status = 'ok' AND u.blocked = 0 AND c.user_id NOT IN (SELECT courier_id FROM courier_own) ORDER BY c.active DESC, c.full_name LIMIT 100");
}


/* ---------- Fase 2.5: rendición de efectivo (una vez al día, tope por repartidor y negocio). ---------- */
const DL_CAP = 150000;
/** Lo que el repartidor debe (entregado sin rendir) a un negocio, lo que lleva en curso y si hay deuda de días anteriores. */
function dl_debt(int $courier, int $biz): array {
  dl_pay_tables();
  $r = row("SELECT COALESCE(SUM(CASE WHEN o.status = 'entregado' THEN o.subtotal END), 0) owed, COALESCE(SUM(o.subtotal), 0) total,
      MIN(CASE WHEN o.status = 'entregado' THEN (SELECT DATE(MAX(h.at) - INTERVAL 5 HOUR) FROM order_history h WHERE h.order_id = o.id AND h.status = 'entregado') END) since
    FROM orders o JOIN order_courier oc ON oc.order_id = o.id LEFT JOIN order_settled s ON s.order_id = o.id
    WHERE oc.courier_id = ? AND o.biz_id = ? AND o.id NOT IN (SELECT order_id FROM order_transfer) AND s.order_id IS NULL AND o.status IN ('asignado','recogido','en camino','entregado')", [$courier, $biz]);
  $hoy = (new DateTime('now', new DateTimeZone('America/Bogota')))->format('Y-m-d');
  return ['owed'=>(int)$r['owed'], 'total'=>(int)$r['total'], 'late'=>$r['since'] !== null && $r['since'] < $hoy];
}
function h_dl_accounts(array $in) {
  dl_pay_tables();
  $u = need_user(); $me = (int)$u['id']; $admin = $u['role'] === 'admin';
  $list = rows("SELECT oc.courier_id courier, o.biz_id biz, c.full_name cname, b.name bname, COUNT(*) n, SUM(o.subtotal) sold, SUM(o.fee) fees,
      SUM(CASE WHEN s.order_id IS NULL THEN o.subtotal ELSE 0 END) owed
    FROM orders o JOIN order_courier oc ON oc.order_id = o.id JOIN couriers c ON c.user_id = oc.courier_id JOIN users b ON b.id = o.biz_id LEFT JOIN order_settled s ON s.order_id = o.id
    WHERE o.status = 'entregado' AND o.id NOT IN (SELECT order_id FROM order_transfer)" . ($admin ? '' : ' AND (o.biz_id = ? OR oc.courier_id = ?)') . " GROUP BY oc.courier_id, o.biz_id, c.full_name, b.name ORDER BY owed DESC", $admin ? [] : [$me, $me]);
  return ['cap'=>DL_CAP, 'list'=>array_map(fn($r) => $r + ['canConfirm'=>(int)$r['biz'] === $me && (int)$r['owed'] > 0, 'late'=>dl_debt((int)$r['courier'], (int)$r['biz'])['late']], $list)];
}
/** Solo el negocio confirma que recibió el dinero. El monto debe coincidir con lo pendiente en ese momento. */
function h_dl_settle(array $in) {
  dl_pay_tables();
  $u = need_user(); $me = (int)$u['id']; $courier = (int)($in['courier'] ?? 0);
  db()->beginTransaction();
  $os = rows("SELECT o.id, o.subtotal FROM orders o JOIN order_courier oc ON oc.order_id = o.id LEFT JOIN order_settled s ON s.order_id = o.id
    WHERE o.biz_id = ? AND oc.courier_id = ? AND o.status = 'entregado' AND o.id NOT IN (SELECT order_id FROM order_transfer) AND s.order_id IS NULL FOR UPDATE", [$me, $courier]);
  $sum = (int)array_sum(array_column($os, 'subtotal'));
  if (!$os || $sum !== (int)($in['amount'] ?? 0)) { db()->rollBack(); jerr('El valor pendiente cambió. Actualiza la lista.', 409); }
  foreach ($os as $o) q('INSERT INTO order_settled VALUES (?,?)', [$o['id'], now()]);
  db()->commit();
  notify($courier, 'Rendición confirmada', $u['name'] . ' recibió $' . number_format($sum, 0, ',', '.'), ['tab'=>'profile', 'dl'=>1]);
  return true;
}

/* =====================================================================
 * Plan de Empresas · Fase C (E6 & E7): Módulo «Pagar factura / plan / cuota»
 *   bill.publicConfig { biz }               configuración pública para que un cliente pague una factura/plan
 *   bill.myConfig     {}                    configuración actual de mi empresa
 *   bill.saveConfig   { active, refLabel, refHint, allowCustom, plans[], instructions }
 *   bill.pay          { biz, refCode, payerName, concept, amount, method, note, proof }
 *   bill.list         {}                    facturas recibidas por mi empresa y facturas pagadas por mí
 *   bill.decide       { id, ok, reason }    confirmar o rechazar un pago reportado
 * ===================================================================== */
const BILL_AMOUNT_MAX = 50_000_000;
const BILL_PDF_MAX = 5 * 1024 * 1024;

function ensure_billing_tables(): void {
  static $done = false;
  if ($done) return;
  $done = true;
  foreach ([
    "CREATE TABLE IF NOT EXISTS billing_settings (
      user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
      active TINYINT(1) NOT NULL DEFAULT 1,
      ref_label VARCHAR(80) NOT NULL DEFAULT 'Cédula, contrato o referencia de pago',
      ref_hint VARCHAR(140) NOT NULL DEFAULT '',
      allow_custom TINYINT(1) NOT NULL DEFAULT 1,
      plans_json TEXT NULL,
      instructions TEXT NULL,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
    "CREATE TABLE IF NOT EXISTS bill_payments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      biz_id BIGINT UNSIGNED NOT NULL,
      payer_id BIGINT UNSIGNED NOT NULL,
      ref_code VARCHAR(80) NOT NULL,
      payer_name VARCHAR(80) NOT NULL,
      concept VARCHAR(120) NOT NULL,
      amount INT UNSIGNED NOT NULL,
      method ENUM('transferencia','efectivo','online') NOT NULL DEFAULT 'transferencia',
      note VARCHAR(200) NULL,
      proof_file VARCHAR(255) NULL,
      status ENUM('pendiente','confirmado','rechazado') NOT NULL DEFAULT 'pendiente',
      reason VARCHAR(200) NULL,
      receipt_code VARCHAR(32) NOT NULL UNIQUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME NULL,
      KEY bp_biz_st_idx (biz_id, status, id),
      KEY bp_payer_idx (payer_id, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
  ] as $sql) {
    try { q($sql); } catch (Throwable) {}
  }
}

function bill_try(callable $fn) {
  try {
    return $fn();
  } catch (PDOException $e) {
    if ($e->getCode() === '42S02' || str_contains($e->getMessage(), 'bill')) {
      ensure_billing_tables();
      return $fn();
    }
    throw $e;
  }
}

function bill_biz_allowed(array $u): bool {
  if (!dl_biz_ok($u)) return false;
  try {
    $bp = row('SELECT has_billing FROM business_profiles WHERE user_id = ?', [$u['id']]);
    return !empty($bp['has_billing']);
  } catch (Throwable) {
    return false;
  }
}

function bill_clean_plans($raw): array {
  $out = [];
  foreach (array_slice((array)$raw, 0, 40) as $p) {
    if (!is_array($p)) continue;
    $name = s($p, 'name', 80);
    $amt = (int)($p['amount'] ?? 0);
    if (mb_strlen($name) >= 2 && $amt >= 100 && $amt <= BILL_AMOUNT_MAX) {
      $out[] = ['name' => $name, 'amount' => $amt];
    }
  }
  return $out;
}

function bill_cfg_of(int $bizId): array {
  $r = bill_try(fn() => row('SELECT * FROM billing_settings WHERE user_id = ?', [$bizId]));
  if (!$r) {
    return [
      'active'       => true,
      'refLabel'     => 'Cédula, contrato o referencia de pago',
      'refHint'      => 'Ej.: CC 1077... o Contrato #1234',
      'allowCustom'  => true,
      'plans'        => [],
      'instructions' => '',
    ];
  }
  $plans = json_decode((string)($r['plans_json'] ?? '[]'), true);
  return [
    'active'       => !empty($r['active']),
    'refLabel'     => (string)($r['ref_label'] ?: 'Cédula, contrato o referencia de pago'),
    'refHint'      => (string)($r['ref_hint'] ?? ''),
    'allowCustom'  => !empty($r['allow_custom']),
    'plans'        => is_array($plans) ? bill_clean_plans($plans) : [],
    'instructions' => (string)($r['instructions'] ?? ''),
  ];
}

/** Guarda comprobante privado de pago (imagen re-codificada o PDF <= 5 MB) en storage/bill/<paymentId>/. */
function bill_store_proof(string $dataUrl, int $billId): string {
  $bin = null;
  if (str_starts_with($dataUrl, '@up:')) {
    $peek = read_multipart_bytes($dataUrl, max((int)MAX_IMAGE_BYTES, BILL_PDF_MAX), 'El comprobante es muy pesado (máx. 5 MB)');
    if (!str_starts_with($peek, '%PDF-')) return save_image($dataUrl, 'bill', (string)$billId);
    $bin = $peek;
  } elseif (!str_starts_with($dataUrl, 'data:application/pdf;base64,')) {
    return save_image($dataUrl, 'bill', (string)$billId);
  } else {
    $bin = base64_decode(substr($dataUrl, 28), true);
  }
  if ($bin === false || !str_starts_with($bin, '%PDF-')) jerr('El PDF del comprobante está dañado o no es un PDF');
  if (strlen($bin) > BILL_PDF_MAX) jerr('El PDF del comprobante es muy pesado (máx. 5 MB)');
  ensure_dirs();
  [$base] = bucket('bill');
  $dir = $base . '/' . $billId;
  if (!is_dir($dir) && !@mkdir($dir, 0755, true)) jerr('No se pudo guardar el comprobante', 500);
  $rel = $billId . '/' . bin2hex(random_bytes(10)) . '.pdf';
  if (file_put_contents($base . '/' . $rel, $bin) === false) jerr('No se pudo guardar el comprobante', 500);
  $GLOBALS['CM_NEW'][] = ['bill', $rel];
  return $rel;
}

function bill_receipt_code(): string {
  for ($i = 0; $i < 8; $i++) {
    $code = 'EG-' . gmdate('ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 6));
    if (!bill_try(fn() => val('SELECT 1 FROM bill_payments WHERE receipt_code = ?', [$code]))) return $code;
  }
  return 'EG-' . gmdate('ymd') . '-' . strtoupper(bin2hex(random_bytes(4)));
}

function bill_view(array $r, int $meId): array {
  $proof = (string)($r['proof_file'] ?? '');
  return [
    'id'          => (int)$r['id'],
    'bizId'       => (int)$r['biz_id'],
    'bizName'     => (string)($r['biz_name'] ?? ''),
    'payerId'     => (int)$r['payer_id'],
    'payerAcc'    => (string)($r['payer_acc'] ?? ''),
    'mine'        => (int)$r['payer_id'] === $meId,
    'refCode'     => (string)$r['ref_code'],
    'payerName'   => (string)$r['payer_name'],
    'concept'     => (string)$r['concept'],
    'amount'      => (int)$r['amount'],
    'method'      => (string)$r['method'],
    'note'        => (string)($r['note'] ?? ''),
    'proofUrl'    => $proof !== '' ? img_url('bill', $proof) : '',
    'proofPdf'    => str_ends_with($proof, '.pdf'),
    'status'      => (string)$r['status'],
    'reason'      => (string)($r['reason'] ?? ''),
    'receiptCode' => (string)$r['receipt_code'],
    'createdAt'   => (string)$r['created_at'],
    'createdTs'   => ms((string)$r['created_at']),
    'resolvedAt'  => (string)($r['resolved_at'] ?? ''),
    'resolvedTs'  => !empty($r['resolved_at']) ? ms((string)$r['resolved_at']) : 0,
  ];
}

function h_bill_publicConfig(array $in) {
  $bid = (int)($in['biz'] ?? 0);
  $u = row('SELECT u.*, COALESCE(NULLIF(d.municipio, \'\'), NULLIF(u.mun, \'\'), d.nom_mpio) town FROM users u LEFT JOIN divipola d ON d.cod_mpio = u.mun_code WHERE u.id = ?', [$bid]);
  if (!$u || !bill_biz_allowed($u)) jerr('Esta empresa no tiene activo el pago de facturas', 404);
  $cfg = bill_cfg_of($bid);
  return [
    'biz'    => $bid,
    'name'   => (string)$u['name'],
    'town'   => dl_town_of($u),
    'payOn'  => !empty($u['pay_on']),
    'cfg'    => $cfg,
  ];
}

function h_bill_myConfig(array $in) {
  $u = need_user();
  return [
    'allowed' => bill_biz_allowed($u),
    'verified'=> dl_biz_ok($u),
    'payOn'   => !empty($u['pay_on']) && acc_ok($u),
    'cfg'     => bill_cfg_of((int)$u['id']),
  ];
}

function h_bill_saveConfig(array $in) {
  $u = need_active();
  if (($u['acc_type'] ?? '') !== 'empresa') jerr('Solo disponible para empresas y negocios', 403);
  if (!dl_biz_ok($u)) jerr('Primero verifica tu empresa o negocio para recibir pagos de facturas', 403);
  $id = (int)$u['id'];
  rate_limit('billcfg|' . $id, 20, 60);
  // Si guarda la configuración de recaudo, garantizamos que has_billing esté activo
  try { q('UPDATE business_profiles SET has_billing = 1 WHERE user_id = ?', [$id]); } catch (Throwable) {}

  $active = !empty($in['active']) ? 1 : 0;
  $refLabel = s($in, 'refLabel', 80) ?: 'Cédula, contrato o referencia de pago';
  $refHint = s($in, 'refHint', 140);
  $plans = bill_clean_plans($in['plans'] ?? []);
  $allowCustom = !empty($in['allowCustom']) || !$plans ? 1 : 0;
  $instructions = mb_substr(trim((string)($in['instructions'] ?? '')), 0, 1200);

  bill_try(fn() => q(
    'REPLACE INTO billing_settings (user_id, active, ref_label, ref_hint, allow_custom, plans_json, instructions, updated_at) VALUES (?,?,?,?,?,?,?,?)',
    [$id, $active, $refLabel, $refHint, $allowCustom, json_encode($plans, JSON_UNESCAPED_UNICODE), $instructions, now()]
  ));
  return h_bill_myConfig([]);
}

function h_bill_pay(array $in) {
  $u = need_active();
  if (!empty($u['blocked'])) jerr('Tu cuenta está bloqueada', 403);
  $meId = (int)$u['id'];
  $bid = (int)($in['biz'] ?? 0);
  if ($bid === $meId) jerr('No puedes reportarte un pago a ti mismo');
  $biz = row('SELECT * FROM users WHERE id = ?', [$bid]);
  if (!$biz || !bill_biz_allowed($biz)) jerr('Esta empresa no recibe pagos de facturas en este momento', 404);
  if (function_exists('blocked_pair') && blocked_pair($meId, $bid)) jerr('No puedes enviar pagos a esta empresa', 403);

  $cfg = bill_cfg_of($bid);
  if (!$cfg['active']) jerr('Esta empresa pausó temporalmente la recepción de facturas');

  $refCode = s($in, 'refCode', 80);
  if (mb_strlen($refCode) < 3) jerr('Escribe tu ' . mb_strtolower($cfg['refLabel']));
  $payerName = s($in, 'payerName', 80) ?: (string)($u['name'] ?? '');
  if (mb_strlen($payerName) < 2) jerr('Escribe el nombre del titular de la factura o plan');
  $concept = s($in, 'concept', 120);
  if (mb_strlen($concept) < 2) jerr('Elige el plan o escribe el concepto de pago');
  $amount = (int)($in['amount'] ?? 0);
  if ($amount < 100 || $amount > BILL_AMOUNT_MAX) jerr('Escribe un valor válido entre $100 y $50.000.000');
  if (!$cfg['allowCustom'] && $cfg['plans']) {
    $matched = false;
    foreach ($cfg['plans'] as $pl) {
      if ($pl['name'] === $concept && (int)$pl['amount'] === $amount) { $matched = true; break; }
    }
    if (!$matched) jerr('Elige uno de los planes habilitados por la empresa');
  }

  $method = s($in, 'method', 15) ?: 'transferencia';
  if (!in_array($method, ['transferencia', 'efectivo', 'online'], true)) $method = 'transferencia';
  if ($method === 'online' && empty($biz['pay_on'])) jerr('El cobro automático con pasarela aún no está habilitado para esta empresa');
  $note = s($in, 'note', 200);
  $proofRaw = is_string($in['proof'] ?? null) ? trim($in['proof']) : '';
  if ($method === 'transferencia' && $proofRaw === '') jerr('Adjunta la foto o PDF del comprobante de pago');
  if ($proofRaw !== '' && !is_new_upload($proofRaw)) jerr('Adjunta un comprobante válido');

  rate_limit('billpay|' . $meId, 10, 60);
  ensure_billing_tables();
  $receipt = bill_receipt_code();

  db()->beginTransaction();
  try {
    q('INSERT INTO bill_payments (biz_id, payer_id, ref_code, payer_name, concept, amount, method, note, status, receipt_code, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      [$bid, $meId, $refCode, $payerName, $concept, $amount, $method, $note ?: null, 'pendiente', $receipt, now()]);
    $payId = (int)db()->lastInsertId();
    if ($proofRaw !== '') {
      $rel = bill_store_proof($proofRaw, $payId);
      q('UPDATE bill_payments SET proof_file = ? WHERE id = ?', [$rel, $payId]);
    }
    db()->commit();
  } catch (Throwable $e) {
    if (db()->inTransaction()) db()->rollBack();
    throw $e;
  }

  $fmtAmt = '$' . number_format($amount, 0, ',', '.');
  $mLabel = ['transferencia' => 'Transferencia / Nequi', 'efectivo' => 'Efectivo / Punto físico', 'online' => 'Pago en línea'][$method] ?? $method;
  dl_chat($meId, $bid, "Factura / plan reportado ($receipt): $concept por $fmtAmt · Ref.: $refCode · Titular: $payerName · Medio: $mLabel.");
  notify($bid, 'Nuevo pago de factura reportado', "$payerName · $concept ($fmtAmt) · Ref. $refCode", ['tab' => 'profile', 'bill' => $payId]);

  $saved = row('SELECT bp.*, b.name biz_name, p.name payer_acc FROM bill_payments bp JOIN users b ON b.id = bp.biz_id JOIN users p ON p.id = bp.payer_id WHERE bp.id = ?', [$payId]);
  return bill_view($saved, $meId);
}

function h_bill_list(array $in) {
  $u = need_user();
  $meId = (int)$u['id'];
  $rows = bill_try(fn() => rows(
    'SELECT bp.*, b.name biz_name, p.name payer_acc
     FROM bill_payments bp
     JOIN users b ON b.id = bp.biz_id
     JOIN users p ON p.id = bp.payer_id
     WHERE bp.biz_id = ? OR bp.payer_id = ?
     ORDER BY (bp.status = \'pendiente\') DESC, bp.id DESC LIMIT 120',
    [$meId, $meId]
  ));
  return array_map(fn($r) => bill_view($r, $meId), $rows);
}

function h_bill_decide(array $in) {
  $u = need_active();
  $meId = (int)$u['id'];
  $id = (int)($in['id'] ?? 0);
  $ok = !empty($in['ok']);
  $why = s($in, 'reason', 200);
  if (!$ok && mb_strlen($why) < 3) jerr('Escribe el motivo por el cual rechazas este pago');

  $r = bill_try(fn() => row('SELECT * FROM bill_payments WHERE id = ? AND biz_id = ?', [$id, $meId]));
  if (!$r) jerr('Pago de factura no encontrado', 404);
  if ($r['status'] !== 'pendiente') jerr('Este pago ya fue procesado (' . $r['status'] . ')', 409);

  $newSt = $ok ? 'confirmado' : 'rechazado';
  q('UPDATE bill_payments SET status = ?, reason = ?, resolved_at = ? WHERE id = ? AND status = \'pendiente\'',
    [$newSt, $ok ? null : $why, now(), $id]);

  $fmtAmt = '$' . number_format((int)$r['amount'], 0, ',', '.');
  $code = (string)$r['receipt_code'];
  $payerId = (int)$r['payer_id'];
  if ($ok) {
    dl_chat($meId, $payerId, "✅ Pago confirmado · Recibo $code · {$r['concept']} por $fmtAmt (Ref.: {$r['ref_code']}). ¡Gracias por tu pago!");
    notify($payerId, '¡Pago de factura confirmado!', "{$u['name']} confirmó tu pago de $fmtAmt · Recibo $code", ['tab' => 'profile', 'bill' => $id]);
  } else {
    dl_chat($meId, $payerId, "❌ Pago no confirmado ($code · {$r['concept']} por $fmtAmt): $why");
    notify($payerId, 'Pago de factura rechazado', "{$u['name']}: $why", ['tab' => 'profile', 'bill' => $id]);
  }

  $saved = row('SELECT bp.*, b.name biz_name, p.name payer_acc FROM bill_payments bp JOIN users b ON b.id = bp.biz_id JOIN users p ON p.id = bp.payer_id WHERE bp.id = ?', [$id]);
  return bill_view($saved, $meId);
}
/** Sección Empresas: a qué se dedica cada una, según las palabras de su catálogo y de sus publicaciones. */
const EMP_RUBROS = [
  'Electrónica y tecnología' => 'celular|telefono|computador|portatil|televisor|tv|audifono|parlante|cargador|electronic[oa]|electrodomestico|nevera|lavadora|ventilador|impresora|tablet|consola|camara',
  'Comidas y bebidas' => 'comida|almuerzo|desayuno|cena|hamburguesa|salchipapa|pizza|perro caliente|pollo|carne|pescado|arroz|jugo|bebida|granizado|gaseosa|helado|torta|pastel|pan|galleta|postre|empanada|restaurante',
  'Ropa y calzado' => 'ropa|camisa|camiseta|blusa|pantalon|jean|vestido|falda|zapato|tenis|sandalia|calzado|gorra|uniforme|bolso',
  'Joyería y accesorios' => 'joya|joyeria|anillo|cadena|arete|pulsera|collar|dije|reloj|oro|plata',
  'Belleza y cuidado' => 'belleza|maquillaje|perfume|crema|shampoo|champu|cabello|peinado|manicure|unas acrilicas|barberia|corte de pelo',
  'Hogar y ferretería' => 'mueble|cama|colchon|silla|mesa|sofa|ferreteria|herramienta|pintura|cemento|tornillo|cortina|cocina',
  'Salud' => 'medicamento|farmacia|drogueria|vitamina|suplemento|odontolog[a-z]*|terapia|gimnasio',
  'Vehículos y repuestos' => 'moto|motocicleta|carro|vehiculo|repuesto|llanta|aceite de motor|casco|lancha|motor',
  'Educación y papelería' => 'curso|clases de|academia|colegio|libro|cuaderno|papeleria|utiles',
  'Servicios' => 'servicio tecnico|servicios profesionales|reparacion|mantenimiento|instalacion|diseno|asesoria|transporte|hotel|hospedaje',
];
function emp_rubros(string $texto): array {
  $t = strtr(mb_strtolower($texto, 'UTF-8'), ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ú'=>'u','ü'=>'u','ñ'=>'n']);
  $out = [];
  foreach (EMP_RUBROS as $rubro => $palabras) if (preg_match('/\b(?:' . $palabras . ')(?:s|es)?\b/u', $t)) $out[] = $rubro;
  return $out;
}
/** Cuentas verificadas registradas como Empresa (las registradas como Negocio no salen aquí). */
function h_dl_empresas(array $in) {
  $bs = array_values(array_filter(rows("SELECT * FROM users WHERE acc_type = 'empresa' ORDER BY name"), 'dl_biz_ok'));
  if (!$bs) return [];
  $ids = array_map(fn($b) => (int)$b['id'], $bs); $perfil = []; $texto = [];
  try {
    foreach (rows('SELECT user_id, kind, category FROM business_profiles WHERE user_id IN (' . in_list($ids) . ')', $ids) as $r) $perfil[(int)$r['user_id']] = $r;
  } catch (Throwable $e) { error_log('[easifygo] dl_empresas: ' . $e->getMessage()); }
  $bs = array_values(array_filter($bs, fn($b) => (($b['biz_kind'] ?? '') ?: ($perfil[(int)$b['id']]['kind'] ?? '')) !== 'negocio'));
  if (!$bs) return [];
  $ids = array_map(fn($b) => (int)$b['id'], $bs);
  try {
    foreach (rows('SELECT biz_id, name, section, description FROM catalog_items WHERE available = 1 AND biz_id IN (' . in_list($ids) . ')', $ids) as $r)
      $texto[(int)$r['biz_id']][] = $r['name'] . ' ' . $r['section'] . ' ' . $r['description'];
  } catch (Throwable $e) { error_log('[easifygo] dl_empresas: ' . $e->getMessage()); }
  foreach (rows("SELECT * FROM listings WHERE status = 'ok' AND paused = 0 AND sold = 0 AND user_id IN (" . in_list($ids) . ')', $ids) as $r)
    $texto[(int)$r['user_id']][] = $r['title'] . ' ' . $r['description'] . ' ' . implode(' ', array_column(items_of($r), 'd'));
  $nombres = defined('BIZ_CATEGORIES') ? BIZ_CATEGORIES : [];
  return array_map(function ($b) use ($perfil, $texto, $nombres) {
    $id = (int)$b['id']; $todo = implode(' ', $texto[$id] ?? []);
    $cats = emp_rubros($todo);
    if (!$cats) { $c = (string)($perfil[$id]['category'] ?? ''); $cats = [$c !== '' && $c !== 'otro' ? ($nombres[$c] ?? $c) : 'Otros']; }
    $mc = (string)($b['mun_code'] ?? '');
    return ['id'=>$id, 'name'=>$b['name'], 'town'=>dl_town_of($b), 'dc'=>substr($mc, 0, 2), 'mc'=>$mc,
      'photo'=>$b['avatar'] ? img_url('avatar', $b['avatar']) : '', 'cats'=>$cats, 'kw'=>mb_substr($todo, 0, 3000)];
  }, $bs);
}