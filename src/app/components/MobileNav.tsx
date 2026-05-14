import { Home, ShoppingBag, Store, User } from 'lucide-react';

type MobileNavProps = {
  currentPage: string;
  onNavigate: (page: 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'story' | 'admin' | 'customer' | 'vendor') => void;
  cartCount: number;
  wishlistCount: number;
};

export function MobileNav({ currentPage, onNavigate, cartCount, wishlistCount }: MobileNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 z-50 shadow-lg">
      <div className="grid grid-cols-4 h-16">
        <button
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center space-y-1 ${
            currentPage === 'home' ? 'text-amber-700' : 'text-stone-600'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-xs">Home</span>
        </button>
        
        <button
          onClick={() => onNavigate('shop')}
          className={`flex flex-col items-center justify-center space-y-1 ${
            currentPage === 'shop' ? 'text-amber-700' : 'text-stone-600'
          }`}
        >
          <Store className="w-5 h-5" />
          <span className="text-xs">Shop</span>
        </button>
        
        <button
          onClick={() => onNavigate('cart')}
          className={`flex flex-col items-center justify-center space-y-1 relative ${
            currentPage === 'cart' ? 'text-amber-700' : 'text-stone-600'
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute top-2 right-6 bg-amber-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {cartCount}
            </span>
          )}
          <span className="text-xs">Cart</span>
        </button>
        
        <button
          onClick={() => onNavigate('customer')}
          className={`flex flex-col items-center justify-center space-y-1 ${
            currentPage === 'customer' ? 'text-amber-700' : 'text-stone-600'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-xs">Me</span>
        </button>
      </div>
    </nav>
  );
}