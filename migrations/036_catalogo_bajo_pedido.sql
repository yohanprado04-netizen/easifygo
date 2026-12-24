-- 036_catalogo_bajo_pedido.sql
-- Tema 4: modalidad «Bajo pedido» en productos del catálogo de negocios e índice para búsqueda por catálogo.
ALTER TABLE catalog_items ADD COLUMN on_demand TINYINT(1) NOT NULL DEFAULT 0 AFTER available;
ALTER TABLE catalog_items ADD KEY ci_avail_biz_idx (available, biz_id);
