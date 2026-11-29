import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from '@phosphor-icons/react';
import { SCROLL_STORY_CHAPTERS } from '../data/catalogData';

const LazyJerseyScrollCanvas = lazy(() =>
  import('./three/JerseyScrollCanvas').then((m) => ({ default: m.JerseyScrollCanvas }))
);

export function ScrollShowcaseTemplate() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const stepRefs = useRef([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const observers = [];
    stepRefs.current.forEach((el, index) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIndex(index);
            }
          });
        },
        {
          rootMargin: '-38% 0px -42% 0px',
          threshold: 0.1,
        }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const currentChapter = SCROLL_STORY_CHAPTERS[activeIndex] || SCROLL_STORY_CHAPTERS[0];

  const handleChapterJump = (idx) => {
    setActiveIndex(idx);
    const target = stepRefs.current[idx];
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
  };

  return (
    <section
      aria-label="3D Jersey Scroll Showcase"
      className="bg-[#FFFFFF] border-y border-[#E5E7EB]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="max-w-[54ch] pb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F5246] block mb-2">
            How It Comes Together
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#111827] leading-[0.98]">
            Scroll to Inspect Every Detail
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Clean Sticky 3D Preview */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="border border-[#E5E7EB] bg-[#F3F4F6] rounded-[6px] overflow-hidden">
              <div className="relative h-[360px] sm:h-[440px] lg:h-[500px] w-full">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-xs font-medium text-[#6B7280]">
                      Loading 3D Preview...
                    </div>
                  }
                >
                  <LazyJerseyScrollCanvas
                    kitConfig={currentChapter.kitPreview}
                    cameraTarget={currentChapter.cameraTarget}
                    interactive={false}
                    backgroundHex="#F3F4F6"
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              </div>

              <div className="grid grid-cols-4 border-t border-[#E5E7EB] bg-[#FFFFFF]">
                {SCROLL_STORY_CHAPTERS.map((chap, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={chap.step}
                      type="button"
                      onClick={() => handleChapterJump(idx)}
                      className={`py-3 px-3 text-left border-r last:border-r-0 border-[#E5E7EB] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0F5246] text-white'
                          : 'bg-[#FFFFFF] text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#111827]'
                      }`}
                    >
                      <span className="block text-[10px] font-mono">{chap.step}</span>
                      <span className="block text-xs font-semibold truncate mt-0.5">
                        {chap.tag.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Simple Editorial Steps */}
          <div className="lg:col-span-6 space-y-5">
            {SCROLL_STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <article
                  key={chapter.step}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  onClick={() => handleChapterJump(idx)}
                  className={`p-6 sm:p-8 rounded-[6px] border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FFFFFF] border-[#0F5246]'
                      : 'bg-[#FAFAFA] border-[#E5E7EB] hover:border-[#D1D5DB]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        isActive ? 'text-[#0F5246]' : 'text-[#6B7280]'
                      }`}
                    >
                      {chapter.step} · {chapter.tag}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {[
                        chapter.kitPreview.body,
                        chapter.kitPreview.sleeves,
                        chapter.kitPreview.collar,
                      ].map((swatch, sIdx) => (
                        <span
                          key={`${chapter.step}-${sIdx}`}
                          className="w-4 h-4 rounded-[3px] border border-[#D1D5DB] inline-block"
                          style={{ backgroundColor: swatch }}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#111827] mb-2">
                    {chapter.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                    {chapter.description}
                  </p>
                </article>
              );
            })}

            <div className="p-6 sm:p-8 rounded-[6px] bg-[#111827] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#9CA3AF] mb-1">
                  3D Customizer
                </p>
                <h3 className="font-display text-3xl font-bold uppercase tracking-tight">
                  Start Designing Your Kit
                </h3>
              </div>
              <Link
                to="/customize"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors shrink-0"
              >
                Open Studio
                <ArrowUpRight size={15} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
