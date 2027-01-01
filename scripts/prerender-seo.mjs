// Runs right after `craco build`. The site is a single-page app, so every route used to be served the
// homepage's index.html: crawlers that don't run JavaScript (Bing, social previews, AI search) saw the
// homepage title, description and canonical on /cover-studio and /interior-studio. This writes one
// HTML file per public route (build/cover-studio.html etc.) with that page's own title, description,
// canonical, structured data and a short readable summary. Cloudflare Pages serves /cover-studio from
// cover-studio.html, and React replaces the summary as soon as the app loads, so visitors see no change.
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://sparkprep.legenddary.com";
const BUILD = new URL("../build/", import.meta.url);
const PAGES = JSON.parse(readFileSync(new URL("../src/lib/seoPages.json", import.meta.url), "utf8"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const link = (href, text) => `<li><a style="color:#EDEDED" href="${href}">${esc(text)}</a></li>`;

const studioApp = (name, category, description, features) => ({
  "@type": "SoftwareApplication",
  name,
  applicationCategory: category,
  operatingSystem: "Web browser",
  description,
  featureList: features,
  isPartOf: { "@type": "WebSite", "@id": `${SITE}/#website`, name: "Legenddary SparkPrep", alternateName: "Legenddary SparkPrep", url: `${SITE}/` },
  publisher: { "@type": "Organization", "@id": `${SITE}/#org`, name: "Legenddary SparkPrep", alternateName: "Legenddary SparkPrep", url: `${SITE}/`, parentOrganization: { "@type": "Organization", name: "Legenddary", url: "https://legenddary.com/" } },
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: "Designing is free. The print-ready file comes with the book." },
});

const breadcrumb = (name, path) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Legenddary SparkPrep", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name, item: SITE + path },
  ],
});

const COVER_FEATURES = [
  "Full-wrap cover: front, spine and back on one canvas",
  "Sized to the exact rules of Amazon KDP, IngramSpark, Barnes & Noble Press and Lulu",
  "Spine width worked out from page count and paper",
  "30 free cover designs",
  "333 free open-license fonts",
  "Bleed, trim, spine and safe-area guides",
  "AI cover designer for front, spine and back",
  "3D book preview",
  "300 DPI print export",
];
const INTERIOR_FEATURES = [
  "Write in the editor or import a Word (.docx) file",
  "Live preview of the real printed pages",
  "11 book styles with embedded fonts",
  "Margins set to Amazon KDP, IngramSpark, Barnes & Noble Press and Lulu's own tables",
  "Chapters, scene breaks, title page and table of contents",
  "Free spell check",
  "AI spelling, grammar and wording suggestions you accept or skip one by one, free with AI credits: 50 to start, then 10 more every month (members get 500 a month)",
  "Send the pages straight into your Legenddary SparkPrep book for checking and export",
];

// Extra content per route: readable summary for the <div id="root"> placeholder and structured data.
const EXTRA = {
  "/cover-studio": {
    h1: "Free book cover maker for KDP, IngramSpark, Barnes & Noble and Lulu",
    features: COVER_FEATURES,
    schema: [
      studioApp("Legenddary SparkPrep Cover Studio", "DesignApplication", PAGES["/cover-studio"].description, COVER_FEATURES),
      breadcrumb("Cover Studio", "/cover-studio"),
    ],
  },
  "/interior-studio": {
    h1: "Free book formatting tool: write or import Word, get print-ready pages",
    features: INTERIOR_FEATURES,
    schema: [
      studioApp("Legenddary SparkPrep Interior Studio", "DesignApplication", PAGES["/interior-studio"].description, INTERIOR_FEATURES),
      breadcrumb("Interior Studio", "/interior-studio"),
    ],
  },
  // Direct addresses (Trey, 2026-12-31): /coverdesigner opens Cover Studio and /bookeditor opens Interior Studio.
  "/coverdesigner": {
    h1: "Free book cover designer: design your cover right here",
    text: [
      "This page is the cover designer itself. Pick your printer and book size, choose one of the free designs or start blank, and type your title. Front, spine and back are on one canvas, with the bleed, trim and safe lines drawn for you.",
      "It is part of Legenddary SparkPrep, the A.P.P.S. (Automated Publishing Production System). Designing is free with a free account. The print-ready cover file comes with buying the book.",
    ],
    features: COVER_FEATURES,
    schema: [
      studioApp("Legenddary SparkPrep Book Cover Designer", "DesignApplication", PAGES["/coverdesigner"].description, COVER_FEATURES),
      breadcrumb("Book Cover Designer", "/coverdesigner"),
    ],
  },
  "/bookeditor": {
    h1: "Free book editor: write and format your book right here",
    text: [
      "This page is the book editor itself. Type your book or bring in a Word file, pick a book style, and see the real printed pages beside you as you write. Page size and margins follow KDP, IngramSpark, Barnes & Noble or Lulu.",
      "It is part of Legenddary SparkPrep, the A.P.P.S. (Automated Publishing Production System). Writing and formatting are free with a free account, and AI help fixes spelling and grammar and helps with your wording. The print-ready book file comes with buying the book.",
    ],
    features: INTERIOR_FEATURES,
    schema: [
      studioApp("Legenddary SparkPrep Book Editor", "DesignApplication", PAGES["/bookeditor"].description, INTERIOR_FEATURES),
      breadcrumb("Book Editor", "/bookeditor"),
    ],
  },
  "/specs": {
    h1: "Print specs library: KDP, IngramSpark, Barnes & Noble and Lulu",
    text: [
      "Each printer has its own rules, and a file that passes at one can be sent back by another. This library shows each printer's own numbers side by side.",
      "For every trim size you can see the bleed, the safe margin, the spine width at 200 pages, the barcode area, the page range and the PDF type the printer wants. Pick a size to open it in the editor.",
    ],
    schema: [breadcrumb("Print Specs Library", "/specs")] },
  "/audit": {
    h1: "Print Failure Audit: find why your book file will be rejected",
    text: [
      "Pick your printer and book size, then upload your cover or your inside pages. PDF, JPG, PNG, TIFF and WebP files work, up to 50 MB.",
      "The check looks at page size, bleed, margins, spine width, picture sharpness (DPI), ink and color, fonts and the barcode area. It shows what is wrong, where it is, and which printer rule it breaks.",
      "The standard check covers your whole cover and 1 inside page. The Advanced Audit checks every page. The audit only finds problems. Fixing them is part of getting your book made print-ready.",
      "Free check files are erased 7 days after upload.",
    ],
    schema: [breadcrumb("Print Failure Audit", "/audit")] },
  "/pricing": {
    h1: "Legenddary SparkPrep pricing",
    text: [
      "One price covers one book: the cover, the inside pages, or both. You can write and design your book free in the book editor and Cover Studio, set up for the publisher you pick. The print-ready files come with buying the book.",
      "Members pay less per book. The membership fee does not include a book, and there is nothing to install.",
      "Every book includes a full check of every page, automatic fixes that are checked a second time, and 14 days of unlimited downloads of your print-ready files. Today's prices load on this page.",
      "AI help is free with AI credits. The book editor and the cover editor each start you with 50 free AI credits, then 10 more free every month, and members get 500 a month in each.",
    ],
    schema: [breadcrumb("Pricing", "/pricing")],
  },
  "/ebook-check": {
    h1: "Free ebook check and fix",
    text: [
      "Upload your EPUB. Legenddary SparkPrep finds what's broken, fixes what it safely can, and gives you the repaired file. No sign-up, no card.",
      "It uses EPUBCheck, the official free checker the ebook industry uses, before and after the fixes. You get a plain list of what changed and anything only you can fix. Your words are never changed.",
      "It repairs missing tables of contents, broken pages, special characters that stop a page from opening, links that go nowhere, file names that don't match, old formatting, and missing title, author or language details.",
      "What is an EPUB file? It's the standard file for ebooks. Google Docs, Apple Pages, LibreOffice and most book programs can save one. Word can't on its own, but you can open your Word file in Google Docs and save it from there. A PDF is for printing, so it's a different file.",
      "Your ebook is not kept. It is erased as soon as the check is done.",
    ],
    schema: [
      { "@type": "WebApplication", name: "Legenddary SparkPrep Ebook Check and Fix", url: SITE + "/ebook-check", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      breadcrumb("Free ebook check and fix", "/ebook-check"),
    ],
  },
  "/founders": {
    h1: "The Founders' Wall",
    text: [
      "The first 100 members of Legenddary SparkPrep each get their own stone on this wall, in the order they joined, with their name carved into it.",
      "Founding members get 20% off everything on Legenddary SparkPrep while they are members. After three paid months they're locked in for life: 20% off all Legenddary SparkPrep products and 10% off all Legenddary products, including ones not made yet.",
    ],
    schema: [breadcrumb("The Founders' Wall", "/founders")],
  },
  "/register": {
    h1: "Create your free Legenddary SparkPrep account",
    text: ["An account keeps your books, covers and inside pages in one place. Making an account is free. You only pay when you want a book fixed and exported."],
    schema: [breadcrumb("Create account", "/register")],
  },
};

const NAV = [
  link("/coverdesigner", "Free book cover designer"),
  link("/bookeditor", "Free book editor"),
  link("/cover-studio", "Cover Studio: free book cover maker"),
  link("/interior-studio", "Interior Studio: free book formatting tool"),
  link("/audit", "Print Failure Audit"),
  link("/ebook-check", "Free ebook (EPUB) check and fix"),
  link("/kdp-cover-calculator/", "KDP cover size calculator"),
  link("/book-spine-width-calculator/", "Book spine width calculator"),
  link("/", "Legenddary SparkPrep home"),
  link("/specs", "Print specs library"),
  link("/pricing", "Pricing"),
  link("/founders", "The Founders' Wall"),
  link("/tools/", "All free tools for authors"),
  link("/guides/", "Guides: fix a rejected book"),
  link("/guides/what-is-preflight-first-time-authors/", "What is preflight? For first-time authors"),
  link("/answers/", "Self-publishing questions answered"),
  link("/faq/", "Questions and help"),
].join("\n            ");

const template = readFileSync(new URL("index.html", BUILD), "utf8");

function setHead(html, path, page) {
  const url = SITE + path;
  const t = esc(page.title);
  const d = esc(page.description);
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${t}</title>`],
    [/(<meta name="description" content=")[^"]*"/, `$1${d}"`],
    [/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`],
    [/(<meta property="og:title" content=")[^"]*"/, `$1${t}"`],
    [/(<meta property="og:description" content=")[^"]*"/, `$1${d}"`],
    [/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`],
    [/(<meta name="twitter:title" content=")[^"]*"/, `$1${t}"`],
    [/(<meta name="twitter:description" content=")[^"]*"/, `$1${d}"`],
  ];
  for (const [re, to] of swaps) {
    if (!re.test(html)) throw new Error(`prerender-seo: ${re} not found in build/index.html`);
    html = html.replace(re, to);
  }
  return html;
}

let written = 0;
for (const [path, page] of Object.entries(PAGES)) {
  const extra = EXTRA[path];
  if (path === "/" || !extra) continue;
  let html = setHead(template, path, page);
  // The homepage FAQ / commercial structured data only describes the homepage.
  html = html.replace(/\s*<!-- Homepage-only structured data[\s\S]*?-->/, "").replace(/\s*<script type="application\/ld\+json" data-home-only>[\s\S]*?<\/script>/g, "");
  const ld = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": extra.schema })}</script>`;
  html = html.replace("</head>", `${ld}</head>`);
  const features = extra.features ? `<ul>${extra.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : "";
  const body = `<div id="root"><main style="max-width:760px;margin:0 auto;padding:40px 20px;color:#f2f2f2;background:#000;font-family:Segoe UI,system-ui,Arial,sans-serif;line-height:1.6">
          <h1>${esc(extra.h1)}</h1>
          <p>${esc(page.description)}</p>
          ${(extra.text || []).map((t) => `<p>${esc(t)}</p>`).join("\n          ")}
          ${features}
          <h2>More from Legenddary SparkPrep</h2>
          <ul>
            ${NAV}
          </ul>
        </main></div>`;
  const rootRe = /<div id="root">[\s\S]*?<\/main>\s*<\/div>/;
  if (!rootRe.test(html)) throw new Error("prerender-seo: readable #root block not found in build/index.html");
  html = html.replace(rootRe, body);
  writeFileSync(new URL(`${path.slice(1)}.html`, BUILD), html);
  written += 1;
}
// app.html = the plain app shell for private screens (login, editor, results, payment...). public/_redirects
// serves it for those addresses. Unknown addresses get 404.html with a real "not found" status (2026-12-23).
let shell = template
  .replace(/\s*<!-- Homepage-only structured data[\s\S]*?-->/, "")
  .replace(/\s*<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, "")
  .replace(/\s*<link rel="canonical"[^>]*>/, "")
  .replace(/<title>[^<]*<\/title>/, "<title>Legenddary SparkPrep</title>")
  .replace(/<div id="root">[\s\S]*?<\/main>\s*<\/div>/, '<div id="root"></div>');
shell = /<meta name="robots"[^>]*>/.test(shell)
  ? shell.replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow">')
  : shell.replace("</head>", '<meta name="robots" content="noindex, nofollow"></head>');
writeFileSync(new URL("app.html", BUILD), shell);
console.log(`prerender-seo: wrote ${written} page(s)`);
