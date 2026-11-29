import { createClient } from '@supabase/supabase-js';
import {
  CATALOG_ARCHETYPES,
  COLLAR_VARIANTS,
  JERSEY_SWATCHES,
  PATTERN_PRESETS,
  SLEEVE_VARIANTS,
} from '../data/catalogData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Fetches active catalog products, patterns, and customization options from Supabase
 * when configured; safely falls back to local static records otherwise.
 */
export async function fetchActiveCatalog() {
  if (!supabase) {
    return {
      source: 'static',
      products: CATALOG_ARCHETYPES,
      patterns: PATTERN_PRESETS,
      colors: JERSEY_SWATCHES,
      collars: COLLAR_VARIANTS,
      sleeves: SLEEVE_VARIANTS,
    };
  }

  const [productsRes, patternsRes, optionsRes] = await Promise.all([
    supabase.from('products').select('*').eq('active', true).order('created_at', { ascending: true }),
    supabase.from('patterns').select('*').eq('active', true).order('sort_order', { ascending: true }),
    supabase
      .from('customization_options')
      .select('*')
      .eq('active', true)
      .order('sort_order', { ascending: true }),
  ]);

  if (productsRes.error || patternsRes.error || optionsRes.error) {
    return {
      source: 'static-fallback',
      products: CATALOG_ARCHETYPES,
      patterns: PATTERN_PRESETS,
      colors: JERSEY_SWATCHES,
      collars: COLLAR_VARIANTS,
      sleeves: SLEEVE_VARIANTS,
    };
  }

  const products =
    productsRes.data && productsRes.data.length > 0
      ? productsRes.data.map((p) => {
          const fallback = CATALOG_ARCHETYPES.find((c) => c.slug === p.slug) || CATALOG_ARCHETYPES[0];
          return {
            ...fallback,
            ...p,
            presetConfig: p.metadata_json?.presetConfig || fallback.presetConfig,
            highlights: p.metadata_json?.highlights || fallback.highlights,
          };
        })
      : CATALOG_ARCHETYPES;

  const patterns =
    patternsRes.data && patternsRes.data.length > 0
      ? patternsRes.data.map((pat) => ({
          id: pat.option_key,
          label: pat.name,
          description: pat.config_json?.description || '',
          thumbnailUrl: pat.thumbnail_url,
          textureUrl: pat.texture_url,
          supportedPanels: pat.supported_panels,
        }))
      : PATTERN_PRESETS;

  const options = optionsRes.data || [];
  const colors = options
    .filter((o) => o.category === 'color' && o.config_json?.hex)
    .map((o) => ({ id: o.option_key, label: o.label, hex: o.config_json.hex }));
  const collars = options
    .filter((o) => o.category === 'collar')
    .map((o) => ({ id: o.option_key, label: o.label }));
  const sleeves = options
    .filter((o) => o.category === 'sleeve')
    .map((o) => ({ id: o.option_key, label: o.label }));

  return {
    source: 'supabase',
    products,
    patterns,
    colors: colors.length > 0 ? colors : JERSEY_SWATCHES,
    collars: collars.length > 0 ? collars : COLLAR_VARIANTS,
    sleeves: sleeves.length > 0 ? sleeves : SLEEVE_VARIANTS,
  };
}
