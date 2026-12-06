/* Shared "idea board" engine: groups of suggested ideas people tap or add to, then choose one to try.
   Inlined into tools at build time. Uses window.ShiftTools as SC.
   cfg: { tag, title, lead, mark, groups:[{key,name,badge,blurb,ideas:[],ph}], maxPer, pickTitle, pickSub,
          extras:[{key,label,ph}], planTitle, credit, sheetTitle, copyLabel } */
  const ideaboard = cfg => {
    if (customElements.get(cfg.tag)) return;
    const MAXP = cfg.maxPer || 6;
    const blank = () => ({ picks: Object.fromEntries(cfg.groups.map(g => [g.key, []])), one: '', extras: {} });
    const CSS = `
.card + .card,.card + .plan{margin-top:14px}
.card h3{margin-bottom:6px}
.sub{color:var(--stone8);font-size:15px;margin:0 0 16px}
.groups{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media(min-width:880px){.groups{grid-template-columns:repeat(2,minmax(0,1fr))}}
.g{border:1px solid var(--line);border-radius:18px;padding:16px;display:grid;gap:12px;align-content:start}
.g .gh{display:flex;gap:12px;align-items:flex-start}
.g .bd{flex:none;width:40px;height:40px;border-radius:50%;background:var(--ivy);color:var(--cloud);display:grid;place-items:center;font:400 22px/1 'Cormorant Garamond',Georgia,serif}
.g h4{margin:0;font:400 23px/1.2 'Cormorant Garamond',Georgia,serif;color:var(--ivy)}
.g .gb{margin:2px 0 0;font-size:14px;color:var(--stone8);line-height:1.5;max-width:none}
.g .own{display:flex;gap:8px}
.g .own input{flex:1;min-width:0;padding:9px 12px;font-size:15px}
.g .own .btn{padding:9px 16px}
.g .cnt{font-size:12.5px;color:var(--stone8);margin:0;max-width:none;min-height:1.2em}
.mine{display:flex;flex-wrap:wrap;gap:6px}
.mine .w{display:inline-flex;align-items:center;gap:4px;padding:5px 6px 5px 12px;border-radius:999px;background:var(--peachl);font-size:14px;line-height:1.3}
.mine .w button{all:unset;cursor:pointer;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:var(--ivy)}
.mine .w button:hover{background:rgba(22,67,74,.1)}
.mine .w button:focus-visible{outline:2px solid var(--ivy)}
.mine .w svg{width:11px;height:11px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}
.ones{display:grid;gap:8px}
.one{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid var(--line2);background:#fff;font:300 15.5px/1.45 'Poppins',Arial,sans-serif;color:var(--ivy)}
.one:hover{background:var(--cloudl)}
.one small{display:block;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--stone8)}
.one .dot{flex:none;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--ivy);display:grid;place-items:center}
.one[aria-checked=true]{background:var(--ivy);border-color:var(--ivy);color:var(--cloud)}
.one[aria-checked=true] small{color:var(--peachl)}
.one[aria-checked=true] .dot{border-color:var(--peachl);background:var(--peachl)}
.one[aria-checked=true] .dot::after{content:'';width:8px;height:8px;border-radius:50%;background:var(--ivy)}
.one:focus-visible{outline:2px solid var(--ivy);outline-offset:3px}
.ex{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);margin-top:16px}
@media(min-width:760px){.ex{grid-template-columns:repeat(${Math.max(1, (cfg.extras || []).length)},minmax(0,1fr))}}
.ex label{display:block;font-weight:500;font-size:14px;margin:0 0 6px}
.empty{font-size:15px;color:var(--stone8);font-style:italic;max-width:none;margin:0}
.plan{background:var(--ivy);color:var(--cloud);border-radius:24px;padding:clamp(20px,3.4vw,36px);box-shadow:var(--shm)}
.plan .label{color:var(--peachl)}
.plan h3{color:var(--cloud);margin-bottom:14px}
.plan h3 em{color:var(--peachl)}
.prow{display:grid;gap:4px 18px;grid-template-columns:minmax(0,1fr);padding:12px 0;border-top:1px solid rgba(231,230,225,.18)}
@media(min-width:640px){.prow{grid-template-columns:170px minmax(0,1fr)}}
.prow .k{font:500 12px/1.5 'Poppins',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--peachl)}
.prow .v{font-size:15.5px;line-height:1.55;overflow-wrap:anywhere}
.prow .v.big{font:300 clamp(20px,2.4vw,24px)/1.35 'Cormorant Garamond',Georgia,serif}
.prow .v.gap{opacity:.6;font-style:italic}
.plan .actions{margin-top:16px}
.plan .btn.ghost{background:transparent;border-color:var(--cloud);color:var(--cloud)}
.plan .btn.ghost:hover{background:rgba(231,230,225,.12)}
`;
    class Board extends HTMLElement {
      constructor() { super(); this.root = this.attachShadow({ mode: 'closed' }); this.s = blank(); }
      connectedCallback() { SC.loadFonts(); this.render(); }
      render() {
        const r = this.root, s = this.s;
        r.innerHTML = `<style>${SC.BASE_CSS}${CSS}</style>
<div class="wrap">
  ${SC.head(cfg.title, cfg.lead, cfg.mark)}
  <div class="card">
    <p class="label">1 · ${cfg.step1Label || 'Your ideas'}</p><h3>${cfg.step1Title}</h3>
    <p class="sub">${cfg.step1Sub || `Tap the ideas that fit your life, or add your own. Up to ${MAXP} in each.`}</p>
    <div class="groups">${cfg.groups.map(g => `<div class="g" data-g="${g.key}">
      <div class="gh"><span class="bd" aria-hidden="true">${g.badge}</span><div><h4 id="gt-${g.key}">${g.name}</h4>${g.blurb ? `<p class="gb">${g.blurb}</p>` : ''}</div></div>
      <div class="chips" role="group" aria-labelledby="gt-${g.key}">${g.ideas.map(t => `<button type="button" class="chip" data-idea="${g.key}" data-v="${SC.esc(t)}" aria-pressed="${s.picks[g.key].includes(t)}">${SC.esc(t)}</button>`).join('')}</div>
      <div class="mine" id="mine-${g.key}"></div>
      <div class="own"><input type="text" data-own="${g.key}" maxlength="70" autocomplete="off" aria-label="Your own idea for ${SC.esc(g.name)}" placeholder="${SC.esc(g.ph || 'Add your own')}"><button class="btn ghost" type="button" data-addown="${g.key}">Add</button></div>
      <p class="cnt" id="cnt-${g.key}" aria-live="polite"></p>
    </div>`).join('')}</div>
  </div>
  <div class="card">
    <p class="label">2 · ${cfg.pickLabel || 'Start small'}</p><h3>${cfg.pickTitle}</h3>
    <p class="sub">${cfg.pickSub}</p>
    <div class="ones" id="ones" role="radiogroup" aria-label="One thing to try"></div>
    ${(cfg.extras || []).length ? `<div class="ex">${cfg.extras.map(x => `<div><label for="x-${x.key}">${x.label}</label><input type="text" id="x-${x.key}" data-x="${x.key}" maxlength="120" autocomplete="off" placeholder="${SC.esc(x.ph || '')}" value="${SC.esc(s.extras[x.key] || '')}"></div>`).join('')}</div>` : ''}
  </div>
  <div class="plan"><p class="label">Your plan</p><h3>${cfg.planTitle}</h3><div id="plan"></div>
    <div class="actions"><button class="btn ghost" id="copy" type="button">${cfg.copyLabel || 'Copy my plan'}</button></div></div>
  ${SC.foot(cfg.credit, `<div class="actions">
      <button class="btn" id="pdf" type="button">${SC.ICON.download}Save as PDF</button>
      <button class="btn quiet" id="reset" type="button">Start over</button>
    </div>${SC.toastEl(SC.PREVIEW + ' Copy works here.')}`)}
</div>`;
        this.bind(); cfg.groups.forEach(g => this.drawMine(g.key)); this.drawOnes(); this.drawPlan();
      }
      add(k, v) {
        const list = this.s.picks[k], cnt = this.root.getElementById('cnt-' + k);
        if (list.some(x => x.toLowerCase() === v.toLowerCase())) return true;
        if (list.length >= MAXP) { cnt.textContent = `That's ${MAXP}. Remove one to add another.`; return false; }
        list.push(v.slice(0, 70)); this.after(k); return true;
      }
      remove(k, v) { const list = this.s.picks[k], i = list.indexOf(v); if (i >= 0) list.splice(i, 1); if (this.s.one === k + '|' + v) this.s.one = ''; this.after(k); }
      after(k) {
        const g = cfg.groups.find(x => x.key === k), list = this.s.picks[k];
        this.root.querySelectorAll(`[data-idea="${k}"]`).forEach(b => b.setAttribute('aria-pressed', list.includes(b.dataset.v)));
        this.root.getElementById('cnt-' + k).textContent = '';
        this.drawMine(k); this.drawOnes(); this.drawPlan();
      }
      drawMine(k) {
        const g = cfg.groups.find(x => x.key === k), own = this.s.picks[k].filter(v => !g.ideas.includes(v)), el = this.root.getElementById('mine-' + k);
        el.innerHTML = own.map(v => `<span class="w">${SC.esc(v)}<button type="button" data-rmown="${k}" data-v="${SC.esc(v)}" aria-label="Remove ${SC.esc(v)}"><svg viewBox="0 0 11 11"><path d="M2 2l7 7M9 2l-7 7"/></svg></button></span>`).join('');
        el.querySelectorAll('[data-rmown]').forEach(b => b.addEventListener('click', () => { this.remove(k, b.dataset.v); this.root.querySelector(`[data-own="${k}"]`).focus(); }));
      }
      all() { return cfg.groups.flatMap(g => this.s.picks[g.key].map(v => ({ k: g.key, g: g.name, v, id: g.key + '|' + v }))); }
      drawOnes() {
        const r = this.root, s = this.s, list = this.all();
        if (s.one && !list.some(x => x.id === s.one)) s.one = '';
        r.getElementById('ones').innerHTML = list.length ? list.map(x => `<button type="button" class="one" role="radio" data-one="${SC.esc(x.id)}" aria-checked="${s.one === x.id}"><span class="dot" aria-hidden="true"></span><span><small>${SC.esc(x.g)}</small>${SC.esc(x.v)}</span></button>`).join('') : '<p class="empty">The ideas you choose above show up here.</p>';
        r.querySelectorAll('[data-one]').forEach(b => b.addEventListener('click', () => {
          s.one = s.one === b.dataset.one ? '' : b.dataset.one;
          r.querySelectorAll('[data-one]').forEach(x => x.setAttribute('aria-checked', x.dataset.one === s.one)); this.drawPlan();
        }));
      }
      planRows() {
        const s = this.s, one = this.all().find(x => x.id === s.one);
        const rows = [[cfg.oneLabel || 'One thing this week', one ? one.v : '', true]];
        (cfg.extras || []).forEach(x => rows.push([x.short || x.label, (s.extras[x.key] || '').trim()]));
        cfg.groups.forEach(g => rows.push([g.name, s.picks[g.key].join(', ')]));
        return rows;
      }
      drawPlan() {
        this.root.getElementById('plan').innerHTML = this.planRows().map(([k, v, big]) => `<div class="prow"><div class="k">${SC.esc(k)}</div><div class="v${big ? ' big' : ''}${v ? '' : ' gap'}">${v ? SC.esc(v) : 'Not yet'}</div></div>`).join('');
      }
      bind() {
        const r = this.root, s = this.s;
        r.querySelectorAll('[data-idea]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.idea, v = b.dataset.v; s.picks[k].includes(v) ? this.remove(k, v) : this.add(k, v); }));
        r.querySelectorAll('[data-own]').forEach(i => {
          const k = i.dataset.own, go = () => { const v = i.value.trim(); if (!v) return; if (this.add(k, v)) i.value = ''; i.focus(); };
          i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
          r.querySelector(`[data-addown="${k}"]`).addEventListener('click', go);
        });
        r.querySelectorAll('[data-x]').forEach(i => i.addEventListener('input', () => { s.extras[i.dataset.x] = i.value; this.drawPlan(); }));
        r.getElementById('copy').addEventListener('click', async () => {
          const txt = this.planRows().filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
          if (!txt) return this.toast('Choose a few ideas first.');
          this.toast(await SC.copy(txt) ? 'Copied. Paste it into your phone notes.' : 'Your browser blocked copying. Try Save as PDF instead.');
        });
        r.getElementById('pdf').addEventListener('click', () => {
          if (SC.inFrame) this.toast(SC.PREVIEW);
          const rows = this.planRows();
          SC.printSheet(SC.sheet(cfg.sheetTitle, `
<p class="lbl">${SC.esc(rows[0][0])}</p><div class="box" style="font-size:13pt">${SC.esc(rows[0][1]) || '&nbsp;'}</div>
${(cfg.extras || []).length ? `<table><tbody>${rows.slice(1, 1 + cfg.extras.length).map(([k, v]) => `<tr><td style="width:30%"><b style="font-weight:500">${SC.esc(k)}</b></td><td>${SC.esc(v) || '&nbsp;'}</td></tr>`).join('')}</tbody></table>` : ''}
<table><thead><tr><th style="width:24%">${cfg.groupHead || 'Area'}</th><th>Ideas that help me</th></tr></thead><tbody>${cfg.groups.map(g => `<tr style="vertical-align:top"><td><b style="font-weight:500">${SC.esc(g.name)}</b></td><td>${s.picks[g.key].map(SC.esc).join('<br>') || '&nbsp;'}</td></tr>`).join('')}</tbody></table>
${cfg.sheetNote ? `<p style="font-size:10pt">${cfg.sheetNote}</p>` : ''}`, cfg.credit));
        });
        r.getElementById('reset').addEventListener('click', e => SC.confirmReset(e.currentTarget, 'Start over', () => { this.s = blank(); this.render(); }));
      }
      toast(m) { const t = this.root.getElementById('toast'); if (t) t.textContent = m; }
    }
    customElements.define(cfg.tag, Board);
  };
