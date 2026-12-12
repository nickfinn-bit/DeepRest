# DeepRest: the index

## About

description: The static website of DeepRest, Nick Finnemore's tech-addiction mentoring practice, live at deepestrest.com: its source, facts, build and check scripts, design specs and the latest check results.
aim: To build the site from recorded facts alone, check it before and after it is published to GitHub Pages, and keep the evidence of each check.
numerical_result_summary: 9 pages (8 plus an error page); 14 scripts in scripts/verify/; 3 devDependencies, all for checking.

## Contents

- `docs/` — The design specs for the whole site: October's three versions for Nick to choose from, and the New York design now built in src/, awaiting review.
- `scripts/` — The Node scripts that build the site into dist/, serve it as GitHub Pages does and render the touch icon, with every check of the site in verify/.
- `*.json` — package.json and its lock file, which hold the npm commands and the checking tools, and site.config.json, which holds every fact the site states with its source.
