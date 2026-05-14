<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/inventory_utils.php';
require __DIR__ . '/customer_utils.php';
require __DIR__ . '/email_utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$items = $input['items'] ?? [];
$customerToken = trim((string) ($input['customer_token'] ?? ''));
$checkoutDetails = $input['checkout_details'] ?? [];
$payment = $input['payment'] ?? [];

if (!is_array($items) || count($items) === 0) {
    http_response_code(400);
    echo json_encode(['error' => 'No items to purchase']);
    exit;
}

if (!$customerToken) {
    http_response_code(401);
    echo json_encode(['error' => 'Customer sign-in is required for checkout']);
    exit;
}

ensureInventoryTable($pdo);
ensureCustomerTables($pdo);
$customer = getCustomerByToken($pdo, $customerToken);
$customerId = $customer ? (int) $customer['id'] : null;
if (!$customerId) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid customer session']);
    exit;
}

$pdo->exec(
    'CREATE TABLE IF NOT EXISTS sales_orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NULL,
        status VARCHAR(30) NOT NULL DEFAULT "Placed",
        checkout_details_json LONGTEXT NULL,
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
    $pdo->exec('ALTER TABLE sales_orders ADD COLUMN checkout_details_json LONGTEXT NULL');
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

$paymentMethod = trim((string) ($payment['method'] ?? ''));
if (!in_array($paymentMethod, ['M-Pesa', 'Bank', 'Pay on Delivery'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid payment method']);
    exit;
}

$mpesaReference = trim((string) ($payment['mpesa_reference'] ?? ''));
$bankReference = trim((string) ($payment['bank_reference'] ?? ''));

if ($paymentMethod === 'M-Pesa' && $mpesaReference === '') {
    http_response_code(400);
    echo json_encode(['error' => 'M-Pesa transaction code is required']);
    exit;
}
if ($paymentMethod === 'Bank' && $bankReference === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Bank transfer reference is required']);
    exit;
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
        KEY idx_order_items_order_id (order_id),
        CONSTRAINT fk_sales_order_items_order
            FOREIGN KEY (order_id) REFERENCES sales_orders(id)
            ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
);

try {
    $pdo->beginTransaction();

    $totalAmount = 0;
    $vendorUpdates = [];
    $itemVendorDetails = [];

    foreach ($items as $index => $item) {
        $productId = (int) ($item['product_id'] ?? 0);
        $size = trim((string) ($item['size'] ?? ''));
        $quantity = (int) ($item['quantity'] ?? 0);
        $unitPrice = (int) ($item['unit_price'] ?? 0);

        if ($productId <= 0 || $size === '' || $quantity <= 0 || $unitPrice <= 0) {
            throw new RuntimeException('Invalid purchase payload');
        }

        $stockStmt = $pdo->prepare(
            'SELECT stock FROM product_inventory WHERE product_id = :product_id AND size = :size FOR UPDATE'
        );
        $stockStmt->execute([
            'product_id' => $productId,
            'size' => $size,
        ]);
        $stockRow = $stockStmt->fetch();
        $currentStock = $stockRow ? (int) $stockRow['stock'] : 0;

        if ($currentStock < $quantity) {
            throw new RuntimeException("Not enough stock for size {$size}");
        }

        $updateStmt = $pdo->prepare(
            'UPDATE product_inventory
             SET stock = stock - :quantity
             WHERE product_id = :product_id AND size = :size'
        );
        $updateStmt->execute([
            'quantity' => $quantity,
            'product_id' => $productId,
            'size' => $size,
        ]);

        $productStmt = $pdo->prepare('SELECT vendor_id FROM products WHERE id = :id');
        $productStmt->execute(['id' => $productId]);
        $productRow = $productStmt->fetch();
        $vendorId = $productRow ? $productRow['vendor_id'] : null;
        
        $lineTotal = $unitPrice * $quantity;
        $totalAmount += $lineTotal;
        $vendorEarnings = 0;

        if ($vendorId) {
            $vendorEarnings = $lineTotal * 0.90; // 90% goes to vendor, 10% platform commission
            if (!isset($vendorUpdates[$vendorId])) {
                $vendorUpdates[$vendorId] = 0;
            }
            $vendorUpdates[$vendorId] += $vendorEarnings;
        }

        $itemVendorDetails[$index] = [
            'vendor_id' => $vendorId,
            'vendor_earnings' => $vendorEarnings
        ];
    }

    if ($paymentMethod === 'Pay on Delivery') {
        $paymentReference = 'POD-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 8));
        $paymentStatus = 'Pay on Delivery';
    } else if ($paymentMethod === 'M-Pesa') {
        $paymentReference = $mpesaReference;
        $paymentStatus = 'Pending Verification';
    } else {
        $paymentReference = $bankReference;
        $paymentStatus = 'Pending Verification';
    }

    $orderStmt = $pdo->prepare(
        'INSERT INTO sales_orders
         (customer_id, status, checkout_details_json, payment_status, payment_method, payment_reference, total_amount)
         VALUES
         (:customer_id, :status, :checkout_details_json, :payment_status, :payment_method, :payment_reference, :total_amount)'
    );
    $orderStmt->execute([
        'customer_id' => $customerId,
        'status' => 'Processing',
        'checkout_details_json' => is_array($checkoutDetails) ? json_encode($checkoutDetails) : null,
        'payment_status' => $paymentStatus,
        'payment_method' => $paymentMethod,
        'payment_reference' => $paymentReference,
        'total_amount' => $totalAmount,
    ]);
    $orderId = (int) $pdo->lastInsertId();

    $itemStmt = $pdo->prepare(
        'INSERT INTO sales_order_items
         (order_id, product_id, product_name, size, color, unit_price, quantity, line_total, vendor_id, vendor_earnings)
         VALUES
         (:order_id, :product_id, :product_name, :size, :color, :unit_price, :quantity, :line_total, :vendor_id, :vendor_earnings)'
    );

    foreach ($items as $index => $item) {
        $quantity = (int) $item['quantity'];
        $unitPrice = (int) $item['unit_price'];
        $itemStmt->execute([
            'order_id' => $orderId,
            'product_id' => (int) $item['product_id'],
            'product_name' => trim((string) ($item['product_name'] ?? 'Unknown Product')),
            'size' => trim((string) ($item['size'] ?? '')),
            'color' => trim((string) ($item['color'] ?? '')),
            'unit_price' => $unitPrice,
            'quantity' => $quantity,
            'line_total' => $unitPrice * $quantity,
            'vendor_id' => $itemVendorDetails[$index]['vendor_id'],
            'vendor_earnings' => $itemVendorDetails[$index]['vendor_earnings']
        ]);
    }

    if (!empty($vendorUpdates)) {
        $vendorUpdateStmt = $pdo->prepare('UPDATE vendors SET balance = balance + :earnings WHERE id = :vendor_id');
        foreach ($vendorUpdates as $vId => $earnings) {
            $vendorUpdateStmt->execute([
                'earnings' => $earnings,
                'vendor_id' => $vId
            ]);
        }
    }

    $pdo->commit();

    // Send Order Confirmation Email
    $customerName = trim((string) ($checkoutDetails['fullName'] ?? $customer['name']));
    $customerEmail = trim((string) ($checkoutDetails['email'] ?? $customer['email']));

    $orderRows = "";
    foreach ($items as $item) {
        $orderRows .= "<tr>
            <td>" . htmlspecialchars($item['product_name'] ?? 'Unknown') . "</td>
            <td>" . htmlspecialchars($item['size'] ?? '') . "</td>
            <td>" . htmlspecialchars($item['color'] ?? '') . "</td>
            <td>" . (int)$item['quantity'] . "</td>
            <td>$" . number_format($item['unit_price'], 2) . "</td>
            <td>$" . number_format($item['unit_price'] * $item['quantity'], 2) . "</td>
        </tr>";
    }

    $emailMessage = "";
    if ($paymentMethod === 'Pay on Delivery') {
        $emailMessage = "<p>Thank you for your order! It is now processing. Please have KES " . number_format($totalAmount, 2) . " ready to pay our delivery agent upon arrival.</p>";
    } else {
        $emailMessage = "<p>Thank you for your order! We have received your payment reference (<strong>$paymentReference</strong>). We are currently verifying the transaction and will notify you once your order has shipped.</p>";
    }

    $emailBody = "
        <h2>Order Confirmation (#$orderId)</h2>
        $emailMessage
        <table class='table'>
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Size</th>
                    <th>Color</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                $orderRows
            </tbody>
            <tfoot>
                <tr>
                    <td colspan='5' style='text-align:right;font-weight:bold;'>Grand Total:</td>
                    <td style='font-weight:bold;'>KES " . number_format($totalAmount, 2) . "</td>
                </tr>
            </tfoot>
        </table>
    ";

    if (!empty($customerEmail)) {
        sendBrandEmail($customerEmail, $customerName, "Order Confirmation (#$orderId) - Every Girl's Dream", $emailBody);
    }
    echo json_encode([
        'success' => true,
        'order_id' => $orderId,
        'payment_status' => $paymentStatus,
        'payment_reference' => $paymentReference,
        'message' => 'Order received.',
    ]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}

