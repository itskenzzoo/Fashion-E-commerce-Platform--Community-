<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Vendor-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';
require __DIR__ . '/inventory_utils.php';

$providedToken = $_SERVER['HTTP_X_VENDOR_TOKEN'] ?? '';
if (!$providedToken) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$vendorStmt = $pdo->prepare('SELECT id FROM vendors WHERE auth_token = :token');
$vendorStmt->execute(['token' => $providedToken]);
$vendor = $vendorStmt->fetch();

if (!$vendor) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid vendor session']);
    exit;
}

$vendorId = (int)$vendor['id'];
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    ensureInventoryTable($pdo);
    $stmt = $pdo->prepare('SELECT id, name, price, category, image, image_2, image_3, description, sizes, colors FROM products WHERE vendor_id = :vendor_id ORDER BY id DESC');
    $stmt->execute(['vendor_id' => $vendorId]);
    $rows = $stmt->fetchAll();

    $products = [];
    foreach ($rows as $row) {
        $productId = (int) $row['id'];
        $stockBySize = getInventoryByProduct($pdo, $productId);
        $totalStock = getTotalStock($stockBySize);
        $products[] = [
            'id' => $productId,
            'name' => $row['name'],
            'price' => (int) $row['price'],
            'category' => $row['category'],
            'image' => $row['image'],
            'description' => $row['description'],
            'stock_by_size' => $stockBySize,
            'total_stock' => $totalStock,
            'is_sold_out' => $totalStock <= 0,
            'image_2' => $row['image_2'] ?? '',
            'image_3' => $row['image_3'] ?? '',
            'sizes' => isset($row['sizes']) ? json_decode($row['sizes'], true) : [],
            'colors' => isset($row['colors']) ? json_decode($row['colors'], true) : []
        ];
    }
    echo json_encode($products);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    
    $name = trim($input['name'] ?? '');
    $price = isset($input['price']) ? (int) $input['price'] : 0;
    $category = trim($input['category'] ?? '');
    $image = trim($input['image'] ?? '');
    $image_2 = trim($input['image_2'] ?? '');
    $image_3 = trim($input['image_3'] ?? '');
    $description = trim($input['description'] ?? '');
    $stockBySize = $input['stockBySize'] ?? [];
    $sizes = $input['sizes'] ?? [];
    $colors = $input['colors'] ?? [];

    if ($name === '' || $price <= 0 || $category === '' || $image === '' || $description === '') {
        http_response_code(400);
        echo json_encode(['error' => 'All fields are required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO products (name, price, category, image, image_2, image_3, description, vendor_id, sizes, colors) 
         VALUES (:name, :price, :category, :image, :image_2, :image_3, :description, :vendor_id, :sizes, :colors)'
    );
    $stmt->execute([
        'name' => $name,
        'price' => $price,
        'category' => $category,
        'image' => $image,
        'image_2' => $image_2 !== '' ? $image_2 : null,
        'image_3' => $image_3 !== '' ? $image_3 : null,
        'description' => $description,
        'vendor_id' => $vendorId,
        'sizes' => is_array($sizes) ? json_encode($sizes) : null,
        'colors' => is_array($colors) ? json_encode($colors) : null
    ]);

    $id = (int) $pdo->lastInsertId();
    ensureInventoryTable($pdo);

    if (is_array($stockBySize)) {
        $inventoryStmt = $pdo->prepare(
            'INSERT INTO product_inventory (product_id, size, stock)
             VALUES (:product_id, :size, :stock)
             ON DUPLICATE KEY UPDATE stock = VALUES(stock)'
        );
        foreach ($stockBySize as $size => $stock) {
            $sizeName = trim((string) $size);
            if ($sizeName === '') continue;
            $inventoryStmt->execute([
                'product_id' => $id,
                'size' => $sizeName,
                'stock' => max(0, (int) $stock),
            ]);
        }
    }

    echo json_encode(['success' => true, 'id' => $id]);
    exit;
}

if ($method === 'DELETE') {
    parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
    $id = isset($query['id']) ? (int) $query['id'] : 0;
    
    // Ensure vendor owns it
    $check = $pdo->prepare('SELECT id FROM products WHERE id = :id AND vendor_id = :vendor_id');
    $check->execute(['id' => $id, 'vendor_id' => $vendorId]);
    if (!$check->fetch()) {
        http_response_code(403);
        echo json_encode(['error' => 'Unauthorized deletion']);
        exit;
    }

    $invStmt = $pdo->prepare('DELETE FROM product_inventory WHERE product_id = :id');
    $invStmt->execute(['id' => $id]);
    $productStmt = $pdo->prepare('DELETE FROM products WHERE id = :id');
    $productStmt->execute(['id' => $id]);

    echo json_encode(['success' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
