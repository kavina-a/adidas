import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "light" | "whatsapp" | "accent" | "outline-light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-pill font-ui font-bold leading-none whitespace-nowrap select-none transition-[transform,background-color,color,box-shadow,opacity] duration-150 ease-out active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink-3",
  secondary: "bg-white text-ink border-2 border-ink hover:bg-canvas",
  ghost: "bg-transparent text-ink hover:bg-ink/5",
  light: "bg-white text-ink hover:bg-white/90",
  whatsapp: "bg-[#25d366] text-ink hover:bg-[#3ee27c]",
  accent: "bg-accent-2 text-ink hover:brightness-95",
  "outline-light": "border-2 border-white/45 bg-transparent text-white hover:bg-white/10",
};
const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-6 text-[15px]",
  lg: "min-h-14 px-7 text-base",
};

export function buttonClasses(opts: { variant?: Variant; size?: Size; full?: boolean; className?: string } = {}) {
  const { variant = "primary", size = "md", full, className } = opts;
  return cn(base, variants[variant], sizes[size], full && "w-full", className);
}

type CommonProps = { variant?: Variant; size?: Size; full?: boolean; children: ReactNode };

export function Button({
  variant,
  size,
  full,
  className,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClasses({ variant, size, full, className })} {...rest} />;
}

export function ButtonLink({
  variant,
  size,
  full,
  className,
  href,
  external,
  ...rest
}: CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; external?: boolean }) {
  const cls = buttonClasses({ variant, size, full, className });
  if (external) {
    return <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest} />;
  }
  return <Link href={href} className={cls} {...rest} />;
}
