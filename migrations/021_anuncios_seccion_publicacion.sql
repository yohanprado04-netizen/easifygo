-- 021_anuncios_seccion_publicacion.sql
-- Sección elegida al publicar un anuncio:
--   prod = Productos
--   srv  = Servicios y empleos
--   emp  = Empresas (solo cuentas con acc_type = 'empresa' o administradores)
--   evt  = Eventos
-- La sección Ofertas/Promociones se activa automáticamente en paralelo cuando el anuncio tiene descuento vigente.
ALTER TABLE listings
  ADD COLUMN pub_sec ENUM('prod','srv','emp','evt') NOT NULL DEFAULT 'prod' AFTER category_id,
  ADD KEY l_sec_idx (pub_sec, status, paused, sold, created_at);

UPDATE listings SET pub_sec = 'evt' WHERE category_id = 'evt';
UPDATE listings SET pub_sec = 'srv' WHERE category_id IN ('srv', 'emp');
