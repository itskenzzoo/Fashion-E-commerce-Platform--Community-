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
$token = trim((string) ($_SERVER['HTTP_X_CUSTOMER_TOKEN'] ?? ''));
$customer = getCustomerByToken($pdo, $token);
if (!$customer) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([
        'id' => (int) $customer['id'],
        'name' => $customer['name'],
        'email' => $customer['email'],
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $name = trim((string) ($input['name'] ?? $customer['name']));
    $email = strtolower(trim((string) ($input['email'] ?? $customer['email'])));
    if ($name === '' || $email === '') {
        http_response_code(400);
        echo json_encode(['error' => 'name and email are required']);
        exit;
    }

    $stmt = $pdo->prepare('UPDATE customers SET name = :name, email = :email WHERE id = :id');
    $stmt->execute([
        'name' => $name,
        'email' => $email,
        'id' => (int) $customer['id'],
    ]);

    echo json_encode([
        'id' => (int) $customer['id'],
        'name' => $name,
        'email' => $email,
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

