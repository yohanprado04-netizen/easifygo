<?php
declare(strict_types=1);
defined('CM_API') or exit;
/* handlers_2.php — chat, calificaciones, reportes, avisos/publicidad, reseñas, notificaciones, verificación, administración */

/* =============================================================== CHAT */
const CHAT_REACT_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏', '🔥', '👏'];

/** Garantiza que las columnas y tablas de funciones avanzadas del chat existan aunque las migraciones 016–020 no se hayan corrido aún. */
function ensure_chat_schema(): void {
  static $done = false;
  if ($done) return;
  $done = true;
  try {
    if (!val("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'reply_to_id'")) {
      $alters = [
        "ALTER TABLE messages ADD COLUMN reply_to_id BIGINT UNSIGNED NULL AFTER image",
        "ALTER TABLE messages ADD COLUMN forwarded TINYINT(1) NOT NULL DEFAULT 0 AFTER reply_to_id",
        "ALTER TABLE messages ADD COLUMN edited_at DATETIME(3) NULL AFTER forwarded",
        "ALTER TABLE messages ADD COLUMN deleted_at DATETIME(3) NULL AFTER edited_at",
        "ALTER TABLE messages ADD COLUMN deleted_for_a TINYINT(1) NOT NULL DEFAULT 0 AFTER deleted_at",
        "ALTER TABLE messages ADD COLUMN deleted_for_b TINYINT(1) NOT NULL DEFAULT 0 AFTER deleted_for_a",
        "ALTER TABLE messages ADD COLUMN updated_at DATETIME(3) NULL AFTER created_at",
        "ALTER TABLE messages ADD KEY m_upd_idx (conversation_id, updated_at)",
      ];
      foreach ($alters as $sql) { try { db()->exec($sql); } catch (Throwable) {} }
    }
    if (!val("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conversations' AND COLUMN_NAME = 'pinned_message_id'")) {
      foreach ([
        "ALTER TABLE conversations ADD COLUMN pinned_message_id BIGINT UNSIGNED NULL AFTER last_message_at",
        "ALTER TABLE conversations ADD COLUMN pinned_by BIGINT UNSIGNED NULL AFTER pinned_message_id",
        "ALTER TABLE conversations ADD COLUMN pinned_at DATETIME(3) NULL AFTER pinned_by",
      ] as $sql) { try { db()->exec($sql); } catch (Throwable) {} }
    }
    if (!val("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conversations' AND COLUMN_NAME = 'a_dlv_at'")) {
      foreach ([
        "ALTER TABLE conversations ADD COLUMN a_dlv_at DATETIME(3) NULL",
        "ALTER TABLE conversations ADD COLUMN b_dlv_at DATETIME(3) NULL",
      ] as $sql) { try { db()->exec($sql); } catch (Throwable) {} }
    }
    db()->exec("CREATE TABLE IF NOT EXISTS conversation_prefs (
      conversation_id BIGINT UNSIGNED NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      pinned TINYINT(1) NOT NULL DEFAULT 0,
      archived TINYINT(1) NOT NULL DEFAULT 0,
      muted TINYINT(1) NOT NULL DEFAULT 0,
      hidden TINYINT(1) NOT NULL DEFAULT 0,
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      PRIMARY KEY (conversation_id, user_id),
      KEY cp_user_idx (user_id),
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    db()->exec("CREATE TABLE IF NOT EXISTS message_reactions (
      message_id BIGINT UNSIGNED NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      emoji VARCHAR(16) NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (message_id, user_id),
      KEY mr_user_idx (user_id),
      FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    db()->exec("CREATE TABLE IF NOT EXISTS message_stars (
      user_id BIGINT UNSIGNED NOT NULL,
      message_id BIGINT UNSIGNED NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (user_id, message_id),
      KEY ms_msg_idx (message_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    if (!val("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'reports' AND COLUMN_NAME = 'target_message_id'")) {
      foreach ([
        "ALTER TABLE reports MODIFY COLUMN type ENUM('ad','user','app','msg') NOT NULL",
        "ALTER TABLE reports ADD COLUMN target_message_id BIGINT UNSIGNED NULL AFTER target_user_id",
      ] as $sql) { try { db()->exec($sql); } catch (Throwable) {} }
    }
  } catch (Throwable $e) {
    error_log('[easifygo] ensure_chat_schema: ' . $e->getMessage());
  }
}

function conv_of(int $id, array $u): array {
  ensure_chat_schema();
  $c = row('SELECT * FROM conversations WHERE id = ? AND (user_a = ? OR user_b = ?)', [$id, $u['id'], $u['id']]);
  if (!$c) jerr('Conversación no encontrada', 404);
  return $c;
}
function conv_other(array $c, array $u): int { return (int)$c['user_a'] === (int)$u['id'] ? (int)$c['user_b'] : (int)$c['user_a']; }
function conv_del_col(array $c, int $me): string { return (int)$c['user_a'] === $me ? 'deleted_for_a' : 'deleted_for_b'; }

/** Copia física de una imagen de chat hacia la carpeta de la conversación destino (permite reenviar imágenes privadas con seguridad). */
function copy_chat_image(string $srcRel, int $destConvId): string {
  if (!safe_rel($srcRel)) jerr('No se pudo reenviar la imagen');
  [$base] = bucket('chat');
  $srcFile = $base . '/' . $srcRel;
  if (!is_file($srcFile)) jerr('La imagen original ya no está disponible');
  $ext = strtolower(pathinfo($srcFile, PATHINFO_EXTENSION));
  if (!in_array($ext, ['jpg', 'png', 'webp'], true)) $ext = 'jpg';
  $dir = $base . '/' . $destConvId;
  if (!is_dir($dir) && !@mkdir($dir, 0755, true)) jerr('No se pudo preparar la imagen reenviada', 500);
  $name = bin2hex(random_bytes(10)) . '.' . $ext;
  if (!@copy($srcFile, $dir . '/' . $name)) jerr('No se pudo copiar la imagen reenviada', 500);
  $rel = $destConvId . '/' . $name;
  $GLOBALS['CM_NEW'][] = ['chat', $rel];
  return $rel;
}

function map_msg(array $m, array $reacts = [], array $stars = [], array $replies = []): array {
  $id = (int)$m['id'];
  $del = !empty($m['deleted_at']);
  $o = [
    'id'  => $id,
    'u'   => (int)$m['sender_id'],
    't'   => $del ? '' : ($m['body'] ?? ''),
    'img' => (!$del && !empty($m['image'])) ? img_url('chat', $m['image']) : '',
    'ts'  => ms($m['created_at']),
  ];
  if ($del) {
    $o['del'] = 1;
  } else {
    if (!empty($m['forwarded'])) $o['fw'] = 1;
    if (!empty($m['edited_at'])) $o['ed'] = ms($m['edited_at']);
    $rid = !empty($m['reply_to_id']) ? (int)$m['reply_to_id'] : 0;
    if ($rid > 0) {
      $o['rp'] = $rid;
      if (isset($replies[$rid])) $o['rpo'] = $replies[$rid];
    }
    if (!empty($reacts[$id])) $o['rx'] = $reacts[$id];
    if (!empty($stars[$id])) $o['st'] = 1;
  }
  return $o;
}

/** Traduce una lista de filas de messages adjuntando en lote reacciones, destacados del usuario y citas de respuesta. */
function hydrate_msgs(array $rs, int $me): array {
  if (!$rs) return [];
  ensure_chat_schema();
  $ids = array_values(array_unique(array_map(fn($m) => (int)$m['id'], $rs)));
  $inM = in_list($ids);
  $reacts = [];
  foreach (rows("SELECT message_id, user_id, emoji FROM message_reactions WHERE message_id IN ($inM) ORDER BY created_at", $ids) as $r) {
    $reacts[(int)$r['message_id']][] = ['u' => (int)$r['user_id'], 'e' => (string)$r['emoji']];
  }
  $stars = [];
  if ($me > 0) {
    foreach (rows("SELECT message_id FROM message_stars WHERE user_id = ? AND message_id IN ($inM)", array_merge([$me], $ids)) as $s) {
      $stars[(int)$s['message_id']] = true;
    }
  }
  $byId = [];
  foreach ($rs as $m) $byId[(int)$m['id']] = $m;
  $rids = [];
  foreach ($rs as $m) {
    $rid = !empty($m['reply_to_id']) ? (int)$m['reply_to_id'] : 0;
    if ($rid > 0 && !isset($byId[$rid])) $rids[] = $rid;
  }
  $rids = array_values(array_unique($rids));
  if ($rids) {
    foreach (rows('SELECT id, conversation_id, sender_id, body, image, deleted_at FROM messages WHERE id IN (' . in_list($rids) . ')', $rids) as $rm) {
      $byId[(int)$rm['id']] = $rm;
    }
  }
  $replies = [];
  foreach ($rs as $m) {
    $rid = !empty($m['reply_to_id']) ? (int)$m['reply_to_id'] : 0;
    if ($rid > 0 && isset($byId[$rid]) && (int)$byId[$rid]['conversation_id'] === (int)$m['conversation_id']) {
      $rm = $byId[$rid];
      $rdel = !empty($rm['deleted_at']);
      $replies[$rid] = [
        'id'  => $rid,
        'u'   => (int)$rm['sender_id'],
        't'   => $rdel ? '' : mb_substr((string)($rm['body'] ?? ''), 0, 140),
        'img' => (!$rdel && !empty($rm['image'])) ? img_url('chat', $rm['image']) : '',
        'del' => $rdel ? 1 : 0,
      ];
    }
  }
  return array_map(fn($m) => map_msg($m, $reacts, $stars, $replies), $rs);
}

function h_chat_open(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id']; $o = (int)($in['other'] ?? 0); $l = !empty($in['listing']) ? (int)$in['listing'] : null;
  if ($o === $me) jerr('Este es tu anuncio');
  if (!val('SELECT 1 FROM users WHERE id = ?', [$o])) jerr('Esa persona no existe');
  can_talk($u, $o);
  if (blocked_pair($me, $o)) jerr('No puedes escribir a esta persona');
  if ($l) {   // sin esta comprobación, abrir un chat «sobre» un anuncio ajeno sin publicar daba permiso para leerlo
    $lr = row('SELECT * FROM listings WHERE id = ?', [$l]);
    if (!$lr || !in_array((int)$lr['user_id'], [$me, $o], true) || !listing_visible($lr)) $l = null;
  }
  $key = ($l ?? 0) . '-' . min($me, $o) . '-' . max($me, $o);
  $c = row('SELECT id FROM conversations WHERE pair_key = ?', [$key]);
  if (!$c) {   // si ya hablaban (de otro anuncio o directo) se reutiliza esa conversación en vez de abrir otra
    $c = row('SELECT id FROM conversations WHERE (user_a = ? AND user_b = ?) OR (user_a = ? AND user_b = ?) ORDER BY COALESCE(last_message_at, created_at) DESC, id DESC LIMIT 1', [$me, $o, $o, $me]);
  }
  if (!$c) {
    if ($u['role'] !== 'admin') rate_limit('cnv|' . $me, 30, 60);          // conversaciones nuevas por hora (evita escribirle a todo el mundo)
    $n = q('INSERT IGNORE INTO conversations (pair_key, listing_id, user_a, user_b) VALUES (?,?,?,?)', [$key, $l, $me, $o])->rowCount();
    if ($n && $l) q('UPDATE listings SET chat_count = chat_count + 1 WHERE id = ?', [$l]);
    $c = row('SELECT id FROM conversations WHERE pair_key = ?', [$key]);
  }
  try { q('UPDATE conversation_prefs SET hidden = 0 WHERE conversation_id = ? AND user_id = ?', [$c['id'], $me]); } catch (Throwable) {}   // si la había eliminado para mí, vuelve a aparecer
  return (int)$c['id'];
}
/** "Entregado" (dos checks grises): el dispositivo de esta persona ya recibió los mensajes de sus conversaciones. */
function chat_mark_delivered(int $me): void {
  try {
    q('UPDATE conversations SET a_dlv_at = CURRENT_TIMESTAMP(3) WHERE user_a = ? AND last_message_at IS NOT NULL AND (a_dlv_at IS NULL OR a_dlv_at < last_message_at)', [$me]);
    q('UPDATE conversations SET b_dlv_at = CURRENT_TIMESTAMP(3) WHERE user_b = ? AND last_message_at IS NOT NULL AND (b_dlv_at IS NULL OR b_dlv_at < last_message_at)', [$me]);
  } catch (Throwable) {}
}
function h_chat_list(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id'];
  chat_mark_delivered($me);
  $cs = rows('SELECT * FROM conversations WHERE user_a = ? OR user_b = ? ORDER BY COALESCE(last_message_at, created_at) DESC', [$me, $me]);
  if (!$cs) return [];
  $ids = array_map(fn($c) => (int)$c['id'], $cs); $inC = in_list($ids);
  $others = array_values(array_unique(array_map(fn($c) => conv_other($c, $u), $cs)));
  $pm = []; foreach (rows('SELECT * FROM users WHERE id IN (' . in_list($others) . ')', $others) as $p) $pm[(int)$p['id']] = m_user($p);
  $lids = array_values(array_unique(array_filter(array_map(fn($c) => $c['listing_id'] ? (int)$c['listing_id'] : null, $cs))));
  $lt = []; if ($lids) foreach (rows('SELECT id, title FROM listings WHERE id IN (' . in_list($lids) . ')', $lids) as $l) $lt[(int)$l['id']] = $l['title'];
  $last = []; foreach (rows("SELECT m.* FROM messages m JOIN (
      SELECT m2.conversation_id, MAX(m2.id) mid FROM messages m2 JOIN conversations c2 ON c2.id = m2.conversation_id
      WHERE m2.conversation_id IN ($inC) AND IF(c2.user_a = ?, m2.deleted_for_a, m2.deleted_for_b) = 0
      GROUP BY m2.conversation_id
    ) x ON x.mid = m.id", array_merge($ids, [$me])) as $m) $last[(int)$m['conversation_id']] = $m;
  $unread = []; foreach (rows("SELECT m.conversation_id, COUNT(*) n FROM messages m JOIN conversations c ON c.id = m.conversation_id
      WHERE m.conversation_id IN ($inC) AND m.sender_id <> ? AND m.deleted_at IS NULL
        AND IF(c.user_a = ?, m.deleted_for_a, m.deleted_for_b) = 0
        AND m.created_at > IF(c.user_a = ?, c.a_read_at, c.b_read_at)
      GROUP BY m.conversation_id", array_merge($ids, [$me, $me, $me])) as $x) $unread[(int)$x['conversation_id']] = (int)$x['n'];
  $pf = []; foreach (rows("SELECT conversation_id, pinned, archived, muted, hidden FROM conversation_prefs WHERE user_id = ? AND conversation_id IN ($inC)", array_merge([$me], $ids)) as $x) $pf[(int)$x['conversation_id']] = $x;
  $out = array_map(function ($c) use ($u, $me, $pm, $lt, $last, $unread, $pf) {
    $o = conv_other($c, $u); $id = (int)$c['id']; $m = $last[$id] ?? null;
    $rdAt = (int)$c['user_a'] === $o ? $c['a_read_at'] : $c['b_read_at'];   // cuándo abrió el chat la otra persona (para el "visto")
    $dlvAt = (int)$c['user_a'] === $o ? ($c['a_dlv_at'] ?? null) : ($c['b_dlv_at'] ?? null);   // cuándo recibió mensajes el dispositivo de la otra persona
    $mDel = $m && !empty($m['deleted_at']);
    $pinId = !empty($c['pinned_message_id']) ? (int)$c['pinned_message_id'] : null;
    if ($pinId) {
      $pmRow = row('SELECT deleted_at, deleted_for_a, deleted_for_b FROM messages WHERE id = ? AND conversation_id = ?', [$pinId, $id]);
      if (!$pmRow || !empty($pmRow['deleted_at']) || !empty($pmRow[conv_del_col($c, $me)])) $pinId = null;
    }
    return ['id' => $id, 'lid' => $c['listing_id'] ? (int)$c['listing_id'] : null, 'listingTitle' => $c['listing_id'] ? ($lt[(int)$c['listing_id']] ?? '') : '',
            'other' => $pm[$o] ?? ['id' => $o, 'name' => 'Usuario'],
            'last' => $m ? ['u' => (int)$m['sender_id'], 't' => $mDel ? '' : ($m['body'] ?? ''), 'img' => !$mDel && (bool)$m['image'], 'del' => $mDel ? 1 : 0, 'ts' => ms($m['created_at'])] : null,
            'unread' => $unread[$id] ?? 0, 'rd' => ms($rdAt), 'dv' => ms($dlvAt), 'pin' => $pinId,
            'pn' => !empty($pf[$id]['pinned']) ? 1 : 0, 'ar' => !empty($pf[$id]['archived']) ? 1 : 0, 'mu' => !empty($pf[$id]['muted']) ? 1 : 0, 'hid' => !empty($pf[$id]['hidden']) ? 1 : 0];
  }, $cs);
  return array_values(array_filter($out, fn($r) => empty($r['hid'])));
}
/** Para el "visto" y mensajes fijados: estado vivo de cada conversación mía. */
function chat_reads(int $me): array {
  ensure_chat_schema();
  $o = [];
  foreach (rows('SELECT id, user_a, a_read_at, b_read_at, a_dlv_at, b_dlv_at, pinned_message_id FROM conversations WHERE user_a = ? OR user_b = ?', [$me, $me]) as $c) {
    $isA = (int)$c['user_a'] === $me;
    $pin = !empty($c['pinned_message_id']) ? (int)$c['pinned_message_id'] : 0;
    $o[] = ['id' => (int)$c['id'], 'rd' => ms($isA ? $c['b_read_at'] : $c['a_read_at']), 'dv' => ms($isA ? ($c['b_dlv_at'] ?? null) : ($c['a_dlv_at'] ?? null)), 'pin' => $pin ?: null];
  }
  return $o;
}
function h_chat_messages(array $in) {
  $u = need_user(); $me = (int)$u['id']; $c = conv_of((int)($in['id'] ?? 0), $u);
  chat_mark_delivered($me);
  $lim = max(1, min(200, (int)($in['limit'] ?? 100))); $before = (int)($in['beforeId'] ?? 0);
  $dcol = conv_del_col($c, $me);
  $rs = $before ? rows("SELECT * FROM messages WHERE conversation_id = ? AND $dcol = 0 AND id < ? ORDER BY id DESC LIMIT $lim", [$c['id'], $before])
                : rows("SELECT * FROM messages WHERE conversation_id = ? AND $dcol = 0 ORDER BY id DESC LIMIT $lim", [$c['id']]);
  return hydrate_msgs(array_reverse($rs), $me);
}
function can_post(array $c, array $u): void {
  can_talk($u, conv_other($c, $u));
  if (blocked_pair((int)$u['id'], conv_other($c, $u))) jerr('No puedes escribir a esta persona', 403);
}
/** Una cuenta sin aprobar solo puede conversar con el equipo de Easify Go (por si le piden datos para aprobarla). */
function can_talk(array $u, int $other): void {
  if (!acc_ok($u) && !is_admin_id($other)) need_active();
}
function valid_reply_id(array $c, array $u, int $replyTo): ?int {
  if ($replyTo <= 0) return null;
  $dcol = conv_del_col($c, (int)$u['id']);
  $rm = row("SELECT id, deleted_at FROM messages WHERE id = ? AND conversation_id = ? AND $dcol = 0", [$replyTo, $c['id']]);
  return ($rm && empty($rm['deleted_at'])) ? (int)$rm['id'] : null;
}
function after_message(array $c, array $u, int $mid, string $preview): void {
  $col = (int)$c['user_a'] === (int)$u['id'] ? 'a_read_at' : 'b_read_at';
  q("UPDATE conversations SET last_message_at = CURRENT_TIMESTAMP(3), $col = CURRENT_TIMESTAMP(3) WHERE id = ?", [$c['id']]);
  try { q('UPDATE conversation_prefs SET hidden = 0 WHERE conversation_id = ?', [$c['id']]); } catch (Throwable) {}   // si alguien la había eliminado, vuelve a aparecer con el mensaje nuevo
  $to = conv_other($c, $u); $muted = false;
  try { $muted = (int)val('SELECT muted FROM conversation_prefs WHERE conversation_id = ? AND user_id = ?', [$c['id'], $to]) === 1; } catch (Throwable) {}
  if (!$muted) notify($to, $u['role'] === 'admin' ? $u['name'] . ' · Administrador' : $u['name'], $preview, ['tab' => 'chat', 'th' => (int)$c['id']]);   // chat silenciado: sin aviso
}
function h_chat_send(array $in) {
  $u = need_user(); $c = conv_of((int)($in['id'] ?? 0), $u); can_post($c, $u);
  $t = s($in, 'text', 2000); if ($t === '') jerr('Escribe un mensaje');
  $rp = valid_reply_id($c, $u, (int)($in['replyTo'] ?? 0));
  $fw = !empty($in['forwarded']) ? 1 : 0;
  rate_limit('msg|' . $u['id'], 40, 1);
  q('INSERT INTO messages (conversation_id, sender_id, body, reply_to_id, forwarded) VALUES (?,?,?,?,?)', [$c['id'], $u['id'], $t, $rp, $fw]);
  $id = (int)db()->lastInsertId(); after_message($c, $u, $id, $t);
  return $id;
}
function h_chat_sendImage(array $in) {
  $u = need_user(); $c = conv_of((int)($in['id'] ?? 0), $u); can_post($c, $u);
  $rp = valid_reply_id($c, $u, (int)($in['replyTo'] ?? 0));
  $fw = !empty($in['forwarded']) ? 1 : 0;
  rate_limit('msg|' . $u['id'], 40, 1);
  $path = save_image((string)($in['file'] ?? ''), 'chat', (string)$c['id']);
  try { q('INSERT INTO messages (conversation_id, sender_id, image, reply_to_id, forwarded) VALUES (?,?,?,?,?)', [$c['id'], $u['id'], $path, $rp, $fw]); }
  catch (Throwable $e) { rm_file('chat', $path); throw $e; }
  $id = (int)db()->lastInsertId(); after_message($c, $u, $id, '📷 Te envió una imagen');
  return $id;
}
/** Edita el texto de un mensaje propio no eliminado. */
function h_chat_edit(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id']; $mid = (int)($in['id'] ?? 0);
  $t = s($in, 'text', 2000); if ($t === '') jerr('El mensaje no puede quedar vacío');
  $m = row('SELECT * FROM messages WHERE id = ?', [$mid]);
  if (!$m) jerr('Mensaje no encontrado', 404);
  $c = conv_of((int)$m['conversation_id'], $u);
  if ((int)$m['sender_id'] !== $me) jerr('Solo puedes editar tus propios mensajes', 403);
  if (!empty($m['deleted_at']) || !empty($m[conv_del_col($c, $me)])) jerr('No se puede editar un mensaje eliminado');
  if (!empty($m['image']) && ($m['body'] === null || $m['body'] === '')) jerr('Las fotos sin texto no se pueden editar');
  if (msg_age_ms($m) > CHAT_EDIT_MIN * 60000) jerr('Ya pasaron ' . CHAT_EDIT_MIN . ' minutos: este mensaje ya no se puede editar', 403);
  can_post($c, $u);
  q('UPDATE messages SET body = ?, edited_at = CURRENT_TIMESTAMP(3), updated_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [$t, $mid]);
  $ed = row('SELECT edited_at FROM messages WHERE id = ?', [$mid]);
  return ['id' => $mid, 't' => $t, 'ed' => ms($ed['edited_at'] ?? null)];
}
/** Elimina uno o varios mensajes «para mí» o «para todos». */
function h_chat_delete(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id'];
  $mode = ($in['mode'] ?? 'me') === 'all' ? 'all' : 'me';
  $rawIds = is_array($in['ids'] ?? null) ? $in['ids'] : (isset($in['id']) ? [$in['id']] : []);
  $ids = array_values(array_unique(array_filter(array_map('intval', $rawIds), fn($i) => $i > 0)));
  $ids = array_slice($ids, 0, 100);
  if (!$ids) jerr('Selecciona al menos un mensaje');
  $ms = rows('SELECT * FROM messages WHERE id IN (' . in_list($ids) . ')', $ids);
  if (!$ms) jerr('Mensaje no encontrado', 404);
  $convs = [];
  foreach ($ms as $m) {
    $cid = (int)$m['conversation_id'];
    if (!isset($convs[$cid])) $convs[$cid] = conv_of($cid, $u);
    if ($mode === 'all') {
      if ((int)$m['sender_id'] !== $me) jerr('Solo puedes eliminar para todos los mensajes que enviaste tú', 403);
      if (!empty($m['deleted_at'])) continue;
      if (msg_age_ms($m) > CHAT_DELETE_ALL_HRS * 3600000) jerr('Pasaron más de ' . CHAT_DELETE_ALL_HRS . ' horas: ya no se puede eliminar para todos, solo para ti', 403);
    }
  }
  $done = [];
  foreach ($ms as $m) {
    $mid = (int)$m['id'];
    $c = $convs[(int)$m['conversation_id']];
    if ($mode === 'all') {
      if (!empty($m['image'])) rm_file('chat', $m['image']);
      q('UPDATE messages SET body = NULL, image = NULL, reply_to_id = NULL, forwarded = 0, deleted_at = CURRENT_TIMESTAMP(3), updated_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [$mid]);
      q('DELETE FROM message_reactions WHERE message_id = ?', [$mid]);
      q('DELETE FROM message_stars WHERE message_id = ?', [$mid]);
      if ((int)($c['pinned_message_id'] ?? 0) === $mid) {
        q('UPDATE conversations SET pinned_message_id = NULL, pinned_by = NULL, pinned_at = NULL WHERE id = ?', [$c['id']]);
      }
      $done[] = $mid;
    } else {
      $dcol = conv_del_col($c, $me);
      q("UPDATE messages SET $dcol = 1 WHERE id = ?", [$mid]);
      q('DELETE FROM message_stars WHERE user_id = ? AND message_id = ?', [$me, $mid]);
      $done[] = $mid;
    }
  }
  return ['ids' => $done, 'mode' => $mode];
}
/** Agrega, cambia o quita la reacción con emoji de un participante sobre un mensaje. */
function h_chat_react(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id']; $mid = (int)($in['id'] ?? 0);
  $emoji = trim((string)($in['emoji'] ?? ''));
  $m = row('SELECT * FROM messages WHERE id = ?', [$mid]);
  if (!$m) jerr('Mensaje no encontrado', 404);
  $c = conv_of((int)$m['conversation_id'], $u);
  if (!empty($m['deleted_at']) || !empty($m[conv_del_col($c, $me)])) jerr('No puedes reaccionar a un mensaje eliminado');
  if ($emoji === '') {
    q('DELETE FROM message_reactions WHERE message_id = ? AND user_id = ?', [$mid, $me]);
  } else {
    if (!in_array($emoji, CHAT_REACT_EMOJIS, true)) jerr('Emoji no disponible');
    $cur = val('SELECT emoji FROM message_reactions WHERE message_id = ? AND user_id = ?', [$mid, $me]);
    if ($cur === $emoji) {
      q('DELETE FROM message_reactions WHERE message_id = ? AND user_id = ?', [$mid, $me]);
    } else {
      q('INSERT INTO message_reactions (message_id, user_id, emoji) VALUES (?,?,?) ON DUPLICATE KEY UPDATE emoji = VALUES(emoji), created_at = CURRENT_TIMESTAMP(3)', [$mid, $me, $emoji]);
    }
  }
  q('UPDATE messages SET updated_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [$mid]);
  $rx = [];
  foreach (rows('SELECT user_id, emoji FROM message_reactions WHERE message_id = ? ORDER BY created_at', [$mid]) as $r) {
    $rx[] = ['u' => (int)$r['user_id'], 'e' => (string)$r['emoji']];
  }
  return ['id' => $mid, 'rx' => $rx];
}
/** Marca o desmarca uno o varios mensajes como destacados (privado para el usuario actual). */
function h_chat_star(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id'];
  $rawIds = is_array($in['ids'] ?? null) ? $in['ids'] : (isset($in['id']) ? [$in['id']] : []);
  $ids = array_values(array_unique(array_filter(array_map('intval', $rawIds), fn($i) => $i > 0)));
  $ids = array_slice($ids, 0, 100);
  if (!$ids) jerr('Selecciona al menos un mensaje');
  $ms = rows('SELECT * FROM messages WHERE id IN (' . in_list($ids) . ')', $ids);
  if (!$ms) jerr('Mensaje no encontrado', 404);
  $convs = [];
  foreach ($ms as $m) {
    $cid = (int)$m['conversation_id'];
    if (!isset($convs[$cid])) $convs[$cid] = conv_of($cid, $u);
  }
  $star = array_key_exists('star', $in) ? !empty($in['star']) : null;
  $res = [];
  foreach ($ms as $m) {
    $mid = (int)$m['id'];
    $c = $convs[(int)$m['conversation_id']];
    if (!empty($m['deleted_at']) || !empty($m[conv_del_col($c, $me)])) continue;
    $has = (bool)val('SELECT 1 FROM message_stars WHERE user_id = ? AND message_id = ?', [$me, $mid]);
    $next = $star === null ? !$has : $star;
    if ($next && !$has) q('INSERT IGNORE INTO message_stars (user_id, message_id) VALUES (?,?)', [$me, $mid]);
    elseif (!$next && $has) q('DELETE FROM message_stars WHERE user_id = ? AND message_id = ?', [$me, $mid]);
    $res[$mid] = $next ? 1 : 0;
  }
  return ['stars' => $res];
}
/** Fija o desfija un mensaje en la conversación (id de conversación + messageId, o 0/null para desfijar). */
function h_chat_pin(array $in) {
  $u = need_user(); $me = (int)$u['id'];
  $c = conv_of((int)($in['id'] ?? 0), $u);
  $mid = !empty($in['messageId']) ? (int)$in['messageId'] : 0;
  if ($mid > 0) {
    $m = row('SELECT * FROM messages WHERE id = ? AND conversation_id = ?', [$mid, $c['id']]);
    if (!$m || !empty($m['deleted_at']) || !empty($m[conv_del_col($c, $me)])) jerr('No se puede fijar ese mensaje');
    q('UPDATE conversations SET pinned_message_id = ?, pinned_by = ?, pinned_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [$mid, $me, $c['id']]);
    return ['id' => (int)$c['id'], 'pin' => $mid];
  }
  q('UPDATE conversations SET pinned_message_id = NULL, pinned_by = NULL, pinned_at = NULL WHERE id = ?', [$c['id']]);
  return ['id' => (int)$c['id'], 'pin' => null];
}
/** Reenvía uno o varios mensajes existentes hacia una o varias conversaciones del usuario. */
function h_chat_forward(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id'];
  $mids = array_values(array_unique(array_filter(array_map('intval', is_array($in['messageIds'] ?? null) ? $in['messageIds'] : []), fn($i) => $i > 0)));
  $tids = array_values(array_unique(array_filter(array_map('intval', is_array($in['targetConvIds'] ?? null) ? $in['targetConvIds'] : []), fn($i) => $i > 0)));
  if (!$mids) jerr('Selecciona al menos un mensaje para reenviar');
  if (!$tids) jerr('Elige al menos una conversación de destino');
  if (count($mids) > 30 || count($tids) > 15) jerr('Demasiados elementos a la vez');
  rate_limit('msg|' . $me, 40, 1);

  $srcRows = rows('SELECT * FROM messages WHERE id IN (' . in_list($mids) . ') ORDER BY id', $mids);
  if (!$srcRows) jerr('Mensajes no encontrados', 404);
  $srcConvs = [];
  $validSrc = [];
  foreach ($srcRows as $m) {
    $cid = (int)$m['conversation_id'];
    if (!isset($srcConvs[$cid])) $srcConvs[$cid] = conv_of($cid, $u);
    $c = $srcConvs[$cid];
    if (!empty($m['deleted_at']) || !empty($m[conv_del_col($c, $me)])) continue;
    if (($m['body'] === null || $m['body'] === '') && empty($m['image'])) continue;
    $validSrc[] = $m;
  }
  if (!$validSrc) jerr('No hay mensajes válidos para reenviar');

  $targets = [];
  foreach ($tids as $tcid) {
    $tc = conv_of($tcid, $u);
    can_post($tc, $u);
    $targets[] = $tc;
  }

  $sent = [];
  foreach ($targets as $tc) {
    $tcid = (int)$tc['id'];
    $newIds = [];
    $lastPreview = '';
    foreach ($validSrc as $m) {
      $body = ($m['body'] !== null && $m['body'] !== '') ? (string)$m['body'] : null;
      $imgPath = !empty($m['image']) ? copy_chat_image((string)$m['image'], $tcid) : null;
      q('INSERT INTO messages (conversation_id, sender_id, body, image, forwarded) VALUES (?,?,?,?,1)', [$tcid, $me, $body, $imgPath]);
      $nid = (int)db()->lastInsertId();
      $newIds[] = $nid;
      $lastPreview = $body !== null ? $body : '📷 Te reenvió una imagen';
    }
    if ($newIds) {
      after_message($tc, $u, end($newIds), $lastPreview);
      $newRows = rows('SELECT * FROM messages WHERE id IN (' . in_list($newIds) . ') ORDER BY id', $newIds);
      $sent[$tcid] = hydrate_msgs($newRows, $me);
    }
  }
  return ['sent' => $sent];
}
/** Detalle completo de un mensaje (fecha exacta de envío, edición, lectura/visto y reacciones). */
function h_chat_info(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id']; $mid = (int)($in['id'] ?? 0);
  $m = row('SELECT * FROM messages WHERE id = ?', [$mid]);
  if (!$m) jerr('Mensaje no encontrado', 404);
  $c = conv_of((int)$m['conversation_id'], $u);
  if (!empty($m[conv_del_col($c, $me)])) jerr('Mensaje no encontrado', 404);
  $otherId = conv_other($c, $u);
  $otherReadAt = (int)$c['user_a'] === $otherId ? $c['a_read_at'] : $c['b_read_at'];
  $myReadAt    = (int)$c['user_a'] === $me ? $c['a_read_at'] : $c['b_read_at'];
  $sentTs = ms($m['created_at']);
  $mine = (int)$m['sender_id'] === $me;
  $readTs = $mine ? ms($otherReadAt) : ms($myReadAt);
  $seenAt = ($readTs >= $sentTs) ? $readTs : 0;
  $rx = [];
  foreach (rows('SELECT r.user_id, r.emoji, r.created_at, u.name FROM message_reactions r JOIN users u ON u.id = r.user_id WHERE r.message_id = ? ORDER BY r.created_at', [$mid]) as $r) {
    $rx[] = ['u' => (int)$r['user_id'], 'name' => (string)$r['name'], 'e' => (string)$r['emoji'], 'ts' => ms($r['created_at'])];
  }
  return [
    'id'        => $mid,
    'mine'      => $mine,
    'sentTs'    => $sentTs,
    'editedTs'  => !empty($m['edited_at']) ? ms($m['edited_at']) : 0,
    'seenTs'    => $seenAt,
    'forwarded' => !empty($m['forwarded']),
    'starred'   => (bool)val('SELECT 1 FROM message_stars WHERE user_id = ? AND message_id = ?', [$me, $mid]),
    'pinned'    => (int)($c['pinned_message_id'] ?? 0) === $mid,
    'reactions' => $rx,
  ];
}
/** Anclar, archivar o silenciar una conversación (solo afecta a quien lo pide). */
function h_chat_setPref(array $in) {
  ensure_chat_schema();
  $u = need_user(); $c = conv_of((int)($in['id'] ?? 0), $u);
  $map = ['pin' => 'pinned', 'archive' => 'archived', 'mute' => 'muted'];
  $k = (string)($in['pref'] ?? '');
  if (!isset($map[$k])) jerr('Opción no válida');
  $col = $map[$k]; $v = !empty($in['value']) ? 1 : 0;
  q("INSERT INTO conversation_prefs (conversation_id, user_id, $col) VALUES (?,?,?) ON DUPLICATE KEY UPDATE $col = VALUES($col)", [$c['id'], $u['id'], $v]);
  return true;
}
/** Eliminar la conversación solo para mí: se borran mis copias de los mensajes y deja de salir en mi lista hasta que haya uno nuevo. */
function h_chat_hide(array $in) {
  ensure_chat_schema();
  $u = need_user(); $c = conv_of((int)($in['id'] ?? 0), $u);
  $dcol = conv_del_col($c, (int)$u['id']);
  q("UPDATE messages SET $dcol = 1 WHERE conversation_id = ?", [$c['id']]);
  q('INSERT INTO conversation_prefs (conversation_id, user_id, hidden, pinned, archived) VALUES (?,?,1,0,0) ON DUPLICATE KEY UPDATE hidden = 1, pinned = 0, archived = 0', [$c['id'], $u['id']]);
  return true;
}
function h_chat_markRead(array $in) {
  $u = need_user(); $c = conv_of((int)($in['id'] ?? 0), $u);
  $col = (int)$c['user_a'] === (int)$u['id'] ? 'a_read_at' : 'b_read_at';
  q("UPDATE conversations SET $col = CURRENT_TIMESTAMP(3) WHERE id = ?", [$c['id']]); return true;
}
/** Reemplaza al "tiempo real": el navegador pregunta cada pocos segundos por mensajes nuevos (id > since) y cambios (updated_at > usince). */
function h_chat_poll(array $in) {
  ensure_chat_schema();
  $u = need_user(); $me = (int)$u['id']; $since = (int)($in['since'] ?? 0);
  chat_mark_delivered($me);
  $nowRow = row("SELECT COALESCE(MAX(m.id), 0) mx, DATE_FORMAT(UTC_TIMESTAMP(3), '%Y-%m-%d %H:%i:%s.%f') ut FROM messages m JOIN conversations c ON c.id = m.conversation_id WHERE c.user_a = ? OR c.user_b = ?", [$me, $me]);
  $nowMs = ms(substr((string)($nowRow['ut'] ?? ''), 0, 23)) ?: (int)round(microtime(true) * 1000);
  if (!array_key_exists('since', $in) || $in['since'] === null) {
    return ['last' => (int)($nowRow['mx'] ?? 0), 'ulast' => $nowMs, 'items' => [], 'updates' => [], 'reads' => chat_reads($me)];
  }
  $rs = rows('SELECT m.* FROM messages m JOIN conversations c ON c.id = m.conversation_id
              WHERE (c.user_a = ? OR c.user_b = ?) AND m.id > ? AND IF(c.user_a = ?, m.deleted_for_a, m.deleted_for_b) = 0
              ORDER BY m.id LIMIT 100', [$me, $me, $since, $me]);
  $last = $since;
  $hyd = hydrate_msgs($rs, $me);
  $items = [];
  foreach ($rs as $idx => $m) {
    $last = max($last, (int)$m['id']);
    $items[] = $hyd[$idx] + ['conversation_id' => (int)$m['conversation_id']];
  }
  $usince = (int)($in['usince'] ?? 0);
  $updates = [];
  if ($usince > 0) {
    $uDt = gmdate('Y-m-d H:i:s', intdiv($usince, 1000)) . '.' . sprintf('%03d', $usince % 1000);
    $urs = rows('SELECT m.* FROM messages m JOIN conversations c ON c.id = m.conversation_id
                 WHERE (c.user_a = ? OR c.user_b = ?) AND m.id <= ? AND m.updated_at IS NOT NULL AND m.updated_at > ?
                   AND IF(c.user_a = ?, m.deleted_for_a, m.deleted_for_b) = 0
                 ORDER BY m.updated_at LIMIT 100', [$me, $me, $since, $uDt, $me]);
    $uhyd = hydrate_msgs($urs, $me);
    foreach ($urs as $idx => $m) {
      $updates[] = $uhyd[$idx] + ['conversation_id' => (int)$m['conversation_id']];
    }
  }
  return ['last' => $last, 'ulast' => $nowMs, 'items' => $items, 'updates' => $updates, 'reads' => chat_reads($me)];
}

/* =============================================================== CALIFICACIONES (anónimas) */
function can_rate_user(array $u, int $to): bool {
  $me = (int)$u['id'];
  if ($to === $me || !val('SELECT 1 FROM users WHERE id = ?', [$to]) || is_admin_id($to)) return false;
  return (bool)val('SELECT 1 FROM conversations c JOIN messages m ON m.conversation_id = c.id
                    WHERE ((c.user_a = ? AND c.user_b = ?) OR (c.user_b = ? AND c.user_a = ?)) LIMIT 1', [$me, $to, $me, $to]);   // basta con que hayan conversado (escribió cualquiera de los dos)
}
function h_ratings_forUser(array $in) {
  $u = me(); $me = $u ? (int)$u['id'] : 0;
  return array_map(fn($r) => ['id' => (int)$r['id'], 'n' => (int)$r['stars'], 't' => $r['comment'] ?? '', 'ts' => ms($r['created_at']), 'mine' => (int)$r['from_user'] === $me],
    rows('SELECT id, stars, comment, created_at, from_user FROM ratings WHERE to_user = ? ORDER BY id DESC', [(int)($in['id'] ?? 0)]));   // from_user solo se usa para "mine"; NO sale al cliente
}
function h_ratings_stats(array $in) { $r = row('SELECT COUNT(*) n, AVG(stars) a FROM ratings WHERE to_user = ?', [(int)($in['id'] ?? 0)]); return ['n' => (int)$r['n'], 'a' => round((float)$r['a'], 2)]; }
function h_ratings_canRate(array $in) { return can_rate_user(need_user(), (int)($in['id'] ?? 0)); }
function h_ratings_rate(array $in) {
  $u = need_active(); $to = (int)($in['to'] ?? 0); $st = (int)($in['stars'] ?? 0);
  if ($st < 1 || $st > 5) jerr('Elige de 1 a 5 estrellas');
  if (!can_rate_user($u, $to)) jerr('Solo puedes calificar a una persona con la que hayas conversado por el chat', 403);
  q('INSERT INTO ratings (to_user, from_user, stars, comment) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE stars = VALUES(stars), comment = VALUES(comment)', [$to, $u['id'], $st, s($in, 'comment', 280) ?: null]);
  return true;
}
function h_ratings_remove(array $in) {
  $u = need_user(); q('DELETE FROM ratings WHERE id = ? AND (from_user = ? OR ?)', [(int)($in['id'] ?? 0), $u['id'], $u['role'] === 'admin' ? 1 : 0]); return true;
}

/* =============================================================== REPORTES */
function h_reports_create(array $in) {
  ensure_chat_schema();
  $u = need_user(); $t = s($in, 'type', 4); $target = (int)($in['target'] ?? 0);
  $reason = s($in, 'reason', 120); $detail = s($in, 'detail', 400);
  if (!in_array($t, ['ad', 'user', 'app', 'msg'], true)) jerr('Tipo de reporte no válido');
  if ($reason === '') jerr('Elige un motivo');
  if (mb_strlen($detail) < 10) jerr('Cuéntanos un poco más (mínimo 10 letras)');
  if ($u['role'] !== 'admin') rate_limit('rep|' . $u['id'], 8, 60);
  $lid = null; $tu = null; $mid = null; $owner = null;
  if ($t === 'ad') { $l = row('SELECT * FROM listings WHERE id = ?', [$target]); if (!$l || !listing_visible($l)) jerr('Anuncio no encontrado', 404); $lid = $target; $owner = (int)$l['user_id']; }
  if ($t === 'user') { if (!val('SELECT 1 FROM users WHERE id = ?', [$target])) jerr('Usuario no encontrado', 404); $tu = $target; $owner = $target; }
  if ($t === 'msg') {
    $m = row('SELECT * FROM messages WHERE id = ?', [$target]);
    if (!$m) jerr('Mensaje no encontrado', 404);
    conv_of((int)$m['conversation_id'], $u);
    if ((int)$m['sender_id'] === (int)$u['id']) jerr('No puedes reportar tu propio mensaje');
    $mid = (int)$m['id']; $tu = (int)$m['sender_id']; $owner = $tu;
    $snip = !empty($m['deleted_at']) ? '[mensaje eliminado]' : (trim((string)($m['body'] ?? '')) !== '' ? '«' . mb_substr(trim((string)$m['body']), 0, 110) . '»' : (!empty($m['image']) ? '[imagen enviada en el chat]' : '[mensaje]'));
    $detail = mb_substr($detail . "\n— Mensaje #" . $mid . ': ' . $snip, 0, 400);
  }
  q('INSERT INTO reports (type, target_listing_id, target_user_id, target_message_id, owner_id, reporter_id, reason, detail) VALUES (?,?,?,?,?,?,?,?)', [$t, $lid, $tu, $mid, $owner, $u['id'], $reason, $detail]);
  notify_admins('Nuevo reporte', $reason, ['tab' => 'admin']);
  return true;
}
function h_reports_list(array $in) {
  need_admin(); $rs = rows('SELECT * FROM reports ORDER BY created_at DESC');
  $ids = array_values(array_unique(array_filter(array_merge(array_column($rs, 'reporter_id'), array_column($rs, 'owner_id')))));
  $nm = []; if ($ids) foreach (rows('SELECT id, name FROM users WHERE id IN (' . in_list($ids) . ')', $ids) as $x) $nm[(int)$x['id']] = $x['name'];
  return array_map(fn($r) => $r + ['reporterName' => $nm[(int)$r['reporter_id']] ?? 'Usuario', 'ownerName' => $nm[(int)$r['owner_id']] ?? '', 'ts' => ms($r['created_at'])], $rs);
}
function h_reports_setDone(array $in) {
  need_admin(); $id = (int)($in['id'] ?? 0); $done = !empty($in['done']); $r = row('SELECT * FROM reports WHERE id = ?', [$id]);
  if (!$r) jerr('Reporte no encontrado', 404);
  if (($r['status'] === 'done') === $done) return true;
  q('UPDATE reports SET status = ?, resolved_by = ?, resolved_at = ? WHERE id = ?', [$done ? 'done' : 'open', $done ? me()['id'] : null, $done ? now() : null, $id]);
  if ($done) notify($r['reporter_id'] ? (int)$r['reporter_id'] : null, 'Reporte revisado', 'Un administrador revisó tu reporte. Gracias por ayudar a mantener Easify Go seguro.', ['tab' => 'profile']);
  log_act('rep', ($done ? 'Resolvió' : 'Reabrió') . ' un reporte');
  return true;
}
function h_reports_openCount(array $in) { need_admin(); return (int)val("SELECT COUNT(*) FROM reports WHERE status = 'open'"); }

/* =============================================================== AVISOS Y PUBLICIDAD */
function m_notice(array $a): array { return ['id' => (int)$a['id'], 't' => $a['title'], 'm' => $a['message'], 'ts' => ms($a['created_at']), 'exp' => ms($a['expires_at'])]; }
function m_ad(array $a): array {
  $ph = json_arr($a['photos']);
  return ['id' => (int)$a['id'], 't' => $a['title'], 'm' => $a['short_text'] ?? '', 'd' => $a['description'] ?? '', 'addr' => $a['address'] ?? '', 'c' => $a['whatsapp'] ?? '',
          'f' => $a['fallback_idx'], 'on' => (bool)$a['active'], 'v' => (int)$a['view_count'], 'exp' => ms($a['expires_at']), 'ph' => array_map(fn($p) => img_url('ad', $p), $ph), 'phPaths' => $ph];
}
function h_content_announcements(array $in) { return array_map('m_notice', rows('SELECT * FROM announcements WHERE expires_at IS NULL OR expires_at > ? ORDER BY created_at DESC', [now()])); }
function h_content_announcementsAll(array $in) { need_admin(); return array_map('m_notice', rows('SELECT * FROM announcements ORDER BY created_at DESC')); }
function h_content_addAnnouncement(array $in) {
  $a = need_admin(); $t = s($in, 't', 120); $m = s($in, 'm', 600);
  if ($t === '' || $m === '') jerr('Escribe el título y el mensaje');
  q('INSERT INTO announcements (title, message, expires_at, created_by) VALUES (?,?,?,?)', [$t, $m, in_days((int)($in['days'] ?? 0)), $a['id']]);
  notify_all_users($t, $m, ['tab' => 'home']);
  return true;
}
function h_content_removeAnnouncement(array $in) { need_admin(); q('DELETE FROM announcements WHERE id = ?', [(int)($in['id'] ?? 0)]); return true; }
function h_content_renew(array $in) {
  need_admin(); $tb = s($in, 'table', 4) === 'ad' ? 'ads' : 'announcements'; $id = (int)($in['id'] ?? 0); $days = max(1, min(365, (int)($in['days'] ?? 7)));
  $cur = val("SELECT expires_at FROM $tb WHERE id = ?", [$id]); $base = max(time(), $cur ? (int)strtotime($cur . ' UTC') : 0);
  q("UPDATE $tb SET expires_at = ? WHERE id = ?", [gmdate('Y-m-d H:i:s', $base + $days * 86400), $id]); return true;
}
function h_content_ads(array $in) {
  $u = me(); $all = !empty($in['all']) && $u && $u['role'] === 'admin';
  return array_map('m_ad', $all ? rows('SELECT * FROM ads ORDER BY created_at DESC') : rows('SELECT * FROM ads WHERE active = 1 AND (expires_at IS NULL OR expires_at > ?) ORDER BY created_at DESC', [now()]));
}
function h_content_bumpAd(array $in) { q('UPDATE ads SET view_count = view_count + 1 WHERE id = ?', [(int)($in['id'] ?? 0)]); return true; }
function h_content_addAd(array $in) {
  $a = need_admin(); $t = s($in, 't', 40); if ($t === '') jerr('Escribe el nombre del negocio');
  $raw = array_slice(array_values(is_array($in['ph'] ?? null) ? $in['ph'] : []), 0, 15);
  if (count($raw) < 4) jerr('Agrega entre 4 y 15 fotos del negocio');
  $paths = []; foreach ($raw as $d) $paths[] = save_image((string)$d, 'ad');
  q('INSERT INTO ads (title, short_text, description, address, whatsapp, photos, expires_at, created_by) VALUES (?,?,?,?,?,?,?,?)',
    [$t, s($in, 'm', 80) ?: null, s($in, 'd', 500) ?: null, s($in, 'addr', 80) ?: null, s($in, 'c', 30) ?: null, json_encode($paths), in_days((int)($in['days'] ?? 0)), $a['id']]);
  return (int)db()->lastInsertId();
}
function h_content_setAdActive(array $in) { need_admin(); q('UPDATE ads SET active = ? WHERE id = ?', [empty($in['on']) ? 0 : 1, (int)($in['id'] ?? 0)]); return true; }
function h_content_removeAd(array $in) {
  need_admin(); $r = row('SELECT photos FROM ads WHERE id = ?', [(int)($in['id'] ?? 0)]);
  if ($r) { q('DELETE FROM ads WHERE id = ?', [(int)$in['id']]); rm_files('ad', json_arr($r['photos'])); } return true;
}

/* =============================================================== RESEÑAS DE LA APP */
function h_reviews_nextPending(array $in) {
  $u = need_user();
  $r = rows('SELECT c.* FROM review_campaigns c WHERE c.active = 1 AND NOT EXISTS (SELECT 1 FROM review_responses r WHERE r.campaign_id = c.id AND r.user_id = ?) ORDER BY c.created_at DESC', [$u['id']]);
  return $r ? ['id' => (int)$r[0]['id'], 't' => $r[0]['question'], 'sec' => (int)$r[0]['seconds'], 'others' => array_map(fn($x) => (int)$x['id'], array_slice($r, 1))] : null;
}
function h_reviews_markShown(array $in) {
  $u = need_user(); $cid = (int)($in['id'] ?? 0); if (!val('SELECT 1 FROM review_campaigns WHERE id = ?', [$cid])) return false;
  q('INSERT IGNORE INTO review_responses (campaign_id, user_id, status) VALUES (?,?,?)', [$cid, $u['id'], in_array($in['status'] ?? '', ['skip', 'miss'], true) ? $in['status'] : 'skip']); return true;
}
function h_reviews_answer(array $in) {
  $u = need_user(); $cid = (int)($in['id'] ?? 0); $st = (int)($in['stars'] ?? 0);
  if ($st < 1 || $st > 5) jerr('Elige de 1 a 5 estrellas');
  if (!val('SELECT 1 FROM review_campaigns WHERE id = ?', [$cid])) jerr('Reseña no encontrada', 404);
  q("INSERT INTO review_responses (campaign_id, user_id, status, stars, comment) VALUES (?,?, 'done', ?, ?) ON DUPLICATE KEY UPDATE status = 'done', stars = VALUES(stars), comment = VALUES(comment)", [$cid, $u['id'], $st, s($in, 'comment', 300) ?: null]);
  return true;
}
function h_reviews_add(array $in) {
  $a = need_admin(); $qn = s($in, 'question', 90); if ($qn === '') jerr('Escribe la pregunta');
  $sec = in_array((int)($in['seconds'] ?? 5), [5, 8, 10, 15, 30, 60], true) ? (int)$in['seconds'] : 5;
  q('INSERT INTO review_campaigns (question, seconds, created_by) VALUES (?,?,?)', [$qn, $sec, $a['id']]);
  notify_all_users('Tu opinión nos importa', $qn, ['tab' => 'home']); return true;
}
function h_reviews_setActive(array $in) { need_admin(); q('UPDATE review_campaigns SET active = ? WHERE id = ?', [empty($in['on']) ? 0 : 1, (int)($in['id'] ?? 0)]); return true; }
function h_reviews_remove(array $in) { need_admin(); q('DELETE FROM review_campaigns WHERE id = ?', [(int)($in['id'] ?? 0)]); return true; }
/** Respuestas ANÓNIMAS: la consulta nunca trae user_id. */
function h_reviews_results(array $in) {
  need_admin(); $cs = rows('SELECT * FROM review_campaigns ORDER BY created_at DESC');
  $rs = rows('SELECT campaign_id, status, stars, comment, created_at FROM review_responses ORDER BY created_at DESC');
  return array_map(function ($c) use ($rs) {
    $mine = array_filter($rs, fn($r) => (int)$r['campaign_id'] === (int)$c['id']);
    $done = array_values(array_filter($mine, fn($r) => $r['status'] === 'done'));
    return ['id' => (int)$c['id'], 't' => $c['question'], 'sec' => (int)$c['seconds'], 'on' => (bool)$c['active'], 'dts' => ms($c['created_at']),
            'shown' => count(array_filter($mine, fn($r) => in_array($r['status'], ['done', 'skip'], true))),
            'answers' => array_map(fn($r) => ['n' => (int)$r['stars'], 't' => $r['comment'] ?? '', 'dts' => ms($r['created_at'])], $done),
            'avg' => $done ? array_sum(array_map(fn($r) => (int)$r['stars'], $done)) / count($done) : 0];
  }, $cs);
}

/* =============================================================== NOTIFICACIONES */
function h_notifications_pending(array $in) {
  return array_map(fn($n) => ['id' => (int)$n['id'], 'to' => (int)$n['user_id'], 't' => $n['title'], 'm' => $n['body'] ?? '', 'ts' => ms($n['created_at']), 'data' => json_decode((string)$n['data'], true) ?: new stdClass()],
    rows('SELECT * FROM notifications WHERE user_id = ? AND delivered = 0 ORDER BY id LIMIT 100', [need_user()['id']]));
}
function h_notifications_markDelivered(array $in) {
  $u = need_user();   // primero la sesión: ninguna acción privada responde sin ella, aunque no haya nada que marcar
  $ids = array_values(array_filter(array_map('intval', is_array($in['ids'] ?? null) ? $in['ids'] : []))); if (!$ids) return true;
  q('UPDATE notifications SET delivered = 1 WHERE user_id = ? AND id IN (' . in_list($ids) . ')', array_merge([$u['id']], $ids)); return true;
}
function h_notifications_savePush(array $in) {
  $u = need_user(); $sub = $in['sub'] ?? null;
  if (!is_array($sub) || !is_string($sub['endpoint'] ?? null) || !push_endpoint_ok($sub['endpoint']) || !push_keys_ok($sub)) jerr('Suscripción no válida');
  $clean = ['endpoint' => $sub['endpoint'], 'keys' => ['p256dh' => $sub['keys']['p256dh'], 'auth' => $sub['keys']['auth']]];
  q('INSERT INTO push_subscriptions (user_id, endpoint_hash, subscription) VALUES (?,?,?) ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), subscription = VALUES(subscription)',
    [$u['id'], hash('sha256', $sub['endpoint']), json_encode($clean)]);
  // un máximo de dispositivos por persona: se conservan los más recientes
  q('DELETE FROM push_subscriptions WHERE user_id = ? AND id NOT IN (SELECT id FROM (SELECT id FROM push_subscriptions WHERE user_id = ? ORDER BY id DESC LIMIT ' . PUSH_MAX_SUBS_PER_USER . ') t)', [$u['id'], $u['id']]);
  return true;
}
/** notifications.removePush — al cerrar sesión: ese dispositivo deja de recibir avisos de esta cuenta. */
function h_notifications_removePush(array $in) {
  $u = need_user(); $ep = $in['endpoint'] ?? '';
  if (is_string($ep) && $ep !== '') q('DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint_hash = ?', [$u['id'], hash('sha256', $ep)]);
  return true;
}

/* =============================================================== VERIFICACIÓN DE VENDEDORES */
function h_verification_request(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  if ($u['role'] === 'admin') jerr('Los administradores no necesitan verificación');
  need_seller();   // la insignia es de quien vende: primero debe estar aprobada la cuenta
  if (!empty($u['biz_kind'])) jerr('Las empresas y negocios se verifican en Mi perfil › Tipo y estado de la cuenta');
  if (in_array($u['vf'], ['pend', 'ok'], true)) jerr('Ya tienes una verificación en curso o aprobada');
  rate_limit('vf|' . $id, 5, 60);
  $doc = save_image((string)($in['doc'] ?? ''), 'vf', (string)$id);
  try { $self = save_image((string)($in['selfie'] ?? ''), 'vf', (string)$id); } catch (Throwable $e) { rm_file('vf', $doc); throw $e; }
  q("INSERT INTO verification_requests (user_id, doc_path, selfie_path) VALUES (?,?,?)", [$id, $doc, $self]);
  q("UPDATE users SET vf = 'pend', vf_why = NULL WHERE id = ?", [$id]);
  notify_admins('Solicitud de verificación', $u['name'] . ' envió sus fotos para verificar su cuenta', ['tab' => 'admin']);
  return true;
}
function h_verification_pending(array $in) {
  need_admin(); $out = [];
  foreach (rows("SELECT r.*, u.* , r.id AS rid, r.created_at AS rts FROM verification_requests r JOIN users u ON u.id = r.user_id WHERE r.status = 'pend' ORDER BY r.created_at") as $r) {
    $out[] = ['id' => (int)$r['rid'], 'user' => m_user($r, true), 'vfDoc' => img_url('vf', $r['doc_path']), 'vfSelfie' => img_url('vf', $r['selfie_path']), 'vfTs' => ms($r['rts'])];   // las URLs exigen sesión de admin
  }
  return $out;
}
function h_verification_review(array $in) {
  $a = need_admin(); $r = row("SELECT * FROM verification_requests WHERE id = ? AND status = 'pend'", [(int)($in['id'] ?? 0)]);
  if (!$r) jerr('La solicitud ya no está pendiente');
  $ok = !empty($in['ok']); $why = s($in, 'reason', 255);
  if (!$ok && $why === '') jerr('Elige un motivo de rechazo');
  q('UPDATE verification_requests SET status = ?, reason = ?, reviewed_by = ?, reviewed_at = ?, doc_path = NULL, selfie_path = NULL WHERE id = ?', [$ok ? 'ok' : 'rej', $ok ? null : $why, $a['id'], now(), $r['id']]);
  q('UPDATE users SET vf = ?, vf_why = ? WHERE id = ?', [$ok ? 'ok' : 'rej', $ok ? null : $why, $r['user_id']]);
  rm_file('vf', $r['doc_path']); rm_file('vf', $r['selfie_path']);          // las fotos de la cédula se borran al terminar
  $name = (string)val('SELECT name FROM users WHERE id = ?', [$r['user_id']]);
  notify((int)$r['user_id'], $ok ? '¡Cuenta verificada!' : 'Verificación no aprobada', $ok ? 'Tus anuncios ahora muestran la insignia de vendedor verificado.' : ($why ?: 'Puedes volver a intentarlo desde tu perfil.'), ['tab' => 'profile']);
  log_act($ok ? 'vf' : 'vfr', ($ok ? 'Verificó a ' : 'Rechazó la verificación de ') . $name);
  return true;
}
function h_verification_setVerified(array $in) {
  need_admin(); $id = (int)($in['id'] ?? 0); $ok = !empty($in['ok']);
  $u = row("SELECT * FROM users WHERE id = ? AND role = 'user'", [$id]); if (!$u) jerr('Usuario no encontrado', 404);
  q('UPDATE users SET vf = ?, vf_why = NULL WHERE id = ?', [$ok ? 'ok' : 'none', $id]);
  log_act($ok ? 'vf' : 'vfx', ($ok ? 'Verificó a ' : 'Quitó la verificación a ') . $u['name']);
  if ($ok) notify($id, '¡Cuenta verificada!', 'Tus anuncios ahora muestran la insignia de vendedor verificado.', ['tab' => 'profile']);
  return true;
}
function h_verification_pendingCount(array $in) { need_admin(); return (int)val("SELECT COUNT(*) FROM verification_requests WHERE status = 'pend'"); }

/* =============================================================== ADMINISTRACIÓN */
function h_admin_users(array $in) {
  need_admin(); $cnt = []; foreach (rows('SELECT user_id, COUNT(*) n FROM listings GROUP BY user_id') as $x) $cnt[(int)$x['user_id']] = (int)$x['n'];
  return array_map(fn($u) => m_user($u, true) + ['listings' => $cnt[(int)$u['id']] ?? 0], rows('SELECT * FROM users ORDER BY created_at'));
}
function h_admin_setBlocked(array $in) {
  $a = need_admin(); $id = (int)($in['id'] ?? 0); $b = !empty($in['blocked']);
  if ($id === (int)$a['id']) jerr('No puedes bloquearte a ti mismo');
  $u = row("SELECT * FROM users WHERE id = ? AND role = 'user'", [$id]); if (!$u) jerr('Usuario no encontrado (los administradores no se bloquean)', 404);
  q('UPDATE users SET blocked = ? WHERE id = ?', [$b ? 1 : 0, $id]);
  if ($b) pay_set('user', $id, false, $a, 'Cuenta bloqueada');
  log_act('blk', ($b ? 'Bloqueó' : 'Desbloqueó') . ' la cuenta de ' . $u['name']); return true;
}
/** Un administrador nuevo primero se registra como usuario normal; luego se promueve. */
function h_admin_promote(array $in) {
  $a = need_admin(); $id = (int)($in['id'] ?? 0);
  pass_confirm($a, (string)($in['adminPass'] ?? ''));                         // dar permisos de administrador exige confirmar la contraseña propia
  $u = row('SELECT * FROM users WHERE id = ?', [$id]); if (!$u) jerr('Usuario no encontrado', 404);
  if ($u['role'] === 'admin') return true;
  if ($u['blocked']) jerr('Esa cuenta está bloqueada. Desbloquéala antes de hacerla administradora.');
  q("UPDATE users SET role = 'admin', vf = 'none', vf_why = NULL, acc_status = 'ok', acc_why = NULL WHERE id = ?", [$id]);
  notify($id, 'Ahora eres administrador', 'Ya puedes entrar al panel de administración.', ['tab' => 'admin']);
  log_act('adm', 'Creó un administrador: ' . $u['name']); return true;
}
function h_admin_activity(array $in) {
  need_admin(); $lim = max(1, min(200, (int)($in['limit'] ?? 50)));
  return array_map(fn($a) => ['id' => (int)$a['id'], 'by' => $a['actor_id'] ? (int)$a['actor_id'] : null, 'bn' => $a['actor_name'], 'k' => $a['kind'], 't' => $a['text'], 'ts' => ms($a['created_at'])],
    rows("SELECT * FROM activity_log ORDER BY id DESC LIMIT $lim"));
}
function h_admin_metrics(array $in) { need_admin(); $o = []; foreach (rows('SELECT k, v FROM metrics') as $m) $o[$m['k']] = (int)$m['v']; return $o; }

/** Cuenta una métrica global (v g a c f w p r ao co). Solo claves permitidas. */
function h_track_hit(array $in) {
  $k = s($in, 'k', 4); if (!in_array($k, ['v', 'g', 'a', 'c', 'f', 'w', 'p', 'r', 'ao', 'co'], true)) return false;
  q('INSERT INTO metrics (k, v) VALUES (?, 1) ON DUPLICATE KEY UPDATE v = v + 1', [$k]); return true;
}