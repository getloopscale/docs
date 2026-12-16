import { brandIcons, type BrandId } from '@/lib/brand-icons';

/** A product or company mark in one colour (currentColor), sized like the text around it by default. */
export function BrandIcon({ name, size = 16, className }: { name: BrandId; size?: number; className?: string }) {
  const icon = brandIcons[name];
  return (
    <svg
      viewBox={icon.viewBox}
      width={size}
      height={size}
      fill="currentColor"
      fillRule="evenodd"
      className={className}
      role="img"
      aria-label={icon.title}
    >
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
