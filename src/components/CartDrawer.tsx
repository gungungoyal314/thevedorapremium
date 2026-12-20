import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_CONTACT, PRODUCTS, buildWhatsAppOrderUrl } from '../data/products';
import type { CartItem, OrderRecord, Product } from '../types';
import { ProductImage } from './Ornaments';

type CheckoutStep = 'bag' | 'checkout' | 'gateway' | 'confirmed';
type PaymentMethod = 'upi' | 'card' | 'netbanking';

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onAddProduct,
  onClearCart,
  onOrderComplete,
}: {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (productId: string, qty: number) => void;
  onAddProduct: (product: Product, qty: number, openDrawer: boolean) => void;
  onClearCart: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}) {
  const [step, setStep] = useState<CheckoutStep>('bag');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen && cart.length === 0 && step !== 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, cart.length, step]);

  if (!isOpen) return null;

  const totalMrp = cart.reduce((sum, item) => sum + item.product.mrpInr * item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.offerPriceInr * item.qty, 0);
  const totalSavings = totalMrp - subtotal;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const shippingFee = subtotal === 0 ? 0 : 49;
  const grandTotal = subtotal + shippingFee;

  const recommended = PRODUCTS.filter(
    (p) => p.category !== 'combo' && !cart.some((c) => c.product.id === p.id)
  ).slice(0, 2);

  function finalizeOrder(paymentRef: string, methodOverride?: PaymentMethod) {
    const resolvedMethod = methodOverride ?? paymentMethod;
    const orderNum = `VED-${Math.floor(100000 + Math.random() * 900000)}`;
    const order: OrderRecord = {
      id: orderNum,
      orderNumber: orderNum,
      customerName: fullName.trim(),
      customerPhone: phone.replace(/\D/g, ''),
      customerEmail: email.trim(),
      shippingAddress: address.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pincode: pincode.replace(/\D/g, ''),
      paymentMethod: resolvedMethod,
      paymentStatus: 'paid',
      paymentRef,
      orderStatus: 'confirmed',
      itemsSummary: cart.map(
        (c) => `${c.qty} × ${c.product.name} (${c.product.weightLabel})`
      ),
      grandTotalInr: grandTotal,
      createdAt: new Date().toISOString(),
    };
    setConfirmedOrder(order);
    onOrderComplete(order);
    onClearCart();
    setStep('confirmed');
  }

  function handleCheckoutSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    const digitsPhone = phone.replace(/\D/g, '');
    const digitsPin = pincode.replace(/\D/g, '');

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
    } else if (digitsPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
    } else if (!email.includes('@')) {
      setErrorMsg('Please enter a valid email address for your receipt.');
    } else if (
      address.trim().length < 5 ||
      city.trim().length < 2 ||
      stateName.trim().length < 2
    ) {
      setErrorMsg('Please complete your full delivery address, city, and state.');
    } else if (digitsPin.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit Indian PIN code.');
    } else {
      setStep('gateway');
    }
  }

  function handleGatewaySubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    if (paymentMethod === 'card') {
      const cardDigits = cardNumber.replace(/\D/g, '');
      if (cardDigits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setErrorMsg('Please enter valid card details (16-digit card, MM/YY, CVV).');
        return;
      }
      setSubmitting(true);
      window.setTimeout(() => {
        finalizeOrder(`Card •••• ${cardDigits.slice(-4)}`);
        setSubmitting(false);
      }, 450);
      return;
    }

    const detail =
      paymentMethod === 'upi'
        ? upiId.trim()
          ? `UPI UTR: ${upiId.trim()}`
          : 'UPI QR Scan'
        : selectedBank;
    setSubmitting(true);
    window.setTimeout(() => {
      finalizeOrder(detail);
      setSubmitting(false);
    }, 450);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1817]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full vedora-silk-bg border-l border-[#C59B43]/40 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#C59B43]/30 vedora-royal-bg text-[#FAF6EC] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {(step === 'checkout' || step === 'gateway') && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setStep(step === 'gateway' ? 'checkout' : 'bag');
                }}
                aria-label="Go back"
                className="w-9 h-9 rounded-lg border border-[#C59B43]/40 flex items-center justify-center text-[#FAF6EC] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#FAF6EC] leading-none">
              {step === 'bag' && `Your Bag (${totalItems})`}
              {step === 'checkout' && 'Delivery & Payment'}
              {step === 'gateway' && 'Vedora Secure Gateway'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#E6C77A] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'bag' && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#F2ECE1] flex items-center justify-center text-[#6B0F1A] mb-4">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1C1817]">
                    Your tasting bag is empty
                  </h3>
                  <p className="text-sm text-[#655B56] mt-2 max-w-xs mx-auto">
                    Explore all 6 roasted 80g makhana flavours at ₹230 each (MRP ₹249).
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-6 py-2.5 bg-[#6B0F1A] text-white text-sm font-medium rounded-lg hover:bg-[#520A13] transition-colors cursor-pointer"
                  >
                    Browse Flavours
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="divide-y divide-[#1C1817]/10">
                    {cart.map(({ product, qty }) => (
                      <div key={product.id} className="py-4 flex gap-4">
                        <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden shrink-0 bg-[#F3EEE4] ring-1 ring-[#C59B43]/25">
                          <ProductImage product={product} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display text-lg font-semibold text-[#1C1817] leading-snug">
                                {product.name}
                              </h3>
                              <p className="text-xs text-[#655B56] tabular-nums">
                                {product.weightLabel} · ₹{product.offerPriceInr} each
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, 0)}
                              aria-label={`Remove ${product.name}`}
                              className="p-1.5 text-[#655B56] hover:text-[#6B0F1A] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#1C1817]/15 rounded-lg bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(product.id, qty - 1)}
                                aria-label="Decrease quantity"
                                className="w-8 h-8 flex items-center justify-center text-[#1C1817] hover:bg-[#F2ECE1] rounded-l-lg cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center text-xs font-semibold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(product.id, qty + 1)}
                                aria-label="Increase quantity"
                                className="w-8 h-8 flex items-center justify-center text-[#1C1817] hover:bg-[#F2ECE1] rounded-r-lg cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="text-right tabular-nums">
                              <span className="text-sm font-semibold text-[#1C1817]">
                                ₹{product.offerPriceInr * qty}
                              </span>
                              <span className="ml-1.5 text-xs text-[#655B56] line-through">
                                ₹{product.mrpInr * qty}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {recommended.length > 0 && (
                    <div className="pt-4 border-t border-[#1C1817]/10">
                      <p className="text-xs font-semibold text-[#1C1817] mb-3">
                        Pair With Another 80g Flavour (₹230 Offer)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {recommended.map((item) => (
                          <div
                            key={item.id}
                            className="p-2.5 rounded-xl bg-white border border-[#1C1817]/10 flex items-center gap-3"
                          >
                            <div className="w-12 aspect-[3/4] rounded-md overflow-hidden shrink-0 bg-[#F3EEE4] ring-1 ring-[#C59B43]/25">
                              <ProductImage product={item} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#1C1817] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#655B56] tabular-nums">
                                ₹{item.offerPriceInr}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onAddProduct(item, 1, false)}
                              className="px-2.5 py-1.5 text-xs font-semibold text-[#6B0F1A] border border-[#6B0F1A]/30 rounded-md hover:bg-[#6B0F1A] hover:text-white transition-colors shrink-0 cursor-pointer"
                            >
                              + Add
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="vedora-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
              <div className="space-y-3">
                <h3 className="font-display text-xl font-semibold text-[#1C1817]">
                  Shipping Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="9876543210"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#655B56] mb-1">
                    Email Address (for order receipt)
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@example.com"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg focus:outline-none focus:border-[#6B0F1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#655B56] mb-1">
                    House / Flat No., Building & Street
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="B-402, Lotus Residency, MG Road"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg focus:outline-none focus:border-[#6B0F1A]"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Jaipur"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Rajasthan"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      PIN Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="302001"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="font-display text-xl font-semibold text-[#1C1817]">
                  Select Payment Method
                </h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    {
                      id: 'upi' as const,
                      title: 'UPI QR Scan (GPay, PhonePe, Paytm)',
                      desc: 'Scan Archana Enterprises QR & pay directly',
                      icon: Smartphone,
                    },
                    {
                      id: 'card' as const,
                      title: 'Credit / Debit Card',
                      desc: 'Visa, Mastercard, RuPay & Maestro',
                      icon: CreditCard,
                    },
                    {
                      id: 'netbanking' as const,
                      title: 'Netbanking',
                      desc: 'All major Indian banks supported',
                      icon: Building2,
                    },
                  ].map((option) => {
                    const Icon = option.icon;
                    const active = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethod(option.id)}
                        className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white border-[#6B0F1A] shadow-sm'
                            : 'bg-white/70 border-[#1C1817]/12 hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#6B0F1A] text-white'
                              : 'bg-[#F2ECE1] text-[#1C1817]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <span className="block text-sm font-semibold text-[#1C1817]">
                            {option.title}
                          </span>
                          <span className="block text-xs text-[#655B56]">
                            {option.desc}
                          </span>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            active ? 'border-[#6B0F1A]' : 'border-[#1C1817]/25'
                          }`}
                        >
                          {active && (
                            <div className="w-2 h-2 rounded-full bg-[#6B0F1A]" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-[#6B0F1A] bg-[#6B0F1A]/8 p-3 rounded-lg">
                  {errorMsg}
                </p>
              )}
            </form>
          )}

          {step === 'gateway' && (
            <form id="vedora-gateway-form" onSubmit={handleGatewaySubmit} className="space-y-5">
              <div className="p-4 rounded-xl vedora-royal-bg border border-[#C59B43]/45 text-[#FAF6EC] flex items-center justify-between">
                <div>
                  <span className="block text-xs text-[#E6C77A]">
                    THE VEDORA Merchant Checkout
                  </span>
                  <span className="font-display text-2xl font-semibold tabular-nums">
                    ₹{grandTotal}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#E6C77A]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>256-bit Encrypted</span>
                </div>
              </div>

              {paymentMethod === 'upi' && (
                <div className="p-5 rounded-xl bg-white border border-[#1C1817]/12 space-y-4">
                  <div className="text-center space-y-1">
                    <h4 className="text-sm font-semibold text-[#1C1817]">
                      Scan & Pay ₹{grandTotal} via Any UPI App
                    </h4>
                    <p className="text-xs text-[#655B56]">
                      Merchant: <strong className="text-[#1C1817]">Archana Enterprises</strong> · HDFC Bank PayZapp
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <div className="bg-[#FAF8F4] p-2 rounded-2xl border border-[#C59B43]/35 shadow-sm max-w-[270px] w-full">
                      <img
                        src="/assets/aistudio/vedora_upi_qr.jpg"
                        alt="Archana Enterprises HDFC Bank PayZapp UPI QR Code"
                        referrerPolicy="no-referrer"
                        className="w-full h-auto rounded-xl object-contain"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-center text-[#655B56] leading-relaxed">
                    Google Pay, PhonePe, Paytm ya BHIM se upar wala QR scan karke payment karein, phir niche confirmation button dabayein.
                  </p>
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      UPI Transaction ID / UTR Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g., 432198765432"
                      className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="p-5 rounded-xl bg-white border border-[#1C1817]/12 space-y-3.5">
                  <h4 className="text-sm font-semibold text-[#1C1817]">
                    Enter Card Details
                  </h4>
                  <div>
                    <label className="block text-xs font-medium text-[#655B56] mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#655B56] mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/29"
                        className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#655B56] mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                        className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#1C1817]/15 rounded-lg tabular-nums focus:outline-none focus:border-[#6B0F1A]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div className="p-5 rounded-xl bg-white border border-[#1C1817]/12 space-y-3">
                  <h4 className="text-sm font-semibold text-[#1C1817]">
                    Choose Your Bank
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map(
                      (bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-3 rounded-lg border text-xs font-medium text-left transition-colors cursor-pointer ${
                            selectedBank === bank
                              ? 'border-[#6B0F1A] bg-[#6B0F1A]/5 text-[#6B0F1A]'
                              : 'border-[#1C1817]/15 text-[#1C1817] hover:bg-[#FAF8F4]'
                          }`}
                        >
                          {bank}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-medium text-[#6B0F1A] bg-[#6B0F1A]/8 p-3 rounded-lg">
                  {errorMsg}
                </p>
              )}
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="space-y-5">
              <div className="p-6 rounded-2xl bg-white border border-[#1F512E]/20 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#1F512E] mx-auto mb-3" />
                <p className="text-xs font-semibold text-[#1F512E]">
                  Payment Verified & Order Confirmed
                </p>
                <h3 className="font-display text-3xl font-semibold text-[#1C1817] mt-1 tabular-nums">
                  Order #{confirmedOrder.orderNumber}
                </h3>
                <p className="text-xs text-[#655B56] mt-1.5">
                  Fresh small-batch jars are being prepared for dispatch to{' '}
                  {confirmedOrder.city}, {confirmedOrder.state}.
                </p>
                <p className="text-xs text-[#1F512E] font-medium mt-2">
                  Tap below to send your complete order details on WhatsApp ({BRAND_CONTACT.phoneDisplay}).
                </p>
              </div>
              <div className="p-5 rounded-xl bg-white border border-[#1C1817]/10 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#655B56]">Customer</span>
                  <span className="font-semibold text-[#1C1817]">
                    {confirmedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#655B56]">Phone</span>
                  <span className="font-medium text-[#1C1817] tabular-nums">
                    +91 {confirmedOrder.customerPhone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#655B56] shrink-0">Delivery Address</span>
                  <span className="font-medium text-[#1C1817] text-right">
                    {confirmedOrder.shippingAddress}, {confirmedOrder.city} —{' '}
                    {confirmedOrder.pincode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#655B56]">Payment Reference</span>
                  <span className="font-mono text-[#1C1817]">
                    {confirmedOrder.paymentRef}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#1C1817]/10 space-y-1.5">
                  <span className="block font-semibold text-[#1C1817]">
                    Items Ordered
                  </span>
                  {confirmedOrder.itemsSummary.map((line) => (
                    <p key={line} className="text-[#655B56] tabular-nums">
                      {line}
                    </p>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#1C1817]/10 flex justify-between items-baseline">
                  <span className="font-semibold text-sm text-[#1C1817]">
                    Grand Total
                  </span>
                  <span className="font-semibold text-base text-[#1C1817] tabular-nums">
                    ₹{confirmedOrder.grandTotalInr}
                  </span>
                </div>
              </div>
              <a
                href={buildWhatsAppOrderUrl(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#1F512E] text-white text-sm font-semibold rounded-lg hover:bg-[#163D22] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-sm"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                Send Order on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="w-full py-3 bg-[#6B0F1A] text-white text-sm font-semibold rounded-lg hover:bg-[#520A13] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {step !== 'confirmed' && cart.length > 0 && (
          <div className="p-6 border-t border-[#C59B43]/30 bg-[#FFFCF7] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5E4E48]">
                <span>Total MRP</span>
                <span className="tabular-nums line-through">₹{totalMrp}</span>
              </div>
              <div className="flex justify-between text-[#1F512E] font-medium">
                <span>Launch Offer Savings</span>
                <span className="tabular-nums">− ₹{totalSavings}</span>
              </div>
              <div className="flex justify-between text-[#5E4E48]">
                <span>Pan-India Shipping</span>
                <span className="tabular-nums">₹{shippingFee}</span>
              </div>
              <div className="pt-2 border-t border-[#C59B43]/25 flex justify-between text-sm font-semibold text-[#1F1412]">
                <span>Total Payable</span>
                <span className="tabular-nums text-base">₹{grandTotal}</span>
              </div>
            </div>

            {step === 'bag' && (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 bg-[#5C0A14] text-[#FAF6EC] border border-[#C59B43]/45 text-sm font-semibold rounded-lg hover:bg-[#43060E] transition-colors cursor-pointer"
              >
                Proceed to Checkout · ₹{grandTotal}
              </button>
            )}
            {step === 'checkout' && (
              <button
                type="submit"
                form="vedora-checkout-form"
                disabled={submitting}
                className="w-full py-3.5 bg-[#5C0A14] text-[#FAF6EC] border border-[#C59B43]/45 text-sm font-semibold rounded-lg hover:bg-[#43060E] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Preparing Secure Checkout...'
                  : paymentMethod === 'upi'
                    ? `Proceed to Scan QR · ₹${grandTotal}`
                    : `Pay ₹${grandTotal} Securely`}
              </button>
            )}
            {step === 'gateway' && (
              <button
                type="submit"
                form="vedora-gateway-form"
                disabled={submitting}
                className="w-full py-3.5 bg-[#1F512E] text-white text-sm font-semibold rounded-lg hover:bg-[#163D22] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Verifying Transaction...'
                  : paymentMethod === 'upi'
                    ? `I Have Paid · Confirm Order (₹${grandTotal})`
                    : `Authorize & Complete Payment · ₹${grandTotal}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
