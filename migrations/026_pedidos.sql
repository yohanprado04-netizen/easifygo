-- 026_pedidos.sql
-- Fase 1: configuración de domicilios por negocio y pedidos en efectivo.
CREATE TABLE IF NOT EXISTS delivery_mun_fees (
  mun_code CHAR(5) NOT NULL,
  name VARCHAR(80) NOT NULL,
  fee INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (mun_code, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS delivery_settings (
  user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  active TINYINT(1) NOT NULL DEFAULT 0,
  open_now TINYINT(1) NOT NULL DEFAULT 1,
  open_time CHAR(5) NOT NULL DEFAULT '08:00',
  close_time CHAR(5) NOT NULL DEFAULT '20:00',
  min_order INT UNSIGNED NOT NULL DEFAULT 0,
  zones TEXT NOT NULL,
  off_items TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  buyer_id BIGINT UNSIGNED NOT NULL,
  biz_id BIGINT UNSIGNED NOT NULL,
  barrio VARCHAR(80) NOT NULL,
  ref VARCHAR(160) NOT NULL DEFAULT '',
  lat DECIMAL(9,6) NULL,
  lng DECIMAL(9,6) NULL,
  subtotal INT UNSIGNED NOT NULL,
  fee INT UNSIGNED NOT NULL DEFAULT 0,
  pay_with INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('creado','aceptado','preparando','listo','asignado','recogido','en camino','entregado','rechazado','cancelado','no entregado') NOT NULL DEFAULT 'creado',
  reason VARCHAR(160) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY o_buyer_idx (buyer_id, id),
  KEY o_biz_idx (biz_id, id),
  KEY o_status_idx (status, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  order_id INT UNSIGNED NOT NULL,
  item_id INT UNSIGNED NOT NULL,
  title VARCHAR(120) NOT NULL,
  price INT UNSIGNED NOT NULL,
  qty SMALLINT UNSIGNED NOT NULL,
  KEY oi_order_idx (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_history (
  order_id INT UNSIGNED NOT NULL,
  status VARCHAR(20) NOT NULL,
  actor_id BIGINT UNSIGNED NOT NULL,
  at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY oh_order_idx (order_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
