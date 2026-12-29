import Header from "../components/Header";
import Footer from "../components/Footer";
import useCart from "../store/cartStore";
import useToast from "../store/toastStore";
import { useEffect, useRef, useState } from "react";
import Head from 'next/head'
import { buildOrderWhatsapp } from "../utils/whatsapp";
import { useTranslation } from 'react-i18next';

export default function Cart() {
  const { t } = useTranslation();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const removeItem = useCart((s) => s.removeItem);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const hasHydrated = useCart((s) => s.hasHydrated);
  const showToast = useToast((s) => s.showToast);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const cancelClearButtonRef = useRef(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  // Cart item removal with toast
  const handleRemoveItem = (itemId, size, schoolId, itemName) => {
    removeItem(itemId, size, schoolId);
    showToast(`${itemName} ${t('cart.removedFromCart')}`, "success");
  };

  // Quantity update with toast
  const handleUpdateQuantity = (itemId, size, schoolId, newQty, itemName) => {
    if (newQty <= 0) {
      showToast(t('cart.quantityMustBeAtLeast1'), "error");
      return;
    }
    updateQuantity(itemId, size, schoolId, newQty);
    showToast(`${itemName} ${t('cart.quantityUpdated')} ${newQty}`, "success");
  };

  const handleClearCart = () => {
    setIsClearConfirmOpen(true);
  };

  const confirmClearCart = () => {
    clear();
    showToast(t('cart.cartClearedSuccessfully'), "success");
    setIsClearConfirmOpen(false);
  };

  useEffect(() => {
    if (!isClearConfirmOpen) return undefined;

    const previouslyFocused = document.activeElement;
    cancelClearButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsClearConfirmOpen(false);
      if (event.key !== "Tab") return;

      const dialog = document.getElementById("clear-cart-dialog");
      const buttons = dialog?.querySelectorAll("button:not([disabled])");
      const firstButton = buttons?.[0];
      const lastButton = buttons?.[buttons.length - 1];

      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton?.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isClearConfirmOpen]);

  const validateForm = () => {
    const newErrors = {};

    // Name validation
    if (!name.trim()) {
      newErrors.name = t('cart.fullNameRequired');
    } else if (name.trim().length < 3) {
      newErrors.name = t('cart.nameTooShort');
    } else if (!/^[\p{L}\p{M}\s]+$/u.test(name.trim())) {
      newErrors.name = t('cart.nameOnlyLetters');
    }

    // Phone validation
    if (!phone.trim()) {
      newErrors.phone = t('cart.phoneRequired');
    } else if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ""))) {
      newErrors.phone = t('cart.phoneInvalid');
    }

    // Address validation
    if (!address.trim()) {
      newErrors.address = t('cart.addressRequired');
    } else if (address.trim().length < 10) {
      newErrors.address = t('cart.addressTooShort');
    } else if (address.trim().length < 20) {
      newErrors.address = t('cart.addressMoreDetail');
    }

    setErrors(newErrors);
    return { isValid: Object.keys(newErrors).length === 0, errors: newErrors };
  };

  const onWhatsApp = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      // Show validation error toast
      showToast(t('cart.fillAllRequiredFields'), "error");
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
      showToast(t('cart.orderSentSuccessfully'), "success");
      clear();
      setName("");
      setPhone("");
      setAddress("");
    } catch (error) {
      console.error("Error creating WhatsApp order:", error);
      showToast(t('cart.failedToCreateOrder'), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <Head>
        <title>{`${t('cart.title')} ${t('cart.subtitle')} | ${t('common.appName')}`}</title>
        <meta name="description" content={t('cart.description')} />
      </Head>

      {/* Hero Section */}
      <section className="brand-hero">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              {t('cart.title')}
              <span className="hero-highlight block">{t('cart.subtitle')}</span>
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              {t('cart.description')}
            </p>
          </div>
        </div>
      </section>

      <main className="w-full px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 flex-grow">
        <div className="max-w-7xl mx-auto">
          {/* Cart Items Section - Full Width */}
          <div className="w-full">
            <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-soft sm:mb-8 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {t('cart.cartItems')} ({hasHydrated ? items.length : "—"})
                </h2>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="text-red-600 hover:text-red-700 font-medium text-sm transition-colors"
                  >
                    {t('cart.clearAll')}
                  </button>
                )}
              </div>
            </div>

            {!hasHydrated ? (
              <div
                className="space-y-4"
                role="status"
                aria-label={t('common.loading')}
              >
                {[0, 1].map((row) => (
                  <div
                    key={row}
                    className="loading flex items-center gap-4 overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-soft"
                  >
                    <div className="h-24 w-24 flex-shrink-0 rounded-xl bg-gray-100 sm:h-28 sm:w-28" />
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="h-5 w-2/3 rounded bg-gray-100" />
                      <div className="h-4 w-1/2 rounded bg-gray-100" />
                      <div className="h-4 w-1/3 rounded bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-3xl border border-gray-200 bg-white px-6 py-14 text-center shadow-soft sm:px-12 sm:py-16">
                <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50 text-primary-700">
                  <svg className="h-9 w-9" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M3 3h2l2.4 12.2a2 2 0 002 1.6h8.8a2 2 0 002-1.6L22 8H6M10 21h.01M18 21h.01" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">
                  {t('cart.cartEmpty')}
                </h3>
                <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                  {t('cart.cartEmptyDescription')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a
                    href="/schools"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-700 px-7 py-3.5 text-base font-semibold text-white shadow-soft transition hover:bg-primary-800 hover:shadow-medium"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 7h12l1 13H5L6 7zm3 0V5a3 3 0 016 0v2" />
                    </svg>
                    {t('cart.startShopping')}
                  </a>
                  <a
                    href="/"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-7 py-3.5 text-base font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10.5L12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7" />
                    </svg>
                    {t('common.backToHome')}
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-x-8 lg:items-start">
                {/* Cart Items List */}
                <div className="lg:col-span-8">
                  <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft">
                <ul className="divide-y divide-gray-200">
                  {items.map((item) => {
                    return (
                    <li
                      key={`${item.id}-${item.size}-${item.schoolId}`}
                      className="p-4 sm:p-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
                        {/* Product Image */}
                        <div className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                          <img
                            src={item.image || '/placeholder.png'}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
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
                                    <svg className="mr-2 h-4 w-4 flex-shrink-0 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" />
                                    </svg>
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
                                      <svg className="mr-2 h-4 w-4 flex-shrink-0 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M12 6.3C10.8 5.5 9.2 5 7.5 5S4.2 5.5 3 6.3v13c1.2-.8 2.8-1.3 4.5-1.3s3.3.5 4.5 1.3m0-13C13.2 5.5 14.8 5 16.5 5S19.8 5.5 21 6.3v13c-1.2-.8-2.8-1.3-4.5-1.3s-3.3.5-4.5 1.3m0-13v13" />
                                      </svg>
                                      {t('products.class')} {item.className}
                                    </div>
                                  )}
                                  <div className="flex items-center text-sm text-gray-600">
                                    <svg className="mr-2 h-4 w-4 flex-shrink-0 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M3 8h18v8H3zM7 8v4m4-4v2m4-2v4m4-4v2" />
                                    </svg>
                                    {t('cart.size')}: {item.size}
                                  </div>
                                  {item.gender && (
                                    <div className="flex items-center text-sm text-gray-600">
                                      <svg className="mr-2 h-4 w-4 flex-shrink-0 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M20 21a8 8 0 00-16 0m8-10a4 4 0 100-8 4 4 0 000 8z" />
                                      </svg>
                                      {t('products.gender')}: {item.gender.charAt(0).toUpperCase() + item.gender.slice(1)}
                                    </div>
                                  )}
                                </div>

                                {/* Quantity Controls */}
                                <div className="mt-4 sm:mt-6">
                                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    {t('cart.quantity')}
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
                                  className="inline-flex items-center rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:px-4 sm:text-sm"
                                >
                                  <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                                  </svg>
                                  {t('cart.remove')}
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
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-soft">
                <div className="bg-[#1d376f] px-4 py-4 text-white sm:px-6">
                  <h2 className="text-lg sm:text-xl font-bold">{t('cart.orderSummary')}</h2>
                </div>

                <dl className="px-4 sm:px-6 py-4 sm:py-6 space-y-3 sm:space-y-4">
                  <div className="flex justify-between text-base sm:text-lg">
                    <dt className="text-gray-600">
                      {t('cart.subtotal', { count: items.length })}
                    </dt>
                    <dd className="font-semibold text-gray-900">₹{total}</dd>
                  </div>
                  <div className="flex justify-between text-base sm:text-lg">
                    <dt className="text-gray-600">{t('cart.shipping')}</dt>
                    <dd className="font-semibold text-green-600">{t('cart.free')}</dd>
                  </div>
                  <div className="flex justify-between text-base sm:text-lg">
                    <dt className="text-gray-600">{t('cart.tax')}</dt>
                    <dd className="font-semibold text-gray-900">₹0</dd>
                  </div>
                  <div className="border-t border-gray-200 pt-3 sm:pt-4 mt-3 sm:mt-4">
                    <div className="flex justify-between">
                      <dt className="text-lg sm:text-xl font-bold text-gray-900">
                        {t('cart.orderTotal')}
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
                    {t('cart.customerInformation')}
                  </h3>

                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                        {t('cart.fullName')}
                      </label>
                      <input
                        id="name"
                        type="text"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "name-error" : undefined}
                        autoComplete="name"
                        required
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                          errors.name
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300"
                        }`}
                        placeholder={t('cart.fullNamePlaceholder')}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((current) => ({ ...current, name: "" }));
                        }}
                      />
                      {errors.name && (
                        <p id="name-error" className="mt-1 text-sm text-red-600">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                        {t('cart.phoneNumber')}
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        autoComplete="tel"
                        required
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                          errors.phone
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300"
                        }`}
                        placeholder={t('cart.phonePlaceholder')}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/[^0-9]/g, ''));
                          if (errors.phone) setErrors((current) => ({ ...current, phone: "" }));
                        }}
                        maxLength={10}
                        pattern="[6-9][0-9]{9}"
                        inputMode="numeric"
                      />
                      {errors.phone && (
                        <p id="phone-error" className="mt-1 text-sm text-red-600">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
                        {t('cart.deliveryAddress')}
                      </label>
                      <textarea
                        id="address"
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={errors.address ? "address-error" : undefined}
                        autoComplete="street-address"
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                          errors.address
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300"
                        }`}
                        placeholder={t('cart.addressPlaceholder')}
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (errors.address) setErrors((current) => ({ ...current, address: "" }));
                        }}
                        rows={3}
                        required
                      />
                      {errors.address && (
                        <p id="address-error" className="mt-1 text-sm text-red-600">
                          {errors.address}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <div className="mt-6 space-y-4">
                    <button
                      type="button"
                      onClick={onWhatsApp}
                      disabled={isSubmitting || !hasHydrated}
                      className={`w-full flex items-center justify-center px-6 py-4 border border-transparent rounded-lg shadow-lg text-base font-semibold text-white transition transform hover:scale-105 ${
                        isSubmitting
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                          {t('cart.processingOrder')}
                        </>
                      ) : (
                        <>
                          <span className="mr-3">📱</span>
                          {t('cart.placeOrderWhatsApp')}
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
                        {t('cart.continueShopping')}
                      </a>
                      <button
                        onClick={handleClearCart}
                        className="flex-1 px-4 py-3 border border-red-300 rounded-lg shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 transition-colors"
                      >
                        {t('cart.clearCart')}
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
                        {t('cart.secureCheckout')}
                      </span>
                    </div>
                    <div className="flex items-center justify-center p-3 bg-white rounded-lg border border-gray-200">
                      <span className="w-5 h-5 mr-2 text-blue-600">✅</span>
                      <span className="text-xs font-medium text-gray-700">
                        {t('cart.fastDelivery')}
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
      {isClearConfirmOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            id="clear-cart-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-cart-title"
            aria-describedby="clear-cart-description"
            className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-strong sm:p-8"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
              </svg>
            </div>
            <h2 id="clear-cart-title" className="text-xl font-bold text-gray-900">
              {t('cart.confirmClearTitle')}
            </h2>
            <p id="clear-cart-description" className="mt-2 text-sm leading-6 text-gray-600">
              {t('cart.confirmClearDescription')}
            </p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelClearButtonRef}
                type="button"
                onClick={() => setIsClearConfirmOpen(false)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmClearCart}
                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {t('cart.clearCart')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
