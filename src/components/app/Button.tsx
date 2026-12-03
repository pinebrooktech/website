import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "cta" | "outline" | "ghost";
  size?: "md" | "lg";
  iconRight?: boolean;
};

export function Button({ variant = "primary", size = "md", iconRight, className, children, ...rest }: Props) {
  return (
    <button type="button" {...rest} className={["pb-btn", `pb-btn--${variant}`, `pb-btn--${size}`, className].filter(Boolean).join(" ")}>
      {children}
      {iconRight ? (
        <span className="pb-btn__icon">
          <svg
            aria-hidden
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      ) : null}
    </button>
  );
}
