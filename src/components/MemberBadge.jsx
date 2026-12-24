import { useId } from "react";

/** The member's badge. The first 100 are platinum Founding Members (owner, 2026-12-24); everyone after gets the
 * dark one with the green ring. `badge` comes from the server: { number, founding }. */
export default function MemberBadge({ badge, size = 200, className = "", svgRef }) {
  const id = useId().replace(/:/g, "");
  const f = badge.founding;
  const metal = `url(#${id}m)`, ink = f ? "#141414" : "#e8e8e8";
  const teeth = Array.from({ length: 48 }, (_, i) => {
    const a = (i * Math.PI) / 24, r = i % 2 ? 90 : 98;
    return `${(100 + r * Math.sin(a)).toFixed(2)},${(100 - r * Math.cos(a)).toFixed(2)}`;
  }).join(" ");
  const label = `${f ? "Founding member" : "Member"}${badge.number ? ` number ${badge.number}` : ""}`;
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width={size} height={size} className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".28" stopColor="#b9bcc0" /><stop offset=".48" stopColor="#f7f8f9" />
          <stop offset=".7" stopColor="#8d9195" /><stop offset="1" stopColor="#e9ebed" />
        </linearGradient>
        <radialGradient id={`${id}f`} cx=".38" cy=".3" r=".85">
          {f ? <><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#d3d6d9" /><stop offset="1" stopColor="#8f9398" /></>
             : <><stop offset="0" stopColor="#2c2c2c" /><stop offset="1" stopColor="#080808" /></>}
        </radialGradient>
        <path id={`${id}t`} d="M 34 100 A 66 66 0 0 1 166 100" />
        <path id={`${id}b`} d="M 27 100 A 73 73 0 0 0 173 100" />
      </defs>
      <polygon points={teeth} fill={metal} />
      <circle cx="100" cy="100" r="86" fill="#0b0b0b" />
      <circle cx="100" cy="100" r="83" fill="none" stroke="#34d399" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="79" fill={`url(#${id}f)`} />
      <circle cx="100" cy="100" r="55" fill="none" stroke={ink} strokeOpacity=".45" strokeWidth="1.2" />
      <g fill={ink} fontFamily="'JetBrains Mono', ui-monospace, monospace" fontWeight="700" fontSize="11.5" textAnchor="middle">
        <text letterSpacing="2.4"><textPath href={`#${id}t`} startOffset="50%">{f ? "FOUNDING MEMBER" : "MEMBER"}</textPath></text>
        <text letterSpacing="1.8" fontSize="9"><textPath href={`#${id}b`} startOffset="50%">LEGENDDARY SPARKPREP</textPath></text>
      </g>
      <path d="M82 73 l-4 -17 10 7 12 -13 12 13 10 -7 -4 17 z" fill={ink} />
      <text x="100" y={badge.number ? 119 : 114} textAnchor="middle" fill={ink} fontFamily="Fraunces, Georgia, serif" fontWeight="700"
            fontSize={badge.number ? (badge.number > 999 ? 32 : 42) : 25}>{badge.number || "OWNER"}</text>
      {badge.number && <text x="100" y="138" textAnchor="middle" fill={ink} fontFamily="'JetBrains Mono', monospace" fontWeight="600" fontSize="9" letterSpacing="1">{f ? "OF 100" : "MEMBER NO."}</text>}
    </svg>
  );
}
