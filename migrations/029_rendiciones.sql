-- 029_rendiciones.sql
-- Fase 2.5: rendición diaria del efectivo cobrado por el repartidor al negocio.
CREATE TABLE IF NOT EXISTS order_settled (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY,
  settled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
