<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/customer_utils.php';
require __DIR__ . '/email_utils.php';
require_once __DIR__ . '/security.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

ensureCustomerTables($pdo);
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = trim((string) ($input['action'] ?? ''));

// Apply Rate Limiting to Auth Endpoints
checkRateLimit($pdo, 'customer_auth_' . $action);

function mergeCartItems(array $storedItems, array $guestItems): array
{
    $merged = [];
    $indexByKey = [];

    $push = static function (array $item, array &$merged, array &$indexByKey): void {
        $productId = (int) ($item['id'] ?? $item['product_id'] ?? 0);
        $size = trim((string) ($item['selectedSize'] ?? $item['size'] ?? ''));
        $color = trim((string) ($item['selectedColor'] ?? $item['color'] ?? ''));
        $quantity = max(0, (int) ($item['quantity'] ?? 0));
        if ($productId <= 0 || $size === '' || $color === '' || $quantity <= 0) {
            return;
        }
        $key = $productId . '|' . $size . '|' . $color;
        if (isset($indexByKey[$key])) {
            $idx = $indexByKey[$key];
            $merged[$idx]['quantity'] = (int) $merged[$idx]['quantity'] + $quantity;
            return;
        }
        $normalized = $item;
        $normalized['id'] = $productId;
        $normalized['selectedSize'] = $size;
        $normalized['selectedColor'] = $color;
        $normalized['quantity'] = $quantity;
        $indexByKey[$key] = count($merged);
        $merged[] = $normalized;
    };

    foreach ($storedItems as $item) {
        if (is_array($item)) {
            $push($item, $merged, $indexByKey);
        }
    }
    foreach ($guestItems as $item) {
        if (is_array($item)) {
            $push($item, $merged, $indexByKey);
        }
    }
    return $merged;
}

if ($action === 'signup') {
    $name = trim((string) ($input['name'] ?? ''));
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $password = trim((string) ($input['password'] ?? ''));

    if ($name === '' || $email === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['error' => 'name, email, and password are required']);
        exit;
    }

    $existsStmt = $pdo->prepare('SELECT id FROM customers WHERE email = :email');
    $existsStmt->execute(['email' => $email]);
    if ($existsStmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Email already exists']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO customers (name, email, password_hash, auth_token)
         VALUES (:name, :email, :password_hash, :auth_token)'
    );
    $stmt->execute([
        'name' => $name,
        'email' => $email,
        'password_hash' => password_hash($password, PASSWORD_DEFAULT),
        'auth_token' => '', // Will update after getting ID
    ]);
    $customerId = (int) $pdo->lastInsertId();

    $token = JWT::encode(['sub' => $customerId, 'role' => 'customer', 'exp' => time() + (86400 * 30)]); // 30 days
    $pdo->prepare('UPDATE customers SET auth_token = ? WHERE id = ?')->execute([$token, $customerId]);

    $welcomeBody = "
        <h2>Welcome to Every Girl's Dream!</h2>
        <p>We are absolutely thrilled to have you join our fashion community. Get ready to discover styles, build your dream closet, and shop from premium boutiques.</p>
        <p>If you have any questions or need help, just reply to this email!</p>
    ";
    sendBrandEmail($email, $name, "Welcome to Every Girl's Dream! ✨", $welcomeBody);

    echo json_encode([
        'token' => $token,
        'customer' => [
            'id' => (int) $pdo->lastInsertId(),
            'name' => $name,
            'email' => $email,
        ],
    ]);
    exit;
}

if ($action === 'signin') {
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $password = trim((string) ($input['password'] ?? ''));
    if ($email === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['error' => 'email and password are required']);
        exit;
    }

    $stmt = $pdo->prepare('SELECT id, name, email, password_hash FROM customers WHERE email = :email');
    $stmt->execute(['email' => $email]);
    $customer = $stmt->fetch();
    if (!$customer || !password_verify($password, $customer['password_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid credentials']);
        exit;
    }

    $token = JWT::encode(['sub' => $customer['id'], 'role' => 'customer', 'exp' => time() + (86400 * 30)]); // 30 days
    $update = $pdo->prepare('UPDATE customers SET auth_token = :token WHERE id = :id');
    $update->execute(['token' => $token, 'id' => (int) $customer['id']]);

    $guestCart = $input['guest_cart'] ?? [];
    if (!is_array($guestCart)) {
        $guestCart = [];
    }
    $cartStmt = $pdo->prepare('SELECT items_json FROM customer_carts WHERE customer_id = :customer_id');
    $cartStmt->execute(['customer_id' => (int) $customer['id']]);
    $cartRow = $cartStmt->fetch();
    $storedCart = [];
    if ($cartRow && !empty($cartRow['items_json'])) {
        $decoded = json_decode($cartRow['items_json'], true);
        if (is_array($decoded)) {
            $storedCart = $decoded;
        }
    }
    $mergedCart = mergeCartItems($storedCart, $guestCart);
    $saveCart = $pdo->prepare(
        'INSERT INTO customer_carts (customer_id, items_json)
         VALUES (:customer_id, :items_json)
         ON DUPLICATE KEY UPDATE items_json = VALUES(items_json)'
    );
    $saveCart->execute([
        'customer_id' => (int) $customer['id'],
        'items_json' => json_encode($mergedCart),
    ]);

    echo json_encode([
        'token' => $token,
        'customer' => [
            'id' => (int) $customer['id'],
            'name' => $customer['name'],
            'email' => $customer['email'],
        ],
        'merged_cart' => $mergedCart,
    ]);
    exit;
}

if ($action === 'forgot') {
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $newPassword = trim((string) ($input['new_password'] ?? ''));
    if ($email === '' || $newPassword === '') {
        http_response_code(400);
        echo json_encode(['error' => 'email and new_password are required']);
        exit;
    }

    $stmt = $pdo->prepare('UPDATE customers SET password_hash = :password_hash WHERE email = :email');
    $stmt->execute([
        'password_hash' => password_hash($newPassword, PASSWORD_DEFAULT),
        'email' => $email,
    ]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Account not found']);
        exit;
    }

    echo json_encode(['success' => true, 'message' => 'Password updated']);
    exit;
}

if ($action === 'signout') {
    $token = trim((string) ($input['token'] ?? ''));
    if ($token !== '') {
        $stmt = $pdo->prepare('UPDATE customers SET auth_token = NULL WHERE auth_token = :token');
        $stmt->execute(['token' => $token]);
    }
    echo json_encode(['success' => true]);
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Invalid action']);

