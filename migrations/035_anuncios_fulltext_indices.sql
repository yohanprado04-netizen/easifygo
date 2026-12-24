-- 035_anuncios_fulltext_indices.sql
-- Fase C de rendimiento (R5): índice FULLTEXT para búsqueda rápida por texto en anuncios e índices de apoyo para usuarios.
ALTER TABLE listings ADD FULLTEXT KEY l_ft_search_idx (title, description, barrio, mun);
ALTER TABLE users ADD KEY u_public_search_idx (role, blocked, acc_status, acc_type);
