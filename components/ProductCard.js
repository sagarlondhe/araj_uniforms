import { useState } from 'react'
import { useRouter } from 'next/router'
import useToast from '../store/toastStore'
import useCart from '../store/cartStore'

export default function ProductCard({product, onAdd, schoolInfo, schoolNameMap}){
  const [isAdding, setIsAdding] = useState(false)
  const [showCartOption, setShowCartOption] = useState(false)
  const [selectedSize, setSelectedSize] = useState('')
  const [isHovered, setIsHovered] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const router = useRouter()
  const showToast = useToast(s=>s.showToast)
  const cartError = useCart(s=>s.error)
  const clearCartError = useCart(s=>s.clearError)
  const clearCart = useCart(s=>s.clear)

  const handleAdd = async () => {
    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      showToast('Please select a size', 'warning')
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
      
      // Debug: Log product data when adding to cart
      console.log('Adding to cart - Product data:', product)
      console.log('Adding to cart - Item data:', itemToAdd)
      console.log('Adding to cart - Image fields:', {
        image: product.image,
        imageUrl: product.imageUrl,
        photo: product.photo,
        picture: product.picture,
        img: product.img
      })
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
      showToast('Failed to add to cart', 'error')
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
    showToast(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  const handleQuickView = () => {
    // Quick view functionality
    console.log('Quick view:', product.name)
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 group relative">
        {/* Product Image Container */}
        <div 
          className="relative overflow-hidden bg-gray-50 cursor-pointer"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleQuickView}
        >
          <img 
            src={(product.image && !product.image.startsWith('http') ? `${window.location.origin}${product.image}` : product.image) || 'https://via.placeholder.com/300x400/f3f4f6/6b7280?text=No+Image'} 
            alt={product.name} 
            className="w-full h-48 sm:h-64 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          {/* Overlay on Hover */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}></div>
          
          {/* Quick Actions */}
          <div className={`absolute top-3 right-3 space-y-2 transition-all duration-300 ${isHovered ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`}>
            <button 
              onClick={(e) => { e.stopPropagation(); handleWishlist(); }}
              className="w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 transition-colors group"
            >
              <svg className={`w-4 h-4 transition-colors ${isWishlisted ? 'text-red-500' : 'text-gray-600 group-hover:text-red-500'}`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); handleQuickView(); }}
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
              {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
            </div>
          )}
          
          {/* New Badge */}
          {!product.originalPrice && (
            <div className="absolute top-3 left-3 bg-green-600 text-white px-2 py-1 rounded text-xs font-bold">
              NEW
            </div>
          )}
        </div>

        {/* Product Content */}
        <div className="p-3 sm:p-4">
          {/* Brand/Category */}
          <div className="mb-2">
            <span className="text-xs text-gray-500 uppercase tracking-wide font-semibold">
              {product.gender === 'boys' ? 'BOYS' : product.gender === 'girls' ? 'GIRLS' : 'UNISEX'}
            </span>
          </div>

          {/* Product Name */}
          <h3 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2 sm:mb-3 line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer" onClick={handleQuickView}>
            {product.name}
          </h3>

          {/* Size Options */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-3">
              <div className="flex space-x-1">
                {product.sizes.slice(0, 4).map((size, index) => (
                  <span 
                    key={index}
                    className={`text-xs px-2 py-1 border rounded cursor-pointer transition-colors ${
                      selectedSize === size 
                        ? 'border-blue-500 bg-blue-50 text-blue-700' 
                        : 'border-gray-300 hover:border-gray-400 text-gray-600'
                    }`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </span>
                ))}
                {product.sizes.length > 4 && (
                  <span className="text-xs text-gray-500 px-2 py-1">+{product.sizes.length - 4}</span>
                )}
              </div>
            </div>
          )}

          {/* Price Section */}
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="flex items-baseline">
              <span className="text-base sm:text-lg font-bold text-gray-900">₹{product.price}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs sm:text-sm text-gray-500 line-through ml-1 sm:ml-2">₹{product.originalPrice}</span>
              )}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-green-600 font-semibold">
                Save ₹{product.originalPrice - product.price}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <button 
            onClick={handleAdd}
            disabled={isAdding}
            className={`w-full py-2 sm:py-2.5 px-3 sm:px-4 rounded-md font-semibold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center space-x-1 sm:space-x-2 ${
              isAdding 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm hover:shadow-md'
            }`}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showCartOption && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <div className="text-center">
              {cartError ? (
                <>
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">School Conflict</h3>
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
                      Clear Cart & Add This Item
                    </button>
                    <button
                      onClick={handleContinueShopping}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded transition-colors"
                    >
                      Keep Current Cart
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
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Added to Cart!</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    {product.name}
                    {selectedSize && <span> (Size: {selectedSize})</span>}
                    <br />
                    has been added to your cart.
                  </p>
                  
                  <div className="space-y-2">
                    <button
                      onClick={handleViewCart}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                    >
                      View Cart
                    </button>
                    <button
                      onClick={handleContinueShopping}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded transition-colors"
                    >
                      Continue Shopping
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
