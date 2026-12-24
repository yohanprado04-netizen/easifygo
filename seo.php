<?php
declare(strict_types=1);
/* Easify Go · seo.php — motor SEO del servidor (metadatos dinámicos, JSON-LD, SSR para buscadores y slugs amigables).
 * Resiliente: si config.php o MySQL aún no están disponibles, nunca lanza error 500; entrega metadatos base limpios. */
if (basename((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === 'seo.php') { http_response_code(403); exit; }

const SEO_SITE_NAME = 'Easify Go';
const SEO_PROD_ORIGIN = 'https://easifygo.com';
const SEO_CONTACT_EMAIL = 'easifygo@gmail.com';

const SEO_CATS = [
  'arr'  => ['slug' => 'arriendos',              'sec' => 'prod', 'name' => 'Arriendos',   'h1' => 'Arriendos de Casas, Apartamentos y Habitaciones', 'desc' => 'Encuentra casas, apartamentos, apartaestudios, habitaciones y locales en arriendo directo en toda Colombia. Publica gratis en Easify Go.'],
  'prop' => ['slug' => 'propiedades',            'sec' => 'prod', 'name' => 'Propiedades', 'h1' => 'Venta de Casas, Apartamentos y Propiedades',      'desc' => 'Compra y vende casas, apartamentos, fincas y propiedades raíz en toda Colombia sin comisiones ocultas en Easify Go.'],
  'sol'  => ['slug' => 'solares-y-lotes',        'sec' => 'prod', 'name' => 'Solares',     'h1' => 'Venta de Solares, Lotes y Terrenos',              'desc' => 'Solares urbanos, lotes campestres y terrenos en venta en toda Colombia con contacto directo con el propietario.'],
  'veh'  => ['slug' => 'vehiculos',              'sec' => 'prod', 'name' => 'Vehículos',   'h1' => 'Compra y Venta de Motos, Carros y Vehículos',     'desc' => 'Encuentra motos, carros, camionetas, bicicletas y vehículos nuevos o usados en venta en toda Colombia en Easify Go.'],
  'ele'  => ['slug' => 'electrodomesticos',      'sec' => 'prod', 'name' => 'Electro',     'h1' => 'Electrodomésticos Nuevos y Usados',               'desc' => 'Compra y vende neveras, lavadoras, televisores, estufas, sonido y electrodomésticos para el hogar en toda Colombia.'],
  'cel'  => ['slug' => 'celulares-y-tecnologia', 'sec' => 'prod', 'name' => 'Celulares',   'h1' => 'Celulares, Computadores y Tecnología',            'desc' => 'Smartphones, celulares, portátiles, consolas y accesorios tecnológicos nuevos y usados al mejor precio en Colombia.'],
  'rop'  => ['slug' => 'ropa-y-moda',            'sec' => 'prod', 'name' => 'Ropa',        'h1' => 'Ropa, Calzado y Accesorios',                      'desc' => 'Compra y vende ropa, calzado, bolsos, relojes y moda para hombre, mujer y niños en toda Colombia.'],
  'emp'  => ['slug' => 'empleos',                'sec' => 'srv',  'name' => 'Empleos',     'h1' => 'Ofertas de Empleo y Vacantes de Trabajo',         'desc' => 'Busca ofertas de empleo, trabajo local y vacantes en toda Colombia, o publica gratis tu oferta laboral en Easify Go.'],
  'srv'  => ['slug' => 'servicios',              'sec' => 'srv',  'name' => 'Servicios',   'h1' => 'Servicios Profesionales, Técnicos y Negocios',    'desc' => 'Directorio de servicios profesionales, técnicos a domicilio, reparaciones, transporte, asesorías y negocios en Colombia.'],
  'var'  => ['slug' => 'variedad',               'sec' => 'prod', 'name' => 'Variedad',    'h1' => 'Variedad de Productos a Buen Precio',             'desc' => 'Publicaciones con varios productos, cada uno con su foto, su precio y su descripción. Compra y vende de todo un poco en toda Colombia.'],
  'evt'  => ['slug' => 'eventos',                'sec' => 'evt',  'name' => 'Eventos',     'h1' => 'Eventos, Conciertos, Ferias y Talleres',          'desc' => 'Agenda de eventos, conciertos, ferias comerciales, actividades culturales, deportivas y talleres en toda Colombia.'],
];

const SEO_TOP_CITIES = [
  ['11001', 'Bogotá, D.C.', 'Bogotá, D.C.'],
  ['05001', 'Medellín', 'Antioquia'],
  ['76001', 'Cali', 'Valle del Cauca'],
  ['08001', 'Barranquilla', 'Atlántico'],
  ['13001', 'Cartagena de Indias', 'Bolívar'],
  ['68001', 'Bucaramanga', 'Santander'],
  ['66001', 'Pereira', 'Risaralda'],
  ['47001', 'Santa Marta', 'Magdalena'],
  ['54001', 'San José de Cúcuta', 'Norte de Santander'],
  ['73001', 'Ibagué', 'Tolima'],
  ['17001', 'Manizales', 'Caldas'],
  ['50001', 'Villavicencio', 'Meta'],
  ['52001', 'Pasto', 'Nariño'],
  ['23001', 'Montería', 'Córdoba'],
  ['20001', 'Valledupar', 'Cesar'],
  ['63001', 'Armenia', 'Quindío'],
  ['19001', 'Popayán', 'Cauca'],
  ['41001', 'Neiva', 'Huila'],
  ['27001', 'Quibdó', 'Chocó'],
  ['15001', 'Tunja', 'Boyacá'],
  ['70001', 'Sincelejo', 'Sucre'],
  ['44001', 'Riohacha', 'La Guajira'],
  ['85001', 'Yopal', 'Casanare'],
  ['18001', 'Florencia', 'Caquetá'],
];

function seo_e(string $s): string {
  return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function seo_base(): string {
  $b = rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
  return preg_match('#^/[A-Za-z0-9_\-./~]*$#', $b) ? $b : '/';
}

function seo_canonical_origin(): string {
  $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
  if ($host === '' || str_contains($host, 'easifygo.com') || str_contains($host, 'chocomarket.')) {
    return SEO_PROD_ORIGIN;
  }
  if (preg_match('/^(localhost|127\.0\.0\.1)(:\d{1,5})?$/', $host)) {
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    return ($https ? 'https://' : 'http://') . $host . rtrim(seo_base(), '/');
  }
  return SEO_PROD_ORIGIN;
}

function seo_slug(string $s, int $max = 70): string {
  $s = mb_strtolower(trim($s), 'UTF-8');
  $map = [
    'á' => 'a', 'à' => 'a', 'ä' => 'a', 'â' => 'a', 'ã' => 'a',
    'é' => 'e', 'è' => 'e', 'ë' => 'e', 'ê' => 'e',
    'í' => 'i', 'ì' => 'i', 'ï' => 'i', 'î' => 'i',
    'ó' => 'o', 'ò' => 'o', 'ö' => 'o', 'ô' => 'o', 'õ' => 'o',
    'ú' => 'u', 'ù' => 'u', 'ü' => 'u', 'û' => 'u',
    'ñ' => 'n', 'ç' => 'c',
  ];
  $s = strtr($s, $map);
  $s = preg_replace('/[^a-z0-9]+/', '-', $s) ?? '';
  $s = trim($s, '-');
  if (strlen($s) > $max) {
    $s = rtrim(substr($s, 0, $max), '-');
  }
  return $s;
}

function seo_clean_text(string $s, int $max = 160): string {
  $s = trim(preg_replace('/\s+/u', ' ', strip_tags($s)) ?? '');
  if (mb_strlen($s, 'UTF-8') <= $max) return $s;
  return rtrim(mb_substr($s, 0, $max - 1, 'UTF-8')) . '…';
}

function seo_fmt_cop(int $price, string $catId): string {
  if ($price <= 0) return $catId === 'evt' ? 'Entrada libre' : 'Precio a convenir';
  $f = '$' . number_format($price, 0, ',', '.') . ' COP';
  if ($catId === 'arr') return $f . ' / mes';
  if ($catId === 'srv') return 'Desde ' . $f;
  return $f;
}

function seo_eff_price(array $r): int {
  $p = (int)($r['price'] ?? 0);
  $pp = (int)($r['promo_price'] ?? 0);
  $pu = (string)($r['promo_until'] ?? '');
  if ($pp > 0 && $pp < $p && $pu !== '' && $pu >= date('Y-m-d')) return $pp;
  return $p;
}

function seo_cat_by_param(string $param): ?array {
  $param = strtolower(trim($param));
  if ($param === '') return null;
  if (isset(SEO_CATS[$param])) return ['id' => $param] + SEO_CATS[$param];
  foreach (SEO_CATS as $id => $info) {
    if ($info['slug'] === $param || seo_slug($info['name']) === $param) {
      return ['id' => $id] + $info;
    }
  }
  return null;
}

function seo_pdo(): ?PDO {
  static $tried = false, $pdo = null;
  if ($tried) return $pdo;
  $tried = true;
  if (!is_file(__DIR__ . '/config.php')) return null;
  try {
    require_once __DIR__ . '/config.php';
    if (!defined('DB_HOST') || !defined('DB_NAME') || !defined('DB_USER') || !defined('DB_PASS')) return null;
    $env = defined('APP_ENV') ? (string)APP_ENV : 'production';
    if ($env !== 'development' && (strtolower((string)DB_USER) === 'root' || (string)DB_PASS === '' || DB_PASS === 'TU_CONTRASENA_FUERTE')) return null;
    if (defined('TIMEZONE')) @date_default_timezone_set((string)TIMEZONE);
    $pdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES => false,
      PDO::ATTR_TIMEOUT => 2,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");
  } catch (Throwable) {
    $pdo = null;
  }
  return $pdo;
}

function seo_listing_url(string $rootPrefix, array $r): string {
  $id = (int)$r['id'];
  $sl = seo_slug((string)($r['title'] ?? ''));
  return $rootPrefix . 'anuncio/' . $id . ($sl !== '' ? '-' . $sl : '');
}

function seo_photo_abs(string $originRoot, ?string $photosJson): string {
  if (!$photosJson) return '';
  $arr = json_decode($photosJson, true);
  if (!is_array($arr) || empty($arr[0]) || !is_string($arr[0])) return '';
  $p = $arr[0];
  if (preg_match('#^https?://#i', $p)) return $p;
  if (!preg_match('#^[A-Za-z0-9_\-]+(/[A-Za-z0-9_\-]+)?\.(jpg|png|webp)$#', $p)) return '';
  return $originRoot . '/uploads/listing/' . $p;
}

/** Obtiene los anuncios aprobados más recientes para renderizado SSR e ItemList */
function seo_recent_listings(?PDO $pdo, ?string $catId = null, ?string $munCode = null, bool $onlyPromo = false, int $limit = 24): array {
  if (!$pdo) return [];
  try {
    $w = ["l.status = 'ok'", 'l.paused = 0', 'l.sold = 0'];
    $p = [];
    if ($catId !== null && $catId !== '') { $w[] = 'l.category_id = ?'; $p[] = $catId; }
    if ($munCode !== null && $munCode !== '') { $w[] = 'l.mun_code = ?'; $p[] = $munCode; }
    if ($onlyPromo) { $w[] = 'l.promo_price > 0 AND l.promo_price < l.price AND l.promo_until >= ?'; $p[] = date('Y-m-d'); }
    $sql = 'SELECT l.id, l.category_id, l.title, l.price, l.promo_price, l.promo_until, l.barrio, l.mun, l.mun_code, l.description, l.photos, l.event_at, l.created_at, l.updated_at '
         . 'FROM listings l JOIN users u ON u.id = l.user_id '
         . 'WHERE ' . implode(' AND ', $w) . ' AND u.blocked = 0 '
         . 'ORDER BY l.created_at DESC LIMIT ' . max(1, min(60, $limit));
    $st = $pdo->prepare($sql);
    $st->execute($p);
    return $st->fetchAll() ?: [];
  } catch (Throwable) {
    return [];
  }
}