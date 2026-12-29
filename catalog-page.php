<?php
declare(strict_types=1);

// Only these two templates can be served. Never use a request path for file I/O.
$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
// Preserve old catalogue deep links without forwarding their parameters to another site.
$query = $_SERVER['QUERY_STRING'] ?? '';
$target = match ($path) {
    '/' => array_intersect(['q', 'shop', 'category', 'room', 'product', 'wishlist', 'cart', 'page'], array_keys($_GET))
        ? '/de/' : 'https://kler.eu/cz/',
    '/index.html', '/de' => '/de/',
    '/slovensky', '/slovensky/', '/slovensky.html', '/sk' => '/sk/',
    default => null,
};
if ($target !== null && in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    header('Cache-Control: no-store');
    header('Location: ' . $target . ($target[0] === '/' && $query !== '' ? '?' . $query : ''), true, 302);
    exit;
}
$template = match ($path) {
    '/de/' => 'index.html',
    '/sk/' => 'slovensky.html',
    default => null,
};
if (!$template || !in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    http_response_code(404);
    header('Cache-Control: no-store');
    exit;
}

// VEDOS checks out a new directory for each release. Include file metadata
// for in-place updates as well, without reading hundreds of MB of video/ZIPs.
$revision = hash_init('sha256');
hash_update($revision, __DIR__);
foreach (['*', '*/*'] as $pattern) {
    foreach (glob(__DIR__ . '/' . $pattern) as $file) {
        if (!is_file($file) || str_ends_with($file, '.md')) {
            continue;
        }
        $stat = stat($file);
        hash_update($revision, $file . ':' . $stat['ino'] . ':' . $stat['mtime'] . ':' . $stat['size']);
    }
}
$version = substr(hash_final($revision), 0, 16);

header('Content-Type: text/html; charset=UTF-8');
$preview = preg_match('/^test\.kler-praha\.cz(:\d+)?$/iD', $_SERVER['HTTP_HOST'] ?? '');
header('Cache-Control: ' . ($preview ? 'no-cache, must-revalidate' : 'public, max-age=300, must-revalidate'));

// Only local asset attributes, leaving navigation and external URLs untouched.
echo preg_replace_callback(
    '~\b(src|srcset|href|poster|data-mobile-poster)="([a-zA-Z0-9_/-][a-zA-Z0-9_./-]*\.(?:js|css|svg|webp|avif|jpe?g|png|mp4|webm|pdf))"~i',
    static function (array $match) use ($version): string {
        [, $attribute, $url] = $match;
        // Static PDF responses on WMS override the configured one-hour lifetime.
        if (str_ends_with($url, '.pdf')) {
            return $attribute . '="/catalog-download.php?file=' . $url . '&amp;v=' . $version . '"';
        }
        // A versioned directory also versions relative font URLs in CSS.
        if (in_array($url, ['fonts.css', 'navigation.css'], true)) {
            return $attribute . '="/_styles/' . $version . '/' . $url . '"';
        }
        return $attribute . '="/' . ltrim($url, '/') . '?v=' . $version . '"';
    },
    file_get_contents(__DIR__ . '/templates/' . $template)
);
