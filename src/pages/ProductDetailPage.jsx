import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Drop, Feather, Wind } from '@phosphor-icons/react';
import { useCatalogData } from '../hooks/useCatalogData';
import { JerseyModelSnapshot } from '../components/three/JerseyModelSnapshot';

const LazyProductCanvas = lazy(() =>
  import('../components/three/JerseyScrollCanvas').then((m) => ({
    default: m.JerseyScrollCanvas,
  }))
);

const VIEWS = [
  { id: 'front', label: 'Front', rotY: -0.15, rotX: 0.04 },
  { id: 'back', label: 'Back', rotY: Math.PI - 0.15, rotX: 0.04 },
  { id: 'left', label: 'Left', rotY: Math.PI / 2, rotX: 0.04 },
  { id: 'right', label: 'Right', rotY: -Math.PI / 2, rotX: 0.04 },
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export function ProductDetailPage() {
  const { slug } = useParams();
  const { products } = useCatalogData();
  const product = products.find((p) => p.slug === slug);

  const [selectedView, setSelectedView] = useState(VIEWS[0]);
  const [selectedSize, setSelectedSize] = useState('M');

  if (!product) {
    return (
      <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-3xl font-bold text-[#111111]">Jersey Not Found</h1>
          <Link
            to="/catalog"
            className="inline-block px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold rounded-full"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-8 lg:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] hover:text-[#111111]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to Collections
        </Link>

        {/* 3-Column Product Detail matching JERSEYON UI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Vertical Thumbnail Column */}
          <div className="lg:col-span-1 flex lg:flex-col gap-2.5 order-2 lg:order-1">
            {VIEWS.map((view) => {
              const active = selectedView.id === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setSelectedView(view)}
                  className={`flex-1 lg:flex-none p-2 rounded-xl border bg-[#F4F5F7] flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    active
                      ? 'border-[#2563EB] ring-1 ring-[#2563EB]'
                      : 'border-[#E5E7EB] hover:border-[#111111]'
                  }`}
                >
                  <div className="w-10 h-10">
                    <JerseyModelSnapshot
                      kitConfig={{
                        ...product.presetConfig,
                        modelGlbUrl: product.model_glb_url,
                      }}
                      rotY={view.rotY}
                      rotX={view.rotX}
                      alt={`${product.name} ${view.label}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-[#4B5563]">
                    {view.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Center Large 3D Garment Stage */}
          <div className="lg:col-span-6 order-1 lg:order-2 bg-[#F4F5F7] rounded-2xl border border-[#E5E7EB] overflow-hidden">
            <div className="h-[400px] sm:h-[500px] w-full">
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
                        : product.collar === 'Polo Collar'
                          ? 'polo'
                          : 'v-neck',
                  }}
                  cameraTarget={{
                    rotY: selectedView.rotY,
                    rotX: selectedView.rotX,
                    zoom: 1.04,
                    posX: 0,
                  }}
                  interactive={false}
                  backgroundHex="#F4F5F7"
                />
              </Suspense>
            </div>
          </div>

          {/* Right Product Info Panel */}
          <div className="lg:col-span-5 order-3 space-y-5">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
                {product.name}
              </h1>
              <p className="text-base font-semibold text-[#111111] mt-1">
                {product.minOrder} · {product.fabricWeight}
              </p>
            </div>

            <p className="text-sm text-[#4B5563] leading-relaxed">
              {product.description ||
                'Engineered for matchday performance with breathable interlock panels and crisp sublimation clarity.'}
            </p>

            {/* Size Selector */}
            <div className="space-y-2.5 pt-2">
              <span className="block text-xs font-bold text-[#111111]">Size</span>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`w-12 h-10 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FFFFFF] text-[#111111] border-[#D1D5DB] hover:border-[#111111]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <Link
                to={`/customize?template=${product.slug}`}
                className="flex items-center justify-center gap-2 w-full py-3.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Customize in 3D
                <ArrowRight size={14} weight="bold" />
              </Link>
              <Link
                to={`/order?template=${product.slug}`}
                className="flex items-center justify-center w-full py-3.5 bg-[#FFFFFF] hover:bg-[#F4F5F7] border border-[#D1D5DB] text-[#111111] text-xs font-semibold rounded-lg transition-colors"
              >
                Request Team Order
              </Link>
            </div>

            {/* Bottom 3-Icon Spec Strip */}
            <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-3 gap-2 text-[11px] font-medium text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <Wind size={15} weight="regular" className="text-[#111111]" />
                Breathable Fabric
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Feather size={15} weight="regular" className="text-[#111111]" />
                Lightweight
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Drop size={15} weight="regular" className="text-[#111111]" />
                Sweat-Wicking
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
