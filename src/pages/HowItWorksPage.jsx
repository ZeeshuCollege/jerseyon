import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react';

const STEPS = [
  {
    number: '01',
    title: 'Design in 3D',
    detail:
      'Pick a base cut, customize patterns, colors, collar styles, crests, and player names in real time.',
    note: 'Instant front and back previews.',
  },
  {
    number: '02',
    title: 'Submit Squad Sizes',
    detail:
      'Save your design reference and submit quantities across XS–3XL with your WhatsApp contact.',
    note: 'Your exact design snapshot stays attached to your order.',
  },
  {
    number: '03',
    title: 'Confirm Quote & UPI',
    detail:
      'We confirm final pricing and turnaround on WhatsApp and share verified UPI details before production.',
    note: 'No automated charges before quote review.',
  },
  {
    number: '04',
    title: 'Production & Delivery',
    detail:
      'Your design is mapped onto the verified manufacturer template, printed, quality-checked, and dispatched.',
    note: 'Delivered across India.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
            About JERSEYON
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] mt-3">
            Your Team. Your Design. Your Jersey. From live 3D customization to matchday delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <span className="inline-block text-xs font-bold px-3 py-1 bg-[#F4F5F7] text-[#111111] rounded-full mb-4">
                  Step {step.number}
                </span>
                <h2 className="text-2xl font-bold text-[#111111] mb-2">{step.title}</h2>
                <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                  {step.detail}
                </p>
              </div>

              <div className="pt-4 border-t border-[#F3F4F6] flex items-center gap-2 text-xs font-medium text-[#111111]">
                <CheckCircle size={16} weight="fill" className="text-[#111111] shrink-0" />
                <span>{step.note}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-[#F4F5F7] rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mb-1">
              Ready to Design Your Kit?
            </h2>
            <p className="text-sm text-[#4B5563]">
              Open the 3D customizer and build your team jersey in minutes.
            </p>
          </div>

          <Link
            to="/customize"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-full transition-colors shrink-0"
          >
            Start Customizing
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>
      </div>
    </div>
  );
}
