<?php

/**
 * Lightweight, zero-dependency JSON Web Token (JWT) implementation
 * and IP-based Rate Limiter.
 */

// InfinityFree/Apache strips custom headers. This recovers them.
if (function_exists('apache_request_headers')) {
    $headers = apache_request_headers();
    foreach ($headers as $header => $value) {
        $serverKey = 'HTTP_' . str_replace('-', '_', strtoupper($header));
        if (!isset($_SERVER[$serverKey])) {
            $_SERVER[$serverKey] = $value;
        }
    }
}

class JWT {
    // In production, this should be an environment variable
    private static $secret = 'egD_!super_secret_jwt_key_2026_@production';

    public static function encode(array $payload): string {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
        
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($payload)));
        
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::$secret, true);
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
        
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    public static function decode(string $jwt): ?array {
        $parts = explode('.', $jwt);
        if (count($parts) !== 3) return null;
        
        list($header, $payload, $signature) = $parts;
        
        $validSignature = hash_hmac('sha256', $header . "." . $payload, self::$secret, true);
        $base64UrlValidSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($validSignature));
        
        // Use hash_equals to prevent timing attacks
        if (!hash_equals($base64UrlValidSignature, $signature)) {
            return null;
        }
        
        $decodedPayload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $payload)), true);
        
        // Check expiration
        if (isset($decodedPayload['exp']) && $decodedPayload['exp'] < time()) {
            return null;
        }
        
        return $decodedPayload;
    }
}

/**
 * Basic IP-based Rate Limiter to prevent brute-force attacks on auth endpoints
 */
function checkRateLimit(PDO $pdo, string $endpoint, int $maxAttempts = 10, int $lockoutMinutes = 15): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN_IP';
    
    // 1. Clean up old rate limits (older than lockout window)
    $pdo->exec("DELETE FROM rate_limits WHERE last_attempt < NOW() - INTERVAL $lockoutMinutes MINUTE");
    
    // 2. Check current attempts
    $stmt = $pdo->prepare('SELECT attempts FROM rate_limits WHERE ip_address = ? AND endpoint = ?');
    $stmt->execute([$ip, $endpoint]);
    $row = $stmt->fetch();
    
    if ($row) {
        if ($row['attempts'] >= $maxAttempts) {
            http_response_code(429);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Too many requests. Please try again in 15 minutes.']);
            exit;
        }
        // Increment attempts
        $pdo->prepare('UPDATE rate_limits SET attempts = attempts + 1 WHERE ip_address = ? AND endpoint = ?')
            ->execute([$ip, $endpoint]);
    } else {
        // First attempt
        $pdo->prepare('INSERT INTO rate_limits (ip_address, endpoint, attempts) VALUES (?, ?, 1)')
            ->execute([$ip, $endpoint]);
    }
}
