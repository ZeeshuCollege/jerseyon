import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowArcLeft,
  ArrowArcRight,
  ArrowCounterClockwise,
  ArrowUpRight,
  CheckCircle,
  Code,
  FloppyDisk,
  LockKey,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import { CATALOG_ARCHETYPES } from '../data/catalogData';
import { useCatalogData } from '../hooks/useCatalogData';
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
  productId: 'match-pro-v1',
  sleeveVariant: 'short-sleeve',
  collarVariant: 'v-neck',
  body: '#F4F4F0',
  sleeves: '#111827',
  collar: '#0F5246',
  cuffs: '#0F5246',
  patternId: 'diagonal-sash',
  patternColor: '#0F5246',
  logos: [],
  playerName: 'JERSEYON',
  playerNumber: '10',
  sponsorText: '',
  textFont: 'Barlow Condensed',
  textColor: 'auto',
};

const VIEW_PRESETS = {
  front: { rotY: 0, rotX: 0.04, zoom: 1.0, posX: 0 },
  back: { rotY: Math.PI, rotX: 0.04, zoom: 1.0, posX: 0 },
  left: { rotY: Math.PI / 2, rotX: 0.04, zoom: 1.0, posX: 0 },
  right: { rotY: -Math.PI / 2, rotX: 0.04, zoom: 1.0, posX: 0 },
};

const FONT_CHOICES = ['Barlow Condensed', 'Plus Jakarta Sans', 'JetBrains Mono'];
const TEXT_COLOR_CHOICES = [
  { id: 'auto', label: 'Auto Contrast', hex: 'auto' },
  { id: '#FFFFFF', label: 'White', hex: '#FFFFFF' },
  { id: '#111827', label: 'Charcoal', hex: '#111827' },
  { id: '#0F5246', label: 'Racing Green', hex: '#0F5246' },
  { id: '#D97706', label: 'Gold Amber', hex: '#D97706' },
];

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
        : matched.collar === 'Structured Collar'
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
  const [activeTab, setActiveTab] = useState('colors');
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

  const handleResetSection = () => {
    if (activeTab === 'colors') {
      commitDesign((prev) => ({
        ...prev,
        body: DEFAULT_DESIGN.body,
        sleeves: DEFAULT_DESIGN.sleeves,
        collar: DEFAULT_DESIGN.collar,
        cuffs: DEFAULT_DESIGN.cuffs,
      }));
    } else if (activeTab === 'pattern') {
      commitDesign((prev) => ({
        ...prev,
        patternId: 'solid',
        patternColor: DEFAULT_DESIGN.patternColor,
      }));
    } else if (activeTab === 'logos') {
      commitDesign((prev) => ({ ...prev, logos: [] }));
    } else if (activeTab === 'text') {
      commitDesign((prev) => ({
        ...prev,
        playerName: DEFAULT_DESIGN.playerName,
        playerNumber: DEFAULT_DESIGN.playerNumber,
        sponsorText: '',
        textFont: 'Barlow Condensed',
        textColor: 'auto',
      }));
    }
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
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-6 lg:py-8">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Clean Light 3D Studio Stage */}
          <div className="lg:col-span-7 bg-[#F3F4F6] border border-[#E5E7EB] rounded-[6px] overflow-hidden">
            <div className="px-4 py-3 bg-[#FFFFFF] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {Object.keys(VIEW_PRESETS).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleViewPreset(key)}
                    className={`px-3 py-1.5 text-xs font-medium capitalize rounded-[4px] cursor-pointer transition-colors ${
                      cameraView === key
                        ? 'bg-[#0F5246] text-white'
                        : 'bg-[#F3F4F6] text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={past.length === 0}
                  aria-label="Undo"
                  className="p-2 bg-[#F3F4F6] hover:bg-[#E5E7EB] disabled:opacity-40 text-[#111827] rounded-[4px] cursor-pointer"
                >
                  <ArrowArcLeft size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={future.length === 0}
                  aria-label="Redo"
                  className="p-2 bg-[#F3F4F6] hover:bg-[#E5E7EB] disabled:opacity-40 text-[#111827] rounded-[4px] cursor-pointer"
                >
                  <ArrowArcRight size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111827] text-xs font-medium rounded-[4px] cursor-pointer"
                >
                  <ArrowCounterClockwise size={14} weight="bold" />
                  Reset
                </button>
              </div>
            </div>

            <div className="h-[420px] sm:h-[520px] w-full bg-[#F3F4F6]">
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
                  backgroundHex="#F3F4F6"
                />
              </Suspense>
            </div>

            <div className="px-4 py-3 bg-[#FFFFFF] border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
              <span>Drag to rotate · Scroll to zoom</span>
              <button
                type="button"
                disabled={!productionExportAllowed}
                title={REQUIRED_TEMPLATE_MISSING_MESSAGE}
                className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7280] opacity-75 cursor-not-allowed"
              >
                <LockKey size={12} weight="bold" />
                Print export: {REQUIRED_TEMPLATE_MISSING_MESSAGE}
              </button>
            </div>
          </div>

          {/* Right: Clean Studio Controls */}
          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F5246] block">
                  3D Studio
                </span>
                <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#111827]">
                  Customize Kit
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetSection}
                  className="px-2.5 py-1.5 border border-[#E5E7EB] rounded-[4px] text-[11px] font-medium text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  Reset Tab
                </button>
                <button
                  type="button"
                  onClick={() => setShowJson((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E5E7EB] rounded-[4px] text-[11px] font-medium text-[#111827] hover:border-[#111827] cursor-pointer"
                >
                  <Code size={13} weight="bold" />
                  JSON
                </button>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="grid grid-cols-4 gap-1 bg-[#F3F4F6] p-1 rounded-[4px]">
              {[
                { id: 'colors', label: 'Colors' },
                { id: 'pattern', label: 'Pattern' },
                { id: 'logos', label: 'Logos' },
                { id: 'text', label: 'Text' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 text-xs font-semibold rounded-[3px] cursor-pointer transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#FFFFFF] text-[#111827] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: Cut & Colors */}
            {activeTab === 'colors' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                      Base Cut
                    </label>
                    <select
                      aria-label="Base Model"
                      value={design.productId}
                      onChange={(e) => updateField('productId', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
                    >
                      {products.map((kit) => (
                        <option key={kit.slug} value={kit.slug}>
                          {kit.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                      Collar
                    </label>
                    <select
                      aria-label="Collar Style"
                      value={design.collarVariant}
                      onChange={(e) => updateField('collarVariant', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
                    >
                      {collars.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                    Sleeves
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {sleeves.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('sleeveVariant', item.id)}
                        className={`px-3 py-2 text-xs font-medium rounded-[4px] border cursor-pointer ${
                          design.sleeveVariant === item.id
                            ? 'bg-[#111827] text-white border-[#111827]'
                            : 'bg-[#FAFAFA] text-[#374151] border-[#E5E7EB]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {[
                  { key: 'body', label: 'Body' },
                  { key: 'sleeves', label: 'Sleeves' },
                  { key: 'collar', label: 'Collar & Trim' },
                  { key: 'cuffs', label: 'Cuffs' },
                ].map((zone) => (
                  <div key={zone.key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-[#4B5563]">{zone.label}</span>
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
                          className={`w-7 h-7 rounded-[4px] border cursor-pointer ${
                            design[zone.key] === swatch.hex
                              ? 'ring-2 ring-[#0F5246] ring-offset-1 border-[#111827]'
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

            {/* TAB 2: Pattern */}
            {activeTab === 'pattern' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {patterns.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => updateField('patternId', pat.id)}
                      className={`p-3 text-left rounded-[4px] border cursor-pointer transition-colors ${
                        design.patternId === pat.id
                          ? 'bg-[#0F5246] text-white border-[#0F5246]'
                          : 'bg-[#FAFAFA] text-[#111827] border-[#E5E7EB] hover:border-[#111827]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{pat.label}</span>
                    </button>
                  ))}
                </div>

                {design.patternId !== 'solid' && (
                  <div>
                    <span className="block text-xs font-medium text-[#4B5563] mb-2">
                      Pattern Color
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {colors.map((swatch) => (
                        <button
                          key={`pat-${swatch.id}`}
                          type="button"
                          onClick={() => updateField('patternColor', swatch.hex)}
                          aria-label={`Pattern color ${swatch.label}`}
                          className={`w-7 h-7 rounded-[4px] border cursor-pointer ${
                            design.patternColor === swatch.hex
                              ? 'ring-2 ring-[#0F5246] ring-offset-1 border-[#111827]'
                              : 'border-[#D1D5DB]'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Logos */}
            {activeTab === 'logos' && (
              <div className="space-y-4">
                <label className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-dashed border-[#D1D5DB] bg-[#FAFAFA] hover:bg-[#F3F4F6] rounded-[4px] text-xs font-semibold text-[#111827] cursor-pointer">
                  <UploadSimple size={16} weight="bold" className="text-[#0F5246]" />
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

                {design.logos.length === 0 ? (
                  <p className="text-xs text-[#6B7280] bg-[#FAFAFA] p-4 rounded-[4px] border border-[#E5E7EB]">
                    Upload a PNG, JPG, or WebP crest (max 5 MB) to position and scale it on the
                    front or back panel.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                    {design.logos.map((logo, idx) => (
                      <div
                        key={logo.id}
                        className="p-3 bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#111827]">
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
                              className="px-2 py-1 text-xs bg-[#FFFFFF] border border-[#E5E7EB] rounded-[3px]"
                            >
                              <option value="front">Front</option>
                              <option value="back">Back</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeLogo(logo.id)}
                              aria-label="Remove logo"
                              className="p-1 text-[#DC2626] hover:bg-[#FFFFFF] rounded-[3px] cursor-pointer"
                            >
                              <Trash size={14} weight="bold" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-[#4B5563]">
                          <label className="block">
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
                              className="w-full accent-[#0F5246]"
                            />
                          </label>
                          <label className="block">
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
                              className="w-full accent-[#0F5246]"
                            />
                          </label>
                          <label className="block">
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
                              className="w-full accent-[#0F5246]"
                            />
                          </label>
                          <label className="block">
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
                              className="w-full accent-[#0F5246]"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Text */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label
                      htmlFor="player-name"
                      className="block text-xs font-medium text-[#4B5563] mb-1.5"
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
                      className="w-full px-3 py-2 text-sm font-semibold uppercase bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="player-number"
                      className="block text-xs font-medium text-[#4B5563] mb-1.5"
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
                      className="w-full px-3 py-2 text-sm font-bold text-center bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sponsor-text"
                    className="block text-xs font-medium text-[#4B5563] mb-1.5"
                  >
                    Front Text / Sponsor (Optional)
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
                    className="w-full px-3 py-2 text-sm font-semibold uppercase bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="text-font"
                      className="block text-xs font-medium text-[#4B5563] mb-1.5"
                    >
                      Font
                    </label>
                    <select
                      id="text-font"
                      value={design.textFont}
                      onChange={(e) => updateField('textFont', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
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
                      className="block text-xs font-medium text-[#4B5563] mb-1.5"
                    >
                      Text Color
                    </label>
                    <select
                      id="text-color"
                      value={design.textColor}
                      onChange={(e) => updateField('textColor', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-medium bg-[#FAFAFA] border border-[#E5E7EB] rounded-[4px]"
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

            {/* Save & Order Actions */}
            <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveDesign}
                  disabled={savingDesign}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] cursor-pointer"
                >
                  <FloppyDisk size={15} weight="bold" />
                  {savingDesign ? 'Saving...' : 'Save Design'}
                </button>

                <button
                  type="button"
                  onClick={handleProceedToOrder}
                  disabled={savingDesign}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] cursor-pointer disabled:opacity-60"
                >
                  Order Sizes
                  <ArrowUpRight size={15} weight="bold" />
                </button>
              </div>

              {savedRecord && (
                <div className="p-3 bg-[#ECFDF5] border border-[#0F5246]/30 rounded-[4px] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} weight="bold" className="text-[#0F5246] shrink-0" />
                    <span className="text-xs text-[#111827]">
                      Saved: <strong>{savedRecord.publicRef}</strong>
                    </span>
                  </div>
                  <Link
                    to={`/order?design=${savedRecord.publicRef}&template=${design.productId}`}
                    className="text-xs font-semibold text-[#0F5246] hover:underline"
                  >
                    Continue →
                  </Link>
                </div>
              )}
            </div>

            {showJson && (
              <pre className="p-4 bg-[#111827] text-[#E5E7EB] font-mono text-[11px] rounded-[4px] overflow-x-auto max-h-56">
                {JSON.stringify(serializedConfig, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
