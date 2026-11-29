import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChatCircleDots,
  CheckCircle,
  Package,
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
      <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-14">
        <div className="max-w-[720px] mx-auto px-4 sm:px-6">
          <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3">
              <CheckCircle size={32} weight="bold" className="text-[#0F5246]" />
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0F5246] block">
                  {orderConfirmation.mode === 'server'
                    ? 'Enquiry Submitted'
                    : 'Enquiry Preview Ready'}
                </span>
                <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#111827]">
                  Ref: {orderConfirmation.publicRef}
                </h1>
              </div>
            </div>

            <div className="p-4 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-xs space-y-1.5 text-[#374151]">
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
                <strong>Next Step:</strong> Quote & UPI payment details will be confirmed on
                WhatsApp before production begins.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px]"
                >
                  <ChatCircleDots size={16} weight="bold" />
                  Continue on WhatsApp
                </a>
              ) : (
                <div className="p-3 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-xs text-[#6B7280]">
                  Set <code>VITE_WHATSAPP_NUMBER</code> in <code>.env.local</code> to enable
                  direct WhatsApp handoff.
                </div>
              )}

              <Link
                to="/customize"
                className="px-5 py-3 bg-[#FFFFFF] border border-[#D1D5DB] text-[#111827] text-xs font-semibold uppercase tracking-wider rounded-[4px]"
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
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-10 lg:py-14">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <Link
          to="/customize"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to 3D Studio
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-[#E5E7EB] pb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0F5246] block">
                Order Enquiry
              </span>
              <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#111827]">
                Sizes & Contact Details
              </h1>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
                  Size Breakdown *
                </span>
                <span className="text-xs font-semibold text-[#0F5246]">
                  Total: {totalQuantity} pcs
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
                      className="w-full px-2 py-2 text-center text-sm font-semibold bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
                    />
                  </div>
                ))}
              </div>
              {errors.sizeBreakdown && (
                <p className="text-xs font-medium text-[#DC2626]">{errors.sizeBreakdown}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="order-name"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Full Name / Club Contact *
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
                />
                {errors.customerName && (
                  <p className="text-xs font-medium text-[#DC2626]">{errors.customerName}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="order-phone"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  WhatsApp Number *
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
                />
                {errors.phone && (
                  <p className="text-xs font-medium text-[#DC2626]">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="order-email"
                className="block text-xs font-semibold text-[#111827]"
              >
                Email (Optional)
              </label>
              <input
                id="order-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
              />
              {errors.email && (
                <p className="text-xs font-medium text-[#DC2626]">{errors.email}</p>
              )}
            </div>

            <div className="pt-2 border-t border-[#E5E7EB] space-y-4">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestDeliveryQuote}
                  onChange={(e) => setRequestDeliveryQuote(e.target.checked)}
                  className="w-4 h-4 accent-[#0F5246]"
                />
                <span className="text-xs font-semibold text-[#111827]">
                  Include Delivery Address for Shipping Quote
                </span>
              </label>

              {requestDeliveryQuote && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3 space-y-1">
                    <label
                      htmlFor="addr-line1"
                      className="block text-xs font-medium text-[#4B5563]"
                    >
                      Street Address *
                    </label>
                    <input
                      id="addr-line1"
                      type="text"
                      value={address.line1}
                      onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
                    />
                    {errors.addressLine1 && (
                      <p className="text-xs text-[#DC2626]">{errors.addressLine1}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label
                      htmlFor="addr-city"
                      className="block text-xs font-medium text-[#4B5563]"
                    >
                      City *
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
                    />
                    {errors.addressCity && (
                      <p className="text-xs text-[#DC2626]">{errors.addressCity}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="addr-pin"
                      className="block text-xs font-medium text-[#4B5563]"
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
                      className="w-full px-3 py-2 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="order-notes"
                className="block text-xs font-semibold text-[#111827]"
              >
                Notes (Optional)
              </label>
              <textarea
                id="order-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Match deadline, individual names/numbers, or special requests..."
                className="w-full px-3.5 py-2.5 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] text-sm"
              />
            </div>

            {submitError && (
              <p className="p-3 bg-[#FEF2F2] border border-[#DC2626] rounded-[4px] text-xs font-medium text-[#DC2626]">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Order Enquiry'}
            </button>
          </form>

          <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <Package size={18} weight="bold" className="text-[#0F5246]" />
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#111827]">
                Design Summary
              </h2>
            </div>

            {savedDesign?.previewFrontUrl && (
              <img
                src={savedDesign.previewFrontUrl}
                alt="Saved 3D jersey front preview"
                className="w-full h-48 object-contain bg-[#F3F4F6] rounded-[4px] border border-[#E5E7EB]"
              />
            )}

            <div className="space-y-2 text-xs text-[#374151]">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Kit Cut</span>
                <span className="font-semibold text-[#111827]">{selectedProduct.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Design Ref</span>
                <span className="font-semibold text-[#111827]">{designRef || 'Default'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Quantity</span>
                <span className="font-semibold text-[#0F5246]">{totalQuantity} pcs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Payment</span>
                <span className="font-semibold text-[#111827]">Manual UPI on Quote</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
