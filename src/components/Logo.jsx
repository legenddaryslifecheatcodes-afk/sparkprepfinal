/**
 * Legenddary brand lockup — anchored to the official gold+silver "LD" monogram.
 * All rendering uses the master PNG at /brand/legenddary-mark.png (+ /brand/legenddary-logo.png for the full lockup).
 */

export function LogoMark({ size = 32, className = "" }) {
  return (
    <img
      src="/brand/legenddary-mark.png"
      alt="Legenddary"
      width={size}
      height={size}
      className={`inline-block object-contain shrink-0 ${className}`}
      style={{ width: size, height: size, filter: "grayscale(1) brightness(1.8)" }}
      draggable={false}
      data-testid="legenddary-mark"
    />
  );
}

/** The parent company, on purpose small and quiet (owner, 2026-12-25: SparkPrep's logo is the big one everywhere). */
export function ParentMark({ dark = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${dark ? "text-neutral-400" : "text-neutral-500"} ${className}`} data-testid="brand-logo">
      <LogoMark size={16} />
      <span className="font-display font-bold text-[10px] tracking-[0.18em] leading-none">LEGENDDARY</span>
    </span>
  );
}

/** SparkPrep's own main logo: the big one, on every page. */
export function SparkPrepLogo({ height = 40, className = "", dark = true }) {
  return (
    <img
      src={height > 110 ? "/brand/sparkprep-logo-platinum-clear.webp" : "/brand/sparkprep-logo-platinum-small.webp"}
      alt="Legenddary's SparkPrep: The Evolution of Self-Publishing"
      className={`block object-contain max-w-none ${className}`}
      style={{ height, width: "auto", filter: dark ? undefined : "brightness(0.45)" }}
      draggable={false}
      data-testid="sparkprep-main-logo"
    />
  );
}

/** Full brand lockup image (mark + "LEGENDDARY" + tagline). Use for hero/marketing/emails. */
export function LogoLockup({ className = "", width }) {
  return (
    <img
      src="/brand/legenddary-logo.png"
      alt="Legenddary — Publish · Automate · Elevate"
      className={`block object-contain ${className}`}
      style={width ? { width, height: "auto" } : undefined}
      draggable={false}
      data-testid="legenddary-lockup"
    />
  );
}
