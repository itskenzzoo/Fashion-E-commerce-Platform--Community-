<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: X-Customer-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/customer_utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

ensureCustomerTables($pdo);
$customer = getCustomerByToken($pdo, trim((string) ($_SERVER['HTTP_X_CUSTOMER_TOKEN'] ?? '')));
if (!$customer) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}
$customerId = (int) $customer['id'];

$pdo->exec(
    'CREATE TABLE IF NOT EXISTS sales_orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NULL,
        status VARCHAR(30) NOT NULL DEFAULT "Placed",
        payment_status VARCHAR(20) NOT NULL DEFAULT "Pending",
        payment_method VARCHAR(30) NULL,
        payment_reference VARCHAR(80) NULL,
        total_amount INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        KEY idx_sales_orders_customer_id (customer_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
);
try {
    $pdo->exec('ALTER TABLE sales_orders ADD COLUMN customer_id INT NULL');
} catch (Throwable $e) {
}
try {
    $pdo->exec('ALTER TABLE sales_orders ADD COLUMN status VARCHAR(30) NOT NULL DEFAULT "Placed"');
} catch (Throwable $e) {
}
try {
    $pdo->exec('ALTER TABLE sales_orders ADD COLUMN payment_status VARCHAR(20) NOT NULL DEFAULT "Pending"');
} catch (Throwable $e) {
}
try {
    $pdo->exec('ALTER TABLE sales_orders ADD COLUMN payment_method VARCHAR(30) NULL');
} catch (Throwable $e) {
}
try {
    $pdo->exec('ALTER TABLE sales_orders ADD COLUMN payment_reference VARCHAR(80) NULL');
} catch (Throwable $e) {
}

$pdo->exec(
    'CREATE TABLE IF NOT EXISTS sales_order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NULL,
        product_name VARCHAR(255) NOT NULL,
        size VARCHAR(20) NOT NULL,
        color VARCHAR(50) NOT NULL,
        unit_price INT NOT NULL,
        quantity INT NOT NULL,
        line_total INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        KEY idx_order_items_order_id (order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
);

$ordersStmt = $pdo->prepare(
    'SELECT id, total_amount, status, payment_status, payment_method, payment_reference, created_at
     FROM sales_orders
     WHERE customer_id = :customer_id
     ORDER BY id DESC'
);
$ordersStmt->execute(['customer_id' => $customerId]);
$orders = $ordersStmt->fetchAll();

$itemsStmt = $pdo->prepare(
    'SELECT order_id, product_id, product_name, size, color, quantity, unit_price
     FROM sales_order_items
     WHERE order_id = :order_id
     ORDER BY id ASC'
);

$result = [];
foreach ($orders as $order) {
    $orderId = (int) $order['id'];
    $itemsStmt->execute(['order_id' => $orderId]);
    $items = $itemsStmt->fetchAll();
    $result[] = [
        'id' => (string) $orderId,
        'createdAt' => $order['created_at'],
        'total' => (int) $order['total_amount'],
        'status' => $order['status'] ?: 'Placed',
        'paymentStatus' => $order['payment_status'] ?: 'Pending',
        'paymentMethod' => $order['payment_method'] ?: null,
        'paymentReference' => $order['payment_reference'] ?: null,
        'items' => array_map(static function ($item) {
            return [
                'productId' => (int) ($item['product_id'] ?? 0),
                'name' => $item['product_name'],
                'size' => $item['size'],
                'color' => $item['color'],
                'quantity' => (int) $item['quantity'],
                'unitPrice' => (int) $item['unit_price'],
            ];
        }, $items),
    ];
}

echo json_encode($result);

