import { Link } from "react-router-dom";
import MemberBadge from "@/components/MemberBadge";
import { money } from "@/lib/pricing";

/** The founding-member offer: first 100 members, 20% off while they stay, for life after 3 paid months. Every number comes from the server,
 * and "left" is the real count. */
export default function FoundingOffer({ founding, className = "", big = false }) {
  return (
    <div className={`flex flex-col items-center gap-5 text-center ${big ? "" : "sm:flex-row sm:text-left"} ${className}`} data-testid="founding-offer">
      <MemberBadge badge={{ number: founding.total - founding.left + 1, founding: true }} size={big ? 170 : 104} className="flex-none" />
      <div>
        <div className={`font-semibold text-white ${big ? "text-2xl" : "text-lg"} leading-tight`}>First {founding.total} founding members get {founding.percent}% off everything on Legenddary SparkPrep.</div>
        <p className="text-sm text-neutral-300 mt-2">
          Membership {money(founding.price_cents)} a month. Every book {money(founding.book_price_cents)}. Plus your own numbered platinum badge and your name carved into <Link to="/founders" className="underline hover:text-white">the Founders' Wall</Link>.
          <strong className="text-emerald-300"> {founding.left} {founding.left === 1 ? "spot" : "spots"} left.</strong>
        </p>
        <p className="text-xs text-neutral-400 mt-1.5">Stay {founding.stone_months} paid months and you're locked in for life: {founding.percent}% off all Legenddary SparkPrep products and 10% off all Legenddary products, including ones not made yet, even if you cancel later. Leave before that and it's gone for good.</p>
      </div>
    </div>
  );
}
