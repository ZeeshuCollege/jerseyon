import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Palette, Ruler, ShieldCheck, SlidersHorizontal, Cube } from '@phosphor-icons/react';
import { CATALOG_ARCHETYPES } from '../data/catalogData';
import { useCatalogData } from '../hooks/useCatalogData';
import { ScrollShowcaseTemplate } from '../components/ScrollShowcaseTemplate';

const LazyHeroCanvas = lazy(() =>
  import('../components/three/JerseyScrollCanvas').then((m) => ({
    default: m.JerseyScrollCanvas,
  }))
);

export function HomePage() {
  const { products, colors } = useCatalogData();
  const heroSwatches = colors.slice(0, 5);
  const [heroBodyHex, setHeroBodyHex] = useState('#F4F4F0');
  const [heroAccentHex, setHeroAccentHex] = useState('#0F5246');
  const [heroSide, setHeroSide] = useState('front');

  const heroCameraTarget =
    heroSide === 'back'
      ? { rotY: Math.PI - 0.18, rotX: 0.05, zoom: 1.02, posX: 0 }
      : { rotY: -0.25, rotX: 0.06, zoom: 1.02, posX: 0 };

  return (
    <div>
      {/* Clean Minimal Split Hero */}
      <section className="bg-[#FFFFFF] border-b border-[#E5E7EB]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[#0F5246]">
                Jerseyon Custom Studio
              </span>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] font-bold uppercase tracking-tight leading-[0.95] text-[#111827]">
                Custom Team Kits,{' '}
                <span className="text-[#0F5246]">Designed in 3D.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-[44ch]">
                Choose your cut, refine colors and patterns in real time, and submit squad
                sizes for direct production.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/customize"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors active:scale-[0.98]"
                >
                  Start Designing
                  <ArrowUpRight size={15} weight="bold" />
                </Link>

                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FFFFFF] hover:bg-[#F3F4F6] text-[#111827] border border-[#D1D5DB] text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors"
                >
                  Browse Catalog
                </Link>
              </div>
            </div>

            {/* Light Minimal 3D Studio Card */}
            <div className="lg:col-span-6">
              <div className="bg-[#F3F4F6] border border-[#E5E7EB] rounded-[6px] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E5E7EB] bg-[#FFFFFF]">
                  <span className="text-xs font-medium text-[#6B7280]">
                    Interactive 3D Preview
                  </span>
                  <div className="inline-flex border border-[#E5E7EB] rounded-[4px] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setHeroSide('front')}
                      className={`px-3 py-1 text-[11px] font-medium cursor-pointer ${
                        heroSide === 'front'
                          ? 'bg-[#0F5246] text-white'
                          : 'bg-[#FFFFFF] text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      Front
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroSide('back')}
                      className={`px-3 py-1 text-[11px] font-medium cursor-pointer ${
                        heroSide === 'back'
                          ? 'bg-[#0F5246] text-white'
                          : 'bg-[#FFFFFF] text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      Back
                    </button>
                  </div>
                </div>

                <div className="h-[340px] sm:h-[400px] w-full bg-[#F3F4F6]">
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#6B7280]">
                        Loading 3D Preview...
                      </div>
                    }
                  >
                    <LazyHeroCanvas
                      kitConfig={{
                        body: heroBodyHex,
                        sleeves: '#111827',
                        collar: heroAccentHex,
                        cuffs: heroAccentHex,
                        patternId: 'diagonal-sash',
                        patternColor: heroAccentHex,
                        playerName: 'JERSEYON',
                        playerNumber: '10',
                      }}
                      cameraTarget={heroCameraTarget}
                      interactive={false}
                      backgroundHex="#F3F4F6"
                    />
                  </Suspense>
                </div>

                <div className="px-4 py-3 bg-[#FFFFFF] border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[#6B7280]">Base</span>
                    {heroSwatches.slice(0, 3).map((swatch) => (
                      <button
                        key={`body-${swatch.id}`}
                        type="button"
                        onClick={() => setHeroBodyHex(swatch.hex)}
                        aria-label={`Set hero jersey body to ${swatch.label}`}
                        className={`w-5 h-5 rounded-[3px] border cursor-pointer ${
                          heroBodyHex === swatch.hex
                            ? 'ring-2 ring-[#0F5246] ring-offset-1 border-[#111827]'
                            : 'border-[#D1D5DB]'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[#6B7280]">Accent</span>
                    {heroSwatches.slice(2, 5).map((swatch) => (
                      <button
                        key={`trim-${swatch.id}`}
                        type="button"
                        onClick={() => setHeroAccentHex(swatch.hex)}
                        aria-label={`Set hero jersey accent to ${swatch.label}`}
                        className={`w-5 h-5 rounded-[3px] border cursor-pointer ${
                          heroAccentHex === swatch.hex
                            ? 'ring-2 ring-[#0F5246] ring-offset-1 border-[#111827]'
                            : 'border-[#D1D5DB]'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Feature Strip */}
      <section className="bg-[#FAFAFA]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Cube,
                label: '3D Panel Preview',
                detail: 'Adjust body, sleeves, collar, and cuffs live.',
              },
              {
                icon: Palette,
                label: 'Clean Colorways',
                detail: 'Curated team shades with crisp pattern overlays.',
              },
              {
                icon: Ruler,
                label: 'Team Sizing',
                detail: 'Submit single prototypes or full squad breakdowns.',
              },
              {
                icon: ShieldCheck,
                label: 'Production Ready',
                detail: '3D previews stay cleanly paired with print templates.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-5"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <Icon size={18} weight="bold" className="text-[#0F5246]" />
                    <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#111827]">
                      {item.label}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sticky 3D Scroll Showcase */}
      <ScrollShowcaseTemplate />

      {/* Starter Kit Archetypes */}
      <section className="bg-[#FAFAFA] py-16 lg:py-20 border-b border-[#E5E7EB]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F5246] block mb-2">
                Collection
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#111827]">
                Starter Jersey Cuts
              </h2>
            </div>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111827] hover:text-[#0F5246] transition-colors"
            >
              View All
              <ArrowUpRight size={14} weight="bold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {(products.length > 0 ? products : CATALOG_ARCHETYPES).slice(0, 4).map((kit) => (
              <article
                key={kit.id}
                className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] flex flex-col justify-between hover:border-[#111827] transition-colors"
              >
                <div className="p-5 border-b border-[#E5E7EB]">
                  <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 bg-[#F3F4F6] rounded-[4px] text-[#4B5563] mb-4">
                    {kit.category}
                  </span>

                  <div className="h-36 bg-[#F3F4F6] rounded-[4px] flex items-center justify-center mb-4">
                    <svg viewBox="0 0 180 150" className="w-28 h-28" aria-hidden="true">
                      <polygon
                        points="45,25 135,25 155,60 130,72 124,54 124,132 56,132 56,54 50,72 25,60"
                        fill={kit.presetConfig.body}
                        stroke="#111827"
                        strokeWidth="2"
                      />
                      <polygon
                        points="45,25 56,54 50,72 25,60"
                        fill={kit.presetConfig.sleeves}
                        stroke="#111827"
                        strokeWidth="1.5"
                      />
                      <polygon
                        points="135,25 124,54 130,72 155,60"
                        fill={kit.presetConfig.sleeves}
                        stroke="#111827"
                        strokeWidth="1.5"
                      />
                      <polygon points="72,25 90,42 108,25" fill={kit.presetConfig.collar} />
                      <text
                        x="90"
                        y="98"
                        textAnchor="middle"
                        fill={
                          kit.presetConfig.body === '#10131A' ||
                          kit.presetConfig.body === '#111827'
                            ? '#FFFFFF'
                            : '#111827'
                        }
                        fontSize="28"
                        fontWeight="700"
                        fontFamily="Barlow Condensed, sans-serif"
                      >
                        {kit.presetConfig.playerNumber}
                      </text>
                    </svg>
                  </div>

                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#111827]">
                    {kit.name}
                  </h3>
                  <p className="text-xs text-[#6B7280] mt-1">{kit.fabricWeight}</p>
                </div>

                <div className="p-4 flex items-center justify-between gap-2">
                  <Link
                    to={`/catalog/${kit.slug}`}
                    className="text-xs font-medium text-[#6B7280] hover:text-[#111827]"
                  >
                    Details →
                  </Link>
                  <Link
                    to={`/customize?template=${kit.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-[11px] font-semibold uppercase tracking-wider rounded-[4px] transition-colors"
                  >
                    <SlidersHorizontal size={13} weight="bold" />
                    Customize
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Clean CTA Section */}
      <section className="bg-[#FFFFFF] py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="border border-[#E5E7EB] rounded-[6px] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-[#FAFAFA]">
            <div className="space-y-2 max-w-[54ch]">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F5246] block">
                Team Orders
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#111827]">
                Need Help With Club Sizing or Pricing?
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Design your jersey in 3D or reach out directly for fabric advice and team
                turnaround times.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/how-it-works"
                className="px-5 py-3 bg-[#FFFFFF] border border-[#D1D5DB] text-[#111827] text-xs font-semibold uppercase tracking-wider rounded-[4px] hover:bg-[#F3F4F6] transition-colors"
              >
                How It Works
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors"
              >
                Contact Us
                <ArrowUpRight size={14} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
