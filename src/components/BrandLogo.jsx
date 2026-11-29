export function BrandLogo({ variant = 'dark', size = 'md', showTag = false }) {
  const isLightText = variant === 'light';
  const primaryFill = isLightText ? '#FFFFFF' : '#111827';
  const accentFill = '#0F5246';

  const dimensions =
    size === 'sm'
      ? { box: 'w-7 h-7', text: 'text-lg', tag: 'text-[9px]' }
      : size === 'lg'
        ? { box: 'w-10 h-10', text: 'text-2xl', tag: 'text-[10px]' }
        : { box: 'w-8 h-8', text: 'text-xl', tag: 'text-[9px]' };

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={`${dimensions.box} shrink-0`}
      >
        <rect
          x="0.5"
          y="0.5"
          width="39"
          height="39"
          rx="6"
          fill="#111827"
          stroke={isLightText ? '#374151' : '#111827'}
        />
        <path
          d="M11.5 8.5H19.5V25C19.5 28.59 16.59 31.5 13 31.5H9V26H12.8C13.52 26 14.1 25.42 14.1 24.7V8.5H11.5Z"
          fill="#FFFFFF"
        />
        <path d="M22.2 8.5H31L26.1 21.5H20.6L22.2 8.5Z" fill={accentFill} />
        <rect x="22.2" y="24.2" width="6.3" height="6.3" fill={accentFill} />
      </svg>

      <span className="inline-flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[0.06em] uppercase ${dimensions.text}`}
          style={{ color: primaryFill }}
        >
          JERSEY<span style={{ color: accentFill }}>ON</span>
        </span>
        {showTag && (
          <span
            className={`font-mono uppercase tracking-[0.2em] mt-0.5 ${dimensions.tag} ${
              isLightText ? 'text-[#9CA3AF]' : 'text-[#6B7280]'
            }`}
          >
            CUSTOM STUDIO
          </span>
        )}
      </span>
    </span>
  );
}
