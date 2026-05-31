import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store';
import { ProductWithImages, Category } from '../../lib/supabase';
import { Plus, Package, Edit, Trash2, Star, AlertTriangle } from 'lucide-react';

export function VendorProductsPage() {
  const navigate = useNavigate();
  const { vendor } = useAuthStore();
  const [products, setProducts] = useState<ProductWithImages[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'low-stock'>('all');

  useEffect(() => {
    if (!vendor) {
      navigate('/vendor/onboarding');
      return;
    }
    fetchProducts();
    fetchCategories();
  }, [vendor]);

  const fetchProducts = async () => {
    if (!vendor) return;

    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          images:product_images (*),
          vendor:vendor_id (id, business_name, rating),
          category:category_id (id, name, slug)
        `)
        .eq('vendor_id', vendor.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data as ProductWithImages[]);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*').eq('is_active', true);
    if (data) setCategories(data);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await supabase.from('products').delete().eq('id', productId);
      setProducts(products.filter((p) => p.id !== productId));
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const handleToggleActive = async (product: ProductWithImages) => {
    try {
      await supabase
        .from('products')
        .update({ is_active: !product.is_active })
        .eq('id', product.id);

      setProducts(
        products.map((p) =>
          p.id === product.id ? { ...p, is_active: !p.is_active } : p
        )
      );
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  const filteredProducts = products.filter((product) => {
    switch (filter) {
      case 'active':
        return product.is_active;
      case 'inactive':
        return !product.is_active;
      case 'low-stock':
        return product.stock_quantity <= product.low_stock_threshold;
      default:
        return true;
    }
  });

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
          <h1 className="text-3xl font-bold text-slate-900">Products</h1>
          <p className="text-slate-600 mt-1">{products.length} products total</p>
        </div>
        <Link
          to="/vendor/products/new"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        {(['all', 'active', 'inactive', 'low-stock'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {f === 'all' ? 'All' : f === 'low-stock' ? 'Low Stock' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">
            {filter === 'all' ? 'No products yet' : `No ${filter.replace('-', ' ')} products`}
          </h3>
          <p className="text-slate-600 mb-6">
            {filter === 'all'
              ? 'Start adding products to your store'
              : 'Try a different filter'}
          </p>
          {filter === 'all' && (
            <Link
              to="/vendor/products/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Your First Product
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Product
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Category
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Price
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Stock
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">
                  Rating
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
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0].url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-5 h-5 text-slate-300" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 line-clamp-1">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500">{product.sku || 'No SKU'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-slate-600">{product.category?.name || 'Uncategorized'}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-medium text-slate-900">
                      ${product.price.toFixed(2)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-medium ${
                          product.stock_quantity <= product.low_stock_threshold
                            ? 'text-amber-600'
                            : 'text-slate-900'
                        }`}
                      >
                        {product.stock_quantity}
                      </span>
                      {product.stock_quantity <= product.low_stock_threshold && (
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span className="text-slate-600">
                        {product.rating?.toFixed(1) || '0.0'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.is_active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => navigate(`/vendor/products/${product.id}`)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleToggleActive(product)}
                        className={`p-2 transition-colors ${
                          product.is_active
                            ? 'text-slate-400 hover:text-amber-600'
                            : 'text-slate-400 hover:text-green-600'
                        }`}
                      >
                        <Package className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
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
