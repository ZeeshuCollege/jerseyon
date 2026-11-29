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
        <h1 className="font-display text-4xl font-bold uppercase tracking-tight text-[#111827]">
          Orders
        </h1>
        <button
          type="button"
          onClick={() => exportOrdersCsv(filteredOrders)}
          disabled={filteredOrders.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] disabled:opacity-40 cursor-pointer"
        >
          <DownloadSimple size={15} weight="bold" />
          Export CSV
        </button>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'New Enquiries', value: counts.new_enquiry },
          { label: 'Awaiting Payment', value: counts.awaiting_payment },
          { label: 'In Production', value: counts.in_production },
          { label: 'Dispatched', value: counts.dispatched },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-4"
          >
            <span className="block font-mono text-[10px] uppercase tracking-widest text-[#555B66]">
              {card.label}
            </span>
            <span className="font-display text-4xl font-bold text-[#0A0C10]">
              {card.value}
            </span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MagnifyingGlass
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555B66]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ref (JRS-...), phone, or customer name..."
            className="w-full pl-9 pr-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-xs font-mono uppercase"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] overflow-x-auto">
        {loading ? (
          <p className="p-6 font-mono text-xs text-[#555B66]">Loading orders...</p>
        ) : error ? (
          <p className="p-6 text-xs text-[#E1261C]">{error}</p>
        ) : filteredOrders.length === 0 ? (
          <p className="p-6 text-sm text-[#555B66]">No matching orders found.</p>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#DCDFE5] bg-[#F6F6F3] font-mono uppercase text-[#555B66]">
                <th className="p-3.5">Ref</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAE4]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F6F6F3]">
                  <td className="p-3.5 font-mono font-bold text-[#0A0C10]">{order.public_ref}</td>
                  <td className="p-3.5 font-medium">{order.customer_name}</td>
                  <td className="p-3.5 font-mono">{order.phone}</td>
                  <td className="p-3.5 font-mono uppercase">{order.status}</td>
                  <td className="p-3.5 font-mono uppercase">{order.payment_status}</td>
                  <td className="p-3.5 font-mono">{order.total}</td>
                  <td className="p-3.5">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="font-semibold text-[#0F5246] hover:underline uppercase"
                    >
                      Inspect →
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
