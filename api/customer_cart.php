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

ensureCustomerTables($pdo);
$customer = getCustomerByToken($pdo, trim((string) ($_SERVER['HTTP_X_CUSTOMER_TOKEN'] ?? '')));
if (!$customer) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}
$customerId = (int) $customer['id'];

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $items = $input['items'] ?? [];
    if (!is_array($items)) {
        http_response_code(400);
        echo json_encode(['error' => 'items must be an array']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO customer_carts (customer_id, items_json)
         VALUES (:customer_id, :items_json)
         ON DUPLICATE KEY UPDATE items_json = VALUES(items_json)'
    );
    $stmt->execute([
        'customer_id' => $customerId,
        'items_json' => json_encode($items),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $stmt = $pdo->prepare('SELECT items_json FROM customer_carts WHERE customer_id = :customer_id');
    $stmt->execute(['customer_id' => $customerId]);
    $row = $stmt->fetch();
    $items = [];
    if ($row && !empty($row['items_json'])) {
        $decoded = json_decode($row['items_json'], true);
        if (is_array($decoded)) {
            $items = $decoded;
        }
    }
    echo json_encode(['items' => $items]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

