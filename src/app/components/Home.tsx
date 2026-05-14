import { useEffect, useMemo, useState } from 'react';
import { Product } from '../App';
import { ProductCard } from './ProductCard';
import { ChevronRight, Sparkles, TrendingUp } from 'lucide-react';
import { getOptimizedImageUrl } from '../utils';

const API_BASE = import.meta.env.VITE_API_URL;

const fallbackHeroImage =
  'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1920&q=75';

const categoryTiles = [
  {
    label: 'Dresses',
    image:
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Tops',
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Casual Wear',
    image:
      'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Accessories',
    image:
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=800&q=80',
  },
];

type HomeProps = {
  onNavigateToShop: () => void;
  onViewProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isInWishlist: (productId: number) => boolean;
};

export function Home({ onNavigateToShop, onViewProduct, onToggleWishlist, isInWishlist }: HomeProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch(`${API_BASE}/products.php`);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        const data: Product[] = await response.json();
        setProducts(data);
      } catch (_error) {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, []);

  const featuredProducts = useMemo(() => products.slice(0, 8), [products]);
  const trendingProducts = useMemo(() => products.slice(2, 6), [products]);
  
  const heroImages = useMemo(() => {
     if (products.length === 0) return [fallbackHeroImage];
     // Shuffle the array so it's a random mix every time
     const shuffled = [...products].sort(() => 0.5 - Math.random());
     return shuffled.map(p => getOptimizedImageUrl(p.image)).filter(Boolean);
  }, [products]);

  useEffect(() => {
     if (heroImages.length <= 1) return;
     const interval = setInterval(() => {
        setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
     }, 4000);
     return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <div className="bg-stone-50">
      <section className="bg-pink-600 text-white text-center py-3 px-4 text-[10px] md:text-xs font-bold tracking-widest uppercase">
        <span className="inline-flex items-center gap-2"><Sparkles className="w-3 h-3"/> Up to 20% off selected pieces this week <Sparkles className="w-3 h-3"/></span>
      </section>

      {/* Hero Banner */}
      <section className="relative h-[70vh] min-h-[500px] w-full overflow-hidden">
        {heroImages.map((img, idx) => (
           <div 
             key={idx} 
             className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === currentHeroIndex ? 'opacity-100 z-0' : 'opacity-0 -z-10'}`}
           >
             <img
               src={img}
               alt="Hero Banner"
               className="w-full h-full object-cover object-center scale-105 transition-transform duration-[10000ms] ease-out hover:scale-110"
             />
           </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-stone-900/80 via-white/10 to-transparent z-10 pointer-events-none" />
        
        <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <div className="max-w-2xl text-white">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-bold uppercase tracking-widest mb-6 shadow-xl">
              <TrendingUp className="w-3 h-3" />
              The Summer Edit
            </div>
            <h1 className="font-display text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter mb-6 text-white drop-shadow-2xl">
              OWN<br/>THE<br/><span className="text-pink-400">SPOTLIGHT</span>
            </h1>
            <p className="text-base md:text-xl font-medium mb-10 text-white/90 drop-shadow max-w-md leading-relaxed">
              Curated fits from top boutique vendors. Step out and make an entrance.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button
                onClick={onNavigateToShop}
                className="w-full sm:w-auto bg-white text-stone-900 hover:bg-pink-500 hover:text-white px-10 py-4 rounded-xl font-bold uppercase tracking-widest transition-all shadow-xl hover:-translate-y-1 inline-flex justify-center items-center gap-2"
              >
                Shop Now
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Slideshow Indicators (only show if not too cramped) */}
        {heroImages.length > 1 && heroImages.length <= 12 && (
           <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              {heroImages.map((_, idx) => (
                 <button 
                   key={idx}
                   onClick={() => setCurrentHeroIndex(idx)}
                   className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentHeroIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/80'}`}
                 />
              ))}
           </div>
        )}
      </section>

      {/* Featured Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="w-12 h-1 bg-pink-500 mb-4"></div>
            <h2 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight text-stone-900">NEW ARRIVALS</h2>
            <p className="text-stone-500 mt-2 font-medium">Fresh drops straight from our vendors.</p>
          </div>
          <button
            onClick={onNavigateToShop}
            className="group hidden md:flex items-center gap-2 text-stone-900 hover:text-pink-600 font-bold uppercase tracking-widest transition-colors"
          >
            Shop All <span className="p-2 rounded-full bg-stone-100 group-hover:bg-pink-100 transition-colors"><ChevronRight className="w-4 h-4" /></span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-10 text-stone-500">Loading products...</div>
        ) : featuredProducts.length === 0 ? (
          <div className="rounded-md border border-stone-200 p-8 text-center text-stone-500">
            No products found in database yet. Add products in Admin and they will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={onViewProduct}
                onToggleWishlist={onToggleWishlist}
                isInWishlist={isInWishlist(product.id)}
              />
            ))}
          </div>
        )}

        <div className="md:hidden mt-6 text-center">
          <button
            onClick={onNavigateToShop}
            className="text-stone-900 hover:text-stone-700 inline-flex items-center gap-1 text-sm uppercase tracking-[0.16em]"
          >
            View All
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-black text-4xl md:text-6xl tracking-tighter text-stone-900 mb-4">SHOP BY CATEGORY</h2>
            <p className="text-stone-500 font-medium">Find your vibe</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categoryTiles.map((category) => (
              <button
                key={category.label}
                onClick={onNavigateToShop}
                className="group relative overflow-hidden rounded-2xl h-64 md:h-96 text-left shadow-lg"
              >
                <img
                  src={getOptimizedImageUrl(category.image)}
                  alt={category.label}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6">
                  <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-xl p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                     <h3 className="font-display font-bold text-xl md:text-2xl tracking-tight text-white mb-1">{category.label}</h3>
                     <p className="text-[10px] md:text-xs text-white uppercase font-bold tracking-widest flex items-center gap-1">
                        Explore <ChevronRight className="w-3 h-3" />
                     </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="mb-12">
          <div className="w-12 h-1 bg-pink-500 mb-4"></div>
          <h2 className="font-display font-black text-4xl md:text-6xl tracking-tighter text-stone-900 mb-2">TRENDING NOW</h2>
          <p className="text-stone-500 font-medium tracking-wide">Most-loved pieces across all our vendors.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {trendingProducts.map((product) => (
            <button
              key={`trend-${product.id}`}
              onClick={() => onViewProduct(product)}
              className="group text-left"
            >
              <div className="relative h-96 md:h-[500px] rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src={getOptimizedImageUrl(product.image)}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/90 via-stone-900/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="inline-block bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest text-white mb-4 border border-white/20">
                    {product.vendor_name || 'Trending'}
                  </div>
                  <h3 className="font-display font-bold text-3xl md:text-4xl leading-tight text-white mb-2 line-clamp-2 drop-shadow-md">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-white text-lg font-medium drop-shadow-md">KES {product.price.toLocaleString()}</span>
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white group-hover:bg-white group-hover:text-stone-900 transition-colors">
                      <ChevronRight className="w-5 h-5 ml-1" />
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trust Signals */}
      <section className="bg-stone-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8 text-center">
          <div>
            <h3 className="mb-2 text-white uppercase tracking-[0.16em] text-xs">Free Delivery</h3>
            <p className="text-stone-300 text-sm">On orders over KES 5,000 within Nairobi</p>
          </div>
          <div>
            <h3 className="mb-2 text-white uppercase tracking-[0.16em] text-xs">Secure Payment</h3>
            <p className="text-stone-300 text-sm">M-Pesa and card payments accepted</p>
          </div>
          <div>
            <h3 className="mb-2 text-white uppercase tracking-[0.16em] text-xs">Easy Returns</h3>
            <p className="text-stone-300 text-sm">30-day hassle-free return policy</p>
          </div>
        </div>
      </section>

      <section className="bg-stone-950 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center border-t border-stone-800 pt-8 mt-4">
          <p className="text-stone-500 text-[10px] md:text-xs tracking-[0.2em] uppercase font-bold">
            Every Girl's Dream LLC, established 2026. Powered by Look Good Inc.
          </p>
        </div>
      </section>
    </div>
  );
}