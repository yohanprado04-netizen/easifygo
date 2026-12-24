-- 024_permisos_pago.sql
-- Fase 0: bitácora de habilitación y deshabilitación de pagos en línea para negocios y eventos.
CREATE TABLE IF NOT EXISTS payment_grants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  target_type ENUM('user','listing') NOT NULL,
  target_id BIGINT UNSIGNED NOT NULL,
  enabled TINYINT(1) NOT NULL,
  by_id BIGINT UNSIGNED NULL,
  by_name VARCHAR(60) NOT NULL DEFAULT 'Sistema',
  note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY pg_target_idx (target_type, target_id, id),
  FOREIGN KEY (by_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
