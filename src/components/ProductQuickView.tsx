import { useState } from 'react';
import { X, Star, Minus, Plus, ShoppingCart, Heart, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductWithImages } from '../lib/supabase';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store';
import { Link } from 'react-router-dom';

interface ProductQuickViewProps {
  product: ProductWithImages;
  onClose: () => void;
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { addToCart } = useCartStore();
  const { user } = useAuthStore();

  const images = product.images?.length > 0 ? product.images : [{ id: '0', url: '', alt: product.name }];
  const primaryImage = images[currentImageIndex];

  const handleAddToCart = async () => {
    if (!user) {
      return;
    }
    try {
      await addToCart(product, quantity);
      onClose();
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-white transition-colors"
        >
          <X className="w-6 h-6 text-slate-600" />
        </button>

        <div className="grid md:grid-cols-2 h-full max-h-[90vh]">
          {/* Image Section */}
          <div className="relative bg-slate-100 flex items-center justify-center">
            {primaryImage?.url ? (
              <img
                src={primaryImage.url}
                alt={primaryImage.alt || product.name}
                className="max-h-[50vh] md:max-h-[90vh] w-full object-contain"
              />
            ) : (
              <div className="text-slate-300">
                <ShoppingCart className="w-32 h-32" />
              </div>
            )}

            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-white transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-slate-600" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-white transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-slate-600" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentImageIndex ? 'bg-blue-600' : 'bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                -{discount}%
              </span>
            )}
          </div>

          {/* Details Section */}
          <div className="p-8 overflow-y-auto">
            <p className="text-sm text-slate-500 mb-2">{product.category?.name}</p>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{product.name}</h2>

            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.round(product.rating || 0)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-slate-600">
                {product.rating?.toFixed(1)} ({product.total_reviews} reviews)
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
              {product.compare_at_price && (
                <span className="text-xl text-slate-400 line-through">
                  ${product.compare_at_price.toFixed(2)}
                </span>
              )}
            </div>

            <p className="text-slate-600 mb-6">{product.description || 'No description available.'}</p>

            <div className="flex items-center gap-6 mb-6 text-sm">
              {product.brand && (
                <div>
                  <span className="text-slate-500">Brand:</span>
                  <span className="ml-2 text-slate-900">{product.brand}</span>
                </div>
              )}
              <div>
                <span className="text-slate-500">Stock:</span>
                <span className={`ml-2 ${product.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {product.stock_quantity > 0 ? `${product.stock_quantity} available` : 'Out of stock'}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-500 mb-6">
              Sold by{' '}
              <Link
                to={`/vendors/${product.vendor?.id}`}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {product.vendor?.business_name}
              </Link>
            </p>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-slate-700">Quantity:</span>
              <div className="flex items-center border border-slate-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 hover:bg-slate-100 transition-colors"
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4 text-slate-600" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  className="p-2 hover:bg-slate-100 transition-colors"
                  disabled={quantity >= product.stock_quantity}
                >
                  <Plus className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={product.stock_quantity === 0 || !user}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
              <button className="p-4 border border-slate-300 rounded-xl hover:border-slate-400 transition-colors">
                <Heart className="w-5 h-5 text-slate-600" />
              </button>
              <button className="p-4 border border-slate-300 rounded-xl hover:border-slate-400 transition-colors">
                <Share2 className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {!user && (
              <p className="text-sm text-slate-600 mb-6">
                <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
                  Sign in
                </Link>{' '}
                to add items to cart
              </p>
            )}

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      index === currentImageIndex
                        ? 'border-blue-600'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.alt || product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
