-- Las cuentas que ya existían antes de la revisión de cuentas quedan aprobadas: ya venían usando la tienda.
-- Solo las que se creen de aquí en adelante empiezan como pendientes.
UPDATE users SET acc_status = 'ok', acc_at = UTC_TIMESTAMP() WHERE acc_status = 'pend';
