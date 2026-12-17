-- Super administrador: la cuenta dueña del sistema. Se crea o repara con  php bin/superadmin.php  (lee sus datos de config.php).
-- Tiene todos los permisos de administrador y ningún otro administrador puede bloquearla, degradarla ni eliminarla.
ALTER TABLE users
  ADD COLUMN is_super TINYINT(1) NOT NULL DEFAULT 0 AFTER role;
