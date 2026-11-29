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
      nextErrors.message = 'Please share your kit idea or expected quantity.';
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
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
            Contact JERSEYON
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] mt-2">
            Questions about team sizing, logos, or delivery? Reach out anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#F4F5F7] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <ChatCircleDots size={20} weight="bold" className="text-[#111111]" />
                <h2 className="text-lg font-bold text-[#111111]">WhatsApp</h2>
              </div>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                Fastest way to confirm quotes, sizing, and production updates.
              </p>
              {hasWhatsapp ? (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    'Hello JERSEYON, I would like to enquire about custom jerseys.'
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-full transition-colors"
                >
                  Open WhatsApp
                </a>
              ) : (
                <div className="p-3 bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg text-xs text-[#6B7280]">
                  Set <code>VITE_WHATSAPP_NUMBER</code> in <code>.env.local</code> to enable
                  WhatsApp chat links.
                </div>
              )}
            </div>

            <div className="bg-[#F4F5F7] rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2.5">
                <EnvelopeSimple size={20} weight="bold" className="text-[#111111]" />
                <h2 className="text-lg font-bold text-[#111111]">Email</h2>
              </div>
              <p className="text-sm text-[#4B5563]">{SITE_META.supportEmail}</p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle size={40} weight="fill" className="text-[#111111] mx-auto" />
                <h2 className="text-2xl font-bold text-[#111111]">Message Validated</h2>
                <p className="text-sm text-[#4B5563] max-w-[42ch] mx-auto">
                  Thanks for reaching out. To submit a jersey design with exact sizes, use the
                  3D Customizer order flow.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', whatsapp: '', email: '', teamSize: '', message: '' });
                  }}
                  className="px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold rounded-full cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <h2 className="text-lg font-bold text-[#111111] border-b border-[#F3F4F6] pb-3">
                  Send a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#111111]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                    {errors.name && (
                      <p className="text-xs font-medium text-[#DC2626]">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-whatsapp"
                      className="block text-xs font-semibold text-[#111111]"
                    >
                      WhatsApp Number *
                    </label>
                    <input
                      id="contact-whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                    {errors.whatsapp && (
                      <p className="text-xs font-medium text-[#DC2626]">{errors.whatsapp}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#111111]"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-qty"
                      className="block text-xs font-semibold text-[#111111]"
                    >
                      Estimated Quantity
                    </label>
                    <input
                      id="contact-qty"
                      type="text"
                      value={form.teamSize}
                      onChange={(e) => setForm({ ...form, teamSize: e.target.value })}
                      placeholder="e.g. 15 kits"
                      className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#111111]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D1D5DB] rounded-lg text-sm"
                  />
                  {errors.message && (
                    <p className="text-xs font-medium text-[#DC2626]">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <PaperPlaneTilt size={15} weight="bold" />
                  Send Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
