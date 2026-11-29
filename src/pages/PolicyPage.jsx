const POLICIES = {
  privacy: {
    eyebrow: 'LEGAL / PRIVACY',
    title: 'Privacy Policy',
    updated: 'Phase 1 Foundation Policy',
    sections: [
      {
        heading: '1. Data We Collect',
        body: 'When you submit a custom jersey enquiry or order, Jerseyon collects only the contact details (name, WhatsApp number, optional email, delivery address) and kit specifications (size breakdown, player names/numbers, and uploaded logo assets) needed to fulfill your order.',
      },
      {
        heading: '2. Uploaded Logos & Artwork',
        body: 'Customer logos uploaded for jersey customization are stored strictly for previewing and producing your requested garments. Only permitted raster formats (PNG, JPG, WebP) are accepted.',
      },
      {
        heading: '3. Order Confidentiality & Access Control',
        body: 'Customer order records and design snapshots are restricted to verified administrators. Public visitors cannot browse or query another customer’s orders.',
      },
    ],
  },
  terms: {
    eyebrow: 'LEGAL / TERMS',
    title: 'Terms & Conditions',
    updated: 'Phase 1 Foundation Terms',
    sections: [
      {
        heading: '1. Custom Made-to-Order Products',
        body: 'All custom-configured jerseys are produced specifically according to your approved color, pattern, size breakdown, and player numbering specifications.',
      },
      {
        heading: '2. 3D Preview vs. Print Output',
        body: 'The interactive 3D viewer is a visual design aid. Final production alignment, color calibration, and bleed tolerances follow the verified manufacturer sublimation template.',
      },
      {
        heading: '3. Quotes & Manual Payment Verification',
        body: 'Submitted enquiries receive a confirmed quote and payment instructions via official Jerseyon communication channels. Orders enter production only after payment is verified.',
      },
    ],
  },
  shipping: {
    eyebrow: 'LEGAL / FULFILLMENT',
    title: 'Shipping & Returns Policy',
    updated: 'Phase 1 Fulfillment Policy',
    sections: [
      {
        heading: '1. Production Timeline',
        body: 'Production schedules are confirmed at quote acceptance based on order quantity, customization complexity, and current print queue capacity.',
      },
      {
        heading: '2. Cancellations',
        body: 'Because custom kits enter sublimation and cut-and-sew production specifically for your roster, cancellations are only possible before production release.',
      },
      {
        heading: '3. Defective or Misprinted Items',
        body: 'If delivered garments arrive with manufacturing defects or verifiable print errors deviating from your approved order snapshot, contact Jerseyon on WhatsApp with order reference and photos within 7 days of delivery for remediation.',
      },
    ],
  },
};

export function PolicyPage({ type = 'privacy' }) {
  const doc = POLICIES[type] || POLICIES.privacy;

  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] py-12 lg:py-16">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-6 sm:p-10 space-y-8">
          <div className="border-b border-[#DCDFE5] pb-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0047FF] block mb-2">
              {doc.eyebrow}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#0A0C10]">
              {doc.title}
            </h1>
            <p className="font-mono text-xs text-[#555B66] mt-2">{doc.updated}</p>
          </div>

          <div className="space-y-6">
            {doc.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#0A0C10]">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base text-[#454B57] leading-relaxed">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
