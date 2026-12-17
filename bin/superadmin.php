<?php
declare(strict_types=1);
/* Crea o repara la cuenta del SUPER ADMINISTRADOR. Solo por consola, y se puede ejecutar las veces que haga falta:
 *
 *     php bin/superadmin.php                  crea la cuenta si no existe; si existe, la deja como super administrador
 *                                             SIN tocar su contraseña ni su verificación en dos pasos
 *     php bin/superadmin.php --restablecer    además cambia la contraseña por la de config.php
 *
 * Sus datos se leen de config.php (archivo local, fuera del repositorio y cerrado al navegador):
 *     const SUPERADMIN_NAME  = 'NOMBRE COMPLETO';
 *     const SUPERADMIN_USER  = 'usuario';
 *     const SUPERADMIN_EMAIL = 'correo@dominio.com';
 *     const SUPERADMIN_PASS  = '';     // solo hace falta para crearla o restablecerla; después puede quedar vacía
 *
 * La verificación en dos pasos nace desactivada; él la activa o la quita desde «Seguridad y contraseña» en su cuenta. */
if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Solo por consola.'); }
require dirname(__DIR__) . '/lib.php';

$fail = function (string $m): never { fwrite(STDERR, $m . "\n"); exit(1); };
foreach (['SUPERADMIN_NAME', 'SUPERADMIN_USER', 'SUPERADMIN_EMAIL'] as $k)
  if (!defined($k) || trim((string)constant($k)) === '') $fail("Falta $k en config.php (mira el ejemplo en config.example.php).");

$name  = mb_substr(trim((string)SUPERADMIN_NAME), 0, 40);
$uname = trim((string)SUPERADMIN_USER);
$email = norm_email((string)SUPERADMIN_EMAIL);
$pass  = defined('SUPERADMIN_PASS') ? (string)SUPERADMIN_PASS : '';
$reset = in_array('--restablecer', $argv, true);

if (!valid_email($email)) $fail('SUPERADMIN_EMAIL no es un correo válido.');
if (!valid_uname($uname)) $fail('SUPERADMIN_USER: 3 a 20 letras, números, punto o guion bajo.');
$pass_ok = function () use ($pass, $fail): string {
  if ($pass === '') $fail("Falta la contraseña: escríbela en SUPERADMIN_PASS (config.php) y vuelve a ejecutar este comando.");
  if (strlen($pass) < 10) $fail('SUPERADMIN_PASS debe tener al menos 10 caracteres.');
  if (in_array(mb_strtolower($pass), ['1234567890', 'contraseña1', 'password123', 'admin12345', 'chocomarket'], true)) $fail('SUPERADMIN_PASS es demasiado fácil de adivinar.');
  return password_hash($pass, PASSWORD_DEFAULT);
};

$byMail = row('SELECT * FROM users WHERE email = ?', [$email]);
$byUser = row('SELECT * FROM users WHERE uname = ?', [$uname]);
if ($byMail && $byUser && (int)$byMail['id'] !== (int)$byUser['id'])
  $fail("El correo y el usuario «{$uname}» pertenecen a dos cuentas distintas (ids {$byMail['id']} y {$byUser['id']}). Corrige una de las dos antes de seguir.");
$u = $byMail ?: $byUser;

if (!$u) {
  q("INSERT INTO users (email, pass_hash, name, uname, role, is_super, acc_status, terms_at) VALUES (?,?,?,?, 'admin', 1, 'ok', ?)", [$email, $pass_ok(), $name, $uname, now()]);
  echo "Super administrador creado: {$name} (@{$uname}). Puede ingresar con su correo o con su usuario.\n";
  echo "Verificación en dos pasos: desactivada (se activa desde su cuenta).\n";
  exit(0);
}

/* Ya existe: se repara sin tocar la contraseña ni la preferencia de 2FA que haya elegido. */
$set = ["role = 'admin'", 'is_super = 1', 'blocked = 0', "acc_status = 'ok'", 'acc_why = NULL', "vf = 'none'", 'vf_why = NULL', 'name = ?', 'uname = ?', 'email = ?']; $p = [$name, $uname, $email];
if ($reset) { $set[] = 'pass_hash = ?'; $p[] = $pass_ok(); }
elseif (!$u['pass_hash']) { $set[] = 'pass_hash = ?'; $p[] = $pass_ok(); }   // cuenta sin contraseña (creada con Google): necesita una
$p[] = $u['id'];
q('UPDATE users SET ' . implode(', ', $set) . ' WHERE id = ?', $p);
echo "Super administrador al día: {$name} (@{$uname}).\n";
echo $reset ? "Contraseña restablecida con la de config.php (sus sesiones abiertas quedaron cerradas).\n" : "Contraseña: sin cambios.\n";
echo 'Verificación en dos pasos: ' . ($u['totp_on'] ? 'activa' : 'desactivada') . " (sin cambios).\n";
