import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store';
import { supabase } from '../lib/supabase';
import { CreditCard, Lock, Check } from 'lucide-react';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const { items, getSubtotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    shipping_line1: profile?.address_line1 || '',
    shipping_line2: profile?.address_line2 || '',
    shipping_city: profile?.city || '',
    shipping_state: profile?.state || '',
    shipping_postal_code: profile?.postal_code || '',
    shipping_country: 'India',
    payment_method: 'card',
  });

  const subtotal = getSubtotal();
  const shipping = subtotal > 500 ? 0 : 9.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (items.length === 0) {
      navigate('/cart');
    }
  }, [user, items, navigate]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const orderItems = items.map((item) => ({
        order_id: '', // Will be set after order creation
        product_id: item.product_id,
        vendor_id: item.product.vendor?.id,
        product_name: item.product.name,
        product_sku: item.product.sku,
        quantity: item.quantity,
        unit_price: item.product.price,
        total_price: item.product.price * item.quantity,
      }));

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user!.id,
          subtotal,
          discount_amount: 0,
          tax_amount: tax,
          shipping_amount: shipping,
          total_amount: total,
          payment_method: formData.payment_method,
          payment_status: formData.payment_method === 'cod' ? 'pending' : 'paid',
          status: 'pending',
          shipping_address_line1: formData.shipping_line1,
          shipping_address_line2: formData.shipping_line2 || null,
          shipping_city: formData.shipping_city,
          shipping_state: formData.shipping_state,
          shipping_postal_code: formData.shipping_postal_code,
          shipping_country: formData.shipping_country,
        })
        .select()
        .maybeSingle();

      if (orderError) {
        throw orderError;
      }

      if (order) {
        const itemInserts = orderItems.map((item) => ({
          ...item,
          order_id: order.id,
        }));

        const { error: itemsError } = await supabase.from('order_items').insert(itemInserts);

        if (itemsError) {
          throw itemsError;
        }

        await clearCart();
        setOrderNumber(order.order_number);
        setOrderComplete(true);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Order Confirmed!</h1>
        <p className="text-slate-600 mb-2">Thank you for your purchase.</p>
        <p className="text-lg font-medium text-slate-900 mb-8">
          Order Number: <span className="text-blue-600">{orderNumber}</span>
        </p>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-8">
          <p className="text-sm text-slate-600 mb-4">
            A confirmation email will be sent to <span className="font-medium">{user?.email}</span>
          </p>
          <div className="text-left space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Shipping Address</span>
              <span className="text-slate-900">
                {formData.shipping_line1}, {formData.shipping_city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Payment Method</span>
              <span className="text-slate-900 capitalize">
                {formData.payment_method === 'cod' ? 'Cash on Delivery' : 'Card'}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200">
              <span className="font-medium text-slate-900">Total</span>
              <span className="font-bold text-slate-900">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
          >
            View Orders
          </button>
          <button
            onClick={() => navigate('/products')}
            className="px-6 py-3 border border-slate-300 text-slate-600 font-medium rounded-xl hover:border-slate-400 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Checkout</h1>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4 mb-12">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                step >= s
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {s}
            </div>
            {s < 3 && <div className={`w-16 h-1 ${step > s ? 'bg-blue-600' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Shipping Information */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Shipping Information</h2>
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={formData.shipping_line1}
                    onChange={(e) => setFormData({ ...formData, shipping_line1: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="123 Main Street"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Apartment, suite, etc. (optional)
                  </label>
                  <input
                    type="text"
                    value={formData.shipping_line2}
                    onChange={(e) => setFormData({ ...formData, shipping_line2: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Apt 4B"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">City</label>
                    <input
                      type="text"
                      value={formData.shipping_city}
                      onChange={(e) => setFormData({ ...formData, shipping_city: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="City"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">State</label>
                    <input
                      type="text"
                      value={formData.shipping_state}
                      onChange={(e) => setFormData({ ...formData, shipping_state: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="State"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={formData.shipping_postal_code}
                      onChange={(e) => setFormData({ ...formData, shipping_postal_code: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="Postal Code"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Country</label>
                    <select
                      value={formData.shipping_country}
                      onChange={(e) => setFormData({ ...formData, shipping_country: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value="India">India</option>
                      <option value="USA">USA</option>
                      <option value="UK">UK</option>
                    </select>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!formData.shipping_line1 || !formData.shipping_city || !formData.shipping_state || !formData.shipping_postal_code}
                className="mt-6 w-full py-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Payment Method</h2>
              <div className="space-y-4">
                <label
                  className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.payment_method === 'card'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={formData.payment_method === 'card'}
                    onChange={() => setFormData({ ...formData, payment_method: 'card' })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <CreditCard className="w-6 h-6 text-slate-600" />
                  <div>
                    <p className="font-medium text-slate-900">Credit/Debit Card</p>
                    <p className="text-sm text-slate-500">Pay securely with your card</p>
                  </div>
                </label>

                <label
                  className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    formData.payment_method === 'cod'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={formData.payment_method === 'cod'}
                    onChange={() => setFormData({ ...formData, payment_method: 'cod' })}
                    className="w-4 h-4 text-blue-600"
                  />
                  <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                    <span className="text-green-600 font-bold text-xs">$</span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Cash on Delivery</p>
                    <p className="text-sm text-slate-500">Pay when you receive your order</p>
                  </div>
                </label>
              </div>

              {formData.payment_method === 'card' && (
                <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
                    <Lock className="w-4 h-4" />
                    Your payment is secure and encrypted
                  </div>
                  <div className="grid gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="4242 4242 4242 4242"
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        disabled
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          disabled
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">CVV</label>
                        <input
                          type="text"
                          placeholder="123"
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                          disabled
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-4">
                    This is a demo. No actual payment will be processed.
                  </p>
                </div>
              )}

              <div className="mt-6 flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-4 border border-slate-300 text-slate-600 font-medium rounded-xl hover:border-slate-400 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 py-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Review Order
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Review Your Order</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-2">Shipping Address</h3>
                  <p className="text-slate-900">
                    {formData.shipping_line1}
                    {formData.shipping_line2 && `, ${formData.shipping_line2}`}
                    <br />
                    {formData.shipping_city}, {formData.shipping_state} {formData.shipping_postal_code}
                    <br />
                    {formData.shipping_country}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-2">Payment Method</h3>
                  <p className="text-slate-900 capitalize">
                    {formData.payment_method === 'cod' ? 'Cash on Delivery' : 'Credit/Debit Card'}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-4">Order Items</h3>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden">
                          {item.product.images?.[0] ? (
                            <img
                              src={item.product.images[0].url}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-xs text-slate-400">No image</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-slate-900 text-sm">{item.product.name}</p>
                          <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-medium text-slate-900">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-4 border border-slate-300 text-slate-600 font-medium rounded-xl hover:border-slate-400 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    'Processing...'
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Place Order - ${total.toFixed(2)}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:sticky lg:top-24 h-fit">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Order Summary</h2>

            <div className="space-y-3 mb-6">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-slate-600">
                    {item.product.name} x {item.quantity}
                  </span>
                  <span className="text-slate-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal</span>
                <span className="text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600' : 'text-slate-900'}>
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Tax</span>
                <span className="text-slate-900">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3">
                <span className="font-bold text-slate-900">Total</span>
                <span className="font-bold text-xl text-slate-900">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
