<?php
// Proxies remote images (including pin.it / pinterest page URLs) to a direct image response.
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$sourceUrl = trim($_GET['url'] ?? '');
if ($sourceUrl === '' || !filter_var($sourceUrl, FILTER_VALIDATE_URL)) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Missing or invalid url']);
    exit;
}

if (!function_exists('curl_init')) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'cURL extension is required']);
    exit;
}

function fetchRemote(string $url): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 8,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_USERAGENT => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        CURLOPT_HTTPHEADER => [
            'Accept: image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
            'Accept-Language: en-US,en;q=0.9',
        ],
    ]);

    $body = curl_exec($ch);
    $contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE) ?: '';
    $effectiveUrl = curl_getinfo($ch, CURLINFO_EFFECTIVE_URL) ?: $url;
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    return [
        'body' => $body === false ? '' : $body,
        'content_type' => strtolower(trim(explode(';', $contentType)[0])),
        'effective_url' => $effectiveUrl,
        'status' => $status,
        'error' => $error,
    ];
}

function extractOgImage(string $html): ?string
{
    if ($html === '') {
        return null;
    }

    if (preg_match('/<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']/i', $html, $m)) {
        return html_entity_decode($m[1], ENT_QUOTES);
    }
    if (preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']/i', $html, $m)) {
        return html_entity_decode($m[1], ENT_QUOTES);
    }

    return null;
}

$firstFetch = fetchRemote($sourceUrl);

if ($firstFetch['status'] < 200 || $firstFetch['status'] >= 400 || $firstFetch['body'] === '') {
    http_response_code(502);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Failed to fetch source image']);
    exit;
}

if (str_starts_with($firstFetch['content_type'], 'image/')) {
    header('Content-Type: ' . $firstFetch['content_type']);
    header('Cache-Control: public, max-age=86400');
    echo $firstFetch['body'];
    exit;
}

// Handle pin.it / pinterest page URLs by extracting og:image.
if (str_starts_with($firstFetch['content_type'], 'text/html')) {
    $ogImage = extractOgImage($firstFetch['body']);
    if ($ogImage && filter_var($ogImage, FILTER_VALIDATE_URL)) {
        $imageFetch = fetchRemote($ogImage);
        if (
            $imageFetch['status'] >= 200 &&
            $imageFetch['status'] < 400 &&
            $imageFetch['body'] !== '' &&
            str_starts_with($imageFetch['content_type'], 'image/')
        ) {
            header('Content-Type: ' . $imageFetch['content_type']);
            header('Cache-Control: public, max-age=86400');
            echo $imageFetch['body'];
            exit;
        }
    }
}

http_response_code(502);
header('Content-Type: application/json');
echo json_encode(['error' => 'Could not resolve an image from provided URL']);
