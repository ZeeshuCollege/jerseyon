import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, LockKey } from '@phosphor-icons/react';
import { supabase } from '../../lib/supabaseClient';
import { hydrateDesignState } from '../../lib/designConfig';
import { canExportProduction, REQUIRED_TEMPLATE_MISSING_MESSAGE } from '../../services/printExportService';

const LazySnapshotCanvas = lazy(() =>
  import('../../components/three/JerseyScrollCanvas').then((m) => ({
    default: m.JerseyScrollCanvas,
  }))
);

const STATUS_VALUES = [
  'new_enquiry',
  'quote_sent',
  'awaiting_payment',
  'paid',
  'in_production',
  'quality_check',
  'dispatched',
  'delivered',
  'cancelled',
  'refunded',
];

const PAYMENT_VALUES = [
  'unpaid',
  'pending_verification',
  'paid',
  'failed',
  'refunded',
  'partially_refunded',
];

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [subtotal, setSubtotal] = useState('0');
  const [shippingFee, setShippingFee] = useState('0');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!supabase || !id) return;
    Promise.all([
      supabase.from('orders').select('*').eq('id', id).single(),
      supabase.from('order_items').select('*').eq('order_id', id),
      supabase
        .from('order_status_history')
        .select('*')
        .eq('order_id', id)
        .order('created_at', { ascending: false }),
    ]).then(([orderRes, itemsRes, histRes]) => {
      if (orderRes.data) {
        setOrder(orderRes.data);
        setStatus(orderRes.data.status);
        setPaymentStatus(orderRes.data.payment_status);
        setSubtotal(String(orderRes.data.subtotal ?? 0));
        setShippingFee(String(orderRes.data.shipping_fee ?? 0));
      }
      setItems(itemsRes.data || []);
      setHistory(histRes.data || []);
      setLoading(false);
    });
  }, [id]);

  const hydratedSnapshot = useMemo(
    () => (order?.design_snapshot_json ? hydrateDesignState(order.design_snapshot_json) : null),
    [order]
  );

  const handleSave = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback('');

    const { data, error } = await supabase.functions.invoke('admin-update-order', {
      body: {
        orderId: id,
        status,
        paymentStatus,
        subtotal: Number(subtotal),
        shippingFee: Number(shippingFee),
        note,
      },
    });

    setSaving(false);
    if (error || !data?.order) {
      setFeedback(error?.message || 'Update failed.');
      return;
    }

    setOrder(data.order);
    setNote('');
    setFeedback('Order updated and history logged.');
    const { data: refreshedHist } = await supabase
      .from('order_status_history')
      .select('*')
      .eq('order_id', id)
      .order('created_at', { ascending: false });
    setHistory(refreshedHist || []);
  };

  if (loading) {
    return <p className="font-mono text-xs text-[#555B66]">Loading order detail...</p>;
  }

  if (!order) {
    return <p className="text-sm text-[#E1261C]">Order not found.</p>;
  }

  const exportReady = canExportProduction(null);
  const logos = order.design_snapshot_json?.logos || [];
  const previewFrontUrl = order.design_snapshot_json?.previewFrontUrl || null;
  const previewBackUrl = order.design_snapshot_json?.previewBackUrl || null;

  return (
    <div className="space-y-6">
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#555B66] hover:text-[#0A0C10]"
      >
        <ArrowLeft size={14} weight="bold" />
        All Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold uppercase text-[#0A0C10]">
          Order {order.public_ref}
        </h1>
        <button
          type="button"
          disabled={!exportReady}
          title={REQUIRED_TEMPLATE_MISSING_MESSAGE}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#F6F6F3] border border-[#DCDFE5] text-[#555B66] font-mono text-xs uppercase rounded-[4px] cursor-not-allowed"
        >
          <LockKey size={14} weight="bold" />
          Production Export: {REQUIRED_TEMPLATE_MISSING_MESSAGE}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Quote, Manual Payment & Status */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold uppercase text-[#0A0C10] border-b border-[#DCDFE5] pb-2">
            Quote, Payment & Status
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#555B66] mb-1">
                Production Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono"
              >
                {STATUS_VALUES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-[#555B66] mb-1">
                Manual UPI Payment Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono"
              >
                {PAYMENT_VALUES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] uppercase text-[#555B66] mb-1">
                Confirmed Subtotal
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={subtotal}
                onChange={(e) => setSubtotal(e.target.value)}
                className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm font-mono"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-[#555B66] mb-1">
                Shipping Fee
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={shippingFee}
                onChange={(e) => setShippingFee(e.target.value)}
                className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-[#555B66] mb-1">
              Status History Note
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Verified UPI ref in bank account"
              className="w-full px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
            />
          </div>

          {feedback && <p className="text-xs font-medium text-[#0F5246]">{feedback}</p>}

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] cursor-pointer"
          >
            {saving ? 'Saving...' : 'Update Order'}
          </button>
        </form>

        {/* Right: Customer, 3D Snapshot, Logos & History */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-[#0A0C10]">
              Customer, Address & Sizes
            </h2>
            <p className="text-sm">
              <strong>{order.customer_name}</strong> · {order.phone}
              {order.email ? ` · ${order.email}` : ''}
            </p>
            {order.address_json && Object.keys(order.address_json).length > 0 && (
              <p className="font-mono text-xs text-[#555B66]">
                Address: {order.address_json.line1}, {order.address_json.city}{' '}
                {order.address_json.postalCode}
              </p>
            )}
            {order.notes && (
              <p className="text-xs bg-[#F6F6F3] p-3 rounded-[4px] border border-[#DCDFE5]">
                Notes: {order.notes}
              </p>
            )}
            {items.map((item) => (
              <pre
                key={item.id}
                className="p-3 bg-[#F6F6F3] rounded-[4px] font-mono text-xs overflow-x-auto"
              >
                {JSON.stringify(
                  { quantity: item.quantity, sizes: item.size_breakdown_json },
                  null,
                  2
                )}
              </pre>
            ))}
          </div>

          {/* 3D & Saved Image Previews */}
          <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase text-[#0A0C10]">
              Immutable Design Snapshot
            </h2>

            {hydratedSnapshot && (
              <div className="h-[280px] bg-[#F3F4F6] rounded-[4px] overflow-hidden border border-[#E5E7EB]">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#6B7280]">
                      Loading Snapshot 3D...
                    </div>
                  }
                >
                  <LazySnapshotCanvas
                    kitConfig={hydratedSnapshot}
                    cameraTarget={{ rotY: -0.2, rotX: 0.05, zoom: 1, posX: 0 }}
                    interactive
                    backgroundHex="#F3F4F6"
                  />
                </Suspense>
              </div>
            )}

            {(previewFrontUrl || previewBackUrl) && (
              <div className="grid grid-cols-2 gap-3">
                {previewFrontUrl && (
                  <img
                    src={previewFrontUrl}
                    alt="Saved front preview"
                    className="w-full h-36 object-contain bg-[#0A0C10] rounded-[4px]"
                  />
                )}
                {previewBackUrl && (
                  <img
                    src={previewBackUrl}
                    alt="Saved back preview"
                    className="w-full h-36 object-contain bg-[#0A0C10] rounded-[4px]"
                  />
                )}
              </div>
            )}

            {logos.length > 0 && (
              <div className="space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#555B66] block">
                  Uploaded Logo Assets
                </span>
                <div className="flex flex-wrap gap-2">
                  {logos.map((logo, idx) => (
                    <a
                      key={`${logo.id || idx}`}
                      href={logo.assetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F3F4F6] border border-[#E5E7EB] rounded-[4px] font-mono text-xs text-[#0F5246] hover:underline"
                    >
                      Logo #{idx + 1} ({logo.panel})
                      <ArrowUpRight size={13} weight="bold" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <pre className="p-3 bg-[#0A0C10] text-[#E5E7EB] rounded-[4px] font-mono text-[11px] overflow-x-auto max-h-52">
              {JSON.stringify(order.design_snapshot_json, null, 2)}
            </pre>
          </div>

          <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase text-[#0A0C10]">
              Status History
            </h2>
            <ul className="space-y-2 text-xs font-mono">
              {history.map((h) => (
                <li key={h.id} className="p-2.5 bg-[#F6F6F3] rounded-[4px]">
                  <strong>{h.new_status}</strong> — {h.note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
