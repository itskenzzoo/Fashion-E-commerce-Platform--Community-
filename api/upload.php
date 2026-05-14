<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Admin-Token, X-Vendor-Token");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Basic security: Ensure the request comes from an authenticated user (admin or vendor)
$isAdmin = isset($_SERVER['HTTP_X_ADMIN_TOKEN']) && !empty($_SERVER['HTTP_X_ADMIN_TOKEN']);
$isVendor = isset($_SERVER['HTTP_X_VENDOR_TOKEN']) && !empty($_SERVER['HTTP_X_VENDOR_TOKEN']);

if (!$isAdmin && !$isVendor) {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized. Please log in first."]);
    exit();
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(["error" => "No file uploaded or upload error occurred."]);
    exit();
}

$file = $_FILES['image'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$maxSize = 5 * 1024 * 1024; // 5MB

if (!in_array($file['type'], $allowedTypes)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid file format. Only JPG, PNG, GIF, and WEBP are allowed."]);
    exit();
}

if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(["error" => "File is too large. Maximum size is 5MB."]);
    exit();
}

// Create uploads directory if it doesn't exist
$uploadsDir = __DIR__ . '/../uploads';
if (!is_dir($uploadsDir)) {
    mkdir($uploadsDir, 0755, true);
}

// Generate unique filename
$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$filename = uniqid('img_') . '_' . time() . '.' . $extension;
$destination = $uploadsDir . '/' . $filename;

if (move_uploaded_file($file['tmp_name'], $destination)) {
    // Return the relative URL starting from the root
    echo json_encode(["url" => "/uploads/" . $filename]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to save the uploaded file to the server."]);
}
