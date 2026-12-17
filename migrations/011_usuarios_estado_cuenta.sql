-- Revisión de cuentas, igual que la de anuncios: toda cuenta nueva nace 'pend' y un administrador la aprueba o la rechaza.
--   pend = pendiente de verificar · ok = aprobada · rej = rechazada (acc_why guarda el motivo).
-- Mientras no esté aprobada, la cuenta puede entrar y explorar, pero no publicar, conversar ni calificar.
-- Las cuentas de administrador no pasan por esta revisión.
ALTER TABLE users
  ADD COLUMN acc_status ENUM('pend','ok','rej') NOT NULL DEFAULT 'pend' AFTER contact,
  ADD COLUMN acc_why VARCHAR(255) NULL AFTER acc_status,
  ADD COLUMN acc_by BIGINT UNSIGNED NULL AFTER acc_why,
  ADD COLUMN acc_at DATETIME NULL AFTER acc_by,
  ADD KEY users_acc_status_idx (acc_status);
