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
  Warning,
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
  sleeves: '#10131A',
  collar: '#0047FF',
  cuffs: '#0047FF',
  patternId: 'diagonal-sash',
  patternColor: '#0047FF',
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
  { id: '#0A0C10', label: 'Black', hex: '#0A0C10' },
  { id: '#0047FF', label: 'Cobalt', hex: '#0047FF' },
  { id: '#F59E0B', label: 'Amber', hex: '#F59E0B' },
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
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-6 lg:py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Asset Dependency Notice */}
        <div className="mb-5 p-3.5 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <Warning size={18} weight="bold" className="text-[#0047FF] shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs text-[#0A0C10]">
              <strong className="uppercase font-mono text-[10px] tracking-wider mr-2">
                Placeholder 3D Stage:
              </strong>
              Using structured placeholder geometry until your Blender{' '}
              <code className="font-mono bg-[#F6F6F3] px-1 py-0.5 rounded-[3px]">.glb</code>{' '}
              is connected. 3D previews are not raw manufacturing print files.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={!productionExportAllowed}
              title={REQUIRED_TEMPLATE_MISSING_MESSAGE}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F6F6F3] border border-[#DCDFE5] text-[#555B66] font-mono text-[10px] uppercase tracking-wider rounded-[4px] opacity-75 cursor-not-allowed"
            >
              <LockKey size={12} weight="bold" />
              {REQUIRED_TEMPLATE_MISSING_MESSAGE}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive 3D Viewport */}
          <div className="lg:col-span-7 bg-[#0A0C10] border border-[#0A0C10] rounded-[6px] overflow-hidden">
            <div className="px-4 py-3 bg-[#11141C] border-b border-[#232834] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {Object.keys(VIEW_PRESETS).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleViewPreset(key)}
                    className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider rounded-[4px] cursor-pointer transition-colors ${
                      cameraView === key
                        ? 'bg-[#0047FF] text-white'
                        : 'bg-[#181C26] text-[#D1D5DB] hover:bg-[#232834]'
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
                  className="p-2 bg-[#181C26] hover:bg-[#232834] disabled:opacity-40 text-[#D1D5DB] rounded-[4px] cursor-pointer"
                >
                  <ArrowArcLeft size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={future.length === 0}
                  aria-label="Redo"
                  className="p-2 bg-[#181C26] hover:bg-[#232834] disabled:opacity-40 text-[#D1D5DB] rounded-[4px] cursor-pointer"
                >
                  <ArrowArcRight size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#181C26] hover:bg-[#232834] text-[#D1D5DB] font-mono text-[11px] uppercase tracking-wider rounded-[4px] cursor-pointer"
                >
                  <ArrowCounterClockwise size={14} weight="bold" />
                  Reset All
                </button>
              </div>
            </div>

            <div className="h-[420px] sm:h-[520px] w-full bg-pitch-grid">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-[#9CA3AF]">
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
                  backgroundHex="#0D1017"
                />
              </Suspense>
            </div>

            <div className="px-4 py-3 bg-[#11141C] border-t border-[#232834] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9CA3AF]">
              <span>Drag to rotate · Scroll/pinch to zoom · UV-mapped graphics</span>
              <span>Schema v{design.schemaVersion}</span>
            </div>
          </div>

          {/* Right: Multi-Section Controls */}
          <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#DCDFE5] pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0047FF] block">
                  3D KIT STUDIO
                </span>
                <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  Configure Your Kit
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetSection}
                  className="px-2.5 py-1.5 border border-[#DCDFE5] rounded-[4px] font-mono text-[10px] uppercase tracking-wider text-[#555B66] hover:text-[#0A0C10] cursor-pointer"
                >
                  Reset Tab
                </button>
                <button
                  type="button"
                  onClick={() => setShowJson((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#DCDFE5] rounded-[4px] font-mono text-[10px] uppercase tracking-wider text-[#0A0C10] hover:border-[#0A0C10] cursor-pointer"
                >
                  <Code size={13} weight="bold" />
                  JSON
                </button>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="grid grid-cols-4 gap-1 bg-[#F6F6F3] p-1 rounded-[4px] border border-[#DCDFE5]">
              {[
                { id: 'colors', label: 'Cut & Color' },
                { id: 'pattern', label: 'Pattern' },
                { id: 'logos', label: 'Logos' },
                { id: 'text', label: 'Text' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 text-[11px] font-bold uppercase tracking-wider rounded-[3px] cursor-pointer transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#0A0C10] text-white'
                      : 'text-[#555B66] hover:text-[#0A0C10]'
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
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5">
                      Base Model
                    </label>
                    <select
                      aria-label="Base Model"
                      value={design.productId}
                      onChange={(e) => updateField('productId', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
                    >
                      {products.map((kit) => (
                        <option key={kit.slug} value={kit.slug}>
                          {kit.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5">
                      Collar Style
                    </label>
                    <select
                      aria-label="Collar Style"
                      value={design.collarVariant}
                      onChange={(e) => updateField('collarVariant', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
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
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5">
                    Sleeve Cut
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {sleeves.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField('sleeveVariant', item.id)}
                        className={`px-3 py-2 text-xs font-semibold rounded-[4px] border cursor-pointer ${
                          design.sleeveVariant === item.id
                            ? 'bg-[#0A0C10] text-white border-[#0A0C10]'
                            : 'bg-[#F6F6F3] text-[#0A0C10] border-[#DCDFE5]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {[
                  { key: 'body', label: 'Body Panel' },
                  { key: 'sleeves', label: 'Sleeves' },
                  { key: 'collar', label: 'Collar & Side Trim' },
                  { key: 'cuffs', label: 'Sleeve Cuffs' },
                ].map((zone) => (
                  <div key={zone.key}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#555B66]">
                        {zone.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#0A0C10]">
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
                              ? 'ring-2 ring-[#0047FF] ring-offset-1 border-[#0A0C10]'
                              : 'border-[#C8CDD6]'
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
                          ? 'bg-[#0047FF] text-white border-[#0047FF]'
                          : 'bg-[#F6F6F3] text-[#0A0C10] border-[#DCDFE5] hover:border-[#0A0C10]'
                      }`}
                    >
                      <span className="block text-xs font-bold">{pat.label}</span>
                    </button>
                  ))}
                </div>

                {design.patternId !== 'solid' && (
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-2">
                      Pattern Accent Color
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
                              ? 'ring-2 ring-[#0047FF] ring-offset-1 border-[#0A0C10]'
                              : 'border-[#C8CDD6]'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Logos (PNG/JPG/WebP + Normalized UV Placement) */}
            {activeTab === 'logos' && (
              <div className="space-y-4">
                <label className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-dashed border-[#0A0C10] bg-[#F6F6F3] hover:bg-[#EAEAE4] rounded-[4px] text-xs font-bold uppercase tracking-wider cursor-pointer">
                  <UploadSimple size={16} weight="bold" className="text-[#0047FF]" />
                  {uploadingLogo ? 'Validating & Uploading...' : 'Upload Crest / Logo (PNG, JPG, WebP)'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoFileChange}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>

                {logoError && (
                  <p className="text-xs font-medium text-[#E1261C]">{logoError}</p>
                )}

                {design.logos.length === 0 ? (
                  <p className="text-xs text-[#555B66] bg-[#F6F6F3] p-4 rounded-[4px] border border-[#DCDFE5]">
                    No custom logos added yet. Upload a PNG, JPG, or WebP crest (max 5 MB)
                    to place and scale it onto the front or back panel.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                    {design.logos.map((logo, idx) => (
                      <div
                        key={logo.id}
                        className="p-3 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold uppercase">
                            Logo #{idx + 1} ({logo.panel})
                            {logo.localPreviewOnly ? ' · Local Preview' : ' · Cloud'}
                          </span>
                          <div className="flex items-center gap-2">
                            <select
                              aria-label="Logo panel"
                              value={logo.panel}
                              onChange={(e) => {
                                updateLogoField(logo.id, 'panel', e.target.value);
                                setCameraView(e.target.value);
                              }}
                              className="px-2 py-1 text-[11px] bg-[#FFFFFF] border border-[#DCDFE5] rounded-[3px]"
                            >
                              <option value="front">Front</option>
                              <option value="back">Back</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeLogo(logo.id)}
                              aria-label="Remove logo"
                              className="p-1 text-[#E1261C] hover:bg-[#FFFFFF] rounded-[3px] cursor-pointer"
                            >
                              <Trash size={14} weight="bold" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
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
                              className="w-full"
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
                              className="w-full"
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
                              className="w-full"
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
                              className="w-full"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Text (Player Name, Number, Sponsor, Font, Color) */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label
                      htmlFor="player-name"
                      className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5"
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
                      className="w-full px-3 py-2 text-sm font-semibold uppercase bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="player-number"
                      className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5"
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
                      className="w-full px-3 py-2 text-sm font-bold text-center bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sponsor-text"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5"
                  >
                    Optional Front Sponsor Text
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
                    className="w-full px-3 py-2 text-sm font-semibold uppercase bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="text-font"
                      className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5"
                    >
                      Typeface
                    </label>
                    <select
                      id="text-font"
                      value={design.textFont}
                      onChange={(e) => updateField('textFont', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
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
                      className="block font-mono text-[11px] uppercase tracking-wider text-[#555B66] mb-1.5"
                    >
                      Text Color
                    </label>
                    <select
                      id="text-color"
                      value={design.textColor}
                      onChange={(e) => updateField('textColor', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]"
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
            <div className="pt-4 border-t border-[#DCDFE5] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveDesign}
                  disabled={savingDesign}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0A0C10] hover:bg-[#1E2330] text-white text-xs font-bold uppercase tracking-[0.12em] rounded-[4px] cursor-pointer"
                >
                  <FloppyDisk size={15} weight="bold" />
                  {savingDesign ? 'Saving...' : 'Save Design'}
                </button>

                <button
                  type="button"
                  onClick={handleProceedToOrder}
                  disabled={savingDesign}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.12em] rounded-[4px] cursor-pointer disabled:opacity-60"
                >
                  Order Sizes
                  <ArrowUpRight size={15} weight="bold" />
                </button>
              </div>

              {savedRecord && (
                <div className="p-3 bg-[#F6F6F3] border border-[#0047FF] rounded-[4px] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} weight="bold" className="text-[#0047FF] shrink-0" />
                    <span className="font-mono text-xs text-[#0A0C10]">
                      Saved Ref: <strong>{savedRecord.publicRef}</strong> (
                      {savedRecord.persistedTo === 'supabase' ? 'Cloud DB' : 'Browser Session'})
                    </span>
                  </div>
                  <Link
                    to={`/order?design=${savedRecord.publicRef}&template=${design.productId}`}
                    className="font-mono text-[11px] uppercase text-[#0047FF] hover:underline"
                  >
                    Order →
                  </Link>
                </div>
              )}
            </div>

            {showJson && (
              <pre className="p-4 bg-[#0A0C10] text-[#E5E7EB] font-mono text-[11px] rounded-[4px] overflow-x-auto max-h-56">
                {JSON.stringify(serializedConfig, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
