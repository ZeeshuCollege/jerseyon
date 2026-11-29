import { describe, expect, it } from 'vitest';
import {
  buildExportManifest,
  canExportProduction,
  REQUIRED_TEMPLATE_MISSING_MESSAGE,
} from '../services/printExportService';
import { canAccessAdminRoute, filterPublicCatalogRows, isVerifiedAdminProfile } from '../lib/accessGuards';
import { validateLogoFileMetadata } from '../lib/cloudinaryUpload';

describe('printExportService & security boundaries', () => {
  it('blocks production export when no manufacturer template is configured', () => {
    expect(canExportProduction(null)).toBe(false);
    expect(() =>
      buildExportManifest({ designConfig: { schemaVersion: 1 }, manufacturerTemplate: null })
    ).toThrow(REQUIRED_TEMPLATE_MISSING_MESSAGE);
  });

  it('builds a valid export manifest when a complete manufacturer template is supplied', () => {
    const manifest = buildExportManifest({
      designConfig: { schemaVersion: 1, productId: 'match-pro-v1' },
      manufacturerTemplate: {
        templateId: 'MFG-2026-A',
        manufacturerName: 'Apex Sublimation',
        colorProfile: 'CMYK-ISO',
        fileFormat: 'PDF',
        dpi: 300,
        panels: [
          {
            panelId: 'body_front',
            widthMm: 560,
            heightMm: 780,
            bleedMm: 5,
            seamAllowanceMm: 8,
            safeAreaMm: 15,
          },
        ],
      },
    });
    expect(manifest.outputClassification).toBe('PRODUCTION_SUBLIMATION');
    expect(manifest.dpi).toBe(300);
    expect(manifest.panels).toHaveLength(1);
  });

  it('enforces server-verified admin role and active-only public catalog rows', () => {
    expect(isVerifiedAdminProfile({ role: 'customer' })).toBe(false);
    expect(isVerifiedAdminProfile({ role: 'admin' })).toBe(true);
    expect(
      canAccessAdminRoute({ session: { user: { id: 'u1' } }, profile: { role: 'customer' } })
    ).toBe(false);
    expect(
      canAccessAdminRoute({ session: { user: { id: 'u1' } }, profile: { role: 'admin' } })
    ).toBe(true);

    const activeOnly = filterPublicCatalogRows([
      { id: 1, active: true },
      { id: 2, active: false },
    ]);
    expect(activeOnly).toEqual([{ id: 1, active: true }]);
  });

  it('rejects unsupported or oversized logo uploads', () => {
    expect(validateLogoFileMetadata({ type: 'image/svg+xml', size: 1024 })).toMatch(/Unsupported/);
    expect(validateLogoFileMetadata({ type: 'image/png', size: 10 * 1024 * 1024 })).toMatch(/5 MB/);
    expect(validateLogoFileMetadata({ type: 'image/png', size: 250_000 })).toBeNull();
  });
});
