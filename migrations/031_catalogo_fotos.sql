-- 031_catalogo_fotos.sql
-- Fotos adicionales por producto del catálogo (hasta 6 en total contando la portada).
CREATE TABLE IF NOT EXISTS catalog_photos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  item_id INT UNSIGNED NOT NULL,
  file VARCHAR(255) NOT NULL,
  KEY cp_item_idx (item_id, id),
  FOREIGN KEY (item_id) REFERENCES catalog_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
