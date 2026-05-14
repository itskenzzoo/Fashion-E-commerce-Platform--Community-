import { useEffect, useMemo, useState } from 'react';
import type { CartItem, CustomerSession } from '../App';
import { CheckCircle2, CreditCard, Smartphone, ShieldCheck, MapPin, User, ChevronRight, ShoppingBag, Truck } from 'lucide-react';

export type CheckoutDetails = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  paymentMethod: 'M-Pesa' | 'Bank' | 'Pay on Delivery';
  mpesaReference?: string;
  bankReference?: string;
};

type CheckoutProps = {
  apiBase: string;
  cart: CartItem[];
  session: CustomerSession | null;
  onBackToCart: () => void;
  onPlaceOrder: (details: CheckoutDetails) => Promise<void>;
};

export function Checkout({ apiBase, cart, session, onBackToCart, onPlaceOrder }: CheckoutProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [step, setStep] = useState<'delivery' | 'payment' | 'review'>('delivery');
  const [form, setForm] = useState<CheckoutDetails>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'Kenya',
    paymentMethod: 'M-Pesa',
    mpesaReference: '',
    bankReference: '',
  });

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const delivery = subtotal > 5000 ? 0 : 300;
  const total = subtotal + delivery;

  useEffect(() => {
    if (!session) return;
    const headers = { 'X-Customer-Token': session.token };
    Promise.all([
      fetch(`${apiBase}/customer_profile.php`, { headers }),
      fetch(`${apiBase}/customer_addresses.php`, { headers }),
    ])
      .then(async ([profileRes, addressRes]) => {
        const profile = profileRes.ok ? await profileRes.json() : null;
        const addresses = addressRes.ok ? await addressRes.json() : [];
        const latestAddress = Array.isArray(addresses) && addresses.length > 0 ? addresses[0] : null;

        setForm((prev) => ({
          ...prev,
          fullName: profile?.name || prev.fullName,
          email: profile?.email || prev.email,
          phone: latestAddress?.phone || prev.phone,
          address: latestAddress?.line1 || prev.address,
          city: latestAddress?.city || prev.city,
          country: latestAddress?.country || prev.country,
        }));
      })
      .catch(() => {});
  }, [apiBase, session]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (cart.length === 0) {
      setMessage('Your cart is empty.');
      return;
    }
    if (!form.fullName || !form.email || !form.phone || !form.address || !form.city || !form.country) {
      setMessage('Please complete all delivery details.');
      return;
    }
    if (!session?.token) {
      setMessage('Please sign in as a customer before placing an order.');
      return;
    }
    if (form.paymentMethod === 'M-Pesa') {
      if (!form.mpesaReference) {
        setMessage('Please enter the M-Pesa transaction code to confirm payment.');
        return;
      }
    }
    if (form.paymentMethod === 'Bank') {
      if (!form.bankReference) {
        setMessage('Please enter your Bank Transfer reference number.');
        return;
      }
    }

    try {
      setIsSubmitting(true);
      setMessage(null);
      await onPlaceOrder(form);
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Failed to place order';
      setMessage(text);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepStatus = (current: string) => {
    if (step === 'delivery') return current === 'delivery' ? 'active' : 'pending';
    if (step === 'payment') {
      if (current === 'delivery') return 'completed';
      if (current === 'payment') return 'active';
      return 'pending';
    }
    if (step === 'review') {
      if (current === 'review') return 'active';
      return 'completed';
    }
    return 'pending';
  };

  return (
    <div className="bg-stone-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 text-sm font-bold uppercase tracking-widest text-stone-500">
           <button onClick={onBackToCart} className="hover:text-stone-900 transition-colors inline-flex items-center gap-2">
             <ChevronRight className="w-4 h-4 rotate-180" /> Back to Bag
           </button>
           <div className="flex items-center gap-2 text-stone-900">
             <ShieldCheck className="w-4 h-4 text-green-600" /> Secure Checkout
           </div>
        </div>

        {session && (
          <div className="mb-6 bg-stone-900 text-white p-4 rounded-2xl shadow-lg flex items-center gap-4">
             <div className="bg-white/10 p-3 rounded-full">
               <User className="w-6 h-6 text-pink-400" />
             </div>
             <div>
               <p className="text-xs uppercase tracking-widest font-bold text-stone-400 mb-1">Welcome back</p>
               <p className="text-lg font-display tracking-wide">{session.name} ({session.email})</p>
             </div>
          </div>
        )}

        {message && (
          <div className="mb-6 p-4 rounded-xl bg-red-100 text-red-800 font-medium text-sm border border-red-200 shadow-sm flex items-center gap-2">
            ⚠️ {message}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
          
          {/* Main Checkout Flow */}
          <div className="flex-1 w-full space-y-6">
            
            {/* Step 1: Delivery */}
            <div className={`bg-white rounded-3xl border ${getStepStatus('delivery') === 'active' ? 'border-pink-500 shadow-xl' : 'border-stone-200 opacity-70'} overflow-hidden transition-all duration-300`}>
              <div 
                className={`p-6 md:p-8 flex items-center gap-4 ${getStepStatus('delivery') === 'completed' ? 'cursor-pointer hover:bg-stone-50' : ''}`}
                onClick={() => getStepStatus('delivery') === 'completed' && setStep('delivery')}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${getStepStatus('delivery') === 'completed' ? 'bg-green-100 text-green-600' : getStepStatus('delivery') === 'active' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-400'}`}>
                  {getStepStatus('delivery') === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : '1'}
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-stone-900">Delivery Details</h2>
                  {getStepStatus('delivery') === 'completed' && <p className="text-sm text-stone-500 mt-1">{form.address}, {form.city}</p>}
                </div>
              </div>
              
              {step === 'delivery' && (
                <div className="p-6 md:p-8 pt-0 border-t border-stone-100 mt-2">
                   <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Full Name</label>
                        <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder="Jane Doe" value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Email</label>
                        <input type="email" className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder="jane@example.com" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Phone Number</label>
                        <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder="+254 7XX XXX XXX" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Country</label>
                        <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder="Kenya" value={form.country} onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))} />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Delivery Address</label>
                        <div className="relative">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                          <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder="Street layout, Apartment no." value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
                        </div>
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">City / Region</label>
                        <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all font-medium" placeholder="Nairobi" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
                      </div>
                   </div>
                   <button onClick={() => setStep('payment')} className="mt-8 w-full bg-stone-900 hover:bg-pink-600 text-white rounded-xl py-4 font-bold uppercase tracking-widest transition-colors shadow-lg">
                     Save & Continue to Payment
                   </button>
                </div>
              )}
            </div>
            
            {/* Step 2: Payment */}
            <div className={`bg-white rounded-3xl border ${getStepStatus('payment') === 'active' ? 'border-pink-500 shadow-xl' : 'border-stone-200 opacity-70'} overflow-hidden transition-all duration-300`}>
              <div 
                className={`p-6 md:p-8 flex items-center gap-4 ${getStepStatus('payment') === 'completed' ? 'cursor-pointer hover:bg-stone-50' : ''}`}
                onClick={() => getStepStatus('payment') === 'completed' && setStep('payment')}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${getStepStatus('payment') === 'completed' ? 'bg-green-100 text-green-600' : getStepStatus('payment') === 'active' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-400'}`}>
                  {getStepStatus('payment') === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : '2'}
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-stone-900">Payment Method</h2>
                  {getStepStatus('payment') === 'completed' && <p className="text-sm text-stone-500 mt-1">{form.paymentMethod}</p>}
                </div>
              </div>

              {step === 'payment' && (
                <div className="p-6 md:p-8 pt-0 border-t border-stone-100 mt-2">
                  <div className="grid md:grid-cols-3 gap-4 mb-8">
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, paymentMethod: 'M-Pesa' }))}
                      className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                        form.paymentMethod === 'M-Pesa' ? 'border-green-500 bg-green-50/50 shadow-md' : 'border-stone-100 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${form.paymentMethod === 'M-Pesa' ? 'bg-green-100 text-green-600' : 'bg-stone-100 text-stone-500'}`}>
                         <Smartphone className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-sm text-center">M-Pesa<br/>Pochi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, paymentMethod: 'Bank' }))}
                      className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                        form.paymentMethod === 'Bank' ? 'border-amber-500 bg-amber-50/50 shadow-md' : 'border-stone-100 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${form.paymentMethod === 'Bank' ? 'bg-amber-100 text-amber-600' : 'bg-stone-100 text-stone-500'}`}>
                         <CreditCard className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-sm text-center">Bank<br/>Transfer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, paymentMethod: 'Pay on Delivery' }))}
                      className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                        form.paymentMethod === 'Pay on Delivery' ? 'border-pink-500 bg-pink-50/50 shadow-md' : 'border-stone-100 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${form.paymentMethod === 'Pay on Delivery' ? 'bg-pink-100 text-pink-600' : 'bg-stone-100 text-stone-500'}`}>
                         <Truck className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-sm text-center">Pay on<br/>Delivery</span>
                    </button>
                  </div>

                  {form.paymentMethod === 'M-Pesa' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                       <div className="bg-green-50/50 border border-green-200 p-5 rounded-2xl">
                         <h3 className="font-bold text-green-800 mb-2">Instructions:</h3>
                         <ol className="list-decimal list-inside text-sm text-green-700 space-y-1 font-medium">
                            <li>Go to the M-Pesa Menu on your phone</li>
                            <li>Select <strong>Pochi la Biashara</strong></li>
                            <li>Enter Phone Number: <strong>0110853701</strong></li>
                            <li>Enter Amount: <strong>KES {total.toLocaleString()}</strong></li>
                            <li>Enter your M-Pesa PIN to complete</li>
                         </ol>
                       </div>
                       <div className="space-y-1">
                          <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">M-Pesa Transaction Code</label>
                          <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all font-bold tracking-wider uppercase" placeholder="e.g. OAK41H2XXX" value={form.mpesaReference} onChange={(e) => setForm((p) => ({ ...p, mpesaReference: e.target.value.toUpperCase() }))} />
                          <p className="text-xs text-stone-400 font-medium ml-1 mt-1">Enter the 10-character code from your M-Pesa message.</p>
                       </div>
                    </div>
                  )}

                  {form.paymentMethod === 'Bank' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                       <div className="bg-amber-50/50 border border-amber-200 p-5 rounded-2xl">
                         <h3 className="font-bold text-amber-800 mb-2">Bank Transfer Details:</h3>
                         <ul className="text-sm text-amber-700 space-y-1 font-medium">
                            <li>Bank: <strong>Equity Bank</strong></li>
                            <li>Account Name: <strong>Every Girls Dream</strong></li>
                            <li>Account Number: <strong>1234567890123</strong></li>
                            <li>Amount: <strong>KES {total.toLocaleString()}</strong></li>
                         </ul>
                       </div>
                       <div className="space-y-1">
                          <label className="text-xs font-bold uppercase tracking-widest text-stone-500 ml-1">Transfer Reference</label>
                          <input className="w-full bg-stone-50 border border-transparent focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-bold tracking-widest" placeholder="Reference Number" value={form.bankReference} onChange={(e) => setForm((p) => ({ ...p, bankReference: e.target.value }))} />
                          <p className="text-xs text-stone-400 font-medium ml-1 mt-1">Enter the reference ID from your bank app/receipt.</p>
                       </div>
                    </div>
                  )}

                  {form.paymentMethod === 'Pay on Delivery' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                       <div className="bg-pink-50/50 border border-pink-200 p-5 rounded-2xl flex items-start gap-3">
                         <ShieldCheck className="w-5 h-5 text-pink-600 flex-shrink-0 mt-0.5" />
                         <div>
                           <h3 className="font-bold text-pink-800 mb-1">Pay when you receive your order!</h3>
                           <p className="text-sm text-pink-700 font-medium">You can pay via Cash or M-Pesa directly to our delivery agent once your items arrive.</p>
                         </div>
                       </div>
                    </div>
                  )}

                  <button onClick={() => setStep('review')} className="mt-8 w-full bg-stone-900 hover:bg-pink-600 text-white rounded-xl py-4 font-bold uppercase tracking-widest transition-colors shadow-lg">
                     Save & Continue to Review
                  </button>
                </div>
              )}
            </div>

            {/* Step 3: Review & Place */}
            <div className={`bg-white rounded-3xl border ${getStepStatus('review') === 'active' ? 'border-pink-500 shadow-xl' : 'border-stone-200 opacity-70'} overflow-hidden transition-all duration-300`}>
              <div 
                className={`p-6 md:p-8 flex items-center gap-4`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${getStepStatus('review') === 'active' ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-400'}`}>
                  3
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-stone-900">Review & Place Order</h2>
                </div>
              </div>

              {step === 'review' && (
                <div className="p-6 md:p-8 pt-0 border-t border-stone-100 mt-2">
                  <div className="bg-stone-50 rounded-2xl p-6 mb-8 space-y-4 text-sm text-stone-700">
                     <div className="flex justify-between border-b border-stone-200 pb-4">
                        <span className="font-bold uppercase tracking-widest text-stone-400 text-xs">Deliver To</span>
                        <div className="text-right font-medium">
                          <p className="text-stone-900">{form.fullName}</p>
                          <p>{form.address}</p>
                          <p>{form.city}, {form.country}</p>
                        </div>
                     </div>
                     <div className="flex justify-between pt-2">
                        <span className="font-bold uppercase tracking-widest text-stone-400 text-xs">Payment Method</span>
                        <div className="text-right font-medium">
                          <p className="text-stone-900">
                            {form.paymentMethod === 'Pay on Delivery' && 'Pay on Delivery'}
                            {form.paymentMethod === 'M-Pesa' && `M-Pesa Pochi (Ref: ${form.mpesaReference})`}
                            {form.paymentMethod === 'Bank' && `Bank Transfer (Ref: ${form.bankReference})`}
                          </p>
                        </div>
                     </div>
                  </div>
                  
                  <button onClick={handleSubmit} disabled={isSubmitting} className="w-full bg-stone-900 hover:bg-pink-600 disabled:bg-stone-400 text-white rounded-xl py-5 font-black uppercase tracking-[0.2em] transition-all shadow-xl hover:-translate-y-1">
                     {isSubmitting ? 'Processing Order...' : 'Confirm Order • KES ' + total.toLocaleString()}
                  </button>
                  <p className="text-center text-xs text-stone-400 mt-4 font-medium max-w-sm mx-auto">By placing this order, you agree to our Terms of Service.</p>
                </div>
              )}
            </div>

          </div>

          {/* Right Summary Sidebar */}
          <div className="w-full lg:w-1/3">
             <div className="sticky top-28 bg-white/70 backdrop-blur-md border border-stone-200 shadow-2xl rounded-3xl p-6 md:p-8">
                <h2 className="font-display font-bold text-xl text-stone-900 mb-6 flex items-center gap-2 border-b border-stone-200 pb-4">
                  <ShoppingBag className="w-5 h-5" /> Your Order
                </h2>
                
                <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-2">
                  {cart.map((item) => (
                    <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-4 items-center">
                       <div className="w-16 h-20 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                       </div>
                       <div className="flex-1 min-w-0">
                         <p className="text-stone-900 font-bold text-sm line-clamp-1">{item.name}</p>
                         <p className="text-xs text-stone-500 font-medium uppercase tracking-wider mt-1">{item.selectedSize} / {item.selectedColor}</p>
                         <div className="flex justify-between items-center mt-2">
                           <span className="text-xs text-stone-400">Qty: {item.quantity}</span>
                           <span className="text-sm font-bold text-stone-900">KES {(item.price * item.quantity).toLocaleString()}</span>
                         </div>
                       </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-6 border-t border-stone-200 text-sm font-medium text-stone-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-stone-900">KES {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="text-stone-900">{delivery === 0 ? 'FREE' : `KES ${delivery.toLocaleString()}`}</span>
                  </div>
                  {delivery > 0 && (
                    <p className="text-xs text-stone-400 italic">Spend KES {(5000 - subtotal).toLocaleString()} more for free delivery.</p>
                  )}
                  <div className="flex justify-between pt-4 mt-2 border-t border-stone-200">
                    <span className="text-lg font-black uppercase tracking-widest text-stone-900">Total</span>
                    <span className="text-xl font-bold text-pink-600">KES {total.toLocaleString()}</span>
                  </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
