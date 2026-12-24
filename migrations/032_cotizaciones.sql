-- 032_cotizaciones.sql
-- Barrios fuera de la lista con tarifas fijas: el negocio envía el precio del domicilio y el cliente confirma.
CREATE TABLE IF NOT EXISTS order_quotes (
  order_id INT UNSIGNED NOT NULL PRIMARY KEY,
  state ENUM('pendiente','enviado') NOT NULL DEFAULT 'pendiente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
