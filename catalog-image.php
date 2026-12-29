<?php
declare(strict_types=1);

// Bundles contain STORE entries (no compression). Read only an indexed byte range
// from a local file, without extracting anything into the web root.
function stopImage(int $status): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    exit;
}
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'HEAD'], true)) {
    header('Allow: GET, HEAD');
    stopImage(405);
}
$path = rawurldecode(explode('?', $_SERVER['REQUEST_URI'] ?? '', 2)[0]);
if (!preg_match('~^/(catalog-photos|collections|furniture|idillio|info|product-photos|seating)/([a-zA-Z0-9._/-]+\.(webp|avif|jpg))$~D', $path, $parts)) {
    stopImage(404);
}
[, $group, $name, $format] = $parts;
$root = __DIR__ . '/assets-bundles/';
$index = require $root . $group . '.php';
if (!isset($index[$name])) {
    stopImage(404);
}
[$bundle, $offset, $length, $id] = $index[$name];
$handle = @fopen($root . $bundle, 'rb');
if (!$handle || fseek($handle, $offset) !== 0 || fstat($handle)['size'] < $offset + $length) {
    stopImage(503);
}
$etag = '"' . $id . '"';
header('Cache-Control: public, max-age=3600, stale-while-revalidate=86400');
header('ETag: ' . $etag);
if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
    http_response_code(304);
    exit;
}
header('X-Content-Type-Options: nosniff');
header('Content-Type: image/' . ($format === 'jpg' ? 'jpeg' : $format));
header('Content-Length: ' . $length);
if ($method === 'GET') {
    $out = fopen('php://output', 'wb');
    stream_copy_to_stream($handle, $out, $length);
}
fclose($handle);
