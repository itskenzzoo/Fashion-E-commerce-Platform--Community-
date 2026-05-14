import { useEffect, useState } from 'react';
import { Product } from '../App';
import { ProductCard } from './ProductCard';
import { SlidersHorizontal, X } from 'lucide-react';

type ShopProps = {
  onViewProduct: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isInWishlist: (productId: number) => boolean;
  searchQuery?: string;
  searchCategory?: string;
};

export function Shop({
  onViewProduct,
  onToggleWishlist,
  isInWishlist,
  searchQuery = '',
  searchCategory = 'All',
}: ShopProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedVendor, setSelectedVendor] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<string>('All');
  const [showFilters, setShowFilters] = useState(false);

  const vendors = [
    'All',
    ...Array.from(new Set(products.map((product) => product.vendor_name).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b)
    ),
  ];

  const vendorProducts = selectedVendor === 'All' ? products : products.filter(p => p.vendor_name === selectedVendor);

  const categories = [
    'All',
    ...Array.from(new Set(vendorProducts.map((product) => product.category).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b)
    ),
  ];
  
  const sizes = [
    'All',
    ...Array.from(new Set(vendorProducts.flatMap((product) => product.sizes || []).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b)
    ),
  ];
  
  const colors = [
    'All',
    ...Array.from(new Set(vendorProducts.flatMap((product) => product.colors || []).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b)
    ),
  ];

  const priceRanges = ['All', 'Under 2000', '2000-3500', 'Over 3500'];

  useEffect(() => {
    if (searchCategory && searchCategory !== 'All') {
      setSelectedCategory(searchCategory);
    }
  }, [searchCategory]);
  
  // Re-adjust category if current one not in list
  useEffect(() => {
     if (selectedCategory !== 'All' && !categories.includes(selectedCategory)) {
        setSelectedCategory('All');
     }
  }, [selectedVendor, categories, selectedCategory]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // PHP API served by XAMPP (adjust path if your folder name changes)
        const response = await fetch(`${import.meta.env.VITE_API_URL}/products.php`);

        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data: Product[] = await response.json();
        setProducts(data);
      } catch (err) {
        setError('Unable to load products. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, []);

  const filteredProducts = products.filter(product => {
    const categoryMatch = selectedCategory === 'All' || product.category === selectedCategory;
    const vendorMatch = selectedVendor === 'All' || product.vendor_name === selectedVendor;
    const sizeMatch = selectedSize === 'All' || (product.sizes && product.sizes.includes(selectedSize));
    const colorMatch = selectedColor === 'All' || (product.colors && product.colors.includes(selectedColor));
    const query = searchQuery.trim().toLowerCase();
    const searchMatch =
      query === '' ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);
    
    let priceMatch = true;
    if (priceRange === 'Under 2000') {
      priceMatch = product.price < 2000;
    } else if (priceRange === '2000-3500') {
      priceMatch = product.price >= 2000 && product.price <= 3500;
    } else if (priceRange === 'Over 3500') {
      priceMatch = product.price > 3500;
    }

    return categoryMatch && vendorMatch && sizeMatch && colorMatch && priceMatch && searchMatch;
  });

  return (
    <div className="bg-stone-50 min-h-screen pb-12">
      {/* Header Banner */}
      <div className="bg-stone-900 border-b border-stone-200 py-12 px-4 sm:px-6 lg:px-8 mb-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-600/20 to-transparent"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <p className="text-pink-400 text-xs font-bold uppercase tracking-widest mb-2">Explore</p>
          <h1 className="font-display font-black text-4xl md:text-6xl text-white tracking-tighter mb-2">THE EDIT</h1>
          <p className="text-stone-300 font-medium">Curated fits from our top vendors.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      {/* Filter Toggle (Mobile) */}
      <div className="md:hidden mb-6">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-full bg-white border border-stone-300 rounded-lg px-4 py-3 flex items-center justify-between"
        >
          <span className="flex items-center gap-2 text-stone-700">
            <SlidersHorizontal className="w-5 h-5" />
            Filters
          </span>
          {showFilters ? <X className="w-5 h-5" /> : <span className="text-stone-500">→</span>}
        </button>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <aside className={`
          ${showFilters ? 'block' : 'hidden'} md:block
          w-full md:w-64 flex-shrink-0
          mb-6 md:mb-0
        `}>
          <div className="bg-white border border-stone-200 rounded-lg p-6 sticky top-20">
            {/* Vendor Filter */}
            {vendors.length > 2 && (
              <div className="mb-6">
                <h3 className="mb-3 text-stone-800 font-bold uppercase tracking-widest text-xs">Boutique</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {vendors.map((vendor) => (
                    <button
                      key={vendor}
                      onClick={() => setSelectedVendor(vendor)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm border ${
                        selectedVendor === vendor
                          ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                          : 'bg-stone-50 text-stone-600 border-transparent hover:border-stone-200 hover:bg-white'
                      }`}
                    >
                      {vendor}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Category Filter */}
            <div className="mb-6">
              <h3 className="mb-3 text-stone-800 font-bold uppercase tracking-widest text-xs">Category</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm border ${
                      selectedCategory === category
                        ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                        : 'bg-stone-50 text-stone-600 border-transparent hover:border-stone-200 hover:bg-white'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes Filter */}
            {sizes.length > 1 && (
            <div className="mb-6">
              <h3 className="mb-3 text-stone-800 font-bold uppercase tracking-widest text-xs">Size</h3>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 rounded-lg transition-all font-bold text-xs border ${
                      selectedSize === size
                        ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            )}

            {/* Colors Filter */}
            {colors.length > 1 && (
            <div className="mb-6">
              <h3 className="mb-3 text-stone-800 font-bold uppercase tracking-widest text-xs">Color</h3>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 py-1.5 rounded-lg transition-all font-bold text-xs border ${
                      selectedColor === color
                        ? 'border-pink-600 bg-pink-50 text-pink-700 shadow-sm'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-white'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
            )}

            {/* Price Filter */}
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">Price (KES)</h3>
              <div className="space-y-2">
                {priceRanges.map((range) => (
                  <button
                    key={range}
                    onClick={() => setPriceRange(range)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl transition-all font-medium text-sm border ${
                      priceRange === range
                        ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                        : 'bg-stone-50 text-stone-600 border-transparent hover:border-stone-200 hover:bg-white'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-stone-600">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-16 text-stone-500 font-medium">Loading the heat...</div>
          ) : error ? (
            <div className="text-center py-16 text-red-600">{error}</div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-x-6 md:gap-y-10">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewProduct={onViewProduct}
                  onToggleWishlist={onToggleWishlist}
                  isInWishlist={isInWishlist(product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-stone-500 text-lg">No products found matching your filters.</p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedVendor('All');
                  setSelectedSize('All');
                  setSelectedColor('All');
                  setPriceRange('All');
                }}
                className="mt-4 text-amber-700 hover:text-amber-800"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}