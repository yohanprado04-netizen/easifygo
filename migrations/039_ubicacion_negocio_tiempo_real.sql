-- 039_ubicacion_negocio_tiempo_real.sql
-- Ubicación fija y en tiempo real del negocio + seguimiento en vivo para repartidor y cliente («Yo lo recojo»).
CREATE TABLE IF NOT EXISTS biz_locations (
  biz_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  lat DECIMAL(9,6) NULL,
  lng DECIMAL(9,6) NULL,
  live_lat DECIMAL(9,6) NULL,
  live_lng DECIMAL(9,6) NULL,
  live_at BIGINT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (biz_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_live_locs (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY,
  actor VARCHAR(12) NOT NULL DEFAULT 'courier',
  lat DECIMAL(9,6) NOT NULL,
  lng DECIMAL(9,6) NOT NULL,
  updated_at BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
