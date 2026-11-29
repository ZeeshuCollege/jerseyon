export function BrandLogo({ variant = 'dark', size = 'md' }) {
  const isLightText = variant === 'light';
  const fill = isLightText ? '#FFFFFF' : '#111111';

  const dimensions =
    size === 'sm'
      ? { icon: 'w-6 h-6', text: 'text-base' }
      : size === 'lg'
        ? { icon: 'w-8 h-8', text: 'text-2xl' }
        : { icon: 'w-7 h-7', text: 'text-xl' };

  return (
    <span className="inline-flex items-center gap-2 select-none">
      {/* Dynamic slanted speed mark inspired by the JERSEYON showcase UI */}
      <svg
        viewBox="0 0 36 28"
        fill="none"
        aria-hidden="true"
        className={`${dimensions.icon} shrink-0`}
      >
        <path d="M7.5 3H13.5L8.2 25H2.2L7.5 3Z" fill={fill} />
        <path d="M16.8 3H30.5L19.4 14L27.8 25H20.4L13.2 14L16.8 3Z" fill={fill} />
      </svg>

      <span
        className={`font-sans font-extrabold italic tracking-tight uppercase leading-none ${dimensions.text}`}
        style={{ color: fill }}
      >
        JERSEYON
      </span>
    </span>
  );
}
