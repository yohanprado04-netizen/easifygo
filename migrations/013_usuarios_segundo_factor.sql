-- Verificación en dos pasos (2FA) opcional para cualquier cuenta con contraseña. Siempre nace DESACTIVADA (totp_on = 0):
-- cada persona la activa o la quita desde su perfil, confirmando su contraseña.
--   totp_secret = llave de la app de autenticación (base32)
--   totp_last   = último paso de tiempo aceptado (un mismo código de 6 dígitos no sirve dos veces)
--   totp_codes  = códigos de respaldo de un solo uso, guardados como huella SHA-256 (JSON)
ALTER TABLE users
  ADD COLUMN totp_secret VARCHAR(64) NULL AFTER pass_hash,
  ADD COLUMN totp_on TINYINT(1) NOT NULL DEFAULT 0 AFTER totp_secret,
  ADD COLUMN totp_last BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER totp_on,
  ADD COLUMN totp_codes TEXT NULL AFTER totp_last;
