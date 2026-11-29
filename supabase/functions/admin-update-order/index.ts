// Supabase Edge Function: admin-update-order
// Verifies authenticated admin session + server profile role === 'admin',
// updates quote, manual payment verification, or production status, and logs status history.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const ALLOWED_STATUSES = new Set([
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
]);

const ALLOWED_PAYMENT_STATUSES = new Set([
  'unpaid',
  'pending_verification',
  'paid',
  'failed',
  'refunded',
  'partially_refunded',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();

    if (authErr || !user) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: profile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || profile.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Forbidden: admin role required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const orderId = String(body.orderId || '').trim();
    if (!orderId) {
      return new Response(JSON.stringify({ error: 'orderId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: existingOrder, error: fetchErr } = await adminClient
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (fetchErr || !existingOrder) {
      return new Response(JSON.stringify({ error: 'Order not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const updates: Record<string, unknown> = {};
    if (body.status && ALLOWED_STATUSES.has(body.status)) {
      updates.status = body.status;
    }
    if (body.paymentStatus && ALLOWED_PAYMENT_STATUSES.has(body.paymentStatus)) {
      updates.payment_status = body.paymentStatus;
    }
    if (body.subtotal !== undefined) {
      const sub = Number(body.subtotal);
      const ship = Number(body.shippingFee ?? existingOrder.shipping_fee ?? 0);
      if (Number.isFinite(sub) && sub >= 0 && Number.isFinite(ship) && ship >= 0) {
        updates.subtotal = Number(sub.toFixed(2));
        updates.shipping_fee = Number(ship.toFixed(2));
        updates.total = Number((sub + ship).toFixed(2));
      }
    }

    const { data: updatedOrder, error: updateErr } = await adminClient
      .from('orders')
      .update(updates)
      .eq('id', orderId)
      .select('*')
      .single();

    if (updateErr) {
      throw new Error(updateErr.message);
    }

    const note = String(body.note || '').trim() || 'Updated by administrator';
    if (updates.status && updates.status !== existingOrder.status) {
      await adminClient.from('order_status_history').insert({
        order_id: orderId,
        old_status: existingOrder.status,
        new_status: updates.status,
        note,
        changed_by: user.id,
      });
    } else if (updates.payment_status && updates.payment_status !== existingOrder.payment_status) {
      await adminClient.from('order_status_history').insert({
        order_id: orderId,
        old_status: existingOrder.status,
        new_status: existingOrder.status,
        note: `Payment status set to ${updates.payment_status}: ${note}`,
        changed_by: user.id,
      });
    }

    return new Response(JSON.stringify({ order: updatedOrder }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
