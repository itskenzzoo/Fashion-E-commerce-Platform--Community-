<?php
/**
 * Every Girl's Dream - SEO Router
 * Intercepts requests to the React SPA and injects dynamic Open Graph tags
 * for products so that WhatsApp, Facebook, and Google can read them.
 */

$requestUri = $_SERVER['REQUEST_URI'];
$htmlPath = __DIR__ . '/index.html'; // In production (InfinityFree), index.html will be in the same directory

if (!file_exists($htmlPath)) {
    // Fallback for local testing before build
    $htmlPath = __DIR__ . '/dist/index.html'; 
}

if (!file_exists($htmlPath)) {
    die("Error: index.html not found. Please run 'npm run build' first.");
}

$html = file_get_contents($htmlPath);

// Default Meta Tags
$title = "Every Girl's Dream - Premium Fashion";
$description = "Discover the latest premium fashion styles, build your dream closet, and purchase from top boutiques.";
$image = "https://everygirlsdreamke.infinityfree.me/assets/logo.png"; // Fallback image

// Check if this is a product page (e.g., /product/123)
if (preg_match('/^\/product\/(\d+)/', $requestUri, $matches)) {
    $productId = (int)$matches[1];
    
    // Connect to database to fetch product details safely
    $dbPath = __DIR__ . '/api/db.php';
    if (file_exists($dbPath)) {
        require_once $dbPath;
        
        try {
            $stmt = $pdo->prepare("SELECT name, description, image FROM products WHERE id = ?");
            $stmt->execute([$productId]);
            $product = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($product) {
                $title = htmlspecialchars($product['name']) . " | Every Girl's Dream";
                $description = htmlspecialchars(strip_tags(substr($product['description'] ?? '', 0, 160)));
                
                if (!empty($product['image'])) {
                    // Ensure the image URL is absolute for social media crawlers
                    $img = $product['image'];
                    if (strpos($img, 'http') !== 0) {
                        $img = "https://everygirlsdreamke.infinityfree.me/" . ltrim($img, '/');
                    }
                    $image = htmlspecialchars($img);
                }
            }
        } catch (Exception $e) {
            // Silently fail and use default tags if DB fails
        }
    }
}

// The tags we want to inject
$metaTags = "
    <title>$title</title>
    <meta name='description' content='$description'>
    <meta property='og:title' content='$title'>
    <meta property='og:description' content='$description'>
    <meta property='og:image' content='$image'>
    <meta property='og:type' content='product'>
    <meta name='twitter:card' content='summary_large_image'>
";

// Inject tags into the <head> of the React index.html
if (strpos($html, '<title>') !== false) {
    // Replace existing title and append OG tags
    $html = preg_replace('/<title>.*?<\/title>/is', $metaTags, $html, 1);
} else {
    // Or just insert right before </head>
    $html = str_replace('</head>', $metaTags . '</head>', $html);
}

// Output the final HTML to the browser/crawler
echo $html;
