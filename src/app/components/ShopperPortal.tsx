import { useEffect, useMemo, useState } from 'react';
import type { CartItem, CustomerSession, WishlistItem } from '../App';
import { ShoppingBag, Heart, MapPin, CreditCard, User, Truck, ChevronRight } from 'lucide-react';

type CustomerOrder = {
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

type ShopperPortalProps = {
  apiBase: string;
  cart: CartItem[];
  wishlist: WishlistItem[];
  session: CustomerSession | null;
  onSessionChange: (session: CustomerSession | null) => void;
  onCartMerge: (cartItems: CartItem[]) => void;
  orders: CustomerOrder[];
  onViewProduct: (product: WishlistItem) => void;
  onNavigateToShop: () => void;
};

const tabs = [
  { id: 'Orders', label: 'Previous Purchases', icon: ShoppingBag },
  { id: 'Order Journey', label: 'Track Order', icon: Truck },
  { id: 'Wishlist', label: 'My Dream Closet', icon: Heart },
  { id: 'Address', label: 'Delivery Locations', icon: MapPin },
  { id: 'Billing', label: 'Payment Methods', icon: CreditCard },
  { id: 'Profile', label: 'Account Details', icon: User },
] as const;

export function ShopperPortal({
  apiBase,
  cart,
  wishlist,
  session,
  onSessionChange,
  onCartMerge,
  orders,
  onViewProduct,
  onNavigateToShop,
}: ShopperPortalProps) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id']>('Orders');
  const [message, setMessage] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [addresses, setAddresses] = useState<
    Array<{ id: number; full_name: string; phone: string; line1: string; city: string; country: string }>
  >([]);
  const [billingMethods, setBillingMethods] = useState<
    Array<{ id: number; method_type: string; provider: string; account_ref: string }>
  >([]);

  const [addressForm, setAddressForm] = useState({
    full_name: '',
    phone: '',
    line1: '',
    city: '',
    country: '',
  });
  const [billingForm, setBillingForm] = useState({
    method_type: 'Card',
    provider: '',
    account_ref: '',
  });
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [editingBillingId, setEditingBillingId] = useState<number | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const userOrders = useMemo(() => {
    if (!session) return [];
    return orders;
  }, [session, orders]);

  useEffect(() => {
    if (!session) return;
    const headers = { 'X-Customer-Token': session.token };
    fetch(`${apiBase}/customer_profile.php`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setProfileName(data.name || '');
          setProfileEmail(data.email || '');
        }
      })
      .catch(() => {});
    fetch(`${apiBase}/customer_addresses.php`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAddresses(Array.isArray(data) ? data : []))
      .catch(() => {});
    fetch(`${apiBase}/customer_billing.php`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setBillingMethods(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [apiBase, session]);

  const handleSignUp = (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!name.trim() || !normalizedEmail || !password.trim()) {
      setMessage('Please fill all required fields.');
      return;
    }

    fetch(`${apiBase}/customer_auth.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'signup',
        name: name.trim(),
        email: normalizedEmail,
        password: password.trim(),
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Signup failed');
        onSessionChange({
          name: data.customer.name,
          email: data.customer.email,
          token: data.token,
        });
        setMessage('Account created. Welcome!');
      })
      .catch((error) => setMessage(error.message));
  };

  const handleSignIn = (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    fetch(`${apiBase}/customer_auth.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'signin',
        email: normalizedEmail,
        password: password.trim(),
        guest_cart: cart,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Sign in failed');
        onSessionChange({
          name: data.customer.name,
          email: data.customer.email,
          token: data.token,
        });
        if (Array.isArray(data.merged_cart)) {
          onCartMerge(data.merged_cart as CartItem[]);
        }
        setMessage('Signed in successfully.');
      })
      .catch((error) => setMessage(error.message));
  };

  const handleResetPassword = (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!newPassword.trim()) {
      setMessage('Enter a new password.');
      return;
    }
    fetch(`${apiBase}/customer_auth.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'forgot',
        email: normalizedEmail,
        new_password: newPassword.trim(),
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to reset password');
        setMode('signin');
        setMessage('Password updated. Please sign in.');
      })
      .catch((error) => setMessage(error.message));
  };

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session) return;
    const res = await fetch(`${apiBase}/customer_profile.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': session.token,
      },
      body: JSON.stringify({ name: profileName, email: profileEmail }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || 'Failed to save profile');
      return;
    }
    onSessionChange({ ...session, name: data.name, email: data.email });
    setMessage('Profile updated.');
  };

  const handleAddAddress = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session) return;
    const res = await fetch(`${apiBase}/customer_addresses.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': session.token,
      },
      body: JSON.stringify(addressForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || 'Failed to add address');
      return;
    }
    setAddresses((prev) => [data, ...prev]);
    setAddressForm({ full_name: '', phone: '', line1: '', city: '', country: '' });
  };

  const handleSaveAddressEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session || !editingAddressId) return;
    const res = await fetch(`${apiBase}/customer_addresses.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': session.token,
      },
      body: JSON.stringify({ id: editingAddressId, ...addressForm }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || 'Failed to update address');
      return;
    }
    setAddresses((prev) => prev.map((a) => (a.id === editingAddressId ? data : a)));
    setEditingAddressId(null);
    setAddressForm({ full_name: '', phone: '', line1: '', city: '', country: '' });
  };

  const handleDeleteAddress = async (id: number) => {
    if (!session) return;
    const res = await fetch(`${apiBase}/customer_addresses.php?id=${id}`, {
      method: 'DELETE',
      headers: { 'X-Customer-Token': session.token },
    });
    if (!res.ok) return;
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAddBilling = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session) return;
    const res = await fetch(`${apiBase}/customer_billing.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': session.token,
      },
      body: JSON.stringify(billingForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || 'Failed to add billing');
      return;
    }
    setBillingMethods((prev) => [data, ...prev]);
    setBillingForm({ method_type: 'Card', provider: '', account_ref: '' });
  };

  const handleSaveBillingEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session || !editingBillingId) return;
    const res = await fetch(`${apiBase}/customer_billing.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Customer-Token': session.token,
      },
      body: JSON.stringify({ id: editingBillingId, ...billingForm }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || 'Failed to update billing');
      return;
    }
    setBillingMethods((prev) => prev.map((b) => (b.id === editingBillingId ? data : b)));
    setEditingBillingId(null);
    setBillingForm({ method_type: 'Card', provider: '', account_ref: '' });
  };

  const handleDeleteBilling = async (id: number) => {
    if (!session) return;
    const res = await fetch(`${apiBase}/customer_billing.php?id=${id}`, {
      method: 'DELETE',
      headers: { 'X-Customer-Token': session.token },
    });
    if (!res.ok) return;
    setBillingMethods((prev) => prev.filter((b) => b.id !== id));
  };

  if (!session) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-stone-50 px-4 py-12">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 md:p-12 shadow-2xl max-w-md w-full relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100 rounded-full blur-3xl -mx-10 -my-10 opacity-50 pointer-events-none"></div>
          
          <h1 className="font-display font-black text-4xl text-stone-900 mb-2 tracking-tight">Shopper Lounge</h1>
          <p className="font-medium text-stone-500 mb-8">
            Access your orders, dream closet, and fast-checkout details.
          </p>

          <div className="flex bg-stone-100 p-1 rounded-xl mb-8">
            <button
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold uppercase tracking-widest transition-all ${mode === 'signin' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
              onClick={() => { setMode('signin'); setMessage(null); }}
            >
              Log In
            </button>
            <button
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold uppercase tracking-widest transition-all ${mode === 'signup' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
              onClick={() => { setMode('signup'); setMessage(null); }}
            >
              Sign Up
            </button>
          </div>

          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="submit" className="w-full bg-stone-900 hover:bg-pink-600 focus:bg-pink-600 text-white py-4 rounded-xl font-black uppercase tracking-[0.2em] transition-colors shadow-lg mt-2">Create account</button>
            </form>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div className="flex justify-end">
                <button type="button" onClick={() => setMode('forgot')} className="text-xs font-bold text-stone-500 hover:text-pink-600 transition-colors uppercase tracking-widest">Forgot Password?</button>
              </div>
              <button type="submit" className="w-full bg-stone-900 hover:bg-pink-600 focus:bg-pink-600 text-white py-4 rounded-xl font-black uppercase tracking-[0.2em] transition-colors shadow-lg mt-2">Sign in</button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input className="w-full bg-stone-50 border border-transparent focus:bg-white focus:ring-2 focus:ring-pink-500 rounded-xl px-4 py-3 text-sm transition-all outline-none font-medium" placeholder="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <div className="flex justify-end">
                <button type="button" onClick={() => setMode('signin')} className="text-xs font-bold text-stone-500 hover:text-pink-600 transition-colors uppercase tracking-widest">Back to Login</button>
              </div>
              <button type="submit" className="w-full bg-stone-900 hover:bg-pink-600 focus:bg-pink-600 text-white py-4 rounded-xl font-black uppercase tracking-[0.2em] transition-colors shadow-lg mt-2">Reset password</button>
            </form>
          )}

          {message && <p className="mt-6 text-sm font-medium text-center text-red-500 bg-red-50 py-3 rounded-lg border border-red-100">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-12 flex flex-col md:flex-row gap-8 lg:gap-12">
        
        {/* Left Sidebar - Carrefour Style */}
        <div className="w-full md:w-72 flex-shrink-0">
          <div className="bg-stone-900 text-white rounded-3xl p-8 shadow-xl mb-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl -mx-10 -my-10 opacity-10 pointer-events-none"></div>
             <p className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-1">Welcome back</p>
             <h1 className="font-display font-black text-2xl truncate mb-1">{session.name}</h1>
             <p className="text-xs font-medium text-stone-400 truncate">{session.email}</p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
             <nav className="flex flex-col">
               {tabs.map((tab) => {
                 const Icon = tab.icon;
                 const isActive = activeTab === tab.id;
                 return (
                   <button
                     key={tab.id}
                     onClick={() => setActiveTab(tab.id)}
                     className={`flex items-center justify-between px-6 py-4 w-full text-left transition-all border-l-4 ${
                       isActive 
                         ? 'border-pink-500 bg-pink-50/30 text-stone-900' 
                         : 'border-transparent text-stone-500 hover:bg-stone-50 hover:text-stone-800'
                     }`}
                   >
                     <div className="flex items-center gap-3">
                       <Icon className={`w-5 h-5 ${isActive ? 'text-pink-600' : ''}`} />
                       <span className={`font-bold text-sm ${isActive ? '' : ''}`}>{tab.label}</span>
                     </div>
                     {isActive && <ChevronRight className="w-4 h-4 text-pink-500" />}
                   </button>
                 );
               })}
               <div className="h-px bg-stone-100 mx-6 my-2"></div>
               <button
                 onClick={() => {
                   fetch(`${apiBase}/customer_auth.php`, {
                     method: 'POST',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({ action: 'signout', token: session.token }),
                   }).catch(() => {});
                   onSessionChange(null);
                 }}
                 className="flex items-center gap-3 px-6 py-4 w-full text-left font-bold text-sm text-red-600 hover:bg-red-50 transition-colors border-l-4 border-transparent"
               >
                 Sign Out from Lounge
               </button>
             </nav>
          </div>
        </div>

        {/* Right Content Workspace */}
        <div className="flex-1 bg-white rounded-3xl border border-stone-200 shadow-sm p-6 md:p-10 min-h-[600px]">
          
          {activeTab === 'Orders' && (
            <div className="animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-2xl font-display font-black text-stone-900 mb-6">Purchase History</h2>
              {userOrders.length === 0 ? (
                <div className="text-center py-16 px-4 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
                  <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 font-medium mb-4">You haven't made any purchases yet.</p>
                  <button onClick={onNavigateToShop} className="bg-stone-900 hover:bg-pink-600 text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors">Start Shopping</button>
                </div>
              ) : (
                <div className="space-y-4">
                  {userOrders.map((order) => (
                    <div key={order.id} className="border border-stone-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                      <div className="bg-stone-50 p-4 md:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-1">Order Placed</p>
                          <p className="font-medium text-sm text-stone-900">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-1">Total Amount</p>
                          <p className="font-medium text-sm text-stone-900 underline decoration-pink-500">KES {order.total.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-1">Status</p>
                          <div className={`px-3 py-1 inline-flex text-xs font-bold uppercase tracking-wider rounded-full ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {order.status}
                          </div>
                        </div>
                        <div>
                          <button
                            className="bg-white border border-stone-300 hover:border-stone-900 hover:bg-stone-900 hover:text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors"
                            onClick={() => setExpandedOrderId((prev) => (prev === order.id ? null : order.id))}
                          >
                            {expandedOrderId === order.id ? 'Hide Details' : 'View Order'}
                          </button>
                        </div>
                      </div>
                      
                      {expandedOrderId === order.id && (
                        <div className="p-4 md:p-6 bg-white border-t border-stone-100 divide-y divide-stone-100">
                          {order.items.map((item, idx) => (
                            <div key={`${order.id}-${idx}`} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-stone-900 truncate">{item.name}</p>
                                <p className="text-sm font-medium text-stone-500">{item.size} / {item.color}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-stone-500">Qty {item.quantity}</p>
                                <p className="font-bold text-stone-900">KES {(item.unitPrice * item.quantity).toLocaleString()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'Order Journey' && (
            <div className="animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-2xl font-display font-black text-stone-900 mb-6">Track Your Deliveries</h2>
              {userOrders.length === 0 ? (
                <div className="text-center py-16 px-4 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
                  <Truck className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 font-medium mb-4">No active deliveries.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {userOrders.map((order) => (
                    <div key={`journey-${order.id}`} className="border border-stone-200 rounded-2xl p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-6 border-b border-stone-100 pb-4">
                        <p className="font-display font-bold text-lg text-stone-900">Order #{order.id}</p>
                        <p className="text-sm font-bold bg-stone-100 text-stone-600 px-3 py-1 rounded-full uppercase tracking-widest">{order.status}</p>
                      </div>
                      <div className="relative">
                        <div className="absolute top-1/2 left-0 right-0 h-1 bg-stone-100 -translate-y-1/2 z-0"></div>
                        <div className="relative z-10 grid grid-cols-4 gap-2 text-center">
                          {(['Placed', 'Processing', 'Shipped', 'Delivered'] as const).map((step, idx) => {
                            const statuses: Array<'Placed' | 'Processing' | 'Shipped' | 'Delivered'> = ['Placed', 'Processing', 'Shipped', 'Delivered'];
                            const active = statuses.indexOf(step) <= statuses.indexOf(order.status);
                            return (
                              <div key={`${order.id}-${step}`} className="flex flex-col items-center">
                                 <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs outline outline-4 outline-white ${active ? 'bg-pink-600 text-white' : 'bg-stone-200 text-stone-400'}`}>
                                    {idx + 1}
                                 </div>
                                 <span className={`mt-2 font-bold uppercase tracking-widest text-[10px] sm:text-xs ${active ? 'text-stone-900' : 'text-stone-400'}`}>{step}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'Wishlist' && (
            <div className="animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-2xl font-display font-black text-stone-900 mb-6">Dream Closet</h2>
              {wishlist.length === 0 ? (
                <div className="text-center py-16 px-4 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
                  <Heart className="w-12 h-12 text-stone-300 mx-auto mb-4" />
                  <p className="text-stone-500 font-medium">Your closet is empty. Save pieces you love!</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlist.map((item) => (
                    <div key={`wish-${item.id}`} className="group border border-stone-200 rounded-2xl overflow-hidden hover:shadow-xl hover:border-pink-200 transition-all cursor-pointer" onClick={() => onViewProduct(item)}>
                      <div className="aspect-[3/4] relative overflow-hidden bg-stone-100">
                         <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      </div>
                      <div className="p-4 bg-white">
                        <p className="font-bold text-stone-900 truncate mb-1">{item.name}</p>
                        <p className="text-sm font-medium text-pink-600">KES {item.price.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'Profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 max-w-xl">
              <h2 className="text-2xl font-display font-black text-stone-900 mb-6">Account Details</h2>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Full Name</label>
                  <input
                    className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Your Name"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Account Email</label>
                  <input
                    className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    placeholder="Email Address"
                    type="email"
                  />
                </div>
                <button type="submit" className="bg-stone-900 hover:bg-pink-600 text-white rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors shadow-md mt-4">
                  Update Profile
                </button>
              </form>
            </div>
          )}

          {activeTab === 'Address' && (
            <div className="animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-2xl font-display font-black text-stone-900 mb-6">Delivery Locations</h2>
              
              <div className="grid lg:grid-cols-2 gap-8 items-start">
                {/* Form */}
                <form
                  onSubmit={editingAddressId ? handleSaveAddressEdit : handleAddAddress}
                  className="bg-stone-50 p-6 rounded-2xl border border-stone-200 space-y-4"
                >
                  <h3 className="font-bold text-stone-900 mb-2">{editingAddressId ? 'Edit Address' : 'Add New Location'}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <input className="col-span-2 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all" placeholder="Full name (e.g. John Doe)" value={addressForm.full_name} onChange={(e) => setAddressForm((prev) => ({ ...prev, full_name: e.target.value }))} />
                    <input className="col-span-2 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all" placeholder="Phone Number" value={addressForm.phone} onChange={(e) => setAddressForm((prev) => ({ ...prev, phone: e.target.value }))} />
                    <input className="col-span-2 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all" placeholder="House/Apartment, Street Name" value={addressForm.line1} onChange={(e) => setAddressForm((prev) => ({ ...prev, line1: e.target.value }))} />
                    <input className="bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all" placeholder="City (e.g. Nairobi)" value={addressForm.city} onChange={(e) => setAddressForm((prev) => ({ ...prev, city: e.target.value }))} />
                    <input className="bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all" placeholder="Country" value={addressForm.country} onChange={(e) => setAddressForm((prev) => ({ ...prev, country: e.target.value }))} />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 bg-stone-900 hover:bg-pink-600 text-white rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-widest transition-colors shadow-md">
                      {editingAddressId ? 'Save Edits' : 'Save Address'}
                    </button>
                    {editingAddressId && (
                      <button type="button" onClick={() => { setEditingAddressId(null); setAddressForm({ full_name: '', phone: '', line1: '', city: '', country: ''}); }} className="px-4 py-3 bg-stone-200 hover:bg-stone-300 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors">Cancel</button>
                    )}
                  </div>
                </form>

                {/* List */}
                <div className="space-y-4">
                  {addresses.length === 0 ? (
                    <p className="text-stone-500 text-sm font-medium">No saved addresses. Add one to checkout faster!</p>
                  ) : (
                    addresses.map((address) => (
                      <div key={address.id} className="border border-stone-200 rounded-2xl p-5 hover:border-stone-400 transition-colors bg-white">
                        <div className="flex justify-between items-start mb-2">
                           <p className="font-bold text-stone-900">{address.full_name}</p>
                           <div className="flex gap-2">
                              <button onClick={() => {
                                setEditingAddressId(address.id);
                                setAddressForm({
                                  full_name: address.full_name,
                                  phone: address.phone,
                                  line1: address.line1,
                                  city: address.city,
                                  country: address.country,
                                });
                              }} className="text-xs font-bold text-blue-600 hover:text-blue-800 uppercase tracking-wider">Edit</button>
                              <span className="text-stone-300">•</span>
                              <button onClick={() => handleDeleteAddress(address.id)} className="text-xs font-bold text-red-600 hover:text-red-800 uppercase tracking-wider">Delete</button>
                           </div>
                        </div>
                        <div className="text-sm text-stone-600 leading-relaxed font-medium">
                           <p>{address.line1}</p>
                           <p>{address.city}, {address.country}</p>
                           <p className="mt-1 text-stone-400 font-bold">{address.phone}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Billing' && (
            <div className="animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-2xl font-display font-black text-stone-900 mb-6">Payment Methods</h2>
              
              <div className="grid lg:grid-cols-2 gap-8 items-start">
                {/* Form */}
                <form
                  onSubmit={editingBillingId ? handleSaveBillingEdit : handleAddBilling}
                  className="bg-stone-50 p-6 rounded-2xl border border-stone-200 space-y-4"
                >
                  <h3 className="font-bold text-stone-900 mb-2">{editingBillingId ? 'Edit Method' : 'Add New Card / M-Pesa'}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <select
                      className="col-span-2 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 font-bold transition-all"
                      value={billingForm.method_type}
                      onChange={(e) => setBillingForm((prev) => ({ ...prev, method_type: e.target.value }))}
                    >
                      <option value="Card">Credit / Debit Card</option>
                      <option value="M-Pesa">M-Pesa Mobile Money</option>
                    </select>
                    <input className="col-span-2 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder={billingForm.method_type === 'M-Pesa' ? 'Provider (e.g. Safaricom)' : 'Name on Card'} value={billingForm.provider} onChange={(e) => setBillingForm((prev) => ({ ...prev, provider: e.target.value }))} />
                    <input className="col-span-2 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder={billingForm.method_type === 'M-Pesa' ? 'Phone Number (+254...)' : 'Card Number (Last 4 digits)'} value={billingForm.account_ref} onChange={(e) => setBillingForm((prev) => ({ ...prev, account_ref: e.target.value }))} />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 bg-stone-900 hover:bg-pink-600 text-white rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-widest transition-colors shadow-md">
                      {editingBillingId ? 'Save Edits' : 'Save Method'}
                    </button>
                    {editingBillingId && (
                      <button type="button" onClick={() => { setEditingBillingId(null); setBillingForm({ method_type: 'Card', provider: '', account_ref: '' }); }} className="px-4 py-3 bg-stone-200 hover:bg-stone-300 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors">Cancel</button>
                    )}
                  </div>
                </form>

                {/* List */}
                <div className="space-y-4">
                  {billingMethods.length === 0 ? (
                    <p className="text-stone-500 text-sm font-medium">No saved payment methods. We'll prompt you at checkout.</p>
                  ) : (
                    billingMethods.map((method) => (
                      <div key={method.id} className="border border-stone-200 rounded-2xl p-5 hover:border-stone-400 transition-colors bg-white flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${method.method_type === 'M-Pesa' ? 'bg-green-100 text-green-600' : 'bg-pink-100 text-pink-600'}`}>
                           <CreditCard className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="font-bold text-stone-900">{method.method_type} <span className="text-stone-400 font-medium ml-1">({method.provider})</span></p>
                           <p className="text-sm font-medium text-stone-500 truncate">{method.account_ref}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                           <button onClick={() => {
                              setEditingBillingId(method.id);
                              setBillingForm({
                                method_type: method.method_type,
                                provider: method.provider,
                                account_ref: method.account_ref,
                              });
                           }} className="text-[10px] font-bold text-stone-400 hover:text-stone-900 uppercase tracking-widest text-right">Edit</button>
                           <button onClick={() => handleDeleteBilling(method.id)} className="text-[10px] font-bold text-red-500 hover:text-red-700 uppercase tracking-widest text-right">Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
      {message && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-6 py-3 rounded-full text-sm font-bold tracking-wider shadow-2xl z-50 animate-in slide-in-from-bottom-5">
           {message}
        </div>
      )}
    </div>
  );
}
