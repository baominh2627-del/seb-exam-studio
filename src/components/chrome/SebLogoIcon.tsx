import sebLogoUrl from '../../assets/seb-logo.png';

interface SebLogoIconProps {
  size?: number;
  className?: string;
}

export function SebLogoIcon({ size = 26, className = '' }: SebLogoIconProps) {
  return (
    <img
      src={sebLogoUrl}
      width={size}
      height={size}
      alt="Safe Exam Browser"
      draggable={false}
      className={`object-contain select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
