import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { VendorSession } from '../components/VendorPortal';

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  images: string[];
  description: string;
  sizes: string[];
  colors: string[];
  rating: number;
  reviews: number;
  vendor_name: string;
  is_featured?: boolean;
  stock_by_size?: Record<string, number>;
  total_stock?: number;
  is_sold_out?: boolean;
};

export type CartItem = Product & { quantity: number; selectedSize: string; selectedColor: string };
export type WishlistItem = Product;
export type CustomerSession = { name: string; email: string; token: string };

export type Order = {
  id: string;
  createdAt: string;
  total: number;
  paymentStatus?: string;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  items: Array<{
    productId: number;
    name: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
  }>;
  status: 'Placed' | 'Processing' | 'Shipped' | 'Delivered';
};

interface AppState {
  appMode: 'shopper' | 'vendor' | null;
  pageHistory: string[];
  currentPage: string;
  
  cart: CartItem[];
  wishlist: WishlistItem[];
  selectedProduct: Product | null;
  
  allCategories: string[];
  searchQuery: string;
  searchCategory: string;
  
  customerSession: CustomerSession | null;
  vendorSession: VendorSession | null;
  customerOrders: Order[];

  // Actions
  setAppMode: (mode: 'shopper' | 'vendor' | null) => void;
  navigate: (page: string) => void;
  goBack: () => void;
  
  addToCart: (product: Product, size: string, color: string) => void;
  updateQuantity: (id: number, size: string, color: string, quantity: number) => void;
  setCart: (cart: CartItem[]) => void;
  
  toggleWishlist: (product: Product) => void;
  setWishlist: (wishlist: WishlistItem[]) => void;
  
  setSelectedProduct: (product: Product | null) => void;
  
  setAllCategories: (categories: string[]) => void;
  setSearchQuery: (query: string) => void;
  setSearchCategory: (category: string) => void;
  
  setCustomerSession: (session: CustomerSession | null) => void;
  setVendorSession: (session: VendorSession | null) => void;
  setCustomerOrders: (orders: Order[]) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      appMode: null,
      pageHistory: ['home'],
      currentPage: 'home',
      cart: [],
      wishlist: [],
      selectedProduct: null,
      allCategories: [],
      searchQuery: '',
      searchCategory: 'All',
      customerSession: null,
      vendorSession: null,
      customerOrders: [],

      setAppMode: (mode) => set({ 
        appMode: mode, 
        pageHistory: mode === 'vendor' ? ['vendor'] : ['home'],
        currentPage: mode === 'vendor' ? 'vendor' : 'home'
      }),
      navigate: (page) => set((state) => {
        if (state.currentPage === page) return state;
        if (state.currentPage === 'admin' && page !== 'admin' && typeof window !== 'undefined') {
          window.localStorage.removeItem('adminToken');
        }
        const newHistory = [...state.pageHistory, page];
        return { 
          pageHistory: newHistory,
          currentPage: page
        };
      }),
      goBack: () => set((state) => {
        const newHistory = state.pageHistory.length > 1 ? state.pageHistory.slice(0, -1) : state.pageHistory;
        return {
          pageHistory: newHistory,
          currentPage: newHistory[newHistory.length - 1]
        };
      }),

      addToCart: (product, size, color) => set((state) => {
        const existingItem = state.cart.find(
          item => item.id === product.id && item.selectedSize === size && item.selectedColor === color
        );
        if (existingItem) {
          return {
            cart: state.cart.map(item =>
              item.id === product.id && item.selectedSize === size && item.selectedColor === color
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          };
        }
        return {
          cart: [...state.cart, { ...product, quantity: 1, selectedSize: size, selectedColor: color }]
        };
      }),
      updateQuantity: (id, size, color, quantity) => set((state) => {
        if (quantity === 0) {
          return {
            cart: state.cart.filter(item => !(item.id === id && item.selectedSize === size && item.selectedColor === color))
          };
        }
        return {
          cart: state.cart.map(item =>
            item.id === id && item.selectedSize === size && item.selectedColor === color
              ? { ...item, quantity }
              : item
          )
        };
      }),
      setCart: (cart) => set({ cart }),

      toggleWishlist: (product) => set((state) => {
        if (state.wishlist.some(item => item.id === product.id)) {
          return { wishlist: state.wishlist.filter(item => item.id !== product.id) };
        }
        return { wishlist: [...state.wishlist, product] };
      }),
      setWishlist: (wishlist) => set({ wishlist }),

      setSelectedProduct: (product) => set({ selectedProduct: product }),
      setAllCategories: (categories) => set({ allCategories: categories }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSearchCategory: (category) => set({ searchCategory: category }),
      
      setCustomerSession: (session) => set({ customerSession: session }),
      setVendorSession: (session) => set({ vendorSession: session }),
      setCustomerOrders: (orders) => set({ customerOrders: orders }),
    }),
    {
      name: 'every-girls-dream-storage',
      partialize: (state) => ({ 
        appMode: state.appMode,
        customerSession: state.customerSession,
        vendorSession: state.vendorSession,
      }),
    }
  )
);
