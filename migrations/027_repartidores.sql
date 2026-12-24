-- 027_repartidores.sql
-- Fase 2: registro de repartidores, reservas temporales (90 s) y asignación de pedidos.
CREATE TABLE IF NOT EXISTS couriers (
  user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  doc VARCHAR(20) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  barrio VARCHAR(80) NOT NULL,
  vehicle ENUM('moto','bicicleta','a pie') NOT NULL DEFAULT 'moto',
  plate VARCHAR(10) NOT NULL DEFAULT '',
  ref_name VARCHAR(80) NOT NULL,
  ref_phone VARCHAR(20) NOT NULL,
  files TEXT NOT NULL,
  status ENUM('pend','ok','rej') NOT NULL DEFAULT 'pend',
  why VARCHAR(160) NULL,
  active TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY cr_status_idx (status, active),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_holds (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY,
  courier_id BIGINT UNSIGNED NOT NULL,
  until_ts INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_courier (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY,
  courier_id BIGINT UNSIGNED NOT NULL,
  KEY oc_courier_idx (courier_id, order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
