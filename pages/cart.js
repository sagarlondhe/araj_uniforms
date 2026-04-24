import Header from "../components/Header";
import Footer from "../components/Footer";
import useCart from "../store/cartStore";
import useToast from "../store/toastStore";
import { useState } from "react";
import { buildOrderWhatsapp } from "../utils/whatsapp";

export default function Cart() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const removeItem = useCart((s) => s.removeItem);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const showToast = useToast((s) => s.showToast);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  // Cart item removal with toast
  const handleRemoveItem = (itemId, size, schoolId, itemName) => {
    removeItem(itemId, size, schoolId);
    showToast(`${itemName} removed from cart`, "success");
  };

  // Quantity update with toast
  const handleUpdateQuantity = (itemId, size, schoolId, newQty, itemName) => {
    if (newQty <= 0) {
      showToast("Quantity must be at least 1", "error");
      return;
    }
    updateQuantity(itemId, size, schoolId, newQty);
    showToast(`${itemName} quantity updated to ${newQty}`, "success");
  };

  // Clear cart with toast
  const handleClearCart = () => {
    clear();
    showToast("Cart cleared successfully", "success");
  };

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!name.trim()) {
      newErrors.name = "Full name is required";
    } else if (name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters long";
    } else if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      newErrors.name = "Name can only contain letters and spaces";
    }

    // Phone validation
    if (!phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ""))) {
      newErrors.phone = "Please enter a valid 10-digit Indian mobile number";
    }

    // Address validation
    if (!address.trim()) {
      newErrors.address = "Delivery address is required";
    } else if (address.trim().length < 10) {
      newErrors.address = "Address must be at least 10 characters long";
    } else if (address.trim().length < 20) {
      newErrors.address = "Please provide a more detailed delivery address";
    }

    setErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0, errors: newErrors };
  };

  const onWhatsApp = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      // Show validation error toast
      showToast("Please fill in all required fields correctly", "error");
      // Scroll to first error
      const firstErrorField = Object.keys(validation.errors)[0];
      const element = document.getElementById(firstErrorField);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const { url } = buildOrderWhatsapp({
        school: items[0]?.schoolName || '',
        schoolAddress: items[0]?.schoolAddress || '',
        className: items[0]?.className || '',
        items,
        total,
        customerName: name.trim(),
        customerPhone: phone.replace(/\s/g, ""),
        address: address.trim(),
      });
      window.open(url, "_blank");
      showToast("Order sent successfully via WhatsApp!", "success");
      clear();
      setName("");
      setPhone("");
      setAddress("");
    } catch (error) {
      console.error("Error creating WhatsApp order:", error);
      showToast("Failed to create order. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Shopping
              <span className="block text-yellow-300">Cart</span>
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Review your selected uniform items and proceed to checkout
            </p>
          </div>
        </div>
      </section>

      <main className="w-full px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 flex-grow">
        <div className="max-w-7xl mx-auto">
          {/* Cart Items Section - Full Width */}
          <div className="w-full">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6 sm:mb-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  Cart Items ({items.length})
                </h2>
                {items.length > 0 && (
                  <button
                    onClick={handleClearCart}
                    className="text-red-600 hover:text-red-700 font-medium text-sm transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {items.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
                  <span className="text-4xl text-gray-400">🛒</span>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">
                  Your cart is empty
                </h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                  Looks like you haven't added any uniform items yet. Start
                  shopping to fill your cart!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a
                    href="/schools"
                    className="inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg transform hover:scale-105"
                  >
                    <span className="mr-2">🛍</span>
                    Start Shopping
                  </a>
                  <a
                    href="/"
                    className="inline-flex items-center px-8 py-4 bg-white text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold text-lg"
                  >
                    <span className="mr-2">🏠</span>
                    Back Home
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-x-8 lg:items-start">
                {/* Cart Items List */}
                <div className="lg:col-span-8">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <ul className="divide-y divide-gray-200">
                  {items.map((item, idx) => {
                    // Debug: Log cart item image data
                    console.log(`Cart item ${idx} - Image fields:`, {
                      image: item.image,
                      imageUrl: item.imageUrl,
                      photo: item.photo,
                      picture: item.picture,
                      img: item.img,
                      name: item.name
                    });
                    
                    return (
                    <li
                      key={idx}
                      className="p-4 sm:p-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
                        {/* Product Image */}
                        <div className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                          <img
                            src={(item.image && !item.image.startsWith('http') ? `${window.location.origin}${item.image}` : item.image) || 'https://via.placeholder.com/300x400/f3f4f6/6b7280?text=No+Image'}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                            <div className="flex-1">
                              <div>
                                <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">
                                  {item.name}
                                </h3>
                                <div className="space-y-2">
                                  <div className="flex items-center text-sm text-gray-600">
                                    <span className="w-4 h-4 mr-2 text-blue-600">
                                      🏫
                                    </span>
                                    {item.schoolName}
                                  </div>
                                  {item.schoolAddress && (
                                    <div className="flex items-center text-sm text-gray-600">
                                      <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                      </svg>
                                      {item.schoolAddress}
                                    </div>
                                  )}
                                  {item.className && (
                                    <div className="flex items-center text-sm text-gray-600">
                                      <span className="w-4 h-4 mr-2 text-blue-600">
                                        📚
                                      </span>
                                      Class {item.className}
                                    </div>
                                  )}
                                  <div className="flex items-center text-sm text-gray-600">
                                    <span className="w-4 h-4 mr-2 text-blue-600">
                                      📏
                                    </span>
                                    Size: {item.size}
                                  </div>
                                  {item.gender && (
                                    <div className="flex items-center text-sm text-gray-600">
                                      <span className="w-4 h-4 mr-2 text-blue-600">
                                        👤
                                      </span>
                                      Gender: {item.gender.charAt(0).toUpperCase() + item.gender.slice(1)}
                                    </div>
                                  )}
                                </div>

                                {/* Quantity Controls */}
                                <div className="mt-4 sm:mt-6">
                                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Quantity
                                  </label>
                                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden w-fit">
                                    <button
                                      onClick={() =>
                                        handleUpdateQuantity(
                                          item.id,
                                          item.size,
                                          item.schoolId,
                                          item.qty - 1,
                                          item.name,
                                        )
                                      }
                                      className="p-2 sm:p-3 text-gray-600 hover:bg-gray-100 transition-colors"
                                      disabled={item.qty <= 1}
                                    >
                                      <span className="text-base sm:text-lg">−</span>
                                    </button>
                                    <span className="px-4 sm:px-6 py-2 sm:py-3 font-semibold text-gray-900 min-w-[50px] sm:min-w-[60px] text-center border-l border-r border-gray-300 text-sm sm:text-base">
                                      {item.qty}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleUpdateQuantity(
                                          item.id,
                                          item.size,
                                          item.schoolId,
                                          item.qty + 1,
                                          item.name,
                                        )
                                      }
                                      className="p-2 sm:p-3 text-gray-600 hover:bg-gray-100 transition-colors"
                                    >
                                      <span className="text-base sm:text-lg">+</span>
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Price and Remove */}
                              <div className="flex flex-col sm:items-end items-start gap-2 sm:gap-3 mt-4 sm:mt-0">
                                <div className="text-left sm:text-right">
                                  <p className="text-xl sm:text-2xl font-bold text-gray-900">
                                    ₹{item.price * item.qty}
                                  </p>
                                  <p className="text-xs sm:text-sm text-gray-600">
                                    ₹{item.price} × {item.qty}
                                  </p>
                                </div>
                                <button
                                  onClick={() =>
                                    handleRemoveItem(
                                      item.id,
                                      item.size,
                                      item.schoolId,
                                      item.name,
                                    )
                                  }
                                  className="px-3 sm:px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-xs sm:text-sm flex items-center"
                                >
                                  <span className="mr-1 sm:mr-2">🗑️</span>
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              </div>
                </div>

                {/* Order Summary Sidebar */}
                <div className="mt-6 sm:mt-8 lg:mt-0 lg:col-span-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-6">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-t-xl">
                  <h2 className="text-lg sm:text-xl font-bold">Order Summary</h2>
                </div>

                <dl className="px-4 sm:px-6 py-4 sm:py-6 space-y-3 sm:space-y-4">
                  <div className="flex justify-between text-base sm:text-lg">
                    <dt className="text-gray-600">
                      Subtotal ({items.length} items)
                    </dt>
                    <dd className="font-semibold text-gray-900">₹{total}</dd>
                  </div>
                  <div className="flex justify-between text-base sm:text-lg">
                    <dt className="text-gray-600">Shipping</dt>
                    <dd className="font-semibold text-green-600">FREE</dd>
                  </div>
                  <div className="flex justify-between text-base sm:text-lg">
                    <dt className="text-gray-600">Tax</dt>
                    <dd className="font-semibold text-gray-900">₹0</dd>
                  </div>
                  <div className="border-t border-gray-200 pt-3 sm:pt-4 mt-3 sm:mt-4">
                    <div className="flex justify-between">
                      <dt className="text-lg sm:text-xl font-bold text-gray-900">
                        Order Total
                      </dt>
                      <dd className="text-lg sm:text-xl font-bold text-gray-900">
                        ₹{total}
                      </dd>
                    </div>
                  </div>
                </dl>

                {/* Customer Information Form */}
                <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-gray-200 bg-gray-50">
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 pt-4 sm:pt-6 pb-3 sm:pb-4">
                    Customer Information
                  </h3>

                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        id="name"
                        type="text"
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                          errors.name
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300"
                        }`}
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                        onKeyPress={() =>
                          errors.name && setErrors({ ...errors, name: "" })
                        }
                        pattern="[a-zA-Z\s]{3,}"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                          errors.phone
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300"
                        }`}
                        placeholder="Your 10-digit mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                        onKeyPress={() =>
                          errors.phone && setErrors({ ...errors, phone: "" })
                        }
                        maxLength={10}
                        pattern="[6-9][0-9]{9}"
                        inputMode="numeric"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Delivery Address *
                      </label>
                      <textarea
                        id="address"
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                          errors.address
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300"
                        }`}
                        placeholder="Enter your complete delivery address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        onKeyPress={() =>
                          errors.address && setErrors({ ...errors, address: "" })
                        }
                        rows={3}
                        required
                      />
                      {errors.address && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.address}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <div className="mt-6 space-y-4">
                    <button
                      onClick={onWhatsApp}
                      disabled={isSubmitting}
                      className={`w-full flex items-center justify-center px-6 py-4 border border-transparent rounded-lg shadow-lg text-base font-semibold text-white transition transform hover:scale-105 ${
                        isSubmitting
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                          Processing Order...
                        </>
                      ) : (
                        <>
                          <span className="mr-3">📱</span>
                          Place Order via WhatsApp
                        </>
                      )}
                    </button>

                    {errors.submit && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                        <p className="text-sm text-red-600">{errors.submit}</p>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <a
                        href="/schools"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                      >
                        Continue Shopping
                      </a>
                      <button
                        onClick={handleClearCart}
                        className="flex-1 px-4 py-3 border border-red-300 rounded-lg shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 transition-colors"
                      >
                        Clear Cart
                      </button>
                    </div>
                  </div>
                </div>

                {/* Security Trust Badges */}
                <div className="px-4 sm:px-6 pb-4 sm:pb-6 bg-gray-50">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center justify-center p-3 bg-white rounded-lg border border-gray-200">
                      <span className="w-5 h-5 mr-2 text-green-600">🔒</span>
                      <span className="text-xs font-medium text-gray-700">
                        Secure Checkout
                      </span>
                    </div>
                    <div className="flex items-center justify-center p-3 bg-white rounded-lg border border-gray-200">
                      <span className="w-5 h-5 mr-2 text-blue-600">✅</span>
                      <span className="text-xs font-medium text-gray-700">
                        Fast Delivery
                      </span>
                    </div>
                  </div>
                </div>
              </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
