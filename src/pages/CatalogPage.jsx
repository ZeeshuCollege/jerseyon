import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from '@phosphor-icons/react';
import { useCatalogData } from '../hooks/useCatalogData';

export function CatalogPage() {
  const { products } = useCatalogData();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [favorites, setFavorites] = useState([]);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filteredKits = useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((kit) => kit.category === selectedCategory);
  }, [products, selectedCategory]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-xl mx-auto mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
            Our Collections
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] mt-2">
            Premium sportswear. Made for every player.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((category) => {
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
          {filteredKits.map((kit) => {
            const isFav = favorites.includes(kit.id);
            return (
              <article
                key={kit.id}
                className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col hover:border-[#111111] transition-colors"
              >
                <div className="relative h-60 bg-[#F4F5F7] flex items-center justify-center p-4">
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
                    <svg viewBox="0 0 180 150" className="w-40 h-40" aria-hidden="true">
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
                      <polygon points="72,25 90,42 108,25" fill={kit.presetConfig.collar} />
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
                    className="px-3.5 py-1.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-full transition-colors"
                  >
                    Customize
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
