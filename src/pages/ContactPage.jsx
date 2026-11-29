import { useState } from 'react';
import { ChatCircleDots, CheckCircle, EnvelopeSimple, PaperPlaneTilt } from '@phosphor-icons/react';
import { SITE_META } from '../data/catalogData';

export function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    whatsapp: '',
    email: '',
    teamSize: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const whatsappDigits = SITE_META.whatsappNumberEnv.replace(/\D/g, '');
  const hasWhatsapp = whatsappDigits.length >= 8;

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your full name.';
    if (!form.whatsapp.trim() || form.whatsapp.replace(/\D/g, '').length < 8) {
      nextErrors.whatsapp = 'Please enter a valid WhatsApp number with country code.';
    }
    if (!form.message.trim()) {
      nextErrors.message = 'Please share your kit idea, sport, or expected quantity.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-12 lg:py-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-8 border-b border-[#DCDFE5] mb-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0047FF] block mb-2">
            STUDIO CONTACT
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#0A0C10]">
            Talk to the Jerseyon Team
          </h1>
          <p className="text-sm sm:text-base text-[#555B66] mt-2 max-w-[52ch]">
            Questions about squad sizing, crest artwork, or turnaround? Reach us directly or
            leave your project brief below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <ChatCircleDots size={20} weight="bold" className="text-[#0047FF]" />
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  WhatsApp Direct
                </h2>
              </div>
              <p className="text-sm text-[#555B66] leading-relaxed">
                Primary channel for quote confirmation, manual UPI verification details, and
                production updates.
              </p>
              {hasWhatsapp ? (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    'Hello Jerseyon, I would like to enquire about custom jerseys.'
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0A0C10] hover:bg-[#0047FF] text-white text-xs font-bold uppercase tracking-wider rounded-[4px] transition-colors"
                >
                  Open WhatsApp Chat
                </a>
              ) : (
                <div className="p-3 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] font-mono text-xs text-[#555B66]">
                  Set <code className="text-[#0A0C10]">VITE_WHATSAPP_NUMBER</code> in{' '}
                  <code className="text-[#0A0C10]">.env.local</code> to activate live WhatsApp
                  links.
                </div>
              )}
            </div>

            <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <EnvelopeSimple size={20} weight="bold" className="text-[#0047FF]" />
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  Email Enquiries
                </h2>
              </div>
              <p className="text-sm text-[#555B66]">
                Automated transactional email (Resend) remains disabled until your verified
                sending domain is connected.
              </p>
              <p className="font-mono text-xs text-[#0A0C10]">{SITE_META.supportEmail}</p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle size={40} weight="bold" className="text-[#0047FF] mx-auto" />
                <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  Enquiry Preview Validated
                </h2>
                <p className="text-sm text-[#555B66] max-w-[44ch] mx-auto">
                  Your form passed client-side validation. In Phase 5, this submits directly
                  to the server-validated Supabase Edge Function and generates an order
                  reference.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', whatsapp: '', email: '', teamSize: '', message: '' });
                  }}
                  className="px-5 py-2.5 bg-[#0A0C10] text-white text-xs font-bold uppercase tracking-wider rounded-[4px] cursor-pointer"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="border-b border-[#DCDFE5] pb-4">
                  <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                    Project Brief Form (Static Phase 1 Preview)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm text-[#0A0C10]"
                    />
                    {errors.name && (
                      <p className="text-xs font-medium text-[#E1261C]">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-whatsapp"
                      className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                    >
                      WhatsApp Number *
                    </label>
                    <input
                      id="contact-whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm text-[#0A0C10]"
                    />
                    {errors.whatsapp && (
                      <p className="text-xs font-medium text-[#E1261C]">{errors.whatsapp}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm text-[#0A0C10]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-qty"
                      className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                    >
                      Estimated Kit Quantity
                    </label>
                    <input
                      id="contact-qty"
                      type="text"
                      value={form.teamSize}
                      onChange={(e) => setForm({ ...form, teamSize: e.target.value })}
                      placeholder="e.g. 15 players"
                      className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm text-[#0A0C10]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold uppercase tracking-wider text-[#0A0C10]"
                  >
                    Kit Requirements *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F6F6F3] border border-[#DCDFE5] rounded-[4px] text-sm text-[#0A0C10]"
                  />
                  {errors.message && (
                    <p className="text-xs font-medium text-[#E1261C]">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0047FF] hover:bg-[#0039CC] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px] transition-colors cursor-pointer"
                >
                  <PaperPlaneTilt size={15} weight="bold" />
                  Validate Enquiry Preview
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
