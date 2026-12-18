-- 017_conversaciones_mensaje_fijado.sql
-- Mensaje fijado en la cabecera de la conversación (visible para ambos participantes).
ALTER TABLE conversations
  ADD COLUMN pinned_message_id BIGINT UNSIGNED NULL AFTER last_message_at,
  ADD COLUMN pinned_by BIGINT UNSIGNED NULL AFTER pinned_message_id,
  ADD COLUMN pinned_at DATETIME(3) NULL AFTER pinned_by,
  ADD CONSTRAINT c_pin_msg_fk FOREIGN KEY (pinned_message_id) REFERENCES messages(id) ON DELETE SET NULL,
  ADD CONSTRAINT c_pin_by_fk FOREIGN KEY (pinned_by) REFERENCES users(id) ON DELETE SET NULL;
