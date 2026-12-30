<?php
declare(strict_types=1);
/* Easify Go · index.php — Punto de entrada principal con SSR SEO dinámico, Open Graph, Schema.org JSON-LD y arranque PWA. */
require __DIR__ . '/seo.php';

header_remove('X-Powered-By');
header('Content-Type: text/html; charset=UTF-8');

$e = 'seo_e';
$base = seo_base();                      // "/" en easifygo.com, "/easifygo/" en XAMPP
$origin = seo_canonical_origin();        // "https://easifygo.com" en producción
$originSlash = rtrim($origin, '/') . '/';
$pdo = seo_pdo();
require_once __DIR__ . '/version.php';
$appVer = eg_version()['v'];            // versión publicada: sirve para que el navegador baje los archivos nuevos y para avisar de actualizaciones

// Parámetros de ruta limpia (vía .htaccess o query string)
$lid = isset($_GET['anuncio']) && ctype_digit((string)$_GET['anuncio']) ? (int)$_GET['anuncio'] : 0;
$catParam = isset($_GET['cat']) && is_string($_GET['cat']) ? trim($_GET['cat']) : '';
$munParam = isset($_GET['mun']) && is_string($_GET['mun']) && preg_match('/^\d{5}$/', $_GET['mun']) ? $_GET['mun'] : '';
$secParam = isset($_GET['sec']) && is_string($_GET['sec']) ? trim($_GET['sec']) : '';
$qParam   = isset($_GET['q']) && is_string($_GET['q']) ? mb_substr(trim($_GET['q']), 0, 100) : '';

// Estado por defecto (Portada)
$title = 'Easify Go · Clasificados Gratis en Colombia: Compra, Vende, Arrienda, Empleos y Servicios';
$desc  = 'Easify Go es la plataforma de clasificados gratis para toda Colombia: publica en 1 minuto y encuentra arriendos, casas, solares, motos, carros, celulares, empleos, servicios y eventos con vendedores verificados.';
$canonical = $originSlash;
$robots = 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1';
$ogType = 'website';
$ogImage = $originSlash . 'og-image.png';
$ogImageAlt = 'Easify Go · Clasificados gratis en toda Colombia';
$priceMeta = null;

$route = [
  'lid' => 0,
  'cat' => '',
  'sec' => '',
  'mun' => '',
  'dep' => '',
  'q'   => $qParam,
];

$ssrHeading = 'Clasificados gratis en toda Colombia: compra, vende, arrienda y contrata servicios';
$ssrIntro   = 'Publica gratis tus anuncios en Easify Go. Explora arriendos, propiedades, lotes, vehículos, tecnología, ofertas de empleo, servicios profesionales y eventos revisados por nuestro equipo en los 32 departamentos de Colombia.';
$ssrListing = null;
$ssrItems   = [];

$jsonGraph = [
  [
    '@type' => 'WebSite',
    '@id' => $originSlash . '#website',
    'name' => SEO_SITE_NAME,
    'alternateName' => 'EasifyGo Colombia',
    'url' => $originSlash,
    'inLanguage' => 'es-CO',
    'potentialAction' => [
      '@type' => 'SearchAction',
      'target' => [
        '@type' => 'EntryPoint',
        'urlTemplate' => $originSlash . '?q={search_term_string}',
      ],
      'query-input' => 'required name=search_term_string',
    ],
  ],
  [
    '@type' => 'Organization',
    '@id' => $originSlash . '#organization',
    'name' => SEO_SITE_NAME,
    'url' => $originSlash,
    'logo' => [
      '@type' => 'ImageObject',
      'url' => $originSlash . 'logo.png',
      'width' => 256,
      'height' => 256,
    ],
    'image' => $originSlash . 'og-image.png',
    'email' => SEO_CONTACT_EMAIL,
    'areaServed' => [
      '@type' => 'Country',
      'name' => 'Colombia',
    ],
    'contactPoint' => [
      '@type' => 'ContactPoint',
      'contactType' => 'customer support',
      'email' => SEO_CONTACT_EMAIL,
      'availableLanguage' => ['es'],
      'areaServed' => 'CO',
    ],
  ],
];

/* ------------------------------------------------------------------ 1) Ruta de Anuncio individual (/anuncio/{id}-{slug}) */
if ($lid > 0) {
  $row = null;
  if ($pdo) {
    try {
      $st = $pdo->prepare(
        "SELECT l.id, l.user_id, l.category_id, l.title, l.price, l.promo_price, l.promo_until, l.event_at, l.barrio, l.mun, l.mun_code, l.description, l.photos, l.sold, l.created_at, l.updated_at, "
        . "IF(u.role = 'admin', 'Administrador', u.name) AS seller_name, u.vf AS seller_vf, "
        . "(SELECT COUNT(*) FROM ratings r WHERE r.to_user = l.user_id) AS rating_cnt, "
        . "(SELECT AVG(r.stars) FROM ratings r WHERE r.to_user = l.user_id) AS rating_avg "
        . "FROM listings l JOIN users u ON u.id = l.user_id "
        . "WHERE l.id = ? AND l.status = 'ok' AND l.paused = 0 AND u.blocked = 0 LIMIT 1"
      );
      $st->execute([$lid]);
      $row = $st->fetch() ?: null;
    } catch (Throwable) { $row = null; }
  }
  if ($row) {
    $ssrListing = $row;
    $route['lid'] = (int)$row['id'];
    $catId = (string)$row['category_id'];
    $catInfo = SEO_CATS[$catId] ?? ['slug' => 'arriendos', 'sec' => 'prod', 'name' => 'Clasificados'];
    $effPrice = seo_eff_price($row);
    $priceTxt = seo_fmt_cop($effPrice, $catId);
    $munName = (string)($row['mun'] ?: 'Colombia');
    $barrio  = trim((string)($row['barrio'] ?? ''));
    $locTxt  = $barrio !== '' ? ($barrio . ', ' . $munName) : $munName;

    $title = seo_clean_text((string)$row['title'], 65) . ' en ' . $munName . ' · ' . $priceTxt . ' | ' . SEO_SITE_NAME;
    $desc  = seo_clean_text($priceTxt . ' en ' . $locTxt . ' (' . $catInfo['name'] . '). ' . (string)$row['description'], 160);
    $canonical = seo_listing_url($originSlash, $row);
    $photo = seo_photo_abs(rtrim($origin, '/'), (string)($row['photos'] ?? ''));
    if ($photo !== '') {
      $ogImage = $photo;
      $ogImageAlt = seo_clean_text((string)$row['title'] . ' en ' . $munName, 110);
    }
    $ogType = 'product';
    if ($effPrice > 0) $priceMeta = $effPrice;

    // BreadcrumbList
    $jsonGraph[] = [
      '@type' => 'BreadcrumbList',
      'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => $originSlash],
        ['@type' => 'ListItem', 'position' => 2, 'name' => $catInfo['name'], 'item' => $originSlash . 'categoria/' . $catInfo['slug']],
        ['@type' => 'ListItem', 'position' => 3, 'name' => (string)$row['title'], 'item' => $canonical],
      ],
    ];

    // Datos estructurados específicos según categoría (Event / JobPosting / Service / Product)
    $avail = !empty($row['sold']) ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock';
    if ($catId === 'evt') {
      $evSchema = [
        '@type' => 'Event',
        'name' => (string)$row['title'],
        'description' => seo_clean_text((string)$row['description'], 400),
        'url' => $canonical,
        'image' => [$ogImage],
        'eventStatus' => 'https://schema.org/EventScheduled',
        'eventAttendanceMode' => 'https://schema.org/OfflineEventAttendanceMode',
        'location' => [
          '@type' => 'Place',
          'name' => $locTxt,
          'address' => ['@type' => 'PostalAddress', 'addressLocality' => $munName, 'addressCountry' => 'CO'],
        ],
        'offers' => [
          '@type' => 'Offer',
          'url' => $canonical,
          'price' => (string)$effPrice,
          'priceCurrency' => 'COP',
          'availability' => $avail,
        ],
      ];
      if (!empty($row['event_at'])) $evSchema['startDate'] = str_replace(' ', 'T', substr((string)$row['event_at'], 0, 16)) . ':00-05:00';
      $jsonGraph[] = $evSchema;
    } elseif ($catId === 'emp') {
      $jsonGraph[] = [
        '@type' => 'JobPosting',
        'title' => (string)$row['title'],
        'description' => seo_clean_text((string)$row['description'], 600),
        'datePosted' => substr((string)$row['created_at'], 0, 10),
        'hiringOrganization' => ['@type' => 'Organization', 'name' => (string)($row['seller_name'] ?: SEO_SITE_NAME)],
        'jobLocation' => [
          '@type' => 'Place',
          'address' => ['@type' => 'PostalAddress', 'addressLocality' => $munName, 'addressCountry' => 'CO'],
        ],
      ];
    } elseif ($catId === 'srv') {
      $srvSchema = [
        '@type' => 'Service',
        'name' => (string)$row['title'],
        'description' => seo_clean_text((string)$row['description'], 400),
        'url' => $canonical,
        'image' => $ogImage,
        'provider' => ['@type' => 'Person', 'name' => (string)($row['seller_name'] ?: 'Anunciante')],
        'areaServed' => ['@type' => 'City', 'name' => $munName],
      ];
      if ($effPrice > 0) {
        $srvSchema['offers'] = ['@type' => 'Offer', 'price' => (string)$effPrice, 'priceCurrency' => 'COP'];
      }
      $jsonGraph[] = $srvSchema;
    } else {
      $prod = [
        '@type' => 'Product',
        'name' => (string)$row['title'],
        'description' => seo_clean_text((string)$row['description'], 400),
        'image' => [$ogImage],
        'category' => $catInfo['name'],
        'url' => $canonical,
        'offers' => [
          '@type' => 'Offer',
          'url' => $canonical,
          'priceCurrency' => 'COP',
          'price' => (string)$effPrice,
          'availability' => $avail,
          'itemCondition' => 'https://schema.org/UsedCondition',
          'areaServed' => $munName . ', Colombia',
          'seller' => ['@type' => 'Person', 'name' => (string)($row['seller_name'] ?: 'Vendedor')],
        ],
      ];
      if ((int)($row['rating_cnt'] ?? 0) > 0 && (float)($row['rating_avg'] ?? 0) > 0) {
        $prod['aggregateRating'] = [
          '@type' => 'AggregateRating',
          'ratingValue' => round((float)$row['rating_avg'], 1),
          'reviewCount' => (int)$row['rating_cnt'],
          'bestRating' => 5,
          'worstRating' => 1,
        ];
      }
      $jsonGraph[] = $prod;
    }
  } else {
    // Evitar Soft-404 en Google Search Console cuando el anuncio ya no existe o no está aprobado
    http_response_code(404);
    $robots = 'noindex,follow';
    $title = 'Anuncio no disponible | ' . SEO_SITE_NAME;
    $desc  = 'Este anuncio ya no está disponible. Explora miles de clasificados activos en toda Colombia en Easify Go.';
  }
}
/* ------------------------------------------------------------------ 2) Ruta de Categoría (/categoria/{slug}) */
elseif ($catParam !== '' && ($cat = seo_cat_by_param($catParam)) !== null) {
  $route['cat'] = $cat['id'];
  $route['sec'] = $cat['sec'];
  $title = $cat['h1'] . ' en Colombia · Clasificados Gratis | ' . SEO_SITE_NAME;
  $desc  = $cat['desc'];
  $canonical = $originSlash . 'categoria/' . $cat['slug'];
  $ssrHeading = $cat['h1'] . ' en Colombia';
  $ssrIntro   = $cat['desc'];
  $ssrItems   = seo_recent_listings($pdo, $cat['id'], null, false, 24);

  $jsonGraph[] = [
    '@type' => 'BreadcrumbList',
    'itemListElement' => [
      ['@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => $originSlash],
      ['@type' => 'ListItem', 'position' => 2, 'name' => $cat['name'], 'item' => $canonical],
    ],
  ];
  $jsonGraph[] = [
    '@type' => 'CollectionPage',
    'name' => $ssrHeading,
    'description' => $desc,
    'url' => $canonical,
    'inLanguage' => 'es-CO',
  ];
}
/* ------------------------------------------------------------------ 3) Ruta de Ciudad / Municipio (/colombia/{cod}-{slug}) */
elseif ($munParam !== '') {
  $dv = null;
  if ($pdo) {
    try {
      $st = $pdo->prepare('SELECT cod_mpio, cod_dpto, municipio, departamento, latitud, longitud FROM divipola WHERE cod_mpio = ? LIMIT 1');
      $st->execute([$munParam]);
      $dv = $st->fetch() ?: null;
    } catch (Throwable) { $dv = null; }
  }
  if (!$dv) {
    foreach (SEO_TOP_CITIES as [$cCode, $cMun, $cDep]) {
      if ($cCode === $munParam) {
        $dv = ['cod_mpio' => $cCode, 'cod_dpto' => substr($cCode, 0, 2), 'municipio' => $cMun, 'departamento' => $cDep];
        break;
      }
    }
  }
  if ($dv) {
    $mName = (string)$dv['municipio'];
    $dName = (string)$dv['departamento'];
    $route['mun'] = (string)$dv['cod_mpio'];
    $route['dep'] = (string)$dv['cod_dpto'];
    $locFull = $mName === $dName ? $mName : ($mName . ', ' . $dName);
    $sl = seo_slug($mName);
    $title = 'Clasificados en ' . $locFull . ' · Arriendos, Ventas, Empleos y Servicios | ' . SEO_SITE_NAME;
    $desc  = 'Compra, vende y arrienda gratis en ' . $locFull . ' (Colombia). Encuentra apartamentos, casas, lotes, motos, carros, empleos, servicios y eventos locales en Easify Go.';
    $canonical = $originSlash . 'colombia/' . $dv['cod_mpio'] . ($sl !== '' ? '-' . $sl : '');
    $ssrHeading = 'Clasificados gratis en ' . $locFull;
    $ssrIntro   = $desc;
    $ssrItems   = seo_recent_listings($pdo, null, (string)$dv['cod_mpio'], false, 24);

    $jsonGraph[] = [
      '@type' => 'BreadcrumbList',
      'itemListElement' => [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => $originSlash],
        ['@type' => 'ListItem', 'position' => 2, 'name' => $locFull, 'item' => $canonical],
      ],
    ];
    $place = [
      '@type' => 'Place',
      'name' => $locFull . ', Colombia',
      'address' => ['@type' => 'PostalAddress', 'addressLocality' => $mName, 'addressRegion' => $dName, 'addressCountry' => 'CO'],
    ];
    if (isset($dv['latitud'], $dv['longitud'])) {
      $place['geo'] = ['@type' => 'GeoCoordinates', 'latitude' => (float)$dv['latitud'], 'longitude' => (float)$dv['longitud']];
    }
    $jsonGraph[] = [
      '@type' => 'CollectionPage',
      'name' => $ssrHeading,
      'description' => $desc,
      'url' => $canonical,
      'about' => $place,
      'inLanguage' => 'es-CO',
    ];
  } else {
    http_response_code(404);
    $robots = 'noindex,follow';
  }
}
/* ------------------------------------------------------------------ 4) Ruta de Promociones (/promociones) */
elseif ($secParam === 'promo') {
  $route['sec'] = 'promo';
  $title = 'Promociones y Ofertas con Descuento en Colombia | ' . SEO_SITE_NAME;
  $desc  = 'Aprovecha promociones y ofertas por tiempo limitado en productos, vehículos, tecnología, propiedades, servicios y eventos en toda Colombia.';
  $canonical = $originSlash . 'promociones';
  $ssrHeading = 'Promociones y ofertas con descuento en Colombia';
  $ssrIntro   = $desc;
  $ssrItems   = seo_recent_listings($pdo, null, null, true, 24);
}
/* ------------------------------------------------------------------ 5) Portada o búsqueda (?q=...) */
else {
  if ($qParam !== '') {
    $robots = 'noindex,follow';
    $title = 'Resultados para «' . $qParam . '» en Colombia | ' . SEO_SITE_NAME;
  }
  $ssrItems = seo_recent_listings($pdo, null, null, false, 20);

  // Lista estructurada de categorías principales + Preguntas Frecuentes (FAQPage Rich Results)
  $catElements = [];
  $pos = 1;
  foreach (SEO_CATS as $c) {
    $catElements[] = [
      '@type' => 'ListItem',
      'position' => $pos++,
      'name' => $c['name'],
      'url' => $originSlash . 'categoria/' . $c['slug'],
    ];
  }
  $jsonGraph[] = [
    '@type' => 'ItemList',
    'name' => 'Categorías principales de Easify Go Colombia',
    'itemListElement' => $catElements,
  ];
  $jsonGraph[] = [
    '@type' => 'FAQPage',
    'mainEntity' => [
      [
        '@type' => 'Question',
        'name' => '¿Es gratis publicar anuncios en Easify Go?',
        'acceptedAnswer' => [
          '@type' => 'Answer',
          'text' => 'Sí. Publicar anuncios de arriendos, propiedades, vehículos, productos, servicios, empleos y eventos en Easify Go es completamente gratis en toda Colombia.',
        ],
      ],
      [
        '@type' => 'Question',
        'name' => '¿En qué ciudades de Colombia funciona Easify Go?',
        'acceptedAnswer' => [
          '@type' => 'Answer',
          'text' => 'Easify Go cubre los 32 departamentos y más de 1.100 municipios de Colombia (Bogotá, Medellín, Cali, Barranquilla, Cartagena, Bucaramanga, Pereira, Quibdó y todo el país).',
        ],
      ],
      [
        '@type' => 'Question',
        'name' => '¿Cómo garantiza Easify Go la seguridad en los anuncios?',
        'acceptedAnswer' => [
          '@type' => 'Answer',
          'text' => 'Cada cuenta y cada anuncio pasan por revisión de un administrador antes de publicarse, y los vendedores pueden obtener la insignia de identidad verificada.',
        ],
      ],
    ],
  ];
}

$jsonLd = json_encode(['@context' => 'https://schema.org', '@graph' => $jsonGraph], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
?>
<!DOCTYPE html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<title><?= $e($title) ?></title>
<meta name="description" content="<?= $e($desc) ?>">
<meta name="robots" content="<?= $e($robots) ?>">
<meta name="author" content="Easify Go">
<meta name="application-name" content="Easify Go">
<meta name="geo.region" content="CO">
<meta name="geo.placename" content="Colombia">
<link rel="canonical" href="<?= $e($canonical) ?>">
<link rel="alternate" hreflang="es-CO" href="<?= $e($canonical) ?>">
<link rel="alternate" hreflang="es" href="<?= $e($canonical) ?>">
<link rel="alternate" hreflang="x-default" href="<?= $e($canonical) ?>">
<meta property="og:type" content="<?= $e($ogType) ?>">
<meta property="og:site_name" content="Easify Go">
<meta property="og:locale" content="es_CO">
<meta property="og:title" content="<?= $e($title) ?>">
<meta property="og:description" content="<?= $e($desc) ?>">
<meta property="og:url" content="<?= $e($canonical) ?>">
<meta property="og:image" content="<?= $e($ogImage) ?>">
<meta property="og:image:alt" content="<?= $e($ogImageAlt) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<?php if ($priceMeta !== null): ?>
<meta property="product:price:amount" content="<?= (int)$priceMeta ?>">
<meta property="product:price:currency" content="COP">
<?php endif; ?>
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $e($title) ?>">
<meta name="twitter:description" content="<?= $e($desc) ?>">
<meta name="twitter:image" content="<?= $e($ogImage) ?>">
<meta name="twitter:image:alt" content="<?= $e($ogImageAlt) ?>">
<script type="application/ld+json"><?= $jsonLd ?></script>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<link rel="preload" href="<?= $e($base) ?>fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="manifest" href="<?= $e($base) ?>manifest.webmanifest">
<link rel="apple-touch-icon" href="<?= $e($base) ?>apple-touch-icon.png?v=3">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Easify Go">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="icon" type="image/png" sizes="64x64" href="<?= $e($base) ?>favicon.png?v=3">
<link rel="stylesheet" href="<?= $e($base) ?>style.css?v=<?= $e($appVer) ?>">
</head>
<body data-base="<?= $e($base) ?>" data-ver="<?= $e((string)$appVer) ?>" data-route="<?= $e((string)json_encode($route, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) ?>" data-auto="1">
<div id="app">
  <main id="m">
    <!-- Contenido semántico inicial (SSR) indexable por Google y buscadores; hidratado al instante por app.js -->
    <div class="cw" style="padding-top:20px;padding-bottom:32px">
<?php if ($ssrListing):
  $lCat = SEO_CATS[(string)$ssrListing['category_id']] ?? ['slug' => 'arriendos', 'name' => 'Clasificados'];
  $lPrice = seo_fmt_cop(seo_eff_price($ssrListing), (string)$ssrListing['category_id']);
  $lMun = (string)($ssrListing['mun'] ?: 'Colombia');
  $lMunCode = (string)($ssrListing['mun_code'] ?? '');
  $lBarrio = trim((string)($ssrListing['barrio'] ?? ''));
?>
      <nav aria-label="Ruta de navegación" style="font-size:13px;margin-bottom:12px">
        <a href="<?= $e($base) ?>">Easify Go</a> ›
        <a href="<?= $e($base . 'categoria/' . $lCat['slug']) ?>"><?= $e($lCat['name']) ?></a>
        <?php if ($lMunCode !== ''): ?> › <a href="<?= $e($base . 'colombia/' . $lMunCode . '-' . seo_slug($lMun)) ?>"><?= $e($lMun) ?></a><?php endif; ?>
      </nav>
      <article>
        <h1><?= $e((string)$ssrListing['title']) ?></h1>
        <p><strong><?= $e($lPrice) ?></strong> · <?= $e($lBarrio !== '' ? "$lBarrio, $lMun" : $lMun) ?></p>
        <?php if ($ogImage !== $originSlash . 'og-image.png'): ?>
        <p><img src="<?= $e($ogImage) ?>" alt="<?= $e($ogImageAlt) ?>" style="max-width:100%;height:auto;border-radius:12px"></p>
        <?php endif; ?>
        <p><?= nl2br($e((string)$ssrListing['description'])) ?></p>
      </article>
<?php else: ?>
      <header>
        <h1><?= $e($ssrHeading) ?></h1>
        <p><?= $e($ssrIntro) ?></p>
      </header>
      <nav aria-label="Categorías de clasificados">
        <h2>Categorías principales en Easify Go</h2>
        <ul>
          <?php foreach (SEO_CATS as $c): ?>
          <li><a href="<?= $e($base . 'categoria/' . $c['slug']) ?>"><?= $e($c['h1']) ?></a></li>
          <?php endforeach; ?>
          <li><a href="<?= $e($base . 'promociones') ?>">Promociones y ofertas con descuento</a></li>
        </ul>
      </nav>
      <?php if ($ssrItems): ?>
      <section aria-label="Anuncios recientes">
        <h2>Anuncios publicados recientemente</h2>
        <ul>
          <?php foreach ($ssrItems as $it):
            $itUrl = seo_listing_url($base, $it);
            $itPrice = seo_fmt_cop(seo_eff_price($it), (string)$it['category_id']);
          ?>
          <li>
            <article>
              <h3><a href="<?= $e($itUrl) ?>"><?= $e((string)$it['title']) ?></a></h3>
              <p><strong><?= $e($itPrice) ?></strong> · <?= $e((string)($it['mun'] ?: 'Colombia')) ?> — <?= $e(seo_clean_text((string)$it['description'], 130)) ?></p>
            </article>
          </li>
          <?php endforeach; ?>
        </ul>
      </section>
      <?php endif; ?>
      <nav aria-label="Clasificados por ciudad en Colombia">
        <h2>Clasificados por ciudades de Colombia</h2>
        <ul>
          <?php foreach (SEO_TOP_CITIES as [$cCode, $cMun, $cDep]): ?>
          <li><a href="<?= $e($base . 'colombia/' . $cCode . '-' . seo_slug($cMun)) ?>">Clasificados en <?= $e($cMun === $cDep ? $cMun : "$cMun ($cDep)") ?></a></li>
          <?php endforeach; ?>
        </ul>
      </nav>
<?php endif; ?>
    </div>
  </main>
  <div id="nav"></div>
  <div id="ov"></div>
</div>
<noscript><div style="padding:16px 20px;background:#fff3cd;color:#1f2937;text-align:center;font-family:sans-serif">Activa JavaScript en tu navegador para publicar anuncios, chatear con vendedores y filtrar en tiempo real en Easify Go.</div></noscript>
<script src="<?= $e($base) ?>db.js?v=<?= $e($appVer) ?>"></script>
<script src="<?= $e($base) ?>store.js?v=<?= $e($appVer) ?>"></script>
</body>
</html>