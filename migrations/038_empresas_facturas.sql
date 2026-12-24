-- 038_empresas_facturas.sql
-- Fase C del Plan de Empresas: configuración de recaudo de facturas/planes/cuotas y pagos con comprobante privado y recibo único.
CREATE TABLE IF NOT EXISTS billing_settings (
  user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  active TINYINT(1) NOT NULL DEFAULT 1,
  ref_label VARCHAR(80) NOT NULL DEFAULT 'Cédula, contrato o referencia de pago',
  ref_hint VARCHAR(140) NOT NULL DEFAULT '',
  allow_custom TINYINT(1) NOT NULL DEFAULT 1,
  plans_json TEXT NULL,
  instructions TEXT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bill_payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  biz_id BIGINT UNSIGNED NOT NULL,
  payer_id BIGINT UNSIGNED NOT NULL,
  ref_code VARCHAR(80) NOT NULL,
  payer_name VARCHAR(80) NOT NULL,
  concept VARCHAR(120) NOT NULL,
  amount INT UNSIGNED NOT NULL,
  method ENUM('transferencia','efectivo','online') NOT NULL DEFAULT 'transferencia',
  note VARCHAR(200) NULL,
  proof_file VARCHAR(255) NULL,
  status ENUM('pendiente','confirmado','rechazado') NOT NULL DEFAULT 'pendiente',
  reason VARCHAR(200) NULL,
  receipt_code VARCHAR(32) NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME NULL,
  KEY bp_biz_st_idx (biz_id, status, id),
  KEY bp_payer_idx (payer_id, id),
  FOREIGN KEY (biz_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (payer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
