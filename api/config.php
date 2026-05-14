  <?php
// Keep real values in environment variables if possible.
$ADMIN_PASSWORD = getenv('ADMIN_PASSWORD') ?: 'FaZeTeeqo';
$ADMIN_TOKEN = getenv('ADMIN_TOKEN') ?: 'deya_tilda';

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