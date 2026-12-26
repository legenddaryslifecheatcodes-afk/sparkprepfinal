# The smaller Legenddary sites on Cloudflare

Cloudflare builds each one from the branch `sparkprep-logo-and-ai-gating`, only when its own files change.
The main SparkPrep site uses `wrangler.jsonc` in the project root instead.

| Cloudflare name | Address | Files |
| --- | --- | --- |
| sparkprep-landing | sparkpreplanding.legenddary.com | content/landing-sites/ (generated into sites/landing) |
| sparkprep-landing-fix | sparkpreplandingfix.legenddary.com | content/landing-sites/ |
| sparkprep-landing-covers | sparkpreplandingcovers.legenddary.com | content/landing-sites/ |
| sparkprep-landing-errors | sparkpreplandingerrors.legenddary.com | content/landing-sites/ |
| sparkprep-landing-new-author | sparkpreplandingnewauthor.legenddary.com | content/landing-sites/ |
| legenddary-home | www.legenddary.com | legenddary-home/ |
| legenddary-shop | shop.legenddary.com | legenddary-shop/ |
| sparkprep-ai | (no page: the free AI behind the cover designer, writing help and chat) | cloudflare/ai-helper/ |

`sparkprep-ai` runs on Cloudflare's free daily AI allowance (10,000 units, starts over at 00:00 UTC). Everything on the
account shares it: visitors, the chat, and **our own tests**. Keep AI tests tiny, or the chat and cover designer go quiet
for real visitors until the reset (this happened on 2026-12-26).

Build: `node scripts/build-cloudflare-site.mjs <name>`. Publish: `npx wrangler deploy --config cloudflare/<name>.jsonc`.

The shop's cart emails each order. That email address is not in GitHub (this project is public): it is the build
variable `ORDER_EMAIL` on the legenddary-shop Worker. The build stops if it is missing.
