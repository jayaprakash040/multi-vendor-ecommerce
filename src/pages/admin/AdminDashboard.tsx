import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store';
import {
  Users,
  Store,
  Package,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
} from 'lucide-react';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVendors: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingVendors: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentVendors, setRecentVendors] = useState<any[]>([]);

  useEffect(() => {
    if (!user || profile?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, profile]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, vendorsRes, productsRes, ordersRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact' }),
        supabase.from('vendors').select('*, profile:user_id (email, full_name)'),
        supabase.from('products').select('id', { count: 'exact' }),
        supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

      const vendors = vendorsRes.data || [];
      const orders = ordersRes.data || [];

      const totalRevenue = orders.reduce((acc, order) => acc + Number(order.total_amount), 0);
      const pendingVendors = vendors.filter((v) => !v.is_approved).length;

      setStats({
        totalUsers: usersRes.count || 0,
        totalVendors: vendors.length,
        totalProducts: productsRes.count || 0,
        totalOrders: orders.length,
        totalRevenue,
        pendingVendors,
      });

      setRecentOrders(orders.slice(0, 5));
      setRecentVendors(vendors.slice(0, 5));
    } catch (error) {
      console.error('Error fetching admin data:', error);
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
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Admin Dashboard</h1>

      {/* Pending Actions Alert */}
      {stats.pendingVendors > 0 && (
        <div className="mb-8 bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-amber-900">Pending Vendor Applications</h3>
              <p className="text-sm text-amber-700">
                {stats.pendingVendors} vendor application(s) awaiting approval
              </p>
            </div>
            <Link
              to="/admin/vendors"
              className="px-4 py-2 bg-amber-600 text-white font-medium rounded-lg hover:bg-amber-700 transition-colors"
            >
              Review
            </Link>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Users</p>
              <p className="text-xl font-bold text-slate-900">{stats.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Store className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Vendors</p>
              <p className="text-xl font-bold text-slate-900">{stats.totalVendors}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-cyan-100 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-cyan-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Products</p>
              <p className="text-xl font-bold text-slate-900">{stats.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Orders</p>
              <p className="text-xl font-bold text-slate-900">{stats.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Revenue</p>
              <p className="text-xl font-bold text-slate-900">
                ${stats.totalRevenue.toFixed(0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Growth</p>
              <p className="text-xl font-bold text-green-600">+12%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link
          to="/admin/vendors"
          className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 hover:border-blue-300 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <Store className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Manage Vendors</h3>
            <p className="text-sm text-slate-600">Approve and manage vendors</p>
          </div>
        </Link>

        <Link
          to="/admin/orders"
          className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 hover:border-blue-300 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">View Orders</h3>
            <p className="text-sm text-slate-600">Monitor all platform orders</p>
          </div>
        </Link>

        <Link
          to="/admin/categories"
          className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4 hover:border-blue-300 hover:shadow-lg transition-all"
        >
          <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-cyan-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Categories</h3>
            <p className="text-sm text-slate-600">Manage product categories</p>
          </div>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">Recent Orders</h2>
          </div>
          <div className="divide-y divide-slate-200">
            {recentOrders.map((order) => (
              <div key={order.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">#{order.order_number}</p>
                    <p className="text-sm text-slate-500">
                      ${order.total_amount.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        order.status === 'delivered'
                          ? 'bg-green-100 text-green-700'
                          : order.status === 'cancelled'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100'
                      }`}
                    >
                      {order.status}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Vendors */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Vendors</h2>
            <Link
              to="/admin/vendors"
              className="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-200">
            {recentVendors.map((vendor) => (
              <div key={vendor.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center">
                      <Store className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{vendor.business_name}</p>
                      <p className="text-sm text-slate-500">{vendor.business_email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {vendor.is_approved ? (
                      <span className="flex items-center gap-1 text-green-600 text-sm">
                        <CheckCircle className="w-4 h-4" />
                        Approved
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-600 text-sm">
                        <XCircle className="w-4 h-4" />
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
