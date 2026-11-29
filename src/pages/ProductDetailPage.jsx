import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Ruler, SlidersHorizontal } from '@phosphor-icons/react';
import { useCatalogData } from '../hooks/useCatalogData';

const LazyProductCanvas = lazy(() =>
  import('../components/three/JerseyScrollCanvas').then((m) => ({
    default: m.JerseyScrollCanvas,
  }))
);

const REFERENCE_SIZING = [
  { size: 'XS', chest: '36 in', length: '26.5 in' },
  { size: 'S', chest: '38 in', length: '27.5 in' },
  { size: 'M', chest: '40 in', length: '28.5 in' },
  { size: 'L', chest: '42 in', length: '29.5 in' },
  { size: 'XL', chest: '44 in', length: '30.5 in' },
  { size: '2XL', chest: '46 in', length: '31.5 in' },
];

export function ProductDetailPage() {
  const { slug } = useParams();
  const { products } = useCatalogData();
  const product = products.find((p) => p.slug === slug);
  const [side, setSide] = useState('front');

  if (!product) {
    return (
      <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-8 text-center space-y-4">
          <h1 className="font-display text-4xl font-bold uppercase text-[#0A0C10]">
            Kit Cut Not Found
          </h1>
          <Link
            to="/catalog"
            className="inline-block px-5 py-3 bg-[#0047FF] text-white text-xs font-bold uppercase tracking-wider rounded-[4px]"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-10 lg:py-14">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#555B66] hover:text-[#0A0C10]"
        >
          <ArrowLeft size={14} weight="bold" />
          All Jersey Archetypes
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 3D Preview */}
          <div className="lg:col-span-6 bg-[#0A0C10] border border-[#0A0C10] rounded-[6px] overflow-hidden">
            <div className="px-4 py-3 bg-[#11141C] border-b border-[#232834] flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#D1D5DB]">
                {product.name} — 3D CUT PREVIEW
              </span>
              <div className="inline-flex border border-[#272D3B] rounded-[4px] overflow-hidden">
                {['front', 'back'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSide(v)}
                    className={`px-3 py-1 font-mono text-[10px] uppercase tracking-wider cursor-pointer ${
                      side === v ? 'bg-[#0047FF] text-white' : 'bg-[#13161E] text-[#9CA3AF]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[420px] sm:h-[480px] bg-pitch-grid">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center font-mono text-xs text-[#9CA3AF]">
                    Loading 3D Cut...
                  </div>
                }
              >
                <LazyProductCanvas
                  kitConfig={{
                    ...product.presetConfig,
                    modelGlbUrl: product.model_glb_url || null,
                    sleeveVariant:
                      product.sleeves === 'Long Sleeve' ? 'long-sleeve' : 'short-sleeve',
                    collarVariant:
                      product.collar === 'Crew Neck'
                        ? 'crew'
                        : product.collar === 'Structured Collar'
                          ? 'polo'
                          : 'v-neck',
                  }}
                  cameraTarget={
                    side === 'back'
                      ? { rotY: Math.PI - 0.18, rotX: 0.04, zoom: 1.02, posX: 0 }
                      : { rotY: -0.22, rotX: 0.05, zoom: 1.02, posX: 0 }
                  }
                  interactive={false}
                  backgroundHex="#0D1017"
                />
              </Suspense>
            </div>
          </div>

          {/* Right Specifications */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 sm:p-8 space-y-5">
              <span className="inline-block font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px]">
                {product.category}
              </span>

              <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0C10]">
                {product.name}
              </h1>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#DCDFE5]">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#555B66]">
                    FABRIC SPEC
                  </span>
                  <span className="text-sm font-semibold text-[#0A0C10]">
                    {product.fabricWeight}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#555B66]">
                    SILHOUETTE
                  </span>
                  <span className="text-sm font-semibold text-[#0A0C10]">{product.cut}</span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#555B66]">
                    COLLAR
                  </span>
                  <span className="text-sm font-semibold text-[#0A0C10]">{product.collar}</span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#555B66]">
                    SLEEVES
                  </span>
                  <span className="text-sm font-semibold text-[#0A0C10]">{product.sleeves}</span>
                </div>
              </div>

              <ul className="space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2.5 text-sm text-[#374151]">
                    <Check size={16} weight="bold" className="text-[#0047FF] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to={`/customize?template=${product.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors"
                >
                  <SlidersHorizontal size={16} weight="bold" />
                  Customize in 3D Studio
                </Link>
                <Link
                  to={`/order?template=${product.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FFFFFF] border border-[#0A0C10] text-[#0A0C10] hover:bg-[#F6F6F3] text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors"
                >
                  Request Squad Quote
                  <ArrowUpRight size={15} weight="bold" />
                </Link>
              </div>
            </div>

            {/* Reference Size Chart */}
            <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Ruler size={18} weight="bold" className="text-[#0047FF]" />
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  Standard Sizing Reference
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCDFE5] text-[#555B66]">
                      <th className="py-2 pr-4">SIZE</th>
                      <th className="py-2 pr-4">CHEST</th>
                      <th className="py-2">LENGTH</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAE4]">
                    {REFERENCE_SIZING.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 pr-4 font-bold text-[#0A0C10]">{row.size}</td>
                        <td className="py-2 pr-4 text-[#374151]">{row.chest}</td>
                        <td className="py-2 text-[#374151]">{row.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
