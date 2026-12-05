# Tools by Shift Collab

Free interactive versions of Shift Collab's therapy worksheets, embedded on shiftcollab.com/tools. Private by design: nothing a visitor types is stored or sent anywhere.

## How it fits together

- **This repo** holds the code. `dist/` is what the website loads, served free by jsDelivr from `cdn.jsdelivr.net/gh/<repo>@1/dist/`.
- **Webflow** has one loader embed on the Tools CMS template (`dist/webflow-loader.html`). It is set up once and never edited.
- **The Tools CMS collection** has an **Interactive tool** dropdown. Picking an option shows that tool on the item's page. Blank shows nothing.

## Everyday tasks

| Task | What to do |
|---|---|
| Turn a tool on for a CMS item | In Webflow CMS, set **Interactive tool** on the item, then publish. |
| Fix or change a tool | Edit `src/tools/<tool>.js`, bump the patch version in `tools.json`, run `python3 build.py`, commit, tag (see Releasing). |
| Change the shared look | Edit `src/kit.js` (header, buttons, chips, footer, PDF layout). Every tool picks it up. |
| Add a new tool | Add `src/tools/<slug>.js` and `src/marks/<slug>.svg`, list it in `tools.json`, build and release. Then add a dropdown option in the CMS whose name matches the slug (for example "Daily energy tracker" → `daily-energy-tracker`). |
| Roll back | Release a new patch version with the old code. |

## Releasing

```
python3 build.py
git add -A && git commit -m "v1.0.1: <what changed>"
git tag v1.0.1 && git push && git push --tags
```

The site loads `@1`, the newest `1.x.x` tag, so releases go live without touching Webflow. jsDelivr can take up to about 12 hours to pick up a new tag. To make it immediate, open `https://purge.jsdelivr.net/gh/<repo>@1/dist/<file>.js` for each changed file.

Breaking changes (renaming slugs or tags) need a new major version (`2.0.0`) and a one-line change to the loader in Webflow.

## Standalone embeds

`dist/embeds/<tool>.html` holds each tool's kit and code in one paste-anywhere snippet that works without the CDN. Use these for one-off pages or as a backup.

## Rules every tool follows

See `docs/DESIGN-LANGUAGE.md`. In short: closed shadow DOM, no network calls, no storage, no `<form>`, a save option on every tool, Shift Collab design system, 9-8-8 crisis line and source credit in the footer.
