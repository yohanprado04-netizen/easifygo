-- Tipo de cuenta que la persona elige al registrarse:
--   persona  = cuenta individual: compra, publica y conversa.
--   empresa  = cuenta de un negocio: igual que persona, con NIT y nombre de quien responde por ella.
--   limitado = usuario limitado: busca, guarda favoritos y conversa con vendedores, pero no publica.
-- En una cuenta de empresa, users.name guarda el nombre del negocio (es lo que ve el público).
ALTER TABLE users
  ADD COLUMN acc_type ENUM('persona','empresa','limitado') NOT NULL DEFAULT 'persona' AFTER role,
  ADD COLUMN nit VARCHAR(20) NULL AFTER acc_type,
  ADD COLUMN contact VARCHAR(60) NULL AFTER nit;
