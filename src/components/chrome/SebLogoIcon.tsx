interface SebLogoIconProps {
  size?: number;
  className?: string;
}

/**
 * Classic Safe Exam Browser (SEB) emblem:
 * Metallic arched shackle + vivid blue padlock body with white globe wireframe inside.
 */
export function SebLogoIcon({ size = 24, className = '' }: SebLogoIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sebBodyGrad" x1="6" y1="13" x2="30" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2889D8" />
          <stop offset="100%" stopColor="#14589E" />
        </linearGradient>
        <linearGradient id="sebShackleGrad" x1="11" y1="3" x2="25" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A9B3BE" />
          <stop offset="50%" stopColor="#D7DEE6" />
          <stop offset="100%" stopColor="#7C8794" />
        </linearGradient>
      </defs>

      {/* Padlock metallic shackle */}
      <path
        d="M11.5 14.5V10.2C11.5 6.5 14.4 3.5 18 3.5C21.6 3.5 24.5 6.5 24.5 10.2V14.5"
        stroke="url(#sebShackleGrad)"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M11.5 14.5V10.2C11.5 6.5 14.4 3.5 18 3.5C21.6 3.5 24.5 6.5 24.5 10.2V14.5"
        stroke="#5E6873"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Blue padlock body */}
      <rect
        x="5.5"
        y="13.5"
        width="25"
        height="19.5"
        rx="3.2"
        fill="url(#sebBodyGrad)"
        stroke="#0F4680"
        strokeWidth="1.2"
      />

      {/* Inner globe wireframe emblem */}
      <circle cx="18" cy="23.2" r="6.8" stroke="#FFFFFF" strokeWidth="1.35" opacity="0.95" />
      <ellipse cx="18" cy="23.2" rx="3.3" ry="6.8" stroke="#FFFFFF" strokeWidth="1.15" opacity="0.9" />
      <path d="M11.4 23.2H24.6" stroke="#FFFFFF" strokeWidth="1.15" opacity="0.9" />
      <path d="M12.6 19.7H23.4" stroke="#FFFFFF" strokeWidth="0.95" opacity="0.8" />
      <path d="M12.6 26.7H23.4" stroke="#FFFFFF" strokeWidth="0.95" opacity="0.8" />
    </svg>
  );
}
