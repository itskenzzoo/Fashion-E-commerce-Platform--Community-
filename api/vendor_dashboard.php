<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Vendor-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';

$providedToken = $_SERVER['HTTP_X_VENDOR_TOKEN'] ?? '';
if (!$providedToken) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$vendorStmt = $pdo->prepare('SELECT * FROM vendors WHERE auth_token = :token');
$vendorStmt->execute(['token' => $providedToken]);
$vendor = $vendorStmt->fetch();

if (!$vendor) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid vendor session']);
    exit;
}
$vendorId = (int)$vendor['id'];

// Get recent sales for this vendor
$salesStmt = $pdo->prepare('
    SELECT soi.id, soi.order_id, soi.product_name, soi.size, soi.color, soi.quantity, soi.line_total, soi.vendor_earnings, soi.created_at, o.status as order_status, o.payment_method, o.checkout_details_json
    FROM sales_order_items soi
    JOIN sales_orders o ON soi.order_id = o.id
    WHERE soi.vendor_id = :vendor_id
    ORDER BY soi.created_at DESC LIMIT 50
');
$salesStmt->execute(['vendor_id' => $vendorId]);
$salesRows = $salesStmt->fetchAll();

$sales = [];
foreach ($salesRows as $sr) {
    if (!empty($sr['checkout_details_json'])) {
        $sr['customer_details'] = json_decode($sr['checkout_details_json'], true);
    } else {
        $sr['customer_details'] = null;
    }
    unset($sr['checkout_details_json']);
    $sales[] = $sr;
}

// Get payouts
$payoutsStmt = $pdo->prepare('SELECT * FROM payouts WHERE vendor_id = :vendor_id ORDER BY created_at DESC');
$payoutsStmt->execute(['vendor_id' => $vendorId]);
$payouts = $payoutsStmt->fetchAll();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([
        'vendor' => [
            'id' => $vendorId,
            'company_name' => $vendor['company_name'],
            'email' => $vendor['email'],
            'balance' => (float) $vendor['balance']
        ],
        'sales' => $sales,
        'payouts' => $payouts
    ]);
    exit; 
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $orderId = isset($input['order_id']) ? (int) $input['order_id'] : 0;
    $nextStatus = trim((string) ($input['status'] ?? ''));
    $allowed = ['Placed', 'Processing', 'Shipped', 'Delivered'];

    if ($orderId <= 0 || !in_array($nextStatus, $allowed, true)) {
        http_response_code(400);
        echo json_encode(['error' => 'Valid order_id and status are required']);
        exit;
    }

    // Verify vendor owns at least one item in this order
    $verifyStmt = $pdo->prepare('SELECT id FROM sales_order_items WHERE order_id = :order_id AND vendor_id = :vendor_id LIMIT 1');
    $verifyStmt->execute(['order_id' => $orderId, 'vendor_id' => $vendorId]);
    if (!$verifyStmt->fetch()) {
        http_response_code(403);
        echo json_encode(['error' => 'You do not have access to this order']);
        exit;
    }

    // Advance status (we don't strictly check transition index here for vendors, but keeping it simple)
    $updateStmt = $pdo->prepare('UPDATE sales_orders SET status = :status WHERE id = :id');
    $updateStmt->execute(['status' => $nextStatus, 'id' => $orderId]);
    echo json_encode(['success' => true]);
    exit;
}
