import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChatCircleDots,
  CheckCircle,
  Package,
  Warning,
} from '@phosphor-icons/react';
import { SITE_META } from '../data/catalogData';
import { useCatalogData } from '../hooks/useCatalogData';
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
  const templateSlug = searchParams.get('template') || 'match-pro-v1';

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
  const [requestDeliveryQuote, setRequestDeliveryQuote] = useState(false);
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
        // Local validation preview when Supabase Edge Function isn't configured yet
        const previewRef = `JRS-LOCAL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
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
      <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-14">
        <div className="max-w-[760px] mx-auto px-4 sm:px-6">
          <div className="bg-[#FFFFFF] border border-[#0A0C10] rounded-[6px] p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3">
              <CheckCircle size={32} weight="bold" className="text-[#0047FF]" />
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#0047FF] block">
                  {orderConfirmation.mode === 'server'
                    ? 'ORDER ENQUIRY RECORDED'
                    : 'VALIDATION PREVIEW (SUPABASE NOT CONNECTED)'}
                </span>
                <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  Ref: {orderConfirmation.publicRef}
                </h1>
              </div>
            </div>

            <div className="p-4 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] font-mono text-xs space-y-1.5">
              <p>
                <strong>KIT CUT:</strong> {selectedProduct.name}
              </p>
              {designRef && (
                <p>
                  <strong>DESIGN REF:</strong> {designRef}
                </p>
              )}
              <p>
                <strong>SIZES:</strong> {formatSizeSummary(sizeBreakdown)} (Total:{' '}
                {orderConfirmation.quantity})
              </p>
              <p>
                <strong>NEXT STEP:</strong> Admin confirms quote & sends manual UPI details.
                Production begins only after payment verification.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px]"
                >
                  <ChatCircleDots size={16} weight="bold" />
                  Continue on WhatsApp
                </a>
              ) : (
                <div className="p-3 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] font-mono text-xs text-[#555B66]">
                  Configure <code>VITE_WHATSAPP_NUMBER</code> to launch prefilled WhatsApp
                  handoff automatically.
                </div>
              )}

              <Link
                to="/customize"
                className="px-5 py-3 bg-[#FFFFFF] border border-[#0A0C10] text-[#0A0C10] text-xs font-bold uppercase tracking-[0.14em] rounded-[4px]"
              >
                Back to 3D Studio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-10 lg:py-14">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <Link
          to="/customize"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#555B66] hover:text-[#0A0C10]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to 3D Studio
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-[#DCDFE5] pb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0047FF] block">
                ORDER ENQUIRY & SIZE BREAKDOWN
              </span>
              <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#0A0C10]">
                Submit Squad Order Details
              </h1>
            </div>

            {!isSupabaseConfigured() && (
              <div className="p-3.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] flex items-start gap-2.5 text-xs text-[#555B66]">
                <Warning size={16} weight="bold" className="text-[#0047FF] shrink-0 mt-0.5" />
                <span>
                  Supabase credentials are not set in <code>.env.local</code> yet. Submitting
                  runs client validation and shows a dry-run confirmation preview.
                </span>
              </div>
            )}

            {/* Size Breakdown Grid */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A0C10]">
                  Size Breakdown *
                </span>
                <span className="font-mono text-xs font-bold text-[#0047FF]">
                  Total Units: {totalQuantity}
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
                {SIZE_KEYS.map((size) => (
                  <div key={size} className="space-y-1">
                    <label
                      htmlFor={`size-${size}`}
                      className="block font-mono text-[11px] font-bold text-center text-[#555B66]"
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
                      className="w-full px-2 py-2 text-center font-mono text-sm font-bold bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
                    />
                  </div>
                ))}
              </div>
              {errors.sizeBreakdown && (
                <p className="text-xs font-medium text-[#E1261C]">{errors.sizeBreakdown}</p>
              )}
            </div>

            {/* Customer Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="order-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                >
                  Customer / Club Contact Name *
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
                />
                {errors.customerName && (
                  <p className="text-xs font-medium text-[#E1261C]">{errors.customerName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="order-phone"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                >
                  WhatsApp Number (with country code) *
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
                />
                {errors.phone && (
                  <p className="text-xs font-medium text-[#E1261C]">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="order-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
              >
                Email (Optional)
              </label>
              <input
                id="order-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
              />
              {errors.email && (
                <p className="text-xs font-medium text-[#E1261C]">{errors.email}</p>
              )}
            </div>

            {/* Optional Delivery Quote Address */}
            <div className="pt-2 border-t border-[#DCDFE5] space-y-4">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestDeliveryQuote}
                  onChange={(e) => setRequestDeliveryQuote(e.target.checked)}
                  className="w-4 h-4 accent-[#0047FF]"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A0C10]">
                  Include Delivery Address for Shipping Quote
                </span>
              </label>

              {requestDeliveryQuote && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3 space-y-1">
                    <label
                      htmlFor="addr-line1"
                      className="block text-xs font-semibold text-[#555B66]"
                    >
                      Street Address *
                    </label>
                    <input
                      id="addr-line1"
                      type="text"
                      value={address.line1}
                      onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                      className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
                    />
                    {errors.addressLine1 && (
                      <p className="text-xs text-[#E1261C]">{errors.addressLine1}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label
                      htmlFor="addr-city"
                      className="block text-xs font-semibold text-[#555B66]"
                    >
                      City *
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
                    />
                    {errors.addressCity && (
                      <p className="text-xs text-[#E1261C]">{errors.addressCity}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="addr-pin"
                      className="block text-xs font-semibold text-[#555B66]"
                    >
                      Postal Code
                    </label>
                    <input
                      id="addr-pin"
                      type="text"
                      value={address.postalCode}
                      onChange={(e) =>
                        setAddress({ ...address, postalCode: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="order-notes"
                className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
              >
                Team Roster Notes / Deadline (Optional)
              </label>
              <textarea
                id="order-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Match deadline, goalkeeper kit notes, or individual player names/numbers..."
                className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
              />
            </div>

            {submitError && (
              <p className="p-3 bg-[#FEF2F2] border border-[#E1261C] rounded-[4px] text-xs font-medium text-[#E1261C]">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting Enquiry...' : 'Submit Order Enquiry'}
            </button>
          </form>

          {/* Right: Design Snapshot Summary */}
          <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#DCDFE5] pb-3">
              <Package size={18} weight="bold" className="text-[#0047FF]" />
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                Attached Design Snapshot
              </h2>
            </div>

            {savedDesign?.previewFrontUrl && (
              <img
                src={savedDesign.previewFrontUrl}
                alt="Saved 3D jersey front preview"
                className="w-full h-48 object-contain bg-[#0A0C10] rounded-[4px] border border-[#DCDFE5]"
              />
            )}

            <div className="space-y-2 font-mono text-xs text-[#374151]">
              <div className="flex justify-between">
                <span className="text-[#555B66]">KIT CUT</span>
                <span className="font-bold text-[#0A0C10]">{selectedProduct.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#555B66]">DESIGN REF</span>
                <span className="font-bold text-[#0A0C10]">{designRef || 'UNSAVED CUT'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#555B66]">QUANTITY</span>
                <span className="font-bold text-[#0047FF]">{totalQuantity} pcs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#555B66]">PAYMENT</span>
                <span className="font-bold text-[#0A0C10]">Manual UPI on Quote</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
