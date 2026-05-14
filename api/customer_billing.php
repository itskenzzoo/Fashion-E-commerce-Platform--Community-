<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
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
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare(
        'SELECT id, method_type, provider, account_ref, created_at
         FROM customer_billing WHERE customer_id = :customer_id ORDER BY id DESC'
    );
    $stmt->execute(['customer_id' => $customerId]);
    echo json_encode($stmt->fetchAll());
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $methodType = trim((string) ($input['method_type'] ?? ''));
    $provider = trim((string) ($input['provider'] ?? ''));
    $accountRef = trim((string) ($input['account_ref'] ?? ''));
    if ($methodType === '' || $provider === '' || $accountRef === '') {
        http_response_code(400);
        echo json_encode(['error' => 'All billing fields are required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO customer_billing (customer_id, method_type, provider, account_ref)
         VALUES (:customer_id, :method_type, :provider, :account_ref)'
    );
    $stmt->execute([
        'customer_id' => $customerId,
        'method_type' => $methodType,
        'provider' => $provider,
        'account_ref' => $accountRef,
    ]);

    echo json_encode([
        'id' => (int) $pdo->lastInsertId(),
        'method_type' => $methodType,
        'provider' => $provider,
        'account_ref' => $accountRef,
    ]);
    exit;
}

if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'id is required']);
        exit;
    }

    $stmt = $pdo->prepare('DELETE FROM customer_billing WHERE id = :id AND customer_id = :customer_id');
    $stmt->execute(['id' => $id, 'customer_id' => $customerId]);
    echo json_encode(['success' => true]);
    exit;
}

if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $id = isset($input['id']) ? (int) $input['id'] : 0;
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'id is required']);
        exit;
    }

    $methodType = trim((string) ($input['method_type'] ?? ''));
    $provider = trim((string) ($input['provider'] ?? ''));
    $accountRef = trim((string) ($input['account_ref'] ?? ''));
    if ($methodType === '' || $provider === '' || $accountRef === '') {
        http_response_code(400);
        echo json_encode(['error' => 'All billing fields are required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'UPDATE customer_billing
         SET method_type = :method_type, provider = :provider, account_ref = :account_ref
         WHERE id = :id AND customer_id = :customer_id'
    );
    $stmt->execute([
        'method_type' => $methodType,
        'provider' => $provider,
        'account_ref' => $accountRef,
        'id' => $id,
        'customer_id' => $customerId,
    ]);

    echo json_encode([
        'id' => $id,
        'method_type' => $methodType,
        'provider' => $provider,
        'account_ref' => $accountRef,
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

