-- Eventos: nueva categoría base (conciertos, ferias, talleres...). Tiene su propia pestaña en el inicio.
INSERT INTO categories (id, name, icon, is_base, active, sort) VALUES ('evt', 'Eventos', 'music', 1, 1, 10)
  ON DUPLICATE KEY UPDATE name = VALUES(name), icon = VALUES(icon), is_base = 1;
