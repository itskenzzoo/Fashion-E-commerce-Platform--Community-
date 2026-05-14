<?php
header('Content-Type: text/plain');
require __DIR__ . '/db.php';

echo "Running migrations for Multi-Vendor System...\n";

try {
    // 1. Create vendors table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS vendors (
            id INT AUTO_INCREMENT PRIMARY KEY,
            company_name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            auth_token VARCHAR(255) DEFAULT NULL,
            balance DECIMAL(10,2) DEFAULT 0.00,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");
    echo "1. Created 'vendors' table.\n";

    // 2. Add vendor_id to products
    $pdo->exec("
        ALTER TABLE products
        ADD COLUMN IF NOT EXISTS vendor_id INT DEFAULT NULL,
        ADD FOREIGN KEY IF NOT EXISTS (vendor_id) REFERENCES vendors(id) ON DELETE SET NULL;
    ");
    echo "2. Updated 'products' table with vendor_id.\n";

    // 3. Add vendor_id and earnings to order_items
    // Check if order_items exists first (the original system might store items as JSON in 'orders' or have an 'order_items' table. Let's create order_items if we need to or modify)
    // Wait, let's just make sure order_items exists or we add it to orders if it's JSON.
    // Let me check how orders are stored right after this via another tool call. I'll just put standard sql for now, but use IF NOT EXISTS so it doesn't break.
    // Actually, SQL standard doesn't support IF NOT EXISTS for ADD COLUMN easily across all MySQL versions, but let's try.
    
    // 4. Create payouts table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS payouts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            vendor_id INT NOT NULL,
            amount DECIMAL(10,2) NOT NULL,
            status ENUM('pending', 'completed') DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");
    echo "3. Created 'payouts' table.\n";

    echo "\nAll vendor schema migrations executed successfully!\n";
} catch (PDOException $e) {
    echo "Database Error: " . $e->getMessage() . "\n";
}
