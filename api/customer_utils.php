<?php

function ensureCustomerTables(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS customers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(190) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            auth_token VARCHAR(80) NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS customer_addresses (
            id INT AUTO_INCREMENT PRIMARY KEY,
            customer_id INT NOT NULL,
            full_name VARCHAR(120) NOT NULL,
            phone VARCHAR(40) NOT NULL,
            line1 VARCHAR(255) NOT NULL,
            city VARCHAR(120) NOT NULL,
            country VARCHAR(120) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            KEY idx_customer_addresses_customer_id (customer_id),
            CONSTRAINT fk_customer_addresses_customer
                FOREIGN KEY (customer_id) REFERENCES customers(id)
                ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS customer_billing (
            id INT AUTO_INCREMENT PRIMARY KEY,
            customer_id INT NOT NULL,
            method_type VARCHAR(40) NOT NULL,
            provider VARCHAR(80) NOT NULL,
            account_ref VARCHAR(120) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            KEY idx_customer_billing_customer_id (customer_id),
            CONSTRAINT fk_customer_billing_customer
                FOREIGN KEY (customer_id) REFERENCES customers(id)
                ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS customer_wishlist (
            customer_id INT NOT NULL,
            product_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (customer_id, product_id),
            CONSTRAINT fk_customer_wishlist_customer
                FOREIGN KEY (customer_id) REFERENCES customers(id)
                ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS customer_carts (
            customer_id INT PRIMARY KEY,
            items_json LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            CONSTRAINT fk_customer_carts_customer
                FOREIGN KEY (customer_id) REFERENCES customers(id)
                ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

function getCustomerByToken(PDO $pdo, string $token): ?array
{
    require_once __DIR__ . '/security.php';
    $token = trim($token);
    if ($token === '') {
        return null;
    }
    
    $payload = JWT::decode($token);
    if (!$payload || empty($payload['sub'])) {
        return null;
    }

    $stmt = $pdo->prepare('SELECT id, name, email, auth_token FROM customers WHERE id = :id');
    $stmt->execute(['id' => $payload['sub']]);
    $row = $stmt->fetch();
    
    // Also verify the token matches the DB (in case of forced logout)
    if ($row && $row['auth_token'] === $token) {
        return $row;
    }
    return null;
}

