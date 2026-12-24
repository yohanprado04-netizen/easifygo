<?php
declare(strict_types=1);
defined('CM_API') or exit;
/* Easify Go · handlers_4.php — seguir vendedores y empresas.
 *   follows.toggle  { id, on }          seguir / dejar de seguir
 *   follows.alerts  { id, alerts }      all (todo) · offers (solo ofertas) · none (silenciado)
 *   follows.info    { id }              { f: ¿lo sigo?, a: alertas, n: seguidores }
 *   follows.mine    {}                  a quién sigo
 *   users.search    { q }               buscar personas y empresas
 * Los avisos salen cuando un anuncio se aprueba o cuando se le activa una oferta (ver follow_fanout). */

const FOLLOW_MAX = 500;             // a cuántas cuentas puede seguir una persona
const FOLLOW_FANOUT_MAX = 3000;     // seguidores avisados por publicación
const FOLLOW_DAILY_MAX = 3;         // avisos de seguidores por vendedor al día (evita el spam)

/* Esquema aplicado con php bin/migrar.php (034_seguidores_sugerencias_indices.sql). */
function ensure_follow_schema(): void {}

/** ¿Se puede seguir a esta cuenta? (persona o empresa aprobada, no bloqueada, no administrador). */
function follow_target(int $id): ?array {
  $t = row("SELECT * FROM users WHERE id = ? AND role = 'user' AND blocked = 0 AND acc_status = 'ok'", [$id]);
  return $t ?: null;
}
function follow_count(int $id): int { return (int)val('SELECT COUNT(*) FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.followed_id = ? AND u.blocked = 0', [$id]); }

function h_follows_info(array $in) {
  ensure_follow_schema(); $id = (int)($in['id'] ?? 0); $u = me();
  $mine = $u ? row('SELECT alerts FROM follows WHERE follower_id = ? AND followed_id = ?', [$u['id'], $id]) : null;
  return ['f' => (bool)$mine, 'a' => $mine ? $mine['alerts'] : 'all', 'n' => follow_count($id)];
}
function h_follows_toggle(array $in) {
  ensure_follow_schema(); $u = need_user(); $id = (int)($in['id'] ?? 0); $on = !empty($in['on']);
  if ($id === (int)$u['id']) jerr('No puedes seguirte a ti mismo');
  if (!$on) { q('DELETE FROM follows WHERE follower_id = ? AND followed_id = ?', [$u['id'], $id]); return h_follows_info(['id' => $id]); }
  if (!acc_ok($u)) jerr('Tu cuenta debe estar aprobada para seguir a otras personas');
  if (!follow_target($id)) jerr('No se puede seguir a esta cuenta', 404);
  if (blocked_pair((int)$u['id'], $id)) jerr('No puedes seguir a esta cuenta');
  if ((int)val('SELECT COUNT(*) FROM follows WHERE follower_id = ?', [$u['id']]) >= FOLLOW_MAX) jerr('Ya sigues a ' . FOLLOW_MAX . ' cuentas. Deja de seguir a alguna para añadir otra.');
  rate_limit('follow|' . $u['id'], 60, 60);
  q('INSERT IGNORE INTO follows (follower_id, followed_id) VALUES (?,?)', [$u['id'], $id]);
  return h_follows_info(['id' => $id]);
}
function h_follows_alerts(array $in) {
  ensure_follow_schema(); $u = need_user(); $a = s($in, 'alerts', 6);
  if (!in_array($a, ['all', 'offers', 'none'], true)) jerr('Opción no válida');
  q('UPDATE follows SET alerts = ? WHERE follower_id = ? AND followed_id = ?', [$a, $u['id'], (int)($in['id'] ?? 0)]);
  return h_follows_info(['id' => (int)($in['id'] ?? 0)]);
}
function follow_card(array $u): array {
  return ['id' => (int)$u['id'], 'name' => $u['name'], 'uname' => $u['uname'] ?? '', 'av' => $u['avatar'] ? img_url('avatar', $u['avatar']) : '',
    'tp' => $u['acc_type'] ?? 'persona', 'mun' => $u['mun'] ?? '', 'n' => (int)($u['n_ads'] ?? 0), 'vf' => ($u['vf'] ?? '') === 'ok'];
}
function h_follows_mine(array $in) {
  ensure_follow_schema(); $u = need_user();
  $rs = rows("SELECT u.id, u.name, u.uname, u.avatar, u.acc_type, u.mun, u.vf, f.alerts,
              (SELECT COUNT(*) FROM listings l WHERE l.user_id = u.id AND l.status = 'ok' AND l.paused = 0 AND l.sold = 0) n_ads
              FROM follows f JOIN users u ON u.id = f.followed_id WHERE f.follower_id = ? AND u.blocked = 0 ORDER BY f.created_at DESC LIMIT " . FOLLOW_MAX, [$u['id']]);
  return array_map(fn($r) => follow_card($r) + ['a' => $r['alerts']], $rs);
}
function h_users_search(array $in) {
  $q = trim(s($in, 'q', 40)); $me = me();
  if (mb_strlen($q) < 2) return [];
  rate_limit('usrch|' . ($me ? $me['id'] : client_ip()), 60, 1);
  $like = '%' . addcslashes($q, '%_\\') . '%'; $pre = addcslashes($q, '%_\\') . '%';
  $qLower = mb_strtolower($q);
  $catKeys = [];
  if (defined('BIZ_CATEGORIES')) {
    foreach (BIZ_CATEGORIES as $ck => $cv) {
      if (str_contains(mb_strtolower($cv), $qLower) || str_contains($ck, $qLower)) $catKeys[] = $ck;
    }
  }
  $wantBil = (bool)preg_match('/factur|recaud|mensualidad|cuota|plan/iu', $qLower);
  $wantQuo = (bool)preg_match('/cotiz|cita|agend|servici/iu', $qLower);
  $bpConds = ['bp.razon LIKE ?']; $bpArgs = [$like];
  if ($catKeys) { $bpConds[] = 'bp.category IN (' . in_list($catKeys) . ')'; $bpArgs = array_merge($bpArgs, $catKeys); }
  if ($wantBil) $bpConds[] = 'bp.has_billing = 1';
  if ($wantQuo) $bpConds[] = 'bp.has_quotes = 1';
  $bpSql = ' OR EXISTS (SELECT 1 FROM business_profiles bp WHERE bp.user_id = u.id AND (' . implode(' OR ', $bpConds) . '))';

  $runSearch = fn(bool $withBp) => rows(
    "SELECT u.id, u.name, u.uname, u.avatar, u.acc_type, COALESCE(NULLIF(d.municipio, ''), NULLIF(u.mun, ''), d.nom_mpio) mun, u.vf,
     (SELECT COUNT(*) FROM listings l WHERE l.user_id = u.id AND l.status = 'ok' AND l.paused = 0 AND l.sold = 0) n_ads
     FROM users u LEFT JOIN divipola d ON d.cod_mpio = u.mun_code
     WHERE u.role = 'user' AND u.blocked = 0 AND u.acc_status = 'ok'
       AND (
         u.name LIKE ? OR u.uname LIKE ?
         OR (u.acc_type = 'empresa' AND u.vf = 'ok' AND (
           EXISTS (
             SELECT 1 FROM catalog_items ci
             WHERE ci.biz_id = u.id AND ci.available = 1
               AND (ci.name LIKE ? OR ci.section LIKE ? OR ci.description LIKE ?)
           )" . ($withBp ? $bpSql : '') . "
         ))
       )
     ORDER BY (u.acc_type = 'empresa') DESC, (u.name LIKE ?) DESC, n_ads DESC, u.name LIMIT 12",
    array_merge([$like, $like, $like, $like, $like], $withBp ? $bpArgs : [], [$pre])
  );
  try {
    $rs = $runSearch(true);
  } catch (Throwable) {
    $rs = $runSearch(false);
  }
  $mid = $me ? (int)$me['id'] : 0; $out = [];
  foreach ($rs as $r) {
    $id = (int)$r['id'];
    if ($id === $mid || ($mid && blocked_pair($mid, $id))) continue;
    $out[] = follow_card($r) + ['fc' => follow_count($id), 'f' => $mid ? (bool)val('SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?', [$mid, $id]) : false];   // seguidores y si ya lo sigo
  }
  return $out;
}

/** ¿El anuncio tiene una oferta vigente? */
function listing_is_offer(array $r): bool {
  $pp = (int)($r['promo_price'] ?? 0); $p = (int)($r['price'] ?? 0);
  if ($pp <= 0 || ($p > 0 && $pp >= $p)) return false;
  return empty($r['promo_until']) || strtotime((string)$r['promo_until']) > time();
}
/** Avisa a los seguidores de quien publica. Una sola vez por anuncio y tipo, con tope diario por vendedor. */
/** Avisa a quienes están cerca (mismo departamento), aunque no sigan: ofertas de negocios y eventos. Un aviso de ofertas por negocio al día. */
function near_fanout(array $r): void {
  try {
    if (($r['status'] ?? '') !== 'ok' || !empty($r['paused']) || !empty($r['sold'])) return;
    $evt = listing_sec_of($r) === 'evt';
    if (!$evt && !promo_on($r)) return;
    $sid = (int)$r['user_id']; $dep = substr((string)($r['mun_code'] ?? ''), 0, 2);
    $s = row('SELECT name, acc_type FROM users WHERE id = ?', [$sid]);
    if (strlen($dep) < 2 || !$s || (!$evt && $s['acc_type'] !== 'empresa')) return;
    if (q('INSERT IGNORE INTO near_sent (k) VALUES (?)', [$evt ? 'e' . $r['id'] : 'o' . $sid . '-' . date('Ymd')])->rowCount() === 0) return;
    $title = $evt ? 'Evento cerca de ti' : $s['name'] . ' tiene descuentos';
    $body = $r['title'] . ($r['mun'] ? ' · ' . $r['mun'] : '');
    // Los seguidores que ya recibieron su aviso no reciben otro.
    $ya = val('SELECT kind FROM follow_sent WHERE listing_id = ? LIMIT 1', [$r['id']]);
    $sin = $ya === 'offer' ? "('all','offers')" : ($ya ? "('all')" : "('')");
    $from = push_enabled() ? (int)val('SELECT COALESCE(MAX(id), 0) FROM notifications') : null;
    q("INSERT INTO notifications (user_id, title, body, data)
       SELECT u.id, ?, ?, ? FROM users u
       WHERE LEFT(u.mun_code, 2) = ? AND u.id <> ? AND u.blocked = 0
         AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = u.id AND f.followed_id = ? AND f.alerts IN $sin)
         AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE (b.blocker_id = u.id AND b.blocked_id = ?) OR (b.blocker_id = ? AND b.blocked_id = u.id))
       ORDER BY (u.mun_code = ?) DESC, u.id LIMIT 2000",
      [mb_substr($title, 0, 160), mb_substr($body, 0, 140), json_encode(['tab' => 'home', 'ad' => (int)$r['id']]), $dep, $sid, $sid, $sid, $sid, $r['mun_code']]);
    if ($from !== null) push_queue(null, $from);
  } catch (Throwable $e) { error_log('[easifygo] near_fanout: ' . $e->getMessage()); }
}
function follow_fanout(array $r): void {
  try {
    ensure_follow_schema();
    if (($r['status'] ?? '') !== 'ok' || !empty($r['paused']) || !empty($r['sold'])) return;
    $sid = (int)$r['user_id']; $kind = listing_is_offer($r) ? 'offer' : 'new';
    if (!follow_target($sid)) return;
    if ((int)val("SELECT COUNT(*) FROM follow_sent WHERE seller_id = ? AND created_at > DATE_SUB(NOW(3), INTERVAL 1 DAY)", [$sid]) >= FOLLOW_DAILY_MAX) return;
    if (q('INSERT IGNORE INTO follow_sent (listing_id, kind, seller_id) VALUES (?,?,?)', [(int)$r['id'], $kind, $sid])->rowCount() === 0) return;
    $seller = val('SELECT name FROM users WHERE id = ?', [$sid]);
    $title = $kind === 'offer' ? $seller . ' tiene una oferta' : $seller . ' publicó algo nuevo';
    $body = (string)$r['title'];
    if ($kind === 'offer' && (int)$r['price'] > 0) $body .= ' · -' . (int)round(100 - ((int)$r['promo_price'] * 100 / (int)$r['price'])) . '%';
    $alerts = $kind === 'offer' ? "('all','offers')" : "('all')";
    $from = push_enabled() ? (int)val('SELECT COALESCE(MAX(id), 0) FROM notifications') : null;
    q("INSERT INTO notifications (user_id, title, body, data)
       SELECT f.follower_id, ?, ?, ? FROM follows f JOIN users u ON u.id = f.follower_id
       WHERE f.followed_id = ? AND f.alerts IN $alerts AND u.blocked = 0
         AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE (b.blocker_id = f.follower_id AND b.blocked_id = f.followed_id) OR (b.blocker_id = f.followed_id AND b.blocked_id = f.follower_id))
       ORDER BY f.id LIMIT " . FOLLOW_FANOUT_MAX,
      [mb_substr($title, 0, 160), mb_substr($body, 0, 140), json_encode(['tab' => 'home', 'pf' => (string)$sid], JSON_UNESCAPED_UNICODE), $sid]);
    if ($from !== null) push_queue(null, $from);
  } catch (Throwable $e) { error_log('[easifygo] follow_fanout: ' . $e->getMessage()); }
}