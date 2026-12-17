-- Datos propios de un evento (solo categoría 'evt'): cuándo empieza y de qué tipo es.
-- event_at va en hora de Colombia tal como la escribe el organizador (no en UTC): es la hora que verá el público.
-- El lugar se guarda en barrio y el valor de la entrada en price (0 = entrada libre).
-- Pasada la fecha, el evento deja de salir en la pestaña Eventos.
ALTER TABLE listings
  ADD COLUMN event_at DATETIME NULL AFTER promo_until,
  ADD COLUMN event_type VARCHAR(12) NOT NULL DEFAULT '' AFTER event_at,
  ADD KEY l_event_idx (event_at);
