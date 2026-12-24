-- 028_codigos.sql
-- Fase 2 (b): códigos de 4 dígitos de recogida y entrega + monto cobrado.
CREATE TABLE IF NOT EXISTS order_codes (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY,
  pickup CHAR(4) NOT NULL,
  delivery CHAR(4) NOT NULL,
  collected INT UNSIGNED NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
