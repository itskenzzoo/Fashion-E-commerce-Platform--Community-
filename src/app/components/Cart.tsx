import { CartItem } from '../App';
import { Minus, Plus, Trash2, CreditCard } from 'lucide-react';

type CartProps = {
  cart: CartItem[];
  onUpdateQuantity: (id: number, size: string, color: string, quantity: number) => void;
  onProceedToCheckout: () => void;
};

export function Cart({ cart, onUpdateQuantity, onProceedToCheckout }: CartProps) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal > 5000 ? 0 : 300;
  const total = subtotal + delivery;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-stone-100 rounded-full flex items-center justify-center">
            <span className="text-4xl">🛍️</span>
          </div>
          <h2 className="text-2xl mb-2 text-stone-800">Your cart is empty</h2>
          <p className="text-stone-600 mb-8">Add some items to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl mb-8 text-stone-800">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
              className="bg-white border border-stone-200 rounded-lg p-4 flex gap-4"
            >
              <div className="w-24 h-32 flex-shrink-0 bg-stone-100 rounded-lg overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="mb-1 text-stone-800">{item.name}</h3>
                <p className="text-sm text-stone-600 mb-2">
                  Size: {item.selectedSize} | Color: {item.selectedColor}
                </p>
                <p className="text-amber-700 mb-3">KES {item.price.toLocaleString()}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          item.selectedSize,
                          item.selectedColor,
                          Math.max(0, item.quantity - 1)
                        )
                      }
                      className="w-8 h-8 border border-stone-300 rounded-lg flex items-center justify-center hover:bg-stone-100 text-stone-700"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-stone-800">{item.quantity}</span>
                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          item.selectedSize,
                          item.selectedColor,
                          item.quantity + 1
                        )
                      }
                      className="w-8 h-8 border border-stone-300 rounded-lg flex items-center justify-center hover:bg-stone-100 text-stone-700"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() =>
                      onUpdateQuantity(item.id, item.selectedSize, item.selectedColor, 0)
                    }
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-stone-200 rounded-lg p-6 sticky top-20">
            <h2 className="text-xl mb-6 text-stone-800">Order Summary</h2>

            <div className="space-y-3 mb-6 pb-6 border-b border-stone-200">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>KES {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery</span>
                <span>{delivery === 0 ? 'FREE' : `KES ${delivery}`}</span>
              </div>
              {subtotal < 5000 && subtotal > 0 && (
                <p className="text-sm text-amber-700">
                  Add KES {(5000 - subtotal).toLocaleString()} more for free delivery!
                </p>
              )}
            </div>

            <div className="flex justify-between text-lg mb-6 text-stone-800">
              <span>Total</span>
              <span>KES {total.toLocaleString()}</span>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 px-6 rounded-lg flex items-center justify-center gap-2 mb-4 transition-colors shadow-lg"
            >
              <CreditCard className="w-5 h-5" />
              Proceed to Checkout
            </button>

            <div className="text-center text-sm text-stone-600 space-y-1">
              <p>Secure checkout with:</p>
              <div className="flex justify-center gap-4 mt-2">
                <span className="bg-green-600 text-white px-3 py-1 rounded text-xs">M-PESA</span>
                <span className="bg-blue-600 text-white px-3 py-1 rounded text-xs">CARD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mt-8 bg-stone-50 rounded-lg p-6 border border-stone-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-stone-700">Order Progress</span>
        </div>
        <div className="relative">
          <div className="flex justify-between mb-2">
            <span className="text-xs text-stone-600">Cart</span>
            <span className="text-xs text-stone-600">Checkout</span>
            <span className="text-xs text-stone-600">Payment</span>
            <span className="text-xs text-stone-600">Delivery</span>
          </div>
          <div className="h-2 bg-stone-200 rounded-full">
            <div className="h-2 bg-amber-600 rounded-full w-1/4"></div>
          </div>
        </div>
      </div>
    </div>
  );
}