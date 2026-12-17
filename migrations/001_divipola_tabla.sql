-- DIVIPOLA: división político-administrativa de Colombia (departamentos y municipios).
-- Fuente: datos abiertos «DIVIPOLA - Códigos municipios», DANE (datos.gov.co, conjunto gdxc-w37w, licencia CC BY-SA 4.0).
-- Las siete primeras columnas son las del conjunto de datos, tal cual; las dos últimas son los mismos nombres
-- en mayúsculas y minúsculas, que es como los muestra la app.
CREATE TABLE IF NOT EXISTS divipola (
  cod_mpio CHAR(5) NOT NULL PRIMARY KEY,              -- Código Municipio: 2 dígitos del departamento + 3 del municipio
  cod_dpto CHAR(2) NOT NULL,                          -- Código Departamento
  dpto VARCHAR(60) NOT NULL,                          -- Nombre Departamento (oficial)
  nom_mpio VARCHAR(40) NOT NULL,                      -- Nombre Municipio (oficial)
  tipo_municipio VARCHAR(30) NOT NULL,                -- Municipio / Isla / Área no municipalizada
  longitud DECIMAL(9,6) NOT NULL,
  latitud DECIMAL(9,6) NOT NULL,
  departamento VARCHAR(60) NOT NULL,                  -- nombre del departamento para mostrar
  municipio VARCHAR(40) NOT NULL,                     -- nombre del municipio para mostrar
  KEY divipola_dpto_idx (cod_dpto, municipio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
