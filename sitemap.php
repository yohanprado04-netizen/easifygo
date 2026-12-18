<?php
declare(strict_types=1);
/* Easify Go · sitemap.php — Sitemap XML dinámico (servido en /sitemap.xml vía .htaccess).
 * Incluye página principal, promociones, categorías, ciudades principales + municipios con anuncios activos,
 * y todos los anuncios aprobados con extensión Google Image Sitemap (<image:image>). */
require __DIR__ . '/seo.php';

header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: public, max-age=900');
header('X-Robots-Tag: noindex');
header_remove('X-Powered-By');

$origin = SEO_PROD_ORIGIN;
$pdo = seo_pdo();
$today = gmdate('Y-m-d');

$xml = static fn(string $s): string => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";

$emit = static function (string $loc, string $freq, string $prio, ?string $lastmod = null, array $images = []) use ($xml): void {
  echo '  <url>' . "\n";
  echo '    <loc>' . $xml($loc) . '</loc>' . "\n";
  if ($lastmod) echo '    <lastmod>' . $xml($lastmod) . '</lastmod>' . "\n";
  echo '    <changefreq>' . $xml($freq) . '</changefreq>' . "\n";
  echo '    <priority>' . $xml($prio) . '</priority>' . "\n";
  foreach ($images as $img) {
    echo '    <image:image>' . "\n";
    echo '      <image:loc>' . $xml($img['url']) . '</image:loc>' . "\n";
    if (!empty($img['title'])) echo '      <image:title>' . $xml($img['title']) . '</image:title>' . "\n";
    echo '    </image:image>' . "\n";
  }
  echo '  </url>' . "\n";
};

// 1. Portada y Promociones
$emit($origin . '/', 'hourly', '1.0', $today, [
  ['url' => $origin . '/og-image.png', 'title' => 'Easify Go · Clasificados gratis en Colombia'],
]);
$emit($origin . '/promociones', 'daily', '0.9', $today);

// 2. Todas las categorías principales
foreach (SEO_CATS as $cat) {
  $emit($origin . '/categoria/' . $cat['slug'], 'daily', '0.9', $today);
}

// 3. Ciudades principales de Colombia + cualquier municipio con anuncios activos
$seenMun = [];
foreach (SEO_TOP_CITIES as [$code, $mName]) {
  $seenMun[$code] = true;
  $sl = seo_slug($mName);
  $emit($origin . '/colombia/' . $code . ($sl !== '' ? '-' . $sl : ''), 'daily', '0.8');
}

if ($pdo) {
  try {
    $muns = $pdo->query("SELECT DISTINCT l.mun_code, l.mun FROM listings l JOIN users u ON u.id = l.user_id WHERE l.status = 'ok' AND l.paused = 0 AND l.sold = 0 AND u.blocked = 0 AND l.mun_code <> ''")->fetchAll();
    foreach ($muns as $m) {
      $code = (string)$m['mun_code'];
      if (!preg_match('/^\d{5}$/', $code) || isset($seenMun[$code])) continue;
      $seenMun[$code] = true;
      $sl = seo_slug((string)$m['mun']);
      $emit($origin . '/colombia/' . $code . ($sl !== '' ? '-' . $sl : ''), 'daily', '0.7');
    }
  } catch (Throwable) {}

  // 4. Todos los anuncios activos aprobados (hasta 10.000 URLs con sus fotos para Google Imágenes)
  try {
    $st = $pdo->query("SELECT l.id, l.title, l.photos, l.updated_at, l.created_at FROM listings l JOIN users u ON u.id = l.user_id WHERE l.status = 'ok' AND l.paused = 0 AND u.blocked = 0 ORDER BY l.updated_at DESC LIMIT 10000");
    while ($r = $st->fetch()) {
      $loc = seo_listing_url($origin . '/', $r);
      $dt = substr((string)($r['updated_at'] ?: $r['created_at'] ?: $today), 0, 10);
      $imgs = [];
      $phArr = json_decode((string)($r['photos'] ?? '[]'), true);
      if (is_array($phArr)) {
        foreach (array_slice($phArr, 0, 4) as $p) {
          if (is_string($p) && preg_match('#^[A-Za-z0-9_\-]+(/[A-Za-z0-9_\-]+)?\.(jpg|png|webp)$#', $p)) {
            $imgs[] = ['url' => $origin . '/uploads/listing/' . $p, 'title' => seo_clean_text((string)$r['title'], 100)];
          }
        }
      }
      $emit($loc, 'weekly', '0.8', $dt, $imgs);
    }
  } catch (Throwable) {}
}

echo '</urlset>' . "\n";
