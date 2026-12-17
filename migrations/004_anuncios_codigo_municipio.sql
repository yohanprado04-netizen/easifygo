-- Los anuncios pasan a guardar el código DIVIPOLA de su municipio (mun_code): los dos primeros dígitos son el
-- departamento, así que el mismo índice sirve para filtrar por departamento o por municipio.
ALTER TABLE listings
  DROP FOREIGN KEY listings_ibfk_3,
  ADD COLUMN mun_code CHAR(5) NOT NULL DEFAULT '27001' AFTER mun,
  ADD KEY l_mun_code_idx (mun_code),
  ADD CONSTRAINT listings_mun_code_fk FOREIGN KEY (mun_code) REFERENCES divipola(cod_mpio) ON UPDATE CASCADE;
