import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store';
import { Vendor } from '../../lib/supabase';
import { Store, CheckCircle, XCircle, Search, Eye } from 'lucide-react';

export function AdminVendorsPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const [vendors, setVendors] = useState<(Vendor & { profile: any })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');

  useEffect(() => {
    if (!user || profile?.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchVendors();
  }, [user, profile]);

  const fetchVendors = async () => {
    try {
      const { data, error } = await supabase
        .from('vendors')
        .select(`
          *,
          profile:user_id (id, email, full_name, created_at)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVendors(data || []);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (vendorId: string, approved: boolean) => {
    try {
      await supabase
        .from('vendors')
        .update({ is_approved: approved })
        .eq('id', vendorId);

      setVendors(
        vendors.map((v) =>
          v.id === vendorId ? { ...v, is_approved: approved } : v
        )
      );
    } catch (error) {
      console.error('Error updating vendor:', error);
    }
  };

  const filteredVendors = vendors.filter((vendor) => {
    const matchesSearch =
      vendor.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.business_email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'approved' && vendor.is_approved) ||
      (filter === 'pending' && !vendor.is_approved);

    return matchesSearch && matchesFilter;
  });

  const pendingCount = vendors.filter((v) => !v.is_approved).length;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-48 mb-8" />
          <div className="h-64 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Vendors</h1>
          <p className="text-slate-600 mt-1">
            {vendors.length} vendors total
            {pendingCount > 0 && ` (${pendingCount} pending approval)`}
          </p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendors..."
            className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'approved', 'pending'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'pending' && pendingCount > 0 && (
                <span className="ml-2 px-1.5 py-0.5 bg-blue-500 rounded-full text-xs">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {filteredVendors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">No vendors found</h3>
          <p className="text-slate-600">Try adjusting your search or filter</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Vendor
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Contact
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Products
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Revenue
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Status
                </th>
                <th className="text-right py-4 px-6 text-sm font-semibold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredVendors.map((vendor) => (
                <tr key={vendor.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center">
                        <Store className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{vendor.business_name}</p>
                        <p className="text-xs text-slate-500">
                          Joined {new Date(vendor.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-slate-600">{vendor.business_email}</p>
                    <p className="text-sm text-slate-500">{vendor.business_phone}</p>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-medium text-slate-900">{vendor.total_products}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-medium text-slate-900">
                      ${vendor.total_revenue.toFixed(2)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {vendor.is_approved ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        <CheckCircle className="w-3 h-3" />
                        Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                        <XCircle className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {!vendor.is_approved && (
                        <button
                          onClick={() => handleApprove(vendor.id, true)}
                          className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                      )}
                      {vendor.is_approved && (
                        <button
                          onClick={() => handleApprove(vendor.id, false)}
                          className="px-3 py-1.5 bg-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-300 transition-colors"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
