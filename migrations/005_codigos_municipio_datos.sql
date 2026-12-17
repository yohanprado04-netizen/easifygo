-- Asigna el código DIVIPOLA a los usuarios y anuncios que ya existían. Todos eran del Chocó (departamento 27).
-- Dos nombres de la lista anterior difieren del oficial y se llevan a él.
UPDATE users u
  JOIN divipola d ON d.cod_dpto = '27' AND d.municipio = CASE u.mun
       WHEN 'Belén de Bajirá' THEN 'Nuevo Belén de Bajirá'
       WHEN 'Cantón de San Pablo' THEN 'El Cantón del San Pablo'
       ELSE u.mun END
   SET u.mun_code = d.cod_mpio, u.mun = d.municipio;
UPDATE listings l
  JOIN divipola d ON d.cod_dpto = '27' AND d.municipio = CASE l.mun
       WHEN 'Belén de Bajirá' THEN 'Nuevo Belén de Bajirá'
       WHEN 'Cantón de San Pablo' THEN 'El Cantón del San Pablo'
       ELSE l.mun END
   SET l.mun_code = d.cod_mpio, l.mun = d.municipio;
