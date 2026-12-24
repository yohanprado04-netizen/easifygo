-- 030_catalogo.sql
-- Tema 4: catálogo propio de productos de cada negocio verificado.
CREATE TABLE IF NOT EXISTS catalog_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(200) NOT NULL DEFAULT '',
  section VARCHAR(40) NOT NULL DEFAULT '',
  price INT UNSIGNED NOT NULL,
  photo VARCHAR(255) NULL,
  available TINYINT(1) NOT NULL DEFAULT 1,
  biz_id BIGINT UNSIGNED NOT NULL,
  KEY ci_biz_idx (biz_id, available, id),
  FOREIGN KEY (biz_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
