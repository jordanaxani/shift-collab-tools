# Tools by Shift Collab

Free interactive versions of Shift Collab's therapy worksheets, embedded on shiftcollab.com/tools. Private by design: nothing a visitor types is stored or sent anywhere.

## How it fits together

- **This repo** holds the code. `dist/` is what the website loads, served free by jsDelivr from `cdn.jsdelivr.net/gh/jordanaxani/shift-collab-tools@release/dist/`. The `release` branch is the live release channel; `main` is where work happens.
- **Webflow** has two elements on the Tools CMS template, set up once and never edited: a slot div whose `data-shift-tool` attribute is bound to the **Interactive Tool** CMS field (Navigator: "Interactive tool slot"), and a Code Embed holding `dist/webflow-loader.html` (Navigator: "Interactive tool loader (do not edit)"). Any other page can show a tool with `<div data-shift-tool="Thought record"></div>` plus the same loader.
- **The Tools CMS collection** has an **Interactive tool** dropdown. Picking an option shows that tool on the item's page. Blank shows nothing.

## Everyday tasks

| Task | What to do |
|---|---|
| Turn a tool on for a CMS item | In Webflow CMS, set **Interactive tool** on the item, then publish. |
| Fix or change a tool | Edit `src/tools/<tool>.js`, bump the patch version in `tools.json`, run `python3 build.py`, then release (see Releasing). |
| Change the shared look | Edit `src/kit.js` (header, buttons, chips, footer, PDF layout). Every tool picks it up. |
| Add a new tool | Add `src/tools/<slug>.js` and `src/marks/<slug>.svg`, list it in `tools.json`, build and release. Then add a dropdown option in the CMS whose name matches the slug (for example "Daily energy tracker" → `daily-energy-tracker`). |
| Roll back | Revert the change on main and release again (see Releasing). |

## Releasing

```
python3 build.py
git add -A && git commit -m "v1.0.1: <what changed>"
git push origin main          # save the work
git push origin main:release  # release it to the website
```

Then open `https://purge.jsdelivr.net/gh/jordanaxani/shift-collab-tools@release/dist/<file>.js` for each changed file so the site picks it up within minutes (otherwise jsDelivr refreshes within about 12 hours). If a file still serves the old version, also purge the branch itself (`https://purge.jsdelivr.net/gh/jordanaxani/shift-collab-tools@release`), wait a minute, then purge the file again. Check by opening the file URL and looking at the version in the first line. Shared code that new tools need goes in `src/lib/` and is inlined at build time (`/*@include name*/`), so a stale `kit.js` can't break a new tool.

**Roll back:** `git revert <commit>` on main, then release as above.

**Breaking changes** (renamed slugs or tags) go on a new `release-v2` branch, with a one-line change to the loader URL in Webflow.

## Standalone embeds

`dist/embeds/<tool>.html` holds each tool's kit and code in one paste-anywhere snippet that works without the CDN. Use these for one-off pages or as a backup.

## Rules every tool follows

See `docs/DESIGN-LANGUAGE.md`. In short: closed shadow DOM, no network calls, no storage, no `<form>`, a save option on every tool, Shift Collab design system, 9-8-8 crisis line and source credit in the footer.
