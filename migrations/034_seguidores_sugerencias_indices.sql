-- 034_seguidores_sugerencias_indices.sql
-- Seguidores de vendedores/empresas, avisos de cercanía, sugerencias de categoría Otros e índices de entrega del chat.
INSERT IGNORE INTO categories (id, name, icon, is_base, active, sort) VALUES ('otros', 'Otros', 'tag', 1, 1, 9999);

CREATE TABLE IF NOT EXISTS category_suggestions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  listing_id INT UNSIGNED NULL,
  name VARCHAR(22) NOT NULL,
  status ENUM('pend','ok','rej') NOT NULL DEFAULT 'pend',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY cs_name_idx (name, status),
  KEY cs_listing_idx (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS follows (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  follower_id BIGINT UNSIGNED NOT NULL,
  followed_id BIGINT UNSIGNED NOT NULL,
  alerts ENUM('all','offers','none') NOT NULL DEFAULT 'all',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE KEY f_pair (follower_id, followed_id),
  KEY f_followed (followed_id, alerts)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS follow_sent (
  listing_id BIGINT UNSIGNED NOT NULL,
  kind ENUM('new','offer') NOT NULL,
  seller_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (listing_id, kind),
  KEY fs_seller (seller_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS near_sent (
  k VARCHAR(60) NOT NULL PRIMARY KEY
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE conversations ADD KEY c_a_dlv_idx (user_a, a_dlv_at, last_message_at);
ALTER TABLE conversations ADD KEY c_b_dlv_idx (user_b, b_dlv_at, last_message_at);
