import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppOrderUrl,
  computeTotalQuantity,
  formatSizeSummary,
  validateOrderPayload,
} from './orderValidation';

describe('orderValidation', () => {
  it('computes total quantity from positive integer sizes only', () => {
    expect(computeTotalQuantity({ XS: 0, S: 2, M: 5, L: 3, XL: 1 })).toBe(11);
    expect(computeTotalQuantity({ S: -2, M: 1.5, L: 4 })).toBe(4);
  });

  it('rejects empty size breakdown or invalid quantities', () => {
    const emptyRes = validateOrderPayload({
      customerName: 'Apex FC',
      phone: '+91 98765 43210',
      sizeBreakdown: { S: 0, M: 0 },
    });
    expect(emptyRes.valid).toBe(false);
    expect(emptyRes.errors.sizeBreakdown).toBeTruthy();

    const decimalRes = validateOrderPayload({
      customerName: 'Apex FC',
      phone: '+91 98765 43210',
      sizeBreakdown: { M: 2.5 },
    });
    expect(decimalRes.valid).toBe(false);
  });

  it('requires street and city only when delivery quote is requested', () => {
    const noDelivery = validateOrderPayload({
      customerName: 'Apex FC',
      phone: '+91 98765 43210',
      requestDeliveryQuote: false,
      sizeBreakdown: { M: 5 },
    });
    expect(noDelivery.valid).toBe(true);
    expect(noDelivery.totalQuantity).toBe(5);

    const missingAddr = validateOrderPayload({
      customerName: 'Apex FC',
      phone: '+91 98765 43210',
      requestDeliveryQuote: true,
      address: { line1: '', city: '' },
      sizeBreakdown: { M: 5 },
    });
    expect(missingAddr.valid).toBe(false);
    expect(missingAddr.errors.addressLine1).toBeTruthy();
    expect(missingAddr.errors.addressCity).toBeTruthy();
  });

  it('builds a clean WhatsApp prefilled URL without sensitive data', () => {
    const url = buildWhatsAppOrderUrl({
      whatsappNumber: '+91 98765 43210',
      orderRef: 'JRS-AB12CD',
      designRef: 'DSN-9988AA',
      productName: 'Apex Match Cut',
      sizeBreakdown: { S: 2, M: 4 },
      totalQuantity: 6,
    });
    expect(url).toContain('https://wa.me/919876543210?text=');
    expect(decodeURIComponent(url)).toContain('JRS-AB12CD');
    expect(decodeURIComponent(url)).toContain('S=2, M=4 (Total: 6)');
    expect(formatSizeSummary({ S: 2, M: 4 })).toBe('S=2, M=4');
  });
});
