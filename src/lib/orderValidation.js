export const SIZE_KEYS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

export function computeTotalQuantity(sizeBreakdown) {
  if (!sizeBreakdown || typeof sizeBreakdown !== 'object') return 0;
  let total = 0;
  for (const key of SIZE_KEYS) {
    const raw = sizeBreakdown[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const qty = Number(raw);
    if (Number.isInteger(qty) && qty > 0) {
      total += qty;
    }
  }
  return total;
}

export function validateOrderPayload(payload) {
  const errors = {};
  const customerName = String(payload?.customerName || '').trim();
  const phone = String(payload?.phone || '').trim();
  const email = String(payload?.email || '').trim();
  const requestDeliveryQuote = Boolean(payload?.requestDeliveryQuote);
  const address = payload?.address || {};
  const sizeBreakdown = payload?.sizeBreakdown || {};

  if (customerName.length < 2) {
    errors.customerName = 'Customer name must be at least 2 characters.';
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    errors.phone = 'Enter a valid WhatsApp number with country code (8-15 digits).';
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address or leave blank.';
  }

  if (requestDeliveryQuote) {
    if (!String(address.line1 || '').trim()) {
      errors.addressLine1 = 'Street / delivery address is required for delivery quotes.';
    }
    if (!String(address.city || '').trim()) {
      errors.addressCity = 'City is required for delivery quotes.';
    }
  }

  let totalQty = 0;
  for (const key of SIZE_KEYS) {
    const raw = sizeBreakdown[key];
    if (raw === undefined || raw === null || raw === '') continue;
    const qty = Number(raw);
    if (!Number.isInteger(qty) || qty < 0 || qty > 5000) {
      errors.sizeBreakdown = `Quantity for size ${key} must be a whole number (0-5000).`;
      break;
    }
    totalQty += qty;
  }

  if (!errors.sizeBreakdown && totalQty <= 0) {
    errors.sizeBreakdown = 'Select at least 1 jersey across any size.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    totalQuantity: totalQty,
  };
}

export function formatSizeSummary(sizeBreakdown) {
  return SIZE_KEYS.filter((k) => Number(sizeBreakdown?.[k]) > 0)
    .map((k) => `${k}=${Number(sizeBreakdown[k])}`)
    .join(', ');
}

export function buildWhatsAppOrderUrl({
  whatsappNumber,
  orderRef,
  designRef,
  productName,
  sizeBreakdown,
  totalQuantity,
}) {
  const cleanNumber = String(whatsappNumber || '').replace(/\D/g, '');
  if (cleanNumber.length < 8) return null;

  const sizeText = formatSizeSummary(sizeBreakdown);
  const message = [
    `Hello Jerseyon,`,
    `Order Reference: ${orderRef}`,
    designRef ? `Design Reference: ${designRef}` : null,
    `Kit Cut: ${productName || 'Custom Jersey'}`,
    `Sizes: ${sizeText} (Total: ${totalQuantity})`,
    `Please confirm quote and UPI payment details.`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
