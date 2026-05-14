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
        'SELECT id, full_name, phone, line1, city, country, created_at
         FROM customer_addresses WHERE customer_id = :customer_id ORDER BY id DESC'
    );
    $stmt->execute(['customer_id' => $customerId]);
    echo json_encode($stmt->fetchAll());
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $fullName = trim((string) ($input['full_name'] ?? ''));
    $phone = trim((string) ($input['phone'] ?? ''));
    $line1 = trim((string) ($input['line1'] ?? ''));
    $city = trim((string) ($input['city'] ?? ''));
    $country = trim((string) ($input['country'] ?? ''));

    if ($fullName === '' || $phone === '' || $line1 === '' || $city === '' || $country === '') {
        http_response_code(400);
        echo json_encode(['error' => 'All address fields are required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO customer_addresses (customer_id, full_name, phone, line1, city, country)
         VALUES (:customer_id, :full_name, :phone, :line1, :city, :country)'
    );
    $stmt->execute([
        'customer_id' => $customerId,
        'full_name' => $fullName,
        'phone' => $phone,
        'line1' => $line1,
        'city' => $city,
        'country' => $country,
    ]);

    echo json_encode([
        'id' => (int) $pdo->lastInsertId(),
        'full_name' => $fullName,
        'phone' => $phone,
        'line1' => $line1,
        'city' => $city,
        'country' => $country,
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

    $stmt = $pdo->prepare('DELETE FROM customer_addresses WHERE id = :id AND customer_id = :customer_id');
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

    $fullName = trim((string) ($input['full_name'] ?? ''));
    $phone = trim((string) ($input['phone'] ?? ''));
    $line1 = trim((string) ($input['line1'] ?? ''));
    $city = trim((string) ($input['city'] ?? ''));
    $country = trim((string) ($input['country'] ?? ''));

    if ($fullName === '' || $phone === '' || $line1 === '' || $city === '' || $country === '') {
        http_response_code(400);
        echo json_encode(['error' => 'All address fields are required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'UPDATE customer_addresses
         SET full_name = :full_name, phone = :phone, line1 = :line1, city = :city, country = :country
         WHERE id = :id AND customer_id = :customer_id'
    );
    $stmt->execute([
        'full_name' => $fullName,
        'phone' => $phone,
        'line1' => $line1,
        'city' => $city,
        'country' => $country,
        'id' => $id,
        'customer_id' => $customerId,
    ]);

    echo json_encode([
        'id' => $id,
        'full_name' => $fullName,
        'phone' => $phone,
        'line1' => $line1,
        'city' => $city,
        'country' => $country,
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

