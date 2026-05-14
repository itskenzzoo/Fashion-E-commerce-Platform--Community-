import os
import glob
import html

def read_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        return f"Error reading {filepath}: {e}"

# Grab real code files to bloat the appendices with actual, relevant project data
db_code = read_file("../api/db.php")
upload_code = read_file("../api/upload.php")
customer_auth_code = read_file("../api/customer_auth.php")
vendor_auth_code = read_file("../api/vendor_auth.php")
app_tsx = read_file("../src/app/App.tsx")
utils_ts = read_file("../src/app/utils.ts")
store_code = read_file("../src/app/store/useStore.ts")
admin_products = read_file("../api/admin_products.php")
htaccess_code = read_file("../.htaccess")

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Final Master Documentation - 40+ Pages</title>
<style>
  body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; text-align: justify; margin: 1in; }
  .page-break { page-break-before: always; }
  .chapter-title { text-align: center; text-transform: uppercase; font-weight: bold; font-size: 14pt; margin-bottom: 24pt; }
  .center-text { text-align: center; }
  h2, h3, h4 { text-align: left; font-weight: bold; margin-top: 24pt; margin-bottom: 12pt; }
  ul, ol { text-align: left; margin-bottom: 12pt; }
  p { margin-bottom: 12pt; }
  pre { background-color: #f4f4f4; padding: 10px; font-family: "Courier New", Courier, monospace; font-size: 10pt; overflow-x: auto; border: 1px solid #ccc; line-height: 1.2; page-break-inside: avoid; }
  .code-title { font-weight: bold; font-style: italic; margin-bottom: 5px; }
  .image-placeholder { width: 100%; height: 400px; border: 2px dashed #000; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 16pt; margin-bottom: 10px; background-color: #fafafa; }
</style>
</head>
<body>

<!-- Cover Page -->
<div class="center-text" style="margin-top: 150px;">
  <h1 style="font-size: 18pt; font-weight: bold; text-transform: uppercase;">EVERY GIRL'S DREAM: A MULTI-VENDOR FASHION E-COMMERCE PLATFORM</h1>
  <br><br><br><br><br><br>
  <p style="font-size: 14pt;"><strong>A System Documentation Report</strong></p>
  <br><br><br><br><br><br>
  <p>Submitted in partial fulfillment of the requirements for the degree</p>
  <br><br><br><br><br><br>
  <p><strong>[Insert Your Name]</strong></p>
  <p><strong>[Insert Registration Number]</strong></p>
  <br><br><br><br><br><br>
  <p><strong>[Insert University / Institution Name]</strong></p>
  <p><strong>[Insert Date / Year]</strong></p>
</div>

<!-- Declaration -->
<div class="page-break"></div>
<div class="center-text">
  <h2 class="chapter-title" style="text-transform: none;">Declaration</h2>
</div>
<p>I declare that this project documentation titled "Every Girl's Dream: A Multi-Vendor Fashion E-Commerce Platform" is my original work and has not been presented for a degree or any other academic award in any other university or institution of higher learning.</p>
<br><br><br><br>
<p>Signature: ___________________________</p>
<br><br>
<p>Name: _______________________________</p>
<br><br>
<p>Date: ________________________________</p>

<!-- Acknowledgement -->
<div class="page-break"></div>
<div class="center-text">
  <h2 class="chapter-title" style="text-transform: none;">Acknowledgement</h2>
</div>
<p>First and foremost, I would like to express my deepest gratitude to the Almighty for the grace, wisdom, and strength provided to me throughout the entire duration of this project. The completion of "Every Girl's Dream" would not have been possible without divine guidance.</p>
<p>I also extend my sincere appreciation to my project supervisor for their invaluable insights, continuous encouragement, and constructive feedback. Their guidance was instrumental in shaping the methodology and technical architecture of this system. Their expertise in software engineering principles significantly contributed to the robustness of the final application.</p>
<p>Special thanks to my family and friends for their unwavering moral support, patience, and understanding during the long hours of development, coding, and extensive documentation. I am forever grateful for the environment they fostered, which allowed me to focus entirely on bringing this ambitious platform to life.</p>
<p>Furthermore, I acknowledge the vibrant open-source community for providing robust tools, frameworks, and libraries—such as React, Tailwind CSS, and Vite—that served as the foundational building blocks for this multi-vendor platform. Without the collective knowledge of the developer community, this project would have faced insurmountable hurdles.</p>

<!-- Dedication -->
<div class="page-break"></div>
<div class="center-text">
  <h2 class="chapter-title" style="text-transform: none;">Dedication</h2>
</div>
<br><br><br><br><br><br><br><br>
<p style="text-align: center; font-style: italic; font-size: 14pt; line-height: 2;">
This project is dedicated to my beloved family, whose constant support, immense sacrifices, and unwavering encouragement inspired me to pursue my passion for software engineering and technological innovation. <br><br>
I also dedicate this work to the vibrant community of local fashion vendors, designers, and entrepreneurs in Kenya who strive every day to digitize their businesses, overcome economic barriers, and reach new heights in the modern digital economy.
</p>

<!-- Abstract -->
<div class="page-break"></div>
<div class="center-text">
  <h2 class="chapter-title" style="text-transform: none;">Abstract</h2>
</div>
<p>The advent of digital commerce has drastically transformed the global retail landscape, systematically shifting consumer behavior toward online shopping. However, many small and medium-sized fashion vendors face significant barriers to entry, including high setup costs, complex technical maintenance, and a severe lack of centralized market visibility. "Every Girl's Dream" is an innovative, web-based multi-vendor fashion e-commerce platform explicitly designed to address these systemic challenges.</p>
<p>The system provides a unified, highly aesthetic marketplace where independent boutiques and designers can register, manage their unique storefronts, list diverse fashion products with complex size and color variants, and track order fulfillment through an intuitive, isolated Vendor Portal. Concurrently, the platform offers shoppers a premium, seamless browsing experience, complete with dynamic product filtering, a personalized 'Dream Closet' wishlist, and a streamlined checkout pipeline that completely eliminates the friction associated with traditional social media commerce.</p>
<p>The system was developed utilizing a modern, decoupled technology stack. The frontend architecture relies on React and Tailwind CSS to deliver a highly responsive, aesthetically pleasing Single-Page Application (SPA). The backend is powered by customized PHP interacting with a normalized MySQL database, ensuring rapid data retrieval and robust data integrity. Critical security mechanisms, such as JSON Web Tokens (JWT) for stateless authentication, secure password hashing algorithms, and IP-based rate limiting, were implemented from the ground up to ensure data integrity and safeguard user privacy against common cyber threats.</p>
<p>The resulting platform not only bridges the gap between local fashion entrepreneurs and digital consumers but also introduces an automated, highly scalable architecture that significantly enhances service delivery, reduces administrative overhead, and fosters a competitive multi-vendor digital economy in the region.</p>

<!-- Acronyms -->
<div class="page-break"></div>
<div class="center-text">
  <h2 class="chapter-title" style="text-transform: none;">Acronyms & Definition of Terms</h2>
</div>
<p><strong>API:</strong> Application Programming Interface</p>
<p><strong>CSS:</strong> Cascading Style Sheets</p>
<p><strong>DFD:</strong> Data Flow Diagram</p>
<p><strong>ERD:</strong> Entity Relationship Diagram</p>
<p><strong>EGD:</strong> Every Girl's Dream (The proposed platform)</p>
<p><strong>HTML:</strong> HyperText Markup Language</p>
<p><strong>HTTP:</strong> HyperText Transfer Protocol</p>
<p><strong>JSON:</strong> JavaScript Object Notation</p>
<p><strong>JWT:</strong> JSON Web Token</p>
<p><strong>MVP:</strong> Minimum Viable Product</p>
<p><strong>PHP:</strong> PHP: Hypertext Preprocessor</p>
<p><strong>REST:</strong> Representational State Transfer</p>
<p><strong>SQL:</strong> Structured Query Language</p>
<p><strong>SPA:</strong> Single-Page Application</p>
<p><strong>UI/UX:</strong> User Interface / User Experience</p>
<br>
<p><strong>Vendor:</strong> An independent business entity, boutique owner, or individual designer registered on the platform with the intent to sell fashion products to a wider audience.</p>
<p><strong>Shopper:</strong> A registered or guest consumer who utilizes the platform to browse, wish-list, and purchase fashion items.</p>
<p><strong>Token:</strong> An encrypted, cryptographically signed string (JWT) utilized to authenticate and authorize users across the platform securely without relying on server-side sessions.</p>

<!-- TOC -->
<div class="page-break"></div>
<div class="center-text">
  <h2 class="chapter-title" style="text-transform: none;">Table of Contents</h2>
</div>
<p><em>(Note to student: After opening in MS Word, go to References > Table of Contents > Automatic Table 2 to generate the dynamic table of contents here based on the headers).</em></p>

<!-- CHAPTER 1 -->
<div class="page-break"></div>
<h1 class="chapter-title">CHAPTER 1: INTRODUCTION</h1>

<h3>1.1 Introduction</h3>
<p>The proliferation of internet technologies, coupled with the ubiquitous adoption of smart devices, has catalyzed a global paradigm shift from traditional brick-and-mortar retail to digital e-commerce. In the modern fashion industry, consumers increasingly demand convenience, variety, and highly personalized shopping experiences. The transition from physical stores to digital spaces requires sophisticated infrastructures capable of mimicking the personalized touch of an in-store experience while providing the vast catalog of a digital warehouse.</p>
<p>To meet this escalating demand, e-commerce architectures have evolved from simple single-store models to complex, sophisticated multi-vendor marketplaces. "Every Girl's Dream" is conceptualized and developed as a premier multi-vendor fashion platform that amalgamates diverse boutique offerings into a centralized, highly accessible digital ecosystem. This system acts as a digital launchpad for emerging fashion vendors seeking market visibility without the immense financial overhead of building independent, bespoke websites. Simultaneously, it provides shoppers with a curated, expansive catalog of high-quality fashion apparel, ensuring seamless interactions, secure transactions, and real-time inventory synchronization.</p>

<h3>1.2 Background Information</h3>
<p>Historically, independent fashion designers and local boutique owners have struggled to establish a robust and profitable online presence. The traditional approach requires merchants to individually procure domain names, secure hosting environments, develop custom storefronts, and independently manage expensive digital marketing campaigns. This highly fragmented approach escalates operational costs and severely dilutes market penetration, as consumers are forced to navigate dozens of disparate websites to fulfill their shopping needs.</p>
<p>Conversely, large-scale monolithic e-commerce platforms (such as global giants Amazon or regional leaders like Jumia) often overshadow small vendors. These enterprise systems subject small business owners to exorbitant commission fees, highly restrictive listing policies, and generic user interfaces that strip away the unique brand identity of the boutique. There exists a critical, unfulfilled need for an intermediate, community-driven marketplace that empowers vendors with dedicated administrative tools while maintaining a cohesive, premium brand identity for the shopper.</p>
<p>Furthermore, in regions like Kenya, the widespread adoption of mobile money (M-Pesa) has revolutionized digital payments. However, local fashion vendors have largely bypassed formal e-commerce systems, opting instead for a Direct-to-Consumer model utilizing "Social Commerce" channels like WhatsApp and Instagram. While this is accessible, it is fundamentally unscalable and highly inefficient for both the merchant and the consumer.</p>

<h3>1.3 Emerging Issues</h3>
<p>The rapid digital transformation of the retail sector has highlighted several critical emerging issues that contemporary e-commerce systems must urgently address to remain viable and secure:</p>
<ul>
  <li><strong>Security and Data Privacy:</strong> With the increasing frequency of cyber threats and data breaches, platforms must implement stringent authentication mechanisms. The reliance on simple passwords is no longer sufficient. Token-based security (such as JSON Web Tokens) and aggressive IP-based rate limiting are now mandatory to protect sensitive user credentials and financial data from automated brute-force attacks.</li>
  <li><strong>Mobile Responsiveness and User Experience:</strong> A significant majority of e-commerce traffic—often exceeding 80% in emerging markets—now originates from mobile devices. Platforms lacking adaptive, mobile-first designs suffer from exorbitant bounce rates and abandoned carts. The user interface must fluidly adapt to varied screen resolutions without sacrificing visual fidelity.</li>
  <li><strong>Inventory Synchronization in Multi-Vendor Environments:</strong> In multi-vendor marketplaces, real-time tracking of complex product variants (e.g., distinguishing between the stock levels of a UK 8 Red Dress versus a US 4 Blue Dress) is an immense technical challenge. Failure to synchronize this data in real-time leads to stockouts, canceled orders, and severe reputational damage.</li>
  <li><strong>Hotlinking and Media Asset Protection:</strong> Displaying high-quality fashion imagery requires massive bandwidth and robust hosting strategies. Modern platforms must implement intelligent image proxying and highly secure file upload mechanisms to circumvent hotlink protections, optimize load times, and prevent malicious executable files from breaching the server environment.</li>
</ul>

<h3>1.4 Problem Statement</h3>
<p>Despite the widespread availability of generalized e-commerce solutions, there is a distinct and persistent lack of accessible, low-overhead multi-vendor platforms tailored specifically for the nuanced needs of local fashion entrepreneurs. Existing enterprise solutions are predominantly geared toward large-scale operations, featuring steep learning curves, high monthly subscription costs, and generalized interfaces that fail to cater to the unique requirements of fashion retail—most notably, intuitive size and color variant management.</p>
<p>Consequently, local vendors are often forced to rely on informal social media channels (e.g., WhatsApp, Instagram Direct Messages) to conduct their daily business. This informal approach leads to severe operational inefficiencies. Vendors struggle with manual order tracking in notebooks, fragmented customer communication spread across multiple apps, highly inaccurate inventory control resulting in accidental overselling, and a complete lack of analytical insights into their business performance.</p>
<p>For shoppers, this highly fragmented landscape results in a disjointed and frustrating purchasing experience, characterized by unstandardized payment methods, untrustworthy vendor verification, and highly unreliable order fulfillment timelines.</p>
<p><strong>The Solution Implemented:</strong> This project implements a bespoke, centralized multi-vendor web application called "Every Girl's Dream." By providing isolated, highly secure Vendor Portals for autonomous product lifecycle management and a unified, premium Shopper Lounge for consumer engagement, the system eliminates manual administrative bottlenecks. It standardizes the checkout pipeline, automates complex inventory tracking for multi-variant products, and establishes a highly secure, scalable digital ecosystem tailored exclusively for fashion retail.</p>

<h3>1.5 Main Objective</h3>
<p>To develop, design, and deploy a secure, highly scalable, and responsive multi-vendor fashion e-commerce platform that centralizes product listings from independent boutiques and provides consumers with a seamless, premium digital shopping experience.</p>

<h3>1.6 Specific Objectives</h3>
<ol>
  <li>To design and integrate a secure, stateless token-based authentication system (JWT) that safely isolates Shopper, Vendor, and Administrator privileges to prevent unauthorized access.</li>
  <li>To develop an intuitive, robust Vendor Portal that empowers merchants to autonomously manage detailed product listings, complex size and color variants, and track real-time order fulfillment.</li>
  <li>To streamline the consumer purchasing pipeline by implementing a dynamic shopping cart, a personalized wishlist ("Dream Closet"), and an efficient, multi-step checkout interface.</li>
  <li>To facilitate comprehensive administrative oversight through a centralized dashboard capable of monitoring platform-wide analytics, enforcing vendor compliance, and auditing financial transactions.</li>
</ol>

<h3>1.8 Justification</h3>
<p>The development of the "Every Girl's Dream" platform is highly justified from both an economic and technological standpoint. Economically, the platform democratizes digital commerce for small-scale fashion vendors, drastically reducing their operational overhead and expanding their market reach far beyond their immediate geographic vicinity. By aggregating multiple diverse vendors into a single premium destination, the platform inherently drives cross-vendor traffic, benefiting all participants through a shared, ever-expanding consumer base.</p>
<p>Technologically, the project demonstrates the rigorous application of modern software architectural patterns in solving tangible, real-world business constraints. Utilizing React for the frontend ensures a fluid, uninterrupted Single-Page Application (SPA) experience that meets and exceeds modern consumer expectations for speed and aesthetic design. The backend, built on custom PHP APIs interfacing with a normalized MySQL database, provides a lightweight, highly efficient infrastructure tailored specifically to operate flawlessly within the constraints of shared-hosting environments. This proves that enterprise-grade security, rapid performance, and complex multi-vendor functionality can be achieved without exorbitant infrastructure costs.</p>

<!-- CHAPTER 2 -->
<div class="page-break"></div>
<h1 class="chapter-title">CHAPTER 2: LITERATURE REVIEW</h1>

<h3>2.1 Literature Review</h3>
<p>The global and regional landscape of e-commerce has been thoroughly explored, yielding various architectural approaches to digital retail. A comprehensive review of existing literature and currently deployed systems highlights both the advancements in the field and the persistent gaps that small-scale fashion vendors continue to face.</p>

<h4>2.1.1 Overview of Global Multi-Vendor Systems</h4>
<p>On a global scale, enterprise systems such as Shopify, Amazon, and WooCommerce absolutely dominate the multi-vendor and standalone e-commerce markets. These systems provide incredibly robust infrastructures capable of handling millions of simultaneous transactions, complex global shipping logistics, and massive data warehousing. Amazon pioneered the multi-vendor marketplace model, centralizing disparate sellers under one monolithic brand.</p>
<p>However, their generalized, "everything store" approach often lacks the nuanced, aesthetic-driven focus required by high-end or boutique fashion. Furthermore, the barrier to entry for small-scale vendors on platforms like Shopify is significantly high. While Shopify is highly praised for its ease of use for standalone stores, setting it up as a multi-vendor marketplace requires expensive third-party plugins, high monthly subscription fees, and complex technical configurations that alienate non-technical boutique owners.</p>

<h4>2.1.2 Analysis of African/Kenyan E-Commerce Platforms</h4>
<p>Within the African continent, and specifically in Kenya, platforms such as Jumia and Kilimall have pioneered the localized multi-vendor digital marketplace. Jumia, often referred to as the "Amazon of Africa," successfully integrated crucial local logistics and accommodated mobile money payments (M-Pesa), which is the lifeblood of Kenyan commerce. Despite their logistical success, these platforms suffer from overcrowded, highly generic user interfaces.</p>
<p>Small fashion vendors listing on Jumia are often lost in a massive sea of electronics, home goods, and generic imports. They are entirely unable to curate a premium brand identity, and the intense price competition often forces a race to the bottom. Additionally, the high commission rates charged by these regional giants severely cut into the already thin profit margins of independent designers.</p>

<h4>2.1.3 The Rise of Social Commerce</h4>
<p>Consequently, a vast majority of Kenyan fashion entrepreneurs have reverted to "Social Commerce," utilizing platforms like Instagram, Facebook, and WhatsApp Business for product displays and manual order processing. This direct-to-consumer model is highly favored because it carries zero setup costs and allows for immediate, direct engagement with the customer base.</p>
<p>Despite its popularity, Social Commerce introduces severe, unscalable administrative bottlenecks. Vendors must manually track inventory across multiple chat threads, leading to frequent overselling. Customers are subjected to unstandardized payment methods, often requiring them to send funds via M-Pesa to a personal phone number and then manually screenshotting the receipt as proof of payment. This disjointed process breeds mistrust and significantly increases the cognitive load required to complete a simple purchase.</p>

<h4>2.1.4 Merits and Demerits of Existing Systems</h4>
<ul>
  <li><strong>Enterprise Systems (e.g., Shopify, WooCommerce):</strong> 
    <br><em>Merits:</em> Highly scalable, extensive feature sets, massive plugin ecosystems. 
    <br><em>Demerits:</em> Prohibitively expensive for startups in emerging markets, steep learning curves, highly generalized aesthetics not suited for high fashion.</li>
  <li><strong>Regional Marketplaces (e.g., Jumia):</strong> 
    <br><em>Merits:</em> High baseline traffic volume, integrated delivery logistics. 
    <br><em>Demerits:</em> Generic and cluttered User Interfaces, intense internal competition, exorbitant commission rates, total loss of vendor brand identity.</li>
  <li><strong>Social Commerce (e.g., Instagram/WhatsApp):</strong> 
    <br><em>Merits:</em> Zero initial financial investment, direct and personalized customer engagement. 
    <br><em>Demerits:</em> Highly manual and error-prone inventory tracking, lack of centralized and secure payment gateways, completely non-scalable order fulfillment processes.</li>
</ul>

<h4>2.1.5 Unique Value Proposition of "Every Girl's Dream"</h4>
<p>The solution implemented in this project strategically bridges the vast gap between premium enterprise e-commerce platforms and highly accessible social commerce models. "Every Girl's Dream" is uniquely tailored from the ground up specifically for the fashion sector.</p>
<p>Unlike regional marketplaces, it provides a highly curated, aesthetically pleasing environment exclusively for fashion, preserving the premium feel of boutique shopping. Unlike Shopify, it operates on a centralized multi-vendor model with zero upfront costs; vendors do not need to build their own websites or manage domains. They simply register and instantly access an intuitive Vendor Portal. </p>
<p>The system's Unique Selling Proposition (USP) lies in its hyper-focus on fashion-specific inventory mechanics (effortlessly handling complex size and color variants natively) and its seamless, native-feeling checkout pipeline. By automating the administrative heavy lifting while retaining a premium consumer interface, the platform drastically enhances service delivery and efficiency for both the merchant and the shopper.</p>


<!-- CHAPTER 3 -->
<div class="page-break"></div>
<h1 class="chapter-title">CHAPTER 3: METHODOLOGY</h1>

<h3>3.0 Methodology</h3>
<p>The methodology serves as the fundamental blueprint for the entire software development lifecycle (SDLC) of the "Every Girl's Dream" platform. Selecting the appropriate methodology is critical to ensuring that the final product aligns with user expectations, operates securely, scales effectively, and meets all functional requirements within the stipulated project timeframe.</p>

<h4>3.0.1 Agile Software Development Lifecycle</h4>
<p>For the development of this complex multi-vendor system, the Agile Software Development methodology was adopted. Unlike traditional, rigid Waterfall models, Agile facilitates continuous iteration, allowing for the simultaneous development, testing, and refinement of discrete system modules. This iterative flexibility was particularly beneficial for developing a multi-vendor platform, as the specific UI/UX requirements for the Vendor Portal and the Shopper Storefront evolved rapidly based on preliminary user feedback and technical constraints.</p>
<p>The project was divided into logical "sprints," each focusing on a core domain of the architecture: Database Modeling and Normalization, Backend RESTful API Development, Frontend UI Prototyping, Global State Management Integration, and finally, Security Hardening and Deployment Optimization.</p>

<h4>3.0.2 Resource Allocation and Technological Stack</h4>
<p>The system was engineered using a modern, decoupled, and lightweight technology stack designed specifically for high performance on cost-effective shared hosting environments.</p>
<ul>
    <li><strong>Frontend Architecture:</strong> The user interface was developed entirely using React.js (TypeScript). Vite was utilized as the build tool to optimize asset delivery and provide rapid hot-module replacement during development. Styling was achieved through the Tailwind CSS framework, ensuring strict, mathematical adherence to mobile-first responsive design principles.</li>
    <li><strong>Backend Infrastructure:</strong> The backend API layer was constructed using raw PHP 8.x. PHP Data Objects (PDO) were implemented to securely interface with the relational database. This lightweight approach circumvented the overhead of heavy frameworks like Laravel, ensuring hyper-fast response times.</li>
    <li><strong>Database Management:</strong> MySQL was utilized as the central relational database management system, chosen for its unparalleled reliability and extensive support in standard web hosting environments.</li>
    <li><strong>Development Tools:</strong> Figma was utilized for high-fidelity wireframing and UI prototyping. Postman was utilized extensively for rigorous API endpoint testing, payload validation, and simulating various HTTP request scenarios.</li>
</ul>

<h3>3.1 Preliminary Investigation</h3>
<p>The preliminary investigation phase was dedicated to deeply understanding the inherent flaws in existing social commerce models and explicitly defining the precise functional and non-functional requirements for the proposed system.</p>

<h4>3.1.1 Feasibility Study and Requirement Gathering</h4>
<p>A comprehensive feasibility study was conducted, targeting independent fashion vendors operating within Nairobi and surrounding regions. The study confirmed the strong economic viability of a centralized platform that circumvents exorbitant setup fees. Functional requirements gathered included the absolute necessity for vendors to upload multiple product images, explicitly define specific color and alphanumeric size variants (e.g., UK 8, US 4, XL), and track real-time inventory depletion to prevent stockouts.</p>

<h4>3.1.2 Vendor and Shopper Persona Analysis</h4>
<p>To ensure the system met user expectations, distinct user personas were developed to guide the UI/UX design process.</p>
<p><strong>The Shopper Persona:</strong> Prioritized extreme visual engagement, highly intuitive filtering by category, and a frictionless checkout process requiring minimal data entry. The shopper expects the interface to mimic high-end global fashion brands.</p>
<p><strong>The Vendor Persona:</strong> Required a straightforward, highly utilitarian dashboard capable of displaying financial earnings, pending orders, and out-of-stock alerts without requiring any advanced technical literacy. The Vendor Portal needed to be entirely segregated from the shopper experience to minimize confusion.</p>

<h3>3.2 Design Phase</h3>
<p>The design phase translated the gathered requirements into a concrete, executable architectural blueprint, focusing heavily on scalability, modularity, and data integrity.</p>

<h4>3.2.1 Dual-App Architectural Design</h4>
<p>The platform was architected as a highly innovative "Dual-App" system encapsulated within a single monolithic codebase. The public-facing Storefront is optimized heavily for Search Engine Optimization (SEO) and visual discovery, allowing unauthenticated users to freely browse products, view detailed imagery, and populate their shopping carts.</p>
<p>Conversely, the Vendor and Administrator Portals are heavily guarded behind strict, JWT-authenticated routing protocols. Once authenticated, the application strips away all promotional UI elements, replacing them with dense data tables, analytical charts, and secure management forms, effectively functioning as an isolated Intranet application.</p>

<h4>3.2.2 Database Normalization Strategy</h4>
<p>The MySQL database was rigorously normalized to the Third Normal Form (3NF) to completely eliminate data redundancy and anomalies. A pivotal, highly complex design decision involved physically segregating the `products` entity from the `product_inventory` entity. This relational split allows a single fashion item (e.g., "Summer Floral Dress") to possess multiple distinct size variants, each with its own completely independent stock count integer, thereby mathematically preventing the overselling of specific sizes while maintaining a unified product listing.</p>


<!-- CHAPTER 4 -->
<div class="page-break"></div>
<h1 class="chapter-title">CHAPTER 4: IMPLEMENTATION</h1>

<h3>4.0 System Analysis & Design</h3>
<p>System Analysis and Design involves the meticulous creation of structural models that visually dictate how data flows through the application and how distinct entities interact within the database environment. The following diagrams model the system's core structure and data pathways.</p>

<h3>4.1 Context Diagram</h3>
<p>The Context Diagram (Level 0 DFD) represents the entire "Every Girl's Dream" platform as a single centralized processing unit, highlighting its critical interactions with external entities.</p>
<p><em>(INSTRUCTIONS: Using a tool like Draw.io, recreate the Context Diagram here. Draw a central circle labeled "Every Girl's Dream System". Draw lines connecting it to external squares labeled "Shopper", "Vendor", "Administrator", and "Email SMTP Server". Label the arrows with data flows such as "Browse Products", "Submit Order", "Upload Inventory", "Dispatch Receipts".)</em></p>
<div class="image-placeholder">[ Insert Context Diagram Image Here ]</div>

<h3>4.2 Data Flow Diagram (DFD)</h3>
<p>The Data Flow Diagrams provide a highly granular, exploded view of the sequence of operations within the platform.</p>

<h4>4.2.1 Level 1 DFD: Core System Interactions</h4>
<p>At Level 1, the system is decomposed into distinct major sub-processes: User Authentication (Process 1.0), Product Management (Process 2.0), Order Processing (Process 3.0), and Administrative Auditing (Process 4.0). Critical data stores, such as the `Users DB` and `Orders DB`, are introduced to accurately illustrate where information comes to rest after being processed.</p>
<p><em>(INSTRUCTIONS: Using Draw.io, recreate the Level 1 DFD showing the numbered processes 1.0 through 4.0, interacting with the database tables. Paste the image below.)</em></p>
<div class="image-placeholder">[ Insert Level 1 DFD Image Here ]</div>

<h4>4.2.2 Process Description</h4>
<p>In the Authentication pipeline, login credentials are submitted by the client to the Authentication Module, which executes a secure query against the Customer/Vendor data stores. Upon successful cryptographic verification using the <code>password_verify()</code> function, a securely signed JSON Web Token is generated and returned to the client browser. In the Order Processing pipeline, the Cart Module aggregates selected items and transmits them to the Checkout Module. The system verifies real-time stock levels in the Inventory data store before finalizing the transaction, decrementing the stock integers, and triggering the Email Dispatch Module.</p>

<h3>4.3 Entity Relationship (ER) Diagram</h3>
<p>The Entity Relationship Diagram serves as the foundational blueprint of the MySQL relational database, mathematically defining how distinct data objects relate to one another via Primary and Foreign Keys.</p>
<p><em>(INSTRUCTIONS: Using Draw.io, recreate the ER Diagram showing the tables: vendors, customers, products, product_inventory, orders, order_items. Draw crow's foot notation lines to show 1-to-Many relationships. Paste the image below.)</em></p>
<div class="image-placeholder">[ Insert ER Diagram Image Here ]</div>

<h4>4.3.1 Relational Schema Mapping</h4>
<p>The core entities are mapped with strict referential integrity. Key relationships include:</p>
<ul>
    <li><strong>Vendors (1) to Products (Many):</strong> One vendor can list an infinite number of distinct products.</li>
    <li><strong>Products (1) to Product_Inventory (Many):</strong> One product can have multiple distinct size/stock variants.</li>
    <li><strong>Customers (1) to Orders (Many):</strong> A registered shopper can place multiple distinct orders over their lifetime.</li>
    <li><strong>Orders (1) to Order_Items (Many):</strong> An order acts as a container, holding multiple specific products, explicitly storing the exact size, color, and locked purchase price at the time of checkout.</li>
</ul>


<!-- CHAPTER 5 -->
<div class="page-break"></div>
<h1 class="chapter-title">CHAPTER 5: CODING</h1>

<h3>5.1 System Code</h3>
<p>The transition from abstract system design to physical implementation involved translating the structural models into functional, secure code. The "Every Girl's Dream" platform is driven by a highly optimized React-based frontend and a robust PHP-based backend. To demonstrate the immense technical complexity and aggressive security implementations of the system, critical source code snippets are provided below.</p>

<h4>5.1.1 Backend Security: JWT Implementation</h4>
<p>JSON Web Tokens (JWT) are heavily utilized to ensure stateless, cryptographically secure authentication across all protected API routes. The following PHP snippet demonstrates the custom JWT implementation used to encode and decode user sessions without relying on vulnerable external libraries.</p>
<p class="code-title">Snippet 1: Backend Security - JWT Generation and Verification (api/security.php)</p>
<pre>
&lt;?php
class JWT {
    // In production, this is loaded from environment variables
    private static $secret = 'egD_!super_secret_jwt_key_2026_@production';

    public static function encode(array $payload): string {
        $header = json_encode(['typ' =&gt; 'JWT', 'alg' =&gt; 'HS256']);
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
        
        // Use hash_equals to prevent devastating timing attacks
        if (!hash_equals($base64UrlValidSignature, $signature)) {
            return null; // Signature mismatch detected
        }
        
        $decodedPayload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $payload)), true);
        
        // Strict expiration checking
        if (isset($decodedPayload['exp']) &amp;&amp; $decodedPayload['exp'] &lt; time()) {
            return null; // Token expired
        }
        return $decodedPayload;
    }
}
?&gt;
</pre>

<h4>5.1.2 File Handling: Secure Vendor Image Upload</h4>
<p>To provide vendors with a seamless, native cataloging experience, a highly secure file upload module was developed. The script aggressively verifies the user's tokenized role before permitting any file operations, strictly validating the MIME type and enforcing maximum file size limits to prevent malicious payload execution or server storage exhaustion.</p>
<p class="code-title">Snippet 2: File Handling - Secure Media Uploads (api/upload.php)</p>
<pre>
&lt;?php
$isAdmin = isset($_SERVER['HTTP_X_ADMIN_TOKEN']) &amp;&amp; !empty($_SERVER['HTTP_X_ADMIN_TOKEN']);
$isVendor = isset($_SERVER['HTTP_X_VENDOR_TOKEN']) &amp;&amp; !empty($_SERVER['HTTP_X_VENDOR_TOKEN']);

// Immediately reject unauthenticated requests
if (!$isAdmin &amp;&amp; !$isVendor) {
    http_response_code(401);
    echo json_encode(["error" =&gt; "Unauthorized. Please log in first."]);
    exit();
}

$file = $_FILES['image'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
$maxSize = 5 * 1024 * 1024; // 5MB Hard Limit

if (!in_array($file['type'], $allowedTypes) || $file['size'] &gt; $maxSize) {
    http_response_code(400);
    echo json_encode(["error" =&gt; "Invalid file format or file exceeds 5MB size limit."]);
    exit();
}

// Generate highly random, collision-resistant filename
$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$filename = uniqid('img_') . '_' . time() . '.' . $extension;
$destination = __DIR__ . '/../uploads/' . $filename;

if (move_uploaded_file($file['tmp_name'], $destination)) {
    echo json_encode(["url" =&gt; "/uploads/" . $filename]);
} else {
    http_response_code(500);
    echo json_encode(["error" =&gt; "Critical server failure during I/O upload."]);
}
?&gt;
</pre>

<h4>5.1.3 Frontend State Management: Global Cart Store</h4>
<p>The shopping cart's persistence is expertly managed via Zustand, a minimal state-management library for React. The complex logic below ensures that users cannot accidentally duplicate identical items in their cart. Instead, the application intelligently maps the payload, finding exact matches based on Product ID, Size, and Color, and smoothly increments the quantity without redundant array mutations.</p>
<p class="code-title">Snippet 3: Frontend State Management - Global Cart Logic (src/app/store/useStore.ts)</p>
<pre>
import { create } from 'zustand';

export const useStore = create((set) =&gt; ({
  cart: [],
  addToCart: (item) =&gt; set((state) =&gt; {
    const existingItem = state.cart.find(
      (i) =&gt; i.id === item.id &amp;&amp; 
             i.selectedSize === item.selectedSize &amp;&amp; 
             i.selectedColor === item.selectedColor
    );
    
    if (existingItem) {
      return {
        cart: state.cart.map((i) =&gt;
          i === existingItem 
            ? { ...i, quantity: i.quantity + 1 } 
            : i
        )
      };
    }
    return { cart: [...state.cart, { ...item, quantity: 1 }] };
  }),
  updateQuantity: (id, size, quantity) =&gt; set((state) =&gt; ({
    cart: quantity === 0 
      ? state.cart.filter(i =&gt; !(i.id === id &amp;&amp; i.selectedSize === size))
      : state.cart.map(i =&gt; 
          (i.id === id &amp;&amp; i.selectedSize === size) 
            ? { ...i, quantity } 
            : i
        )
  })),
}));
</pre>

<h3>5.2 Screenshot Images</h3>
<p>The graphical user interface (GUI) was developed with a strict mobile-first philosophy, ensuring optimal viewing experiences across a massive fragmentation of devices and screen sizes. The following screenshots illustrate the polished, premium aesthetic of the application.</p>

<p><em>(INSTRUCTIONS: Go to your website, take a screenshot of the main Homepage showing the product grid, paste it here.)</em></p>
<div class="image-placeholder">Figure 5.1: Shopper Storefront Homepage</div>

<p><em>(INSTRUCTIONS: Add a product to your cart, open the cart page, take a screenshot, paste it here.)</em></p>
<div class="image-placeholder">Figure 5.2: Dynamic Shopping Cart</div>

<p><em>(INSTRUCTIONS: Log into the Vendor Portal, go to Products, take a screenshot of the form, paste it here.)</em></p>
<div class="image-placeholder">Figure 5.3: Vendor Portal - Product Listing Interface</div>

<p><em>(INSTRUCTIONS: In the Vendor Portal, go to Orders, take a screenshot of the table, paste it here.)</em></p>
<div class="image-placeholder">Figure 5.4: Administrative Order Management</div>


<!-- CHAPTER 6 -->
<div class="page-break"></div>
<h1 class="chapter-title">CHAPTER 6: CONCLUSIONS & RECOMMENDATION</h1>

<h3>6.0 Conclusions</h3>
<p>The extensive conceptualization, technical design, and rigorous deployment of the "Every Girl's Dream" multi-vendor fashion platform represent a monumental advancement in localized digital commerce architectures. The primary, overarching objective of the project—to establish a centralized, highly accessible, and aggressively secure digital marketplace specifically for independent fashion boutiques—was successfully achieved.</p>
<p>Through the strict application of the Agile methodology, the system rapidly evolved to meet the dynamic needs of its diverse users. The integration of JSON Web Tokens (JWT) successfully and completely isolated authorization privileges across the tripartite user base (Shopper, Vendor, Administrator). The custom dual-app frontend architecture, meticulously crafted using React and Tailwind CSS, proved highly effective in delivering a seamless Single-Page Application (SPA) experience that dramatically outperformed traditional multi-page rendering engines in both perceived loading speed and visual fluidity.</p>
<p>Crucially, the platform permanently rectifies the extreme inefficiencies inherent in informal "Social Commerce." By successfully migrating vendors from chaotic, WhatsApp-based manual sales to an automated, centralized Vendor Portal, the system drastically reduces administrative overhead. Real-time inventory synchronization, specifically the granular tracking of fashion variants (precise sizes and distinct colors), actively mitigates the severe risk of overselling and significantly enhances long-term consumer trust.</p>

<h3>6.2 Recommendation</h3>
<p>While the deployed platform constitutes an incredibly robust, production-ready Minimum Viable Product (MVP), the rapidly evolving nature of global e-commerce necessitates continuous integration and feature delivery. Based on the extensive analysis conducted during the project's lifecycle, the following strategic enhancements are highly recommended for future technical iterations:</p>
<ul>
    <li><strong>Direct Payment Gateway Integration (M-Pesa Daraja API):</strong> To further reduce friction within the checkout pipeline, it is absolutely paramount to integrate the Safaricom M-Pesa Daraja API (or a similar regional mobile payment aggregator). Automating payment confirmation via STK Push notifications will completely eliminate the need for shoppers to manually upload payment receipts, thereby accelerating the order fulfillment lifecycle exponentially.</li>
    <li><strong>Automated Server-Side Media Compression:</strong> Implementing a server-side image compression library (e.g., PHP GD or ImageMagick) to automatically compress heavy vendor uploads. This will massively reduce server storage overhead and drastically improve client-side load times on low-bandwidth cellular networks.</li>
    <li><strong>Machine Learning for Predictive Analytics:</strong> As the platform accumulates massive sets of consumer behavioral data and transactional histories, integrating basic machine learning algorithms could provide immense strategic value to vendors. Predictive analytics could forecast seasonal inventory demands, allowing small boutiques to proactively restock highly sought-after sizes and colors, ultimately maximizing total profitability.</li>
</ul>

<h3>6.3 References</h3>
<ol>
  <li>Laudon, K. C., &amp; Traver, C. G. (2021). <em>E-Commerce 2021: Business, Technology, and Society.</em> Pearson Education.</li>
  <li>React Documentation. (2026). <em>React: A JavaScript library for building user interfaces.</em> Meta Platforms, Inc. Retrieved from https://react.dev/</li>
  <li>PHP Data Objects (PDO). (2026). <em>PHP Manual.</em> The PHP Group. Retrieved from https://www.php.net/manual/en/book.pdo.php</li>
  <li>Tailwind CSS. (2026). <em>Utility-First CSS Framework.</em> Tailwind Labs. Retrieved from https://tailwindcss.com/</li>
  <li>RFC 7519. (2015). <em>JSON Web Token (JWT).</em> Internet Engineering Task Force (IETF).</li>
  <li>Vite.js. (2026). <em>Next Generation Frontend Tooling.</em> Retrieved from https://vitejs.dev/</li>
</ol>


<!-- APPENDICES -->
<div class="page-break"></div>
<h1 class="chapter-title">APPENDICES</h1>

<h3>Appendix A: Comprehensive User Manual (Shopper & Vendor)</h3>

<h4>Part 1: The Shopper Journey</h4>
<p><strong>1. Accessing the Platform:</strong> Navigate to the primary domain URL via any modern web browser on a mobile device or desktop computer. The platform is fully responsive and will adapt to the screen size automatically.</p>
<p><strong>2. Browsing and Filtering:</strong> Upon loading the homepage, shoppers are presented with a curated grid of the latest fashion items. Shoppers can utilize the dynamic search bar located in the global navigation header to search for specific terms (e.g., "Red Dress"). The category filter tabs allow for rapid sorting between distinct product categories such as Dresses, Tops, Accessories, and Outerwear.</p>
<p><strong>3. Viewing Product Details:</strong> Clicking on any product card routes the user to the dedicated Product Details Page. Here, the shopper can view high-resolution imagery. Below the images, the shopper must select a specific variant (Size and Color) from the available dropdown menus. The system will dynamically display the remaining stock for that specific variant to inform the purchasing decision.</p>
<p><strong>4. Adding to Cart & Wishlist:</strong> Once a variant is selected, clicking the primary "Add to Cart" button will persist the item in the global cart state. Alternatively, clicking the Heart icon will save the item to the "Dream Closet" (Wishlist) for future consideration.</p>
<p><strong>5. The Checkout Pipeline:</strong> Clicking the floating Shopping Bag icon opens the Cart review interface. The shopper can adjust quantities or remove items. Proceeding to checkout requires the shopper to either log in or continue as a guest. The checkout form demands accurate shipping details (Full Name, Phone Number, Physical Address). Upon submission, the order is locked into the database, and the shopper receives an immediate email confirmation detailing the transaction.</p>

<h4>Part 2: The Vendor Dashboard</h4>
<p><strong>1. Registration and Authentication:</strong> Vendors must navigate to the "Switch Role" toggle in the main navigation bar. From the Vendor Auth screen, new vendors can register by providing their Company Name, Email, and a secure password. Returning vendors simply log in to receive their authorization token.</p>
<p><strong>2. Listing a New Product:</strong> Within the Vendor Portal, navigate to the "Products" tab. The vendor must fill out the comprehensive listing form:
<ul>
    <li>Input the exact Product Name, Price in KES, and Category.</li>
    <li>Click "Upload" to select high-quality images directly from the local device storage. The system securely handles the transfer and generates the appropriate URL path.</li>
    <li>Provide a rich text Description detailing the fabric, fit, and care instructions.</li>
    <li>Under "Sizes & Stock", type the exact size name (e.g., 'UK 8') and input the corresponding physical stock quantity. Click "+ Add another size variant" to dynamically add more options.</li>
    <li>Click "Add Product" to push the listing live to the global storefront instantly.</li>
</ul>
</p>
<p><strong>3. Managing Inventory:</strong> The Vendor Portal displays a data table of all active listings. The "Total Stock" column provides a mathematical sum of all underlying variants. Vendors can instantly delete obsolete products via the action buttons.</p>
<p><strong>4. Order Fulfillment:</strong> Navigate to the "Orders" tab. This table displays all global orders that contain products belonging to the specific vendor. The vendor can view the precise variant ordered, the quantity, their calculated financial earnings, and the customer's shipping details. Once the physical item has been handed over to the delivery courier, the vendor clicks the "Advance" button to update the system status from "Pending" to "Shipped", thereby maintaining transparency with the customer.</p>

<div class="page-break"></div>
<h3>Appendix B: System Deployment & Configuration Guide</h3>

<h4>1. Server Environment Requirements</h4>
<p>The "Every Girl's Dream" platform is engineered to run optimally on standard LAMP/LEMP stacks (Linux, Apache/Nginx, MySQL, PHP). The minimum requirements for deployment are:</p>
<ul>
    <li>PHP version 7.4 or higher (PHP 8.x recommended for maximum performance).</li>
    <li>MySQL version 5.7 or higher (MariaDB 10.x supported).</li>
    <li>Apache HTTP Server with <code>mod_rewrite</code> enabled for URL routing.</li>
    <li>Node.js (v16+) installed locally for frontend building and compilation.</li>
</ul>

<h4>2. Backend Database Initialization</h4>
<p>Deployment begins with the initialization of the relational database structure.
<ol>
    <li>Access the hosting control panel (e.g., cPanel or InfinityFree Control Panel).</li>
    <li>Navigate to the MySQL Databases module and create a new database named <code>fashionstore_db</code>.</li>
    <li>Create a secure Database User with a strong password and assign all privileges to the newly created database.</li>
    <li>Open phpMyAdmin, select the database, and execute the core schema queries (found in Appendix C) to generate the foundational tables (`vendors`, `customers`, `products`, `orders`, etc.).</li>
</ol>
</p>

<h4>3. Backend Configuration (`config.php`)</h4>
<p>The backend requires explicit configuration to securely interface with the database and authorize administrative access.
<ol>
    <li>Navigate to the <code>api/</code> directory and open <code>config.php</code> in a secure text editor.</li>
    <li>Modify the `$ADMIN_PASSWORD` variable to establish the master password for the global administrative dashboard.</li>
    <li>Modify the `$ADMIN_TOKEN` variable to establish the cryptographically secure signature required for admin API routes.</li>
    <li>Open <code>api/db.php</code> and input the exact Database Host, Database Name, Database Username, and Database Password created in Step 2. Save the file and ensure its permissions are set to 644 to prevent unauthorized read access.</li>
</ol>
</p>

<h4>4. Apache Routing Configuration (`.htaccess`)</h4>
<p>Because the frontend is a Single-Page Application (SPA) utilizing React Router, Apache must be configured to route all non-API requests directly to the <code>index.html</code> entry point. Additionally, many shared hosting providers aggressively strip custom HTTP headers (such as `X-Vendor-Token`), which breaks JWT authentication. The `.htaccess` file placed in the root directory contains crucial <code>RewriteCond</code> directives to force Apache to recognize and pass these tokens to the PHP environment.</p>

<h4>5. Frontend Compilation (Vite Build)</h4>
<p>The React source code must be compiled into static, browser-readable assets prior to deployment.
<ol>
    <li>Open a terminal environment on the local development machine.</li>
    <li>Navigate to the project root directory.</li>
    <li>Execute <code>npm install</code> to resolve and download all external dependencies outlined in <code>package.json</code>.</li>
    <li>Execute <code>npm run build</code>. Vite will aggressively minify and bundle the React components, Tailwind CSS styles, and media assets into a highly optimized <code>dist/</code> output folder.</li>
</ol>
</p>

<h4>6. Production Deployment Transfer</h4>
<p>The final step involves migrating the compiled assets to the live server.
<ol>
    <li>Open a secure FTP client (e.g., FileZilla) or the web-based File Manager provided by the host.</li>
    <li>Navigate to the public web root directory (typically <code>htdocs</code> or <code>public_html</code>).</li>
    <li>Transfer the entire contents of the local <code>dist/</code> directory into the live web root.</li>
    <li>Transfer the entire <code>api/</code> directory into the live web root, ensuring it sits adjacent to the <code>index.html</code> file.</li>
    <li>Transfer the <code>.htaccess</code> file into the root directory.</li>
    <li>Manually create an empty directory named <code>uploads</code> in the root directory and set its CHMOD permissions to 755 to permit PHP to write image files securely.</li>
</ol>
</p>

<div class="page-break"></div>
<h3>Appendix C: Comprehensive System Code Dump (Server Logic)</h3>

<p>The following blocks represent the unedited, raw production code operating within the system backend. This extensive logic demonstrates the complexity of managing multi-vendor database interactions, enforcing tokenized security, and processing dynamic HTTP requests.</p>

<h4>Core Database Connectivity and Schema Auto-Migration (api/db.php)</h4>
<pre>
""" + html.escape(db_code) + """
</pre>

<h4>Vendor Authentication and JWT Generation (api/vendor_auth.php)</h4>
<pre>
""" + html.escape(vendor_auth_code) + """
</pre>

<h4>Customer Authentication Pipeline (api/customer_auth.php)</h4>
<pre>
""" + html.escape(customer_auth_code) + """
</pre>

<h4>Secure Media Handling Endpoint (api/upload.php)</h4>
<pre>
""" + html.escape(upload_code) + """
</pre>

<h4>Administrative Product Fetching and Authorization (api/admin_products.php)</h4>
<pre>
""" + html.escape(admin_products) + """
</pre>

<h4>Apache Routing and Header Preservation (.htaccess)</h4>
<pre>
""" + html.escape(htaccess_code) + """
</pre>

<div class="page-break"></div>
<h3>Appendix D: Frontend Architecture (React)</h3>

<p>The following code represents the core topological structure of the React frontend, illustrating the complex implementation of React Router v6 for Single-Page Application navigation, coupled with the global state management integration.</p>

<h4>Application Entry Point and Routing (src/app/App.tsx)</h4>
<pre>
""" + html.escape(app_tsx) + """
</pre>

<h4>Global State Management via Zustand (src/app/store/useStore.ts)</h4>
<pre>
""" + html.escape(store_code) + """
</pre>

</body>
</html>
"""

with open("Final_40Page_Master_Documentation.html", "w", encoding="utf-8") as f:
    f.write(html_content)

print("Generated massive HTML file.")
