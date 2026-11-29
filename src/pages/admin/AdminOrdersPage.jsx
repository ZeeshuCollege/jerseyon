import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DownloadSimple, MagnifyingGlass } from '@phosphor-icons/react';
import { supabase } from '../../lib/supabaseClient';

const STATUS_OPTIONS = [
  'all',
  'new_enquiry',
  'quote_sent',
  'awaiting_payment',
  'paid',
  'in_production',
  'quality_check',
  'dispatched',
  'delivered',
  'cancelled',
];

function exportOrdersCsv(orders) {
  const headers = [
    'public_ref',
    'customer_name',
    'phone',
    'status',
    'payment_status',
    'total',
    'created_at',
  ];
  const rows = orders.map((o) =>
    headers
      .map((h) => `"${String(o[h] ?? '').replace(/"/g, '""')}"`)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jerseyon-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('orders')
      .select('id, public_ref, customer_name, phone, status, payment_status, total, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchErr }) => {
        if (fetchErr) setError(fetchErr.message);
        else setOrders(data || []);
        setLoading(false);
      });
  }, []);

  const counts = useMemo(() => {
    return {
      new_enquiry: orders.filter((o) => o.status === 'new_enquiry').length,
      awaiting_payment: orders.filter((o) => o.status === 'awaiting_payment').length,
      in_production: orders.filter((o) => o.status === 'in_production').length,
      dispatched: orders.filter((o) => o.status === 'dispatched').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.public_ref?.toLowerCase().includes(q) ||
        o.phone?.toLowerCase().includes(q) ||
        o.customer_name?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
            Orders Dashboard
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Review enquiries, confirm quotes, and update production stages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportOrdersCsv(filteredOrders)}
          disabled={filteredOrders.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg disabled:opacity-40 cursor-pointer"
        >
          <DownloadSimple size={15} weight="bold" />
          Export CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'New Enquiries', value: counts.new_enquiry },
          { label: 'Awaiting Payment', value: counts.awaiting_payment },
          { label: 'In Production', value: counts.in_production },
          { label: 'Dispatched', value: counts.dispatched },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-5 text-center"
          >
            <span className="block text-2xl font-extrabold text-[#111111]">{card.value}</span>
            <span className="block text-xs text-[#6B7280] mt-1">{card.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ref (#JRS-...), phone, or customer name..."
            className="w-full pl-9 pr-3 py-2 bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg text-sm"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg text-xs font-medium capitalize"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl overflow-x-auto">
        {loading ? (
          <p className="p-6 text-xs text-[#6B7280]">Loading orders...</p>
        ) : error ? (
          <p className="p-6 text-xs text-[#DC2626]">{error}</p>
        ) : filteredOrders.length === 0 ? (
          <p className="p-6 text-sm text-[#6B7280]">No matching orders found.</p>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]">
                <th className="p-3.5 font-semibold">Ref</th>
                <th className="p-3.5 font-semibold">Customer</th>
                <th className="p-3.5 font-semibold">Phone</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold">Payment</th>
                <th className="p-3.5 font-semibold">Total</th>
                <th className="p-3.5 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAFAFA]">
                  <td className="p-3.5 font-mono font-bold text-[#111111]">
                    #{order.public_ref}
                  </td>
                  <td className="p-3.5 font-medium">{order.customer_name}</td>
                  <td className="p-3.5">{order.phone}</td>
                  <td className="p-3.5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] text-[11px] font-medium capitalize">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-3.5 capitalize">{order.payment_status.replace(/_/g, ' ')}</td>
                  <td className="p-3.5 font-mono">{order.total}</td>
                  <td className="p-3.5">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="font-semibold text-[#2563EB] hover:underline"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
