<?php
header('Content-Type: application/json');
// Allow CORS during development; you can lock this down later
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/inventory_utils.php';

function proxiedImageUrl(string $url): string
{
    $trimmed = trim($url);
    if ($trimmed === '') {
        return $trimmed;
    }

    $host = strtolower(parse_url($trimmed, PHP_URL_HOST) ?? '');
    $needsProxy = str_contains($host, 'pin.it') || str_contains($host, 'pinterest.');

    if (!$needsProxy) {
        return $trimmed;
    }

    $basePath = '/Fashion%20E-commerce%20Platform%20(Community)/api/image_proxy.php?url=';
    return 'http://localhost' . $basePath . rawurlencode($trimmed);
}

try {
    ensureInventoryTable($pdo);

    $stmt = $pdo->query(
         'SELECT p.id, p.name, p.price, p.category, p.image, p.image_2, p.image_3, p.description, p.is_featured, p.badge, p.vendor_id, p.sizes, p.colors, v.company_name as vendor_name
         FROM products p
         LEFT JOIN vendors v ON p.vendor_id = v.id'
    );
    $rows = $stmt->fetchAll();

    // Map DB rows into the full Product shape expected by the React app
    $products = [];
    foreach ($rows as $row) {
        $image1 = proxiedImageUrl((string) ($row['image'] ?? ''));
        $image2 = proxiedImageUrl((string) ($row['image_2'] ?? ''));
        $image3 = proxiedImageUrl((string) ($row['image_3'] ?? ''));

        $galleryImages = array_values(array_filter([$image1, $image2, $image3]));
        $productId = (int) $row['id'];
        $stockBySize = getInventoryByProduct($pdo, $productId);
        $totalStock = getTotalStock($stockBySize);

        $dbSizes = null;
        if (isset($row['sizes']) && trim($row['sizes']) !== '') {
            $dbSizes = json_decode($row['sizes'], true);
        }
        $dbColors = null;
        if (isset($row['colors']) && trim($row['colors']) !== '') {
            $dbColors = json_decode($row['colors'], true);
        }

        $products[] = [
            'id' => $productId,
            'name' => $row['name'],
            'price' => (int) $row['price'],
            'category' => $row['category'],
            'image' => $image1,
            'images' => $galleryImages !== [] ? $galleryImages : [$image1],
            'description' => $row['description'],
            'is_featured' => isset($row['is_featured']) ? (bool) $row['is_featured'] : false,
            'badge' => $row['badge'] ?? null,
            'vendor_name' => $row['vendor_name'] ?? 'Platform Direct',
            'stock_by_size' => $stockBySize,
            'total_stock' => $totalStock,
            'is_sold_out' => $totalStock <= 0,
            'sizes' => (is_array($dbSizes) && !empty($dbSizes)) ? $dbSizes : ['XS', 'S', 'M', 'L', 'XL'],
            'colors' => (is_array($dbColors) && !empty($dbColors)) ? $dbColors : ['Black', 'White'],
            'rating' => 4.5,
            'reviews' => 0,
        ];
    }

    echo json_encode($products);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to load products']);
}

