import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Cube, Stack, Crosshair } from '@phosphor-icons/react';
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
      className="bg-[#0A0C10] text-white border-y border-[#232834]"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        {/* Section Header Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#232834]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#13161E] border border-[#272D3B] rounded-[4px] mb-4">
              <Cube size={14} weight="bold" className="text-[#0047FF]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D1D5DB]">
                3D Scroll Choreography Template
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.95]">
              Every Panel. Scroll to Inspect.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 bg-[#13161E] border border-[#272D3B] text-[#9CA3AF] rounded-[4px]">
              Stage Asset: Placeholder 3D Mesh (Blender .GLB Ready Boundary)
            </span>
          </div>
        </div>

        {/* Sticky 3D Stage + Scrolling Chapter Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-10 items-start">
          {/* Sticky 3D Viewport */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="border border-[#232834] bg-[#11141C] rounded-[6px] overflow-hidden">
              {/* Top Telemetry Bar */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#232834] bg-[#0D1017]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#0047FF] inline-block" />
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white">
                    CHAPTER {currentChapter.step} / 04
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                  {currentChapter.specValue}
                </span>
              </div>

              {/* 3D Canvas Stage */}
              <div className="relative h-[360px] sm:h-[440px] lg:h-[520px] w-full bg-pitch-grid">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs uppercase tracking-widest text-[#9CA3AF]">
                      Loading 3D Stage...
                    </div>
                  }
                >
                  <LazyJerseyScrollCanvas
                    kitConfig={currentChapter.kitPreview}
                    cameraTarget={currentChapter.cameraTarget}
                    interactive={false}
                    backgroundHex="#0D1017"
                    reducedMotion={reducedMotion}
                  />
                </Suspense>

                {/* Crisp Corner Crosshair Overlay */}
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0A0C10]/90 border border-[#272D3B] rounded-[4px] font-mono text-[10px] uppercase tracking-widest text-[#D1D5DB]">
                    <Crosshair size={12} className="text-[#0047FF]" />
                    {currentChapter.tag}
                  </span>
                  <span className="px-2.5 py-1 bg-[#0A0C10]/90 border border-[#272D3B] rounded-[4px] font-mono text-[10px] uppercase tracking-widest text-[#9CA3AF]">
                    Pattern: {currentChapter.kitPreview.patternId}
                  </span>
                </div>
              </div>

              {/* Chapter Quick-Jump Strip */}
              <div className="grid grid-cols-4 border-t border-[#232834] bg-[#0D1017]">
                {SCROLL_STORY_CHAPTERS.map((chap, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={chap.step}
                      type="button"
                      onClick={() => handleChapterJump(idx)}
                      className={`py-3 px-2 text-left border-r last:border-r-0 border-[#232834] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0047FF] text-white'
                          : 'bg-[#0D1017] text-[#9CA3AF] hover:bg-[#171B26] hover:text-white'
                      }`}
                    >
                      <span className="block font-mono text-[10px] uppercase tracking-widest">
                        {chap.step}
                      </span>
                      <span className="block font-display text-sm font-semibold uppercase tracking-wide truncate mt-0.5">
                        {chap.tag.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Scrolling Chapters */}
          <div className="lg:col-span-6 space-y-6 lg:space-y-10">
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
                      ? 'bg-[#151923] border-[#0047FF]'
                      : 'bg-[#0E1118] border-[#232834] hover:border-[#374054]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <span
                      className={`font-mono text-xs uppercase tracking-[0.2em] px-2.5 py-1 rounded-[4px] border ${
                        isActive
                          ? 'bg-[#0047FF] border-[#0047FF] text-white'
                          : 'bg-[#13161E] border-[#272D3B] text-[#9CA3AF]'
                      }`}
                    >
                      {chapter.step} — {chapter.tag}
                    </span>
                    <Stack
                      size={18}
                      weight="regular"
                      className={isActive ? 'text-[#0047FF]' : 'text-[#555B66]'}
                    />
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-3">
                    {chapter.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#B6BCC8] leading-relaxed mb-6">
                    {chapter.description}
                  </p>

                  <div className="pt-4 border-t border-[#232834] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-[#7C8494]">
                        {chapter.specLabel}
                      </span>
                      <span className="font-mono text-xs text-white uppercase tracking-wider">
                        {chapter.specValue}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {[
                        chapter.kitPreview.body,
                        chapter.kitPreview.sleeves,
                        chapter.kitPreview.collar,
                      ].map((swatch, sIdx) => (
                        <span
                          key={`${chapter.step}-${sIdx}`}
                          className="w-5 h-5 rounded-[3px] border border-white/25 inline-block"
                          style={{ backgroundColor: swatch }}
                          title={`Panel color ${swatch}`}
                        />
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Final Action Block at bottom of scroll narrative */}
            <div className="p-6 sm:p-8 rounded-[6px] bg-[#0047FF] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/80 mb-1">
                  READY TO CONFIGURE
                </p>
                <h3 className="font-display text-3xl font-bold uppercase tracking-tight">
                  Launch the Live 3D Studio
                </h3>
              </div>
              <Link
                to="/customize"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0A0C10] text-white font-semibold text-sm uppercase tracking-wider rounded-[4px] hover:bg-[#181C26] transition-colors shrink-0"
              >
                Open Studio
                <ArrowUpRight size={16} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
