import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Cube,
  Palette,
  Ruler,
  ShieldCheck,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { CATALOG_ARCHETYPES, JERSEY_SWATCHES } from '../data/catalogData';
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
  const [heroAccentHex, setHeroAccentHex] = useState('#0047FF');
  const [heroSide, setHeroSide] = useState('front');

  const heroCameraTarget =
    heroSide === 'back'
      ? { rotY: Math.PI - 0.18, rotX: 0.05, zoom: 1.02, posX: 0 }
      : { rotY: -0.25, rotX: 0.06, zoom: 1.02, posX: 0 };

  return (
    <div>
      {/* HERO SECTION — Sharp Split-Screen Apparel Editorial */}
      <section className="bg-tech-grid border-b border-[#DCDFE5]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy Block */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[4px]">
                <span className="w-2 h-2 bg-[#0047FF] inline-block" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0A0C10]">
                  JERSEYON 3D KIT STUDIO
                </span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[72px] font-bold uppercase tracking-tight leading-[0.95] text-[#0A0C10]">
                Custom Match Kits.{' '}
                <span className="text-[#0047FF]">Built in 3D.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#454B57] leading-relaxed max-w-[44ch]">
                Configure sharp color panels, athletic patterns, crests, and squad
                numbers in real time before requesting team production.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/customize"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors active:scale-[0.98]"
                >
                  Start Designing
                  <ArrowUpRight size={16} weight="bold" />
                </Link>

                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FFFFFF] hover:bg-[#EAEAE4] text-[#0A0C10] border border-[#0A0C10] text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors active:scale-[0.98]"
                >
                  Explore Archetypes
                </Link>
              </div>
            </div>

            {/* Right Interactive Hero 3D Frame */}
            <div className="lg:col-span-6">
              <div className="bg-[#0A0C10] border border-[#0A0C10] rounded-[6px] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#232834] bg-[#11141C]">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#D1D5DB]">
                    LIVE STAGE — PLACEHOLDER 3D MODEL
                  </span>
                  <div className="inline-flex border border-[#272D3B] rounded-[4px] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setHeroSide('front')}
                      className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider cursor-pointer ${
                        heroSide === 'front'
                          ? 'bg-[#0047FF] text-white'
                          : 'bg-[#13161E] text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      Front
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroSide('back')}
                      className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider cursor-pointer ${
                        heroSide === 'back'
                          ? 'bg-[#0047FF] text-white'
                          : 'bg-[#13161E] text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      Back
                    </button>
                  </div>
                </div>

                <div className="h-[340px] sm:h-[410px] w-full bg-pitch-grid">
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-[#9CA3AF]">
                        Loading 3D Preview...
                      </div>
                    }
                  >
                    <LazyHeroCanvas
                      kitConfig={{
                        body: heroBodyHex,
                        sleeves: '#10131A',
                        collar: heroAccentHex,
                        cuffs: heroAccentHex,
                        patternId: 'diagonal-sash',
                        patternColor: heroAccentHex,
                        playerName: 'JERSEYON',
                        playerNumber: '10',
                      }}
                      cameraTarget={heroCameraTarget}
                      interactive={false}
                      backgroundHex="#0D1017"
                    />
                  </Suspense>
                </div>

                {/* Quick Hero Color Bar */}
                <div className="px-4 py-3 bg-[#11141C] border-t border-[#232834] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#9CA3AF]">
                      Base
                    </span>
                    {heroSwatches.slice(0, 3).map((swatch) => (
                      <button
                        key={`body-${swatch.id}`}
                        type="button"
                        onClick={() => setHeroBodyHex(swatch.hex)}
                        aria-label={`Set hero jersey body to ${swatch.label}`}
                        className={`w-5 h-5 rounded-[3px] border cursor-pointer ${
                          heroBodyHex === swatch.hex
                            ? 'border-white ring-2 ring-[#0047FF]'
                            : 'border-white/30'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#9CA3AF]">
                      Trim
                    </span>
                    {heroSwatches.slice(2, 5).map((swatch) => (
                      <button
                        key={`trim-${swatch.id}`}
                        type="button"
                        onClick={() => setHeroAccentHex(swatch.hex)}
                        aria-label={`Set hero jersey accent to ${swatch.label}`}
                        className={`w-5 h-5 rounded-[3px] border cursor-pointer ${
                          heroAccentHex === swatch.hex
                            ? 'border-white ring-2 ring-white'
                            : 'border-white/30'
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

      {/* TECHNICAL CAPABILITY STRIP */}
      <section className="bg-[#FFFFFF] border-b border-[#DCDFE5]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DCDFE5]">
            {[
              {
                icon: Cube,
                label: '3D Panel Architecture',
                detail: 'Independent torso, sleeve, collar & cuff regions.',
              },
              {
                icon: Palette,
                label: 'UV-Locked Graphics',
                detail: 'Patterns and placements saved in normalized coordinates.',
              },
              {
                icon: Ruler,
                label: 'Squad Size Breakdowns',
                detail: 'Configure single prototypes or full matchday rosters.',
              },
              {
                icon: ShieldCheck,
                label: 'Print Template Safe',
                detail: '3D previews stay strictly separated from factory specs.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="py-6 sm:px-6 first:pl-0 last:pr-0">
                  <div className="flex items-center gap-2.5 mb-2">
                    <Icon size={18} weight="bold" className="text-[#0047FF]" />
                    <h2 className="font-display text-lg font-bold uppercase tracking-wide text-[#0A0C10]">
                      {item.label}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#555B66] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3D SCROLL ANIMATION SHOWCASE TEMPLATE */}
      <ScrollShowcaseTemplate />

      {/* FEATURED STARTER ARCHETYPES */}
      <section className="bg-[#F6F6F3] py-16 lg:py-24 border-b border-[#DCDFE5]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0047FF] block mb-2">
                STARTER TEMPLATES
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0C10]">
                Four Base Kit Cuts
              </h2>
            </div>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0A0C10] hover:text-[#0047FF] transition-colors"
            >
              View Full Catalog
              <ArrowUpRight size={15} weight="bold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {(products.length > 0 ? products : CATALOG_ARCHETYPES).slice(0, 4).map((kit) => (
              <article
                key={kit.id}
                className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] flex flex-col justify-between hover:border-[#0A0C10] transition-colors"
              >
                {/* Sharp Flat Color Header Block */}
                <div className="p-5 border-b border-[#DCDFE5]">
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-1 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[3px] text-[#0A0C10]">
                      {kit.category}
                    </span>
                    <span
                      className="w-3.5 h-3.5 rounded-[2px] border border-[#0A0C10]/20"
                      style={{ backgroundColor: kit.accentHex }}
                    />
                  </div>

                  {/* Minimal Geometric Jersey Schematic */}
                  <div className="h-36 bg-[#F6F6F3] border border-[#EAEAE4] rounded-[4px] flex items-center justify-center mb-5">
                    <svg viewBox="0 0 180 150" className="w-28 h-28" aria-hidden="true">
                      <polygon
                        points="45,25 135,25 155,60 130,72 124,54 124,132 56,132 56,54 50,72 25,60"
                        fill={kit.presetConfig.body}
                        stroke="#0A0C10"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points="45,25 56,54 50,72 25,60"
                        fill={kit.presetConfig.sleeves}
                        stroke="#0A0C10"
                        strokeWidth="2"
                      />
                      <polygon
                        points="135,25 124,54 130,72 155,60"
                        fill={kit.presetConfig.sleeves}
                        stroke="#0A0C10"
                        strokeWidth="2"
                      />
                      <polygon
                        points="72,25 90,42 108,25"
                        fill={kit.presetConfig.collar}
                      />
                      <text
                        x="90"
                        y="98"
                        textAnchor="middle"
                        fill={kit.presetConfig.body === '#10131A' ? '#FFFFFF' : '#0A0C10'}
                        fontSize="28"
                        fontWeight="700"
                        fontFamily="Barlow Condensed, sans-serif"
                      >
                        {kit.presetConfig.playerNumber}
                      </text>
                    </svg>
                  </div>

                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                    {kit.name}
                  </h3>
                  <p className="font-mono text-[11px] text-[#555B66] mt-1">
                    {kit.fabricWeight}
                  </p>
                </div>

                <div className="p-5 flex items-center justify-between gap-2">
                  <Link
                    to={`/catalog/${kit.slug}`}
                    className="font-mono text-[11px] uppercase tracking-wider text-[#555B66] hover:text-[#0047FF]"
                  >
                    Specs →
                  </Link>
                  <Link
                    to={`/customize?template=${kit.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0A0C10] hover:bg-[#0047FF] text-white text-[11px] font-bold uppercase tracking-wider rounded-[4px] transition-colors"
                  >
                    <SlidersHorizontal size={14} weight="bold" />
                    Customize
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM STUDIO CALL-TO-ACTION */}
      <section className="bg-[#FFFFFF] py-16 lg:py-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="border border-[#0A0C10] rounded-[6px] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-[#F6F6F3]">
            <div className="space-y-3 max-w-[56ch]">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0047FF] block">
                CUSTOM TEAM PRODUCTION
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0C10]">
                Need Custom Sizing or Club Advice?
              </h2>
              <p className="text-sm sm:text-base text-[#555B66] leading-relaxed">
                Start in the interactive 3D studio or send your club requirements directly
                to our team for fabric guidance and production lead times.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/how-it-works"
                className="px-5 py-3.5 bg-[#FFFFFF] border border-[#0A0C10] text-[#0A0C10] text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] hover:bg-[#EAEAE4] transition-colors"
              >
                Read Process
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors"
              >
                Contact Studio
                <ArrowUpRight size={15} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
