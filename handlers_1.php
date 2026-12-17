<?php
declare(strict_types=1);
defined('CM_API') or exit;
/* handlers_1.php — ping, autenticación, catálogos, perfiles, anuncios, favoritos */

function h_ping(array $in) {
  $t = microtime(true);
  $c = (int)val('SELECT COUNT(*) FROM categories'); $m = (int)val('SELECT COUNT(*) FROM divipola');
  return ['ok' => true, 'ms' => (int)round((microtime(true) - $t) * 1000), 'categories' => $c, 'municipalities' => $m, 'user' => (bool)me()];
}

/* =============================================================== AUTENTICACIÓN */
function free_uname(string $base): string {
  $base = preg_replace('/[^a-z0-9_.]/', '', mb_strtolower($base)) ?? '';
  if (strlen($base) < 3) $base = 'usuario';
  $base = substr($base, 0, 16); $u = $base; $i = 0;
  while (val('SELECT 1 FROM users WHERE uname = ?', [$u])) { $i++; $u = substr($base, 0, 20 - strlen((string)$i)) . $i; }
  return $u;
}
function h_auth_usernameAvailable(array $in) { $u = s($in, 'uname', 20); return valid_uname($u) && !val('SELECT 1 FROM users WHERE uname = ?', [$u]); }

/** Valida el tipo de cuenta y los datos propios de una empresa. Devuelve [tipo, nit, responsable]. */
function acc_fields(array $in): array {
  $tipo = s($in, 'tipo', 10) ?: 'persona';
  if (!in_array($tipo, ACC_TYPES, true)) jerr('Elige el tipo de cuenta');
  if ($tipo !== 'empresa') return [$tipo, null, null];
  $nit = preg_replace('/[\s.]/', '', s($in, 'nit', 30)); $contact = s($in, 'contact', 60);
  if (!preg_match('/^\d{6,10}(-\d)?$/', (string)$nit)) jerr('NIT no válido. Escríbelo así: 900123456-7');
  if (mb_strlen($contact) < 3) jerr('Escribe el nombre de la persona responsable de la empresa');
  return [$tipo, $nit, $contact];
}
function acc_label(string $tipo): string { return ['persona' => 'persona', 'empresa' => 'empresa', 'limitado' => 'usuario limitado'][$tipo] ?? $tipo; }

function h_auth_signUp(array $in) {
  rate_check('reg|' . client_ip(), 10, 60); rate_hit('reg|' . client_ip());
  $email = norm_email(s($in, 'email')); $pass = (string)($in['password'] ?? '');
  $name = s($in, 'name', 40); $uname = s($in, 'uname', 20); $tel = s($in, 'tel', 30);
  $dv = divipola_find(s($in, 'mun', 60), '27') ?? divipola_find('27001');   // código DIVIPOLA del municipio; sin dato válido, Quibdó
  if (!valid_email($email)) jerr('Correo no válido');
  pass_rule($pass);
  [$tipo, $nit, $contact] = acc_fields($in);
  if ($name === '') jerr($tipo === 'empresa' ? 'Escribe el nombre de la empresa' : 'Escribe tu nombre');
  if ($uname !== '' && !valid_uname($uname)) jerr('Usuario: 3 a 20 letras, números, punto o guion bajo');
  if ($tel !== '' && strlen(digits($tel)) < 7) jerr('Teléfono no válido');
  if (empty($in['terms'])) jerr('Debes aceptar los términos y condiciones');
  if (val('SELECT 1 FROM users WHERE email = ?', [$email])) jerr('Ese correo ya existe');
  if ($uname === '') $uname = free_uname(explode('@', $email)[0]);
  elseif (val('SELECT 1 FROM users WHERE uname = ?', [$uname])) jerr('Ese nombre de usuario ya está en uso');
  // toda cuenta nueva nace pendiente (acc_status = 'pend' por defecto): un administrador la revisa, igual que a los anuncios
  q('INSERT INTO users (email, pass_hash, name, uname, tel, mun, mun_code, terms_at, acc_type, nit, contact) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    [$email, password_hash($pass, PASSWORD_DEFAULT), $name, $uname, $tel ?: null, $dv['municipio'], $dv['cod_mpio'], now(), $tipo, $nit, $contact]);
  $id = (int)db()->lastInsertId();
  notify_admins('Nueva cuenta por revisar', $name . ' se registró como ' . acc_label($tipo), ['tab' => 'admin']);
  login_as($id);
  return m_user(row('SELECT * FROM users WHERE id = ?', [$id]), true);
}

/** Ingreso con correo O nombre de usuario (un mismo campo) y contraseña. Si la cuenta tiene verificación en dos pasos,
 *  la sesión NO se abre todavía: responde { twofa:true } y espera el código en auth.twofaVerify. */
function h_auth_signIn(array $in) {
  $who = mb_strtolower(s($in, 'email', 190)); $pass = (string)($in['password'] ?? '');
  $ip = client_ip(); $key = 'in|' . $ip . '|' . $who; $kip = 'inip|' . $ip;
  rate_check($kip, 40, 15);                                                   // muchas cuentas probadas desde una misma dirección
  rate_check($key, 8, 15);                                                    // muchos intentos sobre una misma cuenta
  $u = strlen($pass) <= 200 ? find_account($who) : null;
  $hash = $u['pass_hash'] ?? password_hash('x', PASSWORD_DEFAULT);          // mismo costo exista o no la cuenta
  $ok = password_verify($pass, (string)$hash) && $u && $u['pass_hash'];
  if (!$ok) { rate_hit($key); rate_hit($kip); jerr('Correo, usuario o contraseña incorrectos', 401); }
  if ($u['blocked'] && $u['role'] !== 'admin') jerr('Tu cuenta está bloqueada. Contacta a un administrador.', 403);
  if (password_needs_rehash($u['pass_hash'], PASSWORD_DEFAULT)) q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
  rate_clear($key);
  if ($u['totp_on']) { twofa_pending((int)$u['id']); return ['twofa' => true]; }
  login_as((int)$u['id']);
  return m_user(row('SELECT * FROM users WHERE id = ?', [$u['id']]), true);
}

function h_auth_signOut(array $in) {
  start_session(); $_SESSION = [];
  if (ini_get('session.use_cookies')) { $p = session_get_cookie_params(); setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Lax']); }
  @session_destroy(); return true;
}

/* --------------------------------------------------------------- verificación en dos pasos (2FA) */
/** Deja anotado que esta persona ya pasó la contraseña (o Google) y falta el código. Vale 5 minutos. */
function twofa_pending(int $uid): void { start_session(); session_regenerate_id(true); $_SESSION = ['tf' => ['uid' => $uid, 't' => time(), 'n' => 0]]; }
/** Código de respaldo de un solo uso: si coincide, se gasta. */
function twofa_use_backup(array $u, string $code): bool {
  $c = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $code) ?? ''); if (strlen($c) !== 10) return false;
  $list = json_arr($u['totp_codes']); $h = hash('sha256', $c); $hit = false;
  foreach ($list as $i => $x) if (is_string($x) && hash_equals($x, $h)) { unset($list[$i]); $hit = true; break; }
  if ($hit) q('UPDATE users SET totp_codes = ? WHERE id = ?', [json_encode(array_values($list)), $u['id']]);
  return $hit;
}
function h_auth_twofaVerify(array $in) {
  start_session(); $p = $_SESSION['tf'] ?? null;
  if (!is_array($p) || time() - (int)($p['t'] ?? 0) > 300) { unset($_SESSION['tf']); jerr('El ingreso venció. Escribe de nuevo tu contraseña.', 401); }
  $u = row('SELECT * FROM users WHERE id = ?', [(int)$p['uid']]);
  if (!$u || !$u['totp_on'] || ($u['blocked'] && $u['role'] !== 'admin')) { unset($_SESSION['tf']); jerr('El ingreso venció. Escribe de nuevo tu contraseña.', 401); }
  $key = 'tf|' . $u['id'];
  if ((int)$p['n'] >= 5) { unset($_SESSION['tf']); jerr('Demasiados intentos. Ingresa de nuevo con tu contraseña.', 401); }
  rate_check($key, 10, 15);                                                   // por cuenta, aunque se empiece el ingreso muchas veces
  $code = s($in, 'code', 24); $ok = false;
  $st = totp_match((string)$u['totp_secret'], $code, (int)$u['totp_last']);
  if ($st) { q('UPDATE users SET totp_last = ? WHERE id = ?', [$st, $u['id']]); $ok = true; }
  elseif (twofa_use_backup($u, $code)) $ok = true;
  if (!$ok) { $_SESSION['tf']['n'] = (int)$p['n'] + 1; rate_hit($key); jerr('El código no es correcto'); }
  login_as((int)$u['id']);
  return m_user(row('SELECT * FROM users WHERE id = ?', [$u['id']]), true);
}
/** Paso 1 para activarla: confirma la contraseña y entrega la llave para la app de autenticación (aún no queda activa). */
function h_auth_twofaSetup(array $in) {
  $u = need_user();
  if ($u['totp_on']) jerr('La verificación en dos pasos ya está activa');
  pass_confirm($u, (string)($in['password'] ?? ''));
  $secret = b32_encode(random_bytes(20));
  $_SESSION['tfs'] = ['s' => $secret, 't' => time()];
  return ['secret' => $secret, 'uri' => 'otpauth://totp/' . rawurlencode(APP_NAME . ':' . $u['email']) . '?secret=' . $secret . '&issuer=' . rawurlencode(APP_NAME) . '&digits=6&period=30'];
}
/** Paso 2: con un código válido de la app queda activa y se entregan los códigos de respaldo (se muestran una sola vez). */
function h_auth_twofaEnable(array $in) {
  $u = need_user(); $p = $_SESSION['tfs'] ?? null;
  if ($u['totp_on']) jerr('La verificación en dos pasos ya está activa');
  if (!is_array($p) || time() - (int)($p['t'] ?? 0) > 900) { unset($_SESSION['tfs']); jerr('La activación venció. Empieza de nuevo.'); }
  rate_limit('tfe|' . $u['id'], 12, 15);
  $st = totp_match((string)$p['s'], s($in, 'code', 12));
  if (!$st) jerr('El código no coincide. Revisa que la hora de tu teléfono sea la correcta e inténtalo otra vez.');
  $codes = []; $hashes = [];
  for ($i = 0; $i < 8; $i++) { $c = substr(b32_encode(random_bytes(8)), 0, 10); $codes[] = substr($c, 0, 5) . '-' . substr($c, 5); $hashes[] = hash('sha256', $c); }
  q('UPDATE users SET totp_secret = ?, totp_on = 1, totp_last = ?, totp_codes = ? WHERE id = ?', [(string)$p['s'], $st, json_encode($hashes), $u['id']]);
  unset($_SESSION['tfs']);
  notify((int)$u['id'], 'Verificación en dos pasos activada', 'Desde ahora te pediremos un código al ingresar.', ['tab' => 'profile']);
  if ($u['role'] === 'admin') log_act('tfa', 'Activó su verificación en dos pasos');
  return ['codes' => $codes];
}
function h_auth_twofaDisable(array $in) {
  $u = need_user(); if (!$u['totp_on']) return true;
  pass_confirm($u, (string)($in['password'] ?? ''));
  q('UPDATE users SET totp_secret = NULL, totp_on = 0, totp_last = 0, totp_codes = NULL WHERE id = ?', [$u['id']]);
  notify((int)$u['id'], 'Verificación en dos pasos desactivada', 'Si no fuiste tú, cambia tu contraseña ahora.', ['tab' => 'profile']);
  if ($u['role'] === 'admin') log_act('tfx', 'Desactivó su verificación en dos pasos');
  return true;
}
function h_auth_me(array $in) { $u = me(); return $u ? m_user($u, true) : null; }

/** Entrar con Google: el navegador manda el "credential" (id_token) de Google Identity Services. */
function h_auth_google(array $in) {
  if (GOOGLE_CLIENT_ID === '') jerr('El acceso con Google no está activado', 501);
  $tok = s($in, 'credential', 4000);
  if ($tok === '') jerr('Falta la credencial de Google');
  $ctx = stream_context_create(['http' => ['timeout' => 8, 'ignore_errors' => true]]);
  $res = @file_get_contents('https://oauth2.googleapis.com/tokeninfo?id_token=' . rawurlencode($tok), false, $ctx);
  $g = $res ? json_decode($res, true) : null;
  if (!is_array($g) || ($g['aud'] ?? '') !== GOOGLE_CLIENT_ID || !in_array($g['iss'] ?? '', ['accounts.google.com', 'https://accounts.google.com'], true)
      || ($g['email_verified'] ?? '') !== 'true' || (int)($g['exp'] ?? 0) < time()) jerr('No se pudo verificar tu cuenta de Google', 401);
  $sub = (string)$g['sub']; $email = norm_email((string)$g['email']);
  $u = row('SELECT * FROM users WHERE google_sub = ?', [$sub]) ?: row('SELECT * FROM users WHERE email = ?', [$email]);
  if ($u) {
    $why = google_block_reason($u, $sub);
    if ($why === 'blocked') jerr('Tu cuenta está bloqueada. Contacta a un administrador.', 403);
    if ($why === 'link') jerr('Ese correo ya tiene una cuenta con contraseña. Ingresa con tu correo y tu contraseña.', 409);
    if ($why) jerr('No se pudo verificar tu cuenta de Google', 401);
  } else {
    q("INSERT INTO users (email, google_sub, name, uname, provider, onboarding, terms_at) VALUES (?,?,?,?, 'google', 1, ?)",
      [$email, $sub, mb_substr((string)($g['name'] ?? explode('@', $email)[0]), 0, 40), free_uname(explode('@', $email)[0]), now()]);
    $u = row('SELECT * FROM users WHERE id = ?', [(int)db()->lastInsertId()]);
  }
  if ($u['totp_on']) { twofa_pending((int)$u['id']); return ['twofa' => true]; }
  login_as((int)$u['id']);
  return m_user($u, true);
}
/** ¿Por qué esta cuenta existente NO puede entrar con esta cuenta de Google? ('' = sí puede).
 *  - verify:  el correo ya está unido a OTRA cuenta de Google.
 *  - link:    la cuenta se creó con correo y contraseña y nunca entró con Google. Como el registro no comprueba que el correo
 *             sea de quien lo escribe, unirla sola dejaría entrar a quien la registró antes con el correo de otra persona. */
function google_block_reason(array $u, string $sub): string {
  if ($u['blocked'] && $u['role'] !== 'admin') return 'blocked';
  if ($u['google_sub']) return hash_equals((string)$u['google_sub'], $sub) ? '' : 'verify';
  return 'link';
}

function find_account(string $q): ?array {
  $q = trim($q); if ($q === '') return null;
  return str_contains($q, '@') ? row('SELECT * FROM users WHERE email = ?', [norm_email($q)]) : row('SELECT * FROM users WHERE uname = ?', [$q]);
}
/** Envía un código de 6 dígitos al correo. Siempre responde igual (no revela si la cuenta existe). */
function h_auth_sendRecoveryCode(array $in) {
  rate_check('rec|' . client_ip(), 5, 15); rate_hit('rec|' . client_ip());
  $u = find_account(s($in, 'q', 190));
  $out = ['sent' => true];
  if ($u && !$u['blocked']) {
    q('DELETE FROM password_resets WHERE user_id = ?', [$u['id']]);
    $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    q('INSERT INTO password_resets (user_id, code_hash, expires_at) VALUES (?,?,?)', [$u['id'], password_hash($code, PASSWORD_DEFAULT), gmdate('Y-m-d H:i:s', time() + 900)]);
    send_mail($u['email'], 'Tu código de ' . APP_NAME, "Tu código para cambiar la contraseña es: $code\nVence en 15 minutos.\nSi no fuiste tú, ignora este mensaje.");
    if (DEBUG_RETURN_CODE && APP_ENV === 'development' && in_array(client_ip(), ['127.0.0.1', '::1'], true)) $out['code'] = $code;   // solo en el equipo de desarrollo
  }
  return $out;
}
function h_auth_resetPassword(array $in) {
  $pass = (string)($in['password'] ?? '');
  rate_limit('rst|' . client_ip(), 15, 15);
  pass_rule($pass);
  $u = find_account(s($in, 'q', 190));
  $r = $u ? row('SELECT * FROM password_resets WHERE user_id = ? AND expires_at > ? ORDER BY id DESC LIMIT 1', [$u['id'], now()]) : null;
  if (!$r || $r['attempts'] >= 5) jerr('El código es incorrecto o venció');
  if (!password_verify(trim((string)($in['code'] ?? '')), $r['code_hash'])) {
    q('UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?', [$r['id']]);
    jerr('El código es incorrecto o venció');
  }
  q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);   // al cambiar la huella de la contraseña se cierran todas las sesiones abiertas de esa cuenta
  q('DELETE FROM password_resets WHERE user_id = ?', [$u['id']]);
  notify((int)$u['id'], 'Tu contraseña cambió', 'Se restableció con un código enviado a tu correo. Si no fuiste tú, contacta al equipo.', ['tab' => 'profile']);
  return true;
}
function h_auth_changePassword(array $in) {
  $u = need_user(); $new = (string)($in['next'] ?? '');
  pass_rule($new, 'La nueva contraseña');
  if ($u['pass_hash']) pass_confirm($u, (string)($in['current'] ?? ''));
  q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
  session_rebind((int)$u['id']);                                             // este dispositivo sigue dentro; los demás deben ingresar otra vez
  return true;
}
function h_auth_changeEmail(array $in) {
  $u = need_user(); $email = norm_email(s($in, 'email'));
  if (!valid_email($email)) jerr('Correo no válido');
  if ($u['pass_hash']) pass_confirm($u, (string)($in['password'] ?? ''));
  if (val('SELECT 1 FROM users WHERE email = ? AND id <> ?', [$email, $u['id']])) jerr('Ese correo ya existe');
  if ($email !== $u['email']) {
    q('UPDATE users SET email = ? WHERE id = ?', [$email, $u['id']]);
    q('DELETE FROM password_resets WHERE user_id = ?', [$u['id']]);          // un código pedido para el correo anterior ya no sirve
    send_mail($u['email'], 'Cambió el correo de tu cuenta de ' . APP_NAME, "El correo de tu cuenta ahora es $email.\nSi no fuiste tú, contacta al equipo de " . APP_NAME . '.');
  }
  return true;
}
function h_auth_deleteAccount(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  if ($u['pass_hash']) pass_confirm($u, (string)($in['password'] ?? ''));
  if (!empty($u['is_super'])) jerr('La cuenta del super administrador no se elimina desde la app');
  if ($u['role'] === 'admin' && (int)val("SELECT COUNT(*) FROM users WHERE role = 'admin' AND blocked = 0") <= 1) jerr('No puedes eliminar al único administrador');
  $photos = []; foreach (rows('SELECT photos FROM listings WHERE user_id = ?', [$id]) as $l) $photos = array_merge($photos, json_arr($l['photos']));
  $vf = rows('SELECT doc_path, selfie_path FROM verification_requests WHERE user_id = ?', [$id]);
  $imgs = array_column(rows('SELECT image FROM messages WHERE sender_id = ? AND image IS NOT NULL', [$id]), 'image');
  q('DELETE FROM users WHERE id = ?', [$id]);             // cascada: anuncios, chats, favoritos, calificaciones...
  rm_files('listing', $photos); rm_file('avatar', $u['avatar']); rm_files('chat', $imgs);
  foreach ($vf as $v) { rm_file('vf', $v['doc_path']); rm_file('vf', $v['selfie_path']); }
  start_session(); $_SESSION = []; @session_destroy();
  return true;
}

/* =============================================================== CATÁLOGOS */
function h_catalog_categories(array $in) {
  $u = me(); $all = !empty($in['all']) && $u && $u['role'] === 'admin';
  $rs = rows('SELECT * FROM categories' . ($all ? '' : ' WHERE active = 1') . ' ORDER BY sort, created_at');
  return array_map(fn($c) => [$c['id'], $c['name'], $c['icon'], ['active' => (bool)$c['active'], 'base' => (bool)$c['is_base']]], $rs);
}
function h_catalog_addCategory(array $in) {
  need_admin(); $name = s($in, 'name', 22);
  if (mb_strlen($name) < 2) jerr('Escribe un nombre (mín. 2 letras)');
  if (val('SELECT 1 FROM categories WHERE name = ?', [$name])) jerr('Esa categoría ya existe');
  $id = 'k' . time();
  q('INSERT INTO categories (id, name, icon) VALUES (?,?,?)', [$id, $name, preg_replace('/[^a-z0-9_-]/i', '', s($in, 'icon', 20)) ?: 'tag']);
  return [$id, $name];
}
function h_catalog_setCategoryActive(array $in) { need_admin(); q('UPDATE categories SET active = ? WHERE id = ?', [empty($in['active']) ? 0 : 1, s($in, 'id', 20)]); return true; }
function h_catalog_removeCategory(array $in) {
  need_admin(); $id = s($in, 'id', 20);
  if (val('SELECT is_base FROM categories WHERE id = ?', [$id])) jerr('Las categorías base no se pueden eliminar');
  if (val('SELECT 1 FROM listings WHERE category_id = ? LIMIT 1', [$id])) jerr('Tiene anuncios; mejor ocúltala');
  q('DELETE FROM categories WHERE id = ?', [$id]); return true;
}
/** Municipios del país (DIVIPOLA): [[nombre, lat, lng, código], ...]. Los dos primeros dígitos del código son el departamento. */
function h_catalog_municipalities(array $in) {
  return array_map(fn($m) => [$m['municipio'], round((float)$m['latitud'], 4), round((float)$m['longitud'], 4), $m['cod_mpio']],
    rows('SELECT cod_mpio, municipio, latitud, longitud FROM divipola ORDER BY municipio, cod_mpio'));
}
/** Departamentos: [[código, nombre], ...]. */
function h_catalog_departments(array $in) {
  return array_map(fn($d) => [$d['cod_dpto'], $d['departamento']], rows('SELECT DISTINCT cod_dpto, departamento FROM divipola ORDER BY departamento'));
}
function h_catalog_barrios(array $in) { return array_column(rows('SELECT name FROM barrios ORDER BY name'), 'name'); }

/* =============================================================== PERFILES */
function h_profiles_get(array $in) { $u = row('SELECT * FROM users WHERE id = ?', [(int)($in['id'] ?? 0)]); return $u ? m_user($u) : null; }
function h_profiles_me(array $in) { $u = me(); return $u ? m_user($u, true) : null; }
function h_profiles_update(array $in) {
  $u = need_user(); $id = (int)$u['id']; $set = []; $p = [];
  if (array_key_exists('name', $in)) { $v = s($in, 'name', 40); if ($v === '') jerr('Escribe tu nombre'); $set[] = 'name = ?'; $p[] = $v; }
  if (array_key_exists('uname', $in)) {
    $v = s($in, 'uname', 20);
    if ($v !== '') { if (!valid_uname($v)) jerr('Usuario: 3 a 20 letras, números, punto o guion bajo'); if (val('SELECT 1 FROM users WHERE uname = ? AND id <> ?', [$v, $id])) jerr('Ese nombre de usuario ya está en uso'); }
    $set[] = 'uname = ?'; $p[] = $v ?: null;
  }
  if (array_key_exists('bio', $in)) { $set[] = 'bio = ?'; $p[] = s($in, 'bio', 240) ?: null; }
  if (array_key_exists('mun', $in)) { $dv = divipola_find(s($in, 'mun', 60), substr((string)$u['mun_code'], 0, 2)); if (!$dv) jerr('Municipio no válido'); array_push($set, 'mun = ?', 'mun_code = ?'); array_push($p, $dv['municipio'], $dv['cod_mpio']); }
  if (array_key_exists('barrio', $in)) { $set[] = 'barrio = ?'; $p[] = s($in, 'barrio', 80) ?: null; }
  if (array_key_exists('showTel', $in)) { $set[] = 'show_tel = ?'; $p[] = empty($in['showTel']) ? 0 : 1; }
  if (array_key_exists('tel', $in)) { $v = s($in, 'tel', 30); if ($v !== '' && strlen(digits($v)) < 7) jerr('Teléfono no válido'); $set[] = 'tel = ?'; $p[] = $v ?: null; }
  if ($set) { $p[] = $id; q('UPDATE users SET ' . implode(', ', $set) . ' WHERE id = ?', $p); }   // solo columnas permitidas: nunca role/blocked/vf
  return m_user(row('SELECT * FROM users WHERE id = ?', [$id]), true);
}
function h_profiles_setAvatar(array $in) {
  $u = need_user(); $path = save_image((string)($in['file'] ?? ''), 'avatar', (string)$u['id']);
  q('UPDATE users SET avatar = ? WHERE id = ?', [$path, $u['id']]); rm_file('avatar', $u['avatar']);
  return img_url('avatar', $path);
}
function h_profiles_removeAvatar(array $in) { $u = need_user(); q('UPDATE users SET avatar = NULL WHERE id = ?', [$u['id']]); rm_file('avatar', $u['avatar']); return true; }
function h_profiles_completeOnboarding(array $in) {
  $u = need_user();
  if (!empty($in['avatar'])) h_profiles_setAvatar(['file' => $in['avatar']]);
  $acc = array_key_exists('tipo', $in) && $u['role'] !== 'admin' && !acc_ok($u) ? acc_fields($in) : null;   // quien entra con Google elige aquí su tipo de cuenta
  h_profiles_update(['name' => $in['name'] ?? $u['name'], 'uname' => $in['uname'] ?? ($u['uname'] ?? '')]);
  q('UPDATE users SET onboarding = 0 WHERE id = ?', [$u['id']]);
  if ($acc) q('UPDATE users SET acc_type = ?, nit = ?, contact = ? WHERE id = ?', [$acc[0], $acc[1], $acc[2], $u['id']]);
  if ($u['onboarding'] && !acc_ok($u)) notify_admins('Nueva cuenta por revisar', s($in, 'name', 40) ?: $u['name'], ['tab' => 'admin']);
  return true;
}

/* =============================================================== REVISIÓN DE CUENTAS */
/** El administrador aprueba o rechaza una cuenta (igual que un anuncio). Rechazar exige un motivo. */
function h_accounts_decide(array $in) {
  $a = need_admin(); $st = s($in, 'status', 3); $why = s($in, 'reason', 255);
  if (!in_array($st, ['ok', 'rej'], true)) jerr('Estado no válido');
  if ($st === 'rej' && $why === '') jerr('Elige un motivo de rechazo');
  $u = row('SELECT * FROM users WHERE id = ?', [(int)($in['id'] ?? 0)]);
  if (!$u) jerr('Cuenta no encontrada', 404);
  if ($u['role'] === 'admin') jerr('Las cuentas de administrador no pasan por revisión');
  if ($u['acc_status'] === $st) return true;
  q('UPDATE users SET acc_status = ?, acc_why = ?, acc_by = ?, acc_at = ? WHERE id = ?', [$st, $st === 'ok' ? null : $why, $a['id'], now(), $u['id']]);
  if ($st === 'ok') notify((int)$u['id'], '¡Cuenta aprobada!', $u['acc_type'] === 'limitado' ? 'Ya puedes escribir a los vendedores y guardar tus favoritos.' : 'Ya puedes publicar y conversar en ChocoMarket.', ['tab' => 'profile']);
  else notify((int)$u['id'], 'Cuenta no aprobada', $why . '. Corrige tus datos en tu perfil y envíala otra vez.', ['tab' => 'profile']);
  log_act($st === 'ok' ? 'aok' : 'arej', ($st === 'ok' ? 'Aprobó la cuenta de ' : 'Rechazó la cuenta de ') . $u['name']);
  return true;
}
/**
 * La persona corrige los datos de su cuenta o cambia de tipo. La cuenta vuelve a revisión,
 * salvo que ya estuviera aprobada y solo pase a usuario limitado (ese cambio le quita permisos, no se los da).
 */
function h_accounts_resubmit(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  if ($u['role'] === 'admin') jerr('Las cuentas de administrador no pasan por revisión');
  rate_check('acc|' . $id, 6, 60); rate_hit('acc|' . $id);
  [$tipo, $nit, $contact] = acc_fields($in);
  $same = $tipo === $u['acc_type'] && $nit === ($u['nit'] ?? null) && $contact === ($u['contact'] ?? null);
  if ($same && $u['acc_status'] !== 'rej') return m_user($u, true);
  $keep = $u['acc_status'] === 'ok' && $tipo === 'limitado';
  q('UPDATE users SET acc_type = ?, nit = ?, contact = ?, acc_status = ?, acc_why = NULL, acc_by = NULL, acc_at = ? WHERE id = ?', [$tipo, $nit, $contact, $keep ? 'ok' : 'pend', $keep ? $u['acc_at'] : null, $id]);
  if (!$keep && $u['acc_status'] !== 'pend') notify_admins('Cuenta por revisar de nuevo', $u['name'] . ' envió su cuenta como ' . acc_label($tipo), ['tab' => 'admin']);
  return m_user(row('SELECT * FROM users WHERE id = ?', [$id]), true);
}
function h_profiles_blockedIds(array $in) {
  $id = (int)need_user()['id']; $r = rows('SELECT blocker_id, blocked_id FROM user_blocks WHERE blocker_id = ? OR blocked_id = ?', [$id, $id]);
  return ['iBlocked' => array_values(array_map(fn($x) => (int)$x['blocked_id'], array_filter($r, fn($x) => (int)$x['blocker_id'] === $id))),
          'blockedMe' => array_values(array_map(fn($x) => (int)$x['blocker_id'], array_filter($r, fn($x) => (int)$x['blocked_id'] === $id)))];
}
function h_profiles_block(array $in) {
  $id = (int)need_user()['id']; $o = (int)($in['id'] ?? 0);
  if ($o === $id || !val('SELECT 1 FROM users WHERE id = ?', [$o])) jerr('Usuario no válido');
  if (is_admin_id($o)) jerr('No puedes bloquear a un administrador');
  q('INSERT IGNORE INTO user_blocks (blocker_id, blocked_id) VALUES (?,?)', [$id, $o]); return true;
}
function h_profiles_unblock(array $in) { q('DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?', [need_user()['id'], (int)($in['id'] ?? 0)]); return true; }

/* =============================================================== ANUNCIOS */
/** Búsqueda de anuncios activos. $max = tope por página (100 desde la API pública; boot usa más). */
function search_listings(array $in, int $max = 100, bool $count = false): array {
  $u = me(); $uid = $u ? (int)$u['id'] : 0;
  $w = ["l.status = 'ok'", 'l.paused = 0', 'l.sold = 0', 'u.blocked = 0']; $p = [];
  if (s($in, 'cat', 20) !== '') { $w[] = 'l.category_id = ?'; $p[] = s($in, 'cat', 20); }
  if (is_array($in['cats'] ?? null)) {                                   // varias categorías a la vez
    $cs = array_slice(array_values(array_filter(array_map(fn($c) => is_string($c) ? mb_substr(trim($c), 0, 20) : '', $in['cats']), 'strlen')), 0, 30);
    if ($cs) { $w[] = 'l.category_id IN (' . in_list($cs) . ')'; array_push($p, ...$cs); }
  }
  /* promociones: precio de oferta vigente hoy; $eff es el precio que realmente se cobra */
  $hoy = date('Y-m-d');
  $pon = "(l.promo_price > 0 AND l.promo_price < l.price AND l.promo_until >= '$hoy')";
  $eff = "(CASE WHEN $pon THEN l.promo_price ELSE l.price END)";
  $pct = "(CAST(l.price AS SIGNED) - CAST(l.promo_price AS SIGNED)) * 100";
  $sec = s($in, 'sec', 5);
  /* eventos: los que ya pasaron no salen en las pestañas del inicio (un evento de hoy vale todo el día) */
  $evOn = "l.event_at >= '$hoy 00:00:00'";
  $secSql = ['prod' => "l.category_id NOT IN ('srv','emp','evt')", 'srv' => "l.category_id IN ('srv','emp')", 'evt' => "l.category_id = 'evt'"];
  if ($sec === 'prod' || $sec === 'srv') $w[] = $secSql[$sec];           // pestañas del inicio
  elseif ($sec === 'evt') {
    $w[] = $secSql['evt']; $w[] = $evOn;
    $et = is_array($in['etipos'] ?? null) ? array_values(array_unique(array_intersect($in['etipos'], EVENT_TYPES))) : [];
    if ($et) { $w[] = 'l.event_type IN (' . in_list($et) . ')'; array_push($p, ...$et); }
    /* cuándo: hoy, este fin de semana (viernes a domingo), próximos 7 o 30 días */
    $dow = (int)date('w'); $dia = fn(int $n) => date('Y-m-d', strtotime("+$n days"));
    $rango = match (s($in, 'cuando', 4)) {
      'hoy' => [$hoy, $hoy], 'sem' => [$hoy, $dia(7)], 'mes' => [$hoy, $dia(30)],
      'fin' => $dow === 0 ? [$hoy, $hoy] : [$dia(max(0, 5 - $dow)), $dia(7 - $dow)],
      default => null };
    if ($rango) $w[] = "l.event_at BETWEEN '{$rango[0]} 00:00:00' AND '{$rango[1]} 23:59:59'";
    if (!empty($in['gratis'])) $w[] = 'l.price = 0';
  }
  elseif ($sec === 'promo') {
    $w[] = $pon; $w[] = "(l.category_id <> 'evt' OR $evOn)";
    $tp = is_array($in['tipos'] ?? null) ? array_values(array_unique(array_intersect($in['tipos'], ['prod', 'srv', 'evt']))) : [];
    if ($tp && count($tp) < 3) $w[] = '(' . implode(' OR ', array_map(fn($t) => $secSql[$t], $tp)) . ')';
    $disc = max(0, min(99, (int)($in['disc'] ?? 0)));
    if ($disc > 0) { $w[] = "$pct >= ? * CAST(l.price AS SIGNED)"; $p[] = $disc; }
    if (!empty($in['hoy'])) $w[] = "l.promo_until = '$hoy'";
  }
  /* ubicación en cascada (DIVIPOLA): municipio = código de 5 dígitos; departamento = sus 2 primeros dígitos */
  $mun = s($in, 'mun', 60); $dep = s($in, 'dep', 2);
  if (preg_match('/^\d{5}$/', $mun)) { $w[] = 'l.mun_code = ?'; $p[] = $mun; }
  elseif ($mun !== '') { $w[] = 'l.mun = ?'; $p[] = $mun; }
  elseif (preg_match('/^\d{2}$/', $dep)) { $w[] = 'l.mun_code LIKE ?'; $p[] = $dep . '%'; }
  if (!empty($in['vf'])) $w[] = "u.vf = 'ok'";
  if ((int)($in['min'] ?? 0) > 0) { $w[] = "$eff > 0 AND $eff >= ?"; $p[] = (int)$in['min']; }
  if ((int)($in['max'] ?? 0) > 0) { $w[] = "$eff > 0 AND $eff <= ?"; $p[] = (int)$in['max']; }
  if (s($in, 'barrio', 80) !== '') { $w[] = 'l.barrio LIKE ?'; $p[] = '%' . addcslashes(s($in, 'barrio', 80), '%_\\') . '%'; }
  if (!empty($in['foto'])) $w[] = "l.photos <> '[]'";
  if ((int)($in['before'] ?? 0) > 0) { $w[] = 'l.id < ?'; $p[] = (int)$in['before']; }   // cursor para paginar el feed (orden reciente)
  if ($uid) { $w[] = 'NOT EXISTS (SELECT 1 FROM user_blocks b WHERE (b.blocker_id = ? AND b.blocked_id = l.user_id) OR (b.blocker_id = l.user_id AND b.blocked_id = ?))'; array_push($p, $uid, $uid); }
  $stop = ['de', 'el', 'la', 'los', 'las', 'en', 'un', 'una', 'con', 'para', 'por', 'del', 'al', 'que', 'se', 'mi', 'busco', 'quiero', 'necesito'];
  $words = array_slice(array_values(array_filter(preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower(s($in, 'q', 100))) ?: [], fn($x) => mb_strlen($x) > 1 && !in_array($x, $stop, true))), 0, 6);
  foreach ($words as $wd) {      // la colación utf8mb4_unicode_ci ignora tildes y mayúsculas: "malecon" encuentra "malecón"
    $w[] = '(l.title LIKE ? OR l.description LIKE ? OR l.barrio LIKE ? OR l.mun LIKE ? OR d.departamento LIKE ? OR c.name LIKE ?)';
    $like = '%' . addcslashes($wd, '%_\\') . '%'; array_push($p, $like, $like, $like, $like, $like, $like);
  }
  $ord = match (s($in, 'ord', 10)) { 'menor' => "CASE WHEN l.price = 0 THEN 9223372036854775807 ELSE $eff END ASC, l.id DESC", 'mayor' => "$eff DESC, l.id DESC",
    'desc' => "CASE WHEN $pon THEN $pct / l.price ELSE 0 END DESC, l.id DESC", 'fin' => "CASE WHEN $pon THEN l.promo_until ELSE '9999-12-31' END ASC, l.id DESC",
    'prox' => "CASE WHEN l.event_at IS NULL THEN '9999-12-31' ELSE l.event_at END ASC, l.id DESC", default => 'l.created_at DESC, l.id DESC' };
  $lim = max(1, min($max, (int)($in['limit'] ?? 24))); $off = max(0, (int)($in['offset'] ?? 0));
  $from = "FROM listings l JOIN users u ON u.id = l.user_id JOIN categories c ON c.id = l.category_id JOIN divipola d ON d.cod_mpio = l.mun_code WHERE " . implode(' AND ', $w);
  $items = m_listings(rows("SELECT l.* $from ORDER BY $ord LIMIT $lim OFFSET $off", $p));
  return $count ? ['items' => $items, 'total' => (int)val("SELECT COUNT(*) $from", $p)] : $items;
}
function h_listings_search(array $in) { return search_listings($in, 100); }
/** Búsqueda del inicio: { items, total } — total es cuántos anuncios cumplen los filtros en todo el país, no solo los de esta página. */
function h_listings_page(array $in) { return search_listings($in, 100, true); }
/** Feed paginado por cursor: { items, next } — next es el id para pedir la página siguiente (o null si no hay más). */
function h_listings_feed(array $in) {
  $lim = max(1, min(100, (int)($in['limit'] ?? 24)));
  $in['limit'] = $lim; $in['ord'] = 'rec';
  $items = search_listings($in, 100);
  return ['items' => $items, 'next' => count($items) === $lim ? $items[count($items) - 1]['id'] : null];
}
function listing_visible(array $r): bool {
  if ($r['status'] === 'ok' && !$r['paused'] && !$r['sold'] && !val('SELECT blocked FROM users WHERE id = ?', [$r['user_id']])) return true;
  $u = me(); if (!$u) return false;
  return $u['role'] === 'admin' || (int)$u['id'] === (int)$r['user_id']
    || (bool)val('SELECT 1 FROM conversations WHERE listing_id = ? AND (user_a = ? OR user_b = ?)', [$r['id'], $u['id'], $u['id']]);
}
function h_listings_get(array $in) {
  $r = row('SELECT * FROM listings WHERE id = ?', [(int)($in['id'] ?? 0)]);
  return ($r && listing_visible($r)) ? m_listings([$r])[0] : null;
}
function h_listings_mine(array $in) { return m_listings(rows('SELECT * FROM listings WHERE user_id = ? ORDER BY created_at DESC', [need_user()['id']])); }
function h_listings_bySeller(array $in) {
  return m_listings(rows("SELECT l.* FROM listings l JOIN users u ON u.id = l.user_id WHERE l.user_id = ? AND l.status = 'ok' AND l.paused = 0 AND l.sold = 0 AND u.blocked = 0 ORDER BY l.created_at DESC", [(int)($in['id'] ?? 0)]));
}
function listing_fields(array $in, array $u): array {
  $t = s($in, 't', 150); if ($t === '') jerr('Escribe un título');
  $c = s($in, 'c', 20); if (!val('SELECT 1 FROM categories WHERE id = ? AND active = 1', [$c])) jerr('Elige una categoría válida');
  $dv = divipola_find(s($in, 'mun', 60), substr((string)$u['mun_code'], 0, 2)) ?? divipola_find((string)$u['mun_code']) ?? divipola_find('27001');   // sin dato válido, el municipio de quien publica
  $price = max(0, min(9_000_000_000_000, (int)($in['p'] ?? 0)));
  /* promoción opcional: pp = precio de oferta, pu = último día (AAAA-MM-DD). p sigue siendo el precio normal. */
  $pp = max(0, (int)($in['pp'] ?? 0)); $pu = null;
  if ($pp > 0) {
    if ($c === 'emp') jerr('Las ofertas de empleo no llevan promoción');
    if ($price <= 0 || $pp >= $price) jerr('El precio en promoción debe ser menor que el precio normal');
    $pu = s($in, 'pu', 10); $d = DateTime::createFromFormat('!Y-m-d', $pu);
    if (!$d || $d->format('Y-m-d') !== $pu) jerr('Indica hasta qué día vale la promoción');
    if ($pu < date('Y-m-d')) jerr('La promoción debe terminar hoy o después');
    if ($pu > date('Y-m-d', strtotime('+90 days'))) jerr('La promoción puede durar máximo 90 días');
  }
  /* evento: et = tipo, ea = inicio (AAAA-MM-DD HH:MM, hora de Colombia); el lugar va en loc y es obligatorio */
  $ea = null; $et = '';
  if ($c === 'evt') {
    $et = s($in, 'et', 12); if (!in_array($et, EVENT_TYPES, true)) jerr('Elige el tipo de evento');
    $raw = str_replace('T', ' ', s($in, 'ea', 16)); $d = DateTime::createFromFormat('!Y-m-d H:i', $raw);
    if (!$d || $d->format('Y-m-d H:i') !== $raw) jerr('Indica la fecha y la hora del evento');
    if ($raw < date('Y-m-d H:i')) jerr('La fecha del evento ya pasó');
    if ($raw > date('Y-m-d H:i', strtotime('+1 year'))) jerr('El evento se puede publicar con máximo un año de anticipación');
    if (s($in, 'loc', 80) === '') jerr('Indica el lugar del evento');
    $ea = $raw . ':00';
  }
  return ['title' => $t, 'category_id' => $c, 'price' => $price, 'promo_price' => $pp, 'promo_until' => $pu, 'event_at' => $ea, 'event_type' => $et, 'barrio' => s($in, 'loc', 80), 'mun' => $dv['municipio'], 'mun_code' => $dv['cod_mpio'], 'description' => s($in, 'd', 4000) ?: 'Sin descripción.'];
}
/** Fotos por anuncio: 4 en general; Servicios admite hasta 12 (trabajos terminados, el local, las herramientas). */
function listing_photo_max(string $cat): int { return $cat === 'srv' ? 12 : 4; }
function h_listings_create(array $in) {
  $u = need_seller(); $f = listing_fields($in, $u);
  if ($u['role'] !== 'admin') rate_limit('pub|' . $u['id'], 20, 60);
  $ph = is_array($in['ph'] ?? null) ? array_slice(array_values($in['ph']), 0, listing_photo_max($f['category_id'])) : [];
  if (count($ph) < 1) jerr('Agrega al menos una foto real');
  $paths = []; foreach ($ph as $d) $paths[] = save_image((string)$d, 'listing', (string)$u['id']);
  try {
    q("INSERT INTO listings (user_id, category_id, title, price, promo_price, promo_until, event_at, event_type, barrio, mun, mun_code, description, photos, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [$u['id'], $f['category_id'], $f['title'], $f['price'], $f['promo_price'], $f['promo_until'], $f['event_at'], $f['event_type'], $f['barrio'], $f['mun'], $f['mun_code'], $f['description'], json_encode($paths), $f['category_id'] === 'srv' ? 'ok' : 'pend']);   // Servicios se publica sin revisión; el resto pasa por el administrador
  } catch (Throwable $e) { rm_files('listing', $paths); throw $e; }
  $id = (int)db()->lastInsertId();
  if ($f['category_id'] !== 'srv') notify_admins('Nuevo anuncio por revisar', '«' . $f['title'] . '»', ['tab' => 'admin']);
  return m_listings([row('SELECT * FROM listings WHERE id = ?', [$id])])[0];
}
function h_listings_update(array $in) {
  $u = need_seller(); $id = (int)($in['id'] ?? 0);
  $r = row('SELECT * FROM listings WHERE id = ? AND user_id = ?', [$id, $u['id']]);
  if (!$r) jerr('Anuncio no encontrado', 404);
  $f = listing_fields($in, $u); $old = json_arr($r['photos']); $new = []; $fresh = [];
  foreach (array_slice(array_values(is_array($in['ph'] ?? null) ? $in['ph'] : []), 0, listing_photo_max($f['category_id'])) as $d) {
    $d = (string)$d;
    if (str_starts_with($d, 'data:')) { $x = save_image($d, 'listing', (string)$u['id']); $new[] = $x; $fresh[] = $x; }
    else { $rel = rel_of('listing', $d); if (in_array($rel, $old, true)) $new[] = $rel; }   // solo se aceptan fotos que ya eran suyas
  }
  if (!$new) { rm_files('listing', $fresh); jerr('Deja al menos una foto'); }
  $changed = $f['title'] !== $r['title'] || $f['category_id'] !== $r['category_id'] || $f['price'] !== (int)$r['price'] || $f['promo_price'] !== (int)$r['promo_price'] || $f['promo_until'] !== $r['promo_until'] || $f['event_at'] !== $r['event_at'] || $f['event_type'] !== $r['event_type'] || $f['barrio'] !== $r['barrio']
    || $f['mun_code'] !== $r['mun_code'] || $f['description'] !== $r['description'] || $new !== $old;
  $status = ($f['category_id'] === 'srv' && $r['status'] !== 'rej') ? 'ok' : ($changed ? 'pend' : $r['status']);   // Servicios nunca vuelve a revisión
  q('UPDATE listings SET title=?, category_id=?, price=?, promo_price=?, promo_until=?, event_at=?, event_type=?, barrio=?, mun=?, mun_code=?, description=?, photos=?, status=?, paused=?, reviewed_by=?, reviewed_at=? WHERE id=?',
    [$f['title'], $f['category_id'], $f['price'], $f['promo_price'], $f['promo_until'], $f['event_at'], $f['event_type'], $f['barrio'], $f['mun'], $f['mun_code'], $f['description'], json_encode($new), $status, $changed ? 0 : $r['paused'],
     ($changed && $status === 'pend') ? null : $r['reviewed_by'], ($changed && $status === 'pend') ? null : $r['reviewed_at'], $id]);
  rm_files('listing', array_diff($old, $new));
  if ($changed && $status === 'pend' && $r['status'] !== 'pend') notify_admins('Anuncio editado por revisar', '«' . $f['title'] . '»', ['tab' => 'admin']);   // al editar vuelve a revisión
  return m_listings([row('SELECT * FROM listings WHERE id = ?', [$id])])[0];
}
function h_listings_setPaused(array $in) { q("UPDATE listings SET paused = ? WHERE id = ? AND user_id = ? AND status = 'ok'", [empty($in['paused']) ? 0 : 1, (int)($in['id'] ?? 0), need_user()['id']]); return true; }
function h_listings_setSold(array $in) { q('UPDATE listings SET sold = ?, paused = 0 WHERE id = ? AND user_id = ?', [empty($in['sold']) ? 0 : 1, (int)($in['id'] ?? 0), need_user()['id']]); return true; }
function h_listings_remove(array $in) {
  $u = need_user(); $r = row('SELECT * FROM listings WHERE id = ?', [(int)($in['id'] ?? 0)]);
  if (!$r || ((int)$r['user_id'] !== (int)$u['id'] && $u['role'] !== 'admin')) jerr('Anuncio no encontrado', 404);
  q('DELETE FROM listings WHERE id = ?', [$r['id']]); rm_files('listing', json_arr($r['photos']));
  return true;
}
function h_listings_bumpView(array $in) { $u = me(); q("UPDATE listings SET view_count = view_count + 1 WHERE id = ? AND status = 'ok' AND user_id <> ?", [(int)($in['id'] ?? 0), $u ? $u['id'] : 0]); return true; }
function h_listings_pending(array $in) { need_admin(); return m_listings(rows("SELECT * FROM listings WHERE status = 'pend' ORDER BY created_at")); }
function h_listings_counts(array $in) {
  need_admin(); $o = ['pend' => 0, 'ok' => 0, 'rej' => 0];
  foreach (rows('SELECT status, COUNT(*) n FROM listings GROUP BY status') as $x) $o[$x['status']] = (int)$x['n'];
  return $o;
}
function h_listings_decide(array $in) {
  $a = need_admin(); $st = s($in, 'status', 3);
  if (!in_array($st, ['ok', 'rej'], true)) jerr('Estado no válido');
  $r = row('SELECT * FROM listings WHERE id = ?', [(int)($in['id'] ?? 0)]);
  if (!$r) jerr('Anuncio no encontrado', 404);
  if ($r['status'] === $st) return true;
  q('UPDATE listings SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?', [$st, $a['id'], now(), $r['id']]);
  $ret = $st === 'rej' && !empty($in['retired']);   // retirado por un reporte (no por la revisión inicial)
  if ($st === 'ok') notify((int)$r['user_id'], 'Anuncio aprobado', '«' . $r['title'] . '» ya está publicado en ChocoMarket.', ['tab' => 'profile']);
  elseif ($ret) notify((int)$r['user_id'], 'Anuncio retirado', '«' . $r['title'] . '» fue retirado por el equipo de ChocoMarket.', ['tab' => 'profile']);
  else notify((int)$r['user_id'], 'Anuncio rechazado', '«' . $r['title'] . '» no fue aprobado. Revisa tu anuncio y vuelve a enviarlo.', ['tab' => 'profile']);
  log_act($st, ($ret ? 'Retiró' : ($st === 'ok' ? 'Aprobó' : 'Rechazó')) . ' el anuncio «' . $r['title'] . '»');
  return true;
}

/* =============================================================== FAVORITOS */
function h_favorites_ids(array $in) { return array_map('intval', array_column(rows('SELECT listing_id FROM favorites WHERE user_id = ?', [need_user()['id']]), 'listing_id')); }
function h_favorites_add(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0); $r = row('SELECT * FROM listings WHERE id = ?', [$id]);
  if (!$r || !listing_visible($r)) jerr('Anuncio no encontrado', 404);
  if (q('INSERT IGNORE INTO favorites (user_id, listing_id) VALUES (?,?)', [$u['id'], $id])->rowCount()) q('UPDATE listings SET fav_count = fav_count + 1 WHERE id = ?', [$id]);
  return true;
}
function h_favorites_remove(array $in) {
  $id = (int)($in['id'] ?? 0);
  if (q('DELETE FROM favorites WHERE user_id = ? AND listing_id = ?', [need_user()['id'], $id])->rowCount()) q('UPDATE listings SET fav_count = GREATEST(fav_count - 1, 0) WHERE id = ?', [$id]);
  return true;
}
function h_favorites_list(array $in) {
  return m_listings(rows("SELECT l.* FROM listings l JOIN favorites f ON f.listing_id = l.id JOIN users u ON u.id = l.user_id
                          WHERE f.user_id = ? AND l.status = 'ok' AND l.paused = 0 AND l.sold = 0 AND u.blocked = 0 ORDER BY f.created_at DESC", [need_user()['id']]));
}