import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowArcLeft,
  ArrowArcRight,
  ArrowRight,
  ArrowsClockwise,
  CheckCircle,
  Code,
  FloppyDisk,
  LockKey,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import { CATALOG_ARCHETYPES } from '../data/catalogData';
import { useCatalogData } from '../hooks/useCatalogData';
import { JerseyModelSnapshot } from '../components/three/JerseyModelSnapshot';
import {
  hydrateDesignState,
  loadLocalDesignByRef,
  saveDesignConfig,
  serializeDesignConfig,
} from '../lib/designConfig';
import { uploadLogoAsset } from '../lib/cloudinaryUpload';
import { canExportProduction, REQUIRED_TEMPLATE_MISSING_MESSAGE } from '../services/printExportService';

const LazyStudioCanvas = lazy(() =>
  import('../components/three/JerseyScrollCanvas').then((m) => ({
    default: m.JerseyScrollCanvas,
  }))
);

const DEFAULT_DESIGN = {
  schemaVersion: 1,
  productId: 'proflex-jersey',
  sleeveVariant: 'short-sleeve',
  collarVariant: 'v-neck',
  body: '#111111',
  sleeves: '#111111',
  collar: '#FFFFFF',
  cuffs: '#111111',
  patternId: 'diagonal-sash',
  patternColor: '#FFFFFF',
  logos: [],
  playerName: 'JERSEYON',
  playerNumber: '10',
  sponsorText: '',
  textFont: 'Barlow Condensed',
  textColor: 'auto',
};

const VIEW_PRESETS = {
  front: { rotY: 0, rotX: 0.04, zoom: 1.04, posX: 0 },
  back: { rotY: Math.PI, rotX: 0.04, zoom: 1.04, posX: 0 },
  left: { rotY: Math.PI / 2, rotX: 0.04, zoom: 1.04, posX: 0 },
  right: { rotY: -Math.PI / 2, rotX: 0.04, zoom: 1.04, posX: 0 },
};

const FONT_CHOICES = ['Barlow Condensed', 'Plus Jakarta Sans', 'JetBrains Mono'];
const TEXT_COLOR_CHOICES = [
  { id: 'auto', label: 'Auto Contrast', hex: 'auto' },
  { id: '#FFFFFF', label: 'White', hex: '#FFFFFF' },
  { id: '#111111', label: 'Black', hex: '#111111' },
  { id: '#1D4ED8', label: 'Royal Blue', hex: '#1D4ED8' },
  { id: '#EAB308', label: 'Solar Gold', hex: '#EAB308' },
];

function PatternThumbnail({ patternId }) {
  return (
    <svg viewBox="0 0 60 60" className="w-full h-full" aria-hidden="true">
      <rect width="60" height="60" rx="6" fill="#18191D" />
      {patternId === 'diagonal-sash' && (
        <>
          <polygon points="36,0 54,0 16,60 0,60" fill="#E5E7EB" />
          <polygon points="52,24 60,16 32,60 24,60" fill="#9CA3AF" />
        </>
      )}
      {patternId === 'vertical-stripes' && (
        <>
          <rect x="8" y="0" width="7" height="60" fill="#E5E7EB" />
          <rect x="26" y="0" width="7" height="60" fill="#E5E7EB" />
          <rect x="44" y="0" width="7" height="60" fill="#E5E7EB" />
        </>
      )}
      {patternId === 'chevron-band' && (
        <polygon points="0,16 30,30 60,16 60,26 30,40 0,26" fill="#E5E7EB" />
      )}
      {patternId === 'half-split' && (
        <rect x="30" y="0" width="30" height="60" fill="#D1D5DB" />
      )}
      {(patternId === 'geometric-shards' || patternId === 'kinetic-shards') && (
        <>
          <polygon points="0,6 40,26 0,36" fill="#E5E7EB" />
          <polygon points="60,28 20,48 60,58" fill="#9CA3AF" />
        </>
      )}
      {patternId === 'hoops' && (
        <>
          <rect x="0" y="10" width="60" height="8" fill="#E5E7EB" />
          <rect x="0" y="28" width="60" height="8" fill="#E5E7EB" />
          <rect x="0" y="46" width="60" height="8" fill="#E5E7EB" />
        </>
      )}
      {patternId === 'camo-grid' && (
        <>
          <rect x="6" y="6" width="16" height="16" fill="#4B5563" />
          <rect x="34" y="10" width="16" height="16" fill="#9CA3AF" />
          <rect x="14" y="34" width="18" height="18" fill="#6B7280" />
          <rect x="38" y="38" width="14" height="14" fill="#D1D5DB" />
        </>
      )}
    </svg>
  );
}

function CollarPreviewSvg({ collarId }) {
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9" aria-hidden="true">
      <path d="M8 10 H22 L32 22 L42 10 H56 L60 44 H4 Z" fill="#F4F5F7" stroke="#D1D5DB" strokeWidth="1.5" />
      {collarId === 'crew' && (
        <path d="M22 10 Q32 20 42 10" fill="none" stroke="#111111" strokeWidth="3.5" />
      )}
      {collarId === 'v-neck' && (
        <path d="M22 10 L32 24 L42 10" fill="none" stroke="#111111" strokeWidth="3.5" />
      )}
      {collarId === 'polo' && (
        <>
          <polygon points="21,8 32,20 26,22 16,14" fill="#111111" />
          <polygon points="43,8 32,20 38,22 48,14" fill="#111111" />
        </>
      )}
    </svg>
  );
}

function resolveInitialDesign(templateSlug, designRef) {
  if (designRef) {
    const saved = loadLocalDesignByRef(designRef);
    const hydrated = saved?.configJson ? hydrateDesignState(saved.configJson) : null;
    if (hydrated) return hydrated;
  }

  const matched = CATALOG_ARCHETYPES.find((item) => item.slug === templateSlug);
  if (!matched) return DEFAULT_DESIGN;
  return {
    ...DEFAULT_DESIGN,
    productId: matched.slug,
    sleeveVariant: matched.sleeves === 'Long Sleeve' ? 'long-sleeve' : 'short-sleeve',
    collarVariant:
      matched.collar === 'Crew Neck'
        ? 'crew'
        : matched.collar === 'Polo Collar'
          ? 'polo'
          : 'v-neck',
    ...matched.presetConfig,
  };
}

export function CustomizePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTemplate = searchParams.get('template');
  const initialDesignRef = searchParams.get('design');
  const { products, patterns, colors, collars, sleeves } = useCatalogData();

  const [design, setDesign] = useState(() =>
    resolveInitialDesign(initialTemplate, initialDesignRef)
  );
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [activeTab, setActiveTab] = useState('design');
  const [cameraView, setCameraView] = useState('front');
  const [showJson, setShowJson] = useState(false);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [savingDesign, setSavingDesign] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);

  const controlsRef = useRef(null);
  const canvasDomRef = useRef(null);

  const commitDesign = (updater) => {
    setDesign((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setPast((history) => [...history.slice(-19), prev]);
      setFuture([]);
      return next;
    });
  };

  const updateField = (field, value) => {
    commitDesign((prev) => ({ ...prev, [field]: value }));
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [design, ...f]);
    setDesign(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, design]);
    setDesign(next);
  };

  const handleResetAll = () => {
    commitDesign(resolveInitialDesign(initialTemplate, null));
    setCameraView('front');
    if (controlsRef.current) controlsRef.current.reset();
  };

  const handleViewPreset = (viewKey) => {
    setCameraView(viewKey);
    if (controlsRef.current) controlsRef.current.reset();
  };

  const handleLogoFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setLogoError('');
    setUploadingLogo(true);
    try {
      const uploaded = await uploadLogoAsset(file);
      const newLogo = {
        id: `logo_${Date.now().toString(36)}`,
        assetUrl: uploaded.assetUrl,
        publicId: uploaded.publicId,
        localPreviewOnly: uploaded.localPreviewOnly,
        panel: cameraView === 'back' ? 'back' : 'front',
        x: 0.65,
        y: 0.25,
        scale: 0.14,
        rotation: 0,
      };
      commitDesign((prev) => ({
        ...prev,
        logos: [...prev.logos, newLogo],
      }));
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const updateLogoField = (logoId, field, value) => {
    commitDesign((prev) => ({
      ...prev,
      logos: prev.logos.map((l) => (l.id === logoId ? { ...l, [field]: value } : l)),
    }));
  };

  const removeLogo = (logoId) => {
    commitDesign((prev) => ({
      ...prev,
      logos: prev.logos.filter((l) => l.id !== logoId),
    }));
  };

  const activeProduct = useMemo(
    () => products.find((p) => p.slug === design.productId) || products[0] || CATALOG_ARCHETYPES[0],
    [products, design.productId]
  );

  const handleSaveDesign = async () => {
    setSavingDesign(true);
    try {
      let previewFrontUrl = null;
      if (canvasDomRef.current) {
        try {
          previewFrontUrl = canvasDomRef.current.toDataURL('image/png');
        } catch {
          previewFrontUrl = null;
        }
      }

      const record = await saveDesignConfig({
        designState: design,
        productUuid: activeProduct?.id && activeProduct.id !== activeProduct.slug ? activeProduct.id : null,
        previewFrontUrl,
      });
      setSavedRecord(record);
      return record;
    } finally {
      setSavingDesign(false);
    }
  };

  const handleProceedToOrder = async () => {
    const rec = savedRecord || (await handleSaveDesign());
    if (rec?.publicRef) {
      navigate(`/order?design=${rec.publicRef}&template=${design.productId}`);
    } else {
      navigate(`/order?template=${design.productId}`);
    }
  };

  const serializedConfig = useMemo(() => serializeDesignConfig(design), [design]);
  const productionExportAllowed = canExportProduction(null);

  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-6 lg:py-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANEL: 5-Tab Configurator matching JERSEYON UI */}
          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 space-y-5">
            {/* 5 Tabs: Design, Color, Collar, Sleeves, Details */}
            <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#F3F4F6]">
              {[
                { id: 'design', label: 'Design' },
                { id: 'color', label: 'Color' },
                { id: 'collar', label: 'Collar' },
                { id: 'sleeves', label: 'Sleeves' },
                { id: 'details', label: 'Details' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F4F5F7] text-[#4B5563] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: DESIGN (Patterns grid + Colors row + Collar Style cards) */}
            {activeTab === 'design' && (
              <div className="space-y-5">
                <div>
                  <span className="block text-xs font-bold text-[#111111] mb-2.5">
                    Patterns
                  </span>
                  <div className="grid grid-cols-4 gap-2.5">
                    {patterns.slice(0, 8).map((pat) => {
                      const active = design.patternId === pat.id;
                      return (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() => updateField('patternId', pat.id)}
                          title={pat.label}
                          aria-label={pat.label}
                          className={`aspect-square rounded-lg overflow-hidden p-0.5 cursor-pointer transition-all ${
                            active
                              ? 'ring-2 ring-[#2563EB] bg-[#2563EB]/10'
                              : 'border border-[#E5E7EB] hover:border-[#111111]'
                          }`}
                        >
                          <PatternThumbnail patternId={pat.id} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#111111] mb-2.5">
                    Colors
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {colors.map((swatch) => {
                      const active = design.body === swatch.hex;
                      return (
                        <button
                          key={`design-${swatch.id}`}
                          type="button"
                          onClick={() => updateField('body', swatch.hex)}
                          title={swatch.label}
                          aria-label={`Body color ${swatch.label}`}
                          className={`w-7 h-7 rounded-full border cursor-pointer transition-transform active:scale-95 ${
                            active
                              ? 'ring-2 ring-[#111111] ring-offset-2 border-[#111111]'
                              : 'border-[#D1D5DB]'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#111111] mb-2.5">
                    Collar Style
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {collars.map((c) => {
                      const active = design.collarVariant === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => updateField('collarVariant', c.id)}
                          className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#111111] bg-[#F4F5F7]'
                              : 'border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#9CA3AF]'
                          }`}
                        >
                          <CollarPreviewSvg collarId={c.id} />
                          <span className="text-[11px] font-medium text-[#111111]">
                            {c.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COLOR (Body, Sleeves, Collar, Cuffs, Pattern Accent) */}
            {activeTab === 'color' && (
              <div className="space-y-4">
                {[
                  { key: 'body', label: 'Body Color' },
                  { key: 'sleeves', label: 'Sleeves' },
                  { key: 'collar', label: 'Collar & Trim' },
                  { key: 'cuffs', label: 'Cuffs' },
                  { key: 'patternColor', label: 'Pattern Accent' },
                ].map((zone) => (
                  <div key={zone.key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[#111111]">{zone.label}</span>
                      <span className="font-mono text-[11px] text-[#6B7280]">
                        {design[zone.key]}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {colors.map((swatch) => (
                        <button
                          key={`${zone.key}-${swatch.id}`}
                          type="button"
                          onClick={() => updateField(zone.key, swatch.hex)}
                          title={swatch.label}
                          aria-label={`${zone.label} ${swatch.label}`}
                          className={`w-7 h-7 rounded-full border cursor-pointer ${
                            design[zone.key] === swatch.hex
                              ? 'ring-2 ring-[#111111] ring-offset-2 border-[#111111]'
                              : 'border-[#D1D5DB]'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: COLLAR & BASE CUT */}
            {activeTab === 'collar' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-2">
                    Base Jersey Cut
                  </label>
                  <select
                    aria-label="Base Model"
                    value={design.productId}
                    onChange={(e) => updateField('productId', e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-medium bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                  >
                    {products.map((kit) => (
                      <option key={kit.slug} value={kit.slug}>
                        {kit.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#111111] mb-2">
                    Collar Style
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {collars.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updateField('collarVariant', c.id)}
                        className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer ${
                          design.collarVariant === c.id
                            ? 'border-[#111111] bg-[#F4F5F7]'
                            : 'border-[#E5E7EB] bg-[#FFFFFF]'
                        }`}
                      >
                        <CollarPreviewSvg collarId={c.id} />
                        <span className="text-[11px] font-semibold">{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: SLEEVES */}
            {activeTab === 'sleeves' && (
              <div className="space-y-4">
                <span className="block text-xs font-bold text-[#111111]">Sleeve Length</span>
                <div className="grid grid-cols-2 gap-3">
                  {sleeves.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('sleeveVariant', item.id)}
                      className={`p-4 text-left rounded-xl border cursor-pointer transition-colors ${
                        design.sleeveVariant === item.id
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#F4F5F7] text-[#111111] border-[#E5E7EB]'
                      }`}
                    >
                      <span className="block text-sm font-bold">{item.label}</span>
                      <span className="block text-[11px] opacity-75 mt-0.5">
                        {item.id === 'long-sleeve' ? 'Full cuff coverage' : 'Standard match cut'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: DETAILS (Logos + Player Name & Number + Sponsor) */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                <label className="flex items-center justify-center gap-2 w-full px-4 py-2.5 border border-dashed border-[#D1D5DB] bg-[#F4F5F7] hover:bg-[#EAECEF] rounded-lg text-xs font-semibold text-[#111111] cursor-pointer">
                  <UploadSimple size={15} weight="bold" />
                  {uploadingLogo ? 'Uploading...' : 'Upload Crest / Logo (PNG, JPG, WebP)'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoFileChange}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>

                {logoError && <p className="text-xs font-medium text-[#DC2626]">{logoError}</p>}

                {design.logos.length > 0 && (
                  <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                    {design.logos.map((logo, idx) => (
                      <div
                        key={logo.id}
                        className="p-3 bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">
                            Logo #{idx + 1} ({logo.panel})
                          </span>
                          <div className="flex items-center gap-2">
                            <select
                              aria-label="Logo panel"
                              value={logo.panel}
                              onChange={(e) => {
                                updateLogoField(logo.id, 'panel', e.target.value);
                                setCameraView(e.target.value);
                              }}
                              className="px-2 py-1 text-xs bg-[#FFFFFF] border border-[#E5E7EB] rounded"
                            >
                              <option value="front">Front</option>
                              <option value="back">Back</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeLogo(logo.id)}
                              aria-label="Remove logo"
                              className="p-1 text-[#DC2626] cursor-pointer"
                            >
                              <Trash size={14} weight="bold" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-[#4B5563]">
                          <label>
                            X ({logo.x})
                            <input
                              type="range"
                              min="0.15"
                              max="0.85"
                              step="0.02"
                              value={logo.x}
                              onChange={(e) =>
                                updateLogoField(logo.id, 'x', Number(e.target.value))
                              }
                              className="w-full accent-[#111111]"
                            />
                          </label>
                          <label>
                            Y ({logo.y})
                            <input
                              type="range"
                              min="0.15"
                              max="0.82"
                              step="0.02"
                              value={logo.y}
                              onChange={(e) =>
                                updateLogoField(logo.id, 'y', Number(e.target.value))
                              }
                              className="w-full accent-[#111111]"
                            />
                          </label>
                          <label>
                            Scale ({logo.scale})
                            <input
                              type="range"
                              min="0.08"
                              max="0.38"
                              step="0.02"
                              value={logo.scale}
                              onChange={(e) =>
                                updateLogoField(logo.id, 'scale', Number(e.target.value))
                              }
                              className="w-full accent-[#111111]"
                            />
                          </label>
                          <label>
                            Rotate ({logo.rotation}°)
                            <input
                              type="range"
                              min="-180"
                              max="180"
                              step="5"
                              value={logo.rotation}
                              onChange={(e) =>
                                updateLogoField(logo.id, 'rotation', Number(e.target.value))
                              }
                              className="w-full accent-[#111111]"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label
                      htmlFor="player-name"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Player Name (Back)
                    </label>
                    <input
                      id="player-name"
                      type="text"
                      maxLength={14}
                      value={design.playerName}
                      onChange={(e) => {
                        updateField('playerName', e.target.value.toUpperCase());
                        setCameraView('back');
                      }}
                      className="w-full px-3 py-2 text-sm font-semibold uppercase bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="player-number"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Number
                    </label>
                    <input
                      id="player-number"
                      type="text"
                      maxLength={3}
                      value={design.playerNumber}
                      onChange={(e) => {
                        updateField('playerNumber', e.target.value.replace(/[^0-9A-Za-z]/g, ''));
                        setCameraView('back');
                      }}
                      className="w-full px-3 py-2 text-sm font-bold text-center bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sponsor-text"
                    className="block text-xs font-medium text-[#4B5563] mb-1"
                  >
                    Front Sponsor Text (Optional)
                  </label>
                  <input
                    id="sponsor-text"
                    type="text"
                    maxLength={18}
                    value={design.sponsorText}
                    placeholder="e.g. APEX FC"
                    onChange={(e) => {
                      updateField('sponsorText', e.target.value.toUpperCase());
                      setCameraView('front');
                    }}
                    className="w-full px-3 py-2 text-sm font-semibold uppercase bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="text-font"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Font
                    </label>
                    <select
                      id="text-font"
                      value={design.textFont}
                      onChange={(e) => updateField('textFont', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                    >
                      {FONT_CHOICES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="text-color"
                      className="block text-xs font-medium text-[#4B5563] mb-1"
                    >
                      Text Color
                    </label>
                    <select
                      id="text-color"
                      value={design.textColor}
                      onChange={(e) => updateField('textColor', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg"
                    >
                      {TEXT_COLOR_CHOICES.map((c) => (
                        <option key={c.id} value={c.hex}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Action Bar matching JERSEYON UI */}
            <div className="pt-4 border-t border-[#F3F4F6] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleProceedToOrder}
                  disabled={savingDesign}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                >
                  Order Sizes
                  <ArrowRight size={14} weight="bold" />
                </button>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FFFFFF] hover:bg-[#F4F5F7] border border-[#D1D5DB] text-[#111111] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSaveDesign}
                  disabled={savingDesign}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111111] cursor-pointer"
                >
                  <FloppyDisk size={14} weight="bold" />
                  {savingDesign ? 'Saving...' : 'Save Design Reference'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowJson((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280] hover:text-[#111111] cursor-pointer"
                >
                  <Code size={13} weight="bold" />
                  JSON
                </button>
              </div>

              {savedRecord && (
                <div className="p-3 bg-[#F4F5F7] border border-[#E5E7EB] rounded-lg flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={15} weight="bold" className="text-[#111111] shrink-0" />
                    <span className="text-xs text-[#111111]">
                      Saved: <strong>{savedRecord.publicRef}</strong>
                    </span>
                  </div>
                  <Link
                    to={`/order?design=${savedRecord.publicRef}&template=${design.productId}`}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Continue →
                  </Link>
                </div>
              )}
            </div>

            {showJson && (
              <pre className="p-4 bg-[#111111] text-[#E5E7EB] font-mono text-[11px] rounded-lg overflow-x-auto max-h-52">
                {JSON.stringify(serializedConfig, null, 2)}
              </pre>
            )}
          </div>

          {/* RIGHT PANEL: Large 3D Studio Viewport with Front/Back side thumbnails */}
          <div className="lg:col-span-7 bg-[#F4F5F7] border border-[#E5E7EB] rounded-2xl overflow-hidden relative">
            {/* Top-left subtle undo/redo controls */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={past.length === 0}
                aria-label="Undo"
                className="p-2 bg-[#FFFFFF]/90 border border-[#E5E7EB] rounded-lg disabled:opacity-40 text-[#111111] cursor-pointer"
              >
                <ArrowArcLeft size={14} weight="bold" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={future.length === 0}
                aria-label="Redo"
                className="p-2 bg-[#FFFFFF]/90 border border-[#E5E7EB] rounded-lg disabled:opacity-40 text-[#111111] cursor-pointer"
              >
                <ArrowArcRight size={14} weight="bold" />
              </button>
            </div>

            {/* Top-right Front / Back stacked thumbnail buttons matching JERSEYON UI */}
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
              {['front', 'back'].map((side) => {
                const isActive = cameraView === side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => handleViewPreset(side)}
                    className={`w-14 py-1.5 px-1 bg-[#FFFFFF] rounded-lg border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      isActive
                        ? 'border-[#2563EB] ring-1 ring-[#2563EB]'
                        : 'border-[#E5E7EB] hover:border-[#111111]'
                    }`}
                  >
                    <div className="w-10 h-10">
                      <JerseyModelSnapshot
                        kitConfig={{
                          ...design,
                          modelGlbUrl: activeProduct?.model_glb_url,
                        }}
                        rotY={side === 'back' ? Math.PI : 0}
                        rotX={0.04}
                        alt={`${side} view`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-[10px] font-semibold capitalize text-[#111111]">
                      {side}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="h-[460px] sm:h-[540px] w-full bg-[#F4F5F7]">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#6B7280]">
                    Loading 3D Studio...
                  </div>
                }
              >
                <LazyStudioCanvas
                  kitConfig={{
                    ...design,
                    modelGlbUrl: activeProduct?.model_glb_url || null,
                  }}
                  cameraTarget={VIEW_PRESETS[cameraView]}
                  interactive
                  controlsRef={controlsRef}
                  onCanvasReady={(dom) => {
                    canvasDomRef.current = dom;
                  }}
                  backgroundHex="#F4F5F7"
                />
              </Suspense>
            </div>

            {/* Bottom centered hint + print export guard */}
            <div className="px-4 py-3 bg-[#FFFFFF] border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
              <span className="inline-flex items-center gap-1.5 mx-auto sm:mx-0">
                <ArrowsClockwise size={14} weight="bold" />
                Drag to rotate · Scroll to zoom
              </span>
              <button
                type="button"
                disabled={!productionExportAllowed}
                title={REQUIRED_TEMPLATE_MISSING_MESSAGE}
                className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7280] opacity-75 cursor-not-allowed mx-auto sm:mx-0"
              >
                <LockKey size={12} weight="bold" />
                {REQUIRED_TEMPLATE_MISSING_MESSAGE}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
