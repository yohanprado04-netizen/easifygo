-- 025_columnas_negocio_pago.sql
-- Fase 0: tipo de negocio y banderas de pago en users y listings, más columnas de anuncios/perfil/chat previas.
ALTER TABLE users ADD COLUMN cover VARCHAR(255) NULL AFTER avatar;
ALTER TABLE users ADD COLUMN biz_kind ENUM('empresa','negocio') NULL AFTER acc_status;
ALTER TABLE users ADD COLUMN pay_on TINYINT(1) NOT NULL DEFAULT 0 AFTER biz_kind;
ALTER TABLE listings ADD COLUMN items TEXT NULL AFTER photos;
ALTER TABLE listings ADD COLUMN docs TEXT NULL AFTER items;
ALTER TABLE listings ADD COLUMN pay_on TINYINT(1) NOT NULL DEFAULT 0 AFTER sold;
ALTER TABLE conversations ADD COLUMN a_dlv_at DATETIME(3) NULL AFTER b_read_at;
ALTER TABLE conversations ADD COLUMN b_dlv_at DATETIME(3) NULL AFTER a_dlv_at;
