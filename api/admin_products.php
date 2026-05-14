<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Admin-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Must match the token in admin_login.php
require __DIR__ . '/config.php';

$providedToken = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
if ($providedToken !== $ADMIN_TOKEN) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

require __DIR__ . '/db.php';
require __DIR__ . '/inventory_utils.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    ensureInventoryTable($pdo);
    $stmt = $pdo->query(
        'SELECT p.id, p.name, p.price, p.category, p.image, p.description, p.vendor_id, v.company_name as vendor_name
         FROM products p
         LEFT JOIN vendors v ON p.vendor_id = v.id
         ORDER BY p.id DESC'
    );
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
    $description = trim($input['description'] ?? '');
    $stockBySize = $input['stockBySize'] ?? [];

    if ($name === '' || $price <= 0 || $category === '' || $image === '' || $description === '') {
        http_response_code(400);
        echo json_encode(['error' => 'All fields are required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO products (name, price, category, image, description) 
         VALUES (:name, :price, :category, :image, :description)'
    );
    $stmt->execute([
        'name' => $name,
        'price' => $price,
        'category' => $category,
        'image' => $image,
        'description' => $description,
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
            if ($sizeName === '') {
                continue;
            }
            $inventoryStmt->execute([
                'product_id' => $id,
                'size' => $sizeName,
                'stock' => max(0, (int) $stock),
            ]);
        }
    }

    $select = $pdo->prepare(
        'SELECT id, name, price, category, image, description 
         FROM products 
         WHERE id = :id'
    );
    $select->execute(['id' => $id]);
    $product = $select->fetch();
    $inventoryMap = getInventoryByProduct($pdo, $id);
    $stockTotal = getTotalStock($inventoryMap);
    $product['stock_by_size'] = $inventoryMap;
    $product['total_stock'] = $stockTotal;
    $product['is_sold_out'] = $stockTotal <= 0;
    echo json_encode($product);
    exit;
}

if ($method === 'DELETE') {
    parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
    $id = isset($query['id']) ? (int) $query['id'] : 0;

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'id is required']);
        exit;
    }

    // Keep sales records intact while allowing product cleanup.
    $invStmt = $pdo->prepare('DELETE FROM product_inventory WHERE product_id = :id');
    $invStmt->execute(['id' => $id]);
    $productStmt = $pdo->prepare('DELETE FROM products WHERE id = :id');
    $productStmt->execute(['id' => $id]);

    echo json_encode(['success' => true]);
    exit;
}

if ($method === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $id = isset($input['id']) ? (int) $input['id'] : 0;
    $stockDeltaBySize = $input['stockDeltaBySize'] ?? [];

    if ($id <= 0 || !is_array($stockDeltaBySize)) {
        http_response_code(400);
        echo json_encode(['error' => 'id and stockDeltaBySize are required']);
        exit;
    }

    ensureInventoryTable($pdo);
    $inventoryStmt = $pdo->prepare(
        'INSERT INTO product_inventory (product_id, size, stock)
         VALUES (:product_id, :size, :stock)
         ON DUPLICATE KEY UPDATE stock = stock + VALUES(stock)'
    );

    foreach ($stockDeltaBySize as $size => $delta) {
        $sizeName = trim((string) $size);
        $qty = max(0, (int) $delta);
        if ($sizeName === '' || $qty <= 0) {
            continue;
        }
        $inventoryStmt->execute([
            'product_id' => $id,
            'size' => $sizeName,
            'stock' => $qty,
        ]);
    }

    $select = $pdo->prepare(
        'SELECT id, name, price, category, image, description
         FROM products
         WHERE id = :id'
    );
    $select->execute(['id' => $id]);
    $product = $select->fetch();

    if (!$product) {
        http_response_code(404);
        echo json_encode(['error' => 'Product not found']);
        exit;
    }

    $inventoryMap = getInventoryByProduct($pdo, $id);
    $stockTotal = getTotalStock($inventoryMap);
    $product['stock_by_size'] = $inventoryMap;
    $product['total_stock'] = $stockTotal;
    $product['is_sold_out'] = $stockTotal <= 0;
    echo json_encode($product);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

