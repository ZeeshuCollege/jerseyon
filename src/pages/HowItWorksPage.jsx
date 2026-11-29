import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle, Warning } from '@phosphor-icons/react';

const STEPS = [
  {
    number: '01',
    title: 'Configure Your Kit in 3D',
    detail:
      'Pick a base jersey archetype, set body, sleeve, collar, and cuff colors, apply a pattern, and position player names, numbers, and team crests.',
    note: 'Preview updates live in front, back, and side views.',
  },
  {
    number: '02',
    title: 'Submit Sizes & Quantity Breakdown',
    detail:
      'Save your design reference and enter exact size counts (e.g. S, M, L, XL, 2XL), contact details, and delivery destination.',
    note: 'Every order locks an immutable snapshot of your exact design.',
  },
  {
    number: '03',
    title: 'Confirm Quote & Manual UPI Payment',
    detail:
      'Our team reviews your order enquiry, confirms final unit pricing and lead time on WhatsApp, and shares verified UPI payment details.',
    note: 'Production begins only after payment is verified in our account.',
  },
  {
    number: '04',
    title: 'Template Mapping, Sublimation & Dispatch',
    detail:
      'Your saved configuration is mapped onto the manufacturer sublimation template with exact bleed and safe-area tolerances before printing and dispatch.',
    note: '3D previews are visualizations; factory files require the manufacturer template.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-12 lg:py-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="pb-8 border-b border-[#DCDFE5]">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0047FF] block mb-2">
            PRODUCTION WORKFLOW
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#0A0C10]">
            From 3D Concept to Matchday Kit
          </h1>
          <p className="text-sm sm:text-base text-[#555B66] mt-3 max-w-[56ch]">
            Jerseyon separates interactive 3D visualization from factory print preparation so
            clubs and teams get accurate color blocking without print guesswork.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <span className="inline-block font-mono text-xs font-bold uppercase tracking-[0.2em] px-2.5 py-1 bg-[#0A0C10] text-white rounded-[3px] mb-5">
                  STEP {step.number}
                </span>
                <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#0A0C10] mb-3">
                  {step.title}
                </h2>
                <p className="text-sm sm:text-base text-[#454B57] leading-relaxed">
                  {step.detail}
                </p>
              </div>

              <div className="pt-4 border-t border-[#DCDFE5] flex items-center gap-2 text-xs font-medium text-[#0A0C10]">
                <CheckCircle size={16} weight="bold" className="text-[#0047FF] shrink-0" />
                <span>{step.note}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-[#0A0C10] text-white rounded-[6px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-[60ch]">
            <Warning size={24} weight="bold" className="text-[#0047FF] shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-1">
                Important Print Accuracy Note
              </h2>
              <p className="text-sm text-[#B6BCC8] leading-relaxed">
                A 3D browser preview is never treated as a raw factory print file. Final
                sublimation export requires a verified manufacturer flat template specifying
                panel dimensions, bleed, seam allowance, and DPI.
              </p>
            </div>
          </div>

          <Link
            to="/customize"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors shrink-0"
          >
            Open 3D Studio
            <ArrowUpRight size={15} weight="bold" />
          </Link>
        </div>
      </div>
    </div>
  );
}
