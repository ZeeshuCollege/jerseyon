// Phase 8: Manufacturer Template Print-Export Service
// Strict rule: Do NOT invent DPI, panel dimensions, or bleed values.
// Production export remains disabled until a valid manufacturer template is supplied.

export const REQUIRED_TEMPLATE_MISSING_MESSAGE = 'Manufacturer template required';

export function validateManufacturerTemplate(template) {
  if (!template || typeof template !== 'object') {
    return { valid: false, reason: REQUIRED_TEMPLATE_MISSING_MESSAGE };
  }

  const requiredStrings = ['templateId', 'manufacturerName', 'colorProfile', 'fileFormat'];
  for (const field of requiredStrings) {
    if (!template[field] || String(template[field]).trim() === '') {
      return { valid: false, reason: `Missing template field: ${field}` };
    }
  }

  if (!Number.isFinite(Number(template.dpi)) || Number(template.dpi) <= 0) {
    return { valid: false, reason: 'Valid manufacturer DPI specification is required.' };
  }

  if (!Array.isArray(template.panels) || template.panels.length === 0) {
    return { valid: false, reason: 'At least one manufacturer panel specification is required.' };
  }

  for (const panel of template.panels) {
    if (
      !panel.panelId ||
      !Number.isFinite(Number(panel.widthMm)) ||
      Number(panel.widthMm) <= 0 ||
      !Number.isFinite(Number(panel.heightMm)) ||
      Number(panel.heightMm) <= 0
    ) {
      return { valid: false, reason: `Invalid dimensions for panel ${panel.panelId || 'unknown'}.` };
    }
  }

  return { valid: true, reason: null };
}

export function canExportProduction(template) {
  return validateManufacturerTemplate(template).valid;
}

export function buildExportManifest({ designConfig, manufacturerTemplate }) {
  const check = validateManufacturerTemplate(manufacturerTemplate);
  if (!check.valid) {
    throw new Error(check.reason || REQUIRED_TEMPLATE_MISSING_MESSAGE);
  }

  return {
    generatedAt: new Date().toISOString(),
    sourceSchemaVersion: designConfig?.schemaVersion ?? 1,
    productId: designConfig?.productId ?? 'unknown',
    templateId: manufacturerTemplate.templateId,
    manufacturerName: manufacturerTemplate.manufacturerName,
    dpi: Number(manufacturerTemplate.dpi),
    colorProfile: manufacturerTemplate.colorProfile,
    fileFormat: manufacturerTemplate.fileFormat,
    outputClassification: 'PRODUCTION_SUBLIMATION',
    panels: manufacturerTemplate.panels.map((panel) => ({
      panelId: panel.panelId,
      widthMm: Number(panel.widthMm),
      heightMm: Number(panel.heightMm),
      bleedMm: Number(panel.bleedMm || 0),
      seamAllowanceMm: Number(panel.seamAllowanceMm || 0),
      safeAreaMm: Number(panel.safeAreaMm || 0),
    })),
  };
}
