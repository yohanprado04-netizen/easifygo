-- 022_negocios_datos.sql
-- Fase 0: perfil detallado de empresas y negocios y su estado de verificación nivel 2.
CREATE TABLE IF NOT EXISTS business_profiles (
  user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  kind ENUM('empresa','negocio') NOT NULL,
  razon VARCHAR(120) NOT NULL DEFAULT '',
  nit VARCHAR(20) NULL,
  rep_name VARCHAR(60) NOT NULL DEFAULT '',
  rep_doc VARCHAR(20) NOT NULL DEFAULT '',
  owner_name VARCHAR(60) NOT NULL DEFAULT '',
  category VARCHAR(20) NOT NULL,
  barrio VARCHAR(80) NOT NULL,
  address VARCHAR(160) NOT NULL DEFAULT '',
  delivery_only TINYINT(1) NOT NULL DEFAULT 0,
  whatsapp VARCHAR(30) NOT NULL,
  link VARCHAR(200) NOT NULL DEFAULT '',
  v2 ENUM('none','pend','ok','rej') NOT NULL DEFAULT 'none',
  v2_why VARCHAR(255) NULL,
  v2_by BIGINT UNSIGNED NULL,
  v2_at DATETIME NULL,
  consent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY bp_v2_idx (v2),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (v2_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
