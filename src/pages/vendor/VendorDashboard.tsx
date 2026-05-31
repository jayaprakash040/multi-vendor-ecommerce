import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store';
import { Vendor, ProductWithImages } from '../../lib/supabase';
import {
  Package,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Star,
  Plus,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';

export function VendorDashboard() {
  const navigate = useNavigate();
  const { user, profile, vendor, setVendor } = useAuthStore();
  const [products, setProducts] = useState<ProductWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    averageRating: 0,
    lowStockCount: 0,
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (profile && profile.role !== 'vendor') {
      navigate('/');
      return;
    }

    if (!vendor) {
      navigate('/vendor/onboarding');
      return;
    }

    fetchData();
  }, [user, profile, vendor]);

  const fetchData = async () => {
    if (!vendor) return;

    setLoading(true);
    try {
      const [productsRes, ordersRes] = await Promise.all([
        supabase
          .from('products')
          .select(`
            *,
            images:product_images (*),
            vendor:vendor_id (id, business_name, rating),
            category:category_id (id, name, slug)
          `)
          .eq('vendor_id', vendor.id),
        supabase
          .from('order_items')
          .select('id, quantity, total_price, status')
          .eq('vendor_id', vendor.id),
      ]);

      if (productsRes.data) {
        setProducts(productsRes.data as ProductWithImages[]);
      }

      if (ordersRes.data && productsRes.data) {
        const lowStockProducts = productsRes.data.filter(
          (p) => p.stock_quantity <= p.low_stock_threshold
        );

        const totalOrders = ordersRes.data.length;
        const totalRevenue = ordersRes.data.reduce((acc, item) => acc + Number(item.total_price), 0);
        const avgRating =
          productsRes.data.reduce((acc, p) => acc + (p.rating || 0), 0) /
          (productsRes.data.length || 1);

        setStats({
          totalProducts: productsRes.data.length,
          totalOrders,
          totalRevenue,
          averageRating: avgRating,
          lowStockCount: lowStockProducts.length,
        });
      }
    } catch (error) {
      console.error('Error fetching vendor data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-48 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-xl" />
            ))}
          </div>
          <div className="h-64 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vendor Dashboard</h1>
          <p className="text-slate-600 mt-1">Welcome back, {vendor?.business_name}</p>
        </div>
        <Link
          to="/vendor/products/new"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Products</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Orders</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-cyan-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Revenue</p>
              <p className="text-2xl font-bold text-slate-900">
                ${stats.totalRevenue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <Star className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Avg. Rating</p>
              <p className="text-2xl font-bold text-slate-900">
                {stats.averageRating.toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockCount > 0 && (
        <div className="mb-8 bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-amber-900">Low Stock Alert</h3>
              <p className="text-sm text-amber-700">
                {stats.lowStockCount} product(s) are running low on stock
              </p>
            </div>
            <Link
              to="/vendor/products?filter=low-stock"
              className="px-4 py-2 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 transition-colors"
            >
              View Products
            </Link>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link
          to="/vendor/products"
          className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 hover:border-blue-300 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Manage Products</h3>
            <p className="text-sm text-slate-600">Add, edit, or remove products</p>
          </div>
        </Link>

        <Link
          to="/vendor/orders"
          className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 hover:border-blue-300 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">View Orders</h3>
            <p className="text-sm text-slate-600">Process and manage orders</p>
          </div>
        </Link>

        <Link
          to="/vendor/analytics"
          className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 hover:border-blue-300 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-cyan-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Analytics</h3>
            <p className="text-sm text-slate-600">Track your performance</p>
          </div>
        </Link>
      </div>

      {/* Recent Products */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Your Products</h2>
          <Link
            to="/vendor/products"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            View All
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">No products yet</h3>
            <p className="text-slate-600 mb-6">Start adding products to your store</p>
            <Link
              to="/vendor/products/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Your First Product
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {products.slice(0, 5).map((product) => (
              <Link
                key={product.id}
                to={`/vendor/products/${product.id}`}
                className="flex items-center gap-4 p-6 hover:bg-slate-50 transition-colors"
              >
                <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-slate-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{product.name}</p>
                  <p className="text-sm text-slate-500">
                    ${product.price.toFixed(2)} | Stock: {product.stock_quantity}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {product.stock_quantity <= product.low_stock_threshold && (
                    <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded">
                      Low Stock
                    </span>
                  )}
                  {!product.is_active && (
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded">
                      Inactive
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
