import { useEffect, useState } from 'react';
import { Product } from '../App';
import { getOptimizedImageUrl } from '../utils';
import { Heart, ShoppingBag, Star, Truck, Shield, RotateCcw } from 'lucide-react';

type ProductDetailProps = {
  product: Product;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onToggleWishlist: (product: Product) => void;
  isInWishlist: boolean;
  orders?: Array<{ items: Array<{ productId: number }> }>;
};

type Review = {
  id: number;
  product_id: number;
  name: string;
  rating: number;
  comment: string;
  created_at: string;
};

export function ProductDetail({ product, onAddToCart, onToggleWishlist, isInWishlist, orders = [] }: ProductDetailProps) {
  const API_BASE = import.meta.env.VITE_API_URL;
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [stockBySize, setStockBySize] = useState<Record<string, number>>({});
  const [isLoadingInventory, setIsLoadingInventory] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const displayImage = product.images && product.images.length > 0 ? product.images[activeImageIndex] : product.image;

  const handleAddToCart = () => {
    if ((stockBySize[selectedSize] ?? 0) <= 0) return;
    onAddToCart(product, selectedSize, selectedColor);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  useEffect(() => {
    const loadInventory = async () => {
      try {
        setIsLoadingInventory(true);
        const response = await fetch(`${API_BASE}/inventory.php?product_id=${product.id}`);
        if (!response.ok) {
          throw new Error('Failed to load inventory');
        }
        const data: { stock_by_size?: Record<string, number> } = await response.json();
        setStockBySize(data.stock_by_size ?? {});
      } catch (_error) {
        setStockBySize({});
      } finally {
        setIsLoadingInventory(false);
      }
    };
    loadInventory();
  }, [product.id]);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        setIsLoadingReviews(true);
        setReviewError(null);

        const response = await fetch(`${API_BASE}/reviews.php?product_id=${product.id}`);

        if (!response.ok) {
          throw new Error('Failed to load reviews');
        }

        const data: Review[] = await response.json();
        setReviews(data);
      } catch (error) {
        setReviewError('Unable to load reviews right now.');
      } finally {
        setIsLoadingReviews(false);
      }
    };

    loadReviews();
  }, [product.id]);

  const handleSubmitReview = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!reviewName || !reviewComment) {
      return;
    }

    try {
      setReviewError(null);

      const response = await fetch(`${API_BASE}/reviews.php`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            product_id: product.id,
            name: reviewName,
            rating: reviewRating,
            comment: reviewComment,
          }),
        });

      if (!response.ok) {
        throw new Error('Failed to submit review');
      }

      const newReview: Review = await response.json();
      setReviews((prev) => [newReview, ...prev]);
      setReviewName('');
      setReviewRating(5);
      setReviewComment('');
    } catch (error) {
      setReviewError('Unable to submit your review. Please try again.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-20 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-in slide-in-from-right">
          ✓ Added to cart!
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8 md:gap-12">
        {/* Product Images */}
        <div>
          <div className="aspect-[3/4] bg-stone-100 rounded-2xl overflow-hidden mb-4 relative group">
            <img
              src={getOptimizedImageUrl(displayImage)}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-24 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                    activeImageIndex === idx ? 'border-amber-600 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={getOptimizedImageUrl(img)} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium tracking-wider uppercase text-amber-600">{product.category}</span>
              <span className="text-xs px-2 py-1 bg-stone-100 text-stone-600 rounded">Sold by: {product.vendor_name}</span>
            </div>
            <h1 className="text-3xl md:text-5xl mt-2 mb-3 font-display tracking-tight text-stone-900">{product.name}</h1>
            
            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating)
                        ? 'fill-yellow-500 text-yellow-500'
                        : 'text-stone-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-stone-600">
                {product.rating} ({product.reviews} reviews)
              </span>
            </div>

            <p className="text-3xl text-amber-700 mb-6">KES {product.price.toLocaleString()}</p>
          </div>

          <div className="border-t border-stone-200 pt-6 mb-6">
            <p className="text-stone-700 mb-6">{product.description}</p>

            {/* Size Selection */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-stone-800">Size</h3>
                <button className="text-sm text-amber-700 hover:text-amber-800">Size Guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const stock = stockBySize[size] ?? 0;
                  const isSoldOut = !isLoadingInventory && stock <= 0;
                  return (
                    <button
                      key={size}
                      disabled={isSoldOut}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border rounded-lg transition-colors ${
                        selectedSize === size
                          ? 'border-amber-600 bg-amber-50 text-amber-800'
                          : 'border-stone-300 hover:border-stone-400 text-stone-700'
                      } ${isSoldOut ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      {size} {!isLoadingInventory && <span className="text-xs">({stock})</span>}
                    </button>
                  );
                })}
              </div>
              {!isLoadingInventory && (stockBySize[selectedSize] ?? 0) <= 0 && (
                <p className="text-sm text-red-600 mt-2">Selected size is sold out.</p>
              )}
            </div>

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
            <div className="mb-6">
              <h3 className="font-medium mb-3 text-stone-800">Color</h3>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 border rounded-lg transition-colors ${
                      selectedColor === color
                        ? 'border-amber-600 bg-amber-50 text-amber-800'
                        : 'border-stone-300 hover:border-stone-400 text-stone-700'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={(stockBySize[selectedSize] ?? 0) <= 0}
                className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg"
              >
                <ShoppingBag className="w-5 h-5" />
                {(stockBySize[selectedSize] ?? 0) <= 0 ? 'Sold Out' : 'Add to Cart'}
              </button>
              <button
                onClick={() => onToggleWishlist(product)}
                className={`px-6 py-3 border rounded-lg transition-colors ${
                  isInWishlist
                    ? 'border-amber-600 bg-amber-50'
                    : 'border-stone-300 hover:border-stone-400'
                }`}
                title="My Dream Closet"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isInWishlist ? 'fill-amber-600 text-amber-600' : 'text-stone-700'
                  }`}
                />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-200">
              <div className="text-center">
                <Truck className="w-6 h-6 mx-auto mb-2 text-amber-600" />
                <p className="text-xs text-stone-600">Free Delivery</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 mx-auto mb-2 text-amber-600" />
                <p className="text-xs text-stone-600">Secure Payment</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 mx-auto mb-2 text-amber-600" />
                <p className="text-xs text-stone-600">Easy Returns</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 border-t border-stone-200 pt-12">
        <h2 className="text-2xl font-display text-stone-900 mb-8 font-bold">Customer Reviews</h2>

        {/* Reviews list */}
        <div className="space-y-6 mb-12">
          {isLoadingReviews ? (
            <p className="text-stone-500 text-sm">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="text-stone-500 text-sm italic">No reviews yet. Be the first to review this product if you have purchased it!</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="bg-stone-50 rounded-xl p-6 border border-stone-100 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-stone-900 mb-1">{review.name}</p>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating
                              ? 'fill-pink-500 text-pink-500'
                              : 'text-stone-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs uppercase tracking-wider font-bold text-stone-400">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-stone-700 leading-relaxed text-sm">{review.comment}</p>
              </div>
            ))
          )}
        </div>

        {/* Leave a review */}
        <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xl max-w-2xl">
          <h3 className="text-xl font-display font-bold text-stone-900 mb-2">Share your experience</h3>
          {orders.some(order => order.items.some(item => item.productId === product.id)) ? (
            <form onSubmit={handleSubmitReview} className="space-y-5 mt-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Nickname</label>
                <input
                  type="text"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium"
                  placeholder="Fashionista99"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Rating</label>
                <div className="flex items-center gap-1 border border-stone-200 rounded-xl px-4 py-2 w-fit bg-stone-50">
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="bg-transparent text-sm focus:outline-none font-bold text-stone-900 cursor-pointer"
                  >
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} Star{value > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Comment</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium resize-none"
                  rows={4}
                  placeholder="What did you think about the fit, material, and look?"
                  required
                />
              </div>
              {reviewError && (
                <p className="text-sm font-medium text-red-600 bg-red-50 p-3 rounded-lg">{reviewError}</p>
              )}
              <button
                type="submit"
                className="bg-stone-900 hover:bg-pink-600 text-white px-8 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-colors shadow-lg"
              >
                Submit Review
              </button>
            </form>
          ) : (
             <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3">
               <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">🔒</span>
               <p className="text-sm font-medium">To keep our community authentic, only verified purchasers can leave reviews for this item.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}