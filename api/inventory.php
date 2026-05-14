<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/inventory_utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$productId = isset($_GET['product_id']) ? (int) $_GET['product_id'] : 0;
if ($productId <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'product_id is required']);
    exit;
}

ensureInventoryTable($pdo);
$stockBySize = getInventoryByProduct($pdo, $productId);
$totalStock = getTotalStock($stockBySize);

echo json_encode([
    'product_id' => $productId,
    'stock_by_size' => $stockBySize,
    'total_stock' => $totalStock,
    'is_sold_out' => $totalStock <= 0,
]);

