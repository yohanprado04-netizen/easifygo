-- 037_empresas_modulos.sql
-- Fase A del Plan de Empresas: módulos activos por empresa (catálogo, pago de facturas, servicios/cotizaciones),
-- modalidad de entrega cuando usa catálogo e índice de búsqueda por NIT para login empresarial.
ALTER TABLE business_profiles
  ADD COLUMN has_catalog TINYINT(1) NOT NULL DEFAULT 1 AFTER link,
  ADD COLUMN has_billing TINYINT(1) NOT NULL DEFAULT 0 AFTER has_catalog,
  ADD COLUMN has_quotes TINYINT(1) NOT NULL DEFAULT 0 AFTER has_billing,
  ADD COLUMN delivery_mode ENUM('courier','own','pickup') NOT NULL DEFAULT 'courier' AFTER has_quotes,
  ADD KEY bp_nit_idx (nit);
ALTER TABLE users ADD KEY u_nit_idx (nit);
