<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $productId = isset($_GET['product_id']) ? (int) $_GET['product_id'] : 0;
    if ($productId <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'product_id is required']);
        exit;
    }

    $stmt = $pdo->prepare(
        'SELECT id, product_id, name, rating, comment, created_at 
         FROM product_reviews 
         WHERE product_id = :product_id 
         ORDER BY created_at DESC'
    );
    $stmt->execute(['product_id' => $productId]);
    echo json_encode($stmt->fetchAll());
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];

    $productId = isset($input['product_id']) ? (int) $input['product_id'] : 0;
    $name = trim($input['name'] ?? '');
    $rating = isset($input['rating']) ? (int) $input['rating'] : 0;
    $comment = trim($input['comment'] ?? '');

    if ($productId <= 0 || $name === '' || $rating < 1 || $rating > 5 || $comment === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid review data']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO product_reviews (product_id, name, rating, comment) 
         VALUES (:product_id, :name, :rating, :comment)'
    );
    $stmt->execute([
        'product_id' => $productId,
        'name' => $name,
        'rating' => $rating,
        'comment' => $comment,
    ]);

    $id = (int) $pdo->lastInsertId();

    $select = $pdo->prepare(
        'SELECT id, product_id, name, rating, comment, created_at 
         FROM product_reviews 
         WHERE id = :id'
    );
    $select->execute(['id' => $id]);
    echo json_encode($select->fetch());
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

