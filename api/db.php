<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-Customer-Token, X-Vendor-Token, X-Admin-Token');

$dbHost = 'sql305.infinityfree.com';
$dbName = 'if0_41596130_fashionstore';
$dbUser = 'if0_41596130';
$dbPass = 'sf8p0mLiVuVTXJ';

try {
    $dsn = "mysql:host=$dbHost;dbname=$dbName;charset=utf8mb4";
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    // Auto-migrate new columns silently
    try { $pdo->exec("ALTER TABLE products ADD COLUMN colors JSON DEFAULT NULL;"); } catch (\Throwable $t) {}
    try { $pdo->exec("ALTER TABLE products ADD COLUMN sizes JSON DEFAULT NULL;"); } catch (\Throwable $t) {}
    try { $pdo->exec("ALTER TABLE products ADD COLUMN image_2 VARCHAR(255) DEFAULT NULL;"); } catch (\Throwable $t) {}
    try { $pdo->exec("ALTER TABLE products ADD COLUMN image_3 VARCHAR(255) DEFAULT NULL;"); } catch (\Throwable $t) {}
    
    // Fix auth_token truncation bug (JWTs are longer than 80 chars)
    try { $pdo->exec("ALTER TABLE customers MODIFY auth_token VARCHAR(500) DEFAULT NULL;"); } catch (\Throwable $t) {}
    try { $pdo->exec("ALTER TABLE vendors MODIFY auth_token VARCHAR(500) DEFAULT NULL;"); } catch (\Throwable $t) {}

    // Security tables
    $pdo->exec("CREATE TABLE IF NOT EXISTS rate_limits (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ip_address VARCHAR(45) NOT NULL,
        endpoint VARCHAR(100) NOT NULL,
        attempts INT DEFAULT 1,
        last_attempt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY ip_endpoint (ip_address, endpoint)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

// Ensure headers are recovered globally (solves InfinityFree stripped custom headers)
require_once __DIR__ . '/security.php';
