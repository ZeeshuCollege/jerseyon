import { supabase } from './supabaseClient';

export const DESIGN_SCHEMA_VERSION = 1;
const LOCAL_DESIGNS_KEY = 'jerseyon_saved_designs_v1';

export function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeLogoPlacement(logo) {
  return {
    id: logo.id || `logo_${Math.random().toString(36).slice(2, 8)}`,
    assetUrl: String(logo.assetUrl || ''),
    publicId: logo.publicId || null,
    localPreviewOnly: Boolean(logo.localPreviewOnly),
    panel: ['front', 'back'].includes(logo.panel) ? logo.panel : 'front',
    x: Number(clampNumber(logo.x, 0.12, 0.88, 0.65).toFixed(3)),
    y: Number(clampNumber(logo.y, 0.12, 0.85, 0.25).toFixed(3)),
    scale: Number(clampNumber(logo.scale, 0.06, 0.42, 0.14).toFixed(3)),
    rotation: Math.round(clampNumber(logo.rotation, -180, 180, 0)),
  };
}

export function serializeDesignConfig(state) {
  const logos = Array.isArray(state.logos)
    ? state.logos.filter((l) => l.assetUrl).map(sanitizeLogoPlacement)
    : [];

  const textEntries = [
    {
      kind: 'name',
      value: String(state.playerName || '').toUpperCase().slice(0, 14),
      panel: 'back',
      x: 0.5,
      y: 0.28,
      font: state.textFont || 'Barlow Condensed',
      color: state.textColor || 'auto',
    },
    {
      kind: 'number',
      value: String(state.playerNumber || '').toUpperCase().slice(0, 3),
      panel: 'back',
      x: 0.5,
      y: 0.64,
      font: state.textFont || 'Barlow Condensed',
      color: state.textColor || 'auto',
    },
  ];

  if (state.sponsorText && String(state.sponsorText).trim()) {
    textEntries.push({
      kind: 'sponsor',
      value: String(state.sponsorText).trim().toUpperCase().slice(0, 18),
      panel: 'front',
      x: 0.5,
      y: 0.44,
      font: state.textFont || 'Barlow Condensed',
      color: state.textColor || 'auto',
    });
  }

  return {
    schemaVersion: DESIGN_SCHEMA_VERSION,
    productId: String(state.productId || 'match-pro-v1'),
    modelVariant: state.sleeveVariant === 'long-sleeve' ? 'long-sleeve' : 'short-sleeve',
    collarVariant: ['crew', 'v-neck', 'polo'].includes(state.collarVariant)
      ? state.collarVariant
      : 'v-neck',
    colors: {
      body: state.body || '#F4F4F0',
      sleeves: state.sleeves || '#10131A',
      collar: state.collar || '#0047FF',
      cuffs: state.cuffs || '#0047FF',
    },
    pattern: {
      id: state.patternId || 'solid',
      colors: [state.patternColor || '#0047FF', state.body || '#F4F4F0'],
      scale: clampNumber(state.patternScale, 0.5, 2, 1),
      rotation: Math.round(clampNumber(state.patternRotation, -180, 180, 0)),
    },
    logos,
    text: textEntries,
  };
}

export function hydrateDesignState(config) {
  if (!config || typeof config !== 'object') return null;
  const nameEntry = Array.isArray(config.text)
    ? config.text.find((t) => t.kind === 'name')
    : null;
  const numberEntry = Array.isArray(config.text)
    ? config.text.find((t) => t.kind === 'number')
    : null;
  const sponsorEntry = Array.isArray(config.text)
    ? config.text.find((t) => t.kind === 'sponsor')
    : null;

  return {
    schemaVersion: Number(config.schemaVersion || DESIGN_SCHEMA_VERSION),
    productId: config.productId || 'match-pro-v1',
    sleeveVariant: config.modelVariant || 'short-sleeve',
    collarVariant: config.collarVariant || 'v-neck',
    body: config.colors?.body || '#F4F4F0',
    sleeves: config.colors?.sleeves || '#10131A',
    collar: config.colors?.collar || '#0047FF',
    cuffs: config.colors?.cuffs || '#0047FF',
    patternId: config.pattern?.id || 'solid',
    patternColor: config.pattern?.colors?.[0] || '#0047FF',
    patternScale: config.pattern?.scale ?? 1,
    patternRotation: config.pattern?.rotation ?? 0,
    logos: Array.isArray(config.logos) ? config.logos.map(sanitizeLogoPlacement) : [],
    playerName: nameEntry?.value ?? 'JERSEYON',
    playerNumber: numberEntry?.value ?? '10',
    sponsorText: sponsorEntry?.value ?? '',
    textFont: nameEntry?.font || 'Barlow Condensed',
    textColor: nameEntry?.color || 'auto',
  };
}

export function createImmutableSnapshot(config) {
  return JSON.parse(JSON.stringify(config));
}

export function generateDesignRef() {
  const token = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DSN-${token}`;
}

function readLocalDesigns() {
  try {
    const raw = localStorage.getItem(LOCAL_DESIGNS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalDesign(record) {
  try {
    const map = readLocalDesigns();
    map[record.publicRef] = record;
    localStorage.setItem(LOCAL_DESIGNS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export async function saveDesignConfig({
  designState,
  productUuid = null,
  previewFrontUrl = null,
  previewBackUrl = null,
}) {
  const configJson = serializeDesignConfig(designState);
  const publicRef = generateDesignRef();

  const record = {
    publicRef,
    schemaVersion: configJson.schemaVersion,
    configJson,
    previewFrontUrl,
    previewBackUrl,
    createdAt: new Date().toISOString(),
    persistedTo: 'local',
  };

  if (supabase) {
    const { error } = await supabase.from('designs').insert({
      public_ref: publicRef,
      product_id: productUuid,
      schema_version: configJson.schemaVersion,
      config_json: configJson,
      preview_front_url: previewFrontUrl,
      preview_back_url: previewBackUrl,
    });

    if (!error) {
      record.persistedTo = 'supabase';
    }
  }

  writeLocalDesign(record);
  return record;
}

export function loadLocalDesignByRef(publicRef) {
  const map = readLocalDesigns();
  return map[publicRef] || null;
}
