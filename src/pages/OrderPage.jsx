import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChatCircleDots,
  CheckCircle,
} from '@phosphor-icons/react';
import { SITE_META } from '../data/catalogData';
import { useCatalogData } from '../hooks/useCatalogData';
import { JerseyModelSnapshot } from '../components/three/JerseyModelSnapshot';
import {
  createImmutableSnapshot,
  loadLocalDesignByRef,
  serializeDesignConfig,
} from '../lib/designConfig';
import {
  buildWhatsAppOrderUrl,
  computeTotalQuantity,
  formatSizeSummary,
  SIZE_KEYS,
  validateOrderPayload,
} from '../lib/orderValidation';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export function OrderPage() {
  const [searchParams] = useSearchParams();
  const designRef = searchParams.get('design') || '';
  const templateSlug = searchParams.get('template') || 'proflex-jersey';
  const { products } = useCatalogData();

  const savedDesign = useMemo(
    () => (designRef ? loadLocalDesignByRef(designRef) : null),
    [designRef]
  );

  const selectedProduct = useMemo(
    () =>
      products.find(
        (p) => p.slug === (savedDesign?.configJson?.productId || templateSlug)
      ) || products[0],
    [products, savedDesign, templateSlug]
  );

  const [sizeBreakdown, setSizeBreakdown] = useState({
    XS: 0,
    S: 2,
    M: 5,
    L: 3,
    XL: 0,
    '2XL': 0,
    '3XL': 0,
  });

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [requestDeliveryQuote, setRequestDeliveryQuote] = useState(true);
  const [address, setAddress] = useState({ line1: '', city: '', postalCode: '' });
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  const totalQuantity = useMemo(
    () => computeTotalQuantity(sizeBreakdown),
    [sizeBreakdown]
  );

  const handleSizeChange = (sizeKey, rawValue) => {
    const cleaned = rawValue === '' ? '' : Math.max(0, parseInt(rawValue, 10) || 0);
    setSizeBreakdown((prev) => ({ ...prev, [sizeKey]: cleaned }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateOrderPayload({
      customerName,
      phone,
      email,
      requestDeliveryQuote,
      address,
      sizeBreakdown,
    });

    setErrors(validation.errors);
    if (!validation.valid) return;

    const snapshot = createImmutableSnapshot(
      savedDesign?.configJson ||
        serializeDesignConfig({
          productId: selectedProduct.slug,
          ...selectedProduct.presetConfig,
        })
    );

    setSubmitting(true);
    try {
      if (supabase && isSupabaseConfigured()) {
        const { data, error } = await supabase.functions.invoke('create-order', {
          body: {
            customerName,
            phone,
            email: email || null,
            requestDeliveryQuote,
            address: requestDeliveryQuote ? address : {},
            sizeBreakdown,
            productSlug: selectedProduct.slug,
            designRef: designRef || null,
            designConfig: snapshot,
            notes,
          },
        });

        if (error || !data?.publicRef) {
          throw new Error(error?.message || data?.error || 'Order creation failed.');
        }

        setOrderConfirmation({
          publicRef: data.publicRef,
          quantity: data.quantity,
          mode: 'server',
        });
      } else {
        const previewRef = `JRS-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        setOrderConfirmation({
          publicRef: previewRef,
          quantity: validation.totalQuantity,
          mode: 'static-preview',
        });
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderConfirmation) {
    const whatsappUrl = buildWhatsAppOrderUrl({
      whatsappNumber: SITE_META.whatsappNumberEnv,
      orderRef: orderConfirmation.publicRef,
      designRef,
      productName: selectedProduct.name,
      sizeBreakdown,
      totalQuantity: orderConfirmation.quantity,
    });

    return (
      <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-14">
        <div className="max-w-[680px] mx-auto px-4 sm:px-6">
          <div className="border border-[#E5E7EB] rounded-2xl p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3">
              <CheckCircle size={32} weight="fill" className="text-[#111111]" />
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] block">
                  {orderConfirmation.mode === 'server'
                    ? 'Order Enquiry Confirmed'
                    : 'Enquiry Preview Ready'}
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#111111]">
                  #{orderConfirmation.publicRef}
                </h1>
              </div>
            </div>

            <div className="p-4 bg-[#F4F5F7] rounded-xl text-xs space-y-1.5 text-[#374151]">
              <p>
                <strong>Kit:</strong> {selectedProduct.name}
              </p>
              {designRef && (
                <p>
                  <strong>Design Ref:</strong> {designRef}
                </p>
              )}
              <p>
                <strong>Sizes:</strong> {formatSizeSummary(sizeBreakdown)} (Total:{' '}
                {orderConfirmation.quantity})
              </p>
              <p>
                <strong>Next Step:</strong> Final quote and UPI details are shared on WhatsApp
                before production starts.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg"
                >
                  <ChatCircleDots size={16} weight="bold" />
                  Continue on WhatsApp
                </a>
              ) : (
                <div className="p-3 bg-[#F4F5F7] rounded-lg text-xs text-[#6B7280]">
                  Set <code>VITE_WHATSAPP_NUMBER</code> in <code>.env.local</code> to enable
                  direct WhatsApp handoff.
                </div>
              )}

              <Link
                to="/customize"
                className="px-6 py-3 bg-[#FFFFFF] border border-[#D1D5DB] text-[#111111] text-xs font-semibold rounded-lg"
              >
                Back to Studio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-10 lg:py-14">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            Checkout & Size Enquiry
          </h1>
          <Link
            to="/customize"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111111]"
          >
            <ArrowLeft size={14} weight="bold" />
            Continue Customizing
          </Link>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Numbered Sections matching JERSEYON Checkout UI */}
          <div className="lg:col-span-8 space-y-5">
            {/* Step 1: Size Breakdown */}
            <div className="border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <h2 className="text-base font-bold text-[#111111]">Size Breakdown</h2>
                </div>
                <span className="text-xs font-semibold text-[#111111]">
                  {totalQuantity} units
                </span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
                {SIZE_KEYS.map((size) => (
                  <div key={size} className="space-y-1">
                    <label
                      htmlFor={`size-${size}`}
                      className="block text-[11px] font-semibold text-center text-[#6B7280]"
                    >
                      {size}
                    </label>
                    <input
                      id={`size-${size}`}
                      type="number"
                      min="0"
                      max="5000"
                      value={sizeBreakdown[size]}
                      onChange={(e) => handleSizeChange(size, e.target.value)}
                      className="w-full px-2 py-2 text-center text-sm font-semibold bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                    />
                  </div>
                ))}
              </div>
              {errors.sizeBreakdown && (
                <p className="text-xs font-medium text-[#DC2626]">{errors.sizeBreakdown}</p>
              )}
            </div>

            {/* Step 2: Shipping & Contact */}
            <div className="border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#111111] text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h2 className="text-base font-bold text-[#111111]">
                  Contact & Shipping Address
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="order-name" className="block text-xs font-medium text-[#4B5563]">
                    Full Name *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                  />
                  {errors.customerName && (
                    <p className="text-xs font-medium text-[#DC2626]">{errors.customerName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="order-phone" className="block text-xs font-medium text-[#4B5563]">
                    WhatsApp Number *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                  />
                  {errors.phone && (
                    <p className="text-xs font-medium text-[#DC2626]">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="order-email" className="block text-xs font-medium text-[#4B5563]">
                  Email (Optional)
                </label>
                <input
                  id="order-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                />
                {errors.email && (
                  <p className="text-xs font-medium text-[#DC2626]">{errors.email}</p>
                )}
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={requestDeliveryQuote}
                  onChange={(e) => setRequestDeliveryQuote(e.target.checked)}
                  className="w-4 h-4 accent-[#111111]"
                />
                <span className="text-xs font-medium text-[#111111]">
                  Include delivery address for shipping quote
                </span>
              </label>

              {requestDeliveryQuote && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3 space-y-1">
                    <label htmlFor="addr-line1" className="block text-xs text-[#6B7280]">
                      Address *
                    </label>
                    <input
                      id="addr-line1"
                      type="text"
                      value={address.line1}
                      onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                      placeholder="Address"
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                    {errors.addressLine1 && (
                      <p className="text-xs text-[#DC2626]">{errors.addressLine1}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label htmlFor="addr-city" className="block text-xs text-[#6B7280]">
                      City *
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                    {errors.addressCity && (
                      <p className="text-xs text-[#DC2626]">{errors.addressCity}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="addr-pin" className="block text-xs text-[#6B7280]">
                      PIN Code
                    </label>
                    <input
                      id="addr-pin"
                      type="text"
                      value={address.postalCode}
                      onChange={(e) =>
                        setAddress({ ...address, postalCode: e.target.value })
                      }
                      placeholder="PIN Code"
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Payment & Notes */}
            <div className="border border-[#E5E7EB] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#F4F5F7] text-[#111111] text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <h2 className="text-base font-bold text-[#111111]">
                  Payment & Team Notes
                </h2>
              </div>
              <p className="text-xs text-[#6B7280]">
                Quote and manual UPI payment details are confirmed via WhatsApp before production.
              </p>
              <textarea
                id="order-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Match deadline, individual names/numbers, or special requests..."
                className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
              />
            </div>

            {submitError && (
              <p className="p-3 bg-[#FEF2F2] border border-[#DC2626] rounded-lg text-xs font-medium text-[#DC2626]">
                {submitError}
              </p>
            )}
          </div>

          {/* Right Sticky Order Summary Card matching JERSEYON UI */}
          <aside className="lg:col-span-4 border border-[#E5E7EB] bg-[#F9FAFB] rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-[#111111]">Order Summary</h2>

            <div className="flex items-center gap-3 pb-4 border-b border-[#E5E7EB]">
              <div className="w-16 h-16 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] flex items-center justify-center overflow-hidden shrink-0">
                {savedDesign?.previewFrontUrl ? (
                  <img
                    src={savedDesign.previewFrontUrl}
                    alt="Jersey preview"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <JerseyModelSnapshot
                    kitConfig={{
                      ...selectedProduct?.presetConfig,
                      modelGlbUrl: selectedProduct?.model_glb_url,
                    }}
                    alt={selectedProduct?.name || 'Jersey preview'}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#111111] truncate">
                  {selectedProduct?.name}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {designRef || 'Standard Cut'} · Qty: {totalQuantity}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#4B5563]">
                <span>Total Units</span>
                <span className="font-semibold text-[#111111]">{totalQuantity} pcs</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Pricing</span>
                <span className="font-semibold text-[#111111]">Confirmed on Quote</span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Payment</span>
                <span className="font-semibold text-[#111111]">Manual UPI</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 w-full py-3.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Order Enquiry'}
              <ArrowRight size={14} weight="bold" />
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}
