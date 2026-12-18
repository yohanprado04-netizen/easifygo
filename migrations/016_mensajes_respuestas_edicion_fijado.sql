-- 016_mensajes_respuestas_edicion_fijado.sql
-- Funciones avanzadas del chat:
--   reply_to_id         = id del mensaje al que se responde
--   forwarded           = 1 si el mensaje fue reenviado desde otro mensaje
--   edited_at           = fecha de última edición del texto
--   deleted_at          = fecha en que el autor eliminó el mensaje para todos
--   deleted_for_a / _b  = 1 si user_a o user_b eliminaron el mensaje «para mí»
--   updated_at          = marca de cambio (edición, borrado para todos, reacciones) para sincronización en tiempo real
ALTER TABLE messages
  ADD COLUMN reply_to_id BIGINT UNSIGNED NULL AFTER image,
  ADD COLUMN forwarded TINYINT(1) NOT NULL DEFAULT 0 AFTER reply_to_id,
  ADD COLUMN edited_at DATETIME(3) NULL AFTER forwarded,
  ADD COLUMN deleted_at DATETIME(3) NULL AFTER edited_at,
  ADD COLUMN deleted_for_a TINYINT(1) NOT NULL DEFAULT 0 AFTER deleted_at,
  ADD COLUMN deleted_for_b TINYINT(1) NOT NULL DEFAULT 0 AFTER deleted_for_a,
  ADD COLUMN updated_at DATETIME(3) NULL AFTER created_at,
  ADD KEY m_upd_idx (conversation_id, updated_at),
  ADD CONSTRAINT m_reply_fk FOREIGN KEY (reply_to_id) REFERENCES messages(id) ON DELETE SET NULL;
