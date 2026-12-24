-- 033_sin_repartidor.sql
-- Negocios sin repartidor externo: inventario del catálogo, pedidos directos y pedidos desde anuncios de Variedad.
CREATE TABLE IF NOT EXISTS dl_modes (
  user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  courier TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS catalog_stock (
  item_id INT UNSIGNED NOT NULL PRIMARY KEY,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (item_id) REFERENCES catalog_items(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_direct (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_stock (
  order_id INT UNSIGNED NOT NULL,
  item_id INT UNSIGNED NOT NULL,
  qty SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (order_id, item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_var (
  order_id INT UNSIGNED NOT NULL,
  idx INT UNSIGNED NOT NULL,
  listing_id BIGINT UNSIGNED NOT NULL,
  photo VARCHAR(255) NOT NULL,
  qty SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (order_id, idx)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
