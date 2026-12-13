# DeepRest: the index

## About

description: The static website of DeepRest, Nick Finnemore's tech-addiction mentoring practice, live at deepestrest.com: its source, words, facts, build, publish and check scripts, design specs and the latest check results.
aim: To build the site from Nick's words and recorded facts alone, check it before and after it is published to GitHub Pages, and keep the evidence of each check.
numerical_result_summary: 9 pages (8 plus an error page); 99 blocks of words, edited in 1 Google Doc; 14 scripts in scripts/verify/; 3 devDependencies, all for checking.

## Contents

- `docs/` — The design specs for the whole site: October's three versions for Nick to choose from, and the New York design built in src/, live in its Esther Perel style since 13 December 2026.
- `scripts/` — The Node scripts that build the site into dist/, serve it as GitHub Pages does, keep Nick's Google Doc of the site's words in step, publish from the laptop through GitHub's website and render the touch icon, with every check of the site in verify/.
- `*.json` — package.json and its lock file, which hold the npm commands and the checking tools; site.config.json, which holds every fact the site states with its source; and site.copy.json, which holds every word the pages show, as Nick edits them in his Google Doc.
