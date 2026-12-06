/* Shared guided-prompts journal engine. Inlined into tools at build time. Uses window.ShiftTools as SC.
   cfg: { tag, title, lead, mark, sections:[{title, prompts:[{id, q, hint, chips:[], ph}]}], credit, sheetTitle, closing } */
  const prompts = cfg => {
    if (customElements.get(cfg.tag)) return;
    const ALL = cfg.sections.flatMap((sec, si) => sec.prompts.map(p => ({ ...p, sec: sec.title, si })));
    const blank = () => ({ a: {}, mode: 'all', at: 0 });
    const CSS = `
.card + .card{margin-top:14px}
.bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 14px}
.bar .prog{flex:1 1 200px;display:flex;align-items:center;gap:10px;font-size:13px;color:var(--stone8)}
.bar .track{flex:1;height:6px;border-radius:99px;background:var(--cloud05);overflow:hidden}
.bar .track i{display:block;height:100%;background:var(--peach);border-radius:99px;transition:width .2s var(--ease)}
.seg{display:inline-flex;border:1px solid var(--line2);border-radius:999px;padding:3px;background:#fff}
.seg button{all:unset;cursor:pointer;padding:6px 14px;border-radius:999px;font:400 13.5px/1.2 'Poppins',Arial,sans-serif;color:var(--ivy)}
.seg button[aria-pressed=true]{background:var(--ivy);color:var(--cloud)}
.seg button:focus-visible{outline:2px solid var(--ivy);outline-offset:2px}
.sec + .sec{margin-top:24px}
.sec > .label{margin-bottom:12px}
.ps{display:grid;gap:12px}
.p{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px}
.p .n{width:30px;height:30px;border-radius:50%;background:var(--ivy);color:var(--cloud);display:grid;place-items:center;font:500 13px/1 'Poppins',Arial,sans-serif;margin-top:2px}
.p.ans .n{background:var(--peach);color:var(--ivy)}
.p label{font:400 clamp(19px,2.3vw,22px)/1.3 'Cormorant Garamond',Georgia,serif;color:var(--ivy);padding-top:2px}
.p .hint{grid-column:2;margin:0;font-size:13.5px;color:var(--stone8);max-width:none}
.p .body{grid-column:2;display:grid;gap:8px;margin-top:6px}
.p textarea{min-height:84px}
.p .chips .chip{font-size:13px;padding:5px 12px;min-height:32px}
.one .p label{font-size:clamp(24px,3vw,30px)}
.one .p textarea{min-height:160px}
.nav{display:flex;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap}
.secname{font:500 12px/1.4 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--stone8);margin:0 0 14px}
.close{margin-top:14px}
.close p{margin:0;max-width:none}
`;
    class Journal extends HTMLElement {
      constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
      connectedCallback() { SC.loadFonts(); this.render(); }
      pHTML(p, i) {
        const v = this.s.a[p.id] || '';
        return `<div class="p${v.trim() ? ' ans' : ''}" data-p="${p.id}"><span class="n" aria-hidden="true">${i + 1}</span><label for="q-${p.id}">${p.q}</label>${p.hint ? `<p class="hint">${p.hint}</p>` : ''}
          <div class="body">${p.chips ? `<div class="chips" role="group" aria-label="Ideas to add">${p.chips.map(c => `<button type="button" class="chip" data-chip="${p.id}" data-v="${SC.esc(c)}">${SC.esc(c)}</button>`).join('')}</div>` : ''}<textarea id="q-${p.id}" data-q="${p.id}" autocomplete="off"${p.ph ? ` placeholder="${SC.esc(p.ph)}"` : ''}>${SC.esc(v)}</textarea></div></div>`;
      }
      render() {
        const r = this.root, s = this.s;
        let body;
        if (s.mode === 'one') {
          const p = ALL[s.at];
          body = `<div class="card one"><p class="secname">${p.sec ? SC.esc(p.sec) + ' · ' : ''}${s.at + 1} of ${ALL.length}</p><div class="ps">${this.pHTML(p, s.at)}</div>
            <div class="nav"><button class="btn quiet" type="button" id="prev" ${s.at ? '' : 'disabled style="visibility:hidden"'}>← Back</button><button class="btn" type="button" id="next">${s.at < ALL.length - 1 ? 'Next →' : 'See all my answers'}</button></div></div>`;
        } else {
          let n = 0;
          body = `<div class="card">${cfg.sections.map(sec => `<div class="sec">${sec.title ? `<p class="label">${sec.title}</p>` : ''}<div class="ps">${sec.prompts.map(p => this.pHTML(ALL[n], n++)).join('')}</div></div>`).join('')}</div>`;
        }
        r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head(cfg.title, cfg.lead, cfg.mark)}
  <div class="bar"><div class="prog" aria-hidden="true"><span class="track"><i id="track"></i></span><span id="pct"></span></div>
    <div class="seg" role="group" aria-label="View"><button type="button" data-mode="all" aria-pressed="${s.mode === 'all'}">All questions</button><button type="button" data-mode="one" aria-pressed="${s.mode === 'one'}">One at a time</button></div></div>
  ${body}
  ${cfg.closing ? `<div class="tint close"><p>${cfg.closing}</p></div>` : ''}
  ${SC.foot(cfg.credit, `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn ghost" id="copy" type="button">Copy my answers</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW + ' Copy works here.')}`)}
</div>`;
        this.bind(); this.prog();
      }
      prog() {
        const done = ALL.filter(p => (this.s.a[p.id] || '').trim()).length;
        this.root.getElementById('track').style.width = done / ALL.length * 100 + '%';
        this.root.getElementById('pct').textContent = `${done} of ${ALL.length} answered`;
      }
      bind() {
        const r = this.root, s = this.s;
        r.querySelectorAll('[data-q]').forEach(t => t.addEventListener('input', () => {
          s.a[t.dataset.q] = t.value; t.closest('.p').classList.toggle('ans', !!t.value.trim()); this.prog();
        }));
        r.querySelectorAll('[data-chip]').forEach(b => b.addEventListener('click', () => {
          const t = r.getElementById('q-' + b.dataset.chip), v = b.dataset.v, cur = t.value.trim();
          if (cur.toLowerCase().split(/,\s*|\n/).includes(v.toLowerCase())) return t.focus();
          t.value = cur ? (/[,\n]$/.test(cur) ? cur + ' ' : cur + ', ') + v.toLowerCase() : v;
          t.dispatchEvent(new Event('input')); t.focus();
        }));
        r.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
          if (s.mode === b.dataset.mode) return; s.mode = b.dataset.mode;
          if (s.mode === 'one') { const i = ALL.findIndex(p => !(s.a[p.id] || '').trim()); s.at = i < 0 ? 0 : i; }
          this.render(); r.querySelector(`[data-mode="${s.mode}"]`).focus();
        }));
        const go = d => { s.at += d; this.render(); const t = r.querySelector('[data-q]'); if (t) t.focus(); };
        const prev = r.getElementById('prev'), next = r.getElementById('next');
        if (prev) prev.addEventListener('click', () => go(-1));
        if (next) next.addEventListener('click', () => { if (s.at < ALL.length - 1) go(1); else { s.mode = 'all'; this.render(); } });
        r.getElementById('copy').addEventListener('click', async () => {
          const txt = ALL.filter(p => (s.a[p.id] || '').trim()).map(p => `${p.q.replace(/<[^>]+>/g, '')}\n${s.a[p.id].trim()}`).join('\n\n');
          if (!txt) return this.toast('Answer a question or two first.');
          this.toast(await SC.copy(txt) ? 'Copied. Paste it into your notes or journal.' : 'Your browser blocked copying. Try Save as PDF instead.');
        });
        r.getElementById('pdf').addEventListener('click', () => {
          if (SC.inFrame) this.toast(SC.PREVIEW);
          let n = 0;
          SC.printSheet(SC.sheet(cfg.sheetTitle, cfg.sections.map(sec => `${sec.title ? `<p class="lbl" style="margin-top:12px">${sec.title}</p>` : ''}${sec.prompts.map(p => `<p style="margin:8px 0 3px;font-weight:500">${++n}. ${p.q}</p><div class="box" style="min-height:${(s.a[p.id] || '').trim() ? 0 : 36}px">${SC.nl(s.a[p.id] || '') || '&nbsp;'}</div>`).join('')}`).join(''), cfg.credit));
        });
        r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
      }
      toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }
    }
    customElements.define(cfg.tag, Journal);
  };
