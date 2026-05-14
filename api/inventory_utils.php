<?php

function ensureInventoryTable(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS product_inventory (
            id INT AUTO_INCREMENT PRIMARY KEY,
            product_id INT NOT NULL,
            size VARCHAR(20) NOT NULL,
            stock INT NOT NULL DEFAULT 0,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY uniq_product_size (product_id, size),
            KEY idx_product_inventory_product_id (product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

function getInventoryByProduct(PDO $pdo, int $productId): array
{
    $stmt = $pdo->prepare('SELECT size, stock FROM product_inventory WHERE product_id = :product_id');
    $stmt->execute(['product_id' => $productId]);
    $rows = $stmt->fetchAll();

    $stockBySize = [];
    foreach ($rows as $row) {
        $stockBySize[$row['size']] = (int) $row['stock'];
    }
    return $stockBySize;
}

function getTotalStock(array $stockBySize): int
{
    return array_sum(array_map(static fn($value) => (int) $value, $stockBySize));
}

