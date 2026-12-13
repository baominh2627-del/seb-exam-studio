interface SebLogoIconProps {
  size?: number;
  className?: string;
}

export function SebLogoIcon({ size = 18, className = '' }: SebLogoIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Monitor / Globe SEB emblem */}
      <circle cx="15" cy="15" r="11.5" fill="#2563EB" stroke="#1E40AF" strokeWidth="1.5" />
      <ellipse cx="15" cy="15" rx="5.5" ry="11" stroke="#BFDBFE" strokeWidth="1.3" />
      <path d="M4 15H26" stroke="#BFDBFE" strokeWidth="1.3" />
      <path d="M6.5 9.5H23.5" stroke="#BFDBFE" strokeWidth="1.1" />
      <path d="M6.5 20.5H23.5" stroke="#BFDBFE" strokeWidth="1.1" />
      {/* Padlock badge bottom-right */}
      <rect x="18" y="18.5" width="11" height="9.5" rx="2" fill="#F59E0B" stroke="#92400E" strokeWidth="1.3" />
      <path
        d="M20.5 18.5V16.2C20.5 14.5 21.8 13.2 23.5 13.2C25.2 13.2 26.5 14.5 26.5 16.2V18.5"
        stroke="#92400E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="23.5" cy="23.2" r="1.3" fill="#78350F" />
    </svg>
  );
}
