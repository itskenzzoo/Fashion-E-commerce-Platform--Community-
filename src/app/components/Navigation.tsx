import { ShoppingBag, Heart, Search, ArrowLeft } from 'lucide-react';
import logoImg from '../../assets/logo.png';

type NavigationProps = {
  currentPage: string;
  onNavigate: (page: 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'story' | 'admin' | 'customer' | 'vendor') => void;
  canGoBack: boolean;
  onGoBack: () => void;
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  searchCategory: string;
  categories: string[];
  onSearchChange: (value: string) => void;
  onSearchCategoryChange: (value: string) => void;
  onSubmitSearch: () => void;
  onSwitchRole: () => void;
};

export function Navigation({
  currentPage,
  onNavigate,
  canGoBack,
  onGoBack,
  cartCount,
  wishlistCount,
  searchQuery,
  searchCategory,
  categories,
  onSearchChange,
  onSearchCategoryChange,
  onSubmitSearch,
  onSwitchRole,
}: NavigationProps) {
  return (
    <header className="hidden md:block sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Back */}
          <div className="flex items-center gap-4">
            {canGoBack && (
              <button 
                onClick={onGoBack}
                className="p-2 bg-stone-100 hover:bg-stone-200 rounded-full transition-colors flex items-center justify-center group"
                title="Go Back"
              >
                 <ArrowLeft className="w-5 h-5 text-stone-600 group-hover:text-stone-900 transition-colors" />
              </button>
            )}
            <button 
              onClick={() => onNavigate('home')}
              className="flex items-center space-x-3"
            >
              <img src={logoImg} alt="Every Girl's Dream" className="w-12 h-12 rounded-full" />
              <span className="text-2xl font-display text-stone-900">
                Every Girl's Dream
              </span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl mx-8 hidden lg:block">
            <div className="relative flex items-center bg-stone-100 rounded-full border border-transparent focus-within:bg-white focus-within:border-stone-300 focus-within:shadow-md transition-all">
              <div className="pl-4">
                <Search className="w-5 h-5 text-stone-400" />
              </div>
              <input
                type="text"
                placeholder="Search for styles, trends, or items..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSubmitSearch();
                }}
                className="w-full bg-transparent pl-3 pr-4 py-3 text-sm focus:outline-none placeholder-stone-400 text-stone-900 font-medium"
              />
              <button
                onClick={onSubmitSearch}
                className="mr-1 my-1 px-5 py-2 rounded-full bg-stone-900 hover:bg-pink-600 text-white text-xs uppercase font-bold tracking-widest transition-colors"
              >
                Search
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-7">
            <button
              onClick={() => onNavigate('home')}
              className={`text-sm uppercase tracking-[0.18em] transition-colors ${
                currentPage === 'home' 
                  ? 'text-stone-900 border-b-2 border-stone-900' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('shop')}
              className={`text-sm uppercase tracking-[0.18em] transition-colors ${
                currentPage === 'shop' 
                  ? 'text-stone-900 border-b-2 border-stone-900' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Shop
            </button>
            <button
              onClick={() => onNavigate('story')}
              className={`text-sm uppercase tracking-[0.18em] transition-colors ${
                currentPage === 'story' 
                  ? 'text-stone-900 border-b-2 border-stone-900' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Our Story
            </button>
            <button
              onClick={() => onNavigate('customer')}
              className={`transition-colors text-xs uppercase tracking-[0.18em] ${
                currentPage === 'customer'
                  ? 'text-stone-900 border-b-2 border-stone-900'
                  : 'text-stone-400 hover:text-stone-900'
              }`}
            >
              Shopper Lounge
            </button>
            <button
              onClick={onSwitchRole}
              className="transition-colors text-[10px] font-bold uppercase tracking-widest text-stone-400 hover:text-pink-600 border border-stone-200 hover:border-pink-200 px-3 py-1.5 rounded-full"
            >
              Switch Role
            </button>
          </nav>

          {/* Icons */}
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => onNavigate('customer')}
              className="relative p-2 hover:bg-stone-50 rounded-lg transition-colors group"
              title="My Dream Closet"
            >
              <Heart className="w-6 h-6 text-stone-700 group-hover:text-stone-900" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-stone-900 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => onNavigate('cart')}
              className="relative p-2 hover:bg-stone-50 rounded-lg transition-colors"
            >
              <ShoppingBag className="w-6 h-6 text-stone-700" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-stone-900 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}