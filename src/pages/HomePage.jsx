import { lazy, Suspense, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Lightning,
  ShieldCheck,
  Truck,
} from '@phosphor-icons/react';
import { useCatalogData } from '../hooks/useCatalogData';
import { ScrollShowcaseTemplate } from '../components/ScrollShowcaseTemplate';

const LazyHeroCanvas = lazy(() =>
  import('../components/three/JerseyScrollCanvas').then((m) => ({
    default: m.JerseyScrollCanvas,
  }))
);

const HOME_CATEGORIES = ['All', 'Football', 'Cricket', 'Basketball', 'Teamwear'];

export function HomePage() {
  const { products } = useCatalogData();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [favorites, setFavorites] = useState([]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'All') return products.slice(0, 4);
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div>
      {/* HERO SECTION matching JERSEYON showcase UI */}
      <section className="bg-[#F4F5F7] border-b border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-sans text-4xl sm:text-5xl lg:text-[56px] font-extrabold italic uppercase tracking-tight leading-[1.02] text-[#111111]">
                DESIGN.
                <br />
                WEAR. STAND OUT.
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] font-medium">
                Your Team. Your Design. Your Jersey.
              </p>

              <div className="pt-1">
                <Link
                  to="/customize"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#111111] hover:bg-[#262626] text-white text-sm font-semibold rounded-full transition-colors active:scale-[0.98]"
                >
                  Start Customizing
                  <ArrowRight size={16} weight="bold" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-[340px] sm:h-[420px] w-full">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#6B7280]">
                      Loading 3D Preview...
                    </div>
                  }
                >
                  <LazyHeroCanvas
                    kitConfig={{
                      body: '#111111',
                      sleeves: '#111111',
                      collar: '#FFFFFF',
                      cuffs: '#111111',
                      patternId: 'diagonal-sash',
                      patternColor: '#FFFFFF',
                      playerName: 'JERSEYON',
                      playerNumber: '10',
                    }}
                    cameraTarget={{ rotY: -0.22, rotX: 0.05, zoom: 1.08, posX: 0 }}
                    interactive={false}
                    backgroundHex="#F4F5F7"
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-ITEM BENEFIT STRIP */}
      <section className="bg-[#FFFFFF] border-b border-[#E5E7EB]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB]">
            {[
              {
                icon: Lightning,
                title: '3D Customizer',
                subtitle: 'Design in Real-Time',
              },
              {
                icon: ShieldCheck,
                title: 'Premium Fabric',
                subtitle: 'All-Game Comfort',
              },
              {
                icon: Truck,
                title: 'Fast Delivery',
                subtitle: 'Across India',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="py-6 md:px-8 first:pl-0 last:pr-0 flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F4F5F7] flex items-center justify-center shrink-0">
                    <Icon size={20} weight="regular" className="text-[#111111]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#111111]">{item.title}</h2>
                    <p className="text-xs text-[#6B7280]">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* OUR COLLECTIONS GRID matching JERSEYON UI */}
      <section className="bg-[#FFFFFF] py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              Our Collections
            </h2>
            <p className="text-sm text-[#6B7280] mt-2">
              Premium sportswear. Made for every player.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {HOME_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F4F5F7] text-[#4B5563] hover:text-[#111111]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleProducts.map((kit) => {
              const isFav = favorites.includes(kit.id);
              return (
                <article
                  key={kit.id}
                  className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col hover:border-[#111111] transition-colors"
                >
                  <div className="relative h-56 bg-[#F4F5F7] flex items-center justify-center p-4">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(kit.id)}
                      aria-label={`Save ${kit.name}`}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FFFFFF] flex items-center justify-center shadow-xs cursor-pointer"
                    >
                      <Heart
                        size={16}
                        weight={isFav ? 'fill' : 'regular'}
                        className={isFav ? 'text-[#DC2626]' : 'text-[#4B5563]'}
                      />
                    </button>

                    <Link to={`/catalog/${kit.slug}`} className="block">
                      <svg viewBox="0 0 180 150" className="w-36 h-36" aria-hidden="true">
                        <polygon
                          points="45,25 135,25 155,60 130,72 124,54 124,132 56,132 56,54 50,72 25,60"
                          fill={kit.presetConfig.body}
                          stroke="#111111"
                          strokeWidth="2"
                        />
                        <polygon
                          points="45,25 56,54 50,72 25,60"
                          fill={kit.presetConfig.sleeves}
                          stroke="#111111"
                          strokeWidth="1.5"
                        />
                        <polygon
                          points="135,25 124,54 130,72 155,60"
                          fill={kit.presetConfig.sleeves}
                          stroke="#111111"
                          strokeWidth="1.5"
                        />
                        <polygon
                          points="72,25 90,42 108,25"
                          fill={kit.presetConfig.collar}
                        />
                        <text
                          x="90"
                          y="98"
                          textAnchor="middle"
                          fill={kit.presetConfig.body === '#111111' ? '#FFFFFF' : '#111111'}
                          fontSize="28"
                          fontWeight="700"
                          fontFamily="Barlow Condensed, sans-serif"
                        >
                          {kit.presetConfig.playerNumber}
                        </text>
                      </svg>
                    </Link>
                  </div>

                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <Link
                        to={`/catalog/${kit.slug}`}
                        className="text-sm font-bold text-[#111111] hover:underline block"
                      >
                        {kit.name}
                      </Link>
                      <span className="text-xs text-[#6B7280]">{kit.minOrder}</span>
                    </div>

                    <Link
                      to={`/customize?template=${kit.slug}`}
                      className="px-3 py-1.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-full transition-colors"
                    >
                      Customize
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3D SCROLL ANIMATION SHOWCASE */}
      <ScrollShowcaseTemplate />
    </div>
  );
}
