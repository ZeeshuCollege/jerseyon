import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, SlidersHorizontal } from '@phosphor-icons/react';
import { useCatalogData } from '../hooks/useCatalogData';

export function CatalogPage() {
  const { products } = useCatalogData();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filteredKits = useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((kit) => kit.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-12 lg:py-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="pb-8 border-b border-[#DCDFE5] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0047FF] block mb-2">
              STARTER KIT CATALOG
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#0A0C10]">
              Base Jersey Archetypes
            </h1>
            <p className="text-sm sm:text-base text-[#555B66] mt-2 max-w-[54ch]">
              Pick a starting cut and color layout, then open it inside the Jerseyon 3D
              studio to tailor panels, patterns, and squad numbering.
            </p>
          </div>

          <Link
            to="/customize"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors self-start"
          >
            Blank Canvas Studio
            <ArrowUpRight size={15} weight="bold" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 py-6">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-[4px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A0C10] text-white border-[#0A0C10]'
                    : 'bg-[#FFFFFF] text-[#0A0C10] border-[#DCDFE5] hover:border-[#0A0C10]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredKits.map((kit) => (
            <article
              key={kit.id}
              className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#0A0C10] transition-colors"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                {/* Flat Vector Thumbnail */}
                <div className="sm:col-span-5 h-48 bg-[#F6F6F3] border border-[#EAEAE4] rounded-[4px] flex items-center justify-center">
                  <svg viewBox="0 0 180 150" className="w-32 h-32" aria-hidden="true">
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
                    <polygon points="72,25 90,42 108,25" fill={kit.presetConfig.collar} />
                    <text
                      x="90"
                      y="98"
                      textAnchor="middle"
                      fill={kit.presetConfig.body === '#10131A' ? '#FFFFFF' : '#0A0C10'}
                      fontSize="30"
                      fontWeight="700"
                      fontFamily="Barlow Condensed, sans-serif"
                    >
                      {kit.presetConfig.playerNumber}
                    </text>
                  </svg>
                </div>

                {/* Spec Details */}
                <div className="sm:col-span-7 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-1 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[3px]">
                      {kit.category}
                    </span>
                    <span className="font-mono text-[11px] text-[#555B66]">
                      {kit.sleeves}
                    </span>
                  </div>

                  <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#0A0C10]">
                    {kit.name}
                  </h2>

                  <p className="font-mono text-xs text-[#555B66]">
                    {kit.cut} · {kit.fabricWeight}
                  </p>

                  <ul className="space-y-1.5 pt-2">
                    {kit.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-xs sm:text-sm text-[#374151]"
                      >
                        <Check size={14} weight="bold" className="text-[#0047FF] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-5 border-t border-[#DCDFE5] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#555B66]">
                    PRICING MODEL
                  </span>
                  <span className="text-xs font-semibold text-[#0A0C10]">
                    {kit.minOrder}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/catalog/${kit.slug}`}
                    className="px-4 py-2.5 bg-[#FFFFFF] border border-[#0A0C10] text-[#0A0C10] hover:bg-[#F6F6F3] text-xs font-bold uppercase tracking-[0.12em] rounded-[4px] transition-colors"
                  >
                    Specs
                  </Link>
                  <Link
                    to={`/customize?template=${kit.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0A0C10] hover:bg-[#0047FF] text-white text-xs font-bold uppercase tracking-[0.12em] rounded-[4px] transition-colors"
                  >
                    <SlidersHorizontal size={15} weight="bold" />
                    Customize
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
