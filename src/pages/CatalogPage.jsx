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
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-8 border-b border-[#E5E7EB] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F5246] block mb-2">
              Catalog
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#111827]">
              Base Jersey Cuts
            </h1>
            <p className="text-sm sm:text-base text-[#4B5563] mt-2 max-w-[52ch]">
              Select a starting jersey style, inspect fabric details, and customize it in 3D.
            </p>
          </div>

          <Link
            to="/customize"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors self-start"
          >
            Open 3D Studio
            <ArrowUpRight size={14} weight="bold" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 py-6">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-[4px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111827] text-white border-[#111827]'
                    : 'bg-[#FFFFFF] text-[#374151] border-[#E5E7EB] hover:border-[#111827]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredKits.map((kit) => (
            <article
              key={kit.id}
              className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#111827] transition-colors"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 h-48 bg-[#F3F4F6] rounded-[4px] flex items-center justify-center">
                  <svg viewBox="0 0 180 150" className="w-32 h-32" aria-hidden="true">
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
                      fontSize="30"
                      fontWeight="700"
                      fontFamily="Barlow Condensed, sans-serif"
                    >
                      {kit.presetConfig.playerNumber}
                    </text>
                  </svg>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 bg-[#F3F4F6] rounded-[4px] text-[#4B5563]">
                      {kit.category}
                    </span>
                    <span className="text-xs text-[#6B7280]">{kit.sleeves}</span>
                  </div>

                  <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#111827]">
                    {kit.name}
                  </h2>

                  <p className="text-xs text-[#6B7280]">
                    {kit.cut} · {kit.fabricWeight}
                  </p>

                  <ul className="space-y-1.5 pt-2">
                    {kit.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-xs sm:text-sm text-[#374151]"
                      >
                        <Check size={14} weight="bold" className="text-[#0F5246] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#6B7280]">
                    Pricing
                  </span>
                  <span className="text-xs font-semibold text-[#111827]">{kit.minOrder}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/catalog/${kit.slug}`}
                    className="px-4 py-2 bg-[#FFFFFF] border border-[#D1D5DB] text-[#111827] hover:bg-[#F3F4F6] text-xs font-semibold rounded-[4px] transition-colors"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/customize?template=${kit.slug}`}
                    className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold rounded-[4px] transition-colors"
                  >
                    <SlidersHorizontal size={14} weight="bold" />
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
