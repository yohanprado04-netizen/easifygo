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

/** Valida el tipo de cuenta y los datos de empresa o negocio. Devuelve [tipo, nit, responsable, datos|null]. */
function acc_fields(array $in, int $uid = 0): array {
  $tipo = s($in, 'tipo', 10) ?: 'persona';
  if (!in_array($tipo, ACC_TYPES, true)) jerr('Elige el tipo de cuenta');
  if ($tipo !== 'empresa') return [$tipo, null, null, null];
  $biz = biz_input($in, $uid);
  return [$tipo, $biz['nit'], $biz['kind'] === 'empresa' ? $biz['rep_name'] : $biz['owner_name'], $biz];
}
function acc_label(string $tipo): string { return ['persona' => 'persona', 'empresa' => 'empresa', 'limitado' => 'usuario limitado'][$tipo] ?? $tipo; }

function h_auth_signUp(array $in) {
  rate_check('reg|' . client_ip(), 10, 60); rate_hit('reg|' . client_ip());
  $email = norm_email(s($in, 'email')); $pass = (string)($in['password'] ?? '');
  $name = s($in, 'name', 40); $uname = s($in, 'uname', 20); $tel = s($in, 'tel', 30);
  $dv = divipola_find(s($in, 'mun', 60), '27') ?? divipola_find('27001');   // código DIVIPOLA del municipio; sin dato válido, Quibdó
  if (!valid_email($email)) jerr('Correo no válido');
  pass_rule($pass);
  [$tipo, $nit, $contact, $biz] = acc_fields($in);
  if ($name === '') jerr($tipo === 'empresa' ? 'Escribe el nombre de la empresa' : 'Escribe tu nombre');
  if ($uname !== '' && !valid_uname($uname)) jerr('Usuario: 3 a 20 letras, números, punto o guion bajo');
  if ($tel !== '' && strlen(digits($tel)) < 7) jerr('Teléfono no válido');
  if (empty($in['terms'])) jerr('Debes aceptar los términos y condiciones');
  if (val('SELECT 1 FROM users WHERE email = ?', [$email])) jerr('Ese correo ya existe');
  if ($uname === '') $uname = free_uname(explode('@', $email)[0]);
  elseif (val('SELECT 1 FROM users WHERE uname = ?', [$uname])) jerr('Ese nombre de usuario ya está en uso');
  // toda cuenta nueva nace pendiente (acc_status = 'pend' por defecto): un administrador la revisa, igual que a los anuncios
  db()->beginTransaction();   // si un archivo falla, no queda la cuenta a medias
  q('INSERT INTO users (email, pass_hash, name, uname, tel, mun, mun_code, terms_at, acc_type, nit, contact) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    [$email, password_hash($pass, PASSWORD_DEFAULT), $name, $uname, $tel ?: null, $dv['municipio'], $dv['cod_mpio'], now(), $tipo, $nit, $contact]);
  $id = (int)db()->lastInsertId();
  if ($biz) biz_apply($id, $biz);
  db()->commit();
  if ($tipo === 'empresa') {
    $dm = (string)($biz['delivery_mode'] ?? (!empty($in['sinRep']) ? 'own' : 'courier'));
    q('REPLACE INTO dl_modes VALUES (?,?)', [$id, $dm === 'courier' ? 1 : 0]);
  }
  notify_admins('Nueva cuenta por revisar', $name . ' se registró como ' . ($biz ? $biz['kind'] : acc_label($tipo)), ['tab' => 'admin']);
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
  start_session(); sess_revoke_current(); $_SESSION = [];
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
  elseif (!empty($p['mh']) && time() < (int)$p['me'] && hash_equals((string)$p['mh'], hash('sha256', $code))) {
    $ok = true;
    notify((int)$u['id'], 'Ingreso con código por correo', 'Se ingresó a tu cuenta con un código enviado a tu correo. Si no fuiste tú, cambia tu contraseña.', ['tab' => 'profile']);
  }
  if (!$ok) { $_SESSION['tf']['n'] = (int)$p['n'] + 1; rate_hit($key); jerr('El código no es correcto'); }
  login_as((int)$u['id']);
  return m_user(row('SELECT * FROM users WHERE id = ?', [$u['id']]), true);
}
/** Sin teléfono ni códigos de respaldo: envía un código al correo. Solo tras acertar la contraseña, y nunca para administradores. */
function h_auth_twofaEmail(array $in) {
  start_session(); $p = $_SESSION['tf'] ?? null;
  if (!is_array($p) || time() - (int)($p['t'] ?? 0) > 300) { unset($_SESSION['tf']); jerr('El ingreso venció. Escribe de nuevo tu contraseña.', 401); }
  $u = row('SELECT * FROM users WHERE id = ?', [(int)$p['uid']]);
  if (!$u || !$u['totp_on'] || $u['blocked']) jerr('El ingreso venció. Escribe de nuevo tu contraseña.', 401);
  if ($u['role'] === 'admin') jerr('Por seguridad, las cuentas de administrador solo ingresan con la app o un código de respaldo.', 403);
  rate_limit('tfmail|' . $u['id'], 3, 15);
  $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
  $_SESSION['tf'] = ['mh' => hash('sha256', $code), 'me' => time() + 600, 't' => time()] + $p;
  send_brand_mail($u['email'], 'Código para ingresar · ' . APP_NAME, [
    'preheader' => 'Tu código de ingreso vence en 5 minutos.', 'tag' => 'Verificación en dos pasos', 'title' => 'Tu código para ingresar',
    'name' => (string)($u['name'] ?? ''), 'intro' => 'Escribe este código en la pantalla de verificación de Easify Go:',
    'code' => $code, 'codeLabel' => 'Código de ingreso', 'expires' => 'Válido durante 5 minutos · un solo uso',
    'note' => 'Si no estabas intentando ingresar, cambia tu contraseña.',
  ]);
  return ['sent' => true];
}
/** Genera 8 códigos de respaldo nuevos de 10 caracteres ([códigos_legibles, huellas_sha256]). */
function twofa_make_codes(): array {
  $codes = []; $hashes = [];
  for ($i = 0; $i < 8; $i++) {
    $c = substr(b32_encode(random_bytes(8)), 0, 10);
    $codes[] = substr($c, 0, 5) . '-' . substr($c, 5);
    $hashes[] = hash('sha256', $c);
  }
  return [$codes, $hashes];
}
/** Paso 1 para activarla: confirma la contraseña y entrega la llave + código QR local para la app de autenticación (aún no queda activa). */
function h_auth_twofaSetup(array $in) {
  $u = need_user();
  if ($u['totp_on']) jerr('La verificación en dos pasos ya está activa');
  pass_confirm($u, (string)($in['password'] ?? ''));
  $secret = b32_encode(random_bytes(20));
  $_SESSION['tfs'] = ['s' => $secret, 't' => time()];
  $uri = 'otpauth://totp/' . rawurlencode(APP_NAME . ':' . $u['email']) . '?secret=' . $secret . '&issuer=' . rawurlencode(APP_NAME) . '&digits=6&period=30';
  return ['secret' => $secret, 'uri' => $uri, 'qr' => qr_data_uri($uri)];
}
/** Paso 2: con un código válido de la app queda activa y se entregan los códigos de respaldo (se muestran una sola vez). */
function h_auth_twofaEnable(array $in) {
  $u = need_user(); $p = $_SESSION['tfs'] ?? null;
  if ($u['totp_on']) jerr('La verificación en dos pasos ya está activa');
  if (!is_array($p) || time() - (int)($p['t'] ?? 0) > 900) { unset($_SESSION['tfs']); jerr('La activación venció. Empieza de nuevo.'); }
  rate_limit('tfe|' . $u['id'], 12, 15);
  $st = totp_match((string)$p['s'], s($in, 'code', 12));
  if (!$st) jerr('El código no coincide. Revisa que la hora de tu teléfono sea la correcta e inténtalo otra vez.');
  [$codes, $hashes] = twofa_make_codes();
  q('UPDATE users SET totp_secret = ?, totp_on = 1, totp_last = ?, totp_codes = ? WHERE id = ?', [(string)$p['s'], $st, json_encode($hashes), $u['id']]);
  unset($_SESSION['tfs']);
  notify((int)$u['id'], 'Verificación en dos pasos activada', 'Desde ahora te pediremos un código al ingresar.', ['tab' => 'profile']);
  if ($u['role'] === 'admin') log_act('tfa', 'Activó su verificación en dos pasos');
  return ['codes' => $codes, 'left' => count($codes)];
}
/** Genera 8 códigos de respaldo nuevos e invalida los anteriores (exige confirmar la contraseña). */
function h_auth_twofaBackupCodes(array $in) {
  $u = need_user();
  if (!$u['totp_on']) jerr('Primero activa la verificación en dos pasos');
  pass_confirm($u, (string)($in['password'] ?? ''));
  rate_limit('tfb|' . $u['id'], 6, 60);
  [$codes, $hashes] = twofa_make_codes();
  q('UPDATE users SET totp_codes = ? WHERE id = ?', [json_encode($hashes), $u['id']]);
  notify((int)$u['id'], 'Nuevos códigos de respaldo', 'Generaste códigos de respaldo nuevos para tu verificación en dos pasos. Los anteriores dejaron de funcionar.', ['tab' => 'profile']);
  if ($u['role'] === 'admin') log_act('tfa', 'Regeneró sus códigos de respaldo 2FA');
  return ['codes' => $codes, 'left' => count($codes)];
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
    if ($why === 'link') jerr('Ese correo ya tiene una cuenta con contraseña. Ingresa con tu contraseña y conéctala con Google en Mi perfil › Seguridad.', 409);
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

/** Autoriza durante 5 minutos conectar la cuenta actual con Google (google.php?mode=link) tras confirmar la contraseña. */
function h_auth_googleLinkStart(array $in) {
  $u = need_user();
  if (GOOGLE_CLIENT_ID === '' || !defined('GOOGLE_CLIENT_SECRET') || GOOGLE_CLIENT_SECRET === '') jerr('El acceso con Google no está activado', 501);
  if (!empty($u['google_sub'])) jerr('Tu cuenta ya está conectada con Google');
  pass_confirm($u, (string)($in['password'] ?? ''));
  $_SESSION['glink'] = ['uid' => (int)$u['id'], 't' => time()];
  return ['url' => app_base() . 'google.php?mode=link'];
}

/** Conecta Google directamente con una credencial (id_token) de Google Identity Services tras confirmar la contraseña. */
function h_auth_googleLink(array $in) {
  $u = need_user();
  if (GOOGLE_CLIENT_ID === '') jerr('El acceso con Google no está activado', 501);
  if (!empty($u['google_sub'])) jerr('Tu cuenta ya está conectada con Google');
  pass_confirm($u, (string)($in['password'] ?? ''));
  $tok = s($in, 'credential', 4000);
  if ($tok === '') jerr('Falta la credencial de Google');
  $ctx = stream_context_create(['http' => ['timeout' => 8, 'ignore_errors' => true]]);
  $res = @file_get_contents('https://oauth2.googleapis.com/tokeninfo?id_token=' . rawurlencode($tok), false, $ctx);
  $g = $res ? json_decode($res, true) : null;
  if (!is_array($g) || ($g['aud'] ?? '') !== GOOGLE_CLIENT_ID || !in_array($g['iss'] ?? '', ['accounts.google.com', 'https://accounts.google.com'], true)
      || ($g['email_verified'] ?? '') !== 'true' || (int)($g['exp'] ?? 0) < time() || empty($g['sub']) || empty($g['email'])) jerr('No se pudo verificar tu cuenta de Google', 401);
  $sub = (string)$g['sub']; $email = norm_email((string)$g['email']);
  if (val('SELECT 1 FROM users WHERE (google_sub = ? OR email = ?) AND id <> ?', [$sub, $email, $u['id']])) jerr('Esa cuenta de Google ya está asociada a otro usuario', 409);
  q('UPDATE users SET google_sub = ? WHERE id = ?', [$sub, $u['id']]);
  session_rebind((int)$u['id']);
  notify((int)$u['id'], 'Cuenta de Google conectada', 'Ya puedes ingresar a Easify Go con Google o con tu contraseña.', ['tab' => 'profile']);
  return true;
}

/** Desconecta Google de la cuenta (exige que la cuenta tenga contraseña propia y la confirme). */
function h_auth_googleUnlink(array $in) {
  $u = need_user();
  if (empty($u['google_sub'])) return true;
  if (!$u['pass_hash']) jerr('Primero crea una contraseña para tu cuenta antes de desconectar Google.');
  pass_confirm($u, (string)($in['password'] ?? ''));
  q('UPDATE users SET google_sub = NULL WHERE id = ?', [$u['id']]);
  session_rebind((int)$u['id']);
  notify((int)$u['id'], 'Cuenta de Google desconectada', 'Desde ahora ingresarás con tu correo o usuario y tu contraseña.', ['tab' => 'profile']);
  return true;
}

function find_account(string $q): ?array {
  $q = trim($q); if ($q === '') return null;
  if ($q[0] !== '@' && str_contains($q, '@')) return row('SELECT * FROM users WHERE email = ?', [norm_email($q)]);
  $u = row('SELECT * FROM users WHERE uname = ?', [mb_strtolower(ltrim($q, '@'))]);
  if ($u) return $u;
  // E1: ingreso o recuperación empresarial con NIT (con o sin puntos/guion de verificación, ej. 900123456-8 o 900123456)
  $clean = preg_replace('/[\s.]/', '', $q) ?? '';
  if (preg_match('/^(\d{6,10})(?:-(\d))?$/', $clean, $m)) {
    $cand = [$clean, $m[1]];
    if (function_exists('nit_dv')) {
      $expected = $m[1] . '-' . nit_dv($m[1]);
      // Si escribió el guion con un dígito de verificación errado, no dejamos pasar un DV inválido
      if (isset($m[2]) && $m[2] !== '' && $clean !== $expected) return null;
      $cand[] = $expected;
    }
    $cand = array_values(array_unique($cand));
    $inN = in_list($cand);
    $ms = rows("SELECT DISTINCT u.* FROM users u LEFT JOIN business_profiles bp ON bp.user_id = u.id
                WHERE u.acc_type = 'empresa' AND (u.nit IN ($inN) OR bp.nit IN ($inN)) LIMIT 2", array_merge($cand, $cand));
    if (count($ms) === 1) return $ms[0];   // solo si identifica de forma única a una empresa
  }
  return null;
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
    send_brand_mail($u['email'], 'Código para recuperar tu cuenta · ' . APP_NAME, [
      'preheader' => 'Usa este código de 6 dígitos para crear una nueva contraseña en Easify Go. Vence en 15 minutos.',
      'tag'       => 'Recuperación de acceso',
      'title'     => 'Cambia tu contraseña',
      'name'      => (string)($u['name'] ?? ''),
      'intro'     => 'Recibimos una solicitud para restablecer la contraseña de tu cuenta en Easify Go. Ingresa este código en la pantalla de recuperación:',
      'code'      => $code,
      'codeLabel' => 'Código de recuperación',
      'expires'   => 'Válido durante 15 minutos · un solo uso',
      'note'      => 'Por tu seguridad, no compartas este código con nadie. El equipo de Easify Go nunca te lo pedirá por chat, llamada ni WhatsApp. Si no solicitaste este cambio, puedes ignorar este correo: tu cuenta sigue protegida.',
    ]);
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
  sess_db_try(fn() => q('DELETE FROM user_sessions WHERE user_id = ?', [$u['id']]));
  notify((int)$u['id'], 'Tu contraseña cambió', 'Se restableció con un código enviado a tu correo. Si no fuiste tú, contacta al equipo.', ['tab' => 'profile']);
  return true;
}
function h_auth_changePassword(array $in) {
  $u = need_user(); $new = (string)($in['next'] ?? '');
  pass_rule($new, 'La nueva contraseña');
  if ($u['pass_hash']) pass_confirm($u, (string)($in['current'] ?? ''));
  q('UPDATE users SET pass_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
  session_rebind((int)$u['id'], true);                                       // este dispositivo sigue dentro; los demás deben ingresar otra vez
  return true;
}
/** Paso 1 para cambiar el correo: valida la contraseña actual y envía un código de 6 dígitos al NUEVO correo antes de reemplazarlo. */
function h_auth_requestEmailChange(array $in) {
  $u = need_user(); $email = norm_email(s($in, 'email'));
  if (!valid_email($email)) jerr('Correo no válido');
  if ($email === norm_email((string)$u['email'])) jerr('Escribe un correo distinto al actual');
  if ($u['pass_hash']) pass_confirm($u, (string)($in['password'] ?? ''));
  rate_limit('emc|' . $u['id'], 5, 15);
  rate_limit('emcip|' . client_ip(), 10, 15);
  if (val('SELECT 1 FROM users WHERE email = ? AND id <> ?', [$email, $u['id']])) jerr('Ese correo ya existe');
  $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
  $_SESSION['emc'] = ['uid' => (int)$u['id'], 'email' => $email, 'hash' => password_hash($code, PASSWORD_DEFAULT), 't' => time(), 'n' => 0];
  send_brand_mail($email, 'Confirma tu nuevo correo · ' . APP_NAME, [
    'preheader' => 'Ingresa este código de 6 dígitos en Easify Go para confirmar tu nueva dirección de correo.',
    'tag'       => 'Confirmación de correo',
    'title'     => 'Confirma tu nuevo correo',
    'name'      => (string)($u['name'] ?? ''),
    'intro'     => 'Solicitaste usar esta dirección como el nuevo correo de tu cuenta en Easify Go. Escribe este código en tu perfil para completar el cambio:',
    'code'      => $code,
    'codeLabel' => 'Código de verificación',
    'expires'   => 'Válido durante 15 minutos',
    'note'      => 'Nunca compartas este código con nadie. Si no pediste cambiar el correo de una cuenta en Easify Go, ignora este mensaje y no se hará ningún cambio.',
  ]);
  $out = ['sent' => true, 'email' => $email];
  if (DEBUG_RETURN_CODE && APP_ENV === 'development' && in_array(client_ip(), ['127.0.0.1', '::1'], true)) $out['code'] = $code;
  return $out;
}
/** Paso 2 para cambiar el correo: comprueba el código enviado al nuevo correo y solo entonces actualiza la cuenta. */
function h_auth_confirmEmailChange(array $in) {
  $u = need_user(); $p = $_SESSION['emc'] ?? null;
  if (!is_array($p) || (int)($p['uid'] ?? 0) !== (int)$u['id'] || time() - (int)($p['t'] ?? 0) > 900) {
    unset($_SESSION['emc']); jerr('El código venció. Solicita el cambio de nuevo.');
  }
  if ((int)($p['n'] ?? 0) >= 5) {
    unset($_SESSION['emc']); jerr('Demasiados intentos. Solicita un código nuevo.');
  }
  rate_check('emcv|' . $u['id'], 12, 15);
  $code = preg_replace('/\D/', '', (string)($in['code'] ?? '')) ?? '';
  if (strlen($code) !== 6 || !password_verify($code, (string)($p['hash'] ?? ''))) {
    $_SESSION['emc']['n'] = (int)$p['n'] + 1; rate_hit('emcv|' . $u['id']);
    jerr('El código es incorrecto o venció');
  }
  $email = norm_email((string)($p['email'] ?? ''));
  if (!valid_email($email)) { unset($_SESSION['emc']); jerr('Correo no válido'); }
  if (val('SELECT 1 FROM users WHERE email = ? AND id <> ?', [$email, $u['id']])) {
    unset($_SESSION['emc']); jerr('Ese correo ya existe');
  }
  $old = (string)$u['email'];
  unset($_SESSION['emc']);
  if ($email !== $old) {
    q('UPDATE users SET email = ? WHERE id = ?', [$email, $u['id']]);
    q('DELETE FROM password_resets WHERE user_id = ?', [$u['id']]);          // un código pedido para el correo anterior ya no sirve
    if ($old !== '') send_brand_mail($old, 'Aviso de seguridad: cambió tu correo · ' . APP_NAME, [
      'preheader' => 'El correo asociado a tu cuenta de Easify Go fue actualizado.',
      'tag'       => 'Aviso de seguridad',
      'title'     => 'Cambió el correo de tu cuenta',
      'name'      => (string)($u['name'] ?? ''),
      'intro'     => 'Te confirmamos que la dirección de correo electrónico de tu cuenta en Easify Go fue actualizada tras verificar el código de seguridad.',
      'infoLabel' => 'Nuevo correo de la cuenta',
      'infoValue' => $email . ' · ' . date('d/m/Y g:i a'),
      'note'      => '¿No fuiste tú? Si no reconoces este cambio, escríbenos de inmediato a ' . SUPPORT_EMAIL . ' para proteger y recuperar tu cuenta.',
      'alert'     => true,
    ]);
    notify((int)$u['id'], 'Tu correo cambió', 'El nuevo correo de tu cuenta es ' . $email . '.', ['tab' => 'profile']);
  }
  return ['email' => $email];
}
function h_auth_changeEmail(array $in) {
  jerr('Para cambiar tu correo primero debes confirmar el código enviado a la nueva dirección.');
}
function h_auth_deleteAccount(array $in) {
  $u = need_user(); $id = (int)$u['id'];
  if ($u['pass_hash']) pass_confirm($u, (string)($in['password'] ?? ''));
  if (!empty($u['is_super'])) jerr('La cuenta del super administrador no se elimina desde la app');
  if ($u['role'] === 'admin' && (int)val("SELECT COUNT(*) FROM users WHERE role = 'admin' AND blocked = 0") <= 1) jerr('No puedes eliminar al único administrador');
  $photos = []; foreach (rows('SELECT photos FROM listings WHERE user_id = ?', [$id]) as $l) $photos = array_merge($photos, json_arr($l['photos']));
  $vf = rows('SELECT doc_path, selfie_path FROM verification_requests WHERE user_id = ?', [$id]);
  $imgs = array_column(rows('SELECT image FROM messages WHERE sender_id = ? AND image IS NOT NULL', [$id]), 'image');
  $bz = array_column(rows('SELECT path FROM business_files WHERE user_id = ?', [$id]), 'path');
  q('DELETE FROM users WHERE id = ?', [$id]);             // cascada: anuncios, chats, favoritos, calificaciones...
  rm_files('listing', $photos); rm_file('avatar', $u['avatar']); rm_file('cover', $u['cover'] ?? null); rm_files('chat', $imgs);
  foreach ($vf as $v) { rm_file('vf', $v['doc_path']); rm_file('vf', $v['selfie_path']); }
  biz_rm($bz);
  start_session(); $_SESSION = []; @session_destroy();
  return true;
}

/* --------------------------------------------------------------- sesiones activas y portabilidad de datos (Ley 1581) */
/** Dispositivos con sesión abierta en esta cuenta (el dispositivo actual sale primero con current = true). */
function h_auth_sessions(array $in) {
  $u = need_user(); $uid = (int)$u['id'];
  $idle = $u['role'] === 'admin' ? ADMIN_IDLE : SESSION_IDLE;
  $minSeen = gmdate('Y-m-d H:i:s', time() - $idle);
  $cur = sess_token_hash();
  $list = sess_db_try(fn() => rows('SELECT id, token_hash, device, ip, created_at, last_seen_at FROM user_sessions WHERE user_id = ? AND last_seen_at >= ? ORDER BY last_seen_at DESC LIMIT 25', [$uid, $minSeen]));
  $out = [];
  foreach ($list as $s) {
    $isCur = $cur !== '' && hash_equals((string)$s['token_hash'], $cur);
    $out[] = [
      'id'        => (int)$s['id'],
      'device'    => (string)$s['device'],
      'ip'        => (string)$s['ip'],
      'createdTs' => ms($s['created_at']),
      'lastTs'    => ms($s['last_seen_at']),
      'current'   => $isCur,
    ];
  }
  usort($out, fn($a, $b) => ($b['current'] <=> $a['current']) ?: ($b['lastTs'] <=> $a['lastTs']));
  return $out;
}
/** Cierra una sesión remota específica por su id (nunca la sesión actual: para eso está auth.signOut). */
function h_auth_revokeSession(array $in) {
  $u = need_user(); $id = (int)($in['id'] ?? 0); $cur = sess_token_hash();
  if ($id <= 0) jerr('Sesión no válida');
  $n = (int)sess_db_try(fn() => q('DELETE FROM user_sessions WHERE id = ? AND user_id = ? AND token_hash <> ?', [$id, $u['id'], $cur])->rowCount());
  return ['closed' => $n];
}
/** Cierra sesión en todos los demás dispositivos conectados, manteniendo abierto el actual. */
function h_auth_revokeOtherSessions(array $in) {
  $u = need_user();
  $n = sess_revoke_others((int)$u['id']);
  if ($n > 0) notify((int)$u['id'], 'Cerraste otras sesiones', 'Se cerró la sesión en ' . $n . ($n === 1 ? ' dispositivo.' : ' dispositivos.'), ['tab' => 'profile']);
  return ['closed' => $n];
}
/**
 * Exporta una copia estructurada de los datos personales del titular (Ley 1581 de 2012, Colombia).
 * Nunca incluye huellas de contraseñas, llaves 2FA ni identidades de quienes enviaron calificaciones anónimas.
 */
function h_auth_exportData(array $in) {
  $u = need_user(); $uid = (int)$u['id'];
  rate_limit('exp|' . $uid, 6, 60);
  $idle = $u['role'] === 'admin' ? ADMIN_IDLE : SESSION_IDLE;
  $sessions = sess_db_try(fn() => rows('SELECT device AS dispositivo, ip, created_at AS iniciada_en_utc, last_seen_at AS ultima_actividad_utc FROM user_sessions WHERE user_id = ? AND last_seen_at >= ? ORDER BY last_seen_at DESC', [$uid, gmdate('Y-m-d H:i:s', time() - $idle)]));

  $listings = array_map(fn($l) => [
    'id'               => (int)$l['id'],
    'titulo'           => (string)$l['title'],
    'seccion'          => listing_sec_of($l),
    'categoria_id'     => (string)$l['category_id'],
    'precio_cop'       => (int)$l['price'],
    'precio_promocion' => (int)($l['promo_price'] ?? 0),
    'promocion_hasta'  => $l['promo_until'] ?? null,
    'tipo_evento'      => $l['event_type'] ?: null,
    'fecha_evento'     => $l['event_at'] ?? null,
    'barrio_o_lugar'   => (string)$l['barrio'],
    'municipio'        => (string)$l['mun'],
    'codigo_municipio' => (string)($l['mun_code'] ?? ''),
    'descripcion'      => (string)$l['description'],
    'fotos'            => array_map(fn($p) => img_url('listing', $p), json_arr($l['photos'])),
    'estado_revision'  => (string)$l['status'],
    'pausado'          => (bool)$l['paused'],
    'vendido'          => (bool)$l['sold'],
    'vistas'           => (int)$l['view_count'],
    'chats'            => (int)$l['chat_count'],
    'favoritos'        => (int)$l['fav_count'],
    'creado_en_utc'    => $l['created_at'],
    'actualizado_utc'  => $l['updated_at'],
  ], rows('SELECT * FROM listings WHERE user_id = ? ORDER BY created_at DESC', [$uid]));

  $favorites = rows('SELECT f.listing_id AS anuncio_id, l.title AS titulo, f.created_at AS guardado_en_utc FROM favorites f LEFT JOIN listings l ON l.id = f.listing_id WHERE f.user_id = ? ORDER BY f.created_at DESC', [$uid]);

  $isAdm = $u['role'] === 'admin';
  $convsRaw = rows('SELECT c.*, l.title AS listing_title, ua.name AS name_a, ua.role AS role_a, ub.name AS name_b, ub.role AS role_b FROM conversations c LEFT JOIN listings l ON l.id = c.listing_id LEFT JOIN users ua ON ua.id = c.user_a LEFT JOIN users ub ON ub.id = c.user_b WHERE c.user_a = ? OR c.user_b = ? ORDER BY COALESCE(c.last_message_at, c.created_at) DESC', [$uid, $uid]);
  $cids = array_map(fn($c) => (int)$c['id'], $convsRaw);
  $msgsByConv = [];
  if ($cids) {
    $mCols = 'm.id, m.conversation_id, m.sender_id, m.body, m.image, m.created_at, m.deleted_at, m.edited_at, m.forwarded, IF(c.user_a = ?, m.deleted_for_a, m.deleted_for_b) AS del_me';
    $mParams = array_merge([$uid], $cids);
    foreach (rows("SELECT $mCols FROM messages m JOIN conversations c ON c.id = m.conversation_id WHERE m.conversation_id IN (" . in_list($cids) . ') ORDER BY m.id', $mParams) as $m) {
      if (!empty($m['del_me'])) continue;
      $mDel = !empty($m['deleted_at']);
      $msgsByConv[(int)$m['conversation_id']][] = [
        'id'             => (int)$m['id'],
        'enviado_por_mi' => (int)$m['sender_id'] === $uid,
        'mensaje'        => $mDel ? '[eliminado]' : ($m['body'] ?? ''),
        'tiene_imagen'   => !$mDel && !empty($m['image']),
        'editado'        => !$mDel && !empty($m['edited_at']),
        'reenviado'      => !$mDel && !empty($m['forwarded']),
        'fecha_utc'      => $m['created_at'],
      ];
    }
  }
  $conversations = array_map(function ($c) use ($uid, $isAdm, $msgsByConv) {
    $isA = (int)$c['user_a'] === $uid;
    $otherRole = $isA ? ($c['role_b'] ?? '') : ($c['role_a'] ?? '');
    $otherName = (!$isAdm && $otherRole === 'admin') ? 'Administrador' : ($isA ? ($c['name_b'] ?? 'Usuario') : ($c['name_a'] ?? 'Usuario'));
    return [
      'id'             => (int)$c['id'],
      'anuncio_id'     => $c['listing_id'] ? (int)$c['listing_id'] : null,
      'anuncio_titulo' => $c['listing_title'] ?? null,
      'contacto_id'    => $isA ? (int)$c['user_b'] : (int)$c['user_a'],
      'contacto'       => $otherName,
      'creada_en_utc'  => $c['created_at'],
      'mensajes'       => $msgsByConv[(int)$c['id']] ?? [],
    ];
  }, $convsRaw);

  $ratingsGiven = rows('SELECT to_user AS usuario_calificado_id, stars AS estrellas, comment AS comentario, created_at AS fecha_utc FROM ratings WHERE from_user = ? ORDER BY id DESC', [$uid]);
  $ratingsReceived = rows('SELECT stars AS estrellas, comment AS comentario, created_at AS fecha_utc FROM ratings WHERE to_user = ? ORDER BY id DESC', [$uid]);
  $blockedUsers = rows('SELECT b.blocked_id AS usuario_id, ' . ($isAdm ? 'u.name' : "IF(u.role = 'admin', 'Administrador', u.name)") . ' AS nombre, b.created_at AS fecha_utc FROM user_blocks b LEFT JOIN users u ON u.id = b.blocked_id WHERE b.blocker_id = ? ORDER BY b.created_at DESC', [$uid]);
  $reportsSent = rows('SELECT id, type AS tipo, target_listing_id AS anuncio_id, target_user_id AS usuario_id, reason AS motivo, detail AS detalle, status AS estado, created_at AS fecha_utc FROM reports WHERE reporter_id = ? ORDER BY id DESC', [$uid]);
  $verifications = rows('SELECT id, status AS estado, reason AS motivo, created_at AS solicitada_en_utc, reviewed_at AS revisada_en_utc FROM verification_requests WHERE user_id = ? ORDER BY id DESC', [$uid]);
  $notifications = rows('SELECT title AS titulo, body AS mensaje, created_at AS fecha_utc FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 200', [$uid]);

  return [
    'plataforma'   => APP_NAME,
    'marco_legal'  => 'Ley 1581 de 2012 y Decreto 1377 de 2013 (Colombia) · Derecho de acceso y portabilidad de datos personales',
    'exportado_en' => gmdate('c'),
    'cuenta'       => [
      'id'                        => $uid,
      'nombre'                    => (string)$u['name'],
      'usuario'                   => (string)($u['uname'] ?? ''),
      'correo'                    => (string)$u['email'],
      'telefono'                  => $u['tel'] ?? null,
      'mostrar_whatsapp_publico'  => (bool)$u['show_tel'],
      'biografia'                 => $u['bio'] ?? null,
      'municipio'                 => (string)$u['mun'],
      'codigo_municipio_divipola' => (string)($u['mun_code'] ?? ''),
      'barrio'                    => $u['barrio'] ?? null,
      'foto_perfil'               => $u['avatar'] ? img_url('avatar', $u['avatar']) : null,
      'rol'                       => (string)$u['role'],
      'tipo_cuenta'               => (string)($u['acc_type'] ?? 'persona'),
      'nit'                       => $u['nit'] ?? null,
      'persona_responsable'       => $u['contact'] ?? null,
      'estado_cuenta'             => acc_ok($u) ? 'ok' : (string)($u['acc_status'] ?? 'pend'),
      'motivo_estado_cuenta'      => $u['acc_why'] ?? null,
      'vendedor_verificado'       => (string)$u['vf'],
      'verificacion_dos_pasos'    => !empty($u['totp_on']),
      'codigos_respaldo_restantes'=> !empty($u['totp_on']) ? count(json_arr($u['totp_codes'] ?? null)) : 0,
      'google_conectado'          => !empty($u['google_sub']),
      'terminos_aceptados_utc'    => $u['terms_at'],
      'creada_en_utc'             => $u['created_at'],
      'actualizada_en_utc'        => $u['updated_at'],
    ],
    'empresa_o_negocio'         => h_biz_mine([]),
    'sesiones_activas'          => $sessions,
    'anuncios'                  => $listings,
    'favoritos'                 => $favorites,
    'conversaciones'            => $conversations,
    'calificaciones_enviadas'   => $ratingsGiven,
    'calificaciones_recibidas'  => $ratingsReceived,
    'usuarios_bloqueados'       => $blockedUsers,
    'reportes_enviados'         => $reportsSent,
    'solicitudes_verificacion'  => $verifications,
    'notificaciones_recientes'  => $notifications,
  ];
}

/* =============================================================== CATÁLOGOS */
function h_catalog_categories(array $in) {
  $u = me(); $all = !empty($in['all']) && $u && $u['role'] === 'admin';
  $rs = rows('SELECT id, name, icon, active, is_base FROM categories' . ($all ? '' : ' WHERE active = 1') . ' ORDER BY sort, created_at');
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
/* ---- «Otros» y sugerencias de categorías ----
 * «Otros» es una categoría base fija: quien no encuentra la suya publica ahí y escribe qué vende. Esa sugerencia le llega al
 * administrador, que puede crear la categoría y los anuncios se mueven solos. Las tablas se crean solas la primera vez
 * (también existe migrations/011_categoria_otros_sugerencias.sql para quien use la consola). */
function cat_ensure(): void {}
/** Guarda la sugerencia de un anuncio publicado en «Otros» (una sola pendiente por anuncio) y avisa a los administradores si el nombre es nuevo. */
function sug_add(int $uid, int $listingId, string $name): void {
  $name = mb_substr(trim(preg_replace('/\s+/u', ' ', $name) ?? ''), 0, 22);
  if (mb_strlen($name) < 2) return;
  cat_ensure();
  q("DELETE FROM category_suggestions WHERE listing_id = ? AND status = 'pend'", [$listingId]);
  $known = val("SELECT 1 FROM category_suggestions WHERE name = ? AND status = 'pend' LIMIT 1", [$name]);
  q('INSERT INTO category_suggestions (user_id, listing_id, name) VALUES (?,?,?)', [$uid, $listingId, $name]);
  if (!$known) notify_admins('Sugerencia de categoría', '«' . $name . '» · pídela desde Panel › Categorías', ['tab' => 'admin']);
}
function h_catalog_suggestions(array $in) {
  need_admin(); cat_ensure();
  return array_map(fn($r) => ['name' => $r['n'], 'people' => (int)$r['p'], 'ads' => (int)$r['a']],
    rows("SELECT MIN(name) AS n, COUNT(DISTINCT user_id) AS p, COUNT(DISTINCT listing_id) AS a FROM category_suggestions WHERE status = 'pend' GROUP BY name ORDER BY p DESC, MIN(created_at)"));
}
function h_catalog_approveSuggestion(array $in) {
  $adm = need_admin(); cat_ensure(); $name = s($in, 'name', 22);
  if (mb_strlen($name) < 2) jerr('Sugerencia no válida');
  if (!val("SELECT 1 FROM category_suggestions WHERE name = ? AND status = 'pend' LIMIT 1", [$name])) jerr('Esa sugerencia ya no está pendiente');
  $icon = preg_replace('/[^a-z0-9_-]/i', '', s($in, 'icon', 20)) ?: 'tag';
  $cat = row('SELECT * FROM categories WHERE name = ?', [$name]);   // si ya existe una con ese nombre, se usa (sin duplicar)
  if ($cat) { $id = $cat['id']; $name = $cat['name']; $icon = $cat['icon']; if (!$cat['active']) q('UPDATE categories SET active = 1 WHERE id = ?', [$id]); }
  else {
    $id = 'k' . time(); while (val('SELECT 1 FROM categories WHERE id = ?', [$id])) $id .= 'x';
    q('INSERT INTO categories (id, name, icon) VALUES (?,?,?)', [mb_substr($id, 0, 20), $name, $icon]); $id = mb_substr($id, 0, 20);
  }
  $ls = rows("SELECT DISTINCT listing_id, user_id FROM category_suggestions WHERE name = ? AND status = 'pend'", [$name]);
  $ids = []; $users = [];
  foreach ($ls as $r) {
    $users[(int)$r['user_id']] = 1;
    if ($r['listing_id'] && val("SELECT 1 FROM listings WHERE id = ? AND category_id = 'otros'", [$r['listing_id']])) {
      q('UPDATE listings SET category_id = ? WHERE id = ?', [$id, $r['listing_id']]); $ids[] = (int)$r['listing_id'];
    }
  }
  q("UPDATE category_suggestions SET status = 'ok' WHERE name = ? AND status = 'pend'", [$name]);
  foreach (array_keys($users) as $uid) notify($uid, 'Ya existe la categoría «' . $name . '»', 'Tu anuncio se movió a ella para que más gente lo encuentre.', ['tab' => 'profile']);
  log_act('cat', 'Creó la categoría ' . $name . ' desde una sugerencia');
  return ['id' => $id, 'name' => $name, 'icon' => $icon, 'ids' => $ids];
}
function h_catalog_rejectSuggestion(array $in) {
  need_admin(); cat_ensure();
  q("UPDATE category_suggestions SET status = 'rej' WHERE name = ? AND status = 'pend'", [s($in, 'name', 22)]);
  return true;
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
/** Barrios de UN municipio: los que puso el administrador; Quibdó además tiene la lista base. */
function h_catalog_barriosMun(array $in) {
  $mun = s($in, 'mun', 5); $out = [];
  if (!preg_match('/^\d{5}$/', $mun)) return $out;
  if ($mun === '27001' && function_exists('dl_seed_quibdo')) try { dl_seed_quibdo(); } catch (Throwable $e) { error_log('[easifygo] barrios: ' . $e->getMessage()); }
  try { $out = array_column(rows('SELECT name FROM delivery_mun_fees WHERE mun_code = ?', [$mun]), 'name'); }
  catch (Throwable $e) { error_log('[easifygo] barriosMun: ' . $e->getMessage()); }
  if ($mun === '27001') $out = array_merge($out, h_catalog_barrios([]));
  $out = array_values(array_unique($out)); sort($out, SORT_NATURAL | SORT_FLAG_CASE);
  return $out;
}

/* =============================================================== PERFILES */
function h_profiles_get(array $in) { $u = row('SELECT ' . USER_PUBLIC_COLS . ' FROM users WHERE id = ?', [(int)($in['id'] ?? 0)]); return $u ? m_user($u) : null; }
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
/** Columna users.cover aplicada en migrations/025_columnas_negocio_pago.sql. */
function ensure_cover_col(): void {}
function h_profiles_setCover(array $in) {
  $u = need_user();
  if ($u['role'] === 'admin') jerr('Por seguridad, las cuentas de administrador usan la portada oficial');
  ensure_cover_col();
  $path = save_image((string)($in['file'] ?? ''), 'cover', (string)$u['id']);
  q('UPDATE users SET cover = ? WHERE id = ?', [$path, $u['id']]); rm_file('cover', $u['cover'] ?? null);
  return img_url('cover', $path);
}
function h_profiles_removeCover(array $in) {
  $u = need_user();
  if ($u['role'] === 'admin') jerr('Por seguridad, las cuentas de administrador usan la portada oficial');
  ensure_cover_col(); q('UPDATE users SET cover = NULL WHERE id = ?', [$u['id']]); rm_file('cover', $u['cover'] ?? null); return true;
}
function h_profiles_removeAvatar(array $in) { $u = need_user(); q('UPDATE users SET avatar = NULL WHERE id = ?', [$u['id']]); rm_file('avatar', $u['avatar']); return true; }
function h_profiles_completeOnboarding(array $in) {
  $u = need_user();
  if (!empty($in['avatar'])) h_profiles_setAvatar(['file' => $in['avatar']]);
  $acc = array_key_exists('tipo', $in) && $u['role'] !== 'admin' && !acc_ok($u) ? acc_fields($in, (int)$u['id']) : null;   // quien entra con Google elige aquí su tipo de cuenta
  h_profiles_update(['name' => $in['name'] ?? $u['name'], 'uname' => $in['uname'] ?? ($u['uname'] ?? '')]);
  q('UPDATE users SET onboarding = 0 WHERE id = ?', [$u['id']]);
  if ($acc) {
    db()->beginTransaction();
    $old = biz_apply((int)$u['id'], $acc[3]);
    q('UPDATE users SET acc_type = ?, nit = ?, contact = ? WHERE id = ?', [$acc[0], $acc[1], $acc[2], $u['id']]);
    db()->commit();
    biz_rm($old);
  }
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
  // Una empresa aprobada queda verificada de una vez (si tenía fotos de verificación pendientes, se cierran y se borran).
  if ($st === 'rej') pay_set('user', (int)$u['id'], false, $a, 'Cuenta rechazada');
  // Con datos de Fase 0, «Verificado» es un segundo nivel aparte; las empresas anteriores siguen como antes.
  $emp = $st === 'ok' && $u['acc_type'] === 'empresa' && empty($u['biz_kind']);
  if ($emp && $u['vf'] !== 'ok') {
    $pr = row("SELECT * FROM verification_requests WHERE user_id = ? AND status = 'pend'", [$u['id']]);
    if ($pr) {
      q("UPDATE verification_requests SET status = 'ok', reason = NULL, reviewed_by = ?, reviewed_at = ?, doc_path = NULL, selfie_path = NULL WHERE id = ?", [$a['id'], now(), $pr['id']]);
      rm_file('vf', $pr['doc_path']); rm_file('vf', $pr['selfie_path']);
    }
    q("UPDATE users SET vf = 'ok', vf_why = NULL WHERE id = ?", [$u['id']]);
    log_act('vf', 'Verificó a ' . $u['name'] . ' (empresa aprobada)');
  }
  if ($st === 'ok') notify((int)$u['id'], $emp ? '¡Empresa aprobada y verificada!' : '¡Cuenta aprobada!', $emp ? 'Ya puedes publicar y conversar en Easify Go, y tus anuncios muestran la insignia de verificado.' : ($u['acc_type'] === 'limitado' ? 'Ya puedes escribir a los vendedores y guardar tus favoritos.' : 'Ya puedes publicar y conversar en Easify Go.'), ['tab' => 'profile']);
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
  [$tipo, $nit, $contact, $biz] = acc_fields($in, $id);
  $same = $tipo === $u['acc_type'] && (!$biz || !biz_changed($id, $biz));
  if ($same && $u['acc_status'] !== 'rej') return m_user($u, true);
  $keep = $u['acc_status'] === 'ok' && $tipo === 'limitado';
  db()->beginTransaction();
  $old = biz_apply($id, $biz);
  if (!$keep) pay_set('user', $id, false, $u, 'La cuenta volvió a revisión');
  if ($tipo !== 'empresa') pay_set('user', $id, false, $u, 'Cambió el tipo de cuenta');
  q('UPDATE users SET acc_type = ?, nit = ?, contact = ?, acc_status = ?, acc_why = NULL, acc_by = NULL, acc_at = ? WHERE id = ?', [$tipo, $nit, $contact, $keep ? 'ok' : 'pend', $keep ? $u['acc_at'] : null, $id]);
  db()->commit();
  biz_rm($old);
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
/** Columna listings.pub_sec aplicada en migrations/021_anuncios_seccion_publicacion.sql. */
function ensure_listing_sec_schema(): void {}

/** Raíz ligera en español para búsquedas: conecta singular/plural y oficios/servicios (ej. cargadores->cargador, plomero/plomeria->plomer)
 *  para encontrar menciones tanto en el título como dentro de la descripción o en ítems de Variedad. */
function es_search_stem(string $w): string {
  $n = strtr($w, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u']);
  $len = mb_strlen($n);
  if ($len >= 7 && preg_match('/^(.*er)(?:ia|io|os|as|o|a)$/u', $n, $m) && mb_strlen($m[1]) >= 6) return $m[1];
  if ($len >= 9 && preg_match('/^(.*)(?:ista|istas|idad|idades)$/u', $n, $m) && mb_strlen($m[1]) >= 6) return $m[1];
  if ($len >= 5 && str_ends_with($n, 'ces')) return mb_substr($n, 0, -3);
  if ($len >= 5 && preg_match('/^(.*[rlndj])es$/u', $n, $m) && mb_strlen($m[1]) >= 3) return $m[1];
  if ($len >= 4 && str_ends_with($n, 's') && !str_ends_with($n, 'ss')) return mb_substr($n, 0, -1);
  return $w;
}

/** Búsqueda de anuncios activos (Productos, Servicios, Empresas, Eventos y Ofertas), incluyendo menciones en descripción e ítems de Variedad. */
function search_listings(array $in, int $max = 100, bool $count = false): array {
  ensure_listing_sec_schema();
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
  $secSql = [
    'prod' => "l.pub_sec = 'prod'",
    'srv'  => "l.pub_sec = 'srv'",
    'emp'  => "l.pub_sec = 'emp'",
    'evt'  => "l.pub_sec = 'evt'",
  ];
  if ($sec === '' || $sec === 'all') {
    $w[] = "(l.pub_sec <> 'evt' OR $evOn)";                              // portada «Todo»: muestra productos, servicios, empresas y eventos vigentes
  }
  elseif ($sec === 'prod' || $sec === 'srv' || $sec === 'emp') {
    $w[] = $secSql[$sec];
  }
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
    $w[] = $pon; $w[] = "(l.pub_sec <> 'evt' OR $evOn)";
    $tp = is_array($in['tipos'] ?? null) ? array_values(array_unique(array_intersect($in['tipos'], ['prod', 'srv', 'emp', 'evt']))) : [];
    if ($tp && count($tp) < 4) $w[] = '(' . implode(' OR ', array_map(fn($t) => $secSql[$t], $tp)) . ')';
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
  $stems = array_map('es_search_stem', $words);
  /* R5 + búsqueda profunda en descripciones:
   *  - Con FULLTEXT activo busca +raíz* en title, description, barrio y mun, más coincidencias en descripciones por foto de Variedad (l.items), categoría y departamento.
   *  - Si FULLTEXT devuelve 0 resultados (p. ej. subcadenas a mitad de palabra, números/códigos o stopwords de InnoDB mencionadas en la descripción),
   *    reintenta automáticamente con LIKE sobre title, description, items, barrio, mun, vendedor, categoría y departamento. */
  static $ftMode = null;
  if ($stems && $ftMode === null) {
    $drv = '';
    try { $drv = (string)db()->getAttribute(PDO::ATTR_DRIVER_NAME); } catch (Throwable) {}
    if ($drv === 'mysql') {
      try {
        $ftMode = val("SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'listings' AND INDEX_TYPE = 'FULLTEXT' LIMIT 1") ? 'mysql' : 'like';
      } catch (Throwable) { $ftMode = 'like'; }
    } elseif ($drv === 'sqlite') {
      try {
        $ftMode = val("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'listings_fts' LIMIT 1") ? 'sqlite' : 'like';
      } catch (Throwable) { $ftMode = 'like'; }
    } else {
      $ftMode = 'like';
    }
  }
  $ord = match (s($in, 'ord', 10)) { 'menor' => "CASE WHEN l.price = 0 THEN 9223372036854775807 ELSE $eff END ASC, l.id DESC", 'mayor' => "$eff DESC, l.id DESC",
    'desc' => "CASE WHEN $pon THEN $pct / l.price ELSE 0 END DESC, l.id DESC", 'fin' => "CASE WHEN $pon THEN l.promo_until ELSE '9999-12-31' END ASC, l.id DESC",
    'prox' => "CASE WHEN l.event_at IS NULL THEN '9999-12-31' ELSE l.event_at END ASC, l.id DESC", default => 'l.created_at DESC, l.id DESC' };
  $lim = max(1, min($max, (int)($in['limit'] ?? 24))); $off = max(0, (int)($in['offset'] ?? 0));

  $baseW = $w;
  $baseP = $p;
  $ftTerms = []; $shortWords = [];
  foreach ($stems as $wd) {
    if (mb_strlen($wd) >= 3) $ftTerms[] = $wd;
    else $shortWords[] = $wd;
  }

  $usedFt = false;
  $needJoins = false;
  if ($ftTerms && ($ftMode === 'mysql' || $ftMode === 'sqlite')) {
    $usedFt = true;
    static $catDict = null, $depDict = null;
    if ($catDict === null) {
      $catDict = rows('SELECT id, name FROM categories WHERE active = 1');
      $depDict = rows('SELECT DISTINCT cod_dpto, departamento FROM divipola');
    }
    $catMatches = []; $depMatches = [];
    foreach ($ftTerms as $wd) {
      foreach ($catDict as $cr) if (mb_stripos((string)$cr['name'], $wd) !== false) $catMatches[$cr['id']] = true;
      foreach ($depDict as $dr) if (mb_stripos((string)$dr['departamento'], $wd) !== false) $depMatches[$dr['cod_dpto']] = true;
    }
    $alt = []; $altP = [];
    if ($catMatches) {
      $cids = array_keys($catMatches);
      $alt[] = 'l.category_id IN (' . in_list($cids) . ')';
      array_push($altP, ...$cids);
    }
    foreach (array_keys($depMatches) as $dc) {
      $alt[] = 'l.mun_code LIKE ?';
      $altP[] = $dc . '%';
    }
    // Menciones en las descripciones individuales de productos de Variedad (l.items)
    $varConds = []; $varP = [];
    foreach ($ftTerms as $wd) {
      $varConds[] = 'l.items LIKE ?';
      $varP[] = '%' . addcslashes($wd, '%_\\') . '%';
    }
    $alt[] = '(l.items IS NOT NULL AND ' . implode(' AND ', $varConds) . ')';
    array_push($altP, ...$varP);

    if ($ftMode === 'mysql') {
      $boolQ = implode(' ', array_map(fn($t) => '+' . $t . '*', $ftTerms));
      $ftSql = 'MATCH(l.title, l.description, l.barrio, l.mun) AGAINST (? IN BOOLEAN MODE)';
      $w[] = "($ftSql OR " . implode(' OR ', $alt) . ')';
      array_push($p, $boolQ, ...$altP);
    } else {
      $ftsQ = implode(' AND ', array_map(fn($t) => '"' . str_replace('"', '', $t) . '"*', $ftTerms));
      $ftSql = 'l.id IN (SELECT rowid FROM listings_fts WHERE listings_fts MATCH ?)';
      $w[] = "($ftSql OR " . implode(' OR ', $alt) . ')';
      array_push($p, $ftsQ, ...$altP);
    }
  } else {
    $shortWords = $stems;
  }

  $addLikeWords = static function (array &$wList, array &$pList, array $terms): void {
    foreach ($terms as $wd) {
      $wList[] = '(l.title LIKE ? OR l.description LIKE ? OR (l.items IS NOT NULL AND l.items LIKE ?) OR l.barrio LIKE ? OR l.mun LIKE ? OR u.name LIKE ? OR d.departamento LIKE ? OR c.name LIKE ?)';
      $like = '%' . addcslashes($wd, '%_\\') . '%';
      array_push($pList, $like, $like, $like, $like, $like, $like, $like, $like);
    }
  };

  if ($shortWords) {
    $needJoins = true;
    $addLikeWords($w, $p, $shortWords);
  }

  $joins = $needJoins ? ' JOIN categories c ON c.id = l.category_id JOIN divipola d ON d.cod_mpio = l.mun_code' : '';
  $from = "FROM listings l JOIN users u ON u.id = l.user_id$joins WHERE " . implode(' AND ', $w);
  $rawRows = rows('SELECT ' . LISTING_PUBLIC_COLS . " $from ORDER BY $ord LIMIT $lim OFFSET $off", $p);

  // Respaldo LIKE si FULLTEXT no tokenizó una mención interna en la descripción (subcadena, código, stopword de motor, etc.)
  if (!$rawRows && $usedFt && $off === 0) {
    $wFb = $baseW; $pFb = $baseP;
    $addLikeWords($wFb, $pFb, $stems);
    $fromFb = 'FROM listings l JOIN users u ON u.id = l.user_id JOIN categories c ON c.id = l.category_id JOIN divipola d ON d.cod_mpio = l.mun_code WHERE ' . implode(' AND ', $wFb);
    $rawRows = rows('SELECT ' . LISTING_PUBLIC_COLS . " $fromFb ORDER BY $ord LIMIT $lim OFFSET $off", $pFb);
    if ($rawRows) { $from = $fromFb; $p = $pFb; }
  }

  $items = m_listings($rawRows);
  if (!$count) return $items;
  $total = ($off === 0 && !$rawRows) ? 0 : (int)val("SELECT COUNT(*) $from", $p);
  return ['items' => $items, 'total' => $total];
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
  $r = row('SELECT ' . LISTING_DETAIL_COLS . ' FROM listings l WHERE l.id = ?', [(int)($in['id'] ?? 0)]);
  return ($r && listing_visible($r)) ? m_listings([$r])[0] : null;
}
function h_listings_mine(array $in) { return m_listings(rows('SELECT ' . LISTING_DETAIL_COLS . ' FROM listings l WHERE l.user_id = ? ORDER BY l.created_at DESC', [need_user()['id']])); }
function h_listings_bySeller(array $in) {
  return m_listings(rows('SELECT ' . LISTING_PUBLIC_COLS . " FROM listings l JOIN users u ON u.id = l.user_id WHERE l.user_id = ? AND l.status = 'ok' AND l.paused = 0 AND l.sold = 0 AND u.blocked = 0 ORDER BY l.created_at DESC", [(int)($in['id'] ?? 0)]));
}
function listing_fields(array $in, array $u): array {
  ensure_listing_sec_schema();
  $t = s($in, 't', 150); if ($t === '') jerr('Escribe un título');
  $sec = s($in, 'sec', 8);
  $c = s($in, 'c', 20);
  if ($sec !== '' && !in_array($sec, PUB_SECS, true)) jerr('Elige en qué sección vas a publicar');
  if ($sec === 'emp' && $u['role'] !== 'admin' && ($u['acc_type'] ?? 'persona') !== 'empresa') {
    jerr('Solo quienes tienen cuenta de Empresa pueden publicar en la sección Empresas', 403);
  }
  if ($sec === 'evt') {
    $c = 'evt';
    if (!val('SELECT 1 FROM categories WHERE id = ?', ['evt'])) {
      q("INSERT IGNORE INTO categories (id, name, icon, is_base, active, sort) VALUES ('evt','Eventos','cal',1,1,10)");
    }
  }
  if ($c === 'var' && !val('SELECT 1 FROM categories WHERE id = ?', ['var'])) {
    q("INSERT IGNORE INTO categories (id, name, icon, is_base, active, sort) VALUES ('var','Variedad','grid',1,1,11)");
  }
  if ($c === '' && $sec === 'srv') $c = 'srv';
  if (!val('SELECT 1 FROM categories WHERE id = ? AND active = 1', [$c])) jerr('Elige una categoría válida');
  if ($sec === '') {
    $sec = $c === 'evt' ? 'evt' : (in_array($c, ['srv', 'emp'], true) ? 'srv' : 'prod');
  }
  if ($sec === 'prod' && in_array($c, ['srv', 'emp', 'evt'], true)) jerr('Elige una categoría de productos');
  if ($sec === 'srv' && !in_array($c, ['srv', 'emp'], true)) $c = 'srv';
  if ($sec !== 'evt' && $c === 'evt') jerr('Los eventos deben publicarse en la sección Eventos');
  $dv = divipola_find(s($in, 'mun', 60), substr((string)$u['mun_code'], 0, 2)) ?? divipola_find((string)$u['mun_code']) ?? divipola_find('27001');   // sin dato válido, el municipio de quien publica
  $price = max(0, min(9_000_000_000_000, (int)($in['p'] ?? 0)));
  /* promoción opcional: pp = precio de oferta, pu = último día (AAAA-MM-DD). p sigue siendo el precio normal.
   * Si tiene promoción vigente, sale automáticamente en la sección elegida Y también en Ofertas/Promociones. */
  $pp = max(0, (int)($in['pp'] ?? 0)); $pu = null;
  if ($pp > 0) {
    if ($c === 'emp') jerr('Las ofertas de empleo no llevan promoción');
    if ($price <= 0 || $pp >= $price) jerr('El precio con descuento debe ser menor que el precio normal');
    $pu = s($in, 'pu', 10); $d = DateTime::createFromFormat('!Y-m-d', $pu);
    if (!$d || $d->format('Y-m-d') !== $pu) jerr('Indica hasta qué día vale el descuento');
    if ($pu < date('Y-m-d')) jerr('El descuento debe terminar hoy o después');
    if ($pu > date('Y-m-d', strtotime('+90 days'))) jerr('El descuento puede durar máximo 90 días');
  }
  /* evento: et = tipo, ea = inicio (AAAA-MM-DD HH:MM, hora de Colombia); el lugar va en loc y es obligatorio */
  $ea = null; $et = '';
  if ($sec === 'evt') {
    $et = s($in, 'et', 12); if (!in_array($et, EVENT_TYPES, true)) jerr('Elige el tipo de evento');
    $raw = str_replace('T', ' ', s($in, 'ea', 16)); $d = DateTime::createFromFormat('!Y-m-d H:i', $raw);
    if (!$d || $d->format('Y-m-d H:i') !== $raw) jerr('Indica la fecha y la hora del evento');
    if ($raw < date('Y-m-d H:i')) jerr('La fecha del evento ya pasó');
    if ($raw > date('Y-m-d H:i', strtotime('+1 year'))) jerr('El evento se puede publicar con máximo un año de anticipación');
    if (s($in, 'loc', 80) === '') jerr('Indica el lugar del evento');
    $ea = $raw . ':00';
  }
  return ['title' => $t, 'category_id' => $c, 'pub_sec' => $sec, 'price' => $price, 'promo_price' => $pp, 'promo_until' => $pu, 'event_at' => $ea, 'event_type' => $et, 'barrio' => s($in, 'loc', 80), 'mun' => $dv['municipio'], 'mun_code' => $dv['cod_mpio'], 'description' => s($in, 'd', 4000) ?: 'Sin descripción.'];
}
/** Fotos por anuncio (todas las categorías): mínimo 4, máximo 15. */
const LISTING_PHOTO_MIN = 4;
function listing_photo_max(string $cat): int { return 15; }
/** Variedad: cada foto lleva su precio y, si quieres, su descripción. Devuelve [{p, d}] en el mismo orden que las fotos recibidas ($in['ph']),
 *  o [] si la categoría no es Variedad. Si falta el precio o la descripción de alguna foto, se rechaza el anuncio. */
function listing_items_collect(array $in, string $cat): array {
  if ($cat !== 'var') return [];
  if (!items_col()) jerr('El servidor necesita aplicar la actualización 023 de la base de datos (categoría Variedad)', 500);
  $src = is_array($in['it'] ?? null) ? array_values($in['it']) : [];
  // Negocio sin repartidor en Productos: para poder recibir pedidos, cada foto exige precio, descripción y cantidad.
  $pide = ($in['sec'] ?? '') === 'prod' && function_exists('dl_var_biz') && dl_var_biz(me());
  $out = [];
  foreach (array_slice($src, 0, 15) as $i => $x) {
    $x = is_array($x) ? $x : [];
    $p = (int)($x['p'] ?? 0); $d = trim(mb_substr(trim((string)($x['d'] ?? '')), 0, 300));
    if ($p <= 0 || $p > 9_000_000_000_000) jerr('Escribe el precio de la foto ' . ($i + 1));
    $bajo = !empty($x['b']);   // bajo pedido: no lleva cantidad
    $hayQ = !$bajo && isset($x['q']) && $x['q'] !== '';
    if ($pide && $d === '') jerr('Escribe la descripción de la foto ' . ($i + 1));
    if ($pide && !$hayQ && !$bajo) jerr('Escribe la cantidad de la foto ' . ($i + 1));
    $out[] = ['p' => $p, 'd' => $d] + ($hayQ ? ['q' => max(0, min(100000, (int)$x['q']))] : []) + ($bajo ? ['b' => 1] : [])
      + (!empty($in['vd']) && (int)($x['o'] ?? 0) > 0 ? ['o' => min(99, (int)$x['o'])] : []);   // o = % de descuento de este producto
  }
  return $out;
}
/** Precio del anuncio de Variedad: [normal, con descuento, válido hasta]. Con descuento se muestra el producto rebajado más barato. */
function listing_var_price(array $items, array $in): array {
  $best = null;
  foreach ($items as $x) {
    if (empty($x['o'])) continue;
    $f = var_final($x);
    if (!$best || $f < $best[1]) $best = [$x['p'], $f];
  }
  if (!$best) return [min(array_column($items, 'p')), 0, null];
  $vu = s($in, 'vu', 10); $d = DateTime::createFromFormat('!Y-m-d', $vu);
  if (!$d || $d->format('Y-m-d') !== $vu || $vu < date('Y-m-d')) jerr('Indica hasta qué día valen los descuentos');
  return [$best[0], $best[1], $vu];
}
/** Eventos y Empresas: fotos libres (0 a 15). Productos y servicios: mínimo 4. */
function listing_photo_min(string $sec): int { return in_array($sec, ['evt', 'emp'], true) ? 0 : LISTING_PHOTO_MIN; }
/** Documentos de revisión: tarjeta de propiedad y placa (vehículos), certificado de tradición y libertad (solares).
 *  Devuelve [documentos por clave, archivos nuevos guardados]. Nada se guarda si falta un documento obligatorio. */
function listing_docs_collect(array $in, string $cat, array $u, array $old): array {
  $cfg = listing_docs_cfg($cat); if (!$cfg) return [[], []];
  if (!docs_col()) jerr('El servidor necesita aplicar la actualización 022 de la base de datos (documentos de revisión)', 500);
  $src = is_array($in['dc'] ?? null) ? $in['dc'] : [];
  $pick = [];
  foreach ($cfg as $k => [$max, $req, $nm]) {
    $list = is_array($src[$k] ?? null) ? array_slice(array_values($src[$k]), 0, $max) : [];
    $ok = [];
    foreach ($list as $d) {
      $d = (string)$d;
      if (is_new_upload($d)) $ok[] = $d;
      else { $rel = doc_rel($d); if (in_array($rel, $old[$k] ?? [], true)) $ok[] = $rel; }   // solo se aceptan documentos que ya eran suyos
    }
    if ($req && !$ok) jerr('Falta subir ' . $nm . ' para enviar el anuncio a revisión');
    if ($ok) $pick[$k] = $ok;
  }
  $docs = []; $fresh = [];
  try {
    foreach ($pick as $k => $l) foreach ($l as $d) {
      if (is_new_upload($d)) { $x = save_image($d, 'ldoc', (string)$u['id']); $fresh[] = $x; $docs[$k][] = $x; }
      else $docs[$k][] = $d;
    }
  } catch (Throwable $e) { rm_files('ldoc', $fresh); throw $e; }
  return [$docs, $fresh];
}
function h_listings_create(array $in) {
  $u = need_seller(); $f = listing_fields($in, $u);
  if ($u['role'] !== 'admin') rate_limit('pub|' . $u['id'], 20, 60);
  $ph = is_array($in['ph'] ?? null) ? array_slice(array_values($in['ph']), 0, listing_photo_max($f['category_id'])) : [];
  if (count($ph) < listing_photo_min($f['pub_sec'])) jerr('Agrega mínimo ' . listing_photo_min($f['pub_sec']) . ' fotos reales');
  $items = listing_items_collect($in, $f['category_id']);
  if ($items) {
    if (count($items) !== count($ph)) jerr('Cada foto necesita su precio');
    [$f['price'], $f['promo_price'], $f['promo_until']] = listing_var_price($items, $in);
  }
  [$docs, $docF] = listing_docs_collect($in, $f['category_id'], $u, []);
  $paths = []; foreach ($ph as $d) $paths[] = save_image((string)$d, 'listing', (string)$u['id']);
  try {
    q("INSERT INTO listings (user_id, category_id, pub_sec, title, price, promo_price, promo_until, event_at, event_type, barrio, mun, mun_code, description, photos, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [$u['id'], $f['category_id'], $f['pub_sec'], $f['title'], $f['price'], $f['promo_price'], $f['promo_until'], $f['event_at'], $f['event_type'], $f['barrio'], $f['mun'], $f['mun_code'], $f['description'], json_encode($paths), 'pend']);   // todo anuncio (productos, servicios, empresas y eventos) pasa por la revisión del administrador
  } catch (Throwable $e) { rm_files('listing', $paths); rm_files('ldoc', $docF); throw $e; }
  $id = (int)db()->lastInsertId();
  if ($docs) q('UPDATE listings SET docs = ? WHERE id = ?', [json_encode($docs), $id]);
  if ($items) q('UPDATE listings SET items = ? WHERE id = ?', [json_encode($items, JSON_UNESCAPED_UNICODE), $id]);
  if ($f['category_id'] === 'otros') sug_add((int)$u['id'], $id, s($in, 'sug', 22));
  notify_admins('Nuevo anuncio por revisar', '«' . $f['title'] . '»', ['tab' => 'admin']);
  return m_listings([row('SELECT * FROM listings WHERE id = ?', [$id])])[0];
}
function h_listings_update(array $in) {
  $u = need_seller(); $id = (int)($in['id'] ?? 0);
  $r = row('SELECT * FROM listings WHERE id = ? AND user_id = ?', [$id, $u['id']]);
  if (!$r) jerr('Anuncio no encontrado', 404);
  $f = listing_fields($in, $u); $old = json_arr($r['photos']); $new = []; $fresh = [];
  [$docs, $docF] = listing_docs_collect($in, $f['category_id'], $u, docs_of($r));
  $itemsIn = listing_items_collect($in, $f['category_id']); $items = [];
  foreach (array_slice(array_values(is_array($in['ph'] ?? null) ? $in['ph'] : []), 0, listing_photo_max($f['category_id'])) as $i => $d) {
    $d = (string)$d; $n0 = count($new);
    if (is_new_upload($d)) { $x = save_image($d, 'listing', (string)$u['id']); $new[] = $x; $fresh[] = $x; }
    else { $rel = rel_of('listing', $d); if (in_array($rel, $old, true)) $new[] = $rel; }   // solo se aceptan fotos que ya eran suyas
    if ($itemsIn && count($new) > $n0 && isset($itemsIn[$i])) $items[] = $itemsIn[$i];       // el precio y la descripción viajan con su foto
  }
  if ($itemsIn) {
    if (count($items) !== count($new)) { rm_files('listing', $fresh); rm_files('ldoc', $docF); jerr('Cada foto necesita su precio'); }
    [$f['price'], $f['promo_price'], $f['promo_until']] = listing_var_price($items, $in);
  }
  $oldItems = items_col() ? items_of($r) : []; $itemsChanged = $items !== $oldItems && ($items || $oldItems);
  $sinQ = fn(array $l) => array_map(fn($x) => ['p' => $x['p'], 'd' => $x['d']], $l);   // cambiar solo la cantidad no manda el anuncio a revisión
  $itemsContent = $sinQ($items) !== $sinQ($oldItems);
  if (count($new) < listing_photo_min($f['pub_sec'])) { rm_files('listing', $fresh); rm_files('ldoc', $docF); jerr('Deja mínimo ' . listing_photo_min($f['pub_sec']) . ' fotos'); }
  $docsChanged = $docs != docs_of($r);
  $oldPrice = (int)$r['price']; $newPrice = (int)$f['price'];
  $oldSec = listing_sec_of($r);
  $changed = $f['title'] !== $r['title'] || $f['category_id'] !== $r['category_id'] || $f['pub_sec'] !== $oldSec || $newPrice !== $oldPrice || $f['promo_price'] !== (int)$r['promo_price'] || $f['promo_until'] !== $r['promo_until'] || $f['event_at'] !== $r['event_at'] || $f['event_type'] !== $r['event_type'] || $f['barrio'] !== $r['barrio']
    || $f['mun_code'] !== $r['mun_code'] || $f['description'] !== $r['description'] || $new !== $old || $docsChanged || $itemsChanged;
  /* Si el anuncio YA estaba aprobado ('ok'), bajar su precio, activar/ajustar/quitar una promoción (sin subir el precio normal aprobado)
   * o reordenar sus fotos ya aprobadas (sin subir fotos nuevas) NO lo oculta ni lo devuelve a revisión. */
  $contentChanged = $f['title'] !== $r['title'] || $f['category_id'] !== $r['category_id'] || $f['pub_sec'] !== $oldSec || $f['event_at'] !== $r['event_at'] || $f['event_type'] !== $r['event_type']
    || $f['barrio'] !== $r['barrio'] || $f['mun_code'] !== $r['mun_code'] || $f['description'] !== $r['description'] || !empty($fresh) || $docsChanged || $itemsContent;
  $priceChanged = $newPrice !== $oldPrice || $f['promo_price'] !== (int)$r['promo_price'] || $f['promo_until'] !== $r['promo_until'];
  $safePriceEdit = !$priceChanged || ($oldPrice > 0 && $newPrice > 0 && $newPrice <= $oldPrice);
  if ($f['category_id'] === 'var' && !$itemsContent) $safePriceEdit = true;   // en Variedad, poner o quitar descuentos no oculta el anuncio
  $keepApproved = $r['status'] === 'ok' && !$contentChanged && $safePriceEdit;
  $status = !$changed ? $r['status'] : ($keepApproved ? 'ok' : 'pend');
  $toPend = $changed && $status === 'pend';
  q('UPDATE listings SET title=?, category_id=?, pub_sec=?, price=?, promo_price=?, promo_until=?, event_at=?, event_type=?, barrio=?, mun=?, mun_code=?, description=?, photos=?, status=?, paused=?, reviewed_by=?, reviewed_at=? WHERE id=?',
    [$f['title'], $f['category_id'], $f['pub_sec'], $f['price'], $f['promo_price'], $f['promo_until'], $f['event_at'], $f['event_type'], $f['barrio'], $f['mun'], $f['mun_code'], $f['description'], json_encode($new), $status, $toPend ? 0 : $r['paused'],
     $toPend ? null : $r['reviewed_by'], $toPend ? null : $r['reviewed_at'], $id]);
  rm_files('listing', array_diff($old, $new));
  if (items_col() && ($items || $oldItems)) q('UPDATE listings SET items = ? WHERE id = ?', [$items ? json_encode($items, JSON_UNESCAPED_UNICODE) : null, $id]);
  if ($f['category_id'] === 'otros' && s($in, 'sug', 22) !== '') sug_add((int)$u['id'], $id, s($in, 'sug', 22));
  if (docs_col()) { q('UPDATE listings SET docs = ? WHERE id = ?', [$docs ? json_encode($docs) : null, $id]); rm_files('ldoc', array_diff(docs_flat(docs_of($r)), docs_flat($docs))); }
  if ($status === 'ok' && $priceChanged && function_exists('follow_fanout')) { $n = row('SELECT * FROM listings WHERE id = ?', [$id]); follow_fanout($n); near_fanout($n); }   // oferta nueva sobre un anuncio aprobado
  if ($toPend && $r['status'] !== 'pend') notify_admins('Anuncio editado por revisar', '«' . $f['title'] . '»', ['tab' => 'admin']);
  pay_sync_listing((int)($in['id'] ?? 0));
  return m_listings([row('SELECT * FROM listings WHERE id = ?', [$id])])[0];
}
function h_listings_setPaused(array $in) { q("UPDATE listings SET paused = ? WHERE id = ? AND user_id = ? AND status = 'ok'", [empty($in['paused']) ? 0 : 1, (int)($in['id'] ?? 0), need_user()['id']]); return true; }
function h_listings_setSold(array $in) { q('UPDATE listings SET sold = ?, paused = 0 WHERE id = ? AND user_id = ?', [empty($in['sold']) ? 0 : 1, (int)($in['id'] ?? 0), need_user()['id']]); return true; }
function h_listings_remove(array $in) {
  $u = need_user(); $r = row('SELECT * FROM listings WHERE id = ?', [(int)($in['id'] ?? 0)]);
  if (!$r || ((int)$r['user_id'] !== (int)$u['id'] && $u['role'] !== 'admin')) jerr('Anuncio no encontrado', 404);
  q('DELETE FROM listings WHERE id = ?', [$r['id']]); rm_files('listing', json_arr($r['photos'])); rm_files('ldoc', docs_flat(docs_of($r)));
  return true;
}
function h_listings_bumpView(array $in) { $u = me(); q("UPDATE listings SET view_count = view_count + 1 WHERE id = ? AND status = 'ok' AND user_id <> ?", [(int)($in['id'] ?? 0), $u ? $u['id'] : 0]); return true; }
function h_listings_pending(array $in) { need_admin(); return m_listings(rows('SELECT ' . LISTING_DETAIL_COLS . " FROM listings l WHERE l.status = 'pend' ORDER BY l.created_at")); }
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
  if ($st === 'ok' && !empty($in['pay']) && listing_sec_of($r) === 'evt') pay_set('listing', (int)$r['id'], true, $a);
  if ($st === 'rej') pay_set('listing', (int)$r['id'], false, $a, 'Evento rechazado o retirado');
  q('UPDATE listings SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?', [$st, $a['id'], now(), $r['id']]);
  $ret = $st === 'rej' && !empty($in['retired']);   // retirado por un reporte (no por la revisión inicial)
  if ($st === 'ok') notify((int)$r['user_id'], 'Anuncio aprobado', '«' . $r['title'] . '» ya está publicado en Easify Go.', ['tab' => 'profile']);
  if ($st === 'ok' && function_exists('follow_fanout')) { $r['status'] = 'ok'; follow_fanout($r); near_fanout($r); }   // avisa a quienes siguen al vendedor
  elseif ($ret) notify((int)$r['user_id'], 'Anuncio retirado', '«' . $r['title'] . '» fue retirado por el equipo de Easify Go.', ['tab' => 'profile']);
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
  return m_listings(rows('SELECT ' . LISTING_PUBLIC_COLS . " FROM listings l JOIN favorites f ON f.listing_id = l.id JOIN users u ON u.id = l.user_id
                          WHERE f.user_id = ? AND l.status = 'ok' AND l.paused = 0 AND l.sold = 0 AND u.blocked = 0 ORDER BY f.created_at DESC", [need_user()['id']]));
}