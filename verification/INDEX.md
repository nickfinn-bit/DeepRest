# verification: the index

## About

description: The results of the latest run of the site's checks: REPORT.md, one JSON file per check, and the captures, Lighthouse reports and PDFs the checks made.
aim: To keep the evidence that the site passes its checks, for scripts/verify/report.mjs to summarise and for anyone reviewing the site.
numerical_result_summary: 9 JSON result files; 20 Lighthouse reports; 11 PDFs; 25 Calendly captures; 70 page screenshots.

## Contents

- `calendly/` — Captures of the inline booking calendar at each tested width and of the booking popup on every page at 360 and 1440px, taken by scripts/verify/calendly.mjs.
- `lighthouse/` — Lighthouse's HTML report for every page on mobile and desktop, plus the booking page with its calendar loaded, kept by scripts/verify/lighthouse.mjs.
- `pdf/` — A PDF of every page printed at desktop width, the booking page with its calendar loaded, and all pages in one file, made by scripts/verify/pdf.mjs.
- `screenshots/` — Full-page screenshots of every page at each tested width, one folder per page and the FAQ also with its answers open, taken by scripts/verify/layout.mjs.
- `*.json` — One result file per check, which scripts/verify/report.mjs reads to write REPORT.md.
