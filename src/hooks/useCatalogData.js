import { useEffect, useState } from 'react';
import {
  CATALOG_ARCHETYPES,
  COLLAR_VARIANTS,
  JERSEY_SWATCHES,
  PATTERN_PRESETS,
  SLEEVE_VARIANTS,
} from '../data/catalogData';
import { fetchActiveCatalog, isSupabaseConfigured } from '../lib/supabaseClient';

const INITIAL_STATE = {
  loading: isSupabaseConfigured(),
  source: 'static',
  products: CATALOG_ARCHETYPES,
  patterns: PATTERN_PRESETS,
  colors: JERSEY_SWATCHES,
  collars: COLLAR_VARIANTS,
  sleeves: SLEEVE_VARIANTS,
};

export function useCatalogData() {
  const [catalog, setCatalog] = useState(INITIAL_STATE);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let mounted = true;
    fetchActiveCatalog().then((data) => {
      if (mounted) {
        setCatalog({ loading: false, ...data });
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return catalog;
}
