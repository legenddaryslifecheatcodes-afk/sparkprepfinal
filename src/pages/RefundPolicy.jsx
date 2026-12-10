import { Link } from "react-router-dom";
import Nav from "@/components/Nav";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-display font-black text-3xl md:text-4xl mb-2">
          SparkPrep Refund Policy
        </h1>
        <p className="text-xs font-mono-spec tracking-widest uppercase text-neutral-500 mb-10">
          Effective December 2024 &middot; Last updated December 2026
        </p>

        <div className="prose prose-invert prose-sm max-w-none space-y-8 text-neutral-300 leading-relaxed">

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              Our Commitment to You
            </h2>
            <p>
              SparkPrep is a digital file-preparation service for self-published authors. We take
              your book files seriously. When you upload a file, our system analyzes it for
              compliance issues across major publishing platforms and works to identify and correct
              problems within our supported repair capabilities.
            </p>
          </section>

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              The SparkPrep File-Fix Guarantee
            </h2>
            <p>
              We stand behind our service. When an uploaded book file contains issues within
              SparkPrep's supported repair capabilities, we will work to identify and correct
              those issues until the file passes the applicable technical checks. This is our
              commitment to delivering the service you paid for — a guarantee that we will put
              in the work to get your file right.
            </p>
            <p className="mt-3">
              <strong className="text-white">What this means:</strong> If SparkPrep's automated
              checks identify fixable issues in your file, we will continue working on those issues
              as part of your purchase. You are not paying for a single attempt — you are paying
              for a result within our supported capabilities.
            </p>
            <p className="mt-3">
              <strong className="text-white">What this does not mean:</strong> The File-Fix
              Guarantee is a service guarantee, not a money-back guarantee. It represents our
              commitment to doing the work, not a promise of a refund if you are unsatisfied.
            </p>
          </section>

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              General Refund Policy
            </h2>
            <p>
              Because SparkPrep provides digital file-processing services, all purchases are
              generally non-refundable once processing has begun. When you submit a file for
              processing, our system immediately begins analyzing and working on your book.
              This work cannot be undone or returned.
            </p>
            <p className="mt-3">This applies to:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Book Pass purchases (one-time and membership-priced)</li>
              <li>SparkPrep Membership subscriptions</li>
              <li>Audit purchases (Standard and Advanced)</li>
              <li>Any other paid SparkPrep services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              Exceptions
            </h2>
            <p>
              We understand that situations vary. Refund exceptions are handled on a case-by-case
              basis at the sole discretion of SparkPrep management. If you believe your situation
              warrants an exception, please contact us and describe what happened. We will review
              your case and respond promptly.
            </p>
            <p className="mt-3">
              Examples of situations where we may consider an exception include, but are not
              limited to:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>A technical error on our end prevented your file from being processed at all</li>
              <li>You were charged multiple times for the same service due to a system error</li>
              <li>A service you paid for was never delivered and cannot be delivered</li>
            </ul>
            <p className="mt-3 text-neutral-400 text-xs">
              The decision to grant or deny a refund exception rests entirely with SparkPrep
              management. Granting an exception in one case does not create an obligation to grant
              one in similar future cases.
            </p>
          </section>

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              What If SparkPrep Cannot Resolve Your Issue?
            </h2>
            <p>
              Some file issues fall outside SparkPrep's supported capabilities. This includes
              files that are severely corrupted, files in unsupported formats, or issues that
              require manual design work beyond automated repair. If we determine that your file's
              issues are outside our supported capabilities, we will tell you clearly and explain
              what we found.
            </p>
            <p className="mt-3">If you encounter a problem:</p>
            <ol className="list-decimal pl-5 mt-2 space-y-1">
              <li>Contact us at <span className="text-[#D4AF37]">support@legenddary.com</span> with your account email and a description of the issue</li>
              <li>Include the file name and any error messages you received</li>
              <li>Our team will review your case and determine the appropriate next steps</li>
            </ol>
          </section>

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              Subscriptions
            </h2>
            <p>
              SparkPrep Membership subscriptions renew monthly. You may cancel your membership at
              any time through your account settings. Cancellation takes effect at the end of your
              current billing period — you will retain access to membership benefits until then.
              We do not issue prorated refunds for partial billing periods.
            </p>
          </section>

          <section>
            <h2 className="text-white font-display font-bold text-xl mb-3">
              Your Legal Rights
            </h2>
            <p>
              Nothing in this policy is intended to limit or override any rights you may have
              under applicable consumer protection laws in your jurisdiction. If any provision of
              this policy conflicts with mandatory consumer protection rights where you live, those
              rights prevail.
            </p>
          </section>

          <section className="border-t border-neutral-800 pt-8">
            <p className="text-neutral-500 text-xs">
              Questions about this policy? Contact us at{" "}
              <span className="text-[#D4AF37]">support@legenddary.com</span>.
              SparkPrep is a product of{" "}
              <a href="https://legenddary.com" className="text-[#D4AF37] hover:underline" target="_blank" rel="noopener noreferrer">
                Legenddary
              </a>.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-neutral-900 py-8">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <Link to="/" className="text-xs text-neutral-600 hover:text-neutral-400 font-mono-spec tracking-widest uppercase">
            &larr; Back to SparkPrep
          </Link>
        </div>
      </footer>
    </div>
  );
}
