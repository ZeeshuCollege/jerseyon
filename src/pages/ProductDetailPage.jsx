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
      <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-8 text-center space-y-4">
          <h1 className="font-display text-4xl font-bold uppercase text-[#111827]">
            Jersey Not Found
          </h1>
          <Link
            to="/catalog"
            className="inline-block px-5 py-2.5 bg-[#0F5246] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px]"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-10 lg:py-14">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to Catalog
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-[#F3F4F6] border border-[#E5E7EB] rounded-[6px] overflow-hidden">
            <div className="px-4 py-3 bg-[#FFFFFF] border-b border-[#E5E7EB] flex items-center justify-between">
              <span className="text-xs font-medium text-[#6B7280]">{product.name}</span>
              <div className="inline-flex border border-[#E5E7EB] rounded-[4px] overflow-hidden">
                {['front', 'back'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSide(v)}
                    className={`px-3 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                      side === v ? 'bg-[#0F5246] text-white' : 'bg-[#FFFFFF] text-[#4B5563]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[420px] sm:h-[460px] bg-[#F3F4F6]">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#6B7280]">
                    Loading 3D Preview...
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
                  backgroundHex="#F3F4F6"
                />
              </Suspense>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-6 sm:p-8 space-y-5">
              <span className="inline-block text-xs font-medium px-2.5 py-0.5 bg-[#F3F4F6] text-[#4B5563] rounded-[4px]">
                {product.category}
              </span>

              <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#111827]">
                {product.name}
              </h1>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E5E7EB]">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#6B7280]">
                    Fabric
                  </span>
                  <span className="text-sm font-semibold text-[#111827]">
                    {product.fabricWeight}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#6B7280]">
                    Fit
                  </span>
                  <span className="text-sm font-semibold text-[#111827]">{product.cut}</span>
                </div>
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#6B7280]">
                    Collar
                  </span>
                  <span className="text-sm font-semibold text-[#111827]">{product.collar}</span>
                </div>
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#6B7280]">
                    Sleeves
                  </span>
                  <span className="text-sm font-semibold text-[#111827]">{product.sleeves}</span>
                </div>
              </div>

              <ul className="space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2.5 text-sm text-[#374151]">
                    <Check size={15} weight="bold" className="text-[#0F5246] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to={`/customize?template=${product.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors"
                >
                  <SlidersHorizontal size={15} weight="bold" />
                  Customize in 3D
                </Link>
                <Link
                  to={`/order?template=${product.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFFFFF] border border-[#D1D5DB] text-[#111827] hover:bg-[#F3F4F6] text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors"
                >
                  Request Quote
                  <ArrowUpRight size={14} weight="bold" />
                </Link>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Ruler size={18} weight="bold" className="text-[#0F5246]" />
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#111827]">
                  Sizing Guide
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                      <th className="py-2 pr-4">Size</th>
                      <th className="py-2 pr-4">Chest</th>
                      <th className="py-2">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F4F6]">
                    {REFERENCE_SIZING.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 pr-4 font-semibold text-[#111827]">{row.size}</td>
                        <td className="py-2 pr-4 text-[#4B5563]">{row.chest}</td>
                        <td className="py-2 text-[#4B5563]">{row.length}</td>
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
