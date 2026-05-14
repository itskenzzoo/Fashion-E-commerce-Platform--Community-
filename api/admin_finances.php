<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Admin-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/config.php';

$providedToken = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
if ($providedToken !== $ADMIN_TOKEN) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

require __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Get all vendors with their balances
    $stmt = $pdo->query('SELECT id, company_name, email, balance, created_at FROM vendors ORDER BY balance DESC');
    $vendors = $stmt->fetchAll();
    
    // Get recent payouts
    $payoutsStmt = $pdo->query('
        SELECT p.id, p.amount, p.status, p.created_at, v.company_name, v.email 
        FROM payouts p
        JOIN vendors v ON p.vendor_id = v.id
        ORDER BY p.created_at DESC
        LIMIT 50
    ');
    $payouts = $payoutsStmt->fetchAll();

    // Get Platform Overview Stats
    $statsStmt = $pdo->query('
        SELECT 
            SUM(line_total) as total_gmv,
            SUM(CASE WHEN vendor_id IS NULL THEN line_total ELSE 0 END) as platform_direct_sales,
            SUM(CASE WHEN vendor_id IS NOT NULL THEN (line_total - vendor_earnings) ELSE 0 END) as platform_commissions
        FROM sales_order_items
    ');
    $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'platform_stats' => [
            'total_gmv' => (float) ($stats['total_gmv'] ?? 0),
            'direct_sales' => (float) ($stats['platform_direct_sales'] ?? 0),
            'commissions_earned' => (float) ($stats['platform_commissions'] ?? 0),
            'total_revenue' => ((float)($stats['platform_direct_sales'] ?? 0)) + ((float)($stats['platform_commissions'] ?? 0))
        ],
        'vendors' => $vendors,
        'recent_payouts' => $payouts
    ]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $action = trim($input['action'] ?? '');
    
    if ($action === 'pay_vendor') {
        $vendorId = (int) ($input['vendor_id'] ?? 0);
        $amount = (float) ($input['amount'] ?? 0);
        
        if ($vendorId <= 0 || $amount <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid vendor_id or amount']);
            exit;
        }

        try {
            $pdo->beginTransaction();
            
            // Check vendor balance
            $vStmt = $pdo->prepare('SELECT balance FROM vendors WHERE id = :id FOR UPDATE');
            $vStmt->execute(['id' => $vendorId]);
            $vendor = $vStmt->fetch();
            
            if (!$vendor) {
                throw new Exception("Vendor not found");
            }
            if ((float)$vendor['balance'] < $amount) {
                throw new Exception("Payout amount exceeds vendor balance");
            }
            
            // Deduct from vendor balance
            $updStmt = $pdo->prepare('UPDATE vendors SET balance = balance - :amount WHERE id = :id');
            $updStmt->execute(['amount' => $amount, 'id' => $vendorId]);
            
            // Record payout
            $payStmt = $pdo->prepare('INSERT INTO payouts (vendor_id, amount, status) VALUES (:vendor_id, :amount, "completed")');
            $payStmt->execute(['vendor_id' => $vendorId, 'amount' => $amount]);
            
            $pdo->commit();
            
            echo json_encode(['success' => true, 'message' => 'Payout completed successfully']);
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(400);
            echo json_encode(['error' => $e->getMessage()]);
        }
        exit;
    }
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
