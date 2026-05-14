import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../App';
import { getOptimizedImageUrl } from '../utils';

type ProductCardProps = {
  product: Product;
  onViewProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isInWishlist: boolean;
};

export function ProductCard({ product, onViewProduct, onToggleWishlist, isInWishlist }: ProductCardProps) {
  return (
    <div className="group cursor-pointer">
      <div className="relative aspect-[3/4] mb-3 overflow-hidden rounded-md bg-stone-100">
        <img
          src={getOptimizedImageUrl(product.image)}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onClick={() => onViewProduct(product)}
        />
        
        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          className="absolute top-3 right-3 w-9 h-9 bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/80 transition-all shadow-sm z-10"
          title="My Dream Closet"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isInWishlist ? 'fill-pink-500 text-pink-500' : 'text-stone-800'
            }`}
          />
        </button>

        {/* Quick Add Button - Shows on hover (desktop only) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewProduct(product);
          }}
          className="absolute bottom-4 left-4 right-4 bg-white/20 backdrop-blur-md border border-white/50 hover:bg-white/40 text-stone-900 py-3 rounded-xl opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden md:flex items-center justify-center gap-2 shadow-xl z-10"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="text-sm font-semibold tracking-wide">Quick Add</span>
        </button>

        {/* Labels/Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <span className="bg-stone-900/80 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-white shadow-sm">
            {product.category}
          </span>
          {product.is_featured && (
            <span className="bg-pink-500/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-white shadow-sm">
              Trending
            </span>
          )}
        </div>
      </div>

      <div onClick={() => onViewProduct(product)} className="px-1 mt-3">
        <p className="text-[10px] uppercase font-bold tracking-widest text-stone-500 mb-1 line-clamp-1">{product.vendor_name || "Every Girl's Dream"}</p>
        <h3 className="mb-1 text-sm md:text-base font-medium group-hover:text-pink-600 transition-colors text-stone-800 line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-stone-900 font-bold tracking-tight">KES {product.price.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-stone-600">
          <span>⭐ {product.rating}</span>
          <span>({product.reviews})</span>
        </div>
      </div>
    </div>
  );
}