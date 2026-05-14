import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { Navigation } from './components/Navigation';
import { MobileNav } from './components/MobileNav';
import { ShoppingBag, Sparkles, Store, Search } from 'lucide-react';
import logoImg from '../assets/logo.png';
import { LoadingScreen } from './components/LoadingScreen';

export type { Product, CartItem, WishlistItem, CustomerSession } from './store/useStore';

// Lazy loaded components
const Home = lazy(() => import('./components/Home').then(module => ({ default: module.Home })));
const Shop = lazy(() => import('./components/Shop').then(module => ({ default: module.Shop })));
const ProductDetail = lazy(() => import('./components/ProductDetail').then(module => ({ default: module.ProductDetail })));
const Cart = lazy(() => import('./components/Cart').then(module => ({ default: module.Cart })));
const Checkout = lazy(() => import('./components/Checkout').then(module => ({ default: module.Checkout })));
const OurStory = lazy(() => import('./components/OurStory').then(module => ({ default: module.OurStory })));
const Admin = lazy(() => import('./components/Admin').then(module => ({ default: module.Admin })));
const ShopperPortal = lazy(() => import('./components/ShopperPortal').then(module => ({ default: module.ShopperPortal })));
const VendorPortal = lazy(() => import('./components/VendorPortal').then(module => ({ default: module.VendorPortal })));

function App() {
  const API_BASE = import.meta.env.PROD ? '/api' : 'http://localhost/Fashion%20E-commerce%20Platform%20(Community)/api';
  
  const routerNavigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  let currentPage = 'home';
  if (currentPath.startsWith('/shop')) currentPage = 'shop';
  else if (currentPath.startsWith('/product')) currentPage = 'product';
  else if (currentPath.startsWith('/cart')) currentPage = 'cart';
  else if (currentPath.startsWith('/checkout')) currentPage = 'checkout';
  else if (currentPath.startsWith('/story')) currentPage = 'story';
  else if (currentPath.startsWith('/customer')) currentPage = 'customer';
  else if (currentPath.startsWith('/admin')) currentPage = 'admin';

  const {
    appMode,
    pageHistory,
    cart,
    wishlist,
    selectedProduct,
    allCategories,
    searchQuery,
    searchCategory,
    customerSession,
    vendorSession,
    customerOrders,
    setAppMode,
    goBack,
    addToCart,
    updateQuantity,
    setCart,
    toggleWishlist,
    setWishlist,
    setAllCategories,
    setSearchQuery,
    setSearchCategory,
    setCustomerSession,
    setVendorSession,
    setCustomerOrders,
  } = useStore();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const isInWishlist = (productId: number) => {
    return wishlist.some(item => item.id === productId);
  };

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (appMode !== null) {
        setAppMode(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [appMode, setAppMode]);

  useEffect(() => {
    // Reset to splash screen if they load the root directly
    if (window.location.pathname === '/') {
      setAppMode(null);
    }
  }, [setAppMode]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await fetch(`${API_BASE}/products.php`);
        if (!response.ok) return;
        const data = await response.json();
        const categories = Array.from(
          new Set(data.map((product: any) => product.category).filter(Boolean))
        ).sort((a: string, b: string) => a.localeCompare(b)) as string[];
        setAllCategories(categories);
      } catch (_error) {
        setAllCategories([]);
      }
    };
    loadCategories();
  }, [API_BASE, setAllCategories]);

  useEffect(() => {
    const loadCustomerData = async () => {
      if (!customerSession) {
        setCustomerOrders([]);
        return;
      }
      const headers = { 'X-Customer-Token': customerSession.token };
      const [ordersRes, wishlistRes, cartRes] = await Promise.all([
        fetch(`${API_BASE}/customer_orders.php`, { headers }),
        fetch(`${API_BASE}/customer_wishlist.php`, { headers }),
        fetch(`${API_BASE}/customer_cart.php`, { headers }),
      ]);
      if (ordersRes.ok) {
        const orders = await ordersRes.json();
        setCustomerOrders(Array.isArray(orders) ? orders : []);
      }
      if (wishlistRes.ok) {
        const wish = await wishlistRes.json();
        setWishlist(Array.isArray(wish) ? wish : []);
      }
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCart(Array.isArray(cartData.items) ? cartData.items : []);
      }
    };
    loadCustomerData().catch(() => {});
  }, [API_BASE, customerSession, setCustomerOrders, setWishlist, setCart]);

  useEffect(() => {
    if (!customerSession) return;
    fetch(`${API_BASE}/customer_wishlist.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': customerSession.token,
      },
      body: JSON.stringify({ product_ids: wishlist.map((item) => item.id) }),
    }).catch(() => {});
  }, [API_BASE, customerSession, wishlist]);

  useEffect(() => {
    if (!customerSession) return;
    fetch(`${API_BASE}/customer_cart.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': customerSession.token,
      },
      body: JSON.stringify({ items: cart }),
    }).catch(() => {});
  }, [API_BASE, cart, customerSession]);

  const handleSearchSubmit = () => {
    routerNavigate('/shop');
  };

  const handleCheckout = async (details: any) => {
    if (cart.length === 0) return;
    if (!customerSession?.token) {
      throw new Error('Please sign in before checkout.');
    }

    const response = await fetch(`${API_BASE}/purchase.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_token: customerSession?.token ?? '',
        checkout_details: details,
        payment: {
          method: details.paymentMethod,
          mpesa_reference: details.mpesaReference ?? '',
          bank_reference: details.bankReference ?? '',
        },
        items: cart.map((item) => ({
          product_id: item.id,
          product_name: item.name,
          size: item.selectedSize,
          color: item.selectedColor,
          quantity: item.quantity,
          unit_price: item.price,
        })),
      }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: 'Checkout failed' }));
      throw new Error(data.error || 'Checkout failed');
    }

    if (customerSession) {
      const ordersRes = await fetch(`${API_BASE}/customer_orders.php`, {
        headers: { 'X-Customer-Token': customerSession.token },
      });
      if (ordersRes.ok) {
        const orders = await ordersRes.json();
        setCustomerOrders(Array.isArray(orders) ? orders : []);
      }
    }

    setCart([]);
    routerNavigate('/customer');
  };

  if (currentPage === 'admin') {
    return (
      <div className="min-h-screen bg-stone-50">
        <header className="bg-white border-b border-stone-200 py-4 px-6 fixed top-0 w-full z-50 flex items-center justify-between">
           <div className="font-bold">Every Girl's Dream - Admin</div>
           <button onClick={() => {
             routerNavigate('/');
             setAppMode(null);
           }} className="text-sm font-bold uppercase hover:bg-stone-100 px-4 py-2 rounded-lg">Back</button>
        </header>
        <main className="pt-20">
          <Suspense fallback={<LoadingScreen />}>
            <Admin />
          </Suspense>
        </main>
      </div>
    );
  }

  // 1. Splash Screen
  if (appMode === null) {
    return (
      <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center relative overflow-hidden px-4">
        {/* Admin Login Button */}
        <button
          onClick={() => routerNavigate('/admin')}
          className="absolute top-6 right-6 z-50 text-[10px] font-bold uppercase tracking-widest text-stone-500 hover:text-white transition-colors"
        >
          Admin
        </button>
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-500 rounded-full blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500 rounded-full blur-[120px] opacity-20 translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative z-10 text-center mb-16 max-w-2xl">
           <img src={logoImg} alt="Logo" className="w-24 h-24 rounded-full mx-auto mb-8 shadow-2xl shadow-pink-500/20" />
           <p className="text-pink-400 font-bold uppercase tracking-[0.3em] text-xs mb-4">Welcome To</p>
           <h1 className="text-5xl md:text-7xl font-display font-black text-white mb-6 tracking-tight">Every Girl's Dream</h1>
           <p className="text-stone-400 text-lg md:text-xl font-medium">How do you want to explore the platform today?</p>
        </div>

        <div className="relative z-10 grid md:grid-cols-2 gap-6 w-full max-w-4xl">
           <button 
             onClick={() => {
               window.history.pushState({ mode: 'shopper' }, '');
               setAppMode('shopper');
             }}
             className="group bg-white/10 hover:bg-white/20 border border-white/10 hover:border-pink-500/50 backdrop-blur-md p-10 rounded-3xl text-left transition-all duration-500 hover:-translate-y-2 relative overflow-hidden"
           >
             <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500 rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-700"></div>
             <Sparkles className="w-12 h-12 text-pink-400 mb-6" />
             <h2 className="text-3xl font-display font-black text-white mb-3">I'm a Shopper</h2>
             <p className="text-stone-300 font-medium leading-relaxed">Discover styles, build your dream closet, and purchase from premium boutiques.</p>
           </button>

           <button 
             onClick={() => {
               window.history.pushState({ mode: 'vendor' }, '');
               setAppMode('vendor');
             }}
             className="group bg-white/10 hover:bg-white/20 border border-white/10 hover:border-amber-500/50 backdrop-blur-md p-10 rounded-3xl text-left transition-all duration-500 hover:-translate-y-2 relative overflow-hidden"
           >
             <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500 rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-700"></div>
             <Store className="w-12 h-12 text-amber-400 mb-6" />
             <h2 className="text-3xl font-display font-black text-white mb-3">I'm a Vendor</h2>
             <p className="text-stone-300 font-medium leading-relaxed">Manage your boutique, track statistics, and fulfill orders directly from your dashboard.</p>
           </button>
        </div>
      </div>
    );
  }

  // 2. Vendor Hub
  if (appMode === 'vendor') {
    return (
      <div className="min-h-screen bg-stone-50">
        <header className="bg-white border-b border-stone-200 py-4 px-6 fixed top-0 w-full z-50 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4 text-stone-900">
               <img src={logoImg} alt="Logo" className="w-10 h-10 rounded-full" />
               <div>
                  <h1 className="font-display font-bold text-lg">Vendor Hub</h1>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Every Girl's Dream</p>
               </div>
            </div>
            <button 
              onClick={() => setAppMode(null)}
              className="text-xs font-bold uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors"
            >
              Switch Role
            </button>
        </header>
        <main className="pt-20">
          <Suspense fallback={<LoadingScreen />}>
            <VendorPortal
              apiBase={API_BASE}
              session={vendorSession}
              onSessionChange={setVendorSession}
            />
          </Suspense>
        </main>
      </div>
    );
  }

  // 3. Shopper App Experience
  return (
    <div className="min-h-screen bg-white">
      {/* Desktop Navigation */}
      <Navigation 
        currentPage={currentPage}
        onNavigate={(page) => routerNavigate(page === 'home' ? '/' : `/${page}`)}
        canGoBack={pageHistory.length > 1 || currentPath !== '/'}
        onGoBack={() => routerNavigate(-1)}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        searchQuery={searchQuery}
        searchCategory={searchCategory}
        categories={allCategories}
        onSearchChange={setSearchQuery}
        onSearchCategoryChange={setSearchCategory}
        onSubmitSearch={handleSearchSubmit}
        onSwitchRole={() => setAppMode(null)}
      />

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-50 bg-white border-b border-stone-200 shadow-sm">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <img src={logoImg} alt="Every Girl's Dream" className="w-10 h-10 rounded-full" />
              <span className="ml-2 font-medium text-stone-800">Every Girl's Dream</span>
            </div>
            <button 
              onClick={() => setAppMode(null)}
              className="text-[10px] font-bold uppercase tracking-widest text-stone-500 underline"
            >
              Switch
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search for styles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearchSubmit();
              }}
              className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 md:pb-8">
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={<Home onNavigateToShop={() => routerNavigate('/shop')} onViewProduct={(p) => { useStore.getState().setSelectedProduct(p); routerNavigate(`/product/${p.id}`); }} onToggleWishlist={toggleWishlist} isInWishlist={isInWishlist} />} />
            <Route path="/shop" element={<Shop onViewProduct={(p) => { useStore.getState().setSelectedProduct(p); routerNavigate(`/product/${p.id}`); }} onToggleWishlist={toggleWishlist} isInWishlist={isInWishlist} searchQuery={searchQuery} searchCategory={searchCategory} />} />
            
            <Route path="/product/:id" element={
              selectedProduct ? (
                <ProductDetail product={selectedProduct} onAddToCart={addToCart} onToggleWishlist={toggleWishlist} isInWishlist={isInWishlist(selectedProduct.id)} orders={customerOrders} />
              ) : (
                <div className="pt-20 text-center"><p>Product details loading... please go back to Shop.</p></div>
              )
            } />
            
            <Route path="/cart" element={<Cart cart={cart} onUpdateQuantity={updateQuantity} onProceedToCheckout={() => routerNavigate('/checkout')} />} />
            <Route path="/checkout" element={<Checkout apiBase={API_BASE} cart={cart} session={customerSession} onBackToCart={() => routerNavigate('/cart')} onPlaceOrder={handleCheckout} />} />
            <Route path="/story" element={<OurStory />} />
            <Route path="/customer" element={<ShopperPortal apiBase={API_BASE} cart={cart} wishlist={wishlist} session={customerSession} onSessionChange={setCustomerSession} onCartMerge={setCart} orders={customerOrders} onViewProduct={(p) => { useStore.getState().setSelectedProduct(p); routerNavigate(`/product/${p.id}`); }} onNavigateToShop={() => routerNavigate('/shop')} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileNav 
        currentPage={currentPage}
        onNavigate={(page) => routerNavigate(page === 'home' ? '/' : `/${page}`)}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
      />

      {/* Floating Cart Button for Desktop */}
      <div className="hidden md:block fixed bottom-8 right-8 z-40">
        <button
          onClick={() => routerNavigate('/cart')}
          className="relative bg-amber-600 text-white p-4 rounded-full shadow-xl hover:bg-amber-700 transition-all hover:scale-110"
        >
          <ShoppingBag className="w-6 h-6" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-stone-800 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-medium">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

export default App;