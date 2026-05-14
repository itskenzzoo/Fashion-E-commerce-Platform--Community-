import { useEffect, useState } from 'react';
import type { Product } from '../App';
import { getOptimizedImageUrl } from '../utils';

const API_BASE = import.meta.env.VITE_API_URL;

type AdminProduct = Pick<
  Product,
  'id' | 'name' | 'price' | 'category' | 'image' | 'description'
> & {
  stock_by_size?: Record<string, number>;
  total_stock?: number;
  is_sold_out?: boolean;
  vendor_id?: number | null;
  vendor_name?: string | null;
};

type AdminOrder = {
  id: number;
  customer_name: string;
  customer_email: string | null;
  total_amount: number;
  status: 'Placed' | 'Processing' | 'Shipped' | 'Delivered';
  payment_status?: 'Pending' | 'Paid' | string;
  payment_method?: string | null;
  payment_reference?: string | null;
  shipping_details?: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    country: string;
  } | null;
  created_at: string;
  items: Array<{
    product_name: string;
    size: string;
    color: string;
    quantity: number;
    unit_price: number;
  }>;
};

type Vendor = {
  id: number;
  company_name: string;
  email: string;
  balance: number;
  created_at: string;
};

type Payout = {
  id: number;
  company_name: string;
  email: string;
  amount: number;
  status: string;
  created_at: string;
};

type PlatformStats = {
  total_gmv: number;
  direct_sales: number;
  commissions_earned: number;
  total_revenue: number;
};

export function Admin() {
  const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'finances'>('products');
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [platformStats, setPlatformStats] = useState<PlatformStats | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [sizeStock, setSizeStock] = useState<Record<string, string>>({
    XS: '0', S: '0', M: '0', L: '0', XL: '0'
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [restockCategoryFilter, setRestockCategoryFilter] = useState('All');
  const [selectedRestockProductId, setSelectedRestockProductId] = useState<number | null>(null);
  const [restockStock, setRestockStock] = useState<Record<string, string>>({
    XS: '0', S: '0', M: '0', L: '0', XL: '0'
  });

  const loadData = async () => {
    if (!token) return;
    try {
      setIsLoading(true);
      setError(null);
      const [prodRes, ordRes, finRes] = await Promise.all([
        fetch(`${API_BASE}/admin_products.php`, { headers: { 'X-Admin-Token': token } }),
        fetch(`${API_BASE}/admin_orders.php`, { headers: { 'X-Admin-Token': token } }),
        fetch(`${API_BASE}/admin_finances.php`, { headers: { 'X-Admin-Token': token } })
      ]);

      if (prodRes.ok) setProducts(await prodRes.json());
      if (ordRes.ok) setOrders(await ordRes.json());
      if (finRes.ok) {
        const finData = await finRes.json();
        setVendors(finData.vendors || []);
        setPayouts(finData.recent_payouts || []);
        setPlatformStats(finData.platform_stats || null);
      }
    } catch (err) {
      setError('Failed to load admin data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/admin_login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) throw new Error('Invalid password');
      const data = await res.json();
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setError('Login failed. Check your password.');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !token) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/upload.php`, {
        method: 'POST',
        headers: { 'X-Admin-Token': token },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setImage(data.url);
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return;
    const resolvedCategory = category === '__new__' ? newCategory.trim() : category.trim();
    if (!resolvedCategory) { setError('Select a category'); return; }

    try {
      setError(null);
      const res = await fetch(`${API_BASE}/admin_products.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
        body: JSON.stringify({
          name, price: Number(price), category: resolvedCategory, image, description,
          stockBySize: Object.fromEntries(Object.entries(sizeStock).map(([s, q]) => [s, Number(q || 0)]))
        }),
      });
      if (!res.ok) throw new Error('Failed to add product');
      const newProduct = await res.json();
      setProducts(p => [newProduct, ...p]);
      setName(''); setPrice(''); setCategory(''); setNewCategory(''); setImage(''); setDescription('');
      setSizeStock({ XS: '0', S: '0', M: '0', L: '0', XL: '0' });
    } catch (err) { setError('Unable to add product.'); }
  };

  const handleRestock = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !selectedRestockProductId) return;
    try {
      const stockDeltaBySize = Object.fromEntries(Object.entries(restockStock).map(([s, q]) => [s, Number(q || 0)]));
      const res = await fetch(`${API_BASE}/admin_products.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
        body: JSON.stringify({ id: selectedRestockProductId, stockDeltaBySize }),
      });
      if (!res.ok) throw new Error('Failed to restock');
      const updatedProduct = await res.json();
      setProducts(p => p.map(prod => prod.id === updatedProduct.id ? updatedProduct : prod));
      setRestockStock({ XS: '0', S: '0', M: '0', L: '0', XL: '0' });
      setSelectedRestockProductId(null);
    } catch (err) { setError('Unable to restock product.'); }
  };

  const handleDelete = async (id: number) => {
    if (!token || !window.confirm('Delete this product?')) return;
    try {
      const res = await fetch(`${API_BASE}/admin_products.php?id=${id}`, {
        method: 'DELETE', headers: { 'X-Admin-Token': token }
      });
      if (res.ok) setProducts(p => p.filter(prod => prod.id !== id));
    } catch (err) { setError('Unable to delete product.'); }
  };

  const handleAdvanceOrder = async (orderId: number, currentStatus: AdminOrder['status']) => {
    if (!token) return;
    const flow: AdminOrder['status'][] = ['Placed', 'Processing', 'Shipped', 'Delivered'];
    const idx = flow.indexOf(currentStatus);
    if (idx < 0 || idx >= flow.length - 1) return;
    const nextStatus = flow[idx + 1];

    const res = await fetch(`${API_BASE}/admin_orders.php`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
      body: JSON.stringify({ id: orderId, status: nextStatus }),
    });
    if (res.ok) {
      setOrders(p => p.map(order => order.id === orderId ? { ...order, status: nextStatus } : order));
    }
  };

  const handlePayVendor = async (vendorId: number, amount: number) => {
    if (!token || !window.confirm(`Disburse KES ${amount} to vendor?`)) return;
    try {
      const res = await fetch(`${API_BASE}/admin_finances.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
        body: JSON.stringify({ action: 'pay_vendor', vendor_id: vendorId, amount })
      });
      if (res.ok) {
        alert('Payout successful!');
        loadData(); // reload finances
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to pay vendor');
      }
    } catch (err) {
      alert('Error connecting to API.');
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <h1 className="text-2xl mb-4 text-stone-800">Admin Login</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm mb-1 text-stone-700">Admin password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-stone-300 rounded-lg px-3 py-2" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="bg-stone-900 text-white px-6 py-2 rounded-lg text-sm w-full">Log in</button>
        </form>
      </div>
    );
  }

  const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  const filteredProducts = products.filter(p => {
    const matchesCategory = restockCategoryFilter === 'All' || p.category === restockCategoryFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch = q === '' || p.name.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl text-stone-800 font-display">Super Admin Portal</h1>
        <button className="text-sm text-stone-500 hover:text-stone-700" onClick={() => setToken(null)}>Log out</button>
      </div>

      <div className="flex space-x-1 border-b border-stone-200 mb-8">
        <button onClick={() => setActiveTab('products')} className={`px-4 py-2 text-sm font-medium uppercase ${activeTab === 'products' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-500'}`}>Platform Products</button>
        <button onClick={() => setActiveTab('orders')} className={`px-4 py-2 text-sm font-medium uppercase ${activeTab === 'orders' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-500'}`}>Orders Hub</button>
        <button onClick={() => setActiveTab('finances')} className={`px-4 py-2 text-sm font-medium uppercase ${activeTab === 'finances' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-500'}`}>Vendor Finances</button>
      </div>

      {activeTab === 'finances' && (
        <div className="space-y-8">
          {platformStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white border border-stone-200 p-4 rounded-xl shadow-sm">
                 <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Gross Merch Val.</p>
                 <p className="text-xl font-bold text-stone-900">KES {platformStats.total_gmv.toLocaleString()}</p>
              </div>
              <div className="bg-white border border-stone-200 p-4 rounded-xl shadow-sm">
                 <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Direct Sales</p>
                 <p className="text-xl font-bold text-stone-900">KES {platformStats.direct_sales.toLocaleString()}</p>
              </div>
              <div className="bg-white border border-stone-200 p-4 rounded-xl shadow-sm">
                 <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Commissions (10%)</p>
                 <p className="text-xl font-bold text-green-600">KES {platformStats.commissions_earned.toLocaleString()}</p>
              </div>
              <div className="bg-stone-900 text-white p-4 rounded-xl shadow-sm">
                 <p className="text-xs uppercase tracking-widest text-stone-400 mb-1">Total Net Revenue</p>
                 <p className="text-xl font-bold text-pink-400">KES {platformStats.total_revenue.toLocaleString()}</p>
              </div>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-8">
            <div>
            <h2 className="text-lg mb-4 text-stone-800">Vendors & Unpaid Balances</h2>
            <div className="space-y-4">
              {vendors.map(v => (
                <div key={v.id} className="bg-white border border-stone-200 p-4 rounded-lg flex justify-between items-center shadow-sm">
                  <div>
                    <p className="font-medium text-stone-900">{v.company_name}</p>
                    <p className="text-xs text-stone-500">{v.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-amber-700">KES {Number(v.balance).toLocaleString()}</p>
                    {Number(v.balance) > 0 && (
                      <button onClick={() => handlePayVendor(v.id, Number(v.balance))} className="mt-2 text-xs bg-stone-900 text-white px-3 py-1 rounded hover:bg-stone-700 transition">
                        Settle Balance
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {vendors.length === 0 && <p className="text-sm text-stone-500">No vendors registered yet.</p>}
            </div>
          </div>
          <div>
            <h2 className="text-lg mb-4 text-stone-800">Recent Payouts</h2>
            <div className="space-y-4">
              {payouts.map(p => (
                <div key={p.id} className="bg-white border border-stone-200 p-4 rounded-lg flex justify-between items-center shadow-sm opacity-80">
                  <div>
                    <p className="text-sm font-medium text-stone-900">{p.company_name}</p>
                    <p className="text-xs text-stone-500">{new Date(p.created_at).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-stone-900">KES {Number(p.amount).toLocaleString()}</p>
                    <p className="text-xs text-green-600 uppercase tracking-wide">{p.status}</p>
                  </div>
                </div>
              ))}
              {payouts.length === 0 && <p className="text-sm text-stone-500">No recent payouts.</p>}
            </div>
          </div>
        </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="mb-10 bg-stone-50 border border-stone-200 rounded-lg p-6">
          <h2 className="text-lg mb-4 text-stone-800">Order status progression</h2>
          {orders.length === 0 ? <p className="text-sm text-stone-500">No orders yet.</p> : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="border border-stone-200 rounded-lg p-4 bg-white">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-stone-800">Order #{order.id} • {order.customer_name} {order.customer_email ? `(${order.customer_email})` : ''}</p>
                      <p className="text-xs text-stone-500 tracking-wide mb-2">{new Date(order.created_at).toLocaleString()} • KES {order.total_amount.toLocaleString()}</p>
                      <p className="text-xs text-stone-600"><span className="font-semibold text-stone-900">Payment:</span> {order.payment_method} - {order.payment_reference} <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded ml-1">{order.payment_status}</span></p>
                      {order.shipping_details && (
                        <div className="mt-3 bg-stone-50 p-3 rounded-lg text-xs text-stone-700 border border-stone-200">
                          <p className="font-bold text-stone-900 uppercase tracking-wider mb-1">Shipping Details</p>
                          <p>{order.shipping_details.fullName}</p>
                          <p>{order.shipping_details.phone}</p>
                          <p>{order.shipping_details.address}</p>
                          <p>{order.shipping_details.city}, {order.shipping_details.country}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className="text-xs px-2 py-1 rounded bg-stone-100">{order.status}</span>
                      {order.status !== 'Delivered' && (
                        <button onClick={() => handleAdvanceOrder(order.id, order.status)} className="text-xs bg-stone-900 text-white px-3 py-1 rounded">
                          Advance Status
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-stone-100 text-xs text-stone-600">
                    <p className="font-bold text-stone-900 uppercase tracking-wider mb-2">Order Items</p>
                    {order.items.map((item, idx) => (
                      <p key={`${order.id}-${idx}`} className="mb-1">{item.product_name} <span className="text-stone-400 px-1">•</span> {item.size} <span className="text-stone-400 px-1">/</span> {item.color} <span className="text-stone-400 px-1">•</span> Qty {item.quantity}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-8">
          {/* Add Product Form */}
          <div className="bg-stone-50 border border-stone-200 rounded-lg p-6">
             <h2 className="text-lg mb-4 text-stone-800">Add Central/Platform Product</h2>
             <form onSubmit={handleAddProduct} className="grid md:grid-cols-2 gap-4">
                <div><label className="block text-sm mb-1 text-stone-700">Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border p-2 text-sm rounded-lg" required/></div>
                <div><label className="block text-sm mb-1 text-stone-700">Price</label><input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full border p-2 text-sm rounded-lg" required/></div>
                <div>
                  <label className="block text-sm mb-1 text-stone-700">Category</label>
                  <select value={category} onChange={e => setCategory(e.target.value)} className="w-full border p-2 text-sm rounded-lg" required>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    <option value="__new__">+ Add new category</option>
                  </select>
                </div>
                {category === '__new__' && <div><label className="block text-sm mb-1 text-stone-700">New Category</label><input type="text" value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full border p-2 text-sm rounded-lg" required/></div>}
                <div>
                  <label className="block text-sm mb-1 text-stone-700">Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input type="text" value={image} onChange={e => setImage(e.target.value)} placeholder="Paste URL" className="flex-1 border p-2 text-sm rounded-lg" required/>
                    <label className="bg-stone-200 hover:bg-stone-300 text-stone-800 px-3 py-2 rounded-lg text-sm cursor-pointer border border-stone-300 flex items-center justify-center">
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isLoading} />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2"><label className="block text-sm mb-1 text-stone-700">Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full border p-2 text-sm rounded-lg" required/></div>
                <div className="md:col-span-2">
                  <label className="block text-sm mb-2 text-stone-700">Stock (XS/S/M/L/XL)</label>
                  <div className="grid grid-cols-5 gap-2">
                    {DEFAULT_SIZES.map(s => <input key={s} type="number" value={sizeStock[s]} onChange={e => setSizeStock(p => ({...p, [s]: e.target.value}))} className="w-full border p-1 rounded" />)}
                  </div>
                </div>
                <div className="md:col-span-2"><button type="submit" className="bg-stone-900 text-white px-6 py-2 rounded-lg text-sm">Add Product</button></div>
             </form>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-lg p-6">
            <h2 className="text-lg mb-4 text-stone-800">Restock Product</h2>
            <form onSubmit={handleRestock} className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-xs mb-1">Select Product</label>
                <select value={selectedRestockProductId ?? ''} onChange={e => setSelectedRestockProductId(e.target.value ? Number(e.target.value) : null)} className="border p-2 text-sm rounded-lg w-64">
                   <option value="">Choose product</option>
                   {filteredProducts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              {DEFAULT_SIZES.map(s => (
                <div key={`rs-${s}`} className="w-16">
                   <label className="block text-xs mb-1">{s}</label>
                   <input type="number" min={0} value={restockStock[s]} onChange={e => setRestockStock(p => ({...p, [s]: e.target.value}))} className="w-full border p-2 text-sm rounded-lg"/>
                </div>
              ))}
              <button type="submit" className="bg-stone-900 text-white px-6 py-2 rounded-lg text-sm">Restock</button>
            </form>
          </div>

          <div>
             <h2 className="text-lg mb-4 text-stone-800">All Products (Platform + Vendors)</h2>
             <div className="overflow-x-auto">
               <table className="min-w-full text-sm border bg-white border-stone-200 rounded-lg overflow-hidden">
                 <thead className="bg-stone-50">
                   <tr>
                     <th className="px-3 py-2 text-left w-16">Image</th>
                     <th className="px-3 py-2 text-left">Name</th>
                     <th className="px-3 py-2 text-left">Vendor/Source</th>
                     <th className="px-3 py-2 text-left">Price (KES)</th>
                     <th className="px-3 py-2 text-left">Total Stock</th>
                     <th className="px-3 py-2 text-left">Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {products.map(p => (
                     <tr key={p.id} className="border-t border-stone-200">
                       <td className="px-3 py-2">
                         <div className="w-10 h-10 rounded overflow-hidden bg-stone-100 border border-stone-200">
                           <img src={getOptimizedImageUrl(p.image)} alt={p.name} className="w-full h-full object-cover" />
                         </div>
                       </td>
                       <td className="px-3 py-2 font-medium text-stone-900">{p.name} <span className="text-[10px] text-stone-400 block pb-1">ID: {p.id}</span></td>
                       <td className="px-3 py-2">{p.vendor_name ? <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-xs truncate max-w-[120px] block">{p.vendor_name}</span> : <span className="text-stone-500 text-xs">Platform</span>}</td>
                       <td className="px-3 py-2">{p.price.toLocaleString()}</td>
                       <td className="px-3 py-2">{p.total_stock}</td>
                       <td className="px-3 py-2"><button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-wide">Delete</button></td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
      )}

    </div>
  );
}
