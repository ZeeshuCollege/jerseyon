import { describe, expect, it } from 'vitest';
import {
  createImmutableSnapshot,
  DESIGN_SCHEMA_VERSION,
  hydrateDesignState,
  serializeDesignConfig,
} from './designConfig';

describe('designConfig serialization', () => {
  it('serializes and hydrates design state with schemaVersion and clamped UV bounds', () => {
    const serialized = serializeDesignConfig({
      productId: 'match-pro-v1',
      sleeveVariant: 'long-sleeve',
      collarVariant: 'polo',
      body: '#FFFFFF',
      sleeves: '#10131A',
      collar: '#0047FF',
      cuffs: '#0047FF',
      patternId: 'diagonal-sash',
      patternColor: '#0047FF',
      playerName: 'adewale',
      playerNumber: '10',
      sponsorText: 'apex',
      logos: [
        {
          id: 'l1',
          assetUrl: 'https://res.cloudinary.com/demo/image/upload/logo.png',
          panel: 'front',
          x: 5, // out of bounds -> should clamp
          y: -1, // out of bounds -> should clamp
          scale: 0.2,
          rotation: 15,
        },
      ],
    });

    expect(serialized.schemaVersion).toBe(DESIGN_SCHEMA_VERSION);
    expect(serialized.modelVariant).toBe('long-sleeve');
    expect(serialized.logos[0].x).toBe(0.88);
    expect(serialized.logos[0].y).toBe(0.12);

    const hydrated = hydrateDesignState(serialized);
    expect(hydrated.playerName).toBe('ADEWALE');
    expect(hydrated.sponsorText).toBe('APEX');
    expect(hydrated.logos).toHaveLength(1);
  });

  it('creates an immutable snapshot decoupled from subsequent edits', () => {
    const original = serializeDesignConfig({
      body: '#FFFFFF',
      playerName: 'SILVA',
      playerNumber: '07',
    });
    const snapshot = createImmutableSnapshot(original);
    original.colors.body = '#10131A';
    expect(snapshot.colors.body).toBe('#FFFFFF');
  });
});
