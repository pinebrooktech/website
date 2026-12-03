/** A service's icon, drawn from the catalogue's icon key (the path of a 24 by 24 stroke icon). Decorative. Server-safe. */
export function ServiceIcon({ icon, className, strokeWidth = 1.5 }: { icon: string; className?: string; strokeWidth?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={icon} />
    </svg>
  );
}
