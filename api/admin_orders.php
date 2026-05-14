<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Admin-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/config.php';
require __DIR__ . '/db.php';

$providedToken = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
if ($providedToken !== $ADMIN_TOKEN) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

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

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query(
        'SELECT o.id, o.customer_id, o.total_amount, o.status, o.payment_status, o.payment_method, o.payment_reference, o.created_at, o.checkout_details_json, c.name AS customer_name, c.email AS customer_email
         FROM sales_orders o
         LEFT JOIN customers c ON c.id = o.customer_id
         ORDER BY o.id DESC'
    );
    $orders = $stmt->fetchAll();

    $itemsStmt = $pdo->prepare(
        'SELECT order_id, product_name, size, color, quantity, unit_price
         FROM sales_order_items WHERE order_id = :order_id ORDER BY id ASC'
    );

    $result = [];
    foreach ($orders as $order) {
        $orderId = (int) $order['id'];
        $itemsStmt->execute(['order_id' => $orderId]);
        $items = $itemsStmt->fetchAll();
        $result[] = [
            'id' => $orderId,
            'customer_id' => isset($order['customer_id']) ? (int) $order['customer_id'] : null,
            'customer_name' => $order['customer_name'] ?? 'Guest',
            'customer_email' => $order['customer_email'] ?? null,
            'total_amount' => (int) $order['total_amount'],
            'status' => $order['status'] ?? 'Placed',
            'payment_status' => $order['payment_status'] ?? 'Pending',
            'payment_method' => $order['payment_method'] ?? null,
            'payment_reference' => $order['payment_reference'] ?? null,
            'shipping_details' => !empty($order['checkout_details_json']) ? json_decode($order['checkout_details_json'], true) : null,
            'created_at' => $order['created_at'],
            'items' => array_map(static function ($item) {
                return [
                    'product_name' => $item['product_name'],
                    'size' => $item['size'],
                    'color' => $item['color'],
                    'quantity' => (int) $item['quantity'],
                    'unit_price' => (int) $item['unit_price'],
                ];
            }, $items),
        ];
    }

    echo json_encode($result);
    exit;
}

if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $id = isset($input['id']) ? (int) $input['id'] : 0;
    $nextStatus = trim((string) ($input['status'] ?? ''));
    $allowed = ['Placed', 'Processing', 'Shipped', 'Delivered'];

    if ($id <= 0 || !in_array($nextStatus, $allowed, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Valid id and status are required']);
        exit;
    }

    $currentStmt = $pdo->prepare('SELECT status FROM sales_orders WHERE id = :id');
    $currentStmt->execute(['id' => $id]);
    $row = $currentStmt->fetch();
    if (!$row) {
        http_response_code(404);
        echo json_encode(['error' => 'Order not found']);
        exit;
    }

    $currentStatus = $row['status'] ?? 'Placed';
    $currentIndex = array_search($currentStatus, $allowed, true);
    $nextIndex = array_search($nextStatus, $allowed, true);
    if ($currentIndex === false || $nextIndex === false || $nextIndex < $currentIndex) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid status transition']);
        exit;
    }

    $update = $pdo->prepare('UPDATE sales_orders SET status = :status WHERE id = :id');
    $update->execute(['status' => $nextStatus, 'id' => $id]);
    echo json_encode(['success' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

