-- 020_reportes_mensajes.sql
-- Reportes de mensajes específicos dentro del chat (guarda contexto del mensaje reportado para los administradores).
ALTER TABLE reports
  MODIFY COLUMN type ENUM('ad','user','app','msg') NOT NULL,
  ADD COLUMN target_message_id BIGINT UNSIGNED NULL AFTER target_user_id;
