import { useEffect, useState } from 'react';
import type { Product } from '../App';
import { getOptimizedImageUrl } from '../utils';

export type VendorSession = {
  id: number;
  company_name: string;
  email: string;
  balance: number;
  token: string;
};

type VendorPortalProps = {
  apiBase: string;
  session: VendorSession | null;
  onSessionChange: (session: VendorSession | null) => void;
};

export type VendorSalesOrder = {
  id: number;
  order_id: number;
  product_name: string;
  size: string;
  color: string;
  quantity: number;
  line_total: number;
  vendor_earnings: number;
  created_at: string;
  order_status: 'Placed' | 'Processing' | 'Shipped' | 'Delivered' | string;
  payment_method?: string;
  customer_details?: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    country: string;
  } | null;
};

type VendorPayout = {
  id: number;
  amount: number;
  status: string;
  created_at: string;
};

export function VendorPortal({ apiBase, session, onSessionChange }: VendorPortalProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders'>('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<VendorSalesOrder[]>([]);
  const [payouts, setPayouts] = useState<VendorPayout[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // New Product State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [image2, setImage2] = useState('');
  const [image3, setImage3] = useState('');
  const [description, setDescription] = useState('');
  
  const [colors, setColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState('');
  
  const [sizeStock, setSizeStock] = useState<Array<{size: string, stock: string}>>([{ size: 'Standard', stock: '0' }]);

  const addColor = () => {
    if (colorInput.trim() && !colors.includes(colorInput.trim())) {
      setColors([...colors, colorInput.trim()]);
      setColorInput('');
    }
  };
  const removeColor = (c: string) => setColors(colors.filter(col => col !== c));

  const addSizeStock = () => setSizeStock([...sizeStock, { size: '', stock: '0' }]);
  const updateSizeStock = (index: number, field: 'size'|'stock', val: string) => {
    const newArr = [...sizeStock];
    newArr[index][field] = val;
    setSizeStock(newArr);
  };
  const removeSizeStock = (index: number) => {
    if (sizeStock.length > 1) {
      setSizeStock(sizeStock.filter((_, i) => i !== index));
    }
  };

  const loadDashboardData = async () => {
    if (!session) return;
    try {
      setIsLoading(true);
      const res = await fetch(`${apiBase}/vendor_dashboard.php`, {
        headers: { 'X-Vendor-Token': session.token }
      });
      if (res.ok) {
        const data = await res.json();
        setSales(data.sales || []);
        setPayouts(data.payouts || []);
        // Update balance if changed
        if (data.vendor && data.vendor.balance !== session.balance) {
          onSessionChange({ ...session, balance: data.vendor.balance });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProducts = async () => {
    if (!session) return;
    try {
      const res = await fetch(`${apiBase}/vendor_products.php`, {
        headers: { 'X-Vendor-Token': session.token }
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (session) {
      loadDashboardData();
      loadProducts();
    }
  }, [session, activeTab]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    try {
      let endpoint = 'signin';
      if (isRegistering) endpoint = 'signup';
      if (isForgot) endpoint = 'forgot';

      const body = isRegistering 
        ? { action: endpoint, email, password, company_name: companyName }
        : isForgot 
          ? { action: endpoint, email, new_password: password }
          : { action: endpoint, email, password };

      const res = await fetch(`${apiBase}/vendor_auth.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      
      if (isForgot) {
         setSuccessMsg('Password reset successfully! Please sign in.');
         setIsForgot(false);
         setPassword('');
         return;
      }
      
      onSessionChange({
        id: data.vendor.id,
        company_name: data.vendor.company_name,
        email: data.vendor.email,
        balance: data.vendor.balance,
        token: data.token
      });
      setEmail('');
      setPassword('');
      setCompanyName('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    try {
      setError(null);
      const stockMap: Record<string, string> = {};
      const onlySizes: string[] = [];
      sizeStock.forEach(s => {
        if (s.size.trim()) {
           stockMap[s.size.trim()] = s.stock;
           onlySizes.push(s.size.trim());
        }
      });

      const res = await fetch(`${apiBase}/vendor_products.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Vendor-Token': session.token
        },
        body: JSON.stringify({
          name, price: Number(price), category, image, image_2: image2, image_3: image3, description,
          stockBySize: stockMap,
          colors: colors,
          sizes: onlySizes
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setName(''); setPrice(''); setCategory(''); setImage(''); setImage2(''); setImage3(''); setDescription('');
      setSizeStock([{ size: 'Standard', stock: '0' }]);
      setColors([]);
      loadProducts();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    if (!e.target.files || e.target.files.length === 0 || !session) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch(`${apiBase}/upload.php`, {
        method: 'POST',
        headers: { 'X-Vendor-Token': session.token },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setter(data.url);
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!session || !window.confirm('Delete this product permanently?')) return;
    try {
      const res = await fetch(`${apiBase}/vendor_products.php?id=${id}`, {
        method: 'DELETE',
        headers: { 'X-Vendor-Token': session.token }
      });
      if (res.ok) setProducts(p => p.filter(prod => prod.id !== id));
    } catch (err) { console.error(err); }
  };

  const handleAdvanceOrder = async (orderId: number, currentStatus: VendorSalesOrder['order_status']) => {
    if (!session) return;
    const flow: string[] = ['Placed', 'Processing', 'Shipped', 'Delivered'];
    const idx = flow.indexOf(currentStatus);
    if (idx < 0 || idx >= flow.length - 1) return;
    const nextStatus = flow[idx + 1];

    const res = await fetch(`${apiBase}/vendor_dashboard.php`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Vendor-Token': session.token },
      body: JSON.stringify({ order_id: orderId, status: nextStatus }),
    });
    
    if (res.ok) {
      setSales(p => p.map(sale => sale.order_id === orderId ? { ...sale, order_status: nextStatus } : sale));
    } else {
      const data = await res.json();
      console.error('Failed to advance order:', data.error);
    }
  };

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <h1 className="text-3xl font-display mb-8 text-stone-900 text-center">
          {isForgot ? 'Reset Password' : isRegistering ? 'Become a Vendor' : 'Vendor Portal'}
        </h1>
        <form onSubmit={handleAuth} className="space-y-4">
          {!isForgot && isRegistering && (
            <div>
              <label className="block text-sm mb-1 text-stone-700">Company / Brand Name</label>
              <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} required className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm mb-1 text-stone-700">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-600 outline-none" />
          </div>
          <div>
            <label className="block text-sm mb-1 text-stone-700">{isForgot ? 'New Password' : 'Password'}</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-600 outline-none" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {successMsg && <p className="text-sm text-green-600">{successMsg}</p>}
          <button type="submit" className="w-full bg-stone-900 hover:bg-stone-800 text-white py-3 rounded-lg text-sm uppercase tracking-widest font-medium transition-colors">
            {isForgot ? 'Reset Password' : isRegistering ? 'Register' : 'Sign In'}
          </button>
        </form>
        <div className="mt-6 text-center flex flex-col items-center gap-2">
          {!isForgot && (
             <button onClick={() => { setIsRegistering(false); setIsForgot(true); }} className="text-sm text-stone-500 hover:text-stone-800 transition-colors">
                Forgot Password?
             </button>
          )}
          <button onClick={() => { setIsForgot(false); setIsRegistering(!isRegistering); }} className="text-sm text-amber-700 hover:text-amber-800">
            {isRegistering ? 'Already a vendor? Sign in' : 'Want to sell with us? Register here'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display text-stone-900">Welcome, {session.company_name}</h1>
          <p className="text-stone-500 text-sm mt-1">Manage your boutique and track sales.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2 rounded-lg text-sm">
            <span className="opacity-70 text-xs tracking-wider uppercase block">Pending Balance</span>
            <span className="font-medium text-lg">KES {session.balance.toLocaleString()}</span>
          </div>
          <button onClick={() => onSessionChange(null)} className="text-sm text-stone-500 hover:text-stone-900 border border-stone-300 px-4 py-2 rounded-lg">
            Log out
          </button>
        </div>
      </div>

      <div className="flex space-x-1 border-b border-stone-200 mb-8">
        {['dashboard', 'products', 'orders'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 text-sm font-medium uppercase tracking-wider ${
              activeTab === tab ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-medium text-stone-900 mb-4">Recent Sales</h2>
            {sales.length === 0 ? <p className="text-stone-500 text-sm">No recent sales.</p> : (
              <div className="space-y-4">
                {sales.slice(0, 5).map(s => (
                  <div key={s.id} className="flex justify-between items-center border-b border-stone-100 pb-2">
                    <div>
                      <p className="text-sm font-medium text-stone-800">{s.product_name}</p>
                      <p className="text-xs text-stone-500">{s.size} • Qty: {s.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">+ KES {Number(s.vendor_earnings).toLocaleString()}</p>
                      <p className="text-xs text-stone-500">{s.order_status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-medium text-stone-900 mb-4">Payout History</h2>
            {payouts.length === 0 ? <p className="text-stone-500 text-sm">No payouts yet.</p> : (
              <div className="space-y-4">
                {payouts.map(p => (
                  <div key={p.id} className="flex justify-between items-center border-b border-stone-100 pb-2">
                    <p className="text-sm text-stone-800">{new Date(p.created_at).toLocaleDateString()}</p>
                    <div className="text-right">
                      <p className="text-sm font-medium text-stone-900">KES {Number(p.amount).toLocaleString()}</p>
                      <p className="text-xs text-stone-500">{p.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-8">
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-6">
            <h2 className="text-lg font-medium text-stone-900 mb-4">List a New Product</h2>
            <form onSubmit={handleAddProduct} className="grid md:grid-cols-2 gap-4">
               <div>
                <label className="block text-sm mb-1 text-stone-700">Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-stone-700">Price (KES)</label>
                <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
              </div>
              <div>
                <label className="block text-sm mb-1 text-stone-700">Category</label>
                <input type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Dresses" className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm mb-1 text-stone-700">Main Image URL or Upload</label>
                <div className="flex gap-2">
                  <input type="text" value={image} onChange={e => setImage(e.target.value)} placeholder="Paste URL" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
                  <label className="bg-stone-200 hover:bg-stone-300 text-stone-800 px-3 py-2 rounded-lg text-sm cursor-pointer border border-stone-300 flex items-center justify-center">
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, setImage)} disabled={isLoading} />
                  </label>
                </div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm mb-1 text-stone-700">Image 2 URL or Upload (Optional)</label>
                <div className="flex gap-2">
                  <input type="text" value={image2} onChange={e => setImage2(e.target.value)} placeholder="Paste URL" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2" />
                  <label className="bg-stone-200 hover:bg-stone-300 text-stone-800 px-3 py-2 rounded-lg text-sm cursor-pointer border border-stone-300 flex items-center justify-center">
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, setImage2)} disabled={isLoading} />
                  </label>
                </div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm mb-1 text-stone-700">Image 3 URL or Upload (Optional)</label>
                <div className="flex gap-2">
                  <input type="text" value={image3} onChange={e => setImage3(e.target.value)} placeholder="Paste URL" className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2" />
                  <label className="bg-stone-200 hover:bg-stone-300 text-stone-800 px-3 py-2 rounded-lg text-sm cursor-pointer border border-stone-300 flex items-center justify-center">
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, setImage3)} disabled={isLoading} />
                  </label>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm mb-1 text-stone-700">Custom Colors (Press Enter to Add)</label>
                <div className="flex gap-2">
                  <input type="text" value={colorInput} onChange={e => setColorInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addColor(); } }} className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2" placeholder="e.g. Fuschia" />
                  <button type="button" onClick={addColor} className="px-4 py-2 border rounded-lg hover:bg-stone-50 text-sm font-medium">Add</button>
                </div>
                {colors.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                     {colors.map(c => (
                        <span key={c} className="bg-stone-100 px-3 py-1 text-xs rounded-full flex items-center gap-1 text-stone-700 font-medium">
                           {c} <button type="button" onClick={() => removeColor(c)} className="text-stone-400 hover:text-stone-800">×</button>
                        </span>
                     ))}
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm mb-1 text-stone-700">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm mb-2 text-stone-700">Sizes & Stock (e.g. UK 8, US 4)</label>
                <div className="space-y-2">
                  {sizeStock.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input type="text" placeholder="Size Name" value={item.size} onChange={e => updateSizeStock(idx, 'size', e.target.value)} className="flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
                      <input type="number" min={0} placeholder="Stock" value={item.stock} onChange={e => updateSizeStock(idx, 'stock', e.target.value)} className="w-24 border rounded-lg px-3 py-2 text-sm focus:ring-2" required />
                      <button type="button" onClick={() => removeSizeStock(idx)} className="text-red-500 font-bold px-2 py-2 hover:bg-red-50 rounded-lg">×</button>
                    </div>
                  ))}
                  <button type="button" onClick={addSizeStock} className="text-sm font-bold text-amber-700 hover:underline">+ Add another size variant</button>
                </div>
              </div>
              {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}
              <div className="md:col-span-2">
                <button type="submit" className="bg-stone-900 hover:bg-stone-800 text-white px-6 py-2 rounded-lg text-sm font-medium">Add Product</button>
              </div>
            </form>
          </div>

          <div>
             <h2 className="text-lg font-medium text-stone-900 mb-4">My Products ({products.length})</h2>
             <div className="overflow-x-auto">
               <table className="min-w-full text-sm border bg-white border-stone-200 rounded-lg overflow-hidden">
                 <thead className="bg-stone-50">
                   <tr>
                     <th className="px-3 py-3 text-left w-16">Image</th>
                     <th className="px-3 py-3 text-left">Name</th>
                     <th className="px-3 py-3 text-left">Price (KES)</th>
                     <th className="px-3 py-3 text-left">Total Stock</th>
                     <th className="px-3 py-3 text-left">Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {products.map(p => (
                     <tr key={p.id} className="border-t border-stone-200 hover:bg-stone-50 transition-colors">
                       <td className="px-3 py-3">
                         <div className="w-12 h-12 rounded overflow-hidden bg-stone-100 border border-stone-200">
                           <img src={getOptimizedImageUrl(p.image)} alt={p.name} className="w-full h-full object-cover" />
                         </div>
                       </td>
                       <td className="px-3 py-3 font-medium text-stone-900">{p.name}</td>
                       <td className="px-3 py-3">{p.price.toLocaleString()}</td>
                       <td className="px-3 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.total_stock === 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                             {p.total_stock} in stock
                          </span>
                       </td>
                       <td className="px-3 py-3">
                          <button onClick={() => handleDeleteProduct(p.id)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-bold uppercase tracking-wide transition-colors">
                             Delete
                          </button>
                       </td>
                     </tr>
                   ))}
                   {products.length === 0 && (
                     <tr>
                       <td colSpan={5} className="px-6 py-8 text-center text-stone-500">
                         No products listed yet. Add one above!
                       </td>
                     </tr>
                   )}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="text-lg font-medium text-stone-900 mb-4">Order Fulfillment</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                  <th className="px-4 py-3 text-left font-medium">Product</th>
                  <th className="px-4 py-3 text-left font-medium">Variant</th>
                  <th className="px-4 py-3 text-left font-medium">Qty</th>
                  <th className="px-4 py-3 text-left font-medium">Your Earnings</th>
                  <th className="px-4 py-3 text-left font-medium">Order Status</th>
                  <th className="px-4 py-3 text-left font-medium">Shipping Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sales.map(s => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 text-stone-600">{new Date(s.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-medium text-stone-900">{s.product_name}</td>
                    <td className="px-4 py-3 text-stone-600">{s.size} / {s.color}</td>
                    <td className="px-4 py-3 text-stone-600">{s.quantity}</td>
                    <td className="px-4 py-3 text-green-600 font-medium">KES {Number(s.vendor_earnings).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-2 items-start">
                        <span className="px-2 py-1 bg-stone-100 rounded text-xs text-stone-700">{s.order_status}</span>
                        {s.payment_method === 'Pay on Delivery' && (
                          <span className="px-2 py-1 bg-pink-100 rounded text-[10px] font-bold text-pink-700 uppercase tracking-widest">
                            Pay on Delivery
                          </span>
                        )}
                        {s.order_status !== 'Delivered' && (
                           <button onClick={() => handleAdvanceOrder(s.order_id, s.order_status)} className="text-[10px] bg-stone-900 text-white px-2 py-1 rounded">
                             Advance
                           </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {s.customer_details ? (
                        <div className="text-xs text-stone-600 bg-stone-50 p-2 rounded border border-stone-200 min-w-[150px]">
                          <p className="font-bold text-stone-900">{s.customer_details.fullName}</p>
                          <p>{s.customer_details.phone}</p>
                          <p>{s.customer_details.address}, {s.customer_details.city}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400 italic">No Details</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
