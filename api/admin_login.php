<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/config.php';
require __DIR__ . '/db.php';
require_once __DIR__ . '/security.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

checkRateLimit($pdo, 'admin_login', 5, 15); // Stricter limit for admin

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$password = $input['password'] ?? '';

if ($password !== $ADMIN_PASSWORD) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid password']);
    exit;
}

echo json_encode(['token' => $ADMIN_TOKEN]);

