<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Customer-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/customer_utils.php';
require __DIR__ . '/inventory_utils.php';

ensureCustomerTables($pdo);
ensureInventoryTable($pdo);
$customer = getCustomerByToken($pdo, trim((string) ($_SERVER['HTTP_X_CUSTOMER_TOKEN'] ?? '')));
if (!$customer) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}
$customerId = (int) $customer['id'];

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $productIds = $input['product_ids'] ?? [];
    if (!is_array($productIds)) {
        http_response_code(400);
        echo json_encode(['error' => 'product_ids must be an array']);
        exit;
    }

    $pdo->beginTransaction();
    try {
        $delStmt = $pdo->prepare('DELETE FROM customer_wishlist WHERE customer_id = :customer_id');
        $delStmt->execute(['customer_id' => $customerId]);

        $insertStmt = $pdo->prepare(
            'INSERT INTO customer_wishlist (customer_id, product_id) VALUES (:customer_id, :product_id)'
        );
        foreach ($productIds as $productId) {
            $id = (int) $productId;
            if ($id > 0) {
                $insertStmt->execute(['customer_id' => $customerId, 'product_id' => $id]);
            }
        }
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(400);
        echo json_encode(['error' => 'Failed to save wishlist']);
        exit;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $stmt = $pdo->prepare(
        'SELECT p.id, p.name, p.price, p.category, p.image, p.description
         FROM customer_wishlist w
         JOIN products p ON p.id = w.product_id
         WHERE w.customer_id = :customer_id
         ORDER BY w.created_at DESC'
    );
    $stmt->execute(['customer_id' => $customerId]);
    $rows = $stmt->fetchAll();

    $products = [];
    foreach ($rows as $row) {
        $productId = (int) $row['id'];
        $stockBySize = getInventoryByProduct($pdo, $productId);
        $totalStock = getTotalStock($stockBySize);
        $products[] = [
            'id' => $productId,
            'name' => $row['name'],
            'price' => (int) $row['price'],
            'category' => $row['category'],
            'image' => $row['image'],
            'images' => [$row['image']],
            'description' => $row['description'],
            'sizes' => ['XS', 'S', 'M', 'L', 'XL'],
            'colors' => ['Black', 'White'],
            'rating' => 4.5,
            'reviews' => 0,
            'stock_by_size' => $stockBySize,
            'total_stock' => $totalStock,
            'is_sold_out' => $totalStock <= 0,
        ];
    }

    echo json_encode($products);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

