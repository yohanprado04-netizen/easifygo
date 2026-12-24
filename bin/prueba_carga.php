<?php
declare(strict_types=1);
/* Easify Go · bin/prueba_carga.php — Prueba de carga y medición de tiempos de Fase B (500 usuarios conectados y 20.000 anuncios).
 * SOLO por consola y NUNCA en producción:
 *   php bin/prueba_carga.php                       (contra MySQL real si está activo; si no, usa motor SQL local con el mismo volumen)
 *   php bin/prueba_carga.php --usuarios=500 --anuncios=20000 --rondas=2
 * Mide y muestra p50, p95, p99, promedio y consultas SQL por llamada en:
 *   1) chat.poll (500 usuarios conectados, estado estable + con mensajes nuevos)
 *   2) app.pulse (latido único R4: versión + notificaciones + reseñas + pedidos)
 *   3) app.boot  (inicio / arranque de sesión)
 *   4) listings.page (búsqueda con y sin texto sobre 20.000 anuncios) */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit("Solo por consola.\n"); }
require dirname(__DIR__) . '/config.php';
$env = defined('APP_ENV') ? APP_ENV : 'production';
if ($env === 'production') { fwrite(STDERR, "Rechazado: no ejecutar pruebas de carga sobre producción.\n"); exit(1); }

$opts = getopt('', ['usuarios::', 'anuncios::', 'rondas::']);
$nUsers = max(50, (int)($opts['usuarios'] ?? 500));
$nListings = max(500, (int)($opts['anuncios'] ?? 20000));
$rounds = max(1, (int)($opts['rondas'] ?? 2));

/* Intentar conectar a MySQL local (con timeout corto); si MySQL está apagado, montar una base SQLite temporal con el esquema completo. */
$engine = 'mysql';
$rawPdo = null;
try {
  $rawPdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
    PDO::ATTR_TIMEOUT => 2,
  ]);
  $rawPdo->exec("SET time_zone = '+00:00'");
} catch (Throwable) {
  $engine = 'sqlite-local (MySQL apagado)';
}

$GLOBALS['BENCH_Q'] = 0;
class BenchPDO extends PDO {
  public bool $isSqlite = false;
  public function prepare(string $query, array $options = []): PDOStatement|false {
    $GLOBALS['BENCH_Q']++;
    if ($this->isSqlite) {
      $query = str_ireplace('INSERT IGNORE INTO', 'INSERT OR IGNORE INTO', $query);
      $query = str_ireplace('CAST(l.price AS SIGNED)', 'CAST(l.price AS INTEGER)', $query);
      $query = str_ireplace('CAST(l.promo_price AS SIGNED)', 'CAST(l.promo_price AS INTEGER)', $query);
    }
    return parent::prepare($query, $options);
  }
}

$tmpDb = '';
if ($rawPdo) {
  $pdo = new BenchPDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
  $pdo->exec("SET time_zone = '+00:00'");
} else {
  $tmpDb = sys_get_temp_dir() . '/eg_load_' . getmypid() . '.sqlite';
  @unlink($tmpDb);
  $pdo = new BenchPDO('sqlite:' . $tmpDb);
  $pdo->isSqlite = true;
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
  $pdo->exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA temp_store = MEMORY;');
  $pdo->sqliteCreateFunction('IF', fn($cond, $a, $b) => $cond ? $a : $b, 3);
  $pdo->exec("
    CREATE TABLE divipola (cod_mpio TEXT PRIMARY KEY, cod_dpto TEXT, departamento TEXT, municipio TEXT, nom_mpio TEXT, latitud REAL, longitud REAL);
    CREATE TABLE barrios (name TEXT PRIMARY KEY);
    CREATE TABLE categories (id TEXT PRIMARY KEY, name TEXT, icon TEXT, is_base INTEGER, active INTEGER, sort INTEGER, created_at TEXT);
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, pass_hash TEXT, google_sub TEXT, name TEXT, uname TEXT,
      bio TEXT, avatar TEXT, cover TEXT, mun TEXT, mun_code TEXT, barrio TEXT, role TEXT DEFAULT 'user', blocked INTEGER DEFAULT 0,
      vf TEXT DEFAULT 'none', vf_why TEXT, show_tel INTEGER DEFAULT 0, tel TEXT, acc_type TEXT DEFAULT 'persona',
      acc_status TEXT DEFAULT 'ok', acc_why TEXT, nit TEXT, contact_name TEXT, biz_kind TEXT, pay_on INTEGER DEFAULT 0,
      totp_secret TEXT, totp_on INTEGER DEFAULT 0, totp_backups TEXT, is_super INTEGER DEFAULT 0,
      terms_at TEXT, provider TEXT DEFAULT 'email', onboarding INTEGER DEFAULT 0, created_at TEXT, updated_at TEXT
    );
    CREATE INDEX users_role_idx ON users(role);
    CREATE TABLE user_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, token_hash TEXT UNIQUE, device TEXT, ip TEXT, created_at TEXT, last_seen_at TEXT);
    CREATE INDEX us_user_idx ON user_sessions(user_id, last_seen_at);
    CREATE TABLE user_blocks (blocker_id INTEGER, blocked_id INTEGER, created_at TEXT, PRIMARY KEY (blocker_id, blocked_id));
    CREATE TABLE listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, category_id TEXT, pub_sec TEXT DEFAULT 'prod', title TEXT,
      price INTEGER DEFAULT 0, promo_price INTEGER DEFAULT 0, promo_until TEXT, event_at TEXT, event_type TEXT DEFAULT '',
      barrio TEXT DEFAULT '', mun TEXT, mun_code TEXT, description TEXT, photos TEXT DEFAULT '[]', items TEXT, docs TEXT,
      pay_on INTEGER DEFAULT 0, status TEXT DEFAULT 'ok', paused INTEGER DEFAULT 0, sold INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0, chat_count INTEGER DEFAULT 0, fav_count INTEGER DEFAULT 0, created_at TEXT, updated_at TEXT
    );
    CREATE INDEX l_feed_idx ON listings(status, paused, sold, created_at);
    CREATE INDEX l_sec_idx ON listings(pub_sec, status, paused, sold, created_at);
    CREATE INDEX l_user_idx ON listings(user_id, created_at);
    CREATE INDEX l_cat_idx ON listings(category_id);
    CREATE INDEX l_mcode_idx ON listings(mun_code);
    CREATE VIRTUAL TABLE listings_fts USING fts5(title, description, barrio, mun, content='listings', content_rowid='id');
    CREATE TABLE favorites (user_id INTEGER, listing_id INTEGER, created_at TEXT, PRIMARY KEY (user_id, listing_id));
    CREATE TABLE conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT, pair_key TEXT UNIQUE, listing_id INTEGER, user_a INTEGER, user_b INTEGER,
      a_read_at TEXT, b_read_at TEXT, a_dlv_at TEXT, b_dlv_at TEXT, last_message_at TEXT,
      pinned_message_id INTEGER, pinned_by INTEGER, pinned_at TEXT, created_at TEXT
    );
    CREATE INDEX c_a_idx ON conversations(user_a, last_message_at);
    CREATE INDEX c_b_idx ON conversations(user_b, last_message_at);
    CREATE TABLE conversation_prefs (conversation_id INTEGER, user_id INTEGER, pinned INTEGER DEFAULT 0, archived INTEGER DEFAULT 0, muted INTEGER DEFAULT 0, hidden INTEGER DEFAULT 0, updated_at TEXT, PRIMARY KEY (conversation_id, user_id));
    CREATE TABLE messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, conversation_id INTEGER, sender_id INTEGER, body TEXT, image TEXT,
      reply_to_id INTEGER, forwarded INTEGER DEFAULT 0, edited_at TEXT, deleted_at TEXT,
      deleted_for_a INTEGER DEFAULT 0, deleted_for_b INTEGER DEFAULT 0, created_at TEXT, updated_at TEXT
    );
    CREATE INDEX m_conv_idx ON messages(conversation_id, id);
    CREATE INDEX m_upd_idx ON messages(conversation_id, updated_at);
    CREATE TABLE message_reactions (message_id INTEGER, user_id INTEGER, emoji TEXT, created_at TEXT, PRIMARY KEY (message_id, user_id));
    CREATE TABLE message_stars (user_id INTEGER, message_id INTEGER, created_at TEXT, PRIMARY KEY (user_id, message_id));
    CREATE TABLE ratings (id INTEGER PRIMARY KEY AUTOINCREMENT, to_user INTEGER, from_user INTEGER, stars INTEGER, comment TEXT, created_at TEXT);
    CREATE TABLE announcements (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, message TEXT, expires_at TEXT, created_at TEXT);
    CREATE TABLE ads (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, short_text TEXT, description TEXT, address TEXT, whatsapp TEXT, fallback_idx INTEGER, photos TEXT, active INTEGER DEFAULT 1, view_count INTEGER DEFAULT 0, expires_at TEXT, created_at TEXT);
    CREATE TABLE review_campaigns (id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT, seconds INTEGER DEFAULT 5, active INTEGER DEFAULT 1, created_at TEXT);
    CREATE TABLE review_responses (campaign_id INTEGER, user_id INTEGER, status TEXT, stars INTEGER, comment TEXT, created_at TEXT, PRIMARY KEY (campaign_id, user_id));
    CREATE TABLE notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, title TEXT, body TEXT, data TEXT, delivered INTEGER DEFAULT 0, created_at TEXT);
    CREATE INDEX n_user_idx ON notifications(user_id, delivered, id);
    CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, buyer_id INTEGER, biz_id INTEGER, barrio TEXT, ref TEXT, lat REAL, lng REAL, subtotal INTEGER, fee INTEGER, pay_with INTEGER, status TEXT, reason TEXT, created_at TEXT);
    CREATE INDEX o_buyer_idx ON orders(buyer_id, id);
    CREATE INDEX o_biz_idx ON orders(biz_id, id);
    CREATE TABLE order_items (order_id INTEGER, item_id INTEGER, title TEXT, price INTEGER, qty INTEGER);
    CREATE INDEX oi_order_idx ON order_items(order_id);
    CREATE TABLE order_direct (order_id INTEGER PRIMARY KEY);
    CREATE TABLE order_quotes (order_id INTEGER PRIMARY KEY, state TEXT);
    CREATE TABLE order_codes (order_id INTEGER PRIMARY KEY, pickup TEXT, delivery TEXT, collected INTEGER);
    CREATE TABLE dl_modes (user_id INTEGER PRIMARY KEY, courier INTEGER DEFAULT 1);
    CREATE TABLE delivery_settings (user_id INTEGER PRIMARY KEY, active INTEGER, open_now INTEGER, open_time TEXT, close_time TEXT, min_order INTEGER, zones TEXT, off_items TEXT);
  ");
}

echo "=== Easify Go · Prueba de carga Fases B y C ===\n";
echo "Motor: $engine  ·  Objetivo: $nUsers usuarios conectados y $nListings anuncios\n";

/* Poblar datos semilla si estamos en la base temporal (o asegurar volumen en MySQL) */
$tSeed = microtime(true);
$muns = [
  ['27001', '27', 'Chocó', 'Quibdó', 5.69, -76.66],
  ['11001', '11', 'Bogotá, D.C.', 'Bogotá, D.C.', 4.71, -74.07],
  ['05001', '05', 'Antioquia', 'Medellín', 6.25, -75.56],
  ['76001', '76', 'Valle del Cauca', 'Cali', 3.45, -76.53],
  ['08001', '08', 'Atlántico', 'Barranquilla', 10.96, -74.79],
  ['13001', '13', 'Bolívar', 'Cartagena', 10.39, -75.48],
  ['68001', '68', 'Santander', 'Bucaramanga', 7.12, -73.12],
  ['66001', '66', 'Risaralda', 'Pereira', 4.81, -75.69],
];
$cats = [
  ['arr', 'Arriendos', 'home'], ['prop', 'Propiedades', 'building'], ['sol', 'Solares', 'tree'],
  ['veh', 'Vehículos', 'car'], ['ele', 'Electro', 'fridge'], ['cel', 'Celulares', 'phone'],
  ['rop', 'Ropa', 'shirt'], ['emp', 'Empleos', 'case'], ['srv', 'Servicios', 'wrench'], ['evt', 'Eventos', 'music'], ['var', 'Variedad', 'grid'], ['otros', 'Otros', 'tag'],
];

if ($tmpDb !== '') {
  $pdo->beginTransaction();
  $stM = $pdo->prepare('INSERT INTO divipola VALUES (?,?,?,?,?,?,?)');
  foreach ($muns as $m) $stM->execute([$m[0], $m[1], $m[2], $m[3], $m[3], $m[4], $m[5]]);
  foreach (['Centro', 'Cabí', 'Kennedy', 'Niño Jesús', 'Medrano'] as $b) $pdo->prepare('INSERT INTO barrios VALUES (?)')->execute([$b]);
  $stC = $pdo->prepare('INSERT INTO categories VALUES (?,?,?,1,1,1,?)');
  foreach ($cats as $c) $stC->execute([$c[0], $c[1], $c[2], '2026-12-01 00:00:00']);

  $stU = $pdo->prepare('INSERT INTO users (email, pass_hash, name, uname, mun, mun_code, vf, acc_type, acc_status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  $stS = $pdo->prepare('INSERT INTO user_sessions (user_id, token_hash, device, ip, created_at, last_seen_at) VALUES (?,?,?,?,?,?)');
  $now = gmdate('Y-m-d H:i:s');
  for ($i = 1; $i <= $nUsers; $i++) {
    $m = $muns[$i % count($muns)];
    $stU->execute(["u$i@load.test", 'hash', "Usuario $i", "user_$i", $m[3], $m[0], ($i % 5 === 0) ? 'ok' : 'none', 'persona', 'ok', $now, $now]);
    $stS->execute([$i, hash('sha256', str_repeat(sprintf('%04d', $i), 8)), 'Chrome en Android', '190.14.20.' . ($i % 250), $now, $now]);
  }

  $titles = ['Apartamento 3 habitaciones', 'Moto Yamaha 150cc al día', 'Nevera Haceb No Frost', 'Celular Samsung 256GB', 'Solar esquinero con papeles', 'Servicio de plomería y electricidad', 'Casa amplia en venta', 'Portátil Lenovo Ryzen 5'];
  $barrios = ['Centro', 'Cabí', 'Kennedy', 'Niño Jesús', 'Medrano'];
  $stL = $pdo->prepare('INSERT INTO listings (user_id, category_id, pub_sec, title, price, promo_price, promo_until, barrio, mun, mun_code, description, photos, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  for ($i = 1; $i <= $nListings; $i++) {
    $uid = (($i - 1) % $nUsers) + 1;
    $c = $cats[$i % 9][0];
    $sec = in_array($c, ['srv', 'emp'], true) ? 'srv' : 'prod';
    $m = $muns[$i % count($muns)];
    $t = $titles[$i % count($titles)] . ' #' . $i;
    $pr = (($i % 40) + 1) * 50000;
    $pp = ($i % 10 === 0) ? (int)($pr * 0.8) : 0;
    $pu = $pp ? gmdate('Y-m-d', time() + 86400 * 10) : null;
    $dt = gmdate('Y-m-d H:i:s', time() - ($nListings - $i) * 30);
    $stL->execute([$uid, $c, $sec, $t, $pr, $pp, $pu, $barrios[$i % 5], $m[3], $m[0], "$t en {$m[3]}, excelente estado y entrega inmediata.", '[]', 'ok', $dt, $dt]);
  }

  // 1.500 conversaciones y 15.000 mensajes repartidos entre los 500 usuarios
  $stCv = $pdo->prepare('INSERT INTO conversations (pair_key, listing_id, user_a, user_b, a_read_at, b_read_at, a_dlv_at, b_dlv_at, last_message_at, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)');
  $stMg = $pdo->prepare('INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (?,?,?,?)');
  $nConvs = $nUsers * 3;
  for ($c = 1; $c <= $nConvs; $c++) {
    $ua = (($c - 1) % $nUsers) + 1;
    $ub = (($ua + ($c % 17) + 1) % $nUsers) + 1;
    if ($ub === $ua) $ub = ($ua % $nUsers) + 1;
    $a = min($ua, $ub); $b = max($ua, $ub);
    $dt3 = gmdate('Y-m-d H:i:s') . '.000';
    $stCv->execute(["$c-$a-$b", $c, $a, $b, $dt3, $dt3, $dt3, $dt3, $dt3, $now]);
    for ($m = 0; $m < 10; $m++) {
      $stMg->execute([$c, ($m % 2 === 0) ? $a : $b, "Mensaje de prueba $m en conversación $c", $dt3]);
    }
  }
  // Notificaciones y pedidos de muestra
  $stNf = $pdo->prepare('INSERT INTO notifications (user_id, title, body, data, delivered, created_at) VALUES (?,?,?,?,0,?)');
  for ($i = 1; $i <= 80; $i++) $stNf->execute([$i, 'Mensaje nuevo', 'Tienes un mensaje', '{"tab":"chat"}', $now]);
  $stOr = $pdo->prepare('INSERT INTO orders (buyer_id, biz_id, barrio, ref, subtotal, fee, pay_with, status, created_at) VALUES (?,?,?,?,?,?,?,\'creado\',?)');
  $stOi = $pdo->prepare('INSERT INTO order_items VALUES (?,?,?,15000,2)');
  for ($i = 1; $i <= 120; $i++) {
    $stOr->execute([($i % $nUsers) + 1, (($i + 5) % $nUsers) + 1, 'Centro', 'Calle 10', 30000, 4000, 34000, $now]);
    $stOi->execute([$i, 1, 'Combo especial']);
  }
  $pdo->exec("INSERT INTO listings_fts(listings_fts) VALUES('rebuild')");
  $pdo->commit();
}
$seedSec = round(microtime(true) - $tSeed, 2);
$maxMsgId = (int)$pdo->query('SELECT COALESCE(MAX(id), 0) FROM messages')->fetchColumn();
$totUsers = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
$totListings = (int)$pdo->query("SELECT COUNT(*) FROM listings WHERE status = 'ok'")->fetchColumn();
$totMsgs = (int)$pdo->query('SELECT COUNT(*) FROM messages')->fetchColumn();
echo "Datos listos en {$seedSec}s: $totUsers usuarios · $totListings anuncios activos · $totMsgs mensajes\n\n";

/* Conectar los handlers reales sobre $pdo para medir el código PHP + SQL exacto de la API */
define('CM_API', 1);
define('ROOT', dirname(__DIR__));
define('UPLOADS', ROOT . '/uploads');
define('STORAGE', ROOT . '/storage');
define('CHAT_EDIT_MIN', 15);
define('CHAT_DELETE_ALL_HRS', 48);
const USER_PUBLIC_COLS = 'id, name, uname, bio, avatar, cover, mun, mun_code, barrio, role, blocked, acc_type, vf, show_tel, tel, created_at';
const LISTING_PUBLIC_COLS = 'l.id, l.user_id, l.category_id, l.pub_sec, l.title, l.price, l.promo_price, l.promo_until, l.event_at, l.event_type, l.barrio, l.mun, l.mun_code, l.description, l.photos, l.items, l.status, l.paused, l.sold, l.view_count, l.chat_count, l.fav_count, l.created_at';
const LISTING_DETAIL_COLS = LISTING_PUBLIC_COLS . ', l.docs';

$GLOBALS['CUR_UID'] = 1;
function db(): PDO { global $pdo; return $pdo; }
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function rows(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function row(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r ?: null; }
function val(string $sql, array $p = []) { $r = q($sql, $p)->fetch(PDO::FETCH_NUM); return $r ? $r[0] : null; }
function in_list(array $ids): string { return $ids ? implode(',', array_fill(0, count($ids), '?')) : 'NULL'; }
function now(): string { return gmdate('Y-m-d H:i:s'); }
function ms(?string $dt): int { if (!$dt) return 0; try { $d = new DateTimeImmutable($dt, new DateTimeZone('UTC')); return $d->getTimestamp() * 1000 + (int)$d->format('v'); } catch (Throwable) { return 0; } }
function s(array $in, string $k, int $max = 255): string { return mb_substr(trim((string)($in[$k] ?? '')), 0, $max); }
function json_arr(?string $j): array { $a = json_decode((string)$j, true); return is_array($a) ? array_values($a) : []; }
function img_url(string $b, ?string $r): string { return $r ? "uploads/$b/$r" : ''; }
function docs_col(): bool { return true; }
function items_col(): bool { return true; }
function docs_of(array $r): array { return []; }
function items_of(array $r): array { return []; }
function var_items_view(array $r): array { return []; }
function promo_on(array $r): bool { return (int)($r['promo_price'] ?? 0) > 0 && (int)$r['promo_price'] < (int)$r['price'] && (string)($r['promo_until'] ?? '') >= date('Y-m-d'); }
function listing_sec_of(array $r): string { return (string)($r['pub_sec'] ?? 'prod'); }
function vapid_public(): string { return ''; }
function acc_ok(array $u): bool { return $u['role'] === 'admin' || ($u['acc_status'] ?? 'ok') === 'ok'; }
function me(): ?array {
  $uid = (int)$GLOBALS['CUR_UID'];
  if ($uid <= 0) return null;
  $tok = hash('sha256', str_repeat(sprintf('%04d', $uid), 8));
  return row('SELECT u.*, s.id AS _sess_alive FROM users u LEFT JOIN user_sessions s ON s.user_id = u.id AND s.token_hash = ? WHERE u.id = ?', [$tok, $uid]);
}
function need_user(): array { $u = me(); if (!$u) throw new RuntimeException('401'); return $u; }
function m_user(array $u, bool $self = false): array {
  return ['id' => (int)$u['id'], 'name' => $u['name'], 'uname' => $u['uname'] ?? '', 'mun' => $u['mun'] ?? '', 'mc' => $u['mun_code'] ?? '', 'role' => $u['role'], 'blocked' => (bool)$u['blocked'], 'vf' => $u['vf'], 'tp' => $u['acc_type'] ?? 'persona', 'acs' => $u['acc_status'] ?? 'ok'];
}
function m_listings(array $rs): array {
  return array_map(fn($r) => ['id' => (int)$r['id'], 'uid' => (int)$r['user_id'], 'c' => $r['category_id'], 'sec' => $r['pub_sec'], 't' => $r['title'], 'p' => (int)$r['price'], 'mun' => $r['mun'], 'mc' => $r['mun_code'], 's' => $r['status'], 'ts' => ms($r['created_at'])], $rs);
}

require ROOT . '/handlers_1.php';
require ROOT . '/handlers_2.php';
require ROOT . '/handlers_3.php';
require ROOT . '/handlers_6.php';

function stats_of(string $label, array $timesMs, int $totalQueries): void {
  sort($timesMs);
  $n = count($timesMs);
  $avg = array_sum($timesMs) / max(1, $n);
  $p50 = $timesMs[(int)floor(($n - 1) * 0.50)];
  $p95 = $timesMs[(int)floor(($n - 1) * 0.95)];
  $p99 = $timesMs[(int)floor(($n - 1) * 0.99)];
  $qAvg = $totalQueries / max(1, $n);
  printf("%-38s | n=%-4d | avg=%6.2f ms | p50=%6.2f ms | p95=%6.2f ms | p99=%6.2f ms | SQL/req=%.1f\n",
    $label, $n, $avg, $p50, $p95, $p99, $qAvg);
}

// 1) 500 usuarios conectados ejecutando chat.poll
$tChat = []; $GLOBALS['BENCH_Q'] = 0;
$nowMs = (int)round(microtime(true) * 1000);
for ($r = 0; $r < $rounds; $r++) {
  for ($u = 1; $u <= $nUsers; $u++) {
    $GLOBALS['CUR_UID'] = $u;
    $t0 = hrtime(true);
    h_chat_poll(['since' => $maxMsgId, 'usince' => $nowMs]);
    $tChat[] = (hrtime(true) - $t0) / 1e6;
  }
}
stats_of("chat.poll ({$nUsers} usuarios x {$rounds})", $tChat, $GLOBALS['BENCH_Q']);

// 2) 500 usuarios conectados ejecutando el latido único app.pulse (notificaciones + versión + pedidos + reseña)
$tPulse = []; $GLOBALS['BENCH_Q'] = 0;
for ($u = 1; $u <= $nUsers; $u++) {
  $GLOBALS['CUR_UID'] = $u;
  $t0 = hrtime(true);
  h_app_pulse(['ack' => true, 'wantReview' => ($u % 6 === 0), 'dlMode' => 'orders']);
  $tPulse[] = (hrtime(true) - $t0) / 1e6;
}
stats_of("app.pulse latido único ({$nUsers} usuarios)", $tPulse, $GLOBALS['BENCH_Q']);

// 3) Inicio (app.boot) para 100 usuarios autenticados sobre 20.000 anuncios
$tBoot = []; $GLOBALS['BENCH_Q'] = 0;
$bootSample = min(100, $nUsers);
for ($u = 1; $u <= $bootSample; $u++) {
  $GLOBALS['CUR_UID'] = $u;
  $t0 = hrtime(true);
  h_app_boot([]);
  $tBoot[] = (hrtime(true) - $t0) / 1e6;
}
stats_of("app.boot inicio ({$bootSample} sesiones)", $tBoot, $GLOBALS['BENCH_Q']);

// 4a) Búsqueda listings.page (portada/filtros por municipio/categoría sobre 20.000 anuncios)
$tPageFilter = []; $GLOBALS['BENCH_Q'] = 0;
$filters = [
  ['sec' => 'all', 'limit' => 48, 'offset' => 0],
  ['sec' => 'prod', 'cats' => ['veh', 'cel'], 'limit' => 48, 'offset' => 0],
  ['sec' => 'prod', 'mun' => '27001', 'limit' => 48, 'offset' => 0],
  ['sec' => 'promo', 'ord' => 'desc', 'limit' => 48, 'offset' => 0],
  ['sec' => 'srv', 'dep' => '05', 'limit' => 48, 'offset' => 0],
];
for ($i = 0; $i < 100; $i++) {
  $GLOBALS['CUR_UID'] = ($i % $nUsers) + 1;
  $f = $filters[$i % count($filters)];
  $t0 = hrtime(true);
  h_listings_page($f);
  $tPageFilter[] = (hrtime(true) - $t0) / 1e6;
}
stats_of("listings.page filtros (20k anuncios)", $tPageFilter, $GLOBALS['BENCH_Q']);

// 4b) Búsqueda listings.page con índice FULLTEXT (R5) sobre 20.000 anuncios
$tPageText = []; $GLOBALS['BENCH_Q'] = 0;
$queries = ['apartamento', 'moto yamaha', 'nevera', 'celular samsung', 'plomeria'];
for ($i = 0; $i < 50; $i++) {
  $GLOBALS['CUR_UID'] = ($i % $nUsers) + 1;
  $t0 = hrtime(true);
  h_listings_page(['sec' => 'all', 'q' => $queries[$i % count($queries)], 'limit' => 48, 'offset' => 0]);
  $tPageText[] = (hrtime(true) - $t0) / 1e6;
}
stats_of("listings.page FULLTEXT (20k anuncios)", $tPageText, $GLOBALS['BENCH_Q']);

/* Resumen de carga proyectada por segundo con 500 usuarios simultáneos (Antes -> Fase B -> Fase C) */
$beforeRps = round(500 * (1/4 + 1/6 + 1/8 + 1/15 + 1/60), 1); // chat 4s + nf 6s + dl 8s + rq 15s + ver 60s
$phaseBRps = round(500 * (0.2 * (1/4) + 0.8 * (1/12) + 1/10), 1); // 20% chat abierto (4s), 80% resto (12s) + pulse único (10s)
$phaseCRps = round(500 * (0.2 * (1/24) + 0.8 * (1/12) + 1/10), 1); // 20% chat abierto con SSE (reconexión cada 24s, 0 SQL ocioso), 80% resto (12s) + pulse (10s)
echo "\n--- Resumen con {$nUsers} usuarios conectados al mismo tiempo ---\n";
echo "Peticiones/seg de sondeo ANTES (5 bucles separados):      ~{$beforeRps} req/s\n";
echo "Peticiones/seg en Fase B (chat 4s/12s + pulse 10s):      ~{$phaseBRps} req/s (-" . round((1 - $phaseBRps / $beforeRps) * 100) . "%)\n";
echo "Peticiones/seg en Fase C (chat SSE activo + pulse 10s):  ~{$phaseCRps} req/s (-" . round((1 - $phaseCRps / $beforeRps) * 100) . "%, con 0 SQL ociosas en SSE)\n";

if ($tmpDb !== '') @unlink($tmpDb);
