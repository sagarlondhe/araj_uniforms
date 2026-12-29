import { useState } from 'react'
import { useRouter } from 'next/router'
import useToast from '../store/toastStore'
import useCart from '../store/cartStore'
import { useTranslation } from 'react-i18next'

export default function ProductCard({product, onAdd, schoolInfo, schoolNameMap}){
  const { t } = useTranslation()
  const [isAdding, setIsAdding] = useState(false)
  const [showCartOption, setShowCartOption] = useState(false)
  const [selectedSize, setSelectedSize] = useState('')
  const [isHovered, setIsHovered] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const router = useRouter()
  const showToast = useToast(s=>s.showToast)
  const hasHydrated = useCart(s=>s.hasHydrated)
  const cartError = useCart(s=>s.error)
  const clearCartError = useCart(s=>s.clearError)
  const clearCart = useCart(s=>s.clear)

  const handleAdd = async () => {
    if (!hasHydrated) return

    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      showToast(t('productCard.selectSize'), 'warning')
      return
    }

    // Clear any previous cart errors
    if (cartError) {
      clearCartError()
    }

    setIsAdding(true)
    try {
      const itemToAdd = {
        ...product,
        id: product._id,
        size: selectedSize,
        schoolId: product.schoolId || schoolInfo?.schoolId || '',
        schoolName: schoolNameMap?.[product.schoolId] || schoolInfo?.schoolName || '',
        schoolAddress: schoolInfo?.schoolAddress || '',
        className: schoolInfo?.className || '',
        gender: product.gender || ''
      }
      
      const added = onAdd(itemToAdd)
      
      // Check if add was successful
      if (!added) {
        return
      }
      
      // Check if there was an error (different school)
      if (cartError) {
        showToast(cartError, 'error')
        clearCartError()
        // Show clear cart option
        setShowCartOption(true)
      } else {
        const schoolName = schoolNameMap?.[product.schoolId] || schoolInfo?.schoolName || 'your selected school'
        showToast(`${product.name} (Size: ${selectedSize}) added to cart from ${schoolName}`)
        setShowCartOption(true)
        // Reset selected size after adding to cart
        setSelectedSize('')
      }
    } catch (error) {
      showToast(t('productCard.failedToAddToCart'), 'error')
    } finally {
      setIsAdding(false)
    }
  }

  const handleViewCart = () => {
    router.push('/cart')
  }

  const handleContinueShopping = () => {
    setShowCartOption(false)
    setSelectedSize('')
  }

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted)
    showToast(isWishlisted ? t('productCard.removedFromWishlist') : t('productCard.addedToWishlist'))
  }

  const handleQuickView = () => {
    // Quick view functionality
    console.log('Quick view:', product.name)
  }

  return (
    <>
      <div className="surface-card-interactive group relative overflow-hidden">
        {/* Product Image Container */}
        <div 
          className="relative aspect-[4/5] overflow-hidden bg-gray-100"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleQuickView}
        >
          <img 
            src={product.image || 'https://via.placeholder.com/300x400/f3f4f6/6b7280?text=No+Image'}
            alt={product.name} 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          {/* Overlay on Hover */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}></div>
          
          {/* Quick Actions */}
          <div className={`absolute right-3 top-3 space-y-2 transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : 'translate-x-0 opacity-100 sm:translate-x-4 sm:opacity-0'}`}>
            <button 
              onClick={(e) => { e.stopPropagation(); handleWishlist(); }}
              type="button"
              aria-label={t(isWishlisted ? 'productCard.removeFromWishlist' : 'productCard.addToWishlist')}
              aria-pressed={isWishlisted}
              className="w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 transition-colors group"
            >
              <svg className={`w-4 h-4 transition-colors ${isWishlisted ? 'text-red-500' : 'text-gray-600 group-hover:text-red-500'}`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); handleQuickView(); }}
              type="button"
              aria-label={t('common.view')}
              className="w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-blue-50 transition-colors group"
            >
              <svg className="w-4 h-4 text-gray-600 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>
          </div>
          
          {/* Discount Badge */}
          {product.originalPrice && product.originalPrice > product.price && (
            <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold">
              {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% {t('productCard.off')}
            </div>
          )}
          
          {/* New Badge */}
          {!product.originalPrice && (
            <div className="absolute top-3 left-3 bg-green-600 text-white px-2 py-1 rounded text-xs font-bold">
              {t('productCard.new')}
            </div>
          )}
        </div>

        {/* Product Content */}
        <div className="p-4 sm:p-5">
          {/* Brand/Category */}
          <div className="mb-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">
              {product.gender === 'boys' ? t('productCard.boys') : product.gender === 'girls' ? t('productCard.girls') : t('productCard.unisex')}
            </span>
          </div>

          {/* Product Name */}
          <h3 className="mb-3 line-clamp-2 min-h-12 cursor-pointer text-sm font-semibold leading-6 text-gray-900 transition-colors hover:text-primary-700 sm:text-base" onClick={handleQuickView}>
            {product.name}
          </h3>

          {/* Size Options */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-3">
              <div className="flex space-x-1">
                {product.sizes.slice(0, 4).map((size, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={selectedSize === size}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      selectedSize === size
                        ? 'border-primary-600 bg-primary-50 text-primary-800'
                        : 'border-gray-300 hover:border-gray-400 text-gray-600'
                    }`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
                {product.sizes.length > 4 && (
                  <span className="text-xs text-gray-500 px-2 py-1">+{product.sizes.length - 4}</span>
                )}
              </div>
            </div>
          )}

          {/* Price Section */}
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-baseline">
              <span className="text-base sm:text-lg font-bold text-gray-900">₹{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs sm:text-sm text-gray-500 line-through ml-1 sm:ml-2">₹{product.originalPrice}</span>
              )}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-green-600 font-semibold">
                {t('productCard.save')} ₹{product.originalPrice - product.price}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button 
            onClick={handleAdd}
            disabled={isAdding || !hasHydrated}
            className={`flex w-full items-center justify-center space-x-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
              isAdding
                ? 'cursor-not-allowed bg-gray-200 text-gray-500'
                : 'bg-primary-700 text-white shadow-soft hover:bg-primary-800 hover:shadow-medium'
            }`}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                <span>{t('productCard.adding')}</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>{t('productCard.addToCart')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showCartOption && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="cart-result-title" className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-strong">
            <div className="text-center">
              {cartError ? (
                <>
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  
                  <h3 id="cart-result-title" className="mb-2 text-lg font-semibold text-gray-900">{t('productCard.schoolConflict')}</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    {cartError}
                  </p>
                  
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        clearCart()
                        handleContinueShopping()
                      }}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                    >
                      {t('productCard.clearCartAddItem')}
                    </button>
                    <button
                      onClick={handleContinueShopping}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded transition-colors"
                    >
                      {t('productCard.keepCurrentCart')}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  
                  <h3 id="cart-result-title" className="mb-2 text-lg font-semibold text-gray-900">{t('productCard.addedToCart')}</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    {product.name}
                    {selectedSize && <span> (Size: {selectedSize})</span>}
                    <br />
                    {t('productCard.hasBeenAdded')}
                  </p>
                  
                  <div className="space-y-2">
                    <button
                      onClick={handleViewCart}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                    >
                      {t('productCard.viewCart')}
                    </button>
                    <button
                      onClick={handleContinueShopping}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded transition-colors"
                    >
                      {t('productCard.continueShopping')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
