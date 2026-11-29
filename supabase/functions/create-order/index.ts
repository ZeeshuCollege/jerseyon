// Supabase Edge Function: create-order
// Validates customer & size breakdown, computes totals server-side,
// stores immutable design_snapshot_json, and returns a public order reference.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_SIZES = new Set(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']);
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 5;
const recentIpHits = new Map<string, number[]>();

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (recentIpHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (hits.length >= RATE_MAX_REQUESTS) {
    recentIpHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  recentIpHits.set(ip, hits);
  return false;
}

function generateOrderRef(): string {
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
  return `JRS-${rand}`;
}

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

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(clientIp)) {
    return new Response(
      JSON.stringify({ error: 'Too many requests. Please wait a minute.' }),
      {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const body = await req.json();
    const customerName = String(body.customerName || '').trim();
    const phone = String(body.phone || '').trim();
    const email = body.email ? String(body.email).trim() : null;
    const notes = String(body.notes || '').trim().slice(0, 1000);
    const requestDeliveryQuote = Boolean(body.requestDeliveryQuote);
    const address = body.address && typeof body.address === 'object' ? body.address : {};
    const sizeBreakdown =
      body.sizeBreakdown && typeof body.sizeBreakdown === 'object'
        ? body.sizeBreakdown
        : {};
    const productSlug = String(body.productSlug || '').trim();
    const designRef = body.designRef ? String(body.designRef).trim() : null;
    const designConfig =
      body.designConfig && typeof body.designConfig === 'object'
        ? body.designConfig
        : null;

    if (!customerName || customerName.length < 2) {
      return new Response(JSON.stringify({ error: 'Customer name is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      return new Response(
        JSON.stringify({ error: 'Valid WhatsApp / phone number with country code is required.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (requestDeliveryQuote) {
      const line1 = String(address.line1 || '').trim();
      const city = String(address.city || '').trim();
      if (!line1 || !city) {
        return new Response(
          JSON.stringify({ error: 'Delivery address street and city are required.' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    }

    // Server-side size breakdown validation & total quantity computation
    const sanitizedSizes: Record<string, number> = {};
    let totalQuantity = 0;
    for (const [sizeKey, rawQty] of Object.entries(sizeBreakdown)) {
      if (!ALLOWED_SIZES.has(sizeKey)) continue;
      const qty = Number(rawQty);
      if (!Number.isInteger(qty) || qty < 0 || qty > 5000) {
        return new Response(
          JSON.stringify({ error: `Invalid quantity for size ${sizeKey}.` }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      if (qty > 0) {
        sanitizedSizes[sizeKey] = qty;
        totalQuantity += qty;
      }
    }

    if (totalQuantity <= 0) {
      return new Response(
        JSON.stringify({ error: 'At least one size with quantity >= 1 is required.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!designConfig) {
      return new Response(
        JSON.stringify({ error: 'Design configuration snapshot is required.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Lookup active product on server
    const { data: product, error: productErr } = await supabase
      .from('products')
      .select('id, name, slug, base_price, model_version')
      .eq('slug', productSlug)
      .eq('active', true)
      .maybeSingle();

    if (productErr || !product) {
      return new Response(
        JSON.stringify({ error: 'Selected product is unavailable.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Optional saved design lookup
    let designId: string | null = null;
    let immutableSnapshot = designConfig;
    if (designRef) {
      const { data: savedDesign } = await supabase
        .from('designs')
        .select('id, config_json, preview_front_url, preview_back_url')
        .eq('public_ref', designRef)
        .maybeSingle();

      if (savedDesign) {
        designId = savedDesign.id;
        immutableSnapshot = {
          ...savedDesign.config_json,
          designRef,
          previewFrontUrl: savedDesign.preview_front_url,
          previewBackUrl: savedDesign.preview_back_url,
        };
      }
    }

    // Server-side total calculation (never trust browser prices)
    const unitPrice = Number(product.base_price || 0);
    const subtotal = Number((unitPrice * totalQuantity).toFixed(2));
    const shippingFee = 0;
    const total = Number((subtotal + shippingFee).toFixed(2));
    const publicRef = generateOrderRef();

    const { data: createdOrder, error: orderErr } = await supabase
      .from('orders')
      .insert({
        public_ref: publicRef,
        customer_name: customerName,
        phone,
        email,
        address_json: address,
        status: 'new_enquiry',
        payment_status: 'unpaid',
        subtotal,
        shipping_fee: shippingFee,
        total,
        notes,
        design_snapshot_json: immutableSnapshot,
      })
      .select('id, public_ref, status, payment_status, total, created_at')
      .single();

    if (orderErr || !createdOrder) {
      throw new Error(orderErr?.message || 'Failed to insert order');
    }

    const { error: itemErr } = await supabase.from('order_items').insert({
      order_id: createdOrder.id,
      product_id: product.id,
      design_id: designId,
      size_breakdown_json: sanitizedSizes,
      quantity: totalQuantity,
      unit_price: unitPrice,
      line_total: subtotal,
    });

    if (itemErr) {
      throw new Error(itemErr.message);
    }

    await supabase.from('order_status_history').insert({
      order_id: createdOrder.id,
      old_status: null,
      new_status: 'new_enquiry',
      note: 'Order enquiry created via storefront',
      changed_by: null,
    });

    return new Response(
      JSON.stringify({
        publicRef: createdOrder.public_ref,
        status: createdOrder.status,
        paymentStatus: createdOrder.payment_status,
        quantity: totalQuantity,
        total: createdOrder.total,
      }),
      {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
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
