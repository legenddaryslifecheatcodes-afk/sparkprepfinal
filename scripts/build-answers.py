import json, html, sys
ROOT = sys.argv[1]
B = "https://sparkprep.legenddary.com"
QA = [
 ("what-is-apps","What is an Automated Publishing Production System?",
  "An Automated Publishing Production System (A.P.P.S.) is one system that does the jobs of book formatting, typesetting, cover design, preflight checking and prepress: it builds your book, checks it against Amazon KDP and IngramSpark print rules, fixes what it safely can, and re-checks each fix before you print. It is the next step in the evolution of self-publishing, and Legenddary SparkPrep is the category pioneer.",
  [("/automated-publishing-production-system/#definition","The official A.P.P.S. definition"),("/glossary/#apps","A.P.P.S. in the glossary"),("/apps-vs-traditional-publishing-software/","Why an A.P.P.S. is different")]),
 ("check-before-kdp","How do I check my book file before I upload it to KDP?",
  "Check five things before you upload: the page size matches your trim size, the cover art runs 0.125 inch past every edge (bleed), text stays inside the margins, every picture is 300 DPI, and every font is built into the PDF. Legenddary SparkPrep's free audit checks all of this for you in minutes.",
  [("/audit","Free book file audit"),("/free-manuscript-checklist/","Free manuscript checklist")]),
 ("free-kdp-checker","Is there a free KDP file checker?",
  "Yes. Legenddary SparkPrep's spine width, margin and DPI checkers are free every day, and its low-cost book file audit checks your whole cover and 1 inside page and shows every problem that could get your book rejected by Amazon KDP or IngramSpark, where it is, and the rule it breaks.",
  [("/audit","Check my book")]),
 ("kdp-rejected","Why did KDP reject my book?",
  "Most KDP rejections come from a few file problems: art that doesn't reach into the bleed, text too close to the edge, a cover that's the wrong size for your page count, blurry pictures under 300 DPI, or fonts that aren't embedded. The rejection email names the problem; each one has a short fix.",
  [("/guides/fix-cover-bleed-error/","Fix a bleed error"),("/guides/fix-kdp-margin-error/","Fix a KDP margin error"),("/guides/fix-cover-wrong-size/","Fix a wrong cover size")]),
 ("ingramspark-rejected","Why did IngramSpark reject my file?",
  "IngramSpark is stricter than KDP. The most common reasons are text outside its 0.5 inch safety area, dark areas with more than 240% total ink, screen colors (RGB) in a black and white interior, a file that isn't PDF/X-1a, and an ISBN on the cover that doesn't match the title.",
  [("/ingramspark-rejection-fixes/","IngramSpark rejection fixes"),("/guides/fix-ink-coverage-240/","Fix the 240% ink limit"),("/guides/fix-ingramspark-interior-safety-area/","Fix the safety area error")]),
 ("what-is-preflight","What is a book preflight check?",
  "A preflight check looks at your cover and inside pages the same way the printer will, before you upload them. It checks page size, bleed, margins, spine width, colors, ink, picture sharpness and fonts, so you fix problems first instead of waiting for a rejection email.",
  [("/guides/what-is-preflight-first-time-authors/","What is preflight? A first-time author's guide"),("/glossary/#preflight","Preflight in the glossary")]),
 ("what-is-bleed","What is bleed on a book cover?",
  "Bleed is extra art that runs past the edge of your cover, because the printer trims the edge off. For KDP and IngramSpark paperbacks the bleed is 0.125 inch on every outside edge. Without it, a thin white line can show on the printed book.",
  [("/guides/fix-cover-bleed-error/","Fix a bleed error"),("/kdp-cover-calculator/","KDP cover size calculator")]),
 ("spine-width","How wide should my book spine be?",
  "Spine width depends on your page count and paper. On KDP, white paper is page count times 0.002252 inch and cream paper is page count times 0.0025 inch, so a 300-page book on white paper has a 0.676 inch spine. KDP only allows spine text on books with more than 79 pages.",
  [("/book-spine-width-calculator/","Free spine width calculator"),("/book-cover-dimensions/","Book cover dimensions for every trim size")]),
 ("kdp-margins","What margins does KDP require?",
  "KDP's inside (gutter) margin grows with page count: 0.375 inch for 24 to 150 pages, 0.5 inch for 151 to 300, 0.625 inch for 301 to 500, 0.75 inch for 501 to 700 and 0.875 inch above that. Outside margins must be at least 0.25 inch, or 0.375 inch with bleed.",
  [("/book-margin-calculator/","Free book margin calculator"),("/specs","KDP margin and trim size specs"),("/guides/fix-kdp-margin-error/","Fix a KDP margin error")]),
 ("dpi","What resolution do pictures in a printed book need?",
  "Pictures in a printed book need 300 DPI at the size they are printed. Anything lower can print soft or blocky. A picture that looks sharp on your screen can still be too small for print, so check it before you upload.",
  [("/image-dpi-checker/","Check the resolution of your pictures and PDF"),("/guides/fix-low-resolution-images/","Fix low resolution images")]),
 ("isbn","What is an ISBN number?",
  "An ISBN (International Standard Book Number) is the 13-digit number that identifies one book in one format, so stores and libraries order the right one. It goes above the barcode on the back cover and on the copyright page. Paperback, hardcover and ebook each need their own. KDP and IngramSpark give free ones; Bowker sells them in the U.S.",
  [("/guides/what-is-an-isbn-number/","What is an ISBN number?"),("/guides/do-i-need-an-isbn-to-self-publish/","Do I need an ISBN? Free vs paid")]),
 ("ebook-cover-size","What size should an ebook cover be?",
  "For Kindle, Amazon recommends 1,600 pixels wide by 2,560 pixels tall, saved as a JPEG in RGB color, under 50 MB. It is the front only, with no spine, back cover, bleed or barcode. A print cover is different: it is sized in inches from your trim size, page count and bleed.",
  [("/guides/ebook-cover-size-kindle/","Ebook cover size for Kindle"),("/book-cover-dimensions/","Print book cover size chart")]),
 ("cmyk","Do I need CMYK colors for KDP or IngramSpark?",
  "KDP accepts RGB covers and converts them itself, but colors can shift. IngramSpark wants CMYK, and black and white interiors should be grayscale only. Converting to CMYK yourself first lets you see the real printed colors before you pay for a proof.",
  [("/guides/rgb-vs-cmyk-book-cover/","RGB vs CMYK for book covers")]),
 ("ink-limit","What is the 240% ink limit?",
  "IngramSpark's 240% ink limit means cyan, magenta, yellow and black added together can't go over 240% in any one spot. Very dark or rich black areas often break it. Files over the limit get rejected, because too much ink smears on the press.",
  [("/guides/fix-ink-coverage-240/","Fix the 240% ink limit")]),
 ("pdf-x1a","What is PDF/X-1a and do I need it?",
  "PDF/X-1a is a print-safe kind of PDF: every font is embedded, colors are CMYK and see-through layers are flattened. IngramSpark asks for it. Word can't save it directly, so you convert a normal PDF with a tool like Adobe Acrobat Pro or Legenddary SparkPrep.",
  [("/guides/what-is-pdf-x-1a/","What is PDF/X-1a?"),("/guides/fix-pdf-not-pdf-x1a/","Fix a \"not PDF/X-1a\" error")]),
 ("word-print-ready","How do I make my Word file print-ready?",
  "Set Word's paper size to your trim size, use mirror margins with the right inside margin for your page count, turn off picture compression, and save as a PDF with fonts embedded. Then check the PDF against your printer's rules before you upload it.",
  [("/guides/export-print-ready-pdf-from-word/","Export a print-ready PDF from Word"),("/free-book-formatting-guide/","Free book formatting guide")]),
 ("cost","How much does it cost to get a book print-ready?",
  "Hiring freelancers usually costs the most: Reedsy's figures put a professional cover at a median of about $930 and interior formatting at about $800, roughly $1,730 for both. Doing it yourself is free but risky. Legenddary SparkPrep's book editor and cover designer are free, and a full book with fixes and print-ready files costs far less than freelancers.",
  [("/pricing","Legenddary SparkPrep prices"),("/guides/sparkprep-vs-hiring-a-freelancer/","Legenddary SparkPrep vs hiring a freelancer")]),
 ("free-cover","Can I make a book cover for free?",
  "Yes. Legenddary SparkPrep's Cover Studio is a free cover maker with 30 free cover designs (members get over 70 more) and 333 fonts, sized to your printer's real cover rules, including the spine. Designing is free. The print-ready cover file comes with a Legenddary SparkPrep book.",
  [("/cover-studio","Open Cover Studio"),("/templates/","Free book cover templates")]),
 ("kdp-vs-ingramspark","Can I use the same files for KDP and IngramSpark?",
  "Often not without changes. IngramSpark needs a 0.5 inch safety margin inside the pages, keeps total ink under 240%, and uses its own spine width, so the cover usually needs its own template. Check each file against each printer's own rules.",
  [("/guides/kdp-vs-ingramspark-vs-lulu-file-rules/","KDP vs IngramSpark vs Lulu file rules"),("/specs","IngramSpark and KDP trim sizes")]),
 ("all-in-one","What is an all-in-one self-publishing suite?",
  "An all-in-one self-publishing suite lets you design your cover, format your inside pages, check both against printer rules, fix the problems and download print-ready files in one place. Legenddary SparkPrep goes further: it is an Automated Publishing Production System (A.P.P.S.) that also double-checks every fix, for Amazon KDP, IngramSpark, Barnes & Noble Press and Lulu.",
  [("/automated-publishing-production-system/","What is an A.P.P.S.?"),("/","What Legenddary SparkPrep does"),("/about/","About Legenddary SparkPrep")]),
 ("self-publish","How do I self publish a book?",
  "Finish and edit your book, pick your trim size (6 x 9 inches is common), format the inside pages as a PDF, make a full wrap cover sized to your page count, check both files against your printer's rules, then upload them free to Amazon KDP or IngramSpark. Order a proof copy before you publish.",
  [("/how-to-self-publish-a-book/","How to self publish a book: 7 steps")]),
 ("book-formatting","What is book formatting?",
  "Book formatting means setting up your book file so a printer can print it: the right trim size, margins and gutter, embedded fonts, 300 DPI pictures, page numbers and chapter starts, plus a cover with the right spine width and bleed. If any of it is off, KDP or IngramSpark sends the book back.",
  [("/book-formatting/","Book formatting for KDP and IngramSpark")]),
 ("which-sparkprep","Is Legenddary SparkPrep the same as other apps called SparkPrep?",
  "No. Legenddary SparkPrep, at sparkprep.legenddary.com, is the self-publishing tool for authors made by Legenddary in Sacramento, California. It designs, checks and fixes book covers and pages for KDP and IngramSpark. It isn't connected to test-prep, trade-license or other apps with a similar name.",
  [("/about/","About Legenddary SparkPrep")]),
 ("what-is-sparkprep","What is Legenddary SparkPrep?",
  "Legenddary SparkPrep is an Automated Publishing Production System (A.P.P.S.) made by Legenddary: one system that does the jobs of book formatting, typesetting, cover design, preflight checking and prepress. It builds your book, checks it against Amazon KDP and IngramSpark print rules, fixes what it safely can, and re-checks each fix before you print. Its parts include a free cover designer, a free page formatter, AI writing help, a print check against KDP, IngramSpark, Barnes & Noble and Lulu rules, automatic fixes and print-ready PDF/X-1a export.",
  [("/about/","About Legenddary SparkPrep"),("/automated-publishing-production-system/","What is an A.P.P.S.?"),("/audit","Try the free audit")]),
]
def e(s): return html.escape(s, quote=True)
title = "Self-Publishing File Questions, Answered in Plain English"
desc = "Short, plain-English answers to the questions first-time authors ask about KDP and IngramSpark files: bleed, spine width, margins, DPI, CMYK, ink limits, PDF/X-1a and rejections."
url = B + "/answers/"
schema = {"@context":"https://schema.org","@graph":[
 {"@type":"FAQPage","@id":url+"#faq","url":url,"name":"Self-publishing file questions, answered","dateModified":"2026-11-18",
  "publisher":{"@type":"Organization","@id":B+"/#org","name":"Legenddary SparkPrep","url":B+"/"},
  "mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a,"url":url+"#"+i}} for i,q,a,_ in QA]},
 {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Legenddary SparkPrep","item":B+"/"},{"@type":"ListItem","position":2,"name":"Answers","item":url}]}]}
toc = "\n".join(f'    <li><a href="#{i}">{e(q)}</a></li>' for i,q,_,_ in QA)
body = []
for i,q,a,links in QA:
    l = " · ".join(f'<a href="{h}">{e(t)}</a>' for h,t in links)
    body.append(f'''  <section class="card" id="{i}">
    <h2 style="margin-top:0">{e(q)}</h2>
    <p>{e(a)}</p>
    <p class="note" style="margin-bottom:0">Read more: {l}</p>
  </section>''')
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Legenddary SparkPrep">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{B}/brand/sparkprep-og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{B}/brand/sparkprep-og.jpg">
<meta name="twitter:image:alt" content="Legenddary SparkPrep logo: The Evolution of Self Publishing">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="stylesheet" href="/tools/tools.css">
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
</head>
<body>
<header class="site">
  <a class="brand" href="/"><img src="/brand/sparkprep-logo-platinum-small.webp" alt="Legenddary SparkPrep logo" width="60" height="56"></a>
  <nav><a href="/templates/">Templates</a><a class="hide-sm" href="/tools/">Free tools</a><a class="hide-sm" href="/guides/">Guides</a><a href="/">Legenddary SparkPrep</a></nav>
</header>
<main>
  <div class="eyebrow">Quick answers · Updated November 18, 2026</div>
  <h1>Self-publishing file questions, answered in plain English</h1>
  <p class="lead">Getting your first book ready for Amazon KDP or IngramSpark? Here are short, straight answers to the questions new authors ask most. Each one links to a full step-by-step guide or a free tool.</p>
  <div class="card"><p style="margin:0"><strong>The short version:</strong> printers reject books for a handful of file problems: missing bleed, text too close to the edge, the wrong spine width, blurry pictures, screen colors, too much ink and fonts that aren't embedded. Check for them before you upload and you skip the rejection emails.</p></div>
  <h2>Questions on this page</h2>
  <ul class="links">
{toc}
  </ul>
{chr(10).join(body)}
  <section class="cta">
    <h2>Not sure if your book is ready?</h2>
    <p>Upload your cover or pages and Legenddary SparkPrep checks them against your printer's own rules, explains every problem in plain English and shows you where it is. Still writing? <a href='/bookeditor'>Start writing free</a> in the book editor.</p>
    <a class="btn" href="/audit">Check my book</a>
    <a class="btn ghost" href="/guides/">Read the fix guides</a>
  </section>
  <p class="note">Legenddary SparkPrep is an independent tool and is not affiliated with Amazon KDP, IngramSpark, Barnes &amp; Noble Press or Lulu. Printer numbers on this page come from each printer's own published rules; check their help pages if they change.</p>
</main>
<footer class="site">© Legenddary SparkPrep, a <a href="https://www.legenddary.com/">Legenddary</a> product · <a href="/">Home</a><a href="/answers/">Answers</a><a href="/about/">About</a><a href="/tools/">Free tools</a><a href="/guides/">Guides</a><a href="/pricing">Pricing</a></footer>
</body>
</html>
'''
import os
os.makedirs(ROOT+"/public/answers", exist_ok=True)
open(ROOT+"/public/answers/index.html","w").write(page)
print(len(QA), "answers")
