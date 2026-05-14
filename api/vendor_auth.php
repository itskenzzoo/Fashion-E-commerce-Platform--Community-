<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require_once __DIR__ . '/security.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = trim((string) ($input['action'] ?? ''));

checkRateLimit($pdo, 'vendor_auth_' . $action);

if ($action === 'signup') {
    $companyName = trim((string) ($input['company_name'] ?? ''));
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $password = trim((string) ($input['password'] ?? ''));

    if ($companyName === '' || $email === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Company name, email, and password are required']);
        exit;
    }

    $existsStmt = $pdo->prepare('SELECT id FROM vendors WHERE email = :email');
    $existsStmt->execute(['email' => $email]);
    if ($existsStmt->fetch()) {
        http_response_code(409);
        echo json_encode(['error' => 'Email already exists']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO vendors (company_name, email, password_hash, auth_token)
         VALUES (:company_name, :email, :password_hash, :auth_token)'
    );
    $stmt->execute([
        'company_name' => $companyName,
        'email' => $email,
        'password_hash' => password_hash($password, PASSWORD_DEFAULT),
        'auth_token' => '',
    ]);
    $vendorId = (int) $pdo->lastInsertId();

    $token = JWT::encode(['sub' => $vendorId, 'role' => 'vendor', 'exp' => time() + (86400 * 30)]);
    $pdo->prepare('UPDATE vendors SET auth_token = ? WHERE id = ?')->execute([$token, $vendorId]);

    echo json_encode([
        'token' => $token,
        'vendor' => [
            'id' => (int) $pdo->lastInsertId(),
            'company_name' => $companyName,
            'email' => $email,
            'balance' => 0.00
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

    $stmt = $pdo->prepare('SELECT id, company_name, email, password_hash, balance FROM vendors WHERE email = :email');
    $stmt->execute(['email' => $email]);
    $vendor = $stmt->fetch();
    if (!$vendor || !password_verify($password, $vendor['password_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid credentials']);
        exit;
    }

    $token = JWT::encode(['sub' => $vendor['id'], 'role' => 'vendor', 'exp' => time() + (86400 * 30)]);
    $update = $pdo->prepare('UPDATE vendors SET auth_token = :token WHERE id = :id');
    $update->execute(['token' => $token, 'id' => (int) $vendor['id']]);

    echo json_encode([
        'token' => $token,
        'vendor' => [
            'id' => (int) $vendor['id'],
            'company_name' => $vendor['company_name'],
            'email' => $vendor['email'],
            'balance' => (float) $vendor['balance']
        ]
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

    $stmt = $pdo->prepare('UPDATE vendors SET password_hash = :password_hash WHERE email = :email');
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
        $stmt = $pdo->prepare('UPDATE vendors SET auth_token = NULL WHERE auth_token = :token');
        $stmt->execute(['token' => $token]);
    }
    echo json_encode(['success' => true]);
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Invalid action']);
