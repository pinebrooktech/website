import Link from "next/link";

/** The PineBrook mark and wordmark, one link to the home page. `compact` drops the wordmark (the scrolled header pill). */
export function Logo({ eager = false, onClick, className }: { eager?: boolean; onClick?: () => void; className?: string }) {
  return (
    <Link href="/" className={className ? `site-logo ${className}` : "site-logo"} aria-label="PineBrook Technologies, home" onClick={onClick}>
      <img src="/logo.webp" alt="" width={40} height={40} loading={eager ? "eager" : "lazy"} decoding="async" className="site-logo__mark" />
      <img src="/pinebrook_logo.webp" alt="" width={79} height={40} loading={eager ? "eager" : "lazy"} decoding="async" className="site-logo__word" />
    </Link>
  );
}
