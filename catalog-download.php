<?php
declare(strict_types=1);

// WMS applies a 30-day policy to static PDFs. Serve only the two public catalogues.
$file = $_GET['file'] ?? '';
if (!in_array($file, ['KLER-Wohnwelten.pdf', 'KLER-Svet-byvania.pdf'], true)
    || !in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)
    || !is_readable(__DIR__ . '/' . $file)) {
    http_response_code(404);
    header('Cache-Control: no-store');
    exit;
}
header('Cache-Control: public, max-age=3600, must-revalidate');
header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="' . $file . '"');
header('X-Content-Type-Options: nosniff');
header('Content-Length: ' . filesize(__DIR__ . '/' . $file));
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    readfile(__DIR__ . '/' . $file);
}
