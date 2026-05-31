import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { OrderWithItems } from '../lib/supabase';
import { Package, ChevronRight, Eye, MapPin, Calendar } from 'lucide-react';

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          items:order_items (
            *,
            product:product_id (
              *,
              images:product_images (*),
              vendor:vendor_id (id, business_name, rating)
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data as OrderWithItems[]);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'confirmed':
      case 'processing':
        return 'bg-blue-100 text-blue-700';
      case 'shipped':
        return 'bg-cyan-100 text-cyan-700';
      case 'delivered':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
      case 'refunded':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-32 mb-8" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-xl mb-4" />
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Package className="w-12 h-12 text-slate-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">No orders yet</h1>
        <p className="text-slate-600 mb-8">You haven't placed any orders yet.</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
        >
          Start Shopping
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">My Orders</h1>

      {selectedOrder ? (
        <OrderDetail order={selectedOrder} onBack={() => setSelectedOrder(null)} getStatusColor={getStatusColor} />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-slate-500">Order #{order.order_number}</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">
                      ${order.total_amount.toFixed(2)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                <div className="flex items-center gap-6 text-sm text-slate-600 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {order.shipping_city}, {order.shipping_state}
                  </div>
                </div>

                <div className="flex items-center gap-4 overflow-x-auto pb-2">
                  {order.items.slice(0, 4).map((item) => (
                    <div key={item.id} className="flex-shrink-0">
                      <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden">
                        {item.product?.images?.[0] ? (
                          <img
                            src={item.product.images[0].url}
                            alt={item.product_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-6 h-6 text-slate-300" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="flex-shrink-0 w-16 h-16 bg-slate-100 rounded-lg flex items-center justify-center">
                      <span className="text-sm text-slate-500">+{order.items.length - 4}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 flex items-center justify-between">
                <p className="text-sm text-slate-600">{order.items.length} items</p>
                <button
                  onClick={() => setSelectedOrder(order)}
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                  View Details
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OrderDetail({
  order,
  onBack,
  getStatusColor,
}: {
  order: OrderWithItems;
  onBack: () => void;
  getStatusColor: (status: string) => string;
}) {
  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
      >
        <ChevronRight className="w-5 h-5 rotate-180" />
        Back to Orders
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500">Order #{order.order_number}</p>
              <p className="text-xl font-bold text-slate-900 mt-1">
                ${order.total_amount.toFixed(2)}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>
        </div>

        {/* Order Timeline */}
        <div className="p-6 border-b border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4">Order Timeline</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                order.status !== 'pending' ? 'bg-green-100' : 'bg-blue-100'
              }`}>
                <Package className={`w-5 h-5 ${
                  order.status !== 'pending' ? 'text-green-600' : 'text-blue-600'
                }`} />
              </div>
              <div>
                <p className="font-medium text-slate-900">Order Placed</p>
                <p className="text-sm text-slate-500">
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
            </div>
            {order.status !== 'pending' && (
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Package className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Processing</p>
                  <p className="text-sm text-slate-500">Your order is being prepared</p>
                </div>
              </div>
            )}
            {(order.status === 'shipped' || order.status === 'delivered') && order.tracking_number && (
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Shipped</p>
                  <p className="text-sm text-slate-500">Tracking: {order.tracking_number}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Shipping Address */}
        <div className="p-6 border-b border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4">Shipping Address</h3>
          <p className="text-slate-600">
            {order.shipping_address_line1}
            {order.shipping_address_line2 && <>, {order.shipping_address_line2}</>}
            <br />
            {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
            <br />
            {order.shipping_country}
          </p>
        </div>

        {/* Order Items */}
        <div className="p-6">
          <h3 className="font-bold text-slate-900 mb-4">Order Items</h3>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="w-20 h-20 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                  {item.product?.images?.[0] ? (
                    <img
                      src={item.product.images[0].url}
                      alt={item.product_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-slate-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{item.product_name}</p>
                  <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                  <p className="text-sm text-slate-500">
                    {item.product?.vendor?.business_name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">${item.total_price.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Subtotal</span>
              <span className="text-slate-900">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Shipping</span>
              <span className="text-slate-900">${order.shipping_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Tax</span>
              <span className="text-slate-900">${order.tax_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t border-slate-200">
              <span className="text-slate-900">Total</span>
              <span className="text-slate-900">${order.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
