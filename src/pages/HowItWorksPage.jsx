import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle } from '@phosphor-icons/react';

const STEPS = [
  {
    number: '01',
    title: 'Design in 3D',
    detail:
      'Pick a base cut, set panel colors, apply a pattern, upload your crest, and preview player names and numbers.',
    note: 'Instant front, back, and side views.',
  },
  {
    number: '02',
    title: 'Enter Squad Sizes',
    detail:
      'Save your design reference and submit exact quantities across XS–3XL along with your WhatsApp contact.',
    note: 'Your exact design snapshot is attached to the enquiry.',
  },
  {
    number: '03',
    title: 'Confirm Quote & UPI',
    detail:
      'We confirm final pricing and turnaround on WhatsApp and provide verified UPI details before production starts.',
    note: 'No automated charges before quote review.',
  },
  {
    number: '04',
    title: 'Production & Delivery',
    detail:
      'Your design is mapped onto the verified manufacturer sublimation template, printed, inspected, and dispatched.',
    note: 'Factory files follow exact template bleed and sizing specs.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="pb-8 border-b border-[#E5E7EB]">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F5246] block mb-2">
            Process
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#111827]">
            How Custom Orders Work
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563] mt-3 max-w-[54ch]">
            A simple four-step workflow from 3D concept to team delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <span className="inline-block text-xs font-semibold px-2.5 py-1 bg-[#F3F4F6] text-[#111827] rounded-[4px] mb-4">
                  Step {step.number}
                </span>
                <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#111827] mb-2">
                  {step.title}
                </h2>
                <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                  {step.detail}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] flex items-center gap-2 text-xs font-medium text-[#111827]">
                <CheckCircle size={16} weight="bold" className="text-[#0F5246] shrink-0" />
                <span>{step.note}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-[#111827] text-white rounded-[6px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight mb-1">
              Ready to Design Your Kit?
            </h2>
            <p className="text-sm text-[#9CA3AF]">
              Open the 3D studio and build your team colorway in minutes.
            </p>
          </div>

          <Link
            to="/customize"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] transition-colors shrink-0"
          >
            Open 3D Studio
            <ArrowUpRight size={14} weight="bold" />
          </Link>
        </div>
      </div>
    </div>
  );
}
