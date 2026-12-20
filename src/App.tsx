import { Component, useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { FaqSection } from './components/FaqSection';
import { HeroOrnaments, LotusDivider, ProductImage } from './components/Ornaments';
import { ProductModal } from './components/ProductModal';
import { TrackOrderModal } from './components/TrackOrderModal';
import { BRAND_CONTACT, PRODUCTS, QUALITY_PILLARS } from './data/products';
import type { CartItem, OrderRecord, Product } from './types';

const CART_KEY = 'vedora_cart_v1';
const ORDERS_KEY = 'vedora_recent_orders_v1';

class StorefrontErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Storefront error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F4] text-[#1C1817] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#6B0F1A]/15 rounded-xl p-8 text-center shadow-sm">
            <h1 className="font-display text-3xl font-semibold text-[#6B0F1A] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#655B56] mb-6 leading-relaxed">
              We encountered an unexpected issue while loading THE VEDORA storefront. Please reload the page to continue shopping.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#6B0F1A] text-white text-sm font-medium rounded-lg hover:bg-[#520A13] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Storefront() {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'jars' | 'spiced' | 'classic' | 'combo'
  >('all');
  const [heroFlavourId, setHeroFlavourId] = useState('pink-salt-pepper');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Array<{ id: string; qty: number }>;
      return parsed
        .map((item) => {
          const found = PRODUCTS.find((p) => p.id === item.id);
          return found && item.qty > 0 ? { product: found, qty: item.qty } : null;
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });

  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const singleJars = PRODUCTS.filter((p) => p.category !== 'combo');
  const activeHeroProduct =
    singleJars.find((p) => p.id === heroFlavourId) || singleJars[1];

  const filteredProducts = PRODUCTS.filter((p) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'jars') return p.category !== 'combo';
    return p.category === activeFilter;
  });

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  function handleAddToCart(product: Product, qty = 1, openDrawer = false) {
    setCart((prev) => {
      const exists = prev.find((c) => c.product.id === product.id);
      if (exists) {
        return prev.map((c) =>
          c.product.id === product.id
            ? { ...c, qty: Math.min(20, c.qty + qty) }
            : c
        );
      }
      return [...prev, { product, qty }];
    });
    if (openDrawer) {
      setCartOpen(true);
    } else {
      setToast(`Added ${product.name} (${product.weightLabel}) to bag`);
    }
  }

  function handleUpdateQty(productId: string, nextQty: number) {
    setCart((prev) =>
      nextQty <= 0
        ? prev.filter((c) => c.product.id !== productId)
        : prev.map((c) =>
            c.product.id === productId
              ? { ...c, qty: Math.min(20, nextQty) }
              : c
          )
    );
  }

  return (
    <div className="min-h-screen vedora-silk-bg text-[#1F1412] flex flex-col">
      {!bannerDismissed && (
        <div className="bg-[#260408] text-[#FAF6EC] text-xs h-9 px-4 flex items-center justify-center relative border-b border-[#C59B43]/35">
          <p className="truncate pr-8 tabular-nums font-medium tracking-wide">
            Royal Launch Offer: 80g Signature Makhana Jars at ₹230 (MRP ₹249)
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#E6C77A]/80 hover:text-[#E6C77A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FBF7EE]/95 backdrop-blur-md border-b border-[#C59B43]/30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#5C0A14] rounded-md"
          >
            <img
              src="/assets/aistudio/insta_logo_15f63c0f.png"
              alt="THE VEDORA emblem"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover ring-1 ring-[#C59B43]/60"
            />
            <span className="font-display text-2xl font-bold tracking-tight text-[#5C0A14]">
              THE VEDORA
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5E4E48]"
          >
            <a
              href="#collection"
              onClick={() => setActiveFilter('jars')}
              className="hover:text-[#5C0A14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Shop Jars
            </a>
            <a
              href="#collection"
              onClick={() => setActiveFilter('combo')}
              className="hover:text-[#5C0A14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Combos
            </a>
            <a
              href="#craft"
              className="hover:text-[#5C0A14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Our Craft
            </a>
            <a
              href="#faq"
              className="hover:text-[#5C0A14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              FAQs
            </a>
            <button
              type="button"
              onClick={() => setTrackOpen(true)}
              className="hover:text-[#5C0A14] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Order
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTrackOpen(true)}
              className="md:hidden px-3 py-2 text-xs font-medium text-[#1F1412] hover:bg-[#F3EAD8] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-4 py-2 bg-[#5C0A14] text-[#FAF6EC] border border-[#C59B43]/50 text-xs sm:text-sm font-medium rounded-lg hover:bg-[#43060E] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer tabular-nums shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-[#E6C77A]" />
              <span>Bag ({totalCartCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="relative overflow-hidden vedora-royal-bg text-[#FAF6EC] border-b border-[#C59B43]/40">
          <HeroOrnaments />
          <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-14 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wider text-[#E6C77A]">
                  THE VEDORA · A Taste of Luxury
                </p>
                <h1
                  className="font-display font-semibold text-[#FAF6EC] mt-3 leading-[1.06]"
                  style={{ fontSize: 'clamp(2.4rem, 4.3vw, 3.85rem)' }}
                >
                  Slow-Roasted Lotus Seeds, Crafted for Royal Palates
                </h1>
                <p className="text-base text-[#E6DAC3] mt-5 leading-relaxed max-w-xl">
                  Handpicked Indian Phool Makhana slow-roasted in cold-pressed olive oil and sealed fresh in 80g airtight jars. Taste all six gourmet flavours at our ₹230 online offer price.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href="#collection"
                    onClick={() => setActiveFilter('all')}
                    className="px-6 py-3 bg-[#C59B43] text-[#1F1412] text-sm font-semibold rounded-lg hover:bg-[#D5AE59] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-md"
                  >
                    Shop All 6 Flavours
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#collection"
                    onClick={() => setActiveFilter('combo')}
                    className="px-5 py-3 border border-[#E6C77A]/45 text-[#FAF6EC] text-sm font-medium rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Gift Combos
                  </a>
                </div>
                <div className="mt-8 pt-6 border-t border-[#C59B43]/25 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#E6DAC3]">
                  {QUALITY_PILLARS.map((pillar, idx) => (
                    <span key={pillar} className="inline-flex items-center gap-3">
                      <span className="text-[#FAF6EC]">{pillar}</span>
                      {idx < QUALITY_PILLARS.length - 1 && (
                        <span aria-hidden="true" className="text-[#E6C77A]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 bg-[#2A050A]/85 rounded-t-[110px] sm:rounded-t-[135px] rounded-b-2xl p-5 sm:p-7 flex flex-col justify-between border border-[#C59B43]/45 shadow-2xl">
                <div
                  onClick={() => setSelectedProduct(activeHeroProduct)}
                  className="aspect-[4/5] max-h-[420px] w-full rounded-t-[92px] sm:rounded-t-[114px] rounded-b-xl overflow-hidden cursor-pointer group border border-[#C59B43]/40 bg-[#F3EEE4]"
                >
                  <ProductImage product={activeHeroProduct} />
                </div>
                <div className="mt-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-medium text-[#E6C77A]">
                        {activeHeroProduct.weightLabel} ·{' '}
                        {activeHeroProduct.categoryLabel}
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAF6EC]">
                        {activeHeroProduct.name}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right tabular-nums">
                        <span className="text-xl font-semibold text-[#FAF6EC]">
                          ₹{activeHeroProduct.offerPriceInr}
                        </span>
                        <span className="ml-1.5 text-xs text-[#E6DAC3]/70 line-through">
                          ₹{activeHeroProduct.mrpInr}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(activeHeroProduct, 1, true)}
                        className="px-4 py-2 bg-[#C59B43] text-[#1F1412] text-xs font-semibold rounded-lg hover:bg-[#D5AE59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {singleJars.map((jar) => {
                      const isActive = jar.id === activeHeroProduct.id;
                      return (
                        <button
                          key={jar.id}
                          type="button"
                          onClick={() => setHeroFlavourId(jar.id)}
                          className={`px-2 py-2 rounded-lg text-[11px] font-medium transition-colors truncate cursor-pointer ${
                            isActive
                              ? 'bg-[#C59B43] text-[#1F1412] font-semibold'
                              : 'bg-[#3B070E]/90 text-[#FAF6EC] hover:bg-[#520A13] border border-[#C59B43]/25'
                          }`}
                          title={jar.name}
                        >
                          {jar.name.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="collection"
          className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 lg:py-20"
        >
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-semibold tracking-wider text-[#5C0A14]">
              80g Airtight Jars · ₹230 Online Offer
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#1F1412] mt-1">
              The Signature Collection
            </h2>
            <LotusDivider tone="light" />
          </div>

          <div className="flex justify-center mb-10">
            <div className="flex flex-wrap items-center justify-center gap-1 p-1.5 vedora-sandstone-bg border border-[#C59B43]/30 rounded-xl">
              {[
                { id: 'all' as const, label: 'All Products' },
                { id: 'jars' as const, label: 'All 6 Flavours' },
                { id: 'spiced' as const, label: 'Spiced & Smoky' },
                { id: 'classic' as const, label: 'Classic & Creamy' },
                { id: 'combo' as const, label: 'Value Combos' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeFilter === tab.id
                      ? 'bg-[#5C0A14] text-[#FAF6EC] shadow-sm'
                      : 'text-[#5E4E48] hover:text-[#1F1412]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => {
              const inBagQty =
                cart.find((c) => c.product.id === product.id)?.qty || 0;
              const saveAmt = product.mrpInr - product.offerPriceInr;

              return (
                <article
                  key={product.id}
                  className="group bg-[#FFFCF7] border border-[#C59B43]/30 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C59B43]/75 hover:shadow-lg"
                >
                  <div>
                    <div className="p-2.5 pb-0">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="w-full aspect-[4/5] block overflow-hidden rounded-t-xl rounded-b-md text-left cursor-pointer border border-[#C59B43]/30 bg-[#F3EEE4] focus-visible:outline-2 focus-visible:outline-[#5C0A14]"
                      >
                        <ProductImage product={product} />
                      </button>
                    </div>
                    <div className="p-5 pb-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5E4E48]">
                        <span className="tabular-nums">
                          {product.weightLabel} · {product.categoryLabel}
                        </span>
                        {product.tagText && (
                          <span className="font-semibold text-[#5C0A14]">
                            {product.tagText}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="mt-1.5 text-left block w-full cursor-pointer"
                      >
                        <h3 className="font-display text-2xl font-semibold text-[#1F1412] group-hover:text-[#5C0A14] transition-colors leading-snug">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-xs text-[#5E4E48] mt-1 line-clamp-1">
                        {product.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#C59B43]/20 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="text-lg font-semibold text-[#1F1412]">
                          ₹{product.offerPriceInr}
                        </span>
                        <span className="text-xs text-[#5E4E48] line-through">
                          ₹{product.mrpInr}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#1F512E] tabular-nums">
                        Save ₹{saveAmt}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {inBagQty > 0 ? (
                        <div className="flex-1 h-10 inline-flex items-center justify-between border border-[#5C0A14] rounded-lg px-1 bg-[#5C0A14]/6">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(product.id, inBagQty - 1)}
                            aria-label={`Remove one ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#5C0A14] hover:bg-white rounded-md cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-semibold text-[#5C0A14] tabular-nums">
                            {inBagQty} in bag
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(product.id, inBagQty + 1)}
                            aria-label={`Add one more ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#5C0A14] hover:bg-white rounded-md cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product, 1, false)}
                          className="flex-1 h-10 px-4 bg-[#5C0A14] text-[#FAF6EC] border border-[#C59B43]/40 text-xs font-semibold rounded-lg hover:bg-[#43060E] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Add to Bag
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="h-10 px-3.5 border border-[#C59B43]/45 text-[#1F1412] text-xs font-medium rounded-lg hover:bg-[#F3EAD8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          id="craft"
          className="vedora-royal-bg text-[#FAF6EC] border-t border-[#C59B43]/40"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 vedora-sandstone-bg text-[#1F1412] rounded-t-[120px] rounded-b-2xl p-8 border-2 border-[#C59B43]/60 flex flex-col items-center text-center shadow-2xl">
                <img
                  src="/assets/aistudio/insta_logo_15f63c0f.png"
                  alt="THE VEDORA — A Taste of Luxury"
                  referrerPolicy="no-referrer"
                  className="w-44 h-44 object-contain"
                />
                <LotusDivider tone="light" />
                <h3 className="font-display text-2xl font-semibold text-[#5C0A14] mt-2">
                  Rooted in Purity, Roasted to Perfection
                </h3>
                <p className="text-xs text-[#5E4E48] mt-2 leading-relaxed max-w-sm">
                  Every 80g PET jar is induction-sealed immediately after small-batch roasting so each lotus seed reaches you crisp, aromatic, and free of palm oil or preservatives.
                </p>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#E6C77A]">
                    Indian Craft Heritage
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF6EC] mt-1">
                    A Taste of Luxury in Every Crunch
                  </h2>
                </div>
                <div className="divide-y divide-[#C59B43]/25 border-y border-[#C59B43]/25">
                  <div className="py-4">
                    <h3 className="text-sm font-semibold text-[#E6C77A]">
                      01. Hand-Sorted Mithila Phool Makhana
                    </h3>
                    <p className="text-sm text-[#E6DAC3] mt-1 leading-relaxed">
                      We select jumbo, evenly popped Indian lotus seeds for an airy crunch that holds authentic spice blends without feeling heavy.
                    </p>
                  </div>
                  <div className="py-4">
                    <h3 className="text-sm font-semibold text-[#E6C77A]">
                      02. Slow-Roasted in Cold-Pressed Olive Oil
                    </h3>
                    <p className="text-sm text-[#E6DAC3] mt-1 leading-relaxed">
                      Never deep-fried and strictly zero palm oil. Each batch is slow-roasted at controlled heat to preserve plant protein and dietary fibre.
                    </p>
                  </div>
                  <div className="py-4">
                    <h3 className="text-sm font-semibold text-[#E6C77A]">
                      03. 80g Travel-Ready Airtight Jars
                    </h3>
                    <p className="text-sm text-[#E6DAC3] mt-1 leading-relaxed">
                      Packed in crystal-clear reusable PET jars so your Peri Peri, Pink Salt & Pepper, Butter Cheese, Pudina, Barbecue, and Cream & Onion jars stay fresh till the last seed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <FaqSection />
      </main>

      <footer className="bg-[#220408] text-[#FAF6EC] border-t border-[#C59B43]/40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/insta_logo_15f63c0f.png"
                alt="THE VEDORA"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover ring-1 ring-[#C59B43]/60"
              />
              <span className="font-display text-2xl font-semibold tracking-tight text-[#FAF6EC]">
                THE VEDORA
              </span>
            </div>
            <p className="text-xs text-[#E6DAC3]/80 mt-3 leading-relaxed max-w-xs">
              A Taste of Luxury. Small-batch Indian roasted gourmet makhana in 80g crystal-clear jars, crafted in Jaipur and delivered pan-India.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#E6C77A] mb-3">
              Signature 80g Flavours
            </h4>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-[#E6DAC3]/85">
              {singleJars.map((jar) => (
                <li key={jar.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(jar)}
                    className="hover:text-white hover:underline underline-offset-4 cursor-pointer text-left"
                  >
                    {jar.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#E6C77A] mb-3">
              Contact & Location
            </h4>
            <ul className="space-y-2.5 text-xs text-[#E6DAC3]/90">
              <li>
                <a
                  href={`tel:+91${BRAND_CONTACT.phoneRaw}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#E6C77A] shrink-0" />
                  <span>{BRAND_CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BRAND_CONTACT.email}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#E6C77A] shrink-0" />
                  <span>{BRAND_CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#E6C77A] shrink-0" />
                  <span>{BRAND_CONTACT.instagramHandle}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2 text-[#E6DAC3]/85">
                <MapPin className="w-3.5 h-3.5 text-[#E6C77A] shrink-0" />
                <span>{BRAND_CONTACT.location}</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#E6C77A] mb-3">
              Orders & Payments
            </h4>
            <p className="text-xs text-[#E6DAC3]/80 leading-relaxed">
              UPI, Credit & Debit Cards, and Netbanking accepted.
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => setTrackOpen(true)}
                className="text-[#E6C77A] font-medium underline underline-offset-4 cursor-pointer"
              >
                Track Your Order
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="text-[#E6C77A] font-medium underline underline-offset-4 cursor-pointer"
              >
                Open Bag ({totalCartCount})
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-[#C59B43]/20 py-4 px-4 sm:px-6 text-center text-xs text-[#E6DAC3]/60">
          © {new Date().getFullYear()} THE VEDORA · Jaipur, Rajasthan. All rights reserved.
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-5 right-5 z-40 bg-[#260408] text-[#FAF6EC] border border-[#C59B43]/50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-xs">
          <CheckCircle2 className="w-4 h-4 text-[#E6C77A] shrink-0" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="font-semibold text-[#E6C77A] hover:underline whitespace-nowrap cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onAddProduct={handleAddToCart}
        onClearCart={() => setCart([])}
        onOrderComplete={(order) => {
          setRecentOrders((prev) => {
            const updated = [
              order,
              ...prev.filter((o) => o.orderNumber !== order.orderNumber),
            ].slice(0, 15);
            try {
              localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
            } catch {
              // ignore storage errors
            }
            return updated;
          });
        }}
      />
      <TrackOrderModal
        isOpen={trackOpen}
        onClose={() => setTrackOpen(false)}
        recentOrders={recentOrders}
      />
    </div>
  );
}

export default function App() {
  return (
    <StorefrontErrorBoundary>
      <Storefront />
    </StorefrontErrorBoundary>
  );
}
