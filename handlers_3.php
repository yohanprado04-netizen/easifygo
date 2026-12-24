<?php
declare(strict_types=1);
defined('CM_API') or exit;
/* handlers_3.php — arranque en una sola petición (app.boot), perfiles por lote y alta de administradores.
 * Se agregó para conectar el frontend (store.js) sin hacer una petición por cada dato. */

const BOOT_FEED_MAX   = 500;   // anuncios activos que se cargan al arrancar (luego: paginación con listings.feed)
const BOOT_MSGS_EACH  = 30;    // últimos mensajes por conversación al arrancar
const MANY_MAX        = 200;   // ids por petición en profiles.many

/* ------------------------------------------------------------ perfiles por lote */
/** profiles.many { ids:[…] } -> perfiles públicos (un solo SELECT). Ignora ids repetidos o inexistentes. */
function h_profiles_many(array $in) {
  $ids = array_values(array_unique(array_filter(array_map('intval', is_array($in['ids'] ?? null) ? $in['ids'] : []), fn($i) => $i > 0)));
  $ids = array_slice($ids, 0, MANY_MAX);
  if (!$ids) return [];
  return array_map(fn($u) => m_user($u), rows('SELECT ' . USER_PUBLIC_COLS . ' FROM users WHERE id IN (' . in_list($ids) . ')', $ids));
}

/* ------------------------------------------------------------ administradores */
/** admin.createAdmin { name, email, password } — crea la cuenta ya como administrador (clave ≥ 8). */
function h_admin_createAdmin(array $in) {
  $a = need_admin();
  $name = s($in, 'name', 40); $email = norm_email(s($in, 'email')); $pass = (string)($in['password'] ?? '');
  if ($name === '') jerr('Escribe el nombre');
  if (!valid_email($email)) jerr('Correo no válido');
  pass_rule($pass);
  if (val('SELECT 1 FROM users WHERE email = ?', [$email])) jerr('Ese correo ya existe');
  q("INSERT INTO users (email, pass_hash, name, uname, role, acc_status, terms_at) VALUES (?,?,?,?, 'admin', 'ok', ?)",
    [$email, password_hash($pass, PASSWORD_DEFAULT), $name, free_uname(explode('@', $email)[0]), now()]);
  $id = (int)db()->lastInsertId();
  log_act('adm', 'Creó un administrador: ' . $name);
  return m_user(row('SELECT * FROM users WHERE id = ?', [$id]), true);
}

/** admin.resetMetrics — pone en cero los contadores globales de la sección Métricas. */
function h_admin_resetMetrics(array $in) {
  need_admin();
  q('DELETE FROM metrics');
  log_act('met', 'Reinició los contadores de métricas');
  return true;
}

/* ------------------------------------------------------------ arranque */
/** Últimos mensajes de cada conversación, agrupados por id de conversación (respeta eliminados para mí e incluye el mensaje fijado). */
function boot_messages(array $convIds, int $me, array $pinIds = []): array {
  if (!$convIds) return [];
  $inC = in_list($convIds);
  $rs = rows("SELECT x.* FROM (
      SELECT m.id, m.conversation_id, m.sender_id, m.body, m.image, m.reply_to_id, m.forwarded, m.edited_at, m.deleted_at, m.created_at,
             ROW_NUMBER() OVER (PARTITION BY m.conversation_id ORDER BY m.id DESC) rn
      FROM messages m JOIN conversations c ON c.id = m.conversation_id
      WHERE m.conversation_id IN ($inC) AND IF(c.user_a = ?, m.deleted_for_a, m.deleted_for_b) = 0
    ) x WHERE x.rn <= " . BOOT_MSGS_EACH . " ORDER BY x.id", array_merge($convIds, [$me]));
  $have = [];
  foreach ($rs as $m) $have[(int)$m['id']] = true;
  $missingPins = array_values(array_unique(array_filter($pinIds, fn($pid) => $pid > 0 && empty($have[$pid]))));
  if ($missingPins) {
    $prs = rows('SELECT m.id, m.conversation_id, m.sender_id, m.body, m.image, m.reply_to_id, m.forwarded, m.edited_at, m.deleted_at, m.created_at
                 FROM messages m JOIN conversations c ON c.id = m.conversation_id
                 WHERE m.id IN (' . in_list($missingPins) . ') AND IF(c.user_a = ?, m.deleted_for_a, m.deleted_for_b) = 0',
                 array_merge($missingPins, [$me]));
    if ($prs) {
      $rs = array_merge($rs, $prs);
      usort($rs, fn($a, $b) => (int)$a['id'] <=> (int)$b['id']);
    }
  }
  $hyd = hydrate_msgs($rs, $me);
  $out = [];
  foreach ($rs as $idx => $m) $out[(int)$m['conversation_id']][] = $hyd[$idx];
  return $out;
}

/** app.boot — todo lo que la app necesita para pintar la primera pantalla, en UNA petición.
 *  Visitante: catálogos, avisos, publicidad y anuncios activos.
 *  Con sesión: además mi perfil, favoritos, mis anuncios, mis chats, bloqueos y calificaciones visibles.
 *  Administrador: además pendientes, reportes, usuarios, verificaciones, bitácora, métricas y reseñas. */
function h_app_boot(array $in) {
  $u = me(); $uid = $u ? (int)$u['id'] : 0; $admin = $u && $u['role'] === 'admin';

  /* anuncios: activos + los míos + mis favoritos + (admin) pendientes, sin repetir */
  $ls = search_listings(['limit' => BOOT_FEED_MAX], BOOT_FEED_MAX);
  $favIds = []; $blocks = ['iBlocked' => [], 'blockedMe' => []];
  if ($u) {
    foreach (array_merge(h_listings_mine([]), h_favorites_list([]), $admin ? h_listings_pending([]) : []) as $l) {
      $ls[] = $l;
    }
    $favIds = h_favorites_ids([]);
    $blocks = h_profiles_blockedIds([]);
  }
  $byId = []; foreach ($ls as $l) $byId[$l['id']] = $l;
  $ls = array_values($byId);
  usort($ls, fn($a, $b) => $b['ts'] <=> $a['ts'] ?: $b['id'] <=> $a['id']);

  /* chats */
  $chats = [];
  if ($u) {
    $list = h_chat_list([]);
    $pins = array_values(array_filter(array_map(fn($c) => (int)($c['pin'] ?? 0), $list)));
    $msgs = boot_messages(array_map(fn($c) => (int)$c['id'], $list), $uid, $pins);
    foreach ($list as $c) $chats[] = ['id' => $c['id'], 'lid' => $c['lid'], 'listingTitle' => $c['listingTitle'], 'other' => $c['other'], 'unread' => $c['unread'], 'rd' => $c['rd'] ?? 0, 'pin' => $c['pin'] ?? null, 'm' => $msgs[$c['id']] ?? []];
  }

  /* personas: dueños de anuncios, contactos del chat y yo. El administrador recibe todas las cuentas. */
  $users = [];
  if ($admin) {
    $users = h_admin_users([]);
  } else {
    $ids = [];
    foreach ($ls as $l) $ids[] = (int)$l['uid'];
    foreach ($chats as $c) $ids[] = (int)$c['other']['id'];
    foreach ($blocks['iBlocked'] as $i) $ids[] = (int)$i;
    $ids = array_values(array_unique(array_filter($ids)));
    $users = $ids ? array_map(fn($x) => m_user($x), rows('SELECT ' . USER_PUBLIC_COLS . ' FROM users WHERE id IN (' . in_list($ids) . ')', $ids)) : [];
    if ($u) $users[] = m_user($u, true);
  }

  /* calificaciones (anónimas: nunca traen quién las dio; "mine" marca las mías) */
  $uIds = array_values(array_unique(array_map(fn($x) => (int)$x['id'], $users)));
  $ratings = [];
  if ($uIds) {
    foreach (rows('SELECT id, to_user, from_user, stars, comment, created_at FROM ratings WHERE to_user IN (' . in_list($uIds) . ') ORDER BY id DESC', $uIds) as $r) {
      $ratings[] = ['id' => (int)$r['id'], 'to' => (int)$r['to_user'], 'n' => (int)$r['stars'], 't' => $r['comment'] ?? '', 'ts' => ms($r['created_at']), 'mine' => (int)$r['from_user'] === $uid];
    }
  }

  $out = [
    'now'      => (int)round(microtime(true) * 1000),
    'google'   => GOOGLE_CLIENT_ID,   // público por diseño; '' = acceso con Google desactivado
    'vapid'    => vapid_public(),     // llave pública para las notificaciones push; '' = push apagado
    'me'       => $u ? m_user($u, true) : null,
    'cats'     => h_catalog_categories(['all' => $admin]),
    'deps'     => h_catalog_departments([]),
    'mun'      => h_catalog_municipalities([]),
    'barrios'  => h_catalog_barrios([]),
    'notices'  => $admin ? h_content_announcementsAll([]) : h_content_announcements([]),
    'ads'      => h_content_ads(['all' => $admin]),
    'listings' => $ls,
    'users'    => $users,
    'ratings'  => $ratings,
    'favs'     => $favIds,
    'blocks'   => $blocks,
    'chats'    => $chats,
    'reviews'  => [],
    'admin'    => null,
  ];

  if ($u && !$admin) {   // reseñas de la app que aún no he visto
    $out['reviews'] = array_map(fn($c) => ['id' => (int)$c['id'], 't' => $c['question'], 'sec' => (int)$c['seconds'], 'dts' => ms($c['created_at'])],
      rows('SELECT c.id, c.question, c.seconds, c.created_at FROM review_campaigns c WHERE c.active = 1 AND NOT EXISTS (SELECT 1 FROM review_responses r WHERE r.campaign_id = c.id AND r.user_id = ?) ORDER BY c.created_at DESC', [$uid]));
  }
  if ($admin) {
    $out['admin'] = [
      'pending'  => array_values(array_filter($ls, fn($l) => $l['s'] === 'pend')),
      'reports'  => h_reports_list([]),
      'vf'       => h_verification_pending([]),
      'activity' => h_admin_activity(['limit' => 100]),
      'metrics'  => h_admin_metrics([]),
      'reviews'  => h_reviews_results([]),
      'counts'   => h_listings_counts([]),
    ];
  }
  return $out;
}

/** Latido único (R4): reúne en 1 sola llamada versión publicada, notificaciones pendientes (con entrega opcional en el mismo viaje),
 *  reseña pendiente y pedidos/repartidor, reemplazando los sondeos separados nfFlush, rqSync, verCheck y refrescar. */
function h_app_pulse(array $in) {
  require_once __DIR__ . '/version.php';
  $ver = function_exists('apcu_enabled') && apcu_enabled() ? apcu_fetch('eg_ver_pulse', $hit) : ($GLOBALS['EG_VER_CACHE'] ?? false);
  if (!$ver) {
    $ver = eg_version();
    $GLOBALS['EG_VER_CACHE'] = $ver;
    if (function_exists('apcu_enabled') && apcu_enabled()) apcu_store('eg_ver_pulse', $ver, 15);
  }
  $u = me();
  if (!$u) return ['auth' => false, 'ver' => $ver];

  $nfs = h_notifications_pending([]);
  if ($nfs && !empty($in['ack'])) {
    $nids = array_map(fn($n) => (int)$n['id'], $nfs);
    q('UPDATE notifications SET delivered = 1 WHERE user_id = ? AND id IN (' . in_list($nids) . ')', array_merge([$u['id']], $nids));
  }

  $out = [
    'auth'          => true,
    'ver'           => $ver,
    'notifications' => $nfs,
    'review'        => null,
    'orders'        => null,
    'bills'         => null,
    'courier'       => null,
  ];
  if (!empty($in['wantReview']) && $u['role'] !== 'admin' && empty($u['blocked']) && empty($u['onboarding'])) {
    $out['review'] = h_reviews_nextPending([]);
  }
  $dlMode = (string)($in['dlMode'] ?? '');
  if ($dlMode === 'orders') {
    $out['orders'] = h_dl_list([]);
    if (function_exists('h_bill_list')) {
      try { $out['bills'] = h_bill_list([]); } catch (Throwable) { $out['bills'] = []; }
    }
  } elseif ($dlMode === 'courier') {
    $out['courier'] = h_dl_courier([]);
  }
  return $out;
}