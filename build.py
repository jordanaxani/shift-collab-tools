#!/usr/bin/env python3
"""Build Tools by Shift Collab.

Outputs (all in dist/):
  kit.js                      shared design kit (load once per page)
  <tool>.js                   one file per tool
  webflow-loader.html         the one embed for the Webflow Tools CMS template
  embeds/<tool>.html          standalone single-paste embeds (no CDN needed)

Usage: python3 build.py            (uses version and repo from tools.json)
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(ROOT, 'tools.json')))
VERSION, REPO = cfg['version'], cfg['repo']
MAJOR = VERSION.split('.')[0]
# Releases are served from the "release" branch. Push main to it to release.
# (Not named v1: jsDelivr reads v1 as a version range and looks for tags.)
CDN = f"https://cdn.jsdelivr.net/gh/{REPO}@release/dist/"

def minify(js):
    r = subprocess.run(['npx', '-y', 'terser@5.31.0', '-c', '-m', '--comments', 'false', '--format', 'ascii_only=true'],
                       input=js, capture_output=True, text=True)
    if r.returncode != 0 or not r.stdout:
        sys.exit('terser failed:\n' + r.stderr[:2000])
    return r.stdout.strip()

os.makedirs(os.path.join(ROOT, 'dist', 'embeds'), exist_ok=True)
banner = f"/*! Tools by Shift Collab v{VERSION} | private by design: no data is stored or sent */\n"

kit_src = open(os.path.join(ROOT, 'src', 'kit.js')).read().replace('__VERSION__', VERSION)
kit_min = minify(kit_src)
open(os.path.join(ROOT, 'dist', 'kit.js'), 'w').write(banner + kit_min + '\n')

sizes = {'kit.js': len(kit_min)}
for t in cfg['tools']:
    slug, tag = t['slug'], t['tag']
    src = open(os.path.join(ROOT, 'src', 'tools', f'{slug}.js')).read()
    mark = open(os.path.join(ROOT, 'src', 'marks', f'{slug}.svg')).read().strip()
    src = src.replace('__MARK__', mark)
    # Shared libraries are inlined so a tool never depends on a newer kit.js than the CDN has cached.
    src = re.sub(r'/\*@include (\w[\w-]*)\*/', lambda m: open(os.path.join(ROOT, 'src', 'lib', m.group(1) + '.js')).read(), src)
    tool_min = minify(src)
    open(os.path.join(ROOT, 'dist', f'{slug}.js'), 'w').write(banner + tool_min + '\n')
    sizes[f'{slug}.js'] = len(tool_min)
    # Standalone embed: kit + tool inline, for pasting anywhere without the CDN
    standalone = (f"<!-- Tools by Shift Collab: {t['name']} v{VERSION}. Standalone embed. No data is stored or sent. -->\n"
                  f"<{tag}></{tag}>\n<script>{kit_min}\n{tool_min}</script>\n")
    open(os.path.join(ROOT, 'dist', 'embeds', f'{slug}.html'), 'w').write(standalone)
    sizes[f'embeds/{slug}.html'] = len(standalone)

# The Webflow loader: a script that reads data-shift-tool on any element on the page.
# On the Tools CMS template, that attribute sits on a div bound to the "Interactive Tool" CMS field.
# The option name becomes the file slug, so adding a tool never touches this.
loader = """<!-- Tools by Shift Collab loader. Code Embed on the Tools CMS template, placed after the slot div.
     Slot: <div data-shift-tool="Thought record"></div>, with data-shift-tool bound to the Interactive Tool CMS field
     (Element settings > Custom attributes > connect to field). Blank = hidden.
     Code: https://github.com/%(repo)s -->
<script>
(function () {
  var BASE = '%(cdn)s';
  function load(src, cb, fail) {
    var el = document.querySelector('script[src="' + src + '"]');
    if (el) { if (el.getAttribute('data-ok')) cb(); else el.addEventListener('load', cb); return; }
    el = document.createElement('script'); el.src = src; el.async = true;
    el.onload = function () { el.setAttribute('data-ok', '1'); cb(); };
    el.onerror = fail;
    document.head.appendChild(el);
  }
  document.querySelectorAll('[data-shift-tool]:not([data-shift-ready])').forEach(function (slot) {
    slot.setAttribute('data-shift-ready', '1');
    var name = (slot.getAttribute('data-shift-tool') || '').trim();
    var hide = function () { slot.style.display = 'none'; };
    if (!name) return hide();
    slot.style.margin = '32px 0';
    slot.style.minHeight = '100vh'; // hold space so the page below doesn't jump when the tool appears
    var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    var base = slot.getAttribute('data-base') || BASE;
    load(base + 'kit.js', function () {
      load(base + slug + '.js', function () {
        var tag = window.ShiftTools && window.ShiftTools.tags[slug];
        if (tag) { slot.appendChild(document.createElement(tag)); requestAnimationFrame(function () { slot.style.minHeight = ''; }); } else hide();
      }, hide);
    }, hide);
  });
})();
</script>
""" % {'repo': REPO, 'cdn': CDN}
open(os.path.join(ROOT, 'dist', 'webflow-loader.html'), 'w').write(loader)

print(f'v{VERSION} built for {REPO} (CDN {CDN})')
for k, v in sizes.items():
    print(f'  {k:42s} {v:>7,} chars')
