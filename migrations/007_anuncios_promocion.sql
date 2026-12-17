-- Promociones: un anuncio puede tener un precio de oferta por tiempo limitado.
-- price sigue siendo el precio normal; promo_price (0 = sin promoción) vale hasta promo_until inclusive.
-- Pasada esa fecha el anuncio vuelve solo a su precio normal y sale de la sección Promociones.
ALTER TABLE listings
  ADD COLUMN promo_price BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER price,
  ADD COLUMN promo_until DATE NULL AFTER promo_price,
  ADD KEY l_promo_idx (promo_until);
