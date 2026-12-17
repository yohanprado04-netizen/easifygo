-- Los usuarios pasan a guardar el código DIVIPOLA de su municipio (mun_code). El nombre (mun) se conserva
-- como texto para mostrar, pero deja de ser la llave: en el país hay nombres repetidos (cuatro «La Unión», etc.).
ALTER TABLE users
  DROP FOREIGN KEY users_mun_fk,
  ADD COLUMN mun_code CHAR(5) NOT NULL DEFAULT '27001' AFTER mun,
  ADD CONSTRAINT users_mun_code_fk FOREIGN KEY (mun_code) REFERENCES divipola(cod_mpio) ON UPDATE CASCADE;
